// GET /api/public-picture/<id> → a picture chosen for the LOGIN screen. This is the only picture route that works
// without logging in (see _middleware.js), because the login screen shows before anyone logs in.
// Pictures not chosen for the login screen are never sent here.
import { getPicture, validId } from "../../../lib/pictures.mjs";

export async function onRequestGet({ params, env }) {
  const found = env.PROGRESS && validId(params.id) ? await getPicture(env.PROGRESS, params.id) : null;
  if (!found || !found.value || !((found.metadata && found.metadata.places) || []).includes("login")) return new Response("Not found", { status: 404 });
  return new Response(found.value, { headers: {
    "Content-Type": found.metadata.type || "image/jpeg",
    "Cache-Control": "private, max-age=600",
    "X-Robots-Tag": "noindex",
  } });
}
