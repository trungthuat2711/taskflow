const CHANNEL_NAME = "taskflow-auth";
type AuthMessage = { type: "login" | "logout"; from: string };

let tabId: string | null = null;
function getTabId(): string {
  return (tabId ??= crypto.randomUUID());
}

function isAuthMessage(data: unknown): data is AuthMessage {
  if (typeof data !== "object" || data === null) return false;
  const m = data as Record<string, unknown>;
  return (
    (m.type === "login" || m.type === "logout") && typeof m.from === "string"
  );
}

export function broadcastAuth(type: AuthMessage["type"]): void {
  if (typeof BroadcastChannel === "undefined") return;
  const ch = new BroadcastChannel(CHANNEL_NAME);
  ch.postMessage({ type, from: getTabId() } satisfies AuthMessage);
  ch.close();
}

export function listenAuth(onMessage: (m: AuthMessage) => void): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const ch = new BroadcastChannel(CHANNEL_NAME);
  ch.onmessage = (e: MessageEvent) => {
    if (!isAuthMessage(e.data) || e.data.from === getTabId()) return;
    onMessage(e.data);
  };
  return () => ch.close();
}
