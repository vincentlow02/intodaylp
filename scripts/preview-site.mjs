import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const host = "127.0.0.1";
const port = 4173;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

function reply(response, status, message) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.setHeader("Allow", "GET, HEAD");
    reply(response, 405, "Method not allowed");
    return;
  }

  let file;
  try {
    const url = new URL(request.url, `http://${host}:${port}`);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes("\0") || pathname.includes("\\")) {
      reply(response, 400, "Invalid path");
      return;
    }
    file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + sep)) {
      reply(response, 404, "Not found");
      return;
    }
  } catch {
    reply(response, 400, "Invalid URL");
    return;
  }

  let info;
  try {
    info = await stat(file);
    if (info.isDirectory()) {
      file = join(file, "index.html");
      info = await stat(file);
    }
    if (!info.isFile()) throw new Error("Not a file");
  } catch {
    reply(response, 404, "Not found");
    return;
  }
  const contentType = types[extname(file)] || "application/octet-stream";
  const headers = {
    "Content-Type": contentType,
    "Content-Length": info.size,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  let status = 200;
  let streamRange;
  if (contentType.startsWith("video/")) {
    headers["Accept-Ranges"] = "bytes";
    const range = request.method === "GET" && request.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
    if (range && (range[1] || range[2])) {
      const [, first, last] = range;
      const start = first ? Number(first) : Math.max(0, info.size - Number(last));
      const end = first && last ? Math.min(Number(last), info.size - 1) : info.size - 1;
      if (start > end) {
        response.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
        return;
      }
      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
      headers["Content-Length"] = end - start + 1;
      streamRange = { start, end };
    }
  }
  response.writeHead(status, headers);
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  await pipeline(createReadStream(file, streamRange), response).catch(() => response.destroy());
}).listen(port, host, () => console.log(`Local: http://${host}:${port}/`));
