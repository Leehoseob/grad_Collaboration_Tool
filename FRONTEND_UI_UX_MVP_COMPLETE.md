# 프론트엔드 UI/UX MVP 완성 보고서

## ✅ 구현 완료 사항

### 1. 레이아웃 구조 (절대 변경 금지)

#### AppLayout
- 3분할 구조: TopBar + (Sidebar + MainWorkspace + ContextPanel)
- ContextPanel은 항상 표시 (토글 제거)
- 모든 기능은 이 구조 안에서만 확장됨

#### TopBar
- 워크스페이스 이름 표시
- 사용자 정보 및 로그아웃
- ContextPanel 토글 버튼 제거 (항상 표시)

#### Sidebar
- 고정 메뉴 구조:
  - Dashboard
  - Docs
  - Tasks
  - Whiteboard
  - Diagram (disabled)
  - ERD (disabled)
  - Timeline (disabled)
- 워크스페이스 목록
- 접기/펼치기 기능
- disabled 메뉴는 회색 스타일로 표시

#### MainWorkspace
- 상단 고정 Mode Tabs:
  - Docs | Tasks | Whiteboard | Diagram | ERD | Timeline
- 모드 전환 시 화면 변경
- 선택된 모드에 따라 다른 뷰 렌더링

#### ContextPanel
- 항상 표시 (토글 제거)
- 탭 구조: Comments | AI | Activity
- 선택된 대상에 따라 내용 변경
- 선택된 대상이 없으면 "선택된 항목이 없습니다" 표시

---

### 2. 각 Mode 화면 구현

#### Dashboard Mode
- 워크스페이스 전체 현황 요약
- 통계 카드 (문서, 태스크, 완료된 태스크, 멤버)
- 최근 활동 내역

#### Docs Mode
- 좌측: 문서 리스트
- 우측: 에디터/뷰어
- 문서 선택 시 ContextPanel 반응
- 편집 모드 지원
- 새 문서 생성 기능

#### Tasks Mode
- Kanban 보드 (3컬럼: Todo / Doing / Done)
- 태스크 카드 클릭 시 선택
- 선택된 태스크는 ContextPanel 반응
- 상태 변경 버튼
- 새 태스크 생성 기능

#### Whiteboard Mode
- Canvas 영역
- 더미 도형들 (사각형, 원, 텍스트)
- 도형 클릭 시 선택
- 선택된 도형은 ContextPanel 반응
- 도구 UI (동작은 더미)

#### Diagram / ERD / Timeline Mode
- "Coming Soon" UI
- 준비 중 메시지 표시

---

### 3. ContextPanel 동작

#### 선택된 대상 없을 때
- "선택된 항목이 없습니다" 메시지 표시
- 안내 문구 포함

#### 선택된 대상 있을 때

**Comments Tab:**
- 선택된 대상 정보 표시 (문서/태스크/도형)
- 해당 대상의 댓글 목록 (더미)
- 댓글 작성 폼

**AI Tab:**
- 선택된 대상에 따른 AI 기능 제공
  - 문서: 요약, 개선, 번역
  - 태스크: 분석, 예상 시간 추정
  - 도형: 설명
- AI 결과 표시 영역 (더미)

**Activity Tab:**
- 선택된 대상에 대한 활동 내역 필터링
- 활동 타입별 아이콘 및 메시지
- 시간 표시

---

### 4. 상태 관리

#### WorkspaceContext
- 워크스페이스 목록 및 현재 워크스페이스
- 모드 전환 상태
- 선택된 대상 (selectedTarget)
- ContextPanel 탭 상태
- useState만 사용 (Zustand 대체 가능)

#### SelectedTarget 타입
```typescript
type SelectedTarget = 
  | { type: 'document'; id: string; data: Document }
  | { type: 'task'; id: string; data: Task }
  | { type: 'whiteboard-shape'; id: string; data: any }
  | null;
```

---

### 5. UX 설계 원칙 준수

✅ **새 페이지 생성 ❌**
- 모든 화면은 기존 레이아웃 안에서만 동작

✅ **새 레이아웃 생성 ❌**
- AppLayout 구조는 절대 변경하지 않음

✅ **모든 기능은 기존 영역 안에서 해결**
- 중앙(Main)은 작업 전용
- 설명/요약/AI/댓글은 무조건 ContextPanel

✅ **기능 추가는 "탭 추가"로만 가능**
- 새로운 모드는 Mode Tabs에 추가
- 새로운 ContextPanel 탭은 탭 배열에 추가

✅ **컴포넌트는 역할 기준으로만 분리**
- layout / workspace / context로 명확히 분리
- 각 컴포넌트는 한 가지 역할만 담당

---

### 6. 더미 데이터

모든 화면이 더미 데이터로 동작:
- 워크스페이스: 2개
- 문서: 3개
- 태스크: 4개 (각 상태별로 분산)
- 화이트보드 도형: 4개
- 댓글: 3개
- 활동: 4개

---

