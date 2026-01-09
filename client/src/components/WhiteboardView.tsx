import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

interface Props {
  workspaceId: string;
}

export default function WhiteboardView({ workspaceId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [drawing, setDrawing] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    // Socket.io 연결
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      auth: { token: useAuthStore.getState().token },
    });

    newSocket.emit('join-whiteboard', workspaceId);

    newSocket.on('whiteboard-operation', (data: any) => {
      // 다른 사용자의 그리기 동작 수신
      drawOperation(data);
    });

    setSocket(newSocket);

    // 초기 데이터 로드
    loadWhiteboard();

    return () => {
      newSocket.disconnect();
    };
  }, [workspaceId]);

  const loadWhiteboard = async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/whiteboard`);
      // 기존 오퍼레이션 재생
      res.data.operations.forEach((op: any) => {
        drawOperation(op);
      });
    } catch (err) {
      console.error('화이트보드 로드 실패:', err);
    }
  };

  const drawOperation = (op: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = JSON.parse(op.data);

    if (op.type === 'draw') {
      ctx.strokeStyle = data.color || '#000';
      ctx.lineWidth = data.width || 2;
      ctx.beginPath();
      ctx.moveTo(data.x1, data.y1);
      ctx.lineTo(data.x2, data.y2);
      ctx.stroke();
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing) return;

    const canvas = canvasRef.current;
    if (!canvas || !socket) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lastPoint = ctx.getImageData(0, 0, 1, 1); // 간단한 방법
    ctx.lineTo(x, y);
    ctx.stroke();

    // Socket으로 브로드캐스트
    socket.emit('whiteboard-operation', {
      workspaceId,
      userId: user?.id,
      type: 'draw',
      data: JSON.stringify({
        x1: x - 1,
        y1: y - 1,
        x2: x,
        y2: y,
        color: '#000',
        width: 2,
      }),
    });
  };

  const handleMouseUp = () => {
    setDrawing(false);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-bold">화이트보드</h2>
        <p className="text-sm text-gray-600">마우스로 그려보세요 (간단한 드로잉)</p>
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="border rounded bg-white cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}

