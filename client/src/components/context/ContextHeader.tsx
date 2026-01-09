// Context Panel 최상단 헤더 컴포넌트
// 현재 맥락 표시 및 타임라인

import { Task, Decision, Document } from '../../types/workspace';

interface ContextHeaderProps {
  selectedTarget: { type: 'task' | 'document' | 'decision'; data: Task | Document | Decision } | null;
}

// 더미 타임라인 데이터 생성
const generateTimeline = (target: Task | Document | Decision) => {
  const timeline: Array<{ type: 'meeting' | 'decision' | 'task' | 'document'; label: string; time: string }> = [];

  // Task나 Document인 경우
  if ('sourceMeeting' in target && target.sourceMeeting) {
    timeline.push({
      type: 'meeting',
      label: `회의 시작: ${target.sourceMeeting.meetingTitle}`,
      time: target.sourceMeeting.timestamp,
    });
  }

  // Decision 생성 (Task/Document가 Decision 기반인 경우)
  if ('decisionId' in target && target.decisionId) {
    timeline.push({
      type: 'decision',
      label: `결정 생성: 결정 ${target.decisionId}`,
      time: target.createdAt,
    });
  }

  // Task 생성
  if ('status' in target) {
    timeline.push({
      type: 'task',
      label: `태스크 생성: ${(target as Task).title}`,
      time: (target as Task).createdAt,
    });
  }
  // Document 생성
  else if ('content' in target && !('relatedTaskIds' in target)) {
    timeline.push({
      type: 'document',
      label: `문서 생성: ${(target as Document).title}`,
      time: (target as Document).createdAt,
    });
  }
  // Decision 생성
  else if ('relatedTaskIds' in target) {
    const decision = target as Decision;
    timeline.push({
      type: 'meeting',
      label: `회의 시작: ${decision.sourceMeetingTitle}`,
      time: decision.createdAt, // 더미 - 실제로는 meeting.startTime
    });
    timeline.push({
      type: 'decision',
      label: `결정 생성: ${decision.title}`,
      time: decision.createdAt,
    });
  }

  // 시간순 정렬
  return timeline.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
};

export default function ContextHeader({ selectedTarget }: ContextHeaderProps) {
  if (!selectedTarget) return null;

  const timeline = generateTimeline(selectedTarget.data);

  // 현재 맥락 문자열 생성
  const getContextString = () => {
    if (selectedTarget.type === 'task') {
      const task = selectedTarget.data as Task;
      if (task.sourceMeeting && task.decisionId) {
        return `${task.sourceMeeting.meetingTitle} → 결정 ${task.decisionId} → ${task.title}`;
      } else if (task.sourceMeeting) {
        return `${task.sourceMeeting.meetingTitle} → ${task.title}`;
      } else if (task.decisionId) {
        return `결정 ${task.decisionId} → ${task.title}`;
      }
      return task.title;
    } else if (selectedTarget.type === 'document') {
      const doc = selectedTarget.data as Document;
      if (doc.sourceMeeting) {
        return `${doc.sourceMeeting.meetingTitle} → ${doc.title}`;
      }
      return doc.title;
    } else {
      const decision = selectedTarget.data as Decision;
      return `${decision.sourceMeetingTitle} → ${decision.title}`;
    }
  };

  return (
    <div className="border-b border-gray-200 bg-gray-50">
      {/* 현재 맥락 */}
      <div className="p-4">
        <div className="flex items-start gap-2">
          <span className="text-lg">📍</span>
          <div className="flex-1">
            <div className="text-xs text-gray-500 mb-1">현재 맥락</div>
            <div className="text-sm font-medium text-gray-900">{getContextString()}</div>
          </div>
        </div>
      </div>

      {/* 타임라인 */}
      {timeline.length > 0 && (
        <div className="px-4 pb-4">
          <div className="text-xs text-gray-500 mb-2">시간 흐름</div>
          <div className="space-y-2">
            {timeline.map((item, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="flex flex-col items-center mt-0.5">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      item.type === 'meeting'
                        ? 'bg-blue-500'
                        : item.type === 'decision'
                        ? 'bg-yellow-500'
                        : item.type === 'task'
                        ? 'bg-green-500'
                        : 'bg-gray-500'
                    }`}
                  />
                  {index < timeline.length - 1 && (
                    <div className="w-0.5 h-4 bg-gray-300 mt-0.5" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">{item.label}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(item.time).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

