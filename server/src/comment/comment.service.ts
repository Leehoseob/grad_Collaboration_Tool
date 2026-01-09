import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentService {
  constructor(private prisma: PrismaService) {}

  async create(
    workspaceId: string,
    userId: string,
    targetType: string,
    targetId: string,
    content: string,
    mentions: string[] = [],
  ) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 코멘트 생성
    const comment = await this.prisma.comment.create({
      data: {
        workspaceId,
        authorId: userId,
        targetType,
        targetId,
        content,
        mentions,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    return comment;
  }

  async findAll(workspaceId: string, userId: string, targetType: string, targetId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 코멘트 목록 조회
    const comments = await this.prisma.comment.findMany({
      where: { workspaceId, targetType, targetId },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return comments;
  }
}

