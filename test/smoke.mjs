// tests/smoke.mjs — kiểm thử end-to-end hub công thức 9→12.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 3131;
const BASE = `http://127.0.0.1:${PORT}`;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "edu-test-"));
const PIN = "2468";

let pass = 0, fail = 0;
const ok = (m, c) => { if (c) { pass++; console.log("  ✅", m); } else { fail++; console.log("  ❌", m); } };

async function req(p, opts = {}) {
  const res = await fetch(BASE + p, {
    ...opts,
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
  });
  let body = null;
  try { body = await res.json(); } catch {}
  return { status: res.status, body };
}

const child = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: String(PORT), ADMIN_PIN: PIN, DATA_DIR: TMP, APP_SECRET: "test-secret" },
  stdio: ["ignore", "pipe", "pipe"],
});
let booted = false;
child.stdout.on("data", (d) => { if (String(d).includes("listening")) booted = true; });
child.stderr.on("data", (d) => process.stderr.write("[srv] " + d));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 60 && !booted; i++) await wait(100);

try {
  console.log("▶ smoke test EDU FORMULA HUB");

  const h = await req("/api/health");
  ok("GET /api/health", h.status === 200 && h.body.ok);

  const s = await req("/api/public/settings");
  ok("GET /api/public/settings", s.status === 200 && s.body.settings.siteName);

  // login sai PIN bị chặn
  const bad = await req("/api/admin/login", { method: "POST", body: JSON.stringify({ pin: "0000" }) });
  ok("login sai PIN → 401", bad.status === 401);

  const good = await req("/api/admin/login", { method: "POST", body: JSON.stringify({ pin: PIN }) });
  ok("login đúng PIN → token", good.status === 200 && good.body.token);
  const token = good.body.token;
  const H = { authorization: "Bearer " + token };

  // seed
  const seed = await req("/api/admin/seed", { method: "POST", headers: H, body: JSON.stringify({ mode: "reset" }) });
  ok("seed nạp dữ liệu", seed.status === 200 && seed.body.counts.formulas > 0);
  ok("seed có lấy gốc", seed.body.counts.foundations > 0);
  ok("seed có video", seed.body.counts.videos > 0);
  ok("seed có đề", seed.body.counts.exams > 0);

  // public list + filter
  const all = await req("/api/public/formulas");
  ok("public formulas trả mảng", Array.isArray(all.body.items) && all.body.items.length > 0);

  const g10 = await req("/api/public/formulas?grade=10&subject=toan");
  ok("lọc grade+subject", g10.body.items.every((i) => String(i.grade) === "10" && i.subject === "toan"));

  const q = await req("/api/public/formulas?q=" + encodeURIComponent("nghiệm"));
  ok("tìm kiếm q", q.body.items.length > 0);

  // foundations
  const fd = await req("/api/public/foundations?subject=van");
  ok("lấy gốc lọc môn văn", fd.body.items.length > 0);

  // create
  const create = await req("/api/admin/videos", {
    method: "POST", headers: H,
    body: JSON.stringify({ title: "Test video", subject: "toan", grade: 9, url: "https://youtu.be/dQw4w9WgXcQ" }),
  });
  ok("POST tạo video", create.status === 200 && create.body.item.id);
  const vid = create.body.item.id;

  // create thiếu title → lỗi
  const noTitle = await req("/api/admin/videos", { method: "POST", headers: H, body: JSON.stringify({ subject: "toan" }) });
  ok("tạo thiếu title → 400", noTitle.status === 400);

  // update
  const upd = await req("/api/admin/videos/" + vid, {
    method: "PUT", headers: H,
    body: JSON.stringify({ title: "Test video (đã sửa)" }),
  });
  ok("PUT cập nhật", upd.status === 200 && upd.body.item.title.includes("đã sửa"));

  // delete
  const del = await req("/api/admin/videos/" + vid, { method: "DELETE", headers: H });
  ok("DELETE xoá video", del.status === 200);

  // không token bị chặn
  const noTok = await req("/api/admin/overview");
  ok("không token → 401", noTok.status === 401);

  // overview
  const ov = await req("/api/admin/overview", { headers: H });
  ok("overview có counts + logs", ov.status === 200 && ov.body.counts && Array.isArray(ov.body.logs));

  // settings
  const set = await req("/api/admin/settings", { method: "POST", headers: H, body: JSON.stringify({ siteName: "Hub Test" }) });
  ok("đổi settings", set.status === 200 && set.body.settings.siteName === "Hub Test");

  // static
  const home = await fetch(BASE + "/");
  ok("trang chủ 200", home.status === 200);
  const adminPage = await fetch(BASE + "/admin");
  ok("trang /admin 200", adminPage.status === 200);
  const css = await fetch(BASE + "/style.css");
  ok("style.css đúng content-type", (css.headers.get("content-type") || "").includes("text/css"));
  const nf = await fetch(BASE + "/khong-ton-tai-xyz");
  ok("404 cho trang lạ", nf.status === 404);

  // db.json ghi ra đĩa
  await wait(1200);
  const dbf = path.join(TMP, "db.json");
  ok("db.json ghi ra đĩa", fs.existsSync(dbf));
  const parsed = fs.existsSync(dbf) ? JSON.parse(fs.readFileSync(dbf, "utf8")) : {};
  ok("db.json giữ dữ liệu seed", (parsed.formulas || []).length > 0);

  console.log("──────────────");
  console.log(`PASS ${pass} · FAIL ${fail}`);
  process.exitCode = fail ? 1 : 0;
} catch (e) {
  console.error("LỖI TEST:", e);
  process.exitCode = 1;
} finally {
  child.kill("SIGTERM");
  await wait(300);
  fs.rmSync(TMP, { recursive: true, force: true });
}
