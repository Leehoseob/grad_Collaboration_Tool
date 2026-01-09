import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocumentService {
  constructor(private prisma: PrismaService) {}

  async create(workspaceId: string, userId: string, title: string, content?: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 문서 생성
    const document = await this.prisma.document.create({
      data: {
        workspaceId,
        authorId: userId,
        title,
        content: content || '',
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    return document;
  }

  async findAll(workspaceId: string, userId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 문서 목록 조회
    const documents = await this.prisma.document.findMany({
      where: { workspaceId },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return documents;
  }

  async findOne(workspaceId: string, userId: string, documentId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 문서 조회
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, workspaceId },
      include: {
        author: { select: { id: true, name: true, email: true } },
        comments: {
          include: { author: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!document) {
      throw new NotFoundException('문서를 찾을 수 없습니다.');
    }

    return document;
  }

  async update(workspaceId: string, userId: string, documentId: string, title?: string, content?: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 문서 업데이트
    const document = await this.prisma.document.update({
      where: { id: documentId },
      data: {
        ...(title && { title }),
        ...(content !== undefined && { content }),
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    return document;
  }

  async delete(workspaceId: string, userId: string, documentId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 문서 삭제
    await this.prisma.document.delete({
      where: { id: documentId },
    });

    return { success: true };
  }
}

