# 코드 협업 기능 구현 계획서

## 📋 목차
1. [현재 상태](#현재-상태)
2. [구현 목표](#구현-목표)
3. [기술 스택 및 라이브러리](#기술-스택-및-라이브러리)
4. [구현 단계별 계획](#구현-단계별-계획)
5. [기술적 고려사항](#기술적-고려사항)
6. [예상 난이도 및 기간](#예상-난이도-및-기간)

---

## 현재 상태

### 완료된 부분
- ✅ **UI/UX 구조 완성**: GitHub 스타일의 3단 레이아웃
  - 좌측: Code Activity List (Commit/PR 목록)
  - 중앙: Code Diff View (코드 변경사항 표시)
  - 우측: Context Panel (협업 맥락 정보)
- ✅ **Mock Data 기반 동작**: 실제 데이터 없이도 UI 테스트 가능
- ✅ **협업 맥락 연결 UI**: Task/Decision/Meeting과 코드 연결 표시

### 미구현 부분
- ❌ 실제 Git 연동
- ❌ GitHub/GitLab API 연동
- ❌ Diff 파싱 및 표시
- ❌ 코드 하이라이팅
- ❌ 코드 리뷰 코멘트 저장/조회

---

## 구현 목표

### 핵심 기능
1. **Git 저장소 연동**: GitHub, GitLab, Bitbucket 등과 연동
2. **Pull Request 목록 조회**: 실제 PR 데이터 표시
3. **Commit 목록 조회**: 실제 커밋 히스토리 표시
4. **Diff 표시**: 코드 변경사항을 라인별로 표시
5. **코드 하이라이팅**: 문법별 색상 적용
6. **협업 맥락 연결**: Task/Decision/Meeting과 코드 연결

---

## 기술 스택 및 라이브러리

### 프론트엔드 (React + TypeScript)

#### 1. Git API 클라이언트
```typescript
// 옵션 1: GitHub Octokit (공식 라이브러리)
import { Octokit } from "@octokit/rest";
const octokit = new Octokit({ auth: "token" });

// 옵션 2: 직접 fetch 사용
const response = await fetch('https://api.github.com/repos/owner/repo/pulls');
```

#### 2. Diff 파싱 라이브러리
```bash
npm install diff
# 또는
npm install diff2html
```
- **diff**: 텍스트 diff 계산 및 파싱
- **diff2html**: diff를 HTML로 변환 (더 쉬움)

#### 3. 코드 하이라이팅
```bash
npm install highlight.js
# 또는
npm install prismjs
# 또는
npm install @monaco-editor/react  # VS Code 에디터 사용
```
- **highlight.js**: 가벼움, 많은 언어 지원
- **prismjs**: 확장성 좋음
- **Monaco Editor**: VS Code 에디터 (가장 강력하지만 무거움)

### 백엔드 (NestJS)

#### 1. Git 연동 라이브러리
```bash
npm install simple-git
# 또는
npm install nodegit  # 더 강력하지만 복잡
```

#### 2. API 프록시
- GitHub/GitLab API 호출
- 인증 토큰 관리
- Rate Limit 처리
- 데이터 가공 (Task/Decision 연결)

---

## 구현 단계별 계획

### 1단계: API 연동 기반 구축 (2주)

#### 1.1 백엔드 API 엔드포인트 설계
```typescript
// NestJS Controller 예시
@Controller('code')
export class CodeController {
  // PR 목록 조회
  @Get('repos/:repoId/pulls')
  async getPullRequests(@Param('repoId') repoId: string) {
    // GitHub API 호출 또는 Git 직접 조회
  }

  // Commit 목록 조회
  @Get('repos/:repoId/commits')
  async getCommits(@Param('repoId') repoId: string) {
    // Git log 명령어 또는 API 호출
  }

  // PR 상세 정보 (Diff 포함)
  @Get('repos/:repoId/pulls/:prNumber')
  async getPullRequestDetail(
    @Param('repoId') repoId: string,
    @Param('prNumber') prNumber: number
  ) {
    // PR 정보 + Diff 데이터 반환
  }
}
```

#### 1.2 프론트엔드 API 서비스
```typescript
// client/src/services/codeApi.ts
export class CodeApiService {
  async getPullRequests(repoId: string): Promise<PullRequest[]> {
    const response = await fetch(`/api/code/repos/${repoId}/pulls`);
    return response.json();
  }

  async getCommits(repoId: string): Promise<Commit[]> {
    const response = await fetch(`/api/code/repos/${repoId}/commits`);
    return response.json();
  }
}
```

#### 1.3 Mock Data를 실제 API 호출로 교체
```typescript
// CodeActivityList.tsx 수정
const [activities, setActivities] = useState<Activity[]>([]);

useEffect(() => {
  const fetchData = async () => {
    const prs = await codeApi.getPullRequests(workspaceId);
    const commits = await codeApi.getCommits(workspaceId);
    setActivities([...prs, ...commits]);
  };
  fetchData();
}, [workspaceId]);
```

**예상 난이도**: ⭐⭐ (보통)  
**예상 기간**: 2주

---

### 2단계: Diff 표시 구현 (2-3주)

#### 2.1 Diff 데이터 파싱
```typescript
// 백엔드에서 Git diff 실행
import simpleGit from 'simple-git';

const git = simpleGit(repoPath);
const diff = await git.diff(['--unified=3', commitHash]);

// 또는 GitHub API 사용
const diffResponse = await fetch(
  `https://api.github.com/repos/owner/repo/pulls/${prNumber}`
);
const diffText = await diffResponse.text();
```

#### 2.2 Diff 파싱 라이브러리 활용
```typescript
// 프론트엔드
import { parseDiff, Diff, Hunk } from 'diff';

const parsedDiff = parseDiff(diffText);
// 결과: { oldFileName, newFileName, hunks: [...] }

// Hunk 구조:
// {
//   oldStart: 10,  // 원본 파일 시작 라인
//   oldLines: 5,   // 원본 파일 라인 수
//   newStart: 10,  // 새 파일 시작 라인
//   newLines: 7,   // 새 파일 라인 수
//   lines: [...]   // 실제 코드 라인들
// }
```

#### 2.3 Diff UI 렌더링
```typescript
// CodeDiffView.tsx 수정
const renderDiff = (parsedDiff: Diff[]) => {
  return parsedDiff.map((fileDiff, index) => (
    <div key={index}>
      <FileHeader file={fileDiff} />
      {fileDiff.hunks.map((hunk, hunkIndex) => (
        <HunkBlock key={hunkIndex} hunk={hunk} />
      ))}
    </div>
  ));
};
```

**예상 난이도**: ⭐⭐⭐ (보통~어려움)  
**예상 기간**: 2-3주  
**주요 도전 과제**:
- Unified diff 형식 이해
- 라인 넘버 계산 (추가/삭제 시)
- 큰 파일 처리 (성능 최적화)

---

### 3단계: 코드 하이라이팅 (1-2주)

#### 3.1 하이라이팅 라이브러리 선택
```typescript
// 옵션 1: highlight.js (권장 - 가벼움)
import hljs from 'highlight.js';
import 'highlight.js/styles/github.css';

const highlighted = hljs.highlight(code, { language: 'typescript' });
// 결과: HTML 문자열

// 옵션 2: Prism.js
import Prism from 'prismjs';
import 'prismjs/themes/prism.css';

const highlighted = Prism.highlight(code, Prism.languages.typescript, 'typescript');
```

#### 3.2 Diff와 하이라이팅 결합
```typescript
// CodeDiffView.tsx
const renderCodeLine = (line: CodeLine) => {
  const highlighted = hljs.highlight(line.content, { 
    language: detectLanguage(fileName) 
  });
  
  return (
    <tr>
      <td>{line.lineNumber}</td>
      <td>{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}</td>
      <td dangerouslySetInnerHTML={{ __html: highlighted.value }} />
    </tr>
  );
};
```

#### 3.3 언어 자동 감지
```typescript
// 파일 확장자로 언어 감지
const detectLanguage = (fileName: string): string => {
  const ext = fileName.split('.').pop();
  const languageMap: Record<string, string> = {
    'ts': 'typescript',
    'js': 'javascript',
    'tsx': 'tsx',
    'jsx': 'jsx',
    'py': 'python',
    'java': 'java',
    // ...
  };
  return languageMap[ext] || 'plaintext';
};
```

**예상 난이도**: ⭐⭐ (보통)  
**예상 기간**: 1-2주  
**주요 도전 과제**:
- Diff 라인과 하이라이팅 결합
- 성능 최적화 (큰 파일)

---

### 4단계: 협업 맥락 연결 (지속적)

#### 4.1 메타데이터 저장 구조
```typescript
// 데이터베이스 스키마 (Prisma)
model CodeActivity {
  id            String   @id @default(cuid())
  type          String   // 'commit' | 'pull_request'
  gitHash       String?  // 커밋 해시 또는 PR 번호
  repositoryId  String
  // 협업 맥락 연결
  relatedTaskId     String?
  relatedTask       Task?      @relation(fields: [relatedTaskId], references: [id])
  sourceMeetingId   String?
  sourceMeeting     Meeting?   @relation(fields: [sourceMeetingId], references: [id])
  decisionId        String?
  decision          Decision?  @relation(fields: [decisionId], references: [id])
  createdAt     DateTime @default(now())
}
```

#### 4.2 연결 로직
```typescript
// 사용자가 코드에서 Task 생성 시
const createTaskFromCode = async (
  codeLine: CodeLine,
  taskTitle: string
) => {
  // 1. Task 생성
  const task = await taskService.create({
    title: taskTitle,
    description: `Code: ${codeLine.content}`,
  });

  // 2. CodeActivity와 연결
  await codeActivityService.linkToTask(
    codeActivityId,
    task.id
  );
};
```

**예상 난이도**: ⭐⭐⭐ (보통)  
**예상 기간**: 지속적 (기능 추가 시마다)

---

## 기술적 고려사항

### 1. Git 연동 방식 선택

#### 옵션 A: Git API 사용 (GitHub, GitLab 등)
**장점**:
- 구현이 상대적으로 쉬움
- 인증/권한 관리 용이
- Rate Limit만 관리하면 됨

**단점**:
- 특정 플랫폼에 종속
- API 변경 시 영향

**권장**: 초기 구현 시 GitHub API 사용

#### 옵션 B: Git 직접 연동
**장점**:
- 모든 Git 저장소 지원
- 완전한 제어 가능

**단점**:
- 구현 복잡도 높음
- 서버에 Git 설치 필요
- 저장소 클론/관리 필요

**권장**: 장기적으로 고려

### 2. 인증 및 보안

```typescript
// GitHub Personal Access Token 관리
// - 사용자별 토큰 저장 (암호화)
// - 토큰 만료 시 갱신
// - 권한 최소화 (read-only 권한만)

// 백엔드에서 토큰 관리
@Injectable()
export class GitAuthService {
  async getTokenForUser(userId: string): Promise<string> {
    // 데이터베이스에서 암호화된 토큰 조회
    const encryptedToken = await this.getEncryptedToken(userId);
    return this.decrypt(encryptedToken);
  }
}
```

### 3. 성능 최적화

#### 문제점
- 큰 파일의 Diff 표시 시 렌더링 지연
- 많은 PR/Commit 목록 로딩 시간

#### 해결책
```typescript
// 1. 페이지네이션
const getPullRequests = async (page: number, limit: number) => {
  return await fetch(`/api/code/pulls?page=${page}&limit=${limit}`);
};

// 2. 가상 스크롤 (react-window)
import { FixedSizeList } from 'react-window';

// 3. Diff 지연 로딩
const [diffLoaded, setDiffLoaded] = useState(false);
useEffect(() => {
  if (selectedPR) {
    loadDiff(selectedPR.id).then(() => setDiffLoaded(true));
  }
}, [selectedPR]);
```

### 4. 에러 처리

```typescript
// API 호출 실패 시 처리
try {
  const prs = await codeApi.getPullRequests(repoId);
} catch (error) {
  if (error.status === 401) {
    // 인증 오류 - 토큰 갱신 필요
    await refreshToken();
  } else if (error.status === 404) {
    // 저장소 없음
    showError('저장소를 찾을 수 없습니다');
  } else if (error.status === 403) {
    // 권한 없음
    showError('접근 권한이 없습니다');
  }
}
```

---

## 예상 난이도 및 기간

### 전체 구현 기간: **6-8주**

| 단계 | 작업 내용 | 난이도 | 기간 |
|------|----------|--------|------|
| 1단계 | API 연동 기반 구축 | ⭐⭐ | 2주 |
| 2단계 | Diff 표시 구현 | ⭐⭐⭐ | 2-3주 |
| 3단계 | 코드 하이라이팅 | ⭐⭐ | 1-2주 |
| 4단계 | 협업 맥락 연결 | ⭐⭐⭐ | 지속적 |

### 난이도 상세

- ⭐ (쉬움): 기본 API 호출, 데이터 표시
- ⭐⭐ (보통): Diff 파싱, 하이라이팅 적용
- ⭐⭐⭐ (어려움): 복잡한 Diff 처리, 성능 최적화
- ⭐⭐⭐⭐ (매우 어려움): Git 직접 연동, 대규모 파일 처리

---

## 구현 우선순위

### MVP (최소 기능 제품)
1. ✅ **PR/Commit 목록 조회** (1단계)
2. ✅ **기본 Diff 표시** (2단계 - 단순화)
3. ⏳ **코드 하이라이팅** (3단계 - 선택적)

### 추가 기능
- 코드 리뷰 코멘트 작성/저장
- 코드에서 Task/Decision 직접 생성
- 파일 트리 네비게이션
- 검색 기능

---

## 결론

### 구현 가능성: ✅ **가능**

현재 완성된 UI 구조를 바탕으로, 단계적으로 실제 기능을 구현할 수 있습니다.

### 핵심 포인트
1. **기존 라이브러리 활용**: diff, highlight.js 등 검증된 도구 사용
2. **백엔드 프록시**: 복잡한 로직은 서버에서 처리
3. **단계적 구현**: 목록 → Diff → 하이라이팅 순서로 진행
4. **성능 고려**: 페이지네이션, 지연 로딩 등 최적화

### 예상 결과
- GitHub와 유사한 코드 리뷰 경험 제공
- Task/Decision/Meeting과 코드의 유기적 연결
- 협업 맥락이 명확히 드러나는 코드 협업 플랫폼

---

## 참고 자료

### 라이브러리 문서
- [GitHub REST API](https://docs.github.com/en/rest)
- [diff npm 패키지](https://www.npmjs.com/package/diff)
- [highlight.js](https://highlightjs.org/)
- [simple-git](https://github.com/steveukx/git-js)

### 유사 구현 사례
- GitHub Web UI
- GitLab Code Review
- Bitbucket Pull Request View




