const $ = (id) => document.getElementById(id);
const listEl = $("list"), countEl = $("count"), editor = $("editor");
const titleEl = $("title"), textEl = $("text"), statusEl = $("status");
const pinBtn = $("pinBtn"), ask = $("ask");

let memos = [];
let cur = null;        // { id: number|null, pinned: boolean }
let timer = null;      // 자동 저장 타이머

async function api(path, method = "GET", body) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `요청 실패 (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

const when = (s) => {
  const d = new Date(s.replace(" ", "T") + "Z");      // DB 는 UTC 로 저장
  const today = new Date().toDateString() === d.toDateString();
  return today
    ? d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("ko-KR", { year: "2-digit", month: "2-digit", day: "2-digit" });
};

function render() {
  countEl.textContent = memos.length ? `${memos.length}개` : "";
  if (!memos.length) {
    listEl.className = "";
    listEl.innerHTML = `<div class="empty">아직 메모가 없어요.<br>오른쪽 아래 + 를 눌러 보세요.</div>`;
    return;
  }
  listEl.className = "list";
  listEl.replaceChildren(...memos.map((m) => {
    const el = document.createElement("div");
    el.className = "card";
    const t = document.createElement("div");
    t.className = m.title.trim() ? "t" : "t none";
    t.textContent = m.title.trim() || "제목 없음";
    el.append(t);
    if (m.content.trim()) {
      const p = document.createElement("div");
      p.className = "p";
      p.textContent = m.content;
      el.append(p);
    }
    const d = document.createElement("div");
    d.className = "d";
    d.textContent = when(m.updated_at);
    el.append(d);
    if (m.pinned) {
      const pin = document.createElement("span");
      pin.className = "pin";
      pin.textContent = "📌";
      el.append(pin);
    }
    el.onclick = () => open(m);
    return el;
  }));
}

async function load() {
  try {
    memos = await api("/api/memos");
    render();
  } catch (e) {
    listEl.innerHTML = `<div class="empty">불러오지 못했어요.<br>${e.message}</div>`;
  }
}

// ---------- 편집 ----------
function open(memo) {
  cur = { id: memo?.id ?? null, pinned: memo?.pinned ?? false };
  titleEl.value = memo?.title ?? "";
  textEl.value = memo?.content ?? "";
  $("meta").textContent = memo ? `${when(memo.created_at)}에 만듦` : "";
  statusEl.textContent = "";
  statusEl.className = "";
  pinBtn.classList.toggle("on", cur.pinned);
  editor.classList.add("on");
  (memo ? textEl : titleEl).focus();
}

function close() {
  editor.classList.remove("on");
  cur = null;
  load();
}

async function save() {
  if (!cur) return;
  clearTimeout(timer);
  const title = titleEl.value, content = textEl.value;
  if (!cur.id && !title.trim() && !content.trim()) return;   // 빈 새 메모는 저장하지 않음
  statusEl.className = "";
  statusEl.textContent = "저장 중…";
  try {
    if (cur.id) {
      await api(`/api/memos/${cur.id}`, "PUT", { title, content });
    } else {
      const made = await api("/api/memos", "POST", { title, content });
      cur.id = made.id;
      if (cur.pinned) await api(`/api/memos/${cur.id}/pin`, "PATCH");
    }
    statusEl.textContent = "저장됨";
  } catch (e) {
    statusEl.className = "bad";
    statusEl.textContent = e.message;
  }
}

const queueSave = () => { clearTimeout(timer); timer = setTimeout(save, 700); };
titleEl.oninput = queueSave;
textEl.oninput = queueSave;

$("add").onclick = () => open(null);
$("back").onclick = async () => { await save(); close(); };

pinBtn.onclick = async () => {
  if (!cur) return;
  cur.pinned = !cur.pinned;
  pinBtn.classList.toggle("on", cur.pinned);
  if (!cur.id) return await save();            // 저장될 때 함께 반영
  try {
    await api(`/api/memos/${cur.id}/pin`, "PATCH");
  } catch (e) {
    statusEl.className = "bad";
    statusEl.textContent = e.message;
  }
};

// ---------- 삭제 ----------
$("delBtn").onclick = () => {
  if (!cur) return;
  if (!cur.id) return close();                 // 아직 저장 안 된 메모
  ask.classList.add("on");
};
$("askNo").onclick = () => ask.classList.remove("on");
$("askYes").onclick = async () => {
  ask.classList.remove("on");
  clearTimeout(timer);
  try {
    await api(`/api/memos/${cur.id}`, "DELETE");
    close();
  } catch (e) {
    statusEl.className = "bad";
    statusEl.textContent = e.message;
  }
};

document.onkeydown = (e) => {
  if (e.key !== "Escape") return;
  if (ask.classList.contains("on")) ask.classList.remove("on");
  else if (editor.classList.contains("on")) $("back").onclick();
};

load();
