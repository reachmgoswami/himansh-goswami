// Login for the live website (runs on Cloudflare before any page is sent).
// The username and password are NOT in this code. Set them in Cloudflare:
//   Workers & Pages → (this project) → Settings → Variables and Secrets
//   APP_USERNAME  (type: Text)     APP_PASSWORD  (type: Secret)
// then redeploy. Until both are set, the site shows a "not set up yet" message.

const REALM = "Himansh's Activities";

// Compare two strings without leaking how much of them matched.
function sameText(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function askToLogIn() {
  return new Response("Please log in to open this app.", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const user = env.APP_USERNAME, pass = env.APP_PASSWORD;

  if (!user || !pass) {
    return new Response("This app's login has not been set up yet (APP_USERNAME and APP_PASSWORD).", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const header = request.headers.get("Authorization") || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) return askToLogIn();

  let given;
  try {
    given = new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)));
  } catch {
    return askToLogIn();
  }
  const at = given.indexOf(":");
  const gUser = at >= 0 ? given.slice(0, at) : "", gPass = at >= 0 ? given.slice(at + 1) : "";

  const okUser = sameText(gUser, user);
  const okPass = sameText(gPass, pass);
  if (!(okUser && okPass)) return askToLogIn();

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", "private, no-cache");
  return out;
}
