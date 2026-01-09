# 📊 Prisma Schema 관계 설명

## 테이블 관계도

```
User
  ├── WorkspaceMember (다대다)
  │   └── Workspace
  │       ├── Document[]
  │       ├── Task[]
  │       └── Comment[]
  │
  ├── Document[] (작성한 문서)
  ├── Task[] (생성한 태스크)
  ├── Task[] (할당받은 태스크)
  └── Comment[] (작성한 코멘트)
```

## 1. User (사용자)

**목적**: 시스템 사용자 정보 저장

**핵심 필드**:
- `email`: 로그인용, 유니크 제약
- `password`: bcrypt 해시된 비밀번호
- `name`: 표시용 이름

**관계**:
- `workspaceMembers`: 여러 워크스페이스에 참여 (다대다)
- `createdDocuments`: 작성한 문서들
- `createdTasks`: 생성한 태스크들
- `assignedTasks`: 할당받은 태스크들
- `comments`: 작성한 코멘트들

---

## 2. Workspace (워크스페이스)

**목적**: 프로젝트/팀 단위의 작업 공간

**핵심 필드**:
- `name`: 워크스페이스 이름
- `description`: 설명 (선택)

**관계**:
- `members`: 참여 멤버들 (WorkspaceMember를 통한 다대다)
- `documents`: 포함된 문서들
- `tasks`: 포함된 태스크들
- `comments`: 포함된 코멘트들

**특징**:
- 워크스페이스가 삭제되면 모든 문서/태스크/코멘트도 함께 삭제 (Cascade)

---

## 3. WorkspaceMember (워크스페이스 멤버)

**목적**: User와 Workspace의 다대다 관계를 위한 중간 테이블

**핵심 필드**:
- `workspaceId`: 워크스페이스 ID
- `userId`: 사용자 ID
- `role`: 역할 (owner, admin, member)

**제약조건**:
- `@@unique([workspaceId, userId])`: 한 사용자는 한 워크스페이스에 한 번만 참여 가능

**관계**:
- `workspace`: 소속 워크스페이스
- `user`: 참여 사용자

**사용 예시**:
```typescript
// 사용자가 참여한 워크스페이스 목록 조회
const workspaces = await prisma.workspaceMember.findMany({
  where: { userId: "user123" },
  include: { workspace: true }
});
```

---

## 4. Document (문서)

**목적**: Markdown 기반 문서 저장

**핵심 필드**:
- `workspaceId`: 소속 워크스페이스
- `title`: 문서 제목
- `content`: Markdown 내용
- `authorId`: 작성자

**관계**:
- `workspace`: 소속 워크스페이스
- `author`: 작성자
- `comments`: 문서에 달린 코멘트들

**인덱스**:
- `[workspaceId]`: 워크스페이스별 문서 조회 최적화
- `[authorId]`: 작성자별 문서 조회 최적화

**사용 예시**:
```typescript
// 워크스페이스의 모든 문서 조회
const docs = await prisma.document.findMany({
  where: { workspaceId: "ws123" },
  include: { author: true, comments: true }
});
```

---

## 5. Task (태스크)

**목적**: Kanban 보드용 태스크 관리

**핵심 필드**:
- `workspaceId`: 소속 워크스페이스
- `title`: 태스크 제목
- `status`: 상태 (todo, doing, done)
- `assigneeId`: 담당자 (선택)
- `authorId`: 생성자
- `priority`: 우선순위 (선택)
- `dueDate`: 마감일 (선택)

**관계**:
- `workspace`: 소속 워크스페이스
- `author`: 생성자
- `assignee`: 담당자 (선택, nullable)
- `comments`: 태스크에 달린 코멘트들

**인덱스**:
- `[workspaceId]`: 워크스페이스별 태스크 조회 최적화
- `[status]`: 상태별 필터링 최적화 (Kanban 보드용)

**사용 예시**:
```typescript
// 워크스페이스의 "todo" 상태 태스크만 조회
const todos = await prisma.task.findMany({
  where: { 
    workspaceId: "ws123",
    status: "todo"
  },
  include: { assignee: true }
});
```

---

## 6. Comment (코멘트)

**목적**: Document 또는 Task에 달 수 있는 범용 코멘트

**핵심 필드**:
- `workspaceId`: 소속 워크스페이스
- `targetType`: 대상 타입 ("document" 또는 "task")
- `targetId`: 대상 ID (document.id 또는 task.id)
- `content`: 코멘트 내용
- `authorId`: 작성자
- `mentions`: 멘션된 사용자 ID 배열

**관계**:
- `workspace`: 소속 워크스페이스
- `author`: 작성자

**인덱스**:
- `[workspaceId, targetType, targetId]`: 특정 대상의 코멘트 조회 최적화
- `[authorId]`: 작성자별 코멘트 조회 최적화

**사용 예시**:
```typescript
// 특정 문서의 모든 코멘트 조회
const comments = await prisma.comment.findMany({
  where: {
    workspaceId: "ws123",
    targetType: "document",
    targetId: "doc456"
  },
  include: { author: true }
});
```

---

## 관계 요약

### 다대다 관계
- **User ↔ Workspace**: `WorkspaceMember` 중간 테이블로 연결
  - 한 사용자는 여러 워크스페이스에 참여 가능
  - 한 워크스페이스는 여러 사용자를 포함 가능

### 일대다 관계
- **Workspace → Document**: 한 워크스페이스에 여러 문서
- **Workspace → Task**: 한 워크스페이스에 여러 태스크
- **Workspace → Comment**: 한 워크스페이스에 여러 코멘트
- **User → Document**: 한 사용자가 여러 문서 작성
- **User → Task**: 한 사용자가 여러 태스크 생성/할당
- **User → Comment**: 한 사용자가 여러 코멘트 작성
- **Document → Comment**: 한 문서에 여러 코멘트
- **Task → Comment**: 한 태스크에 여러 코멘트

### 선택적 관계
- **Task.assignee**: 태스크는 담당자가 없을 수 있음 (nullable)

---

## Cascade 삭제 정책

워크스페이스가 삭제되면:
- ✅ WorkspaceMember 자동 삭제
- ✅ Document 자동 삭제
- ✅ Task 자동 삭제
- ✅ Comment 자동 삭제

사용자가 삭제되면:
- ✅ WorkspaceMember 자동 삭제
- ⚠️ Document는 유지 (작성자 정보만 null 처리 가능, 현재는 에러 발생)
- ⚠️ Task는 유지 (생성자/담당자 정보만 null 처리 가능, 현재는 에러 발생)
- ⚠️ Comment는 유지 (작성자 정보만 null 처리 가능, 현재는 에러 발생)

**참고**: MVP에서는 사용자 삭제 시 관련 데이터를 보존하는 것이 일반적입니다.

---

## 인덱스 전략

1. **조회 최적화**: 자주 조회하는 필드에 인덱스 추가
   - `workspaceId`: 워크스페이스별 데이터 조회
   - `status`: 태스크 상태별 필터링
   - `authorId`: 사용자별 데이터 조회

2. **복합 인덱스**: 여러 조건을 함께 사용하는 쿼리 최적화
   - `[workspaceId, targetType, targetId]`: 특정 대상의 코멘트 조회

3. **유니크 제약**: 데이터 무결성 보장
   - `User.email`: 이메일 중복 방지
   - `WorkspaceMember[workspaceId, userId]`: 중복 참여 방지

