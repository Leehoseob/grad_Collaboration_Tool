import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkspaceService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, name: string, description?: string) {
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

  async findAll(userId: string) {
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

  async findOne(userId: string, workspaceId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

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

