import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { DocumentService } from './document.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';

@Controller('workspaces/:workspaceId/documents')
@UseGuards(JwtAuthGuard)
export class DocumentController {
  constructor(private documentService: DocumentService) {}

  @Post()
  async create(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Body() body: { title: string; content?: string },
  ) {
    return this.documentService.create(workspaceId, user.userId, body.title, body.content);
  }

  @Get()
  async findAll(@CurrentUser() user: any, @Param('workspaceId') workspaceId: string) {
    return this.documentService.findAll(workspaceId, user.userId);
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.documentService.findOne(workspaceId, user.userId, id);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
    @Body() body: { title?: string; content?: string },
  ) {
    return this.documentService.update(workspaceId, user.userId, id, body.title, body.content);
  }

  @Delete(':id')
  async delete(
    @CurrentUser() user: any,
    @Param('workspaceId') workspaceId: string,
    @Param('id') id: string,
  ) {
    return this.documentService.delete(workspaceId, user.userId, id);
  }
}

