// Task 상세 패널의 Context 섹션
// 소스 미팅 정보, 발언자, 타임스탬프, 액션 버튼 표시

import { MeetingContext } from '../../types/workspace';

interface TaskContextSectionProps {
  context: MeetingContext | undefined;
  onViewMeetingSummary?: () => void;
  onJumpToConversation?: () => void;
}

export default function TaskContextSection({
  context,
  onViewMeetingSummary,
  onJumpToConversation,
}: TaskContextSectionProps) {
  if (!context) {
    return (
      <div className="p-4 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">컨텍스트</h4>
        <p className="text-xs text-gray-500">컨텍스트 정보가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="p-4 border-b border-gray-200 bg-gray-50">
      <h4 className="text-sm font-semibold text-gray-900 mb-3">컨텍스트</h4>
      
      <div className="space-y-2 text-sm">
        {/* 소스 미팅 */}
        <div>
          <span className="text-gray-600">출처 미팅:</span>
          <span className="ml-2 font-medium text-gray-900">{context.meetingTitle}</span>
        </div>

        {/* 발언자 */}
        <div>
          <span className="text-gray-600">발언자:</span>
          <span className="ml-2 font-medium text-gray-900">{context.speakerName}</span>
        </div>

        {/* 타임스탬프 */}
        <div>
          <span className="text-gray-600">시각:</span>
          <span className="ml-2 text-gray-700">
            {new Date(context.timestamp).toLocaleString()}
          </span>
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="flex gap-2 mt-4">
        {onViewMeetingSummary && (
          <button
            onClick={onViewMeetingSummary}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
          >
            출처 미팅 보기
          </button>
        )}
        {onJumpToConversation && (
          <button
            onClick={onJumpToConversation}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            대화로 이동
          </button>
        )}
      </div>
    </div>
  );
}

