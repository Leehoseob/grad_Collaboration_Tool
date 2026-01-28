// 좌측: Code Activity List 컴포넌트
// GitHub 스타일의 Commit / Pull Request 리스트

import { useState, useEffect } from 'react';
import { Commit, PullRequest } from '../../types/workspace';
import api from '../../services/api';

interface CodeActivityListProps {
  workspaceId: string;
  repositoryId: string | null;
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
  repositoryId,
  onSelectActivity,
  selectedActivityId,
}: CodeActivityListProps) {
  const [commits, setCommits] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (repositoryId) {
      loadCommits();
    } else {
      setCommits([]);
    }
  }, [workspaceId, repositoryId]);

  const loadCommits = async () => {
    if (!repositoryId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(
        `/git/workspaces/${workspaceId}/repositories/${repositoryId}/commits`,
      );
      
      // API 응답을 Commit 형식으로 변환
      const formattedCommits = response.data.map((commit: any) => ({
        id: commit.hash,
        hash: commit.shortHash,
        message: commit.message,
        author: commit.author,
        createdAt: commit.date,
      }));
      
      setCommits(formattedCommits);
    } catch (err: any) {
      console.error('커밋 목록 로드 실패:', err);
      setError(err.response?.data?.message || '커밋 목록을 불러오는데 실패했습니다.');
      setCommits([]);
    } finally {
      setLoading(false);
    }
  };

  // 저장소가 선택되지 않았으면 안내 메시지 표시
  if (!repositoryId) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center px-4">
          <p className="text-gray-500 text-sm">저장소를 선택하면</p>
          <p className="text-gray-500 text-sm">커밋 목록이 표시됩니다.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-xs text-gray-500">커밋 로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <p className="text-xs text-red-600 mb-2">{error}</p>
          <button
            onClick={loadCommits}
            className="text-xs text-blue-600 hover:text-blue-800 underline"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  if (commits.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500">커밋이 없습니다.</p>
          <p className="text-xs text-gray-400 mt-1">
            저장소가 비어있거나 아직 커밋이 없습니다.
          </p>
        </div>
      </div>
    );
  }
  // 실제 커밋 데이터 사용 (더미 데이터는 fallback)
  const allActivities: Array<Commit | PullRequest> = commits.length > 0
    ? commits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [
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




