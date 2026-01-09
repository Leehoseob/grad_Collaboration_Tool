// 개인 대시보드 컴포넌트
// "내가 지금 무엇을 해야 하는지"에 집중

import { Task, Decision, MeetingSummary } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface MyDashboardProps {
  workspaceId: string;
}

// 더미 데이터
const DUMMY_MY_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'UI 뼈대 구현',
    description: '레이아웃 컴포넌트 구조 설계',
    status: 'doing',
    priority: 'high',
    assigneeId: 'user-1',
    assigneeName: '김철수',
    dueDate: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'task-2',
    title: '문서 화면 구현',
    description: 'DocsView 컴포넌트 작성',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'user-1',
    assigneeName: '김철수',
    dueDate: '2024-01-20',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
];

const DUMMY_REVIEW_TASKS: Task[] = [
  {
    id: 'task-3',
    title: '백엔드 API 설계',
    description: 'REST API 엔드포인트 설계',
    status: 'doing',
    priority: 'high',
    assigneeId: 'user-2',
    assigneeName: '이영희',
    reviewerId: 'user-1',
    reviewerName: '김철수',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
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
];

const DUMMY_UPCOMING_MEETINGS: MeetingSummary[] = [
  {
    id: 'meeting-2',
    title: '주간 스프린트 리뷰',
    startTime: '2024-01-15T14:00:00Z',
    participants: ['김철수', '이영희', '박민수'],
    keyPoints: [],
    createdTasks: [],
    createdDecisions: [],
  },
];

export default function MyDashboard({ workspaceId }: MyDashboardProps) {
  const { currentUser, setSelectedTarget } = useWorkspace();
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  // 오늘 할 일
  const todayTasks = DUMMY_MY_TASKS.filter(
    (task) => task.dueDate === todayStr || task.status === 'doing'
  );

  // 오늘 회의
  const todayMeetings = DUMMY_UPCOMING_MEETINGS.filter((meeting) => {
    const meetingDate = new Date(meeting.startTime).toISOString().split('T')[0];
    return meetingDate === todayStr;
  });

  // 확인 필요한 결정
  const pendingDecisions = DUMMY_PENDING_DECISIONS.filter((d) => d.status === 'pending');

  // 막힌 작업
  const blockedTasks = DUMMY_MY_TASKS.filter((task) => task.isBlocked);

  // 미결정 Decision
  const undecidedDecisions = DUMMY_PENDING_DECISIONS.filter((d) => d.status === 'pending');

  // 진행 중 작업
  const inProgressTasks = DUMMY_MY_TASKS.filter((task) => task.status === 'doing');

  const handleTaskClick = (task: Task) => {
    setSelectedTarget({ type: 'task', id: task.id, data: task });
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">내 대시보드</h1>
          <div className="text-sm text-gray-500">
            {currentUser?.name}님, 오늘도 화이팅! 💪
          </div>
        </div>

        {/* 오늘의 포커스 */}
        {todayTasks.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="text-xs text-blue-600 font-medium mb-1">오늘의 포커스</div>
                <div className="text-lg font-bold text-gray-900 mb-2">
                  {todayTasks[0].title}
                </div>
                {todayTasks[0].description && (
                  <div className="text-sm text-gray-600 mb-3">{todayTasks[0].description}</div>
                )}
                <button
                  onClick={() => handleTaskClick(todayTasks[0])}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                >
                  작업 시작하기 →
                </button>
              </div>
              <div className="text-4xl">🎯</div>
            </div>
          </div>
        )}

        {/* My Today 요약 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-500 mb-1">오늘 할 일</div>
            <div className="text-2xl font-bold text-gray-900">{todayTasks.length}</div>
            <div className="text-xs text-gray-400 mt-1">할당된 작업</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-500 mb-1">오늘 회의</div>
            <div className="text-2xl font-bold text-blue-600">{todayMeetings.length}</div>
            <div className="text-xs text-gray-400 mt-1">예정된 회의</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-500 mb-1">확인 필요한 결정</div>
            <div className="text-2xl font-bold text-yellow-600">{pendingDecisions.length}</div>
            <div className="text-xs text-gray-400 mt-1">대기 중인 결정</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* 좌측 컬럼 */}
          <div className="space-y-6">
            {/* Assigned to Me */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">나에게 할당된 작업</h2>
              {DUMMY_MY_TASKS.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">
                  할당된 작업이 없습니다
                </div>
              ) : (
                <div className="space-y-2">
                  {DUMMY_MY_TASKS.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-sm text-gray-900 mb-1">{task.title}</div>
                          {task.description && (
                            <div className="text-xs text-gray-600 mb-2">{task.description}</div>
                          )}
                          <div className="flex items-center gap-2 text-xs">
                            <span
                              className={`px-2 py-0.5 rounded ${
                                task.status === 'todo'
                                  ? 'bg-gray-100 text-gray-700'
                                  : task.status === 'doing'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-green-100 text-green-700'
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
                            {task.dueDate && (
                              <span className="text-gray-500">
                                마감: {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Waiting on Me */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">내가 확인해야 할 항목</h2>
              
              {/* 리뷰 대기 Task */}
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">리뷰 대기 작업</h3>
                {DUMMY_REVIEW_TASKS.length === 0 ? (
                  <div className="text-xs text-gray-400 py-2">리뷰 대기 작업이 없습니다</div>
                ) : (
                  <div className="space-y-2">
                    {DUMMY_REVIEW_TASKS.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleTaskClick(task)}
                        className="p-2 border border-blue-200 bg-blue-50 rounded hover:bg-blue-100 cursor-pointer transition-colors"
                      >
                        <div className="font-medium text-sm text-gray-900">{task.title}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {task.assigneeName}님이 리뷰 요청
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 결정 요청 */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">내 결정 요청</h3>
                {DUMMY_PENDING_DECISIONS.length === 0 ? (
                  <div className="text-xs text-gray-400 py-2">결정 요청이 없습니다</div>
                ) : (
                  <div className="space-y-2">
                    {DUMMY_PENDING_DECISIONS.map((decision) => (
                      <div
                        key={decision.id}
                        onClick={() => setSelectedTarget({ type: 'decision', id: decision.id, data: decision })}
                        className="p-2 border border-yellow-200 bg-yellow-50 rounded hover:bg-yellow-100 cursor-pointer transition-colors"
                      >
                        <div className="font-medium text-sm text-gray-900">{decision.title}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {decision.requestedByName}님이 결정 요청
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 우측 컬럼 */}
          <div className="space-y-6">
            {/* My Meetings */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">내 회의</h2>
              {DUMMY_UPCOMING_MEETINGS.length === 0 ? (
                <div className="text-center text-gray-400 text-sm py-8">예정된 회의가 없습니다</div>
              ) : (
                <div className="space-y-2">
                  {DUMMY_UPCOMING_MEETINGS.map((meeting) => (
                    <div key={meeting.id} className="p-3 border border-gray-200 rounded-lg">
                      <div className="font-medium text-sm text-gray-900 mb-1">{meeting.title}</div>
                      <div className="text-xs text-gray-600">
                        {new Date(meeting.startTime).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        참가자: {meeting.participants.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* My Status */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">내 상태 요약</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded">
                  <span className="text-sm text-gray-900">막힌 작업</span>
                  <span className="text-sm font-bold text-red-600">{blockedTasks.length}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <span className="text-sm text-gray-900">미결정</span>
                  <span className="text-sm font-bold text-yellow-600">{undecidedDecisions.length}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-blue-50 border border-blue-200 rounded">
                  <span className="text-sm text-gray-900">진행 중</span>
                  <span className="text-sm font-bold text-blue-600">{inProgressTasks.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

