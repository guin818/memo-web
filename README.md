# 메모

Turso(libSQL) + Express 로 만든 간단한 메모 웹 앱입니다.

## 기능
- 메모 작성 / 조회 / 수정 / 삭제
- 자동 저장 (입력을 멈추면 저장)
- 중요 메모 상단 고정 (📌)

## 실행
```bash
npm install
cp .env.example .env   # TURSO_DATABASE_URL, TURSO_AUTH_TOKEN 입력
npm start              # http://localhost:3000
```

개발 중에는 `npm run dev` 로 파일 변경 시 자동 재시작됩니다.
`memos` 테이블은 서버 시작 시 자동으로 만들어집니다.

> `.env` 에는 인증 토큰이 들어 있어 `.gitignore` 로 제외되므로 GitHub 에 올라가지 않습니다.

## 구조
- `server.js` — Express 서버. `/api/memos` CRUD 와 정적 파일 서빙.
- `docs/` — 화면(`index.html`, `style.css`, `app.js`). GitHub Pages 가 레포 루트 또는
  `/docs` 만 서빙할 수 있어서 이 이름을 쓴다.

## 배포
이 앱은 **Node 서버가 필요**합니다. GitHub Pages 는 정적 호스팅이라 `server.js` 를
실행하지 못하고, `/api/memos` 가 404(GET) · 405(POST/PUT/DELETE) 로 떨어집니다.
화면만 뜨고 메모는 저장되지 않습니다.

### Vercel (현재 사용)
- `api/[...path].js` — 서버리스 함수. `/api/...` 전부를 받아 Express `app` 에 넘긴다.
- `vercel.json`:
  - `outputDirectory: "docs"` — 화면 파일은 버셀이 정적으로 서빙한다.
  - `framework: null` (= Other) — **반드시 필요하다.** 이게 없으면 버셀이 Express
    프리셋으로 자동 감지해 entrypoint 를 직접 찾는데, `docs/app.js` 를 집고는
    거기에 express import 가 없어서 `No entrypoint found which imports express` 로
    빌드가 깨진다.
- `server.js` 는 `VERCEL` 환경변수가 있으면 `listen()` 을 건너뛰고 `app` 을 export 한다.

버셀 대시보드 → Settings → Environment Variables 에 `TURSO_DATABASE_URL`,
`TURSO_AUTH_TOKEN` 을 넣어야 합니다. 값이 없으면 함수가 뜨자마자 죽습니다.

### Render (대안)
`render.yaml` 블루프린트가 들어 있습니다. 코드를 고치지 않고 그대로 돌리는 방식이며,
무료 플랜은 15분 유휴 후 잠듭니다.
