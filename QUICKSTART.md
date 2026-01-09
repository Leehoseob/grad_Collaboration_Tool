# ⚡ 빠른 시작 (5분)

## 1단계: 의존성 설치
```bash
npm run install:all
```

## 2단계: PostgreSQL 실행 (Docker)
```bash
docker run --name postgres-collab \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=collab_mvp \
  -p 5432:5432 \
  -d postgres:14
```

## 3단계: DB 마이그레이션
```bash
cd server
npx prisma migrate dev --name init
npx prisma generate
cd ..
```

## 4단계: 서버 실행
```bash
npm run dev
```

## 5단계: 브라우저에서 접속
- http://localhost:5173

## 완료! 🎉

이제 회원가입하고 워크스페이스를 만들어보세요.

---

**문제가 있나요?** `SETUP.md`를 참고하세요.

