import fs from "node:fs";
import path from "node:path";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

export async function readJsonRequest(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

export function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

export function sendError(response, status, error) {
  sendJson(response, status, {
    error: error instanceof Error ? error.message : String(error)
  });
}

export function serveStatic(response, publicDir, requestPath, method = "GET") {
  const safePath = requestPath === "/" ? "/index.html" : requestPath;
  const resolved = path.normalize(path.join(publicDir, safePath));

  if (!resolved.startsWith(publicDir)) {
    sendError(response, 403, "Forbidden");
    return;
  }

  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    sendError(response, 404, "Not found");
    return;
  }

  const ext = path.extname(resolved);
  response.writeHead(200, {
    "Content-Type": contentTypes[ext] || "application/octet-stream"
  });
  if (method === "HEAD") {
    response.end();
    return;
  }
  fs.createReadStream(resolved).pipe(response);
}
