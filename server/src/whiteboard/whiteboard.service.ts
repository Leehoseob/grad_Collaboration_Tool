import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WhiteboardService {
  constructor(private prisma: PrismaService) {}

  async getOrCreate(workspaceId: string, userId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 화이트보드 조회 또는 생성
    let whiteboard = await this.prisma.whiteboard.findUnique({
      where: { workspaceId },
      include: {
        operations: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!whiteboard) {
      whiteboard = await this.prisma.whiteboard.create({
        data: { workspaceId },
        include: {
          operations: {
            include: { user: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    }

    return whiteboard;
  }

  async addOperation(workspaceId: string, userId: string, type: string, data: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 화이트보드 조회 또는 생성
    let whiteboard = await this.prisma.whiteboard.findUnique({
      where: { workspaceId },
    });

    if (!whiteboard) {
      whiteboard = await this.prisma.whiteboard.create({
        data: { workspaceId },
      });
    }

    // 오퍼레이션 추가
    const operation = await this.prisma.whiteboardOperation.create({
      data: {
        whiteboardId: whiteboard.id,
        userId,
        type,
        data,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    return operation;
  }
}

