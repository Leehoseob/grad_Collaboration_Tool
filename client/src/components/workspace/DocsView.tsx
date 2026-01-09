// 문서 화면 컴포넌트
// 좌측: 문서 리스트, 우측: 에디터/뷰어
// 문서 선택 시 ContextPanel이 반응하도록 구현

import { useState, useEffect } from 'react';
import { Document, Decision } from '../../types/workspace';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface DocsViewProps {
  workspaceId: string;
}

// 더미 문서 데이터 (컨텍스트 정보 포함)
const DUMMY_DOCUMENTS: Document[] = [
  {
    id: '1',
    title: '프로젝트 개요',
    content: '# 프로젝트 개요\n\n이 문서는 프로젝트의 전체적인 개요를 설명합니다.\n\n## 목표\n- 목표 1\n- 목표 2',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    sourceMeeting: {
      meetingId: 'meeting-1',
      meetingTitle: '프로젝트 킥오프 미팅',
      speakerName: '김철수',
      timestamp: '2024-01-01T10:30:00Z',
    },
    relatedTaskIds: ['1', '2'],
    decisionId: 'decision-1',
  },
  {
    id: '2',
    title: '회의록 - 2024.01.15',
    content: '# 회의록\n\n## 참석자\n- 김철수\n- 이영희\n\n## 안건\n1. 프로젝트 일정 논의\n2. 다음 단계 계획',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    sourceMeeting: {
      meetingId: 'meeting-2',
      meetingTitle: '주간 스프린트 리뷰',
      speakerName: '이영희',
      timestamp: '2024-01-15T14:00:00Z',
    },
    relatedTaskIds: ['3', '4'],
  },
  {
    id: '3',
    title: '기술 스택',
    content: '# 기술 스택\n\n## 프론트엔드\n- React\n- TypeScript\n- Tailwind CSS\n\n## 백엔드\n- NestJS\n- PostgreSQL',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
    // 컨텍스트 없음 (수동 생성된 문서)
  },
];

export default function DocsView({ workspaceId }: DocsViewProps) {
  const [documents] = useState<Document[]>(DUMMY_DOCUMENTS);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(documents[0] || null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const { setSelectedTarget } = useWorkspace();

  // Decision 상세 보기 핸들러
  const handleViewDecision = (decisionId: string) => {
    // 더미 Decision 데이터 생성
    const dummyDecision: Decision = {
      id: decisionId,
      title: '기술 스택 확정',
      content: '프론트엔드는 React + TypeScript, 백엔드는 NestJS + PostgreSQL로 결정',
      sourceMeetingId: selectedDoc?.sourceMeeting?.meetingId || '',
      sourceMeetingTitle: selectedDoc?.sourceMeeting?.meetingTitle || '',
      createdAt: new Date().toISOString(),
      relatedTaskIds: selectedDoc?.relatedTaskIds || [],
      relatedDocIds: [selectedDoc?.id || ''],
    };
    setSelectedTarget({ type: 'decision', id: dummyDecision.id, data: dummyDecision });
  };

  // 문서 선택 핸들러 - Context에 선택 상태 저장
  const handleSelectDoc = (doc: Document) => {
    setSelectedDoc(doc);
    setIsEditing(false);
    setEditContent(doc.content);
    // ContextPanel이 반응하도록 선택 상태 저장
    setSelectedTarget({ type: 'document', id: doc.id, data: doc });
  };

  // 초기 문서 선택 시 Context에 반영
  useEffect(() => {
    if (documents.length > 0 && !selectedDoc) {
      const firstDoc = documents[0];
      setSelectedDoc(firstDoc);
      setEditContent(firstDoc.content);
      setSelectedTarget({ type: 'document', id: firstDoc.id, data: firstDoc });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 초기 마운트 시 한 번만 실행

  // 편집 모드 전환
  const handleEdit = () => {
    if (selectedDoc) {
      setIsEditing(true);
      setEditContent(selectedDoc.content);
    }
  };

  // 저장 (더미)
  const handleSave = () => {
    if (selectedDoc) {
      // 실제로는 API 호출
      console.log('문서 저장:', selectedDoc.id, editContent);
      setIsEditing(false);
    }
  };

  // 새 문서 생성 (더미)
  const handleCreateDoc = () => {
    const title = prompt('문서 제목을 입력하세요:');
    if (!title) return;
    
    const newDoc: Document = {
      id: Date.now().toString(),
      title,
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSelectedDoc(newDoc);
    setIsEditing(true);
    setEditContent('');
  };

  return (
    <div className="h-full flex">
      {/* 좌측: 문서 리스트 */}
      <div className="w-64 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-gray-900">문서</h2>
            <button
              onClick={handleCreateDoc}
              className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              + 새 문서
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => handleSelectDoc(doc)}
              className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                selectedDoc?.id === doc.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
              }`}
            >
              <div className="font-medium text-sm text-gray-900">{doc.title}</div>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(doc.updatedAt).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 우측: 에디터/뷰어 */}
      <div className="flex-1 flex flex-col">
        {selectedDoc ? (
          <>
            {/* 헤더 */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{selectedDoc.title}</h3>
                <div className="flex gap-2">
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
                  >
                    편집
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditContent(selectedDoc.content);
                      }}
                      className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      취소
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-md"
                    >
                      저장
                    </button>
                  </>
                )}
                </div>
              </div>

              {/* 컨텍스트 정보 (소스 미팅, 관련 Tasks, Decision) */}
              {(selectedDoc.sourceMeeting || selectedDoc.relatedTaskIds?.length || selectedDoc.decisionId) && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">컨텍스트</div>
                  <div className="space-y-2 text-sm">
                    {/* 소스 미팅 */}
                    {selectedDoc.sourceMeeting && (
                      <div>
                        <span className="text-gray-600">출처 미팅:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {selectedDoc.sourceMeeting.meetingTitle}
                        </span>
                      </div>
                    )}

                    {/* Decision 연결 */}
                    {selectedDoc.decisionId && (
                      <div>
                        <span className="text-gray-600">기반 결정:</span>
                        <div className="mt-1">
                          <button
                            className="px-2 py-1 text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 rounded hover:bg-yellow-100"
                            onClick={() => {
                              if (selectedDoc.decisionId) {
                                handleViewDecision(selectedDoc.decisionId);
                              }
                            }}
                          >
                            결정 보기
                          </button>
                          <p className="text-xs text-gray-500 mt-1">
                            이 문서는 다음 결정을 설명합니다
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 관련 Tasks */}
                    {selectedDoc.relatedTaskIds && selectedDoc.relatedTaskIds.length > 0 && (
                      <div>
                        <span className="text-gray-600">관련 태스크:</span>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {selectedDoc.relatedTaskIds.map((taskId) => (
                            <button
                              key={taskId}
                              className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100"
                              onClick={() => {
                                // 관련 태스크로 이동 (더미)
                                console.log('Navigate to task:', taskId);
                              }}
                            >
                              태스크 {taskId}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 컨텐츠 */}
            <div className="flex-1 overflow-y-auto p-6">
              {isEditing ? (
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full h-full border-none outline-none resize-none font-mono text-sm"
                  placeholder="문서 내용을 입력하세요 (Markdown 지원)"
                />
              ) : (
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-gray-900">
                    {selectedDoc.content || '내용이 없습니다.'}
                  </pre>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            문서를 선택하거나 새로 생성해주세요.
          </div>
        )}
      </div>
    </div>
  );
}

