import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * ============================================================================
 * [시스템 콜 경유 지점 안내]
 * ============================================================================
 * 이 파일에서 사용하는 작업들:
 * 
 * 1. 데이터베이스 시스템 콜:
 *    - 모든 prisma.* 호출 → PostgreSQL 소켓 → send()/recv() 시스템 콜
 * 
 * 2. N+1 쿼리 문제:
 *    - include를 사용하여 조인으로 해결 (최적화)
 * ============================================================================
 */

@Injectable()
export class WorkspaceService {
  constructor(private prisma: PrismaService) {}

  /**
   * 워크스페이스 생성
   * 
   * [DB 쿼리 최적화]
   * - 단일 쿼리로 워크스페이스와 멤버 생성 (중첩 create 사용)
   * - include로 생성된 데이터를 한 번에 조회 (N+1 문제 해결)
   * 
   * [동기/비동기 처리]
   * - 단일 await: 트랜잭션 내에서 워크스페이스와 멤버를 동시에 생성
   * 
   * [시스템 콜 경유]
   * - prisma.workspace.create() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   *   - 내부적으로 트랜잭션 실행 (BEGIN → INSERT → COMMIT)
   */
  async create(userId: string, name: string, description?: string) {
    // [DB 쿼리] 단일 INSERT 쿼리 (중첩 create 사용)
    // [최적화] 워크스페이스와 멤버를 한 번의 트랜잭션으로 생성 (원자성 보장)
    // [최적화] include로 생성된 데이터를 한 번에 조회 (N+1 문제 해결)
    // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
    // 워크스페이스 생성
    const workspace = await this.prisma.workspace.create({
      data: {
        name,
        description,
        members: {
          create: {
            userId,
            role: 'owner',
          },
        },
      },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    return workspace;
  }

  /**
   * 사용자가 참여한 워크스페이스 목록 조회
   * 
   * [DB 쿼리 최적화]
   * - 단일 쿼리로 모든 데이터 조회 (include 사용)
   * - N+1 문제 해결: include로 조인하여 한 번의 쿼리로 해결
   *   - 최적화 전: 1 + N 쿼리 (워크스페이스 목록 + 각 워크스페이스의 멤버 조회)
   *   - 최적화 후: 1 쿼리 (JOIN으로 한 번에 조회)
   * 
   * [동기/비동기 처리]
   * - 단일 await: 모든 데이터를 한 번에 조회
   * 
   * [시스템 콜 경유]
   * - prisma.workspaceMember.findMany() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   *   - 내부적으로 JOIN 쿼리 실행 (PostgreSQL에서 처리)
   */
  async findAll(userId: string) {
    // [DB 쿼리] 단일 SELECT 쿼리 (JOIN 포함)
    // [최적화] include로 N+1 문제 해결: 워크스페이스와 멤버 정보를 한 번에 조회
    // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
    // 사용자가 참여한 워크스페이스 목록
    const memberships = await this.prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: {
          include: {
            members: {
              include: { user: { select: { id: true, name: true, email: true } } },
            },
          },
        },
      },
    });

    return memberships.map((m) => m.workspace);
  }

  /**
   * 워크스페이스 상세 조회
   * 
   * [DB 쿼리 최적화]
   * - 2개의 순차적 쿼리: findUnique (권한 확인) → findUnique (워크스페이스 조회)
   * - 최적화 가능: 단일 쿼리로 통합 가능 (JOIN 사용)
   *   - 현재: 2 쿼리
   *   - 최적화 후: 1 쿼리 (WHERE 조건으로 권한 확인 + 워크스페이스 조회)
   * 
   * [동기/비동기 처리]
   * - 순차적 await: 권한 확인 후 워크스페이스 조회 (의존성 존재)
   * 
   * [시스템 콜 경유]
   * - prisma.workspaceMember.findUnique() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   * - prisma.workspace.findUnique() → PostgreSQL 소켓 → send()/recv() 시스템 콜
   */
  async findOne(userId: string, workspaceId: string) {
    // [DB 쿼리] 단일 SELECT 쿼리 (복합 키 사용)
    // [최적화] workspaceId_userId 복합 인덱스 사용
    // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // [DB 쿼리] 단일 SELECT 쿼리 (JOIN 포함)
    // [최적화] include로 N+1 문제 해결: 멤버 정보를 한 번에 조회
    // [시스템 콜] PostgreSQL 소켓 → send()/recv() 시스템 콜
    // 워크스페이스 조회
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException('워크스페이스를 찾을 수 없습니다.');
    }

    return workspace;
  }

  async addMember(workspaceId: string, userId: string, newUserEmail: string) {
    // 권한 확인 (owner/admin만 가능)
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenException('멤버를 추가할 권한이 없습니다.');
    }

    // 사용자 찾기
    const newUser = await this.prisma.user.findUnique({
      where: { email: newUserEmail },
    });

    if (!newUser) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    // 멤버 추가
    await this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: newUser.id,
        role: 'member',
      },
    });

    return { success: true };
  }
}

