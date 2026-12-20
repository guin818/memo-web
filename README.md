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
이 앱은 **Node 서버가 필요**합니다. GitHub Pages 는 정적 호스팅이라
`server.js` 를 실행하지 못하고, `/api/memos` 요청이 404(GET) · 405(POST/PUT/DELETE)
로 떨어집니다. 화면만 뜨고 메모는 저장되지 않습니다.

Render 블루프린트(`render.yaml`)가 들어 있습니다.

1. render.com 에 GitHub 계정으로 로그인
2. **New → Blueprint** 에서 이 레포 선택
3. `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` 입력 (`sync: false` 라 저장소엔 안 들어감)
4. 배포 후 `https://<이름>.onrender.com` 에서 동작 확인

`PORT` 는 호스팅이 주는 값을 `server.js` 가 그대로 씁니다.
