// Online progress: one copy of his progress, shared by every device.
// Kept in the same Cloudflare KV storage as the pictures (binding PROGRESS), under its own entry.
// The login check in functions/_middleware.js runs before this, so only logged-in devices get here.
import { mergeStates } from "../../js/merge.js";
import { json, noStorage } from "../../lib/pictures.mjs";

const KEY = "himansh:progress";

// The device sends its copy; we merge it with the stored copy, save, and send the merged copy back.
export async function onRequestPost({ request, env }) {
  if (!env.PROGRESS) return noStorage();
  const text = await request.text();
  if (text.length > 5_000_000) return json({ error: "Too big" }, 413);
  let incoming;
  try { incoming = JSON.parse(text).state; } catch { return json({ error: "Bad data" }, 400); }
  if (!incoming || !Array.isArray(incoming.sessions) || !incoming.skills || !incoming.profile) return json({ error: "Bad data" }, 400);
  const stored = await env.PROGRESS.get(KEY, "json");
  // A brand-new device only asks for the progress; it has nothing to save yet.
  if (!stored && !incoming.profile.name) return json({ state: null });
  const merged = mergeStates(stored, incoming);
  if (JSON.stringify(merged) !== JSON.stringify(stored)) await env.PROGRESS.put(KEY, JSON.stringify(merged));
  return json({ state: merged });
}
