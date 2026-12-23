import { getDb } from "./db";

export async function dispatchWebhooks(
  workspaceId: string,
  event: string,
  payload: Record<string, unknown>,
) {
  const db = getDb();
  const hooks = db
    .prepare(`SELECT * FROM webhooks WHERE workspace_id = ? AND active = 1`)
    .all(workspaceId) as { url: string; events: string; secret: string }[];
  await Promise.all(
    hooks
      .filter((h) => h.events.split(",").map((e) => e.trim()).includes(event))
      .map(async (hook) => {
        try {
          await fetch(hook.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Vela-Event": event,
              "X-Vela-Secret": hook.secret,
            },
            body: JSON.stringify({ event, payload, sentAt: new Date().toISOString() }),
          });
        } catch {
          // Delivery is best-effort in this self-contained runtime.
        }
      }),
  );
}
