# 프로젝트 기능 목록 정리

> 협업 툴 MVP - 현재 구현된 기능 및 개발 예정 기능

---

## 📊 전체 현황

### ✅ 완료된 기능
- **프론트엔드**: UI/UX 구조 완성 (Mock Data 기반)
- **백엔드**: API 구조 완성 (일부 기능 미연동)

### ⏳ 개발 예정
- 프론트엔드 ↔ 백엔드 연동
- 실제 데이터베이스 연동
- 실시간 기능 (WebSocket)
- Git 연동

---

## 🎨 프론트엔드 기능 (React + TypeScript)

### 1. 인증 (Authentication)
**파일**: `client/src/pages/Login.tsx`, `Register.tsx`

#### 구현 상태: ✅ 완료
- [x] 로그인 페이지
- [x] 회원가입 페이지
- [x] 테스트 로그인 (Mock Data)
- [x] JWT 토큰 관리 (Zustand Store)

#### API 연동 상태: ⚠️ 부분 연동
- 백엔드 API 호출 코드 있음
- 실제 연동 테스트 필요

---

### 2. 워크스페이스 (Workspace)
**파일**: `client/src/components/layout/AppLayout.tsx`, `Sidebar.tsx`

#### 구현 상태: ✅ 완료
- [x] 워크스페이스 목록 표시
- [x] 워크스페이스 전환
- [x] 3분할 레이아웃 (Sidebar | Main | Context Panel)
- [x] 모드 전환 (Dashboard / Docs / Tasks / Whiteboard / Code 등)

#### 주요 컴포넌트
- `AppLayout.tsx`: 전체 레이아웃 구조
- `Sidebar.tsx`: 좌측 네비게이션
- `TopBar.tsx`: 상단 바 (워크스페이스명, 모드 탭)
- `MainWorkspace.tsx`: 중앙 작업 영역
- `ContextPanel.tsx`: 우측 컨텍스트 패널

---

### 3. 대시보드 (Dashboard)
**파일**: `client/src/components/dashboard/MyDashboard.tsx`, `ProjectDashboard.tsx`

#### 구현 상태: ✅ 완료
- [x] 개인 대시보드 (My Dashboard)
  - My Today 요약
  - Assigned to Me
  - Waiting on Me
  - 오늘의 포커스
- [x] 팀 대시보드 (Project Dashboard)
  - 전체 Task 흐름 요약
  - 막힌 작업 (Blockers)
  - 미결정 Decision 목록
  - 최근 회의 요약

#### 역할 기반 UI
- `member`: 개인 대시보드 중심
- `lead`: 팀 대시보드 접근 가능
- `manager`: 여러 프로젝트 관리

---

### 4. 문서 관리 (Documents)
**파일**: `client/src/components/workspace/DocsView.tsx`

#### 구현 상태: ✅ 완료
- [x] 문서 목록 표시
- [x] 문서 에디터 (Markdown)
- [x] 문서 생성/수정/삭제 UI
- [x] 문서 상세 보기
- [x] 결정(Decision) 연결 표시
- [x] 회의 출처 표시

#### API 연동 상태: ⚠️ Mock Data
- 백엔드 API 구조 있음 (`/workspaces/:workspaceId/documents`)
- 실제 연동 필요

---

### 5. 태스크 관리 (Tasks)
**파일**: `client/src/components/workspace/TasksView.tsx`, `TaskCard.tsx`

#### 구현 상태: ✅ 완료
- [x] Kanban 보드 (Todo / Doing / Done)
- [x] 태스크 카드 UI
  - 아이콘 요약 라인 (회의/결정/대화)
  - 컨텍스트 배지 (회의 중 생성됨, 결정 기반)
  - Hover 시 상세 맥락 정보
- [x] 태스크 상태 변경 (드래그 없이 버튼 클릭)
- [x] 우선순위 표시
- [x] 담당자 표시
- [x] 리뷰어 표시
- [x] 막힌 작업 표시

#### API 연동 상태: ⚠️ Mock Data
- 백엔드 API 구조 있음 (`/workspaces/:workspaceId/tasks`)
- 실제 연동 필요

---

### 6. 결정 관리 (Decisions)
**파일**: `client/src/components/common/DecisionBadge.tsx`, `context/DecisionDetailTab.tsx`

