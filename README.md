# 실시간 협업 웹앱 MVP

Notion + Kanban + Whiteboard + AI 요약을 통합한 협업 툴 MVP

## ⚡ 빠른 시작 (5분)

```bash
# 1. 의존성 설치
npm run install:all

# 2. PostgreSQL 실행 (Docker)
docker run --name postgres-collab -e POSTGRES_PASSWORD=password -e POSTGRES_DB=collab_mvp -p 5432:5432 -d postgres:14

# 3. DB 마이그레이션
cd server && npx prisma migrate dev --name init && npx prisma generate && cd ..

# 4. 서버 실행
npm run dev
```

브라우저에서 http://localhost:5173 접속

자세한 내용은 [QUICKSTART.md](./QUICKSTART.md) 또는 [SETUP.md](./SETUP.md) 참고

## 🚀 상세 가이드

### 1. 의존성 설치
```bash
# 루트
npm install

# 백엔드
cd server && npm install

# 프론트엔드
cd client && npm install
```

### 2. 환경 변수 설정

**server/.env**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/collab_mvp"
JWT_SECRET="your-secret-key-change-in-production"
OPENAI_API_KEY="sk-your-openai-key"
PORT=3001
```

**client/.env**
```env
VITE_API_URL=http://localhost:3001
```

### 3. 데이터베이스 설정
```bash
cd server
npx prisma migrate dev
npx prisma generate
```

### 4. 개발 서버 실행
```bash
# 루트에서
npm run dev
```

- 프론트엔드: http://localhost:5173
- 백엔드: http://localhost:3001

## 📁 프로젝트 구조

```
collab-mvp/
├── server/                 # NestJS 백엔드
│   ├── src/
│   │   ├── auth/          # 인증 모듈
│   │   ├── workspace/    # 워크스페이스
│   │   ├── document/      # 문서
│   │   ├── task/          # 태스크
│   │   ├── comment/       # 코멘트
│   │   ├── whiteboard/    # 화이트보드
│   │   └── ai/            # AI 요약
│   └── prisma/            # DB 스키마
└── client/                # React 프론트엔드
    └── src/
        ├── pages/         # 페이지
        ├── components/    # 컴포넌트
        ├── store/         # Zustand 상태
        └── services/      # API 호출
```

## 🎯 MVP 기능

- ✅ 인증 (이메일 기반)
- ✅ Workspace 생성/참여
- ✅ 문서 작성 (Markdown)
- ✅ 태스크 관리 (Kanban)
- ✅ 코멘트 & 멘션
- ✅ 화이트보드 (간단한 Canvas)
- ✅ AI 요약

