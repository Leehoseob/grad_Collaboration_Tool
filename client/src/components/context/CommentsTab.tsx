// 댓글 탭 컴포넌트
// 선택된 대상에 대한 댓글 표시 (더미 데이터)
// Task 선택 시 Context 섹션도 표시

import { useState } from 'react';
import { Comment } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import TaskContextSection from './TaskContextSection';
import EmptyState from '../common/EmptyState';

interface CommentsTabProps {
  workspaceId: string;
}

// 더미 댓글 데이터
const DUMMY_COMMENTS: Comment[] = [
  {
    id: '1',
    content: '이 문서 정말 잘 작성되었네요! 👍',
    authorId: 'user1',
    authorName: '김철수',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    content: '@이영희 님, 이 부분 확인 부탁드립니다.',
    authorId: 'user2',
    authorName: '박민수',
    createdAt: '2024-01-15T11:00:00Z',
    mentions: ['user3'],
  },
  {
    id: '3',
    content: '좋은 의견입니다. 다음 회의에서 논의하겠습니다.',
    authorId: 'user3',
    authorName: '이영희',
    createdAt: '2024-01-15T12:00:00Z',
  },
];

export default function CommentsTab({ workspaceId }: CommentsTabProps) {
  const {
    selectedTarget,
    setMeetingSummaryOpen,
    setSelectedMeetingId,
    setHighlightedTaskId,
    setSelectedTarget,
  } = useWorkspace();
  const [comments] = useState<Comment[]>(DUMMY_COMMENTS);
  const [newComment, setNewComment] = useState('');

  // 선택된 대상 정보 표시
  const getTargetInfo = () => {
    if (!selectedTarget) return null;
    
    switch (selectedTarget.type) {
      case 'document':
        return { type: '문서', name: selectedTarget.data.title };
      case 'task':
        return { type: '태스크', name: selectedTarget.data.title };
      case 'whiteboard-shape':
        return { type: '도형', name: selectedTarget.data.label || '도형' };
      default:
        return null;
    }
  };

  const targetInfo = getTargetInfo();

  // 댓글 작성 (더미)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    // 실제로는 API 호출
    console.log('댓글 작성:', newComment, '대상:', selectedTarget);
    setNewComment('');
  };

  // 선택된 Task인지 확인
  const selectedTask = selectedTarget?.type === 'task' ? selectedTarget.data : null;

  return (
    <div className="h-full flex flex-col">
      {/* 선택된 대상 정보 */}
      {targetInfo && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="text-xs text-gray-500 mb-1">선택된 {targetInfo.type}</div>
          <div className="text-sm font-medium text-gray-900">{targetInfo.name}</div>
        </div>
      )}

      {/* Task Context 섹션 (Task 선택 시만 표시) */}
      {selectedTask && (
        <>
          <TaskContextSection
            context={selectedTask.sourceMeeting}
            onViewMeetingSummary={() => {
              // 미팅 요약 패널 열기
              if (selectedTask.sourceMeeting) {
                setSelectedMeetingId(selectedTask.sourceMeeting.meetingId);
                setHighlightedTaskId(selectedTask.id);
                setMeetingSummaryOpen(true);
              }
            }}
            onJumpToConversation={() => {
              // 대화로 이동 (더미)
              console.log('Jump to conversation:', selectedTask.sourceMeeting?.meetingId);
            }}
          />
          
          {/* Decision 연결 정보 - DecisionBadge 사용 */}
          {selectedTask.decisionId ? (
            <div className="p-4 border-b border-gray-200 bg-yellow-50">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">기반 결정</h4>
              <p className="text-xs text-gray-600 mb-2">
                이 작업은 다음 결정에 기반합니다:
              </p>
              <button
                onClick={() => {
                  // Decision 상세 보기 - 더미 Decision 데이터 생성
                  const dummyDecision = {
                    id: selectedTask.decisionId!,
                    title: '기술 스택 확정',
                    content: '프론트엔드는 React + TypeScript, 백엔드는 NestJS + PostgreSQL로 결정',
                    sourceMeetingId: selectedTask.sourceMeeting?.meetingId || '',
                    sourceMeetingTitle: selectedTask.sourceMeeting?.meetingTitle || '',
                    createdAt: new Date().toISOString(),
                    relatedTaskIds: [selectedTask.id],
                    relatedDocIds: [],
                  };
                  setSelectedTarget({ type: 'decision', id: dummyDecision.id, data: dummyDecision });
                }}
                className="w-full px-3 py-2 text-xs font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                🟨 결정 보기
              </button>
            </div>
          ) : (
            <div className="p-4 border-b border-gray-200">
              <EmptyState
                type="task-no-context"
                onAction={() => {
                  // 회의와 연결하기 (더미)
                  console.log('Connect task to meeting');
                }}
              />
            </div>
          )}
        </>
      )}

      {/* 댓글 리스트 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-8">
            댓글이 없습니다
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="border-b border-gray-100 pb-4 last:border-0">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                  {comment.authorName[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-gray-900">{comment.authorName}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                  {comment.mentions && comment.mentions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {comment.mentions.map((mention) => (
                        <span
                          key={mention}
                          className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded"
                        >
                          @멘션됨
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 댓글 작성 폼 */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="댓글을 입력하세요... (@멘션 지원)"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!newComment.trim()}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              작성
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

