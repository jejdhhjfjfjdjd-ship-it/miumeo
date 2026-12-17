// admin.js — quản trị: login PIN, CRUD 4 mục, settings, seed, logs.
let TOKEN = localStorage.getItem("edu_token") || "";

function authFetch(path, opts = {}) {
  return api(path, {
    ...opts,
    headers: { authorization: "Bearer " + TOKEN, ...(opts.headers || {}) },
  });
}

const LABELS = {
  formulas: { name: "công thức", fields: ["title", "topic", "grade", "subject", "latex", "note"] },
  videos: { name: "bài giảng", fields: ["title", "channel", "grade", "subject", "url"] },
  exams: { name: "đề thi", fields: ["title", "type", "grade", "subject", "url", "note"] },
  foundations: { name: "mục lấy gốc", fields: ["title", "subject", "level", "content", "link"] },
};

function showDash(show) {
  $("#loginBox").style.display = show ? "none" : "block";
  $("#dash").style.display = show ? "block" : "none";
  $("#logoutBtn").style.display = show ? "inline-block" : "none";
}

async function login() {
  const pin = $("#pin").value;
  if (!pin) return toast("Nhập PIN", "err");
  try {
    const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ pin }) });
    TOKEN = r.token;
    localStorage.setItem("edu_token", TOKEN);
    toast("Đăng nhập thành công ✅", "ok");
    await boot();
  } catch (e) {
    toast(e.message, "err");
  }
}

function logout() {
  localStorage.removeItem("edu_token");
  TOKEN = "";
  showDash(false);
  toast("Đã đăng xuất");
}

async function boot() {
  try {
    const ov = await authFetch("/api/admin/overview");
    showDash(true);
    renderOverview(ov);
    await refreshAll();
  } catch {
    showDash(false);
  }
}

function renderOverview(ov) {
  const c = ov.counts;
  $("#ovStats").innerHTML = `
    <div class="stat"><b>${c.formulas}</b><span>công thức</span></div>
    <div class="stat"><b>${c.videos}</b><span>bài giảng</span></div>
    <div class="stat"><b>${c.exams}</b><span>đề thi</span></div>
    <div class="stat"><b>${c.foundations}</b><span>lấy gốc</span></div>
  `;
  $("#updatedAt").textContent =
    "cập nhật " + new Date(ov.updatedAt).toLocaleString("vi-VN");
  const s = ov.settings;
  $("#st_siteName").value = s.siteName || "";
  $("#st_tagline").value = s.tagline || "";
  $("#st_contact").value = s.contact || "";
  $("#st_youtubeChannel").value = s.youtubeChannel || "";
}

function rowHtml(name, it) {
  const sub = { toan: "Toán", van: "Văn", anh: "Anh" }[it.subject] || it.subject || "";
  const subTxt = [];
  if (it.grade) subTxt.push("Lớp " + it.grade);
  if (sub) subTxt.push(sub);
  if (it.topic) subTxt.push(it.topic);
  if (it.type) subTxt.push(it.type);
  if (it.level === "loss") subTxt.push("mất gốc");
  const preview = it.latex || it.url || it.content || it.channel || "";
  return `<div class="row" data-id="${esc(it.id)}">
    <div class="info">
      <b>${esc(it.title)}</b>
      <small>${esc(subTxt.join(" · "))}${preview ? " — " + esc(String(preview).slice(0, 60)) : ""}</small>
    </div>
    <div class="acts">
      <button class="iconbtn edit">✏️</button>
      <button class="iconbtn del">🗑️</button>
    </div>
  </div>`;
}

async function refreshList(name) {
  const box = $("#" + name.slice(0, 2) + "_list");
  let items = [];
  try {
    const r = await authFetch("/api/admin/" + name);
    items = r.items;
  } catch (e) {
    box.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    return;
  }
  // filter cho formulas
  if (name === "formulas") {
    const g = $("#fm_fgrade").value;
    const s = $("#fm_fsubj").value;
    if (g) items = items.filter((i) => String(i.grade) === g);
    if (s) items = items.filter((i) => i.subject === s);
    const cnt = $("#fm_list_count");
    if (cnt) cnt.textContent = items.length + " mục";
  }
  if (!items.length) {
    box.innerHTML = `<div class="empty">Chưa có ${LABELS[name].name}. Thêm ở form phía trên hoặc nạp dữ liệu mẫu.</div>`;
    return;
  }
  box.innerHTML = items.map((it) => rowHtml(name, it)).join("");
  box.querySelectorAll(".row").forEach((row) => {
    const id = row.dataset.id;
    row.querySelector(".del").onclick = () => delItem(name, id, row);
    row.querySelector(".edit").onclick = () => editItem(name, id, items.find((x) => x.id === id));
  });
}

async function delItem(name, id, row) {
  if (!confirm("Xoá mục này?")) return;
  try {
    await authFetch("/api/admin/" + name + "/" + encodeURIComponent(id), { method: "DELETE" });
    toast("Đã xoá", "ok");
    refreshList(name);
  } catch (e) {
    toast(e.message, "err");
  }
}

