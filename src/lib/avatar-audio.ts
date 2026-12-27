const BACKEND = process.env.NEXT_PUBLIC_AVATAR_BACKEND ?? "http://127.0.0.1:8100";

export function capture(
  context: AudioContext,
  stream: MediaStream,
  signal: AbortSignal,
  onSpeech: () => void,
) {
  const analyser = context.createAnalyser();
  const input = context.createMediaStreamSource(stream);
  input.connect(analyser);
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  const samples = new Float32Array(analyser.fftSize);
  let heard = false;
  let quiet = 0;
  const stop = () => {
    if (recorder.state !== "inactive") recorder.stop();
  };
  const result = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => resolve(new Blob(chunks));
    recorder.onerror = () => reject(new Error("Recording failed. Try typing instead."));
    recorder.start(250);
  });
  signal.addEventListener("abort", stop, { once: true });
  const limit = window.setTimeout(stop, 59000);
  const timer = window.setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) energy += sample * sample;
    if (Math.sqrt(energy / samples.length) >= 0.02) {
      if (!heard) onSpeech();
      heard = true;
      quiet = 0;
    } else if (heard && ++quiet >= 10) {
      stop();
    }
  }, 120);
  return {
    stop,
    result: result.finally(() => {
      clearInterval(timer);
      clearTimeout(limit);
      signal.removeEventListener("abort", stop);
      input.disconnect();
      stream.getTracks().forEach((track) => track.stop());
    }).then((blob) => heard ? blob : null),
  };
}

export async function pcm16(context: AudioContext, recording: Blob) {
  const decoded = await context.decodeAudioData(await recording.arrayBuffer());
  const offline = new OfflineAudioContext(1, Math.max(1, Math.floor(decoded.duration * 16000)), 16000);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    pcm[i] = value < 0 ? value * 32768 : value * 32767;
  }
  return pcm.buffer;
}

type Turn = {
  signal: AbortSignal;
  context: AudioContext | null;
  /** When false the server is never asked for audio; replies stay text-only. */
  speak: boolean;
  onQuestion: (text: string) => void;
  onAnswer: (text: string, sources: string[]) => void;
  onPlayback: (analyser: AnalyserNode) => void;
};

async function answerViaHttp(
  question: string,
  signal: AbortSignal,
): Promise<{ answer: string; sources: string[] }> {
  const response = await fetch(`${BACKEND}/api/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = (await response.json()) as { answer?: unknown; sources?: unknown };
  if (typeof data.answer !== "string" || !data.answer.trim()) {
    throw new Error("Missing answer");
  }
  const sources = Array.isArray(data.sources)
    ? data.sources.filter((item): item is string => typeof item === "string")
    : [];
  return { answer: data.answer.trim(), sources };
}

export async function converse(input: string | ArrayBuffer, turn: Turn) {
  const { signal, context } = turn;
  signal.throwIfAborted();
  const socket = new WebSocket(BACKEND.replace(/^http/, "ws") + "/talk");
  socket.binaryType = "arraybuffer";
  let analyser: AnalyserNode | undefined;
  let lastClip = Promise.resolve();
  let nextStart = 0;
  let timeout = 0;
  let answered = false;
  const listeners = new AbortController();

  // The server sends one frame per request, so decoding cannot race the next clip.
  try {
    await new Promise<void>((resolve, reject) => {
      const fail = (message: string) => reject(new Error(message));
      const offline = () => fail(answered
        ? "Speech unavailable. Read the captions below."
        : "Avatar unavailable. Please try again later.");
      const waitForFrame = () => {
        clearTimeout(timeout);
        timeout = window.setTimeout(offline, 60000);
      };
      function ask(text: string) {
        turn.onQuestion(text);
        socket.send(JSON.stringify({ type: "text", text, speak: Boolean(context) && turn.speak }));
      }
      async function queueClip(data: ArrayBuffer) {
        if (!context) throw new Error();
        const buffer = await context.decodeAudioData(data);
        signal.throwIfAborted();
        if (!analyser) {
          analyser = context.createAnalyser();
          analyser.connect(context.destination);
          turn.onPlayback(analyser);
        }
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(analyser);
        lastClip = new Promise<void>((done) => {
          source.onended = () => done();
        });
        nextStart = Math.max(context.currentTime, nextStart);
        source.start(nextStart);
        nextStart += buffer.duration;
        socket.send(JSON.stringify({ type: "next" }));
      }
      signal.addEventListener("abort", offline, { signal: listeners.signal });
      socket.onerror = socket.onclose = offline;
      waitForFrame();
      socket.onmessage = async ({ data }) => {
        waitForFrame();
        try {
          if (data instanceof ArrayBuffer) {
            await queueClip(data);
            return;
          }
          const frame = JSON.parse(data);
          switch (frame.type) {
            case "ready":
              if (typeof input === "string") ask(input);
              else socket.send(input);
              break;
            case "transcript":
              if (frame.text) ask(frame.text);
              else fail("No speech detected. Try again or type below.");
              break;
            case "answer":
              answered = true;
              turn.onAnswer(frame.text, frame.sources ?? []);
              if (!context || !turn.speak) resolve();
              break;
            case "done":
              resolve();
              break;
            case "error":
              fail(frame.error);
              break;
            default:
              offline();
          }
        } catch {
          offline();
        }
      };
    });
  } catch (error) {
    if (typeof input === "string" && !answered && !signal.aborted) {
      try {
        const fallback = await answerViaHttp(input, signal);
        answered = true;
        turn.onQuestion(input);
        turn.onAnswer(fallback.answer, fallback.sources);
        return;
      } catch {
        throw new Error("Avatar unavailable. Please try again later.");
      }
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    socket.onmessage = socket.onclose = socket.onerror = null;
    socket.close();
    if (!signal.aborted) {
      await new Promise<void>((resolve) => {
        signal.addEventListener("abort", () => resolve(), { signal: listeners.signal });
        void lastClip.then(resolve);
      });
    }
    listeners.abort();
    analyser?.disconnect();
  }
}
