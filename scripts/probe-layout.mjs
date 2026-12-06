/**
 * Layout probe over the DevTools protocol. No dependencies; Node 22+ has WebSocket.
 *
 *   node scripts/probe-layout.mjs http://localhost:3100 390 844
 *
 * Prints the viewport width, the document scroll width, any element wider than the
 * viewport, and any console error or page exception seen while loading.
 */
const [, , url = "http://localhost:3100", width = "1440", height = "900", shot = ""] = process.argv;

const targets = await (await fetch("http://127.0.0.1:9333/json/list")).json();
const page = targets.find((t) => t.type === "page");
if (!page) throw new Error("no page target");

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const logs = [];

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
    return;
  }
  if (msg.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(msg.params.type)) {
    logs.push(`console.${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  }
  if (msg.method === "Runtime.exceptionThrown") {
    logs.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id;
    pending.set(n, resolve);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await new Promise((resolve) => ws.addEventListener("open", resolve));

await send("Runtime.enable");
await send("Page.enable");
if (process.argv.includes("--no-js")) {
  await send("Emulation.setScriptExecutionDisabled", { value: true });
}
await send("Emulation.setDeviceMetricsOverride", {
  width: Number(width),
  height: Number(height),
  deviceScaleFactor: 1,
  mobile: false,
});
await send("Page.navigate", { url });
const delayArg = process.argv.indexOf("--delay");
const delay = delayArg > -1 ? Number(process.argv[delayArg + 1]) : 2500;
await new Promise((resolve) => setTimeout(resolve, delay));

const hoverArg = process.argv.find((a) => a.startsWith("--hover="));
if (hoverArg) {
  const [x, y] = hoverArg.slice(8).split(",").map(Number);
  for (const type of ["mouseMoved", "mouseMoved"]) {
    await send("Input.dispatchMouseEvent", { type, x, y, button: "none", buttons: 0 });
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  await new Promise((resolve) => setTimeout(resolve, 60));
}

const expression = `(() => {
  const vw = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width > vw + 1 || r.right > vw + 1) {
      const cls = typeof el.className === "string" ? el.className : el.getAttribute("class") ?? "";
      out.push(el.tagName.toLowerCase() + "." + cls.split(" ").filter(Boolean).slice(0, 2).join(".") + " w=" + Math.round(r.width) + " right=" + Math.round(r.right));
    }
  }
  return JSON.stringify({
    viewport: vw,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    overflow: out.slice(0, 12),
  }, null, 2);
})()`;

const evalArg = process.argv.find((a) => a.startsWith("--eval="));
if (evalArg) {
  const res = await send("Runtime.evaluate", { expression: evalArg.slice(7), returnByValue: true, awaitPromise: true });
  console.log("eval:", JSON.stringify(res.result?.result?.value ?? res.result?.exceptionDetails?.text));
}

const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
console.log(result.result?.result?.value ?? JSON.stringify(result));
if (logs.length) console.log("\nlogs:\n" + logs.join("\n"));

if (shot) {
  const png = await send("Page.captureScreenshot", { format: "png" });
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const { dirname, resolve } = await import("node:path");
  mkdirSync(dirname(resolve(shot)), { recursive: true });
  writeFileSync(resolve(shot), Buffer.from(png.result.data, "base64"));
  console.log(`screenshot ${shot}`);
}

ws.close();
process.exit(0);
