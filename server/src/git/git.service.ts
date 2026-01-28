import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

/**
 * ============================================================================
 * [시스템 콜 경유 지점 안내]
 * ============================================================================
 * 이 파일에서 사용하는 모든 fs.* 메서드와 child_process.exec는 시스템 콜을 경유합니다.
 * 
 * 1. 파일 시스템 시스템 콜:
 *    - fs.mkdir() → mkdir() 시스템 콜
 *    - fs.writeFile() → write() 시스템 콜
 *    - fs.readFile() → read() 시스템 콜
 *    - fs.access() → access() 시스템 콜
 *    - fs.rm() → unlink() 시스템 콜
 * 
 * 2. 프로세스 생성 시스템 콜:
 *    - child_process.exec() → fork()/execve() 시스템 콜
 * 
 * 3. 네트워크 시스템 콜 (간접적):
 *    - Prisma 쿼리 → PostgreSQL 소켓 → send()/recv() 시스템 콜
 * ============================================================================
 */

@Injectable()
export class GitService {
  constructor(private prisma: PrismaService) {}

  /**
   * Bare repo 경로 가져오기
   */
  private getRepoPath(workspaceId: string, repositoryId: string): string {
    const reposBasePath = process.env.GIT_REPOS_PATH || './repos';
    return path.join(reposBasePath, `workspace-${workspaceId}`, `${repositoryId}.git`);
  }

  /**
   * Bare repo 경로 조회 (공개용)
   */
  getRepositoryPath(workspaceId: string, repositoryId: string): string {
    return this.getRepoPath(workspaceId, repositoryId);
  }

  /**
   * Bare repo 생성 (Lazy Creation)
   * 
   * [동기/비동기 처리]
   * - async/await 사용: 파일 시스템 I/O는 블로킹 작업이므로 비동기로 처리
   * - await fs.mkdir(): 디렉토리 생성 완료까지 대기 (시스템 콜: mkdir)
   * - await execAsync(): 프로세스 생성 완료까지 대기 (시스템 콜: fork/execve)
   * 
   * [시스템 콜 경유]
   * - fs.mkdir() → mkdir() 시스템 콜 (커널 모드로 전환)
   * - execAsync() → fork() + execve() 시스템 콜 (새 프로세스 생성)
   * - prisma.repository.update() → PostgreSQL 소켓 → send() 시스템 콜
   */
  async ensureBareRepo(workspaceId: string, repositoryId: string): Promise<string> {
    const repoPath = this.getRepoPath(workspaceId, repositoryId);
    const workspaceDir = path.dirname(repoPath);

    try {
      // [시스템 콜] mkdir() - 디렉토리 생성 (커널 모드로 전환)
      // [비동기] I/O 작업이므로 await로 완료 대기 (블로킹 방지)
      await fs.mkdir(workspaceDir, { recursive: true });

      // Bare repo가 이미 존재하는지 확인
      const repoExists = await this.checkRepoExists(repoPath);
      
      if (!repoExists) {
        // [시스템 콜] fork() + execve() - git 프로세스 생성 (커널 모드로 전환)
        // [비동기] 프로세스 실행 완료까지 대기
        await execAsync(`git init --bare "${repoPath}"`);
        
        // [DB 쿼리] 단일 UPDATE 쿼리 (최적화: 불필요한 SELECT 없음)
        // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
        await this.prisma.repository.update({
          where: { id: repositoryId },
          data: { isInitialized: true },
        });
      }

      return repoPath;
    } catch (error) {
      throw new InternalServerErrorException(`Bare repo 생성 실패: ${error.message}`);
    }
  }

