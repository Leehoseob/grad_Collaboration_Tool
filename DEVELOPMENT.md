# 개발 가이드

## 📋 프로젝트 구조 요약

### 백엔드 (NestJS)
```
server/
├── src/
│   ├── auth/              # 인증 (회원가입, 로그인, JWT)
│   ├── workspace/         # 워크스페이스 CRUD
│   ├── document/          # 문서 CRUD (Markdown)
│   ├── task/              # 태스크 CRUD (Kanban)
│   ├── comment/           # 코멘트 (멘션 포함)
│   ├── whiteboard/        # 화이트보드 (WebSocket)
│   ├── ai/                # AI 요약 (OpenAI)
│   └── common/            # 공통 (Guard, Decorator)
└── prisma/
    └── schema.prisma      # DB 스키마
```

### 프론트엔드 (React + Vite)
```
client/
├── src/
│   ├── pages/             # 페이지 (Login, Register, WorkspacePage)
│   ├── components/        # 컴포넌트 (DocumentView, TaskView, WhiteboardView)
│   ├── store/             # Zustand 상태 관리
│   └── services/          # API 호출
```

## 🗄️ DB 스키마 핵심

- **User**: 사용자 (이메일, 비밀번호, 이름)
- **Workspace**: 워크스페이스
- **WorkspaceMember**: 워크스페이스 멤버 (역할: owner/admin/member)
- **Document**: 문서 (Markdown)
- **Task**: 태스크 (status: todo/doing/done)
- **Comment**: 코멘트 (targetType: document/task, mentions 배열)
- **Whiteboard**: 화이트보드
- **WhiteboardOperation**: 화이트보드 오퍼레이션 (실시간 동기화용)

## 🔌 API 엔드포인트

### 인증
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인

### 워크스페이스
- `GET /api/workspaces` - 목록
- `POST /api/workspaces` - 생성
- `GET /api/workspaces/:id` - 상세
- `POST /api/workspaces/:id/members` - 멤버 추가

### 문서
- `GET /api/workspaces/:workspaceId/documents` - 목록
- `POST /api/workspaces/:workspaceId/documents` - 생성
- `GET /api/workspaces/:workspaceId/documents/:id` - 상세
- `PUT /api/workspaces/:workspaceId/documents/:id` - 수정
- `DELETE /api/workspaces/:workspaceId/documents/:id` - 삭제

### 태스크
- `GET /api/workspaces/:workspaceId/tasks` - 목록
- `POST /api/workspaces/:workspaceId/tasks` - 생성
- `PUT /api/workspaces/:workspaceId/tasks/:id` - 수정
- `DELETE /api/workspaces/:workspaceId/tasks/:id` - 삭제

### 코멘트
- `GET /api/workspaces/:workspaceId/comments?targetType=document&targetId=xxx` - 목록
- `POST /api/workspaces/:workspaceId/comments` - 생성

### 화이트보드
- `GET /api/workspaces/:workspaceId/whiteboard` - 조회
- WebSocket: `whiteboard-operation` 이벤트

### AI
- `POST /api/ai/summarize-document` - 문서 요약
- `POST /api/ai/summarize-tasks` - 태스크 요약
- `POST /api/ai/summarize-meeting` - 회의 메모 요약

## 🚀 개발 순서 (우선순위)

1. ✅ **인증 시스템** - 회원가입/로그인, JWT
2. ✅ **워크스페이스** - 생성/조회, 멤버 관리
3. ✅ **문서 기능** - CRUD, Markdown 편집
4. ✅ **태스크 기능** - Kanban 보드
5. ✅ **화이트보드** - 기본 Canvas 드로잉
6. ✅ **AI 요약** - OpenAI 통합
7. ⏳ **코멘트 UI** - 코멘트 표시/작성 (백엔드는 완료)
8. ⏳ **멘션 기능** - @user 파싱 및 알림
9. ⏳ **실시간 동기화 개선** - 문서/태스크 실시간 업데이트

## 🔧 실행 방법

### 1. PostgreSQL 설치 및 실행
```bash
# Docker로 실행 (권장)
docker run --name postgres-collab -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres
```

### 2. 환경 변수 설정
```bash
# server/.env
DATABASE_URL="postgresql://postgres:password@localhost:5432/collab_mvp"
JWT_SECRET="your-secret-key"
OPENAI_API_KEY="sk-..."
PORT=3001
```

### 3. DB 마이그레이션
```bash
cd server
npx prisma migrate dev --name init
npx prisma generate
```

### 4. 개발 서버 실행
```bash
# 루트에서
npm run dev
```

## 📝 주요 구현 포인트

### 인증
- JWT 기반 인증
- bcrypt로 비밀번호 해싱
- Zustand로 클라이언트 상태 관리 (persist)

### 권한 관리
- WorkspaceMember로 워크스페이스별 권한 관리
- JwtAuthGuard로 모든 API 보호

### 실시간 협업
- Socket.io로 화이트보드 실시간 동기화
- 간단한 presence만 구현 (CRDT 제외)

### AI 통합
- OpenAI GPT-3.5-turbo 사용
- 문서/태스크/회의 메모 요약

## 🐛 알려진 제한사항

1. **드래그 앤 드롭**: TaskView의 드래그 앤 드롭은 기본 구현만 (실제로는 react-beautiful-dnd 등 필요)
2. **실시간 동기화**: 문서/태스크는 실시간 동기화 없음 (화이트보드만)
3. **멘션 파싱**: @user 파싱은 백엔드에 저장만 하고, 알림은 미구현
4. **화이트보드**: 기본 드로잉만 (도형, 텍스트 추가 필요)

## 🔄 다음 단계

1. 코멘트 UI 완성
2. 멘션 알림 시스템
3. 문서/태스크 실시간 동기화 (Socket.io)
4. 화이트보드 기능 확장 (도형, 텍스트)
5. 파일 업로드 (이미지 등)

