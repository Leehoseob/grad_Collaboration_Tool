import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  @Post()
  async create(@CurrentUser() user: any, @Body() body: { name: string; description?: string }) {
    return this.workspaceService.create(user.userId, body.name, body.description);
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    return this.workspaceService.findAll(user.userId);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.workspaceService.findOne(user.userId, id);
  }

  @Post(':id/members')
  async addMember(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { email: string },
  ) {
    return this.workspaceService.addMember(id, user.userId, body.email);
  }
}

