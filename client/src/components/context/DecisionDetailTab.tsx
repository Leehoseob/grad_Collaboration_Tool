// Decision 상세 탭 컴포넌트
// 우측 컨텍스트 패널에 표시되는 Decision 상세 정보

import { Decision } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface DecisionDetailTabProps {
  decision: Decision;
}

export default function DecisionDetailTab({ decision }: DecisionDetailTabProps) {
  const { setMeetingSummaryOpen, setSelectedMeetingId, setSelectedTarget } = useWorkspace();

  // 출처 미팅 보기
  const handleViewSourceMeeting = () => {
    setSelectedMeetingId(decision.sourceMeetingId);
    setMeetingSummaryOpen(true);
  };

  // 태스크 클릭 핸들러 (더미 - 실제로는 태스크로 이동)
  const handleTaskClick = (taskId: string) => {
    console.log('Navigate to task:', taskId);
    // 실제로는 태스크를 선택하고 Tasks 모드로 전환
  };

  // 문서 클릭 핸들러 (더미 - 실제로는 문서로 이동)
  const handleDocClick = (docId: string) => {
    console.log('Navigate to doc:', docId);
    // 실제로는 문서를 선택하고 Docs 모드로 전환
  };

  return (
    <div className="h-full flex flex-col">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">결정</h3>
        <div className="text-sm text-gray-600">{decision.title}</div>
      </div>

      {/* 컨텐츠 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 결정 내용 */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">결정 내용</h4>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-gray-900">{decision.content}</p>
          </div>
        </div>

        {/* 출처 미팅 */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">출처 미팅</h4>
          <button
            onClick={handleViewSourceMeeting}
            className="w-full text-left p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="font-medium text-sm text-gray-900">{decision.sourceMeetingTitle}</div>
            <div className="text-xs text-gray-500 mt-1">
              {new Date(decision.createdAt).toLocaleString()}
            </div>
          </button>
        </div>

        {/* 연결된 태스크 */}
        {decision.relatedTaskIds.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              연결된 태스크 ({decision.relatedTaskIds.length})
            </h4>
            <div className="space-y-2">
              {decision.relatedTaskIds.map((taskId) => (
                <button
                  key={taskId}
                  onClick={() => handleTaskClick(taskId)}
                  className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                >
                  <div className="text-sm text-gray-900">태스크 {taskId}</div>
                  <div className="text-xs text-gray-500">클릭하여 이동</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 연결된 문서 */}
        {decision.relatedDocIds.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              연결된 문서 ({decision.relatedDocIds.length})
            </h4>
            <div className="space-y-2">
              {decision.relatedDocIds.map((docId) => (
                <button
                  key={docId}
                  onClick={() => handleDocClick(docId)}
                  className="w-full text-left p-2 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                >
                  <div className="text-sm text-gray-900">문서 {docId}</div>
                  <div className="text-xs text-gray-500">클릭하여 이동</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}




