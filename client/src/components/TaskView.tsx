import { useState, useEffect } from 'react';
import api from '../services/api';

interface Props {
  workspaceId: string;
}

const columns = [
  { id: 'todo', label: '할 일' },
  { id: 'doing', label: '진행중' },
  { id: 'done', label: '완료' },
];

export default function TaskView({ workspaceId }: Props) {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    loadTasks();
  }, [workspaceId]);

  const loadTasks = async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/tasks`);
      setTasks(res.data);
    } catch (err) {
      console.error('태스크 로드 실패:', err);
    }
  };

  const handleCreate = async () => {
    const title = prompt('태스크 제목:');
    if (!title) return;

    try {
      await api.post(`/workspaces/${workspaceId}/tasks`, { title, status: 'todo' });
      loadTasks();
    } catch (err) {
      console.error('태스크 생성 실패:', err);
    }
  };

  const handleMove = async (taskId: string, newStatus: string) => {
    try {
      await api.put(`/workspaces/${workspaceId}/tasks/${taskId}`, { status: newStatus });
      loadTasks();
    } catch (err) {
      console.error('태스크 이동 실패:', err);
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((t) => t.status === status);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          + 새 태스크
        </button>
      </div>

      {/* Kanban 3컬럼 */}
      <div className="grid grid-cols-3 gap-6">
        {columns.map((col) => (
          <div key={col.id} className="bg-gray-50 rounded-lg p-4 min-h-[500px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">{col.label}</h3>
              <span className="text-sm text-gray-500 bg-white px-2 py-1 rounded">
                {getTasksByStatus(col.id).length}
              </span>
            </div>
            <div className="space-y-3">
              {getTasksByStatus(col.id).length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">태스크가 없습니다</p>
              ) : (
                getTasksByStatus(col.id).map((task) => (
                  <div
                    key={task.id}
                    className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="font-medium mb-2">{task.title}</div>
                    {task.description && (
                      <div className="text-sm text-gray-600 mt-2 mb-3">{task.description}</div>
                    )}
                    {task.assignee && (
                      <div className="text-xs text-gray-500 mb-3">👤 {task.assignee.name}</div>
                    )}
                    {/* 상태 이동 버튼들 */}
                    <div className="flex gap-1 mt-3 pt-3 border-t">
                      {columns
                        .filter((c) => c.id !== task.status)
                        .map((nextCol) => (
                          <button
                            key={nextCol.id}
                            onClick={() => handleMove(task.id, nextCol.id)}
                            className="flex-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                            title={`${nextCol.label}로 이동`}
                          >
                            → {nextCol.label}
                          </button>
                        ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

