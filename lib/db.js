// lib/db.js — JSON store thuần Node, không dependency.
// Ghi atomic (tmp + rename), debounce, merge default sâu.
import fs from "node:fs";
import path from "node:path";
import * as remote from "./remote.js";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export const GRADE_LIST = [9, 10, 11, 12];
export const SUBJECTS = [
  { id: "toan", name: "Toán", icon: "📐" },
  { id: "van", name: "Ngữ văn", icon: "📖" },
  { id: "anh", name: "Tiếng Anh", icon: "🔤" },
];

function defaults() {
  return {
    settings: {
      siteName: "Công Thức 9→12",
      tagline: "Kho công thức · bài giảng · đề thi cho 3 môn Toán – Văn – Anh",
      contact: "",
      youtubeChannel: "",
    },
    // Công thức / cấu trúc kiến thức theo khối + môn + chủ đề
    formulas: [],
    // Bài giảng YouTube
    videos: [],
    // File đề / đáp án / chuyên đề
    exams: [],
    // Mục "Lấy gốc" — kiến thức nền tảng
    foundations: [],
    logs: [],
    meta: { version: 1, createdAt: Date.now(), updatedAt: Date.now() },
  };
}

export function defaultsPublic() {
  return defaults();
}

let _cache = null;
let _timer = null;
let _dirty = false;

function deepMerge(base, patch) {
  if (Array.isArray(base) || Array.isArray(patch)) return patch === undefined ? base : patch;
  if (typeof base !== "object" || base === null) return patch === undefined ? base : patch;
  if (typeof patch !== "object" || patch === null) return base;
  const out = { ...base };
  for (const k of Object.keys(patch)) out[k] = deepMerge(base[k], patch[k]);
  return out;
}

function ensureDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error("[db] mkdir failed:", err.message);
  }
}

export function uploadsDir() {
  const dir = path.join(DATA_DIR, "uploads");
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {}
  return dir;
}

export function get() {
  if (_cache) return _cache;
  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw);
      _cache = deepMerge(defaults(), parsed);
    } catch (err) {
      console.error("[db] read failed, using defaults:", err.message);
      _cache = defaults();
    }
  } else {
    _cache = defaults();
  }
  return _cache;
}

function writeNow() {
  if (!_dirty || !_cache) return;
  ensureDir();
  _cache.meta.updatedAt = Date.now();
  const tmp = DB_FILE + ".tmp";
  try {
    fs.writeFileSync(tmp, JSON.stringify(_cache, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
    _dirty = false;
  } catch (err) {
    console.error("[db] write failed:", err.message);
  }
}

export function save() {
  _dirty = true;
  if (_timer) return;
  _timer = setTimeout(() => {
    _timer = null;
    writeNow();
  }, 400);
}

export function flush() {
  if (_timer) {
    clearTimeout(_timer);
    _timer = null;
  }
  writeNow();
}

export function log(action, detail = "") {
  const db = get();
  db.logs.unshift({ at: Date.now(), action, detail });
  if (db.logs.length > 300) db.logs.length = 300;
  save();
}

export function reset() {
  _cache = defaults();
  save();
  flush();
}

// ---------- serverless (Vercel): kho bền qua Redis REST ----------
// Nạp dữ liệu mới nhất từ Redis trước khi xử lý request.
export async function hydrate() {
  if (!remote.remoteEnabled()) return;
  try {
    const data = await remote.remoteGet();
    if (data) _cache = deepMerge(defaults(), data);
    else if (!_cache) _cache = defaults();
  } catch (err) {
    console.error("[db] hydrate failed:", err.message);
    if (!_cache) _cache = defaults();
  }
}

// Ghi dữ liệu lên Redis (gọi sau khi handler trả response).
export async function persist() {
  if (!remote.remoteEnabled() || !_cache) return;
  try {
    writeNowDiskOnly();
    await remote.remoteSet(_cache);
  } catch (err) {
    console.error("[db] persist failed:", err.message);
  }
}

// Ghi file local (bỏ qua debounce), dùng cho môi trường serverless.
function writeNowDiskOnly() {
  if (!_cache) return;
  try {
    ensureDir();
    const tmp = DB_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(_cache, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
    _dirty = false;
  } catch {}
}

// id ngắn, đủ tránh trùng trong thực tế
export function newId(prefix = "id") {
  return (
    prefix +
    "_" +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 7)
  );
}
