// 화이트보드 화면 컴포넌트
// Canvas 영역 + 더미 도형들
// 도형 선택 시 ContextPanel이 반응하도록 구현

import { useState } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface WhiteboardViewProps {
  workspaceId: string;
}

// 더미 도형 데이터
interface Shape {
  id: string;
  type: 'rectangle' | 'circle' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}

const DUMMY_SHAPES: Shape[] = [
  { id: '1', type: 'rectangle', x: 100, y: 100, width: 150, height: 100, label: '사각형 1' },
  { id: '2', type: 'circle', x: 300, y: 150, width: 100, height: 100, label: '원 1' },
  { id: '3', type: 'text', x: 500, y: 200, width: 200, height: 50, label: '텍스트 1' },
  { id: '4', type: 'rectangle', x: 200, y: 300, width: 120, height: 80, label: '사각형 2' },
];

export default function WhiteboardView({ workspaceId }: WhiteboardViewProps) {
  const [shapes] = useState<Shape[]>(DUMMY_SHAPES);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const { setSelectedTarget } = useWorkspace();

  // 도형 선택 핸들러 - ContextPanel이 반응하도록
  const handleSelectShape = (shape: Shape) => {
    setSelectedShapeId(shape.id);
    setSelectedTarget({ type: 'whiteboard-shape', id: shape.id, data: shape });
  };

  return (
    <div className="h-full flex flex-col">
      {/* 헤더 + 도구 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">화이트보드</h2>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
              사각형
            </button>
            <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
              원
            </button>
            <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
              텍스트
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-500">도형을 클릭하면 우측 패널에 정보가 표시됩니다.</p>
      </div>

      {/* Canvas 영역 */}
      <div className="flex-1 bg-gray-100 relative overflow-auto">
        {/* 더미 도형들 */}
        {shapes.map((shape) => (
          <div
            key={shape.id}
            onClick={() => handleSelectShape(shape)}
            className={`absolute border-2 cursor-pointer transition-all ${
              selectedShapeId === shape.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-400 bg-white hover:border-gray-600'
            }`}
            style={{
              left: `${shape.x}px`,
              top: `${shape.y}px`,
              width: `${shape.width}px`,
              height: `${shape.height}px`,
              borderRadius: shape.type === 'circle' ? '50%' : '4px',
            }}
          >
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-700">
              {shape.label}
            </div>
          </div>
        ))}

        {/* 안내 메시지 (도형이 없을 때) */}
        {shapes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-2">🎨</div>
              <p className="text-sm">화이트보드 영역</p>
              <p className="text-xs mt-1">도형을 추가하려면 상단 도구를 사용하세요</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

