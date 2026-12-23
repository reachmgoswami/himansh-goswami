// Check the Parent area password. The password is NOT in the code: set PARENT_PASSWORD (type Secret) in
// Workers & Pages → this project → Settings → Variables and Secrets, then redeploy.
// The login check in functions/_middleware.js runs first, so only logged-in devices get here.
import { json, sameText } from "../../lib/pictures.mjs";

export async function onRequestPost({ request, env }) {
  if (!env.PARENT_PASSWORD) return json({ ok: false, notSet: true }, 501);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false }, 400); }
  if (!sameText(String((body && body.password) || ""), env.PARENT_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ ok: false }, 403);
  }
  return json({ ok: true });
}
