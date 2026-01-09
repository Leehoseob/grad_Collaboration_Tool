import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { WhiteboardService } from './whiteboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';

@Controller('workspaces/:workspaceId/whiteboard')
@UseGuards(JwtAuthGuard)
export class WhiteboardController {
  constructor(private whiteboardService: WhiteboardService) {}

  @Get()
  async get(@CurrentUser() user: any, @Param('workspaceId') workspaceId: string) {
    return this.whiteboardService.getOrCreate(workspaceId, user.userId);
  }
}

