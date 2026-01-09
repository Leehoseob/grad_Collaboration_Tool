// 태스크 화면 컴포넌트 (Kanban 보드)
// 3컬럼: Todo / Doing / Done
// 태스크 선택 시 ContextPanel이 반응하도록 구현

import { useState } from 'react';
import { Task } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import TaskCard from './TaskCard';
import EmptyState from '../common/EmptyState';

interface TasksViewProps {
  workspaceId: string;
}

// 더미 태스크 데이터 (컨텍스트 정보 포함)
const DUMMY_TASKS: Task[] = [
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
  {
    id: '3',
    title: '태스크 화면 구현',
    description: 'TasksView Kanban 보드 작성',
    status: 'done',
    priority: 'low',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
    sourceMeeting: {
      meetingId: 'meeting-2',
      meetingTitle: '주간 스프린트 리뷰',
      speakerName: '박민수',
      timestamp: '2024-01-15T14:15:00Z',
    },
  },
  {
    id: '4',
    title: 'Context Panel 구현',
    description: '댓글/AI/활동 탭 구조',
    status: 'todo',
    priority: 'medium',
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
    // 컨텍스트 없음 (수동 생성된 태스크) - Empty State 테스트용
  },
];

type TaskStatus = 'todo' | 'doing' | 'done';

export default function TasksView({ workspaceId }: TasksViewProps) {
  const [tasks, setTasks] = useState<Task[]>(DUMMY_TASKS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const { setSelectedTarget } = useWorkspace();

  // 상태별 태스크 필터링
  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((task) => task.status === status);
  };

  // 태스크 선택 핸들러 - ContextPanel이 반응하도록
  const handleSelectTask = (task: Task) => {
    setSelectedTaskId(task.id);
    setSelectedTarget({ type: 'task', id: task.id, data: task });
  };

  // 태스크 상태 변경
  const handleStatusChange = (taskId: string, newStatus: TaskStatus, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const updatedTask = { ...task, status: newStatus };
          // 선택된 태스크라면 Context도 업데이트
          if (selectedTaskId === taskId) {
            setSelectedTarget({ type: 'task', id: updatedTask.id, data: updatedTask });
          }
          return updatedTask;
        }
        return task;
      })
    );
  };

  // 새 태스크 생성 (더미)
  const handleCreateTask = (status: TaskStatus) => {
    const title = prompt('태스크 제목을 입력하세요:');
    if (!title) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description: '',
      status,
      priority: 'medium',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, newTask]);
  };

  // 컬럼 설정
  const columns: { status: TaskStatus; label: string; color: string }[] = [
    { status: 'todo', label: '할 일', color: 'bg-gray-100' },
    { status: 'doing', label: '진행 중', color: 'bg-blue-100' },
    { status: 'done', label: '완료', color: 'bg-green-100' },
  ];

  return (
    <div className="h-full flex gap-4 p-6 overflow-x-auto">
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.status);
        return (
          <div key={column.status} className="flex-shrink-0 w-80 flex flex-col">
            {/* 컬럼 헤더 */}
            <div className={`${column.color} rounded-t-lg p-4 border-b border-gray-300`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  {column.label} ({columnTasks.length})
                </h3>
                <button
                  onClick={() => handleCreateTask(column.status)}
                  className="text-gray-600 hover:text-gray-900 text-xl leading-none"
                  title="새 태스크 추가"
                >
                  +
                </button>
              </div>
            </div>

            {/* 태스크 리스트 */}
            <div className="flex-1 bg-gray-50 rounded-b-lg p-4 overflow-y-auto space-y-3">
              {columnTasks.length === 0 ? (
                <EmptyState
                  type="no-tasks"
                  onAction={() => handleCreateTask(column.status)}
                />
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isSelected={selectedTaskId === task.id}
                    onClick={() => handleSelectTask(task)}
                    onStatusChange={(newStatus, e) => handleStatusChange(task.id, newStatus, e)}
                    currentStatus={column.status}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

