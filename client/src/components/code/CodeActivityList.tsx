// 좌측: Code Activity List 컴포넌트
// GitHub 스타일의 Commit / Pull Request 리스트

import { Commit, PullRequest } from '../../types/workspace';

interface CodeActivityListProps {
  workspaceId: string;
  onSelectActivity: (activity: Commit | PullRequest | null) => void;
  selectedActivityId: string | null;
}

// 더미 데이터
const DUMMY_COMMITS: Commit[] = [
  {
    id: 'commit-1',
    hash: 'a1b2c3d',
    message: '로그인 구조 개선',
    author: '김철수',
    createdAt: '2024-01-15T10:30:00Z',
    relatedTaskId: 'task-1',
    relatedTaskTitle: '로그인 리팩토링',
    sourceMeetingId: 'meeting-1',
    sourceMeetingTitle: 'API 구조 논의',
  },
  {
    id: 'commit-2',
    hash: 'e4f5g6h',
    message: '인증 미들웨어 추가',
    author: '이영희',
    createdAt: '2024-01-14T15:20:00Z',
    relatedTaskId: 'task-2',
    relatedTaskTitle: '인증 시스템 구현',
    decisionId: 'decision-1',
    decisionTitle: 'JWT 인증 방식 확정',
  },
];

const DUMMY_PULL_REQUESTS: PullRequest[] = [
  {
    id: 'pr-1',
    number: 42,
    title: '로그인 구조 개선',
    description: 'JWT 기반 인증으로 전환',
    author: '김철수',
    status: 'review',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    relatedTaskId: 'task-1',
    relatedTaskTitle: '로그인 리팩토링',
    sourceMeetingId: 'meeting-1',
    sourceMeetingTitle: 'API 구조 논의',
    filesChanged: 5,
    additions: 120,
    deletions: 45,
  },
  {
    id: 'pr-2',
    number: 41,
    title: 'UI 컴포넌트 리팩토링',
    author: '박민수',
    status: 'merged',
    createdAt: '2024-01-13T09:00:00Z',
    updatedAt: '2024-01-14T16:00:00Z',
    relatedTaskId: 'task-3',
    relatedTaskTitle: '컴포넌트 구조 개선',
    filesChanged: 12,
    additions: 350,
    deletions: 180,
  },
];

export default function CodeActivityList({
  workspaceId,
  onSelectActivity,
  selectedActivityId,
}: CodeActivityListProps) {
  // Pull Request와 Commit을 시간순으로 정렬
  const allActivities: Array<Commit | PullRequest> = [
    ...DUMMY_PULL_REQUESTS,
    ...DUMMY_COMMITS,
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusIcon = (activity: Commit | PullRequest) => {
    if ('status' in activity) {
      // Pull Request
      switch (activity.status) {
        case 'open':
          return <span className="text-green-600">●</span>;
        case 'review':
          return <span className="text-yellow-600">●</span>;
        case 'merged':
          return <span className="text-purple-600">✓</span>;
        case 'closed':
          return <span className="text-red-600">✕</span>;
      }
    }
    // Commit
    return <span className="text-gray-400">○</span>;
  };

  const getStatusLabel = (activity: Commit | PullRequest) => {
    if ('status' in activity) {
      switch (activity.status) {
        case 'open':
          return 'Open';
        case 'review':
          return 'In Review';
        case 'merged':
          return 'Merged';
        case 'closed':
          return 'Closed';
      }
    }
    return 'Commit';
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-sm font-semibold text-gray-900">Code Activity</h2>
        <div className="text-xs text-gray-500 mt-1">
          {allActivities.length} activities
        </div>
      </div>

      {/* 리스트 */}
      <div className="flex-1 overflow-y-auto">
        {allActivities.map((activity) => {
          const isSelected = activity.id === selectedActivityId;
          const isPR = 'number' in activity;

          return (
            <div
              key={activity.id}
              onClick={() => onSelectActivity(activity)}
              className={`p-4 border-b border-gray-200 bg-white cursor-pointer transition-colors ${
                isSelected ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'
              }`}
            >
              {/* 상태 아이콘 및 제목 */}
              <div className="flex items-start gap-2 mb-2">
                <div className="mt-0.5">{getStatusIcon(activity)}</div>
                <div className="flex-1">
                  {isPR ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        PR #{activity.number}
                      </span>
                      <span className="text-xs text-gray-500">
                        {getStatusLabel(activity)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-600">
                        {activity.hash}
                      </span>
                    </div>
                  )}
                  <div className="text-sm text-gray-900 mt-1">{activity.title || activity.message}</div>
                </div>
              </div>

              {/* 작성자 및 시간 */}
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <span>{activity.author}</span>
                <span>•</span>
                <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                {isPR && 'filesChanged' in activity && (
                  <>
                    <span>•</span>
                    <span className="text-green-600">+{activity.additions}</span>
                    <span className="text-red-600">-{activity.deletions}</span>
                  </>
                )}
              </div>

              {/* 맥락 요약 (GitHub에는 없는 부분) */}
              {(activity.relatedTaskTitle || activity.sourceMeetingTitle || activity.decisionTitle) && (
                <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                  {activity.relatedTaskTitle && (
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <span>↳</span>
                      <span className="font-medium">Task:</span>
                      <span>{activity.relatedTaskTitle}</span>
                    </div>
                  )}
                  {activity.sourceMeetingTitle && (
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <span>↳</span>
                      <span className="font-medium">Meeting:</span>
                      <span>{activity.sourceMeetingTitle}</span>
                    </div>
                  )}
                  {activity.decisionTitle && (
                    <div className="text-xs text-yellow-700 flex items-center gap-1">
                      <span>↳</span>
                      <span className="font-medium">Decision:</span>
                      <span>{activity.decisionTitle}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}




