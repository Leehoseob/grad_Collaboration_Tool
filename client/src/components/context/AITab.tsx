// AI 탭 컴포넌트
// 선택된 대상에 대한 AI 기능 제공 (더미)

import { useState } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface AITabProps {
  workspaceId: string;
}

export default function AITab({ workspaceId }: AITabProps) {
  const { selectedTarget } = useWorkspace();
  const [aiResult, setAiResult] = useState<string>('');

  // 선택된 대상에 따른 AI 기능
  const getAIFeatures = () => {
    if (!selectedTarget) {
      return [
        { id: 'general', label: '일반 요약', description: '워크스페이스 전체를 요약합니다' },
      ];
    }

    switch (selectedTarget.type) {
      case 'document':
        return [
          { id: 'summarize', label: '문서 요약', description: '현재 문서를 요약합니다' },
          { id: 'improve', label: '문서 개선', description: '문서를 더 명확하게 개선합니다' },
          { id: 'translate', label: '번역', description: '문서를 번역합니다' },
        ];
      case 'task':
        return [
          { id: 'analyze', label: '태스크 분석', description: '태스크를 분석하고 제안합니다' },
          { id: 'estimate', label: '예상 시간 추정', description: '완료 예상 시간을 추정합니다' },
        ];
      case 'whiteboard-shape':
        return [
          { id: 'describe', label: '도형 설명', description: '도형을 설명합니다' },
        ];
      default:
        return [];
    }
  };

  const aiFeatures = getAIFeatures();

  const handleFeatureClick = (featureId: string) => {
    // 실제로는 API 호출
    console.log('AI 기능 실행:', featureId, '대상:', selectedTarget);
    
    // 더미 결과 표시
    setAiResult(`${featureId} 기능 실행 결과 (더미 데이터)\n\n선택된 대상에 대한 AI 분석 결과가 여기에 표시됩니다.`);
  };

  return (
    <div className="h-full flex flex-col p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">AI 기능</h3>
        <p className="text-xs text-gray-500">
          {selectedTarget
            ? '선택된 항목에 대한 AI 기능을 사용할 수 있습니다.'
            : '항목을 선택하면 AI 기능을 사용할 수 있습니다.'}
        </p>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto">
        {aiFeatures.map((feature) => (
          <button
            key={feature.id}
            onClick={() => handleFeatureClick(feature.id)}
            className="w-full text-left p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
          >
            <div className="font-medium text-sm text-gray-900 mb-1">{feature.label}</div>
            <div className="text-xs text-gray-500">{feature.description}</div>
          </button>
        ))}
      </div>

      {/* AI 결과 표시 */}
      {aiResult && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs font-medium text-blue-900 mb-2">AI 결과:</div>
          <div className="text-xs text-blue-800 whitespace-pre-wrap">{aiResult}</div>
          <button
            onClick={() => setAiResult('')}
            className="mt-2 text-xs text-blue-600 hover:text-blue-800"
          >
            닫기
          </button>
        </div>
      )}

      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-xs text-gray-600">
          <strong>참고:</strong> AI 기능은 OpenAI API 키가 필요합니다. 실제 기능은 추후 구현 예정입니다.
        </div>
      </div>
    </div>
  );
}

