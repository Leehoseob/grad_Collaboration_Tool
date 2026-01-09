// Decision 시각적 강조 컴포넌트
// 모든 화면에서 일관된 노란색 톤 사용

import { Decision } from '../../types/workspace';

interface DecisionBadgeProps {
  decision: Decision | { id: string; title: string };
  showImpact?: boolean; // 영향받는 Task/Docs 개수 표시 여부
  impactCount?: { tasks: number; docs: number }; // 영향받는 항목 개수
  onClick?: () => void;
  variant?: 'badge' | 'card' | 'inline'; // 표시 형태
}

export default function DecisionBadge({
  decision,
  showImpact = false,
  impactCount,
  onClick,
  variant = 'badge',
}: DecisionBadgeProps) {
  const decisionData = 'content' in decision ? decision : null;
  const title = decisionData ? decision.title : decision.title;

  if (variant === 'badge') {
    return (
      <span
        onClick={onClick}
        className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-md ${
          onClick ? 'cursor-pointer hover:bg-yellow-200' : ''
        }`}
        title={decisionData?.content}
      >
        🟨 {title}
      </span>
    );
  }

  if (variant === 'card') {
    return (
      <div
        onClick={onClick}
        className={`p-3 bg-yellow-50 border border-yellow-200 rounded-lg ${
          onClick ? 'cursor-pointer hover:bg-yellow-100' : ''
        }`}
      >
        <div className="flex items-start gap-2">
          <span className="text-lg">🟨</span>
          <div className="flex-1">
            <div className="font-medium text-sm text-yellow-900 mb-1">{title}</div>
            {decisionData?.content && (
              <div className="text-xs text-yellow-700 mb-2">{decisionData.content}</div>
            )}
            {showImpact && impactCount && (
              <div className="text-xs text-yellow-600">
                영향: 태스크 {impactCount.tasks}개, 문서 {impactCount.docs}개
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // inline
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1 text-xs font-medium text-yellow-700 ${
        onClick ? 'cursor-pointer hover:underline' : ''
      }`}
    >
      🟨 {title}
    </span>
  );
}