#### 구현 상태: ✅ 완료
- [x] Decision 1급 객체로 구현
- [x] Decision 배지 (노란색 고정 톤)
- [x] Decision 상세 패널
  - 결정 내용
  - 출처 회의
  - 연결된 Task 목록
  - 연결된 Docs 목록
- [x] Task/Docs에서 Decision 연결 표시
- [x] Hover 시 영향받는 Task/Docs 개수 표시

#### 데이터 구조
- `Decision` 인터페이스 정의됨
- 백엔드 스키마에 **아직 없음** (추가 필요)

---

### 7. 미팅 기능 (Meetings)
**파일**: `client/src/components/meeting/MeetingModal.tsx`, `MeetingBar.tsx`, `MeetingPanel.tsx`, `MeetingSummaryPanel.tsx`

#### 구현 상태: ✅ 완료
- [x] 미팅 시작 모달
- [x] 미팅 진행 바 (MeetingBar)
  - 참가자 수
  - 경과 시간
  - 마이크/음소거 제어
- [x] 미팅 패널 (확장 가능)
  - 참가자 목록
  - 화면 공유 제어
  - Meeting Summary 섹션
- [x] Meeting Summary 패널
  - 회의 제목/시간
  - 핵심 논의 요약
  - 생성된 Task 리스트
  - 생성된 Decision 리스트
  - Task 하이라이트 기능

#### API 연동 상태: ❌ 없음
- 백엔드 API 구조 없음
- Mock Data만 사용

---

### 8. 코드 협업 (Code Collaboration)
**파일**: `client/src/components/code/CodeView.tsx`, `CodeActivityList.tsx`, `CodeDiffView.tsx`, `CodeContextPanel.tsx`

#### 구현 상태: ✅ UI 완료
- [x] GitHub 스타일 3단 레이아웃
  - 좌측: Code Activity List (Commit/PR 목록)
  - 중앙: Code Diff View (코드 변경사항)
  - 우측: Code Context Panel (협업 맥락)
- [x] Commit 목록 표시
- [x] Pull Request 목록 표시
- [x] Diff UI (Mock)
- [x] 코드 라인별 협업 맥락 표시
- [x] Task/Decision/Meeting 연결 표시

#### API 연동 상태: ❌ 없음
- 백엔드 API 구조 없음
- Git 연동 없음
- Mock Data만 사용

#### 개발 예정
- 실제 Git API 연동
- Diff 파싱 및 표시
- 코드 하이라이팅
- 코드 리뷰 코멘트

---

### 9. 화이트보드 (Whiteboard)
**파일**: `client/src/components/workspace/WhiteboardView.tsx`

#### 구현 상태: ✅ UI 완료
- [x] Canvas 영역
- [x] 기본 UI 구조

#### 기능 상태: ⚠️ 최소 기능
- 실제 그리기 기능 없음
- 백엔드 WebSocket Gateway 있음 (연동 필요)

---

### 10. 컨텍스트 패널 (Context Panel)
**파일**: `client/src/components/layout/ContextPanel.tsx`

#### 구현 상태: ✅ 완료
- [x] 현재 맥락 표시 (ContextHeader)
  - 예: "프로젝트 킥오프 미팅 → 결정 1 → UI 배너 구현"
- [x] 시간 흐름 타임라인
  - 회의 시작
  - 결정 생성
  - Task 생성
- [x] 탭 구조
  - Comments 탭
  - AI 탭
  - Activity 탭
  - Decision 상세 탭
  - Meeting Summary 탭

#### 주요 컴포넌트
- `ContextHeader.tsx`: 현재 맥락 + 타임라인
- `CommentsTab.tsx`: 댓글 목록
- `AITab.tsx`: AI 요약
- `ActivityTab.tsx`: 활동 피드
- `TaskContextSection.tsx`: Task 상세 정보

---

### 11. 댓글 (Comments)
**파일**: `client/src/components/context/CommentsTab.tsx`

#### 구현 상태: ✅ 완료
- [x] 댓글 목록 표시
- [x] 댓글 작성 UI
- [x] 멘션 기능 UI
- [x] Task/Document별 댓글 표시

#### API 연동 상태: ⚠️ Mock Data
- 백엔드 API 구조 있음 (`/workspaces/:workspaceId/comments`)
- 실제 연동 필요

