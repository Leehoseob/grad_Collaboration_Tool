import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TaskService } from './task.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';

@Controller('workspaces/:workspaceId/tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private taskService: TaskService) {}

  @Post()
  async create(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { title: string; description?: string; status?: string },
  ) {
    return this.taskService.create(workspaceId, user.userId, body.title, body.description, body.status);
  }

  @Get()
  async findAll(@CurrentUser() user: any, @Param('workspaceId') workspaceId: string) {
    return this.taskService.findAll(workspaceId, user.userId);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.taskService.update(workspaceId, user.userId, id, body);
  }

  @Delete(':id')
  async delete(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.taskService.delete(workspaceId, user.userId, id);
  }
}

