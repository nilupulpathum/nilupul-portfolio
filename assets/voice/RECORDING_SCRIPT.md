# Voice Recording Script

For Sopro zero-shot cloning. Sopro documents 5–20 seconds of reference audio.
Record more than you need: three takes of each, keep the best.

## Setup
- Quiet room, soft furnishings, no fan or music. Phone or laptop mic, 20–30 cm away.
- WAV, mono, 44.1 or 48 kHz. Do not apply noise reduction or compression.
- Read at a normal conversational pace. Do not perform.

## Reference candidates (aim for 10–15 s each)
Record each of these three times, same calm energy:

1. "I'm Nilupul. I study computer science in Colombo, and most of what I build
   starts as a small question I can't leave alone."
2. "YouthNexus started because youth club records were kept on paper. I built a
   small web platform so a club secretary could enter an event once and have it counted."
3. "If you asked me what I'm working on this month, I'd say retrieval pipelines and a
   talking portrait that runs on a laptop. Neither is finished, and that's the point."

## Coverage set (separate files, for evaluation only)
- Numbers and dates: "Twenty twenty-six", "one thousand and forty-two", "three point five".
- Acronyms: "BSc", "NYSC", "CNN", "Gradio", "MySQL", "API", "GPU".
- Names and places: "Nilupul Pathum", "University of Colombo School of Computing",
  "Liyanarachchi", "Colombo", "Sri Lanka".
- Question intonation: three short questions, unscripted.
- Emotion: one amused line, one serious line, one explaining-something line.
- Long form: one paragraph of about 120 words, unbroken.

## Rules
- These files are private. `.gitignore` covers `assets/voice/*.wav`.
- Nothing is uploaded anywhere without separate written approval.
- Delivery target: friendly, articulate, Sri Lankan English, no newsreader tone.