async function editItem(name, id, it) {
  const title = prompt("Tiêu đề:", it.title || "");
  if (title === null) return;
  const body = { title };
  const map = {
    formulas: [["topic", "Chủ đề"], ["latex", "LaTeX/nội dung"], ["note", "Ghi chú"]],
    videos: [["url", "Link YouTube"], ["channel", "Kênh/GV"]],
    exams: [["url", "Link file"], ["note", "Ghi chú"]],
    foundations: [["content", "Nội dung"], ["link", "Link"]],
  };
  for (const [k, label] of map[name] || []) {
    const v = prompt(label + ":", it[k] || "");
    if (v !== null) body[k] = v;
  }
  try {
    await authFetch("/api/admin/" + name + "/" + encodeURIComponent(id), {
      method: "PUT",
      body: JSON.stringify(body),
    });
    toast("Đã cập nhật ✅", "ok");
    refreshList(name);
  } catch (e) {
    toast(e.message, "err");
  }
}

function collect(prefix, name) {
  const body = {};
  for (const f of LABELS[name].fields) {
    const el = $("#" + prefix + "_" + f);
    if (el) body[f] = el.value.trim();
  }
  return body;
}

async function add(name, prefix) {
  const body = collect(prefix, name);
  if (!body.title) return toast("Nhập tiêu đề", "err");
  try {
    await authFetch("/api/admin/" + name, { method: "POST", body: JSON.stringify(body) });
    toast("Đã thêm ✅", "ok");
    for (const f of LABELS[name].fields) {
      const el = $("#" + prefix + "_" + f);
      if (el && el.tagName === "INPUT") el.value = "";
    }
    await refreshList(name);
    const ov = await authFetch("/api/admin/overview");
    renderOverview(ov);
  } catch (e) {
    toast(e.message, "err");
  }
}

async function refreshAll() {
  for (const n of ["formulas", "videos", "exams", "foundations"]) await refreshList(n);
  try {
    const r = await authFetch("/api/admin/logs");
    $("#logBody").innerHTML = r.logs
      .map(
        (l) =>
          `<tr><td>${new Date(l.at).toLocaleString("vi-VN")}</td><td>${esc(l.action)}</td><td>${esc(l.detail)}</td></tr>`
      )
      .join("");
  } catch {}
}

function bindTabs() {
  $$(".tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".tabs button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      $$(".panel").forEach((p) => p.classList.remove("on"));
      $("#panel-" + b.dataset.tab).classList.add("on");
    })
  );
}

function bindActions() {
  $("#loginBtn").onclick = login;
  $("#pin").addEventListener("keydown", (e) => e.key === "Enter" && login());
  $("#logoutBtn").onclick = (e) => {
    e.preventDefault();
    logout();
  };
  $("#fm_add").onclick = () => add("formulas", "fm");
  $("#vd_add").onclick = () => add("videos", "vd");
  $("#ex_add").onclick = () => add("exams", "ex");
  $("#fd_add").onclick = () => add("foundations", "fd");
  $("#fm_fgrade").onchange = () => refreshList("formulas");
  $("#fm_fsubj").onchange = () => refreshList("formulas");

  $("#st_save").onclick = async () => {
    const body = {
      siteName: $("#st_siteName").value,
      tagline: $("#st_tagline").value,
      contact: $("#st_contact").value,
      youtubeChannel: $("#st_youtubeChannel").value,
    };
    try {
      await authFetch("/api/admin/settings", { method: "POST", body: JSON.stringify(body) });
      toast("Đã lưu cấu hình ✅", "ok");
    } catch (e) {
      toast(e.message, "err");
    }
  };
  $("#seed_merge").onclick = () => doSeed("merge");
  $("#seed_reset").onclick = () => {
    if (confirm("Ghi đè dữ liệu hiện tại bằng dữ liệu mẫu?")) doSeed("reset");
  };
  $("#wipe").onclick = async () => {
    if (!confirm("XOÁ TOÀN BỘ công thức, video, đề, lấy gốc?")) return;
    if (!confirm("Chắc chắn chứ? Không khôi phục được!")) return;
    try {
      await authFetch("/api/admin/reset", { method: "POST" });
      toast("Đã xoá toàn bộ", "ok");
      boot();
    } catch (e) {
      toast(e.message, "err");
    }
  };
}

async function doSeed(mode) {
  try {
    const r = await authFetch("/api/admin/seed", { method: "POST", body: JSON.stringify({ mode }) });
    toast(`Đã nạp ${r.counts.formulas} công thức, ${r.counts.videos} video…`, "ok");
    const ov = await authFetch("/api/admin/overview");
    renderOverview(ov);
    refreshAll();
  } catch (e) {
    toast(e.message, "err");
  }
}

bindTabs();
bindActions();
if (TOKEN) boot();
else showDash(false);
