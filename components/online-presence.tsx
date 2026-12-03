"use client";

import { useEffect } from "react";

const SESSION_KEY = "mrs-presence-session";

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function OnlinePresence() {
  useEffect(() => {
    const send = () => void fetch("/api/presence", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: getSessionId() }),
      keepalive: true,
    }).catch(() => undefined);

    send();
    const heartbeat = window.setInterval(send, 45_000);
    const onVisible = () => { if (document.visibilityState === "visible") send(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.clearInterval(heartbeat); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  return null;
}
