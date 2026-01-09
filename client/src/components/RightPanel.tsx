import { useState, useEffect } from 'react';
import api from '../services/api';

interface Props {
  workspaceId: string;
  view: 'documents' | 'tasks' | 'whiteboard';
  currentDocument?: any; // 부모에서 전달받은 현재 문서
  onClose: () => void;
}

export default function RightPanel({ workspaceId, view, currentDocument, onClose }: Props) {
  const [aiResult, setAiResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDocumentSummarize = async () => {
    if (!currentDocument || !currentDocument.content) {
      alert('요약할 문서 내용이 없습니다.');
      return;
    }

    setLoading(true);
    setAiResult('');
    try {
      const res = await api.post('/ai/summarize-document', {
        content: currentDocument.content,
      });
      setAiResult(res.data.summary);
    } catch (err: any) {
      console.error('AI 요약 실패:', err);
      setAiResult(
        err.response?.data?.message || 'AI 요약에 실패했습니다. OpenAI API 키를 확인하세요.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-80 bg-white border-l shadow-lg flex flex-col">
      {/* 헤더 */}
      <div className="border-b p-4 flex justify-between items-center">
        <h3 className="font-semibold text-lg">AI 요약</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-xl leading-none"
        >
          ×
        </button>
      </div>

      {/* 컨텐츠 */}
      <div className="flex-1 overflow-y-auto p-4">
        {view === 'documents' ? (
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">문서 요약</h4>
              {currentDocument ? (
                <>
                  <div className="mb-3 p-2 bg-gray-50 rounded text-sm">
                    <div className="font-medium text-gray-700 mb-1">현재 문서:</div>
                    <div className="text-gray-600">{currentDocument.title}</div>
                  </div>
                  <button
                    onClick={handleDocumentSummarize}
                    disabled={loading || !currentDocument.content}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '요약 중...' : '문서 요약하기'}
                  </button>
                </>
              ) : (
                <p className="text-sm text-gray-500">문서를 선택해주세요.</p>
              )}
            </div>

            {aiResult && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h5 className="font-medium mb-2 text-blue-900">요약 결과:</h5>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {aiResult}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8">
            <p className="text-sm">문서 뷰에서만 AI 요약을 사용할 수 있습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}

