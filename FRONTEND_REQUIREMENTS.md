# 프론트엔드 UI 뼈대 구현 요구사항

## 🎯 목표
- 기능을 많이 만드는 것이 아니라 **"확장 가능한 UI 뼈대"**를 정확하게 구현
- 이 프로젝트는 앞으로 기능이 계속 추가될 예정이므로 **UI 구조가 절대 깨지면 안 됨**
- 지금은 예쁜 디자인보다, **기능을 우겨넣기 좋은 구조가 최우선**

---

## 📐 제품 컨셉

### 레이아웃 구조
- **웹 기반 협업툴**
- **3분할 레이아웃**:
  - 좌측: **Sidebar**
  - 중앙: **Main Workspace**
  - 우측: **Context Panel**
- 모든 기능은 이 구조 안에서만 확장됨
- **새 페이지, 새 모달 남발 금지**

---

## ✅ MVP UI 범위

### 포함
- [x] 전체 레이아웃 (TopBar + Sidebar + Main + Context Panel)
- [x] Sidebar 메뉴
- [x] Main 영역의 모드 탭
  - Docs / Tasks / Whiteboard / Diagram / Timeline
- [x] Docs 화면 (리스트 + 에디터)
- [x] Tasks 화면 (Kanban: Todo / Doing / Done)
- [x] Whiteboard 화면 (Canvas 영역만, 기능 최소)
- [x] Context Panel
  - Tabs: Comments / AI / Activity
  - 더미 데이터로 UI만 구현

### 제외
- ❌ 실제 API 연동
- ❌ 실시간 협업
- ❌ Drag & Drop
- ❌ WebSocket
- ❌ 인증
- ❌ 애니메이션 과다
- ❌ 모바일 대응

---

## 🛠️ 기술 스택 (고정)

- **React** + **TypeScript**
- **Vite**
- **Tailwind CSS**
- **상태관리**: React `useState` 또는 간단한 `Context`만 사용
  - (Zustand는 나중에 붙인다)

---

## 🎨 UI 설계 원칙

1. **레이아웃 구조는 절대 변경하지 말 것**
2. **기능은 항상 "탭" 또는 "패널" 안에만 추가**
3. **중앙(Main)은 작업만 담당**
4. **우측(Context Panel)은 설명/댓글/AI 전용**
5. **아직 구현 안 된 기능은 disabled UI로 표시**
6. **컴포넌트는 역할 기준으로 나눌 것**
7. **과도한 추상화 금지**

---

## 📦 원하는 산출물

1. **프론트 전체 폴더 구조**
2. **핵심 레이아웃 컴포넌트 코드**
   - AppLayout
   - TopBar
   - Sidebar
   - MainWorkspace
   - ContextPanel
3. **MainWorkspace 내부 모드 전환 구조**
4. **각 화면(Docs / Tasks / Whiteboard)의 기본 UI 코드**
5. **Context Panel 탭 구조 코드**
6. **더미 데이터로 동작 확인 가능한 상태**

---

## 📝 코딩 규칙

- Tailwind로만 스타일링
- 한 컴포넌트는 한 역할만
- props 이름은 직관적으로
- 불필요한 상태 만들지 말 것
- 코드마다 짧은 주석으로 "왜 이렇게 했는지" 설명

---

## 🗂️ 예상 폴더 구조

```
client/src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx          # 최상위 레이아웃
│   │   ├── TopBar.tsx             # 상단 바
│   │   ├── Sidebar.tsx            # 좌측 사이드바
│   │   ├── MainWorkspace.tsx      # 중앙 작업 영역
│   │   └── ContextPanel.tsx       # 우측 컨텍스트 패널
│   ├── workspace/
│   │   ├── DocsView.tsx           # 문서 화면
│   │   ├── TasksView.tsx          # 태스크 화면
│   │   ├── WhiteboardView.tsx     # 화이트보드 화면
│   │   ├── DiagramView.tsx        # 다이어그램 화면 (disabled)
│   │   └── TimelineView.tsx       # 타임라인 화면 (disabled)
│   └── context/
│       ├── CommentsTab.tsx        # 댓글 탭
│       ├── AITab.tsx              # AI 탭
│       └── ActivityTab.tsx        # 활동 탭
├── contexts/
│   └── WorkspaceContext.tsx       # 워크스페이스 상태 관리 (간단한 Context)
├── types/
│   └── workspace.ts               # 타입 정의
└── App.tsx                        # 라우팅 (간단하게)

```

---

## 🚀 구현 단계

### Phase 1: 레이아웃 뼈대
1. AppLayout 컴포넌트 생성
2. TopBar, Sidebar, MainWorkspace, ContextPanel 기본 구조
3. 3분할 레이아웃 CSS (Tailwind)

### Phase 2: Sidebar & TopBar
1. Sidebar 메뉴 구조
2. TopBar 기본 UI
3. 모드 전환 상태 관리

### Phase 3: MainWorkspace 모드 전환
1. 모드 탭 (Docs / Tasks / Whiteboard / Diagram / Timeline)
2. 각 모드별 뷰 컴포넌트 기본 구조
3. 모드 전환 로직

### Phase 4: 각 화면 기본 UI
1. DocsView (리스트 + 에디터 영역)
2. TasksView (Kanban 3컬럼)
3. WhiteboardView (Canvas 영역)
4. DiagramView, TimelineView (disabled UI)

### Phase 5: Context Panel
1. 탭 구조 (Comments / AI / Activity)
2. 각 탭 기본 UI
3. 더미 데이터로 표시

### Phase 6: 통합 및 검증
1. 전체 레이아웃 통합
2. 더미 데이터로 동작 확인
3. 확장 가능성 검증

---

## 📌 중요 체크리스트

- [ ] 레이아웃 구조가 절대 깨지지 않는가?
- [ ] 새로운 기능을 추가할 때 기존 구조를 유지할 수 있는가?
- [ ] 컴포넌트가 역할별로 명확히 분리되어 있는가?
- [ ] 더미 데이터로 모든 화면이 표시되는가?
- [ ] 모드 전환이 자연스럽게 동작하는가?
- [ ] Context Panel이 독립적으로 동작하는가?

---

## 🔄 향후 확장 고려사항

이 뼈대 위에 나중에 추가될 것들:
- API 연동 (서비스 레이어 추가)
- Zustand 상태 관리 (Context 대체)
- 실시간 협업 (WebSocket)
- Drag & Drop (react-beautiful-dnd 등)
- 인증 (라우팅 가드)
- 모바일 반응형 (레이아웃 유지하면서)

**중요**: 이 모든 기능이 추가되어도 레이아웃 구조는 변경되지 않아야 함.

