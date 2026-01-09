# 🚀 로컬 실행 가이드

## 1. 사전 요구사항

- Node.js 18+ 
- PostgreSQL 14+ (또는 Docker)
- npm 또는 yarn

## 2. 빠른 시작

### 2-1. 의존성 설치
```bash
# 루트에서 모든 의존성 한번에 설치
npm run install:all
```

### 2-2. PostgreSQL 설정

**옵션 A: Docker 사용 (권장)**
```bash
docker run --name postgres-collab \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=collab_mvp \
  -p 5432:5432 \
  -d postgres:14
```

**옵션 B: 로컬 PostgreSQL**
```bash
# PostgreSQL 설치 후
createdb collab_mvp
```

### 2-3. 환경 변수 설정

**server/.env** 파일이 이미 생성되어 있습니다. 필요시 수정:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/collab_mvp"
JWT_SECRET="dev-secret-key-min-32-characters-long-for-jwt"
OPENAI_API_KEY=""  # AI 기능 사용 시에만 필요
PORT=3001
CLIENT_URL="http://localhost:5173"
```

**client/.env** 파일도 이미 생성되어 있습니다:
```env
VITE_API_URL=http://localhost:3001
```

### 2-4. 데이터베이스 마이그레이션
```bash
cd server
npx prisma migrate dev --name init
npx prisma generate
cd ..
```

### 2-5. 개발 서버 실행
```bash
# 루트에서 실행 (프론트엔드 + 백엔드 동시 실행)
npm run dev
```

또는 개별 실행:
```bash
# 터미널 1: 백엔드
cd server && npm run start:dev

# 터미널 2: 프론트엔드
cd client && npm run dev
```

## 3. 접속

- **프론트엔드**: http://localhost:5173
- **백엔드 API**: http://localhost:3001/api
- **Prisma Studio** (DB 관리): `cd server && npx prisma studio`

## 4. 첫 사용자 생성

1. http://localhost:5173 접속
2. "회원가입" 클릭
3. 이메일, 비밀번호, 이름 입력
4. 로그인 후 워크스페이스 생성

## 5. 문제 해결

### PostgreSQL 연결 오류
```bash
# Docker 컨테이너 확인
docker ps

# 컨테이너가 없으면 다시 실행
docker start postgres-collab
# 또는
docker run --name postgres-collab -e POSTGRES_PASSWORD=password -e POSTGRES_DB=collab_mvp -p 5432:5432 -d postgres:14
```

### 포트 충돌
- 백엔드 포트 변경: `server/.env`의 `PORT=3001` 수정
- 프론트엔드 포트 변경: `client/vite.config.ts`의 `port: 5173` 수정

### Prisma 오류
```bash
cd server
npx prisma generate
npx prisma migrate reset  # 데이터 초기화 (주의!)
```

## 6. 개발 스크립트

```bash
# 전체 설치
npm run install:all

# 개발 서버 (프론트 + 백엔드)
npm run dev

# 백엔드만
npm run dev:server

# 프론트엔드만
npm run dev:client
```

