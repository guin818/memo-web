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
