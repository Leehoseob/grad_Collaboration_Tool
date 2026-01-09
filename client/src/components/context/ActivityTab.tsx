// 활동 탭 컴포넌트
// 선택된 대상에 대한 활동 내역 표시 (더미 데이터)

import { Activity } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface ActivityTabProps {
  workspaceId: string;
}

// 더미 활동 데이터
const DUMMY_ACTIVITIES: Activity[] = [
  {
    id: '1',
    type: 'document_created',
    userId: 'user1',
    userName: '김철수',
    targetId: 'doc1',
    targetName: '프로젝트 개요',
    createdAt: '2024-01-15T09:00:00Z',
  },
  {
    id: '2',
    type: 'task_created',
    userId: 'user2',
    userName: '이영희',
    targetId: 'task1',
    targetName: 'UI 뼈대 구현',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '3',
    type: 'comment_added',
    userId: 'user3',
    userName: '박민수',
    targetId: 'doc1',
    targetName: '프로젝트 개요',
    createdAt: '2024-01-15T11:00:00Z',
  },
  {
    id: '4',
    type: 'member_joined',
    userId: 'user4',
    userName: '최지영',
    createdAt: '2024-01-15T12:00:00Z',
  },
];

export default function ActivityTab({ workspaceId }: ActivityTabProps) {
  const { selectedTarget } = useWorkspace();

  // 선택된 대상에 대한 활동만 필터링
  const getFilteredActivities = () => {
    if (!selectedTarget) {
      return DUMMY_ACTIVITIES; // 선택된 대상이 없으면 전체 활동 표시
    }

    return DUMMY_ACTIVITIES.filter((activity) => {
      if (selectedTarget.type === 'document' && activity.targetId === selectedTarget.id) {
        return true;
      }
      if (selectedTarget.type === 'task' && activity.targetId === selectedTarget.id) {
        return true;
      }
      if (selectedTarget.type === 'whiteboard-shape' && activity.targetId === selectedTarget.id) {
        return true;
      }
      return false;
    });
  };

  const filteredActivities = getFilteredActivities();

  // 활동 타입별 메시지 생성
  const getActivityMessage = (activity: Activity): string => {
    switch (activity.type) {
      case 'document_created':
        return `${activity.userName}님이 "${activity.targetName}" 문서를 생성했습니다.`;
      case 'task_created':
        return `${activity.userName}님이 "${activity.targetName}" 태스크를 생성했습니다.`;
      case 'comment_added':
        return `${activity.userName}님이 "${activity.targetName}"에 댓글을 추가했습니다.`;
      case 'member_joined':
        return `${activity.userName}님이 워크스페이스에 참여했습니다.`;
      default:
        return `${activity.userName}님이 활동했습니다.`;
    }
  };

  // 활동 타입별 아이콘
  const getActivityIcon = (type: Activity['type']): string => {
    switch (type) {
      case 'document_created':
        return '📄';
      case 'task_created':
        return '✅';
      case 'comment_added':
        return '💬';
      case 'member_joined':
        return '👤';
      default:
        return '📌';
    }
  };

  // 선택된 대상 정보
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

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">활동 내역</h3>
        <p className="text-xs text-gray-500">
          {selectedTarget
            ? `선택된 ${targetInfo?.type}에 대한 활동 내역입니다.`
            : '워크스페이스의 최근 활동 내역입니다.'}
        </p>
      </div>

      {/* 선택된 대상 정보 */}
      {targetInfo && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-xs text-gray-500 mb-1">선택된 {targetInfo.type}</div>
          <div className="text-sm font-medium text-gray-900">{targetInfo.name}</div>
        </div>
      )}

      <div className="space-y-3">
        {filteredActivities.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-8">
            {selectedTarget ? '이 항목에 대한 활동 내역이 없습니다.' : '활동 내역이 없습니다.'}
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="text-2xl">{getActivityIcon(activity.type)}</div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">{getActivityMessage(activity)}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