  /**
   * Bare repo 존재 여부 확인
   * 
   * [시스템 콜 경유]
   * - fs.access() → access() 시스템 콜 (파일/디렉토리 접근 권한 확인)
   * 
   * [동기/비동기 처리]
   * - 순차적 await: 두 번의 access() 호출이 순차적으로 실행됨
   * - 최적화 가능: Promise.all()로 병렬 처리 가능하지만, 첫 번째 실패 시 바로 false 반환하므로 순차 처리 유지
   */
  async checkRepoExists(repoPath: string): Promise<boolean> {
    try {
      // [시스템 콜] access() - 파일/디렉토리 존재 및 권한 확인 (커널 모드로 전환)
      await fs.access(repoPath);
      // .git 디렉토리 구조 확인 (bare repo는 특정 파일들이 있어야 함)
      const configPath = path.join(repoPath, 'config');
      // [시스템 콜] access() - config 파일 존재 확인
      await fs.access(configPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 저장소 생성 (메타데이터만, bare repo는 생성 안 함)
   * 
   * [DB 쿼리 최적화]
   * - 3개의 순차적 쿼리: findUnique → findFirst → create → update
   * - 최적화 가능: 트랜잭션으로 묶어서 원자성 보장 (Prisma $transaction 사용)
   * - N+1 문제 없음: 단일 쿼리만 사용
   * 
   * [동기/비동기 처리]
   * - 순차적 await: 각 쿼리가 완료되어야 다음 쿼리 실행 가능 (의존성 존재)
   * - ensureBareRepo()는 try-catch로 감싸서 실패해도 메타데이터는 반환
   * 
   * [시스템 콜 경유]
   * - 모든 prisma.* 호출 → PostgreSQL 소켓 → send()/recv() 시스템 콜
   */
  async createRepository(
    workspaceId: string,
    name: string,
    description?: string,
  ): Promise<{ id: string; name: string; path: string; isInitialized: boolean }> {
    // [DB 쿼리] 단일 SELECT 쿼리 (최적화: 인덱스 사용 가능)
    // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
    });

    if (!workspace) {
      throw new NotFoundException('워크스페이스를 찾을 수 없습니다.');
    }

    // [DB 쿼리] 단일 SELECT 쿼리 (최적화: workspaceId 인덱스 사용)
    // 워크스페이스당 하나의 저장소만 허용
    const existingRepo = await this.prisma.repository.findFirst({
      where: { workspaceId },
    });

    if (existingRepo) {
      throw new InternalServerErrorException(
        '이 워크스페이스에는 이미 저장소가 있습니다. 워크스페이스당 하나의 저장소만 허용됩니다.',
      );
    }

    // [DB 쿼리] INSERT 쿼리
    // 저장소 생성 (메타데이터만)
    const repository = await this.prisma.repository.create({
      data: {
        workspaceId,
        name,
        description,
        path: this.getRepoPath(workspaceId, 'temp'), // 임시 경로, 나중에 업데이트
        isInitialized: false,
      },
    });

    // [DB 쿼리] UPDATE 쿼리 (최적화: 단일 레코드 업데이트)
    // 실제 경로로 업데이트
    const actualPath = this.getRepoPath(workspaceId, repository.id);
    await this.prisma.repository.update({
      where: { id: repository.id },
      data: { path: actualPath },
    });

    // Bare repo 자동 초기화 (빈 저장소라도 생성)
    // [비동기] 파일 시스템 작업이므로 try-catch로 감싸서 실패해도 계속 진행
    try {
      await this.ensureBareRepo(workspaceId, repository.id);
    } catch (error) {
      // 초기화 실패해도 메타데이터는 반환 (나중에 push 시 생성됨)
      console.warn(`Bare repo 초기화 실패 (나중에 자동 생성됨): ${error.message}`);
    }

    return {
      id: repository.id,
      name: repository.name,
      path: actualPath,
      isInitialized: repository.isInitialized,
    };
  }

  /**
   * 저장소 조회
   */
  async getRepository(workspaceId: string, repositoryId: string) {
    const repository = await this.prisma.repository.findFirst({
      where: {
        id: repositoryId,
        workspaceId,
      },
    });

    if (!repository) {
      throw new NotFoundException('저장소를 찾을 수 없습니다.');
    }

    return repository;
  }

  /**
   * 저장소 목록 조회
   */
  async getRepositories(workspaceId: string) {
    return this.prisma.repository.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Git 명령 실행 (안전한 래퍼)
   */
  async executeGitCommand(repoPath: string, command: string, args: string[]): Promise<string> {
    // Ref/Path 검증은 별도 서비스에서 처리
    const fullCommand = `git -C "${repoPath}" ${command} ${args.map((arg) => `"${arg}"`).join(' ')}`;
    
    try {
      const { stdout } = await execAsync(fullCommand);
      return stdout.trim();
    } catch (error) {
      throw new InternalServerErrorException(`Git 명령 실행 실패: ${error.message}`);
    }
  }

  /**
   * 파일 트리 조회 (git ls-tree)
   * 
   * [시스템 콜 경유]
   * - execAsync() → fork() + execve() 시스템 콜 (git 프로세스 생성)
   * 
   * [동기/비동기 처리]
   * - 순차적 await: hasCommits 확인 후 ls-tree 실행 (조건부 실행)
   * - execAsync()는 프로세스 완료까지 대기 (블로킹)
   * 
   * [성능 최적화]
   * - 빈 저장소 체크로 불필요한 git 명령어 실행 방지
   */
  async getFileTree(
    workspaceId: string,
    repositoryId: string,
    ref: string = 'HEAD',
    path: string = '',
  ): Promise<Array<{ name: string; path: string; type: 'file' | 'directory'; mode: string; sha: string }>> {
    const repoPath = await this.ensureBareRepo(workspaceId, repositoryId);
    
    try {
      // ref가 HEAD이고 아직 커밋이 없으면 빈 배열 반환
      // [최적화] 불필요한 git 명령어 실행 방지
      if (ref === 'HEAD') {
        const hasCommits = await this.hasCommits(repoPath);
        if (!hasCommits) {
          return [];
        }
      }

      const treePath = path ? `${ref}:${path}` : ref;
      // [시스템 콜] fork() + execve() - git ls-tree 프로세스 생성 (커널 모드로 전환)
      // [비동기] 프로세스 완료까지 대기 (stdout/stderr 수집)
      const { stdout, stderr } = await execAsync(`git -C "${repoPath}" ls-tree "${treePath}" 2>&1`);
      
      // stderr에 에러가 있으면 확인
      if (stderr && !stderr.includes('warning')) {
        // warning이 아닌 실제 에러면 빈 배열 반환
        if (stderr.includes('not a tree object') || stderr.includes('not found') || stderr.includes('fatal')) {
          return [];
        }
      }
      
      if (!stdout || !stdout.trim()) {
        return [];
      }

      // ls-tree 출력 파싱: mode type sha\tpath
      const lines = stdout.trim().split('\n');
      return lines
        .filter((line) => line.trim().length > 0)
        .map((line) => {
          const match = line.match(/^(\d{6})\s+(\w+)\s+([a-f0-9]{40})\s+(.+)$/);
          if (!match) {
            // 파싱 실패한 라인은 스킵 (로그만 남기고)
            console.warn(`Git ls-tree 파싱 실패 (스킵): ${line}`);
            return null;
          }
          
          const [, mode, type, sha, filePath] = match;
          const fileName = filePath.split('/').pop() || filePath;
          
          return {
            name: fileName,
            path: filePath,
            type: type === 'tree' ? 'directory' : 'file',
            mode,
            sha,
          };
        })
        .filter((item) => item !== null) as Array<{ name: string; path: string; type: 'file' | 'directory'; mode: string; sha: string }>;
    } catch (error: any) {
      // ref나 path가 유효하지 않은 경우
      const errorMessage = error.message || error.stderr || String(error);
      if (
        errorMessage.includes('not a tree object') ||
        errorMessage.includes('not found') ||
        errorMessage.includes('fatal:') ||
        errorMessage.includes('ambiguous argument')
      ) {
        return [];
      }
      console.error(`파일 트리 조회 실패:`, error);
      throw new InternalServerErrorException(`파일 트리 조회 실패: ${errorMessage}`);
    }
  }

  /**
   * 파일 내용 조회 (git cat-file)
   */
  async getFileContent(
    workspaceId: string,
    repositoryId: string,
    ref: string,
    filePath: string,
  ): Promise<{ content: string; size: number; encoding: string }> {
    const repoPath = await this.ensureBareRepo(workspaceId, repositoryId);
    
    try {
      const objectPath = `${ref}:${filePath}`;
      const { stdout: content } = await execAsync(`git -C "${repoPath}" cat-file blob "${objectPath}"`);
      
      // 파일 크기 계산
      const size = Buffer.byteLength(content, 'utf8');
      
      // 바이너리 여부 간단 체크 (널 바이트 포함 여부)
      const isBinary = content.includes('\0');
      
      return {
        content: isBinary ? '' : content,
        size,
        encoding: isBinary ? 'binary' : 'utf8',
      };
    } catch (error) {
      throw new InternalServerErrorException(`파일 내용 조회 실패: ${error.message}`);
    }
  }

  /**
   * 브랜치 목록 조회
   */
  async getBranches(workspaceId: string, repositoryId: string): Promise<string[]> {
    const repoPath = await this.ensureBareRepo(workspaceId, repositoryId);
    
    try {
      const hasCommits = await this.hasCommits(repoPath);
      if (!hasCommits) {
        return [];
      }

      // Bare repo에서는 모든 브랜치를 조회 (로컬/원격 구분 없음)
      const { stdout } = await execAsync(`git -C "${repoPath}" branch -a`);
      
      if (!stdout.trim()) {
        return [];
      }

      // 브랜치명 추출 및 정리
      return stdout
        .trim()
        .split('\n')
        .map((line) => {
          // 앞의 * (현재 브랜치 표시) 제거
          let branch = line.trim().replace(/^\*\s*/, '');
          // remotes/origin/ 제거
          branch = branch.replace(/^remotes\/origin\//, '');
          branch = branch.replace(/^remotes\//, '');
          // HEAD 제거
          branch = branch.replace(/^HEAD\s+->\s+/, '');
          return branch.trim();
        })
        .filter((branch) => branch && !branch.includes('HEAD'))
        .filter((branch, index, self) => self.indexOf(branch) === index); // 중복 제거
    } catch (error) {
      // 브랜치가 없으면 빈 배열 반환
      return [];
    }
  }

  /**
   * 커밋 목록 조회
   */
  async getCommits(
    workspaceId: string,
    repositoryId: string,
    ref: string = 'HEAD',
    limit: number = 50,
  ): Promise<Array<{ hash: string; shortHash: string; message: string; author: string; date: string }>> {
    const repoPath = await this.ensureBareRepo(workspaceId, repositoryId);
    
    try {
      const hasCommits = await this.hasCommits(repoPath);
      if (!hasCommits) {
        return [];
      }

      const { stdout } = await execAsync(
        `git -C "${repoPath}" log --format="%H|%h|%s|%an|%ad" --date=iso -n ${limit} "${ref}"`,
      );
      
      if (!stdout.trim()) {
        return [];
      }

      return stdout.trim().split('\n').map((line) => {
        const [hash, shortHash, message, author, date] = line.split('|');
        return { hash, shortHash, message, author, date };
      });
    } catch (error) {
      // 커밋이 없거나 ref가 유효하지 않으면 빈 배열 반환
      return [];
    }
  }

  /**
   * 파일 업로드 및 커밋
   * 
   * [시스템 콜 경유]
   * - fs.mkdir() → mkdir() 시스템 콜
   * - fs.writeFile() → write() 시스템 콜
   * - execAsync() → fork() + execve() 시스템 콜 (git 명령어 실행)
   * - fs.rm() → unlink() 시스템 콜 (디렉토리 삭제)
   * 
   * [동기/비동기 처리]
   * - 순차적 await: Git 작업은 순차적으로 실행되어야 함 (의존성 존재)
   *   - clone/init → 파일 작성 → add → commit → push (순서 중요)
   * - for 루프 내 await: 파일 작성은 순차적으로 처리 (디렉토리 생성 순서 보장)
   *   - 최적화 가능: Promise.all()로 병렬 처리 가능하지만, 디렉토리 구조 때문에 순차 처리 유지
   * 
   * [성능 최적화]
   * - 임시 디렉토리 사용: 원본 저장소를 직접 수정하지 않음 (원자성 보장)
   * - finally 블록: 성공/실패 여부와 관계없이 정리 작업 수행
   * 
   * [보안 고려사항]
   * - 파일 경로 검증 필요: path traversal 공격 방지 (현재 미구현)
   */
  // async: 이 함수는 비동기 함수입니다 (Promise를 반환)
  // Promise<{ commitHash: string; branch: string }>: 
  //   - Promise: 비동기 작업의 결과를 나타내는 객체
  //   - <{ ... }>: 제네릭 문법 (Promise가 반환할 데이터의 타입을 지정)
  //   - { commitHash: string; branch: string }: 반환할 객체의 구조
  //     - commitHash: 커밋 해시 (문자열)
  //     - branch: 브랜치 이름 (문자열)
  async uploadFilesAndCommit(
    // workspaceId: 워크스페이스 ID (문자열)
    workspaceId: string,
    // repositoryId: 저장소 ID (문자열)
    repositoryId: string,
    // files: 업로드할 파일 배열
    //   Array<{ ... }>: 배열 타입, 각 요소는 객체
    //   { path: string; content: string }: 각 파일 객체의 구조
    //     - path: 파일 경로 (예: "src/index.ts")
    //     - content: 파일 내용 (문자열)
    files: Array<{ path: string; content: string }>,
    // commitMessage: Git 커밋 메시지 (문자열)
    commitMessage: string,
    // authorName: 커밋 작성자 이름 (문자열)
    authorName: string,
    // authorEmail: 커밋 작성자 이메일 (문자열)
    authorEmail: string,
  ): Promise<{ commitHash: string; branch: string }> {
    // ============================================================
    // [1단계] Bare 저장소 경로 가져오기
    // ============================================================
    // await: 이 작업이 완료될 때까지 기다림 (비동기 작업)
    // this.ensureBareRepo(): 저장소가 없으면 생성하고 경로 반환
    // repoPath: 저장소의 절대 경로 (예: "/path/to/repo.git")
    const repoPath = await this.ensureBareRepo(workspaceId, repositoryId);
    
    // ============================================================
    // [2단계] 임시 작업 디렉토리 생성
    // ============================================================
    // path.join(): 경로를 합치는 함수 (운영체제에 맞게 자동 처리)
    // repoPath + '..' + 'temp-{repositoryId}-{timestamp}': 임시 디렉토리 경로
    // Date.now(): 현재 시간(밀리초) - 중복 방지를 위해 사용
    // 예: "/path/to/temp-abc123-1234567890"
    const tempDir = path.join(repoPath, '..', `temp-${repositoryId}-${Date.now()}`);
    
    // ============================================================
    // [3단계] 저장소 상태 확인 및 준비
    // ============================================================
    // try-finally: 에러가 발생해도 finally 블록은 반드시 실행됨
    // 여기서는 임시 디렉토리 정리를 보장하기 위해 사용
    try {
      // hasCommits(): 저장소에 커밋이 있는지 확인 (비동기)
      // await: 결과를 기다림
      const hasCommits = await this.hasCommits(repoPath);
      
      if (hasCommits) {
        // [3-1] 커밋이 있으면: 기존 저장소를 클론
        // execAsync(): 외부 명령어 실행 (비동기, 시스템 콜: fork + execve)
        // git clone: 원격 저장소를 로컬로 복사
        // await: 클론이 완료될 때까지 기다림
        await execAsync(`git clone "${repoPath}" "${tempDir}"`);
      } else {
        // [3-2] 커밋이 없으면: 새 저장소 초기화
        // fs.mkdir(): 디렉토리 생성 (비동기, 시스템 콜: mkdir)
        // recursive: true: 상위 디렉토리도 자동 생성
        // await: 디렉토리 생성 완료까지 기다림
        await fs.mkdir(tempDir, { recursive: true });
        
        // git init: 새 Git 저장소 초기화 (시스템 콜: fork + execve)
        // -C: 작업 디렉토리 지정
        await execAsync(`git -C "${tempDir}" init`);
        
        // git branch -M main: 기본 브랜치를 main으로 설정
        await execAsync(`git -C "${tempDir}" branch -M main`);
        
        // git remote add origin: 원격 저장소 추가
        // origin: 원격 저장소의 별칭 (기본값)
        await execAsync(`git -C "${tempDir}" remote add origin "${repoPath}"`);
      }
      
      // ============================================================
      // [4단계] 파일 작성 (순차적 처리)
      // ============================================================
      // for...of: 배열의 각 요소를 순회
      // files: 업로드할 파일 배열
      // file: 각 파일 객체 { path: "src/index.ts", content: "코드 내용" }
      for (const file of files) {
        // file.path: 파일 경로 (예: "src/index.ts")
        // path.join(): 임시 디렉토리 + 파일 경로 = 전체 파일 경로
        const filePath = path.join(tempDir, file.path);
        
        // path.dirname(): 파일 경로에서 디렉토리 부분만 추출
        // 예: "src/index.ts" → "src"
        const fileDir = path.dirname(filePath);
        
        // 디렉토리가 없으면 생성 (파일을 쓰기 전에 디렉토리가 있어야 함)
        // recursive: true: 중첩된 디렉토리도 자동 생성
        // await: 디렉토리 생성 완료까지 기다림 (시스템 콜: mkdir)
        await fs.mkdir(fileDir, { recursive: true });
        
        // fs.writeFile(): 파일에 내용 쓰기 (비동기, 시스템 콜: write)
        // filePath: 파일 경로
        // file.content: 파일 내용 (문자열)
        // 'utf8': 인코딩 방식 (텍스트 파일)
        // await: 파일 쓰기 완료까지 기다림
        await fs.writeFile(filePath, file.content, 'utf8');
      }
      
      // ============================================================
      // [5단계] Git add (모든 파일을 스테이징 영역에 추가)
      // ============================================================
      // git add -A: 모든 변경사항 추가 (시스템 콜: fork + execve)
      // await: add 완료까지 기다림
      await execAsync(`git -C "${tempDir}" add -A`);
      
      // ============================================================
      // [6단계] Git commit (변경사항을 커밋)
      // ============================================================
      // commitEnv: 환경 변수 객체
      // ...process.env: 기존 환경 변수 복사 (스프레드 연산자)
      // GIT_AUTHOR_NAME, GIT_AUTHOR_EMAIL: 커밋 작성자 정보
      // GIT_COMMITTER_NAME, GIT_COMMITTER_EMAIL: 커밋 커밋터 정보
      const commitEnv = {
        ...process.env,  // 기존 환경 변수 복사
        GIT_AUTHOR_NAME: authorName,      // 작성자 이름
        GIT_AUTHOR_EMAIL: authorEmail,    // 작성자 이메일
        GIT_COMMITTER_NAME: authorName,   // 커밋터 이름
        GIT_COMMITTER_EMAIL: authorEmail, // 커밋터 이메일
      };
      
      // git commit: 커밋 생성 (시스템 콜: fork + execve)
      // -m: 커밋 메시지 지정
      // { env: commitEnv }: 환경 변수 전달
      // await: 커밋 완료까지 기다림
      await execAsync(`git -C "${tempDir}" commit -m "${commitMessage}"`, { env: commitEnv });
      
      // ============================================================
      // [7단계] Git push (원격 저장소에 업로드)
      // ============================================================
      // 빈 저장소면 첫 push이므로 -u 옵션 사용 (upstream 설정)
      // try-catch: main 브랜치 실패 시 master 브랜치 시도
      try {
        // git push -u origin main: main 브랜치를 origin에 push
        // -u: upstream 설정 (다음 push부터 브랜치명 생략 가능)
        // await: push 완료까지 기다림 (시스템 콜: fork + execve)
        await execAsync(`git -C "${tempDir}" push -u origin main`);
      } catch (error) {
        // main 브랜치가 없으면 master 브랜치 시도
        try {
          // git branch -M master: 브랜치를 master로 변경
          await execAsync(`git -C "${tempDir}" branch -M master`);
          
          // git push -u origin master: master 브랜치를 push
          await execAsync(`git -C "${tempDir}" push -u origin master`);
        } catch (masterError) {
          // 둘 다 실패하면 에러 던지기
          throw new InternalServerErrorException(
            `Push 실패: ${error.message || masterError.message}. 원격 저장소 경로: ${repoPath}`,
          );
        }
      }
      
      // ============================================================
      // [8단계] 커밋 정보 가져오기
      // ============================================================
      // git rev-parse HEAD: 현재 HEAD의 커밋 해시 가져오기
      // { stdout }: execAsync의 결과 객체에서 stdout(표준 출력) 추출
      //   - 구조 분해 할당: { stdout } = { stdout: "...", stderr: "..." }
      // await: 명령어 실행 완료까지 기다림 (시스템 콜: fork + execve)
      const { stdout: commitHash } = await execAsync(`git -C "${tempDir}" rev-parse HEAD`);
      
      // git rev-parse --abbrev-ref HEAD: 현재 브랜치 이름 가져오기
      // --abbrev-ref: 짧은 브랜치 이름 (예: "main" 대신 "main")
      const { stdout: branch } = await execAsync(`git -C "${tempDir}" rev-parse --abbrev-ref HEAD`);
      
      // ============================================================
      // [9단계] 결과 반환
      // ============================================================
      // return: 함수 종료 및 결과 반환
      // { commitHash, branch }: 객체 반환 (약식 속성명)
      //   - commitHash: commitHash (같은 이름이면 생략 가능)
      //   - branch: branch
      // .trim(): 문자열 앞뒤 공백 제거
      // || 'main': branch가 비어있으면 'main' 기본값 사용
      return {
        commitHash: commitHash.trim(),           // 커밋 해시 (40자리 문자열)
        branch: branch.trim() || 'main',        // 브랜치 이름 (예: "main")
      };
    } finally {
      // ============================================================
      // [정리 단계] 임시 디렉토리 삭제
      // ============================================================
      // finally: try 블록 성공/실패 여부와 관계없이 반드시 실행
      // 여기서는 임시 디렉토리를 정리하기 위해 사용
      try {
        // fs.rm(): 파일/디렉토리 삭제 (비동기, 시스템 콜: unlink)
        // recursive: true: 하위 디렉토리까지 재귀적으로 삭제
        // force: true: 존재하지 않아도 에러 발생 안 함
        // await: 삭제 완료까지 기다림
        await fs.rm(tempDir, { recursive: true, force: true });
      } catch (error) {
        // 삭제 실패해도 프로그램은 계속 진행 (경고만 출력)
        // console.warn(): 경고 메시지 출력
        console.warn(`임시 디렉토리 삭제 실패: ${error.message}`);
      }
    }
  }

  /**
   * 커밋이 있는지 확인
   */
  private async hasCommits(repoPath: string): Promise<boolean> {
    try {
      // HEAD가 존재하고 커밋이 있는지 확인
      const { stdout } = await execAsync(`git -C "${repoPath}" rev-parse HEAD 2>&1`);
      return stdout.trim().length === 40; // SHA는 40자리
    } catch (error) {
      // 에러가 발생하면 커밋이 없는 것
      return false;
    }
  }
}
