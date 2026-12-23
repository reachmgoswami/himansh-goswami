// Login for the live website (runs on Cloudflare before any page is sent).
// Shows a friendly login page; after a correct login the browser keeps a signed cookie for 60 days.
// The username and password are NOT in this code. Set them in Cloudflare:
//   Workers & Pages → (this project) → Settings → Variables and Secrets
//   APP_USERNAME  (type: Text)     APP_PASSWORD  (type: Secret)
// then redeploy. Until both are set, the site shows a "not set up yet" message.
// Changing APP_PASSWORD logs every device out.

import { listPictures, sameText } from "../lib/pictures.mjs";

const COOKIE = "hg_session";
const DAYS = 60;

const enc = new TextEncoder();
async function sign(env, text) {
  const secret = env.SESSION_SECRET || `${env.APP_USERNAME}\n${env.APP_PASSWORD}`;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function makeToken(env) {
  const exp = Date.now() + DAYS * 864e5;
  return `${exp}.${await sign(env, `v1.${exp}`)}`;
}
async function validToken(env, token) {
  const [exp, sig] = String(token || "").split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return sameText(sig, await sign(env, `v1.${exp}`));
}
function readCookie(request, name) {
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  try { return m ? decodeURIComponent(m[1]) : null; } catch { return null; }
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// A random picture chosen for the login screen in the Parent area (or none).
async function loginPicture(env) {
  try {
    if (!env.PROGRESS) return null;
    const pics = (await listPictures(env.PROGRESS)).filter((p) => p.places.includes("login"));
    return pics.length ? pics[Math.floor(Math.random() * pics.length)].id : null;
  } catch { return null; }
}

function loginPage({ error = "", next = "/", status = 200, pic = null } = {}) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Log in · Himansh’s Fun Learning</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#fff8ec">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌈</text></svg>">
<style>
  :root { --bg:#fff8ec; --card:#fff; --text:#2b2d42; --muted:#6b6f85; --line:#ece4d6; --primary:#1b8549; --primary-dark:#146237; --accent:#7e57c2; --soft:#efe8fb; --gentle:#c2410c; --gentle-soft:#fff1e0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; min-height: 100%; }
  body { background: var(--bg); color: var(--text); font: 20px/1.6 ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", "Comic Sans MS", system-ui, sans-serif;
    display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 1.25rem;
    background-image: radial-gradient(circle at 10% 15%, #ffe3a3 0 8rem, transparent 8.1rem), radial-gradient(circle at 92% 24%, #e3f7ea 0 6rem, transparent 6.1rem), radial-gradient(circle at 86% 88%, #efe8fb 0 11rem, transparent 11.1rem); }
  /* With a picture: the photo fills the left half and the form sits on the right (stacked on phones). */
  .card.split { max-width: 940px; display: grid; grid-template-columns: 1fr 1fr; padding: 0; overflow: hidden; }
  .side { position: relative; background: var(--soft); min-height: 560px; }
  .side img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; display: block; }
  .form-side { padding: 2.6rem 2.4rem 2rem; display: flex; flex-direction: column; justify-content: center; }
  .split h1, .split .sub { text-align: left; }
  .split h1 { font-size: 1.7rem; }
  @media (max-width: 780px) {
    .card.split { grid-template-columns: 1fr; max-width: 460px; }
    .side { min-height: 0; height: 260px; }
    .form-side { padding: 1.6rem 1.5rem 1.4rem; }
    .split h1, .split .sub { text-align: center; }
  }
  .card { width: 100%; max-width: 440px; background: var(--card); border: 3px solid var(--line); border-radius: 26px; padding: 2rem 1.8rem 1.6rem; box-shadow: 0 8px 0 var(--line); }
  .logo { width: 4.5rem; height: 4.5rem; margin: 0 auto .6rem; border-radius: 50%; background: var(--soft); display: flex; align-items: center; justify-content: center; font-size: 2.4rem; }
  h1 { font-size: 1.45rem; text-align: center; margin: 0 0 .2rem; color: var(--accent); }
  .sub { text-align: center; color: var(--muted); font-size: .9rem; margin: 0 0 1.4rem; }
  label { display: block; font-weight: bold; font-size: .85rem; margin: .9rem 0 .3rem; }
  input { width: 100%; font: inherit; padding: .7rem .9rem; border: 2px solid var(--line); border-radius: 12px; background: #fff; color: var(--text); }
  input:focus { outline: 4px solid #ffb703; outline-offset: 2px; border-color: var(--primary); }
  .pw { position: relative; }
  .pw input { padding-right: 4.6rem; }
  .show { position: absolute; right: .4rem; top: 50%; transform: translateY(-50%); border: none; background: var(--soft); color: var(--accent); font: inherit; font-size: .75rem; font-weight: bold; padding: .35rem .6rem; border-radius: 8px; cursor: pointer; }
  button.go { width: 100%; margin-top: 1.4rem; min-height: 3.6rem; border: none; border-radius: 999px; box-shadow: 0 4px 0 var(--primary-dark); background: var(--primary); color: #fff; font: inherit; font-weight: bold; font-size: 1.05rem; cursor: pointer; }
  button.go:hover { background: var(--primary-dark); }
  button:focus-visible { outline: 4px solid #ffb703; outline-offset: 2px; }
  .error { background: var(--gentle-soft); color: var(--gentle); border-radius: 12px; padding: .6rem .9rem; font-size: .9rem; font-weight: bold; margin: 0 0 .5rem; }
  .note { text-align: center; color: var(--muted); font-size: .75rem; margin: 1.2rem 0 0; }
  @media (max-width: 480px) { body { font-size: 18px; } .card { padding: 1.6rem 1.2rem 1.3rem; } }
</style>
</head>
<body>
<main class="card${pic ? " split" : ""}">
  ${pic ? `<div class="side"><img src="/api/public-picture/${pic}" alt=""></div>` : ""}
  <div class="form-side">
  ${pic ? "" : '<div class="logo" aria-hidden="true">🌈</div>'}
  <h1>Himansh’s Fun Learning</h1>
  <p class="sub">Letters, numbers, shapes, puzzles and stories!</p>
  ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ""}
  <form method="post" action="/login" autocomplete="on">
    <input type="hidden" name="next" value="${esc(next)}">
    <label for="u">Username</label>
    <input id="u" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required autofocus>
    <label for="p">Password</label>
    <div class="pw">
      <input id="p" name="password" type="password" autocomplete="current-password" required>
      <button class="show" type="button" onclick="var p=document.getElementById('p');var s=p.type==='password';p.type=s?'text':'password';this.textContent=s?'Hide':'Show';">Show</button>
    </div>
    <button class="go" type="submit">Log in ➜</button>
  </form>
  <p class="note">This device will stay logged in for ${DAYS} days.</p>
  </div>
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" } });
}

// Only allow going back to a page on this site after logging in.
const safeNext = (n) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") && !n.includes("\\") && !n.startsWith("/login") ? n : "/");

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  if (!env.APP_USERNAME || !env.APP_PASSWORD) {
    return new Response("This app's login has not been set up yet (APP_USERNAME and APP_PASSWORD).", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (path === "/logout") {
    return new Response(null, { status: 302, headers: {
      Location: "/login", "Cache-Control": "no-store",
      "Set-Cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
    } });
  }

  if (path === "/login") {
    if (request.method === "POST") {
      let form;
      try { form = await request.formData(); } catch { return loginPage({ error: "Please try again.", status: 400 }); }
      const u = String(form.get("username") || "").trim();
      const p = String(form.get("password") || "");
      const nextUrl = safeNext(form.get("next"));
      const ok = sameText(u, env.APP_USERNAME) & sameText(p, env.APP_PASSWORD);
      if (!ok) {
        await new Promise((r) => setTimeout(r, 800)); // slow down guessing
        return loginPage({ error: "That username or password is not right. Please try again.", next: nextUrl, status: 401, pic: await loginPicture(env) });
      }
      return new Response(null, { status: 303, headers: {
        Location: nextUrl, "Cache-Control": "no-store",
        "Set-Cookie": `${COOKIE}=${encodeURIComponent(await makeToken(env))}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      } });
    }
    if (await validToken(env, readCookie(request, COOKIE))) return Response.redirect(`${url.origin}/`, 302);
    return loginPage({ next: safeNext(url.searchParams.get("next")), pic: await loginPicture(env) });
  }

  // Pictures chosen for the login screen must show before logging in (only those; checked in the function).
  if (path.startsWith("/api/public-picture/") && request.method === "GET") return next();

  if (!(await validToken(env, readCookie(request, COOKIE)))) {
    if (path.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Please log in." }), { status: 401, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
    }
    const back = path === "/" ? "" : `?next=${encodeURIComponent(path + url.search)}`;
    return new Response(null, { status: 302, headers: { Location: `/login${back}`, "Cache-Control": "no-store" } });
  }

  const res = await next();
  const out = new Response(res.body, res);
  if (!path.startsWith("/api/")) out.headers.set("Cache-Control", "private, no-cache");
  return out;
}
