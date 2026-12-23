// GET    /api/pictures/<id>  → the image (logged-in devices only, see _middleware.js).
// POST   /api/pictures/<id>  {places: [...]}  → change where it shows. Needs the parent password.
// DELETE /api/pictures/<id>  → delete it. Needs the parent password.
import { getPicture, putPicture, deletePicture, validId, cleanPlaces, parentOk, needParent, json } from "../../../lib/pictures.mjs";

export async function onRequestGet({ params, env }) {
  const found = env.PROGRESS && validId(params.id) ? await getPicture(env.PROGRESS, params.id) : null;
  if (!found || !found.value) return new Response("Not found", { status: 404 });
  return new Response(found.value, { headers: {
    "Content-Type": (found.metadata && found.metadata.type) || "image/jpeg",
    "Cache-Control": "private, max-age=31536000, immutable", // a picture never changes; a new upload gets a new id
  } });
}

export async function onRequestPost({ params, request, env }) {
  if (!env.PROGRESS || !validId(params.id)) return json({ error: "Not found" }, 404);
  if (!parentOk(request, env)) return needParent();
  let body;
  try { body = await request.json(); } catch { return json({ error: "Bad data" }, 400); }
  const { value, metadata } = await getPicture(env.PROGRESS, params.id);
  if (!value) return json({ error: "Not found" }, 404);
  const details = { ...metadata, places: cleanPlaces(body && body.places) };
  await putPicture(env.PROGRESS, params.id, value, details);
  return json({ picture: { ...details, id: params.id } });
}

export async function onRequestDelete({ params, request, env }) {
  if (!env.PROGRESS || !validId(params.id)) return json({ error: "Not found" }, 404);
  if (!parentOk(request, env)) return needParent();
  await deletePicture(env.PROGRESS, params.id);
  return json({ ok: true });
}
