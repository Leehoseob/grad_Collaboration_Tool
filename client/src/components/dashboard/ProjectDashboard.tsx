// 팀 대시보드 컴포넌트
// 프로젝트 흐름과 상태 관리에 집중

import { Task, Decision, MeetingSummary } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface ProjectDashboardProps {
  workspaceId: string;
}

// 더미 데이터
const DUMMY_ALL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'UI 뼈대 구현',
    description: '레이아웃 컴포넌트 구조 설계',
    status: 'doing',
    priority: 'high',
    assigneeId: 'user-1',
    assigneeName: '김철수',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'task-2',
    title: '문서 화면 구현',
    description: 'DocsView 컴포넌트 작성',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'user-2',
    assigneeName: '이영희',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'task-3',
    title: '백엔드 API 설계',
    description: 'REST API 엔드포인트 설계',
    status: 'doing',
    priority: 'high',
    assigneeId: 'user-3',
    assigneeName: '박민수',
    isBlocked: true,
    blockerReason: '기술 스택 결정 대기 중',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'task-4',
    title: '데이터베이스 스키마 설계',
    description: 'Prisma 스키마 작성',
    status: 'done',
    priority: 'medium',
    assigneeId: 'user-1',
    assigneeName: '김철수',
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
];

const DUMMY_PENDING_DECISIONS: Decision[] = [
  {
    id: 'decision-1',
    title: '기술 스택 확정',
    content: '프론트엔드는 React + TypeScript, 백엔드는 NestJS + PostgreSQL로 결정',
    sourceMeetingId: 'meeting-1',
    sourceMeetingTitle: '프로젝트 킥오프 미팅',
    createdAt: '2024-01-01T10:20:00Z',
    status: 'pending',
    requestedBy: 'user-2',
    requestedByName: '이영희',
    relatedTaskIds: ['1', '2'],
    relatedDocIds: ['1'],
  },
  {
    id: 'decision-2',
    title: '배포 전략 결정',
    content: 'AWS vs GCP 중 선택 필요',
    sourceMeetingId: 'meeting-2',
    sourceMeetingTitle: '인프라 회의',
    createdAt: '2024-01-05T14:00:00Z',
    status: 'pending',
    requestedBy: 'user-3',
    requestedByName: '박민수',
    relatedTaskIds: ['3'],
    relatedDocIds: [],
  },
];

const DUMMY_RECENT_MEETINGS: MeetingSummary[] = [
  {
    id: 'meeting-1',
    title: '프로젝트 킥오프 미팅',
    startTime: '2024-01-01T10:00:00Z',
    endTime: '2024-01-01T11:30:00Z',
    participants: ['김철수', '이영희', '박민수'],
    keyPoints: [
      '프로젝트 목표 및 범위 확정',
      '기술 스택 결정: React + TypeScript + NestJS',
      '초기 UI 뼈대 구조 설계',
    ],
    createdTasks: DUMMY_ALL_TASKS.slice(0, 2),
    createdDecisions: DUMMY_PENDING_DECISIONS.slice(0, 1),
  },
];

