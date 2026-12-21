// Pre-KG Activities: tiny local web server (no extra packages needed).
// Run with:  npm start
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const QR = require("./js/qr.js");

const PORT = Number(process.env.PORT) || 8001;
const ROOT = __dirname;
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

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);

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
  console.log("  Press Ctrl + C to stop.\n");
});