## 📁 폴더 구조

```
client/src/
├── components/
│   ├── layout/              # 레이아웃 컴포넌트
│   │   ├── AppLayout.tsx
│   │   ├── TopBar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── MainWorkspace.tsx
│   │   └── ContextPanel.tsx
│   ├── workspace/           # 워크스페이스 화면
│   │   ├── DashboardView.tsx
│   │   ├── DocsView.tsx
│   │   ├── TasksView.tsx
│   │   ├── WhiteboardView.tsx
│   │   ├── DiagramView.tsx
│   │   ├── ERDView.tsx
│   │   └── TimelineView.tsx
│   └── context/             # Context Panel 탭
│       ├── CommentsTab.tsx
│       ├── AITab.tsx
│       └── ActivityTab.tsx
├── contexts/
│   └── WorkspaceContext.tsx # 상태 관리 Context
├── types/
│   └── workspace.ts         # 타입 정의
└── pages/
    └── WorkspacePage.tsx    # 메인 페이지
```

---

## 🎯 핵심 설계 의도

### 1. 확장 가능성
- 새로운 모드는 `MainWorkspace.tsx`의 `modeTabs` 배열에 추가
- 새로운 ContextPanel 탭은 `ContextPanel.tsx`의 `tabs` 배열에 추가
- 레이아웃 구조는 절대 변경하지 않음

### 2. 선택 상태 관리
- 모든 선택 상태는 `WorkspaceContext`의 `selectedTarget`으로 관리
- 각 화면에서 선택 시 `setSelectedTarget` 호출
- ContextPanel은 `selectedTarget`을 구독하여 자동 반응

### 3. 컴포넌트 분리
- 레이아웃 컴포넌트: 구조만 담당
- 워크스페이스 화면: 각 모드별 작업 영역
- Context 탭: 선택된 대상에 대한 정보 표시

### 4. 더미 데이터
- 모든 화면이 더미 데이터로 동작
- API 연동 없이도 전체 UX 흐름 확인 가능
- 나중에 API 호출로 대체 가능

---

## 🚀 실행 방법

1. 프론트엔드 서버 실행:
```bash
cd client
npm run dev
```

2. 브라우저에서 http://localhost:5173 접속

3. 로그인 후 WorkspacePage로 이동

4. 더미 데이터로 모든 화면 및 UX 흐름 확인 가능

---

## ✅ 체크리스트

- [x] 레이아웃 구조가 절대 깨지지 않는가?
- [x] 새로운 기능을 추가할 때 기존 구조를 유지할 수 있는가?
- [x] 컴포넌트가 역할별로 명확히 분리되어 있는가?
- [x] 더미 데이터로 모든 화면이 표시되는가?
- [x] 모드 전환이 자연스럽게 동작하는가?
- [x] ContextPanel이 선택된 대상에 반응하는가?
- [x] 선택된 대상이 없을 때 적절한 메시지가 표시되는가?
- [x] 모든 Mode가 구현되었는가?
- [x] disabled 모드는 적절히 표시되는가?

---

## 🔄 향후 확장 방법

### 새로운 Mode 추가
1. `types/workspace.ts`에 WorkspaceMode 타입 추가
2. `components/workspace/`에 새 뷰 컴포넌트 생성
3. `MainWorkspace.tsx`의 `modeTabs` 배열에 추가
4. `Sidebar.tsx`의 `modeMenu` 배열에 추가
5. `MainWorkspace.tsx`의 `renderView` 함수에 케이스 추가

### 새로운 ContextPanel 탭 추가
1. `types/workspace.ts`에 ContextTab 타입 추가
2. `components/context/`에 새 탭 컴포넌트 생성
3. `ContextPanel.tsx`의 `tabs` 배열에 추가
4. `ContextPanel.tsx`의 렌더링 로직에 추가

### API 연동
1. `services/` 폴더에 API 함수 추가
2. 각 컴포넌트에서 더미 데이터 대신 API 호출
3. Context 또는 Zustand로 상태 관리

### 실시간 협업
1. WebSocket 연결 추가
2. 각 화면 컴포넌트에서 실시간 업데이트 처리
3. 레이아웃 구조는 변경하지 않음

---

## 📝 주의사항

1. **레이아웃 구조 변경 금지**: AppLayout의 구조는 절대 변경하지 마세요.
2. **새 페이지/모달 금지**: 모든 기능은 기존 구조 안에서만 추가하세요.
3. **과도한 추상화 금지**: 간단하고 직관적인 구조를 유지하세요.
4. **확장 가능성 고려**: 나중에 기능이 추가되어도 구조가 깨지지 않도록 설계했습니다.

---

## 🎉 완료!

프론트엔드 UI/UX MVP가 완성되었습니다. 이제 이 구조 위에 API 연동, 실시간 협업, Drag & Drop 등의 기능을 추가할 수 있습니다.

**핵심 원칙**: 레이아웃 구조는 절대 변경하지 않고, 기능만 추가하세요!




