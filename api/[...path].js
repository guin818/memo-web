// Vercel 서버리스 함수.
// 이 catch-all 덕분에 /api/memos, /api/memos/3/pin 같은 경로가 전부 여기로 들어오고,
// Express app 이 (req, res) 핸들러라 그대로 넘기면 된다.
export { default } from "../server.js";
