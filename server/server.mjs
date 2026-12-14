// Production server: serves the built SPA from ./dist and a small REST API.
//
//   GET /api/password?length=16&upper=true&lower=true&digits=true&symbols=false
//
// All five parameters are required. Booleans are "true" or "false" (case-insensitive).

import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_GROUPS, effectiveSets, generatePassword } from "../src/charsets.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = Number(process.env.PORT) || 8080;
const MIN_LENGTH = 4;
const MAX_LENGTH = 64;

// Query parameter name -> id of the default character group.
const SET_PARAMS = { upper: "upper", lower: "lower", digits: "digits", symbols: "symbols" };

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(body));
}

function parseBool(name, raw, errors) {
  if (raw === null) {
    errors.push(`"${name}" is required (true or false)`);
    return false;
  }
  const v = raw.trim().toLowerCase();
  if (v === "true") return true;
  if (v === "false") return false;
  errors.push(`"${name}" must be true or false, got "${raw}"`);
  return false;
}

function handlePassword(url, res) {
  const q = url.searchParams;
  const errors = [];

  const rawLength = q.get("length");
  const length = Number(rawLength);
  if (rawLength === null) {
    errors.push(`"length" is required (${MIN_LENGTH}-${MAX_LENGTH})`);
  } else if (!/^\d+$/.test(rawLength.trim()) || length < MIN_LENGTH || length > MAX_LENGTH) {
    errors.push(`"length" must be an integer from ${MIN_LENGTH} to ${MAX_LENGTH}, got "${rawLength}"`);
  }

  const flags = {};
  for (const name of Object.keys(SET_PARAMS)) flags[name] = parseBool(name, q.get(name), errors);

  if (!errors.length && !Object.values(flags).some(Boolean)) {
    errors.push("at least one of upper, lower, digits, symbols must be true");
  }
  if (errors.length) return sendJson(res, 400, { error: "Bad request", details: errors });

  const groups = DEFAULT_GROUPS.map((g) => ({ ...g, enabled: false }));
  for (const [name, id] of Object.entries(SET_PARAMS)) {
    groups.find((g) => g.id === id).enabled = flags[name];
  }
  const sets = effectiveSets(groups, { excludeSimilar: false, exclude: "" });
  const password = generatePassword(length, sets, true);

  sendJson(res, 200, { password, length, ...flags });
}

async function serveStatic(url, res) {
  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }
  let file = path.join(ROOT, rel);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
  } catch {
    file = path.join(ROOT, "index.html"); // SPA fallback
  }
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/password" || url.pathname === "/api/password/") {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      });
      return res.end();
    }
    if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed, use GET" });
    return handlePassword(url, res);
  }
  if (url.pathname.startsWith("/api/")) return sendJson(res, 404, { error: "Not found" });

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405).end("Method not allowed");
    return;
  }
  serveStatic(url, res);
});

server.listen(PORT, () => console.log(`Password Generator listening on http://0.0.0.0:${PORT}`));

for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => server.close(() => process.exit(0)));
