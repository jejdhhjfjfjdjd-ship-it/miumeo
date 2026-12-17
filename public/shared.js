// shared.js — tiện ích dùng chung cho landing & admin.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

function toast(msg, kind = "") {
  let box = $("#toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) throw new Error(data.error || "Lỗi " + res.status);
  return data;
}

const GRADE_CLASS = { 9: "g9", 10: "g10", 11: "g11", 12: "g12" };

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Render công thức bằng KaTeX nếu có, fallback text.
function renderMath(el, latex, display = true) {
  if (window.katex && latex) {
    try {
      katex.render(latex, el, { throwOnError: false, displayMode: display });
      return;
    } catch {}
  }
  el.textContent = latex || "";
}

function ytId(url) {
  if (!url) return "";
  const m = String(url).match(
    /(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/
  );
  return m ? m[1] : "";
}
