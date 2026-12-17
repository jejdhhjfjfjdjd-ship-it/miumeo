// server.js — Hub Công Thức 9→12. HTTP thuần Node, 0 dependency.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as db from "./lib/db.js";
import * as auth from "./lib/auth.js";
import { buildSeed, SUBJECTS, GRADES } from "./lib/seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".zip": "application/zip",
  ".txt": "text/plain; charset=utf-8",
};

function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  res.end(body);
}

function readBody(req, limit = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error("payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("invalid json"));
      }
    });
    req.on("error", reject);
  });
}

function serveFile(res, filePath, status = 200) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const data = fs.readFileSync(filePath);
  res.writeHead(status, {
    "content-type": MIME[ext] || "application/octet-stream",
    "content-length": data.length,
    "cache-control": ext === ".html" ? "no-cache" : "public, max-age=3600",
  });
  res.end(data);
}

function isAdmin(req, url) {
  const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const token = bearer || url.searchParams.get("token") || "";
  return !!auth.verifyToken(token);
}

function publicSettings() {
  const s = db.get().settings;
  return {
    siteName: s.siteName,
    tagline: s.tagline,
    contact: s.contact,
    youtubeChannel: s.youtubeChannel,
    subjects: SUBJECTS,
    grades: GRADES,
  };
}

// ---- collection helpers ----
const COLLECTIONS = ["formulas", "videos", "exams", "foundations"];

function listPublic(name, url) {
  const dbj = db.get();
  let items = dbj[name] || [];
  const grade = url.searchParams.get("grade");
  const subject = url.searchParams.get("subject");
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const topic = url.searchParams.get("topic");
  if (grade) items = items.filter((i) => String(i.grade) === String(grade));
  if (subject) items = items.filter((i) => i.subject === subject);
  if (topic) items = items.filter((i) => (i.topic || "") === topic);
  if (q)
    items = items.filter((i) =>
      JSON.stringify(i).toLowerCase().includes(q)
    );
  return items;
}

function sanitizeItem(name, body, existing) {
  const b = body || {};
  const out = { ...(existing || {}) };
  const str = (k, max = 4000) =>
    typeof b[k] === "string" ? b[k].slice(0, max) : undefined;
  for (const k of ["title", "topic", "latex", "note", "url", "channel", "type", "content", "link", "level"]) {
    const v = str(k);
    if (v !== undefined) out[k] = v;
  }
  if (b.grade !== undefined) out.grade = Number(b.grade) || b.grade;
  if (b.subject !== undefined) out.subject = String(b.subject).slice(0, 40);
  if (b.order !== undefined) out.order = Number(b.order) || 0;
  if (!out.title || !String(out.title).trim()) throw new Error("Thiếu tiêu đề");
  return out;
}