---

### 12. AI 기능
**파일**: `client/src/components/context/AITab.tsx`

#### 구현 상태: ✅ UI 완료
- [x] 문서 요약 UI
- [x] 태스크 요약 UI
- [x] 회의 요약 UI

#### API 연동 상태: ⚠️ 부분 연동
- 백엔드 API 구조 있음 (`/ai/summarize-*`)
- 실제 AI 연동 필요

---

### 13. 빈 상태 처리 (Empty States)
**파일**: `client/src/components/common/EmptyState.tsx`

#### 구현 상태: ✅ 완료
- [x] 다양한 빈 상태 메시지
- [x] 행동 제안 버튼
- [x] 컨텍스트별 맞춤 메시지

---

## 🔧 백엔드 기능 (NestJS + Prisma)

### 1. 인증 (Authentication)
**파일**: `server/src/auth/auth.controller.ts`, `auth.service.ts`

#### 구현 상태: ✅ 완료
- [x] 회원가입 (`POST /auth/register`)
- [x] 로그인 (`POST /auth/login`)
- [x] JWT 토큰 발급
- [x] JWT 인증 가드

#### API 엔드포인트
```
POST /auth/register
POST /auth/login
```

---

### 2. 워크스페이스 (Workspace)
**파일**: `server/src/workspace/workspace.controller.ts`, `workspace.service.ts`

#### 구현 상태: ✅ 완료
- [x] 워크스페이스 생성 (`POST /workspaces`)
- [x] 워크스페이스 목록 조회 (`GET /workspaces`)
- [x] 워크스페이스 상세 조회 (`GET /workspaces/:id`)
- [x] 멤버 추가 (`POST /workspaces/:id/members`)

#### API 엔드포인트
```
POST /workspaces
GET /workspaces
GET /workspaces/:id
POST /workspaces/:id/members
```

---

### 3. 문서 (Documents)
**파일**: `server/src/document/document.controller.ts`, `document.service.ts`

#### 구현 상태: ✅ 완료
- [x] 문서 생성 (`POST /workspaces/:workspaceId/documents`)
- [x] 문서 목록 조회 (`GET /workspaces/:workspaceId/documents`)
- [x] 문서 상세 조회 (`GET /workspaces/:workspaceId/documents/:id`)
- [x] 문서 수정 (`PUT /workspaces/:workspaceId/documents/:id`)
- [x] 문서 삭제 (`DELETE /workspaces/:workspaceId/documents/:id`)

#### API 엔드포인트
```
POST /workspaces/:workspaceId/documents
GET /workspaces/:workspaceId/documents
GET /workspaces/:workspaceId/documents/:id
PUT /workspaces/:workspaceId/documents/:id
DELETE /workspaces/:workspaceId/documents/:id
```

---

### 4. 태스크 (Tasks)
**파일**: `server/src/task/task.controller.ts`, `task.service.ts`

#### 구현 상태: ✅ 완료
- [x] 태스크 생성 (`POST /workspaces/:workspaceId/tasks`)
- [x] 태스크 목록 조회 (`GET /workspaces/:workspaceId/tasks`)
- [x] 태스크 수정 (`PUT /workspaces/:workspaceId/tasks/:id`)
- [x] 태스크 삭제 (`DELETE /workspaces/:workspaceId/tasks/:id`)

#### API 엔드포인트
```
POST /workspaces/:workspaceId/tasks
GET /workspaces/:workspaceId/tasks
PUT /workspaces/:workspaceId/tasks/:id
DELETE /workspaces/:workspaceId/tasks/:id
```

---

### 5. 댓글 (Comments)
**파일**: `server/src/comment/comment.controller.ts`, `comment.service.ts`

#### 구현 상태: ✅ 완료
- [x] 댓글 생성 (`POST /workspaces/:workspaceId/comments`)
- [x] 댓글 목록 조회 (`GET /workspaces/:workspaceId/comments`)

#### API 엔드포인트
```
POST /workspaces/:workspaceId/comments
GET /workspaces/:workspaceId/comments?targetType=document&targetId=xxx
```

---

### 6. AI 기능
**파일**: `server/src/ai/ai.controller.ts`, `ai.service.ts`

