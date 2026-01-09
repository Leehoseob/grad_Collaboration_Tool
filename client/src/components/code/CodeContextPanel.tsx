// 우측: Discussion / Context Panel 컴포넌트
// 코드 변경과 연결된 모든 협업 맥락 표시

import { Commit, PullRequest, CodeReviewComment } from '../../types/workspace';
import DecisionBadge from '../common/DecisionBadge';

interface CodeContextPanelProps {
  activity: Commit | PullRequest | null;
  selectedLineNumber: number | null;
}

// 더미 리뷰 코멘트
const DUMMY_REVIEW_COMMENTS: CodeReviewComment[] = [
  {
    id: 'comment-1',
    lineNumber: 7,
    content: 'JWT 서비스를 주입하는 방식이 좋습니다. 이렇게 하면 테스트하기 쉬워요.',
    author: '이영희',
    createdAt: '2024-01-15T11:00:00Z',
  },
  {
    id: 'comment-2',
    lineNumber: 11,
    content: '이 부분은 회의에서 논의한 JWT 인증 방식 결정에 따라 구현되었습니다.',
    author: '김철수',
    createdAt: '2024-01-15T10:45:00Z',
    relatedDecisionId: 'decision-1',
  },
];

export default function CodeContextPanel({
  activity,
  selectedLineNumber,
}: CodeContextPanelProps) {
  if (!activity) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500 text-sm">
          코드 활동을 선택하면<br />협업 맥락이 표시됩니다
        </div>
      </div>
    );
  }

  const isPR = 'number' in activity;
  const lineComments = selectedLineNumber
    ? DUMMY_REVIEW_COMMENTS.filter((c) => c.lineNumber === selectedLineNumber)
    : [];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-900">협업 맥락</h3>
        <div className="text-xs text-gray-500 mt-1">
          {isPR ? `PR #${activity.number}` : `Commit ${activity.hash}`}
        </div>
      </div>

      {/* 컨텐츠 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 연결된 Decision */}
        {activity.decisionId && activity.decisionTitle && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">연결된 결정</h4>
            <DecisionBadge
              decision={{ id: activity.decisionId, title: activity.decisionTitle }}
              variant="card"
            />
          </div>
        )}

        {/* 연결된 Task */}
        {activity.relatedTaskId && activity.relatedTaskTitle && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">연결된 Task</h4>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="font-medium text-sm text-gray-900">{activity.relatedTaskTitle}</div>
              <div className="text-xs text-gray-600 mt-1">Task #{activity.relatedTaskId}</div>
            </div>
          </div>
        )}

        {/* 출처 회의 */}
        {activity.sourceMeetingId && activity.sourceMeetingTitle && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">출처 회의</h4>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="font-medium text-sm text-gray-900">{activity.sourceMeetingTitle}</div>
              <div className="text-xs text-gray-600 mt-1">
                회의에서 논의된 내용을 기반으로 구현됨
              </div>
            </div>
          </div>
        )}

        {/* 선택된 라인의 리뷰 코멘트 */}
        {selectedLineNumber && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">
              라인 {selectedLineNumber} 리뷰
            </h4>
            {lineComments.length > 0 ? (
              <div className="space-y-3">
                {lineComments.map((comment) => (
                  <div key={comment.id} className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                        {comment.author[0]}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-medium text-gray-900">{comment.author}</div>
                        <div className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-700">{comment.content}</div>
                    {comment.relatedDecisionId && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <DecisionBadge
                          decision={{ id: comment.relatedDecisionId, title: 'JWT 인증 방식 확정' }}
                          variant="badge"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-400 text-sm border border-gray-200 rounded-lg">
                이 라인에는 리뷰 코멘트가 없습니다
              </div>
            )}
          </div>
        )}

        {/* 코드 액션 버튼 (선택된 라인이 있을 때) */}
        {selectedLineNumber && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">액션</h4>
            <div className="space-y-2">
              <button className="w-full px-3 py-2 text-sm text-left bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                📋 이 코드로 Task 생성
              </button>
              <button className="w-full px-3 py-2 text-sm text-left bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                💬 이 코드에 대한 논의 시작
              </button>
              <button className="w-full px-3 py-2 text-sm text-left bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                🟨 결정 요청
              </button>
            </div>
          </div>
        )}

        {/* 전체 리뷰 코멘트 (선택된 라인이 없을 때) */}
        {!selectedLineNumber && DUMMY_REVIEW_COMMENTS.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">리뷰 코멘트</h4>
            <div className="space-y-3">
              {DUMMY_REVIEW_COMMENTS.map((comment) => (
                <div key={comment.id} className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                      {comment.author[0]}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-medium text-gray-900">{comment.author}</div>
                      <div className="text-xs text-gray-500">
                        라인 {comment.lineNumber} • {new Date(comment.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-700">{comment.content}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}




