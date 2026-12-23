// Pre-KG Activities: tiny local web server (no extra packages needed).
// Run with:  npm start
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const QR = require("./js/qr.js");

const ROOT = __dirname;
// Private settings for this computer, such as PARENT_PASSWORD=..., in a file called .env next to this one.
// .env is never put in git (see .gitignore) and never sent to the browser.
try {
  for (const line of fs.readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch { /* no .env file: fine */ }
const PORT = Number(process.env.PORT) || 8001;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
};

// This Mac's address on the home network (Wi-Fi or cable).
function lanAddress() {
  const all = Object.entries(os.networkInterfaces())
    .flatMap(([name, list]) => (list || []).map((a) => ({ name, ...a })))
    .filter((a) => a.family === "IPv4" && !a.internal);
  const pick = all.find((a) => a.name === "en0") || all.find((a) => /^(en|eth|wlan)/.test(a.name)) || all[0];
  return pick ? pick.address : null;
}
const lan = lanAddress();
const networkUrl = lan ? `http://${lan}:${PORT}/` : null;

// The same code as the live site (functions/api/) answers /api/... here too. Instead of Cloudflare KV,
// pictures and progress are kept in .data/ on this computer, which is not put in git.
const DATA_DIR = path.join(ROOT, ".data");
const dataFile = (key) => path.join(DATA_DIR, key.replace(/[^a-z0-9-]/gi, "_"));
const localKV = {
  async list({ prefix }) {
    let names = [];
    try { names = fs.readdirSync(DATA_DIR).filter((n) => n.endsWith(".json")); } catch { /* nothing saved yet */ }
    const keys = names.map((n) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, n), "utf8")));
    return { keys: keys.filter((k) => k.name.startsWith(prefix)) };
  },
  async get(key) { try { return JSON.parse(fs.readFileSync(dataFile(key), "utf8")); } catch { return null; } },
  async getWithMetadata(key) {
    try { return { value: fs.readFileSync(dataFile(key)), metadata: JSON.parse(fs.readFileSync(dataFile(key) + ".json", "utf8")).metadata }; }
    catch { return { value: null, metadata: null }; }
  },
  async put(key, value, { metadata } = {}) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(dataFile(key), Buffer.from(value));
    fs.writeFileSync(dataFile(key) + ".json", JSON.stringify({ name: key, metadata }));
  },
  async delete(key) { for (const f of [dataFile(key), dataFile(key) + ".json"]) fs.rmSync(f, { force: true }); },
};
const MAX_BODY = 5 * 1024 * 1024;
async function api(req, res, urlPath) {
  const [, , name, id] = urlPath.split("/");
  const file = (name === "parent" || name === "progress") && !id ? `${name}.js` : name === "pictures" ? (id ? "pictures/[id].js" : "pictures/index.js") : null;
  const handler = file && (await import(`./functions/api/${file}`))[`onRequest${req.method[0]}${req.method.slice(1).toLowerCase()}`];
  if (!handler) { res.writeHead(404); return res.end("Not found"); }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) { res.writeHead(413, { Connection: "close" }); return res.end(); }
    chunks.push(c);
  }
  const request = new Request(new URL(req.url, "http://localhost"), {
    method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const out = await handler({ request, params: { id }, env: { PROGRESS: localKV, PARENT_PASSWORD: process.env.PARENT_PASSWORD } });
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);

  if (urlPath.startsWith("/api/")) {
    return api(req, res, urlPath).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); });
  }

  // The app asks for this to show its "Open on another device" QR code.
  if (urlPath === "/server.json") {
    res.writeHead(200, { "Content-Type": TYPES[".json"], "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ url: networkUrl }));
  }

  let file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); return res.end("Forbidden"); }
  if (urlPath.endsWith("/")) file = path.join(file, "index.html");
  // Only serve the app's own files.
  const rel = path.relative(ROOT, file);
  if (!(rel === "index.html" || /^(css|js)[\\/]/.test(rel)) || rel.split(path.sep).some((p) => p.startsWith("."))) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Not found");
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`\n  Pre-KG Activities is ALREADY running on port ${PORT}.`);
    console.log(`  Open http://localhost:${PORT}${networkUrl ? `  or, on other devices,  ${networkUrl}` : ""}`);
    console.log(`  To stop it, run:  npm stop\n`);
    process.exit(0);
  }
  throw err;
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("\n  🌈 Pre-KG Activities is running\n");
  console.log(`  This Mac:       http://localhost:${PORT}`);
  if (networkUrl) {
    console.log(`  Other devices:  ${networkUrl}   (same Wi-Fi)\n`);
    console.log("  Scan this with the camera on a phone or iPad:\n");
    console.log(QR.terminal(networkUrl).replace(/^/gm, "  "));
  } else {
    console.log("\n  (No network connection found, so other devices can't open it right now.)");
  }
  console.log(process.env.PARENT_PASSWORD
    ? "  🔒 Parent area password: ON (from .env)"
    : "  🔓 Parent area password: OFF. To turn on, put PARENT_PASSWORD=... in a .env file.");
  console.log("  Press Ctrl + C to stop.\n");
});
