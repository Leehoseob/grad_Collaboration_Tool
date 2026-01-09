import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async create(
    workspaceId: string,
    userId: string,
    title: string,
    description?: string,
    status: string = 'todo',
  ) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 태스크 생성
    const task = await this.prisma.task.create({
      data: {
        workspaceId,
        authorId: userId,
        title,
        description,
        status,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });

    return task;
  }

  async findAll(workspaceId: string, userId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 태스크 목록 조회
    const tasks = await this.prisma.task.findMany({
      where: { workspaceId },
      include: {
        author: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return tasks;
  }

  async update(
    workspaceId: string,
    userId: string,
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      assigneeId?: string;
      priority?: string;
    },
  ) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 태스크 업데이트
    const task = await this.prisma.task.update({
      where: { id: taskId },
      data,
      include: {
        author: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });

    return task;
  }

  async delete(workspaceId: string, userId: string, taskId: string) {
    // 권한 확인
    const member = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) {
      throw new ForbiddenException('워크스페이스에 접근할 권한이 없습니다.');
    }

    // 태스크 삭제
    await this.prisma.task.delete({
      where: { id: taskId },
    });

    return { success: true };
  }
}

