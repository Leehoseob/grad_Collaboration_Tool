// Empty State 컴포넌트
// 데이터가 없을 때 다음 행동을 제안

interface EmptyStateProps {
  type: 'task-no-context' | 'meeting-no-decision' | 'no-tasks' | 'no-decisions' | 'no-meetings';
  onAction?: () => void;
  customMessage?: string;
  customActionLabel?: string;
}

export default function EmptyState({ type, onAction, customMessage, customActionLabel }: EmptyStateProps) {
  const getConfig = () => {
    switch (type) {
      case 'task-no-context':
        return {
          icon: '🔗',
          message: customMessage || '이 Task는 아직 출처가 없습니다',
          actionLabel: customActionLabel || '회의와 연결하기',
        };
      case 'meeting-no-decision':
        return {
          icon: '🟨',
          message: customMessage || '이 회의에는 아직 결정이 없습니다',
          actionLabel: customActionLabel || '결정 추가하기',
        };
      case 'no-tasks':
        return {
          icon: '📋',
          message: customMessage || '태스크가 없습니다',
          actionLabel: customActionLabel || '새 태스크 만들기',
        };
      case 'no-decisions':
        return {
          icon: '🟨',
          message: customMessage || '결정이 없습니다',
          actionLabel: customActionLabel || '결정 추가하기',
        };
      case 'no-meetings':
        return {
          icon: '📅',
          message: customMessage || '회의가 없습니다',
          actionLabel: customActionLabel || '회의 시작하기',
        };
      default:
        return {
          icon: '📭',
          message: '데이터가 없습니다',
          actionLabel: '추가하기',
        };
    }
  };

  const config = getConfig();

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="text-4xl mb-4">{config.icon}</div>
      <div className="text-sm text-gray-600 mb-4">{config.message}</div>
      {onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
        >
          {config.actionLabel}
        </button>
      )}
    </div>
  );
}