#### 구현 상태: ⚠️ 구조만 완료
- [x] 문서 요약 (`POST /ai/summarize-document`)
- [x] 태스크 요약 (`POST /ai/summarize-tasks`)
- [x] 회의 요약 (`POST /ai/summarize-meeting`)

#### API 엔드포인트
```
POST /ai/summarize-document
POST /ai/summarize-tasks
POST /ai/summarize-meeting
```

#### 실제 AI 연동: ❌ 없음
- 현재는 Mock 응답만 반환
- OpenAI/Claude 등 연동 필요

---

### 7. 화이트보드 (Whiteboard)
**파일**: `server/src/whiteboard/whiteboard.controller.ts`, `whiteboard.gateway.ts`

#### 구현 상태: ✅ 구조 완료
- [x] 화이트보드 조회/생성 (`GET /workspaces/:workspaceId/whiteboard`)
- [x] WebSocket Gateway 구조

#### API 엔드포인트
```
GET /workspaces/:workspaceId/whiteboard
WebSocket: /whiteboard/:workspaceId
```

#### 실시간 기능: ❌ 미구현
- WebSocket 이벤트 핸들러 필요

---

## 🗄️ 데이터베이스 스키마 (Prisma)

### 현재 모델
- ✅ `User`: 사용자
- ✅ `Workspace`: 워크스페이스
- ✅ `WorkspaceMember`: 워크스페이스 멤버 (역할 포함)
- ✅ `Document`: 문서
- ✅ `Task`: 태스크
- ✅ `Comment`: 댓글

### 추가 필요 모델
- ❌ `Decision`: 결정 (프론트엔드에만 타입 정의됨)
- ❌ `Meeting`: 회의
- ❌ `MeetingSummary`: 회의 요약
- ❌ `CodeActivity`: 코드 활동 (Commit/PR)
- ❌ `CodeReviewComment`: 코드 리뷰 코멘트

---

## 📋 개발 우선순위

### Phase 1: 기본 연동 (1-2주)
1. ✅ 프론트엔드 ↔ 백엔드 API 연동
   - 인증 연동
   - 워크스페이스 연동
   - 문서 CRUD 연동
   - 태스크 CRUD 연동
   - 댓글 연동

### Phase 2: 핵심 기능 (2-3주)
2. ✅ Decision 모델 추가
   - Prisma 스키마 추가
   - 백엔드 API 구현
   - 프론트엔드 연동

3. ✅ Meeting 모델 추가
   - Prisma 스키마 추가
   - 백엔드 API 구현
   - 프론트엔드 연동

### Phase 3: 실시간 기능 (2주)
4. ✅ WebSocket 연동
   - 화이트보드 실시간 동기화
   - 댓글 실시간 업데이트
   - 활동 피드 실시간 업데이트

### Phase 4: 고급 기능 (3-4주)
5. ✅ 코드 협업 기능
   - Git API 연동
   - Diff 파싱
   - 코드 하이라이팅

6. ✅ AI 기능 연동
   - OpenAI/Claude API 연동
   - 실제 요약 기능 구현

---

## 🔗 프론트엔드 ↔ 백엔드 연동 체크리스트

### 완료된 연동
- [ ] 인증 (로그인/회원가입)
- [ ] 워크스페이스 목록/생성
- [ ] 문서 CRUD
- [ ] 태스크 CRUD
- [ ] 댓글 CRUD

### 미완료 연동
- [ ] Decision CRUD
- [ ] Meeting CRUD
- [ ] Meeting Summary
- [ ] 코드 활동 조회
- [ ] AI 요약
- [ ] 화이트보드 실시간 동기화

---

## 📝 참고 사항

### Mock Data 사용 중
- 프론트엔드는 대부분 Mock Data 사용
- 실제 API 호출 코드는 있으나 테스트 필요

### 백엔드 구조 완성
- NestJS 모듈 구조 완성
- Prisma 스키마 기본 모델 완성
- API 엔드포인트 정의 완료

### 다음 단계
1. 프론트엔드 API 서비스 구현
2. 백엔드 API 테스트
3. 데이터베이스 마이그레이션
4. 실제 연동 테스트

---

**마지막 업데이트**: 2024년 현재
**프로젝트 상태**: MVP UI 완성, 백엔드 구조 완성, 연동 진행 중