export default function ProjectDashboard({ workspaceId }: ProjectDashboardProps) {
  const { currentUser, setSelectedTarget, setMeetingSummaryOpen, setSelectedMeetingId } = useWorkspace();

  // Task 통계
  const taskStats = {
    total: DUMMY_ALL_TASKS.length,
    todo: DUMMY_ALL_TASKS.filter((t) => t.status === 'todo').length,
    doing: DUMMY_ALL_TASKS.filter((t) => t.status === 'doing').length,
    done: DUMMY_ALL_TASKS.filter((t) => t.status === 'done').length,
  };

  // 막힌 작업
  const blockedTasks = DUMMY_ALL_TASKS.filter((task) => task.isBlocked);

  // 미결정 Decision
  const pendingDecisions = DUMMY_PENDING_DECISIONS.filter((d) => d.status === 'pending');

  const handleTaskClick = (task: Task) => {
    setSelectedTarget({ type: 'task', id: task.id, data: task });
  };

  const handleDecisionClick = (decision: Decision) => {
    setSelectedTarget({ type: 'decision', id: decision.id, data: decision });
  };

  const handleMeetingClick = (meetingId: string) => {
    setSelectedMeetingId(meetingId);
    setMeetingSummaryOpen(true);
  };

  // Decision 확정 버튼 (lead 이상만 표시)
  const canApproveDecision = currentUser?.role === 'lead' || currentUser?.role === 'manager';

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">프로젝트 대시보드</h1>
          <div className="text-sm text-gray-500">
            {currentUser?.name}님 ({currentUser?.role})
          </div>
        </div>

        {/* 전체 Task 흐름 요약 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">전체 작업 흐름</h2>
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{taskStats.total}</div>
              <div className="text-sm text-gray-500">전체</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{taskStats.todo}</div>
              <div className="text-sm text-gray-500">할 일</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{taskStats.doing}</div>
              <div className="text-sm text-gray-500">진행 중</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{taskStats.done}</div>
              <div className="text-sm text-gray-500">완료</div>
            </div>
          </div>
          {/* 진행률 바 */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${(taskStats.done / taskStats.total) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* 좌측 컬럼 */}
          <div className="space-y-6">
            {/* 막힌 작업 (Blockers) */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">막힌 작업</h2>
              {blockedTasks.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">막힌 작업이 없습니다</div>
              ) : (
                <div className="space-y-2">
                  {blockedTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className="p-3 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 cursor-pointer transition-colors"
                    >
                      <div className="font-medium text-sm text-gray-900 mb-1">{task.title}</div>
                      <div className="text-xs text-gray-600 mb-1">{task.description}</div>
                      {task.blockerReason && (
                        <div className="text-xs text-red-600 font-medium">
                          막힌 이유: {task.blockerReason}
                        </div>
                      )}
                      <div className="text-xs text-gray-500 mt-1">
                        담당자: {task.assigneeName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 미결정 Decision 목록 */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">미결정 결정</h2>
              {pendingDecisions.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">미결정 결정이 없습니다</div>
              ) : (
                <div className="space-y-2">
                  {pendingDecisions.map((decision) => (
                    <div
                      key={decision.id}
                      className="p-3 border border-yellow-200 bg-yellow-50 rounded-lg"
                    >
                      <div className="font-medium text-sm text-gray-900 mb-1">{decision.title}</div>
                      <div className="text-xs text-gray-600 mb-2">{decision.content}</div>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          요청자: {decision.requestedByName}
                        </div>
                        {canApproveDecision && (
                          <button
                            onClick={() => handleDecisionClick(decision)}
                            className="px-2 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
                          >
                            결정하기
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 우측 컬럼 */}
          <div className="space-y-6">
            {/* 최근 회의 요약 */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">최근 회의 요약</h2>
              {DUMMY_RECENT_MEETINGS.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">최근 회의가 없습니다</div>
              ) : (
                <div className="space-y-3">
                  {DUMMY_RECENT_MEETINGS.map((meeting) => (
                    <div
                      key={meeting.id}
                      onClick={() => handleMeetingClick(meeting.id)}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="font-medium text-sm text-gray-900 mb-1">{meeting.title}</div>
                      <div className="text-xs text-gray-600 mb-2">
                        {new Date(meeting.startTime).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500 mb-2">
                        생성된 태스크: {meeting.createdTasks.length}개, 결정: {meeting.createdDecisions.length}개
                      </div>
                      {meeting.keyPoints.length > 0 && (
                        <div className="text-xs text-gray-600">
                          <div className="font-medium mb-1">핵심 논의:</div>
                          <ul className="list-disc list-inside space-y-0.5">
                            {meeting.keyPoints.slice(0, 2).map((point, idx) => (
                              <li key={idx}>{point}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




