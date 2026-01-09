// 우측 컨텍스트 패널 컴포넌트
// 항상 표시되며, 선택된 대상에 따라 내용이 변경됨
// 탭 구조: Comments / AI / Activity / Meeting Summary / Decision

import { useWorkspace } from '../../contexts/WorkspaceContext';
import { ContextTab } from '../../types/workspace';
import CommentsTab from '../context/CommentsTab';
import AITab from '../context/AITab';
import ActivityTab from '../context/ActivityTab';
import MeetingSummaryPanel from '../meeting/MeetingSummaryPanel';
import DecisionDetailTab from '../context/DecisionDetailTab';
import ContextHeader from '../context/ContextHeader';

export default function ContextPanel() {
  const {
    contextTab,
    setContextTab,
    currentWorkspace,
    selectedTarget,
    meetingSummaryOpen,
    setMeetingSummaryOpen,
    selectedMeetingId,
  } = useWorkspace();

  const tabs: { id: ContextTab; label: string }[] = [
    { id: 'comments', label: '댓글' },
    { id: 'ai', label: 'AI' },
    { id: 'activity', label: '활동' },
  ];

  // Meeting Summary가 열려있으면 탭 대신 Meeting Summary 표시
  if (meetingSummaryOpen && selectedMeetingId) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-lg">
        <MeetingSummaryPanel
          meetingId={selectedMeetingId}
          onClose={() => {
            setMeetingSummaryOpen(false);
            setContextTab('comments'); // 닫을 때 기본 탭으로 복귀
          }}
        />
      </div>
    );
  }

  // Decision이 선택되어 있으면 Decision 상세 탭 표시
  if (selectedTarget?.type === 'decision') {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-lg">
        <DecisionDetailTab decision={selectedTarget.data} />
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-lg">
      {/* 탭 헤더 */}
      <div className="border-b border-gray-200">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setContextTab(tab.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                contextTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 현재 맥락 헤더 (선택된 항목이 있을 때만) */}
      {selectedTarget && selectedTarget.type !== 'decision' && (
        <ContextHeader selectedTarget={selectedTarget} />
      )}

      {/* 탭 컨텐츠 */}
      <div className="flex-1 overflow-y-auto">
        {!currentWorkspace ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            워크스페이스를 선택해주세요.
          </div>
        ) : selectedTarget === null ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            선택된 항목이 없습니다.
            <br />
            <span className="text-xs mt-2 block">문서, 태스크, 또는 도형을 선택하면 여기에 정보가 표시됩니다.</span>
          </div>
        ) : (
          <>
            {contextTab === 'comments' && <CommentsTab workspaceId={currentWorkspace.id} />}
            {contextTab === 'ai' && <AITab workspaceId={currentWorkspace.id} />}
            {contextTab === 'activity' && <ActivityTab workspaceId={currentWorkspace.id} />}
          </>
        )}
      </div>
    </div>
  );
}

