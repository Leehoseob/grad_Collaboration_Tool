// 좌측 사이드바 컴포넌트
// 워크스페이스 목록 + 메뉴 (모드 전환)

import { useState, useEffect } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { WorkspaceMode, Workspace } from '../../types/workspace';

// 더미 워크스페이스 데이터 (나중에 API로 대체)
const DUMMY_WORKSPACES: Workspace[] = [
  { id: '1', name: '프로젝트 A', description: '메인 프로젝트' },
  { id: '2', name: '프로젝트 B', description: '서브 프로젝트' },
];

export default function Sidebar() {
  const { workspaces, currentWorkspace, setCurrentWorkspace, currentMode, setCurrentMode, setWorkspaces } = useWorkspace();
  const [expanded, setExpanded] = useState(true);

  // 초기 워크스페이스 로드 (더미 데이터)
  useEffect(() => {
    if (workspaces.length === 0) {
      setWorkspaces(DUMMY_WORKSPACES);
      // 첫 번째 워크스페이스를 기본 선택
      if (!currentWorkspace && DUMMY_WORKSPACES.length > 0) {
        setCurrentWorkspace(DUMMY_WORKSPACES[0]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 초기 마운트 시 한 번만 실행

  // 워크스페이스 선택 핸들러
  const handleSelectWorkspace = (workspace: Workspace) => {
    setCurrentWorkspace(workspace);
  };

  // 새 워크스페이스 생성 (더미)
  const handleCreateWorkspace = () => {
    const name = prompt('워크스페이스 이름을 입력하세요:');
    if (!name) return;
    
    const newWorkspace: Workspace = {
      id: Date.now().toString(),
      name,
      description: '',
    };
    setWorkspaces([...workspaces, newWorkspace]);
    setCurrentWorkspace(newWorkspace);
  };

  // 모드 메뉴 정의 (고정 구조)
  const modeMenu: { mode: WorkspaceMode; label: string; icon: string; disabled?: boolean }[] = [
    { mode: 'dashboard', label: '대시보드', icon: '📊' },
    { mode: 'docs', label: '문서', icon: '📄' },
    { mode: 'tasks', label: '태스크', icon: '✅' },
    { mode: 'whiteboard', label: '화이트보드', icon: '🎨' },
    { mode: 'code', label: '코드', icon: '💻' },
    { mode: 'diagram', label: '다이어그램', icon: '📈', disabled: true },
    { mode: 'erd', label: 'ERD', icon: '🗄️', disabled: true },
    { mode: 'timeline', label: '타임라인', icon: '📅', disabled: true },
  ];

  return (
    <div className={`bg-gray-50 border-r border-gray-200 flex flex-col transition-all ${
      expanded ? 'w-64' : 'w-16'
    }`}>
      {/* 사이드바 헤더 (접기/펼치기) */}
      <div className="h-12 border-b border-gray-200 flex items-center justify-between px-4">
        {expanded && <span className="text-sm font-semibold text-gray-700">메뉴</span>}
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-500 hover:text-gray-700 transition-colors"
          title={expanded ? '접기' : '펼치기'}
        >
          {expanded ? '◀' : '▶'}
        </button>
      </div>

      {expanded && (
        <>
          {/* 워크스페이스 목록 */}
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">워크스페이스</h2>
            <div className="space-y-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => handleSelectWorkspace(ws)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    currentWorkspace?.id === ws.id
                      ? 'bg-blue-100 text-blue-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {ws.name}
                </button>
              ))}
              <button
                onClick={handleCreateWorkspace}
                className="w-full text-left px-3 py-2 rounded-md text-sm text-blue-600 hover:bg-blue-50 transition-colors"
              >
                + 새 워크스페이스
              </button>
            </div>
          </div>

          {/* 모드 메뉴 */}
          <div className="p-4 flex-1">
            <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">모드</h2>
            <div className="space-y-1">
              {modeMenu.map((item) => (
                <button
                  key={item.mode}
                  onClick={() => !item.disabled && setCurrentMode(item.mode)}
                  disabled={item.disabled}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2 ${
                    currentMode === item.mode
                      ? 'bg-blue-100 text-blue-900 font-medium'
                      : item.disabled
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                  title={item.disabled ? '준비 중' : item.label}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                  {item.disabled && <span className="ml-auto text-xs">(준비 중)</span>}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

