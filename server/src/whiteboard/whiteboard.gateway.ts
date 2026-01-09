import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WhiteboardService } from './whiteboard.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
})
export class WhiteboardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private whiteboardService: WhiteboardService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-whiteboard')
  handleJoinWhiteboard(client: Socket, workspaceId: string) {
    client.join(`whiteboard:${workspaceId}`);
  }

  @SubscribeMessage('whiteboard-operation')
  async handleOperation(client: Socket, payload: { workspaceId: string; userId: string; type: string; data: string }) {
    // DB에 저장
    await this.whiteboardService.addOperation(
      payload.workspaceId,
      payload.userId,
      payload.type,
      payload.data,
    );

    // 다른 클라이언트에게 브로드캐스트
    client.to(`whiteboard:${payload.workspaceId}`).emit('whiteboard-operation', payload);
  }
}

