// app.js — logic trang chủ: lọc theo khối/môn, tìm kiếm, render.
let state = { grade: "", subject: "", q: "", data: {} };

const SUBJ_NAME = { toan: "Toán", van: "Văn", anh: "Anh" };

function badge(grade, subject) {
  const g = GRADE_CLASS[grade] || "g9";
  const s = SUBJ_NAME[subject] || subject || "";
  return `<span class="badge ${g}">Lớp ${grade}${s ? " · " + s : ""}</span>`;
}

function match(it) {
  if (state.grade && String(it.grade) !== state.grade) return false;
  if (state.subject && it.subject !== state.subject) return false;
  if (state.q) {
    const hay = JSON.stringify(it).toLowerCase();
    if (!hay.includes(state.q)) return false;
  }
  return true;
}

function renderFormulas() {
  const items = (state.data.formulas || []).filter(match);
  const grid = $("#fmGrid");
  $("#fmCount").textContent = items.length + " mục";
  if (!items.length) {
    grid.innerHTML = `<div class="empty">Chưa có công thức phù hợp. Admin thêm trong trang quản trị.</div>`;
    return;
  }
  grid.innerHTML = "";
  for (const it of items) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${esc(it.title)} ${badge(it.grade, it.subject)}</h3>
      ${it.topic ? `<div class="meta">📂 ${esc(it.topic)}</div>` : ""}
      <div class="formula"></div>
      ${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}
    `;
    grid.appendChild(card);
    renderMath(card.querySelector(".formula"), it.latex, true);
  }
}

function renderVideos() {
  let items = (state.data.videos || []).filter(match);
  const grid = $("#vdGrid");
  $("#vdCount").textContent = items.length + " bài";
  if (!items.length) {
    grid.innerHTML = `<div class="empty">Chưa có bài giảng. Admin gắn link YouTube trong trang quản trị.</div>`;
    return;
  }
  grid.innerHTML = "";
  for (const it of items) {
    const id = ytId(it.url);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${esc(it.title)} ${badge(it.grade, it.subject)}</h3>
      ${id
        ? `<div style="margin:8px 0;border-radius:10px;overflow:hidden;aspect-ratio:16/9">
             <iframe width="100%" height="100%" src="https://www.youtube.com/embed/${esc(id)}"
               title="${esc(it.title)}" frameborder="0" allowfullscreen loading="lazy"></iframe></div>`
        : `<div class="empty" style="padding:16px;font-size:13px">🔗 Chưa gắn link YouTube</div>`}
      ${it.channel ? `<div class="meta">📺 ${esc(it.channel)}</div>` : ""}
      ${it.url ? `<div class="meta"><a href="${esc(it.url)}" target="_blank" rel="noopener">Mở trên YouTube ↗</a></div>` : ""}
    `;
    grid.appendChild(card);
  }
}

function renderExams() {
  const items = (state.data.exams || []).filter(match);
  const grid = $("#exGrid");
  $("#exCount").textContent = items.length + " tài liệu";
  if (!items.length) {
    grid.innerHTML = `<div class="empty">Chưa có đề thi. Admin thêm link file hoặc upload trong trang quản trị.</div>`;
    return;
  }
  grid.innerHTML = "";
  for (const it of items) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${esc(it.title)} ${badge(it.grade, it.subject)}</h3>
      <div class="meta">${it.type ? "🏷️ " + esc(it.type) : ""}</div>
      ${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}
      ${it.url
        ? `<a class="btn sec" style="margin-top:10px;display:inline-block" href="${esc(it.url)}" target="_blank" rel="noopener">📥 Tải / Xem đề</a>`
        : `<div class="meta" style="margin-top:8px">⏳ Chưa có link file</div>`}
    `;
    grid.appendChild(card);
  }
}

function renderFoundations() {
  let items = (state.data.foundations || []);
  if (state.subject) items = items.filter((i) => i.subject === state.subject);
  if (state.q) items = items.filter((i) => JSON.stringify(i).toLowerCase().includes(state.q));
  const grid = $("#fdGrid");
  $("#fdCount").textContent = items.length + " mục";
  if (!items.length) {
    grid.innerHTML = `<div class="empty">Chưa có mục lấy gốc.</div>`;
    return;
  }
  grid.innerHTML = "";
  for (const it of items) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${esc(it.title)} <span class="badge">${esc(SUBJ_NAME[it.subject] || it.subject)}${it.level === "loss" ? " · mất gốc" : ""}</span></h3>
      <p class="note" style="font-size:13.5px;color:var(--fg)">${esc(it.content)}</p>
      ${it.link ? `<div class="meta"><a href="${esc(it.link)}" target="_blank" rel="noopener">↗ Tài liệu</a></div>` : ""}
    `;
    grid.appendChild(card);
  }
}

function renderAll() {
  renderFormulas();
  renderVideos();
  renderExams();
  renderFoundations();
}

function renderStats(settings) {
  const c = state.data._counts || {};
  $("#stats").innerHTML = `
    <div class="stat"><b>${c.formulas || 0}</b><span>công thức</span></div>
    <div class="stat"><b>${c.videos || 0}</b><span>bài giảng</span></div>
    <div class="stat"><b>${c.exams || 0}</b><span>đề thi</span></div>
    <div class="stat"><b>${c.foundations || 0}</b><span>lấy gốc</span></div>
  `;
}

async function load() {
  const [setRes, statsRes, fm, vd, ex, fd] = await Promise.all([
    api("/api/public/settings"),
    api("/api/public/stats"),
    api("/api/public/formulas"),
    api("/api/public/videos"),
    api("/api/public/exams"),
    api("/api/public/foundations"),
  ]);
  const s = setRes.settings;
  state.data = {
    formulas: fm.items,
    videos: vd.items,
    exams: ex.items,
    foundations: fd.items,
    _counts: statsRes.counts,
  };
  document.title = s.siteName + " · Kho công thức, bài giảng, đề thi";
  $("#brandName").textContent = s.siteName;
  $("#heroTitle").textContent = s.siteName;
  $("#heroTag").textContent = s.tagline;
  $("#footName").textContent = s.siteName;
  $("#footContact").textContent = s.contact || s.youtubeChannel || "";
  renderStats(s);
  renderAll();
}

function bindControls() {
  $$("#gradeSeg button").forEach((b) =>
    b.addEventListener("click", () => {
      $$("#gradeSeg button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      state.grade = b.dataset.grade;
      renderAll();
    })
  );
  $$("#subjSeg button").forEach((b) =>
    b.addEventListener("click", () => {
      $$("#subjSeg button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      state.subject = b.dataset.subject;
      renderAll();
    })
  );
  let t;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(t);
    t = setTimeout(() => {
      state.q = e.target.value.trim().toLowerCase();
      renderAll();
    }, 180);
  });
  $("#yr").textContent = new Date().getFullYear();
}

bindControls();
load().catch((e) => toast(e.message, "err"));