export async function handler(req, res) {
  const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
  const p = url.pathname;
  const method = req.method || "GET";

  // CORS nhẹ cho phép nhúng API nếu cần
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-headers", "content-type, authorization");
  res.setHeader("access-control-allow-methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  try {
    // Đảm bảo không bị cache cũ ở mép CDN
    res.setHeader("x-powered-by", "edu-formula-hub");

    // ================= PUBLIC API =================
    if (p === "/api/health") {
      return json(res, 200, { ok: true, name: "edu-formula-hub", time: Date.now() });
    }

    if (p === "/api/public/settings") {
      return json(res, 200, { ok: true, settings: publicSettings() });
    }

    if (p === "/api/public/stats") {
      const d = db.get();
      return json(res, 200, {
        ok: true,
        counts: {
          formulas: d.formulas.length,
          videos: d.videos.length,
          exams: d.exams.length,
          foundations: d.foundations.length,
        },
        updatedAt: d.meta.updatedAt,
      });
    }

    if (p.startsWith("/api/public/") && method === "GET") {
      const name = p.slice("/api/public/".length);
      if (COLLECTIONS.includes(name)) {
        return json(res, 200, { ok: true, items: listPublic(name, url) });
      }
    }

    // ================= ADMIN AUTH =================
    if (p === "/api/admin/login" && method === "POST") {
      const body = await readBody(req);
      if (!auth.verifyPin(body.pin || "")) {
        db.log("login", "sai PIN");
        return json(res, 401, { ok: false, error: "PIN không đúng" });
      }
      const token = auth.makeToken(12);
      db.log("login", "đăng nhập thành công");
      return json(res, 200, { ok: true, token, expiresIn: 12 * 3600 });
    }

    if (p === "/api/admin/me") {
      return json(res, 200, { ok: isAdmin(req, url) });
    }

    // Toàn bộ /api/admin/* còn lại cần token
    if (p.startsWith("/api/admin/")) {
      if (!isAdmin(req, url)) {
        return json(res, 401, { ok: false, error: "Chưa xác thực" });
      }

      if (p === "/api/admin/logout") return json(res, 200, { ok: true });

      if (p === "/api/admin/overview") {
        const d = db.get();
        return json(res, 200, {
          ok: true,
          counts: {
            formulas: d.formulas.length,
            videos: d.videos.length,
            exams: d.exams.length,
            foundations: d.foundations.length,
          },
          settings: d.settings,
          logs: d.logs.slice(0, 40),
          subjects: SUBJECTS,
          grades: GRADES,
          updatedAt: d.meta.updatedAt,
        });
      }

      if (p === "/api/admin/settings" && method === "POST") {
        const body = await readBody(req);
        const s = db.get().settings;
        for (const k of ["siteName", "tagline", "contact", "youtubeChannel"]) {
          if (typeof body[k] === "string") s[k] = body[k].slice(0, 500);
        }
        db.save();
        db.log("settings", "cập nhật cấu hình");
        return json(res, 200, { ok: true, settings: s });
      }

      if (p === "/api/admin/logs") {
        return json(res, 200, { ok: true, logs: db.get().logs });
      }

      if (p === "/api/admin/export") {
        const d = db.get();
        return json(res, 200, { ok: true, data: d });
      }

      if (p === "/api/admin/seed" && method === "POST") {
        const body = await readBody(req).catch(() => ({}));
        const d = db.get();
        const seed = buildSeed();
        const mode = body.mode === "reset" ? "reset" : "merge";
        if (mode === "reset") {
          d.formulas = seed.formulas;
          d.videos = seed.videos;
          d.exams = seed.exams;
          d.foundations = seed.foundations;
        } else {
          for (const name of COLLECTIONS) {
            const existing = new Set(d[name].map((i) => i.title + "|" + i.subject + "|" + i.grade));
            for (const it of seed[name]) {
              if (!existing.has(it.title + "|" + it.subject + "|" + it.grade)) d[name].push(it);
            }
          }
        }
        db.save();
        db.flush();
        db.log("seed", "nạp dữ liệu mẫu (" + mode + ")");
        return json(res, 200, {
          ok: true,
          counts: {
            formulas: d.formulas.length,
            videos: d.videos.length,
            exams: d.exams.length,
            foundations: d.foundations.length,
          },
        });
      }

      // CRUD collection: /api/admin/{name}  (GET list, POST create)
      const crudMatch = p.match(/^\/api\/admin\/(formulas|videos|exams|foundations)$/);
      if (crudMatch) {
        const name = crudMatch[1];
        const d = db.get();
        if (method === "GET") {
          return json(res, 200, { ok: true, items: listPublic(name, url) });
        }
        if (method === "POST") {
          const body = await readBody(req);
          const item = sanitizeItem(name, body);
          item.id = db.newId(name.slice(0, 2));
          item.createdAt = Date.now();
          d[name].unshift(item);
          db.save();
          db.flush();
          db.log("create", name + ": " + item.title);
          return json(res, 200, { ok: true, item });
        }
        return json(res, 405, { ok: false, error: "Method not allowed" });
      }

      // /api/admin/{name}/{id}  (PUT, DELETE)
      const itemMatch = p.match(/^\/api\/admin\/(formulas|videos|exams|foundations)\/([^/]+)$/);
      if (itemMatch) {
        const name = itemMatch[1];
        const id = decodeURIComponent(itemMatch[2]);
        const d = db.get();
        const idx = d[name].findIndex((i) => i.id === id);
        if (idx === -1) return json(res, 404, { ok: false, error: "Không tìm thấy" });
        if (method === "PUT") {
          const body = await readBody(req);
          const updated = sanitizeItem(name, body, d[name][idx]);
          updated.updatedAt = Date.now();
          d[name][idx] = updated;
          db.save();
          db.flush();
          db.log("update", name + ": " + updated.title);
          return json(res, 200, { ok: true, item: updated });
        }
        if (method === "DELETE") {
          const removed = d[name].splice(idx, 1)[0];
          db.save();
          db.flush();
          db.log("delete", name + ": " + removed.title);
          return json(res, 200, { ok: true });
        }
        return json(res, 405, { ok: false, error: "Method not allowed" });
      }

      if (p === "/api/admin/reset" && method === "POST") {
        db.reset();
        db.log("reset", "xóa toàn bộ dữ liệu");
        return json(res, 200, { ok: true });
      }

      return json(res, 404, { ok: false, error: "API không tồn tại" });
    }

    // ================= STATIC =================
    if (method === "GET") {
      let rel = decodeURIComponent(p);
      if (rel === "/") rel = "/index.html";
      if (rel === "/admin" || rel === "/admin/") rel = "/admin.html";
      const safe = path
        .normalize(rel)
        .replace(/^(\.\.[/\\])+/, "")
        .replace(/^[/\\]+/, "");
      const filePath = path.join(PUBLIC_DIR, safe);
      if (filePath.startsWith(PUBLIC_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return serveFile(res, filePath);
      }
      // file upload trong DATA_DIR/uploads
      if (safe.startsWith("uploads/")) {
        const up = path.join(db.uploadsDir(), safe.slice("uploads/".length));
        if (up.startsWith(db.uploadsDir()) && fs.existsSync(up) && fs.statSync(up).isFile()) {
          return serveFile(res, up);
        }
      }
      return serveFile(res, path.join(PUBLIC_DIR, "404.html"), 404);
    }

    return json(res, 404, { ok: false, error: "Not found" });
  } catch (err) {
    console.error("[server]", err.message);
    return json(res, 400, { ok: false, error: err.message });
  }
}

const server = http.createServer(handler);

// đảm bảo db ghi ra đĩa khi tắt
function shutdown() {
  try {
    db.flush();
  } catch {}
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Trên Vercel (serverless) không tự mở cổng — api/index.js gọi `handler`.
if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    const d = db.get();
    console.log(`[edu-hub] listening on http://localhost:${PORT}`);
    console.log(
      `[edu-hub] dữ liệu: ${d.formulas.length} công thức · ${d.videos.length} video · ${d.exams.length} đề · ${d.foundations.length} lấy gốc`
    );
    if (!process.env.ADMIN_PIN && !process.env.ADMIN_PIN_HASH) {
      console.warn("[edu-hub] ⚠️  ADMIN_PIN chưa đặt — đang dùng mặc định '2026', hãy đổi khi deploy!");
    }
  });
}
