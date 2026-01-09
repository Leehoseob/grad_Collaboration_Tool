import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';

@Controller('workspaces/:workspaceId/comments')
@UseGuards(JwtAuthGuard)
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Post()
  async create(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { targetType: string; targetId: string; content: string; mentions?: string[] },
  ) {
    return this.commentService.create(
      workspaceId,
      user.userId,
      body.targetType,
      body.targetId,
      body.content,
      body.mentions || [],
    );
  }

  @Get()
  async findAll(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Query('targetType') targetType: string,
    @Query('targetId') targetId: string,
  ) {
    return this.commentService.findAll(workspaceId, user.userId, targetType, targetId);
  }
}

