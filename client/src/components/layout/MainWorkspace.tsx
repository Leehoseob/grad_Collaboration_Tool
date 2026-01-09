// 중앙 메인 작업 영역 컴포넌트
// 상단에 고정된 Mode Tabs + 모드에 따라 다른 뷰 렌더링

import { useWorkspace } from '../../contexts/WorkspaceContext';
import { WorkspaceMode } from '../../types/workspace';
import DashboardView from '../workspace/DashboardView';
import DocsView from '../workspace/DocsView';
import TasksView from '../workspace/TasksView';
import WhiteboardView from '../workspace/WhiteboardView';
import DiagramView from '../workspace/DiagramView';
import ERDView from '../workspace/ERDView';
import TimelineView from '../workspace/TimelineView';
import CodeView from '../code/CodeView';

export default function MainWorkspace() {
  const { currentMode, setCurrentMode, currentWorkspace } = useWorkspace();

  // 워크스페이스가 없으면 안내 메시지
  if (!currentWorkspace) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-gray-500 mb-4">워크스페이스를 선택하거나 생성해주세요.</p>
        </div>
      </div>
    );
  }

  // Mode Tabs 정의 (고정 구조)
  const modeTabs: { mode: WorkspaceMode; label: string; disabled?: boolean }[] = [
    { mode: 'docs', label: '문서' },
    { mode: 'tasks', label: '태스크' },
    { mode: 'whiteboard', label: '화이트보드' },
    { mode: 'code', label: '코드' },
    { mode: 'diagram', label: '다이어그램', disabled: true },
    { mode: 'erd', label: 'ERD', disabled: true },
    { mode: 'timeline', label: '타임라인', disabled: true },
  ];

  // 모드에 따라 다른 뷰 렌더링
  const renderView = () => {
    switch (currentMode) {
      case 'dashboard':
        return <DashboardView workspaceId={currentWorkspace.id} />;
      case 'docs':
        return <DocsView workspaceId={currentWorkspace.id} />;
      case 'tasks':
        return <TasksView workspaceId={currentWorkspace.id} />;
      case 'whiteboard':
        return <WhiteboardView workspaceId={currentWorkspace.id} />;
      case 'diagram':
        return <DiagramView workspaceId={currentWorkspace.id} />;
      case 'erd':
        return <ERDView workspaceId={currentWorkspace.id} />;
      case 'timeline':
        return <TimelineView workspaceId={currentWorkspace.id} />;
      case 'code':
        return <CodeView workspaceId={currentWorkspace.id} />;
      default:
        return <DashboardView workspaceId={currentWorkspace.id} />;
    }
  };

  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-white">
      {/* 상단 고정 Mode Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <div className="flex">
          {modeTabs.map((tab) => (
            <button
              key={tab.mode}
              onClick={() => !tab.disabled && setCurrentMode(tab.mode)}
              disabled={tab.disabled}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                currentMode === tab.mode
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : tab.disabled
                  ? 'border-transparent text-gray-400 cursor-not-allowed'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 모드별 뷰 컨텐츠 */}
      <div className="flex-1 overflow-hidden">{renderView()}</div>
    </main>
  );
}

