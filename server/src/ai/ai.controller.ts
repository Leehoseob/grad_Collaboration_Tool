import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('summarize-document')
  async summarizeDocument(@Body() body: { content: string }) {
    return { summary: await this.aiService.summarizeDocument(body.content) };
  }

  @Post('summarize-tasks')
  async summarizeTasks(@Body() body: { tasks: Array<{ title: string; status: string }> }) {
    return { summary: await this.aiService.summarizeTasks(body.tasks) };
  }

  @Post('summarize-meeting')
  async summarizeMeeting(@Body() body: { notes: string }) {
    return { summary: await this.aiService.summarizeMeetingNotes(body.notes) };
  }
}

