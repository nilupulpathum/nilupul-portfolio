"use client";

import { useEffect, useState } from "react";

const BACKEND =
  process.env.NEXT_PUBLIC_AVATAR_BACKEND ?? "http://127.0.0.1:8100";

type Check = { name: string; status: string; detail: string };

export default function DebugPage() {
  const [checks, setChecks] = useState<Check[]>([
    { name: "backend", status: "…", detail: BACKEND },
  ]);

  useEffect(() => {
    let cancelled = false;
    const push = (check: Check) =>
      !cancelled && setChecks((prev) => [...prev, check]);

    (async () => {
      // 1. GET /healthz via fetch (same code path as the app uses)
      try {
        const res = await fetch(`${BACKEND}/healthz`, {
          headers: { Accept: "application/json" },
        });
        const text = await res.text();
        push({
          name: "GET /healthz",
          status: res.ok ? "ok" : `HTTP ${res.status}`,
          detail: text.slice(0, 200),
        });
      } catch (error) {
        push({
          name: "GET /healthz",
          status: "THREW",
          detail:
            error instanceof Error
              ? `${error.name}: ${error.message}`
              : String(error),
        });
      }

      // 2. POST /api/answer (what terminal `ask` does)
      try {
        const res = await fetch(`${BACKEND}/api/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: "What does Nilupul study?" }),
        });
        const text = await res.text();
        push({
          name: "POST /api/answer",
          status: res.ok ? "ok" : `HTTP ${res.status}`,
          detail: text.slice(0, 200),
        });
      } catch (error) {
        push({
          name: "POST /api/answer",
          status: "THREW",
          detail:
            error instanceof Error
              ? `${error.name}: ${error.message}`
              : String(error),
        });
      }

      // 3. WebSocket /talk (what the avatar panel does)
      try {
        await new Promise<void>((resolve, reject) => {
          const socket = new WebSocket(
            BACKEND.replace(/^http/, "ws") + "/talk",
          );
          socket.binaryType = "arraybuffer";
          const timer = window.setTimeout(
            () => reject(new Error("no ready frame in 15s")),
            15000,
          );
          socket.onmessage = ({ data }) => {
            if (typeof data === "string" && data.includes("ready")) {
              clearTimeout(timer);
              socket.close();
              resolve();
            }
          };
          socket.onerror = () =>
            reject(new Error("websocket error event"));
          socket.onclose = (event) =>
            reject(
              new Error(
                `closed before ready (code ${event.code}, reason "${event.reason || "none"}")`,
              ),
            );
        });
        push({ name: "WS /talk", status: "ok", detail: "ready frame received" });
      } catch (error) {
        push({
          name: "WS /talk",
          status: "THREW",
          detail:
            error instanceof Error
              ? `${error.name}: ${error.message}`
              : String(error),
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="shell" style={{ paddingBlock: "2rem" }}>
      <h1 style={{ fontSize: "1.25rem" }}>Avatar backend diagnostics</h1>
      <p style={{ fontSize: "0.875rem", overflowWrap: "anywhere" }}>
        Backend: {BACKEND}
      </p>
      <p style={{ fontSize: "0.875rem" }}>UA: {typeof navigator !== "undefined" ? navigator.userAgent : "n/a"}</p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {checks.map((check, index) => (
          <li
            key={index}
            style={{
              borderTop: "1px solid var(--color-rule)",
              paddingBlock: "0.75rem",
              fontSize: "0.875rem",
              overflowWrap: "anywhere",
            }}
          >
            <strong>
              {check.name}: {check.status}
            </strong>
            <br />
            {check.detail}
          </li>
        ))}
      </ul>
    </div>
  );
}
