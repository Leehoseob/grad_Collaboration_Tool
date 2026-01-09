// Meeting Summary Panel 컴포넌트
// 우측 컨텍스트 패널 또는 하단 시트 형태
// 회의 요약, 생성된 Task/Decision 목록 표시

import { MeetingSummary, Task, Decision } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import EmptyState from '../common/EmptyState';
import DecisionBadge from '../common/DecisionBadge';

interface MeetingSummaryPanelProps {
  meetingId: string;
  onClose: () => void;
}

// 더미 Meeting Summary 데이터
const DUMMY_MEETING_SUMMARY: MeetingSummary = {
  id: 'meeting-1',
  title: '프로젝트 킥오프 미팅',
  startTime: '2024-01-01T10:00:00Z',
  endTime: '2024-01-01T11:30:00Z',
  participants: ['김철수', '이영희', '박민수'],
  keyPoints: [
    '프로젝트 목표 및 범위 확정',
    '기술 스택 결정: React + TypeScript + NestJS',
    '초기 UI 뼈대 구조 설계',
    '다음 주까지 문서 및 태스크 화면 구현',
  ],
  createdTasks: [
    {
      id: '1',
      title: 'UI 뼈대 구현',
      description: '레이아웃 컴포넌트 구조 설계',
      status: 'todo',
      priority: 'high',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      sourceMeeting: {
        meetingId: 'meeting-1',
        meetingTitle: '프로젝트 킥오프 미팅',
        speakerName: '김철수',
        timestamp: '2024-01-01T10:35:00Z',
      },
      decisionId: 'decision-1',
    },
    {
      id: '2',
      title: '문서 화면 구현',
      description: 'DocsView 컴포넌트 작성',
      status: 'doing',
      priority: 'medium',
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-02T00:00:00Z',
      sourceMeeting: {
        meetingId: 'meeting-1',
        meetingTitle: '프로젝트 킥오프 미팅',
        speakerName: '이영희',
        timestamp: '2024-01-01T10:42:00Z',
      },
      decisionId: 'decision-1',
    },
  ],
  createdDecisions: [
    {
      id: 'decision-1',
      title: '기술 스택 확정',
      content: '프론트엔드는 React + TypeScript, 백엔드는 NestJS + PostgreSQL로 결정',
      sourceMeetingId: 'meeting-1',
      sourceMeetingTitle: '프로젝트 킥오프 미팅',
      createdAt: '2024-01-01T10:20:00Z',
      relatedTaskIds: ['1', '2'],
      relatedDocIds: ['1'],
    },
  ],
};

export default function MeetingSummaryPanel({ meetingId, onClose }: MeetingSummaryPanelProps) {
  const { highlightedTaskId, setSelectedTarget } = useWorkspace();
  const meeting = DUMMY_MEETING_SUMMARY; // 실제로는 meetingId로 조회

  // 태스크 클릭 핸들러
  const handleTaskClick = (task: Task) => {
    setSelectedTarget({ type: 'task', id: task.id, data: task });
  };

  // Decision 클릭 핸들러
  const handleDecisionClick = (decision: Decision) => {
    setSelectedTarget({ type: 'decision', id: decision.id, data: decision });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">미팅 요약</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            title="닫기"
          >
            ✕
          </button>
        </div>
        <div className="text-sm text-gray-600">{meeting.title}</div>
        <div className="text-xs text-gray-500 mt-1">
          {new Date(meeting.startTime).toLocaleString()} ~{' '}
          {meeting.endTime ? new Date(meeting.endTime).toLocaleString() : '진행 중'}
        </div>
      </div>

      {/* 컨텐츠 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 참가자 */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">참가자</h4>
          <div className="flex flex-wrap gap-2">
            {meeting.participants.map((participant) => (
              <span
                key={participant}
                className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
              >
                {participant}
              </span>
            ))}
          </div>
        </div>

        {/* 핵심 논의 요약 */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">핵심 논의 요약</h4>
          <ul className="space-y-1">
            {meeting.keyPoints.map((point, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 결정된 사항 (Decisions) */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">
            결정된 사항 ({meeting.createdDecisions.length})
          </h4>
          <div className="space-y-2">
            {meeting.createdDecisions.length === 0 ? (
              <EmptyState
                type="meeting-no-decision"
                onAction={() => {
                  // 결정 추가하기 (더미)
                  console.log('Add decision to meeting');
                }}
              />
            ) : (
              meeting.createdDecisions.map((decision) => (
                <DecisionBadge
                  key={decision.id}
                  decision={decision}
                  variant="card"
                  showImpact
                  impactCount={{
                    tasks: decision.relatedTaskIds.length,
                    docs: decision.relatedDocIds.length,
                  }}
                  onClick={() => handleDecisionClick(decision)}
                />
              ))
            )}
          </div>
        </div>

        {/* 생성된 태스크 */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-2">
            생성된 태스크 ({meeting.createdTasks.length})
          </h4>
          <div className="space-y-2">
            {meeting.createdTasks.length === 0 ? (
              <p className="text-sm text-gray-500">생성된 태스크가 없습니다</p>
            ) : (
              meeting.createdTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    highlightedTaskId === task.id
                      ? 'bg-yellow-50 border-yellow-400 border-2'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-sm text-gray-900 mb-1">{task.title}</div>
                      {task.description && (
                        <div className="text-xs text-gray-600 mb-2">{task.description}</div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            task.status === 'todo'
                              ? 'bg-gray-100'
                              : task.status === 'doing'
                              ? 'bg-blue-100'
                              : 'bg-green-100'
                          }`}
                        >
                          {task.status === 'todo' ? '할 일' : task.status === 'doing' ? '진행 중' : '완료'}
                        </span>
                        {task.priority && (
                          <span
                            className={`px-2 py-0.5 rounded ${
                              task.priority === 'high'
                                ? 'bg-red-100 text-red-700'
                                : task.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {task.priority === 'high' ? '높음' : task.priority === 'medium' ? '보통' : '낮음'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

