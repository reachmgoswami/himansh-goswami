// GET  /api/pictures  → the list of pictures and where each one shows.
// POST /api/pictures?places=home,break&w=..&h=..  (body: the image)  → add a picture. Needs the parent password.
import { listPictures, putPicture, newId, cleanPlaces, parentOk, needParent, noStorage, json, TYPES, MAX_BYTES, MAX_PICTURES } from "../../../lib/pictures.mjs";

export async function onRequestGet({ env }) {
  if (!env.PROGRESS) return noStorage();
  return json({ pictures: await listPictures(env.PROGRESS) });
}

export async function onRequestPost({ request, env }) {
  if (!env.PROGRESS) return noStorage();
  if (!parentOk(request, env)) return needParent();
  const type = (request.headers.get("Content-Type") || "").split(";")[0].trim();
  if (!TYPES.includes(type)) return json({ error: "Please upload a JPG, PNG or WebP picture." }, 415);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength) return json({ error: "The picture is empty." }, 400);
  if (buf.byteLength > MAX_BYTES) return json({ error: "The picture is too big (more than 3 MB)." }, 413);
  if ((await listPictures(env.PROGRESS)).length >= MAX_PICTURES) return json({ error: `There are already ${MAX_PICTURES} pictures. Please delete some first.` }, 409);
  const q = new URL(request.url).searchParams;
  const id = newId();
  const details = {
    places: cleanPlaces(q.get("places")), type, size: buf.byteLength,
    width: Number(q.get("w")) || null, height: Number(q.get("h")) || null, added: new Date().toISOString(),
  };
  await putPicture(env.PROGRESS, id, buf, details);
  return json({ picture: { ...details, id } });
}
