// Task 카드 컴포넌트 (재사용 가능)
// 아이콘 요약 라인, 배지, hover 정보 포함

import { useState } from 'react';
import { Task } from '../../types/workspace';

interface TaskCardProps {
  task: Task;
  isSelected: boolean;
  onClick: () => void;
  onStatusChange?: (newStatus: 'todo' | 'doing' | 'done', e: React.MouseEvent) => void;
  currentStatus: 'todo' | 'doing' | 'done';
}

// 더미 데이터 (실제로는 props나 context에서 가져옴)
const getTaskContextSummary = (task: Task) => {
  const meetingCount = task.sourceMeeting ? 1 : 0;
  const decisionCount = task.decisionId ? 1 : 0;
  const commentCount = 3; // 더미 - 실제로는 task.commentCount 등으로 가져옴
  return { meetingCount, decisionCount, commentCount };
};

export default function TaskCard({
  task,
  isSelected,
  onClick,
  onStatusChange,
  currentStatus,
}: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const contextSummary = getTaskContextSummary(task);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`bg-white rounded-lg p-4 shadow-sm border transition-all cursor-pointer relative ${
        isSelected
          ? 'border-blue-500 border-2 shadow-md'
          : 'border-gray-200 hover:shadow-md hover:border-gray-300'
      }`}
    >
      {/* 제목 */}
      <div className="font-medium text-sm text-gray-900 mb-1">{task.title}</div>
      
      {/* 설명 */}
      {task.description && (
        <div className="text-xs text-gray-600 mb-2">{task.description}</div>
      )}

      {/* 아이콘 요약 라인 */}
      {(contextSummary.meetingCount > 0 || contextSummary.decisionCount > 0 || contextSummary.commentCount > 0) && (
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 pb-2 border-b border-gray-100">
          {contextSummary.meetingCount > 0 && (
            <span className="flex items-center gap-1">
              📅 회의 {contextSummary.meetingCount}
            </span>
          )}
          {contextSummary.decisionCount > 0 && (
            <span className="flex items-center gap-1">
              🟨 결정 {contextSummary.decisionCount}
            </span>
          )}
          {contextSummary.commentCount > 0 && (
            <span className="flex items-center gap-1">
              💬 대화 {contextSummary.commentCount}
            </span>
          )}
        </div>
      )}

      {/* 배지 (회의 중 생성됨 / 결정 기반) */}
      <div className="flex flex-wrap gap-1 mb-2">
        {task.sourceMeeting && (
          <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-md font-medium">
            회의 중 생성됨
          </span>
        )}
        {task.decisionId && (
          <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-md font-medium flex items-center gap-1">
            🟨 결정 기반
          </span>
        )}
      </div>

      {/* Hover 시 상세 맥락 정보 */}
      {isHovered && (task.sourceMeeting || task.decisionId) && (
        <div className="absolute left-full ml-2 top-0 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-10">
          <div className="text-xs font-semibold text-gray-900 mb-2">맥락 정보</div>
          {task.sourceMeeting && (
            <div className="mb-2 pb-2 border-b border-gray-100">
              <div className="text-xs text-gray-600 mb-1">출처 회의:</div>
              <div className="text-xs font-medium text-gray-900">{task.sourceMeeting.meetingTitle}</div>
              <div className="text-xs text-gray-500 mt-1">
                {task.sourceMeeting.speakerName} • {new Date(task.sourceMeeting.timestamp).toLocaleString()}
              </div>
            </div>
          )}
          {task.decisionId && (
            <div>
              <div className="text-xs text-gray-600 mb-1">연결된 결정:</div>
              <div className="text-xs font-medium text-yellow-700 bg-yellow-50 p-2 rounded">
                결정 {task.decisionId}: 기술 스택 확정
              </div>
            </div>
          )}
        </div>
      )}

      {/* 우측 하단: 우선순위 및 상태 변경 버튼 */}
      <div className="flex items-center justify-between mt-3">
        {task.priority && (
          <span
            className={`text-xs px-2 py-0.5 rounded ${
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
        {onStatusChange && (
          <div className="flex gap-1">
            {currentStatus !== 'todo' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('todo', e);
                }}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                title="할 일로 이동"
              >
                ← 할 일
              </button>
            )}
            {currentStatus !== 'doing' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('doing', e);
                }}
                className="text-xs px-2 py-1 bg-blue-100 hover:bg-blue-200 rounded"
                title="진행 중으로 이동"
              >
                {currentStatus === 'todo' ? '진행 중 →' : '← 진행 중'}
              </button>
            )}
            {currentStatus !== 'done' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange('done', e);
                }}
                className="text-xs px-2 py-1 bg-green-100 hover:bg-green-200 rounded"
                title="완료로 이동"
              >
                완료 →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}




