import { useState, useEffect } from 'react';
import api from '../services/api';
import ReactMarkdown from 'react-markdown';

interface Props {
  workspaceId: string;
  onOpenRightPanel?: () => void;
  onDocumentSelect?: (doc: any) => void; // 문서 선택 시 부모에게 알림
}

export default function DocumentView({ workspaceId, onOpenRightPanel, onDocumentSelect }: Props) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, [workspaceId]);

  const loadDocuments = async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/documents`);
      setDocuments(res.data);
    } catch (err) {
      console.error('문서 로드 실패:', err);
    }
  };

  const handleCreate = async () => {
    const name = prompt('문서 제목:');
    if (!name) return;

    try {
      const res = await api.post(`/workspaces/${workspaceId}/documents`, { title: name });
      setDocuments([res.data, ...documents]);
      setSelectedDoc(res.data);
      setTitle(res.data.title);
      setContent(res.data.content);
      setEditing(true);
    } catch (err) {
      console.error('문서 생성 실패:', err);
    }
  };

  const handleSelect = async (doc: any) => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/documents/${doc.id}`);
      setSelectedDoc(res.data);
      setTitle(res.data.title);
      setContent(res.data.content);
      setEditing(false);
      onDocumentSelect?.(res.data); // 부모에게 선택된 문서 전달
    } catch (err) {
      console.error('문서 로드 실패:', err);
    }
  };

  const handleSave = async () => {
    if (!selectedDoc) return;

    try {
      await api.put(`/workspaces/${workspaceId}/documents/${selectedDoc.id}`, {
        title,
        content,
      });
      setEditing(false);
      loadDocuments();
    } catch (err) {
      console.error('문서 저장 실패:', err);
    }
  };

  return (
    <div className="flex h-full">
      {/* 좌측: 문서 목록 */}
      <div className="w-64 bg-gray-50 border-r p-4 overflow-y-auto">
        <button
          onClick={handleCreate}
          className="w-full mb-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          + 새 문서
        </button>
        <div className="space-y-1">
          {documents.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">문서가 없습니다</p>
          ) : (
            documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleSelect(doc)}
                className={`w-full text-left px-3 py-2 rounded ${
                  selectedDoc?.id === doc.id
                    ? 'bg-blue-100 border border-blue-300'
                    : 'hover:bg-gray-100 border border-transparent'
                }`}
              >
                <div className="font-medium text-sm">{doc.title}</div>
                <div className="text-xs text-gray-500 mt-1">{doc.author.name}</div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 중앙: 문서 편집/보기 */}
      <div className="flex-1 p-8 overflow-y-auto">
        {selectedDoc ? (
          <div className="max-w-4xl mx-auto">
            {editing ? (
              <>
                {/* 편집 모드 */}
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-3xl font-bold mb-6 border-b-2 border-gray-300 pb-3 focus:outline-none focus:border-blue-500"
                  placeholder="문서 제목"
                />
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-[calc(100vh-300px)] p-4 border rounded-md font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Markdown으로 작성하세요..."
                />
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    저장
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      // 원래 내용으로 복원
                      setTitle(selectedDoc.title);
                      setContent(selectedDoc.content);
                    }}
                    className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    취소
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* 보기 모드 */}
                <div className="flex justify-between items-start mb-6">
                  <h1 className="text-3xl font-bold">{title}</h1>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditing(true);
                        onOpenRightPanel?.();
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      편집
                    </button>
                    {onOpenRightPanel && (
                      <button
                        onClick={() => {
                          onOpenRightPanel();
                        }}
                        className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
                      >
                        AI 요약
                      </button>
                    )}
                  </div>
                </div>
                <div className="prose prose-slate max-w-none">
                  <ReactMarkdown>{content || '*내용이 없습니다.*'}</ReactMarkdown>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-20">
            <p className="text-lg mb-2">문서를 선택하거나 새로 만드세요</p>
            <button
              onClick={handleCreate}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              + 새 문서 만들기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

