// Family pictures shown in the app (uploaded in the Parent area).
// Kept in Cloudflare KV (binding PROGRESS). Each picture is one entry, "himansh:pic:<id>": the image itself, with
// its details (type, size, where it shows) attached as metadata. There is deliberately no shared list to rewrite:
// KV allows about one write per second to the same entry, so a shared list could lose pictures uploaded together.

export const PLACES = ["login", "home", "break", "celebration"];
export const TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES = 3 * 1024 * 1024; // the app shrinks pictures to about 200–450 KB before uploading
export const MAX_PICTURES = 300;
const PREFIX = "himansh:pic:";

const enc = new TextEncoder();
// Compare two strings without leaking how much of them matched.
export function sameText(a, b) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}
// Changing pictures needs the parent password (if one is set), sent in the X-Parent-Password header.
export function parentOk(request, env) {
  if (!env.PARENT_PASSWORD) return true;
  return sameText(request.headers.get("X-Parent-Password") || "", env.PARENT_PASSWORD);
}

export const validId = (id) => /^[a-f0-9]{16}$/.test(id || "");
export const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);
export const cleanPlaces = (list) => [...new Set((Array.isArray(list) ? list : String(list || "").split(",")).map((p) => String(p).trim()))].filter((p) => PLACES.includes(p));

export async function listPictures(kv) {
  const { keys } = await kv.list({ prefix: PREFIX });
  return keys.filter((k) => k.metadata)
    .map((k) => ({ ...k.metadata, id: k.name.slice(PREFIX.length), places: cleanPlaces(k.metadata.places) }))
    .sort((a, b) => String(a.added).localeCompare(String(b.added)));
}
// → { value, metadata }; value is null when there is no such picture.
export const getPicture = (kv, id) => kv.getWithMetadata(PREFIX + id, "arrayBuffer");
export const putPicture = (kv, id, value, metadata) => kv.put(PREFIX + id, value, { metadata });
export const deletePicture = (kv, id) => kv.delete(PREFIX + id);

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});
// 401 always means "log in again"; a wrong parent password is 403.
export const needParent = () => json({ error: "Parent password needed." }, 403);
export const noStorage = () => json({ error: "Picture storage is not set up yet (no PROGRESS binding)." }, 501);
