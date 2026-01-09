import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { WorkspaceModule } from './workspace/workspace.module';
import { DocumentModule } from './document/document.module';
import { TaskModule } from './task/task.module';
import { CommentModule } from './comment/comment.module';
import { WhiteboardModule } from './whiteboard/whiteboard.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    WorkspaceModule,
    DocumentModule,
    TaskModule,
    CommentModule,
    WhiteboardModule,
    AiModule,
  ],
})
export class AppModule {}

