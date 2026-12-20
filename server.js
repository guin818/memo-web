import express from "express";
import { createClient } from "@libsql/client";

const missing = ["TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"].filter((k) => !process.env[k]);
if (missing.length) {
  const msg =
    `환경변수 ${missing.join(", ")} 가 없습니다. ` +
    `로컬이면 .env.example 을 참고해 .env 를 만들고, ` +
    `버셀이면 Settings > Environment Variables 에 넣으세요.`;
  // 서버리스에서 process.exit 을 하면 이유 없이 500 만 뜬다. 던져야 로그에 남는다.
  if (process.env.VERCEL) throw new Error(msg);
  console.error(msg);
  process.exit(1);
}

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

await db.execute(`CREATE TABLE IF NOT EXISTS memos (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL DEFAULT '',
  content    TEXT    NOT NULL DEFAULT '',
  pinned     INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
)`);

const toMemo = (r) => ({
  id: Number(r.id),
  title: r.title,
  content: r.content,
  pinned: Boolean(r.pinned),
  created_at: r.created_at,
  updated_at: r.updated_at,
});

async function getMemo(id) {
  const rs = await db.execute({ sql: "SELECT * FROM memos WHERE id = ?", args: [id] });
  return rs.rows[0] ? toMemo(rs.rows[0]) : null;
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "잘못된 id" });
    return null;
  }
  return id;
}

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("docs"));

// 목록 (고정된 메모가 먼저)
app.get("/api/memos", async (_req, res) => {
  const rs = await db.execute(
    "SELECT * FROM memos ORDER BY pinned DESC, updated_at DESC, id DESC"
  );
  res.json(rs.rows.map(toMemo));
});

// 생성
app.post("/api/memos", async (req, res) => {
  const title = String(req.body?.title ?? "");
  const content = String(req.body?.content ?? "");
  if (!title.trim() && !content.trim()) {
    return res.status(400).json({ error: "제목이나 내용을 입력하세요." });
  }
  const rs = await db.execute({
    sql: "INSERT INTO memos (title, content) VALUES (?, ?)",
    args: [title, content],
  });
  res.status(201).json(await getMemo(Number(rs.lastInsertRowid)));
});

// 수정
app.put("/api/memos/:id", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const title = String(req.body?.title ?? "");
  const content = String(req.body?.content ?? "");
  const rs = await db.execute({
    sql: `UPDATE memos SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?`,
    args: [title, content, id],
  });
  if (rs.rowsAffected === 0) return res.status(404).json({ error: "메모를 찾을 수 없습니다." });
  res.json(await getMemo(id));
});

// 고정 토글
app.patch("/api/memos/:id/pin", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const rs = await db.execute({
    sql: "UPDATE memos SET pinned = 1 - pinned WHERE id = ?",
    args: [id],
  });
  if (rs.rowsAffected === 0) return res.status(404).json({ error: "메모를 찾을 수 없습니다." });
  res.json(await getMemo(id));
});

// 삭제
app.delete("/api/memos/:id", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const rs = await db.execute({ sql: "DELETE FROM memos WHERE id = ?", args: [id] });
  if (rs.rowsAffected === 0) return res.status(404).json({ error: "메모를 찾을 수 없습니다." });
  res.status(204).end();
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "서버 오류가 발생했습니다." });
});

// Vercel 에서는 서버리스 함수(api/[...path].js)가 이 app 을 직접 호출한다.
// 그 환경에선 포트를 열면 안 되므로 listen 을 건너뛴다.
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`메모 앱 실행 중: http://localhost:${port}`));
}

export default app;
