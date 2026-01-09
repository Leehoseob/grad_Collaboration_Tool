import { useState } from 'react';

type ViewType = 'documents' | 'tasks' | 'whiteboard';

interface Props {
  workspaces: any[];
  currentWorkspace: any;
  onSelectWorkspace: (ws: any) => void;
  onCreateWorkspace: () => void;
  view: ViewType;
  onViewChange: (view: ViewType) => void;
}

export default function WorkspaceSidebar({
  workspaces,
  currentWorkspace,
  onSelectWorkspace,
  onCreateWorkspace,
  view,
  onViewChange,
}: Props) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={`w-64 bg-gray-50 border-r flex flex-col ${expanded ? '' : 'w-16'}`}>
      <div className="p-4 border-b flex justify-between items-center">
        <span className="font-semibold text-sm text-gray-700">메뉴</span>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-600 hover:text-gray-900 text-sm"
        >
          {expanded ? '◀' : '▶'}
        </button>
      </div>

      {expanded && (
        <>
          <div className="p-4 border-b">
            <h2 className="font-semibold mb-2">워크스페이스</h2>
            <div className="space-y-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => onSelectWorkspace(ws)}
                  className={`w-full text-left px-2 py-1 rounded ${
                    currentWorkspace?.id === ws.id ? 'bg-blue-100' : 'hover:bg-gray-200'
                  }`}
                >
                  {ws.name}
                </button>
              ))}
              <button
                onClick={onCreateWorkspace}
                className="w-full text-left px-2 py-1 text-blue-600 hover:bg-gray-200 rounded"
              >
                + 새 워크스페이스
              </button>
            </div>
          </div>

          <div className="p-4">
            <h2 className="font-semibold mb-2">메뉴</h2>
            <div className="space-y-1">
              <button
                onClick={() => onViewChange('documents')}
                className={`w-full text-left px-2 py-1 rounded ${
                  view === 'documents' ? 'bg-blue-100' : 'hover:bg-gray-200'
                }`}
              >
                📄 문서
              </button>
              <button
                onClick={() => onViewChange('tasks')}
                className={`w-full text-left px-2 py-1 rounded ${
                  view === 'tasks' ? 'bg-blue-100' : 'hover:bg-gray-200'
                }`}
              >
                ✅ 태스크
              </button>
              <button
                onClick={() => onViewChange('whiteboard')}
                className={`w-full text-left px-2 py-1 rounded ${
                  view === 'whiteboard' ? 'bg-blue-100' : 'hover:bg-gray-200'
                }`}
              >
                🎨 화이트보드
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

