// 코드 협업 뷰 메인 컴포넌트
// 3단 레이아웃: 좌측(파일 트리) / 중앙(코드 뷰어) / 우측(Context Panel)

import { useState, useEffect } from 'react';
import CodeActivityList from './CodeActivityList';
import CodeDiffView from './CodeDiffView';
import CodeContextPanel from './CodeContextPanel';
import GitRepositoryHeader from './GitRepositoryHeader';
import GitFileTree from './GitFileTree';
import GitCodeViewer from './GitCodeViewer';
import { Commit, PullRequest } from '../../types/workspace';
import { Repository, GitFile } from '../../types/git';

interface CodeViewProps {
  workspaceId: string;
}

export default function CodeView({ workspaceId }: CodeViewProps) {
  const [selectedRepository, setSelectedRepository] = useState<Repository | null>(null);
  const [selectedRef, setSelectedRef] = useState<string>('HEAD');
  const [selectedFile, setSelectedFile] = useState<GitFile | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Commit | PullRequest | null>(null);
  const [selectedLineNumber, setSelectedLineNumber] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'files' | 'activity'>('files');

  // 저장소가 변경되면 ref 초기화
  useEffect(() => {
    if (selectedRepository) {
      setSelectedRef('HEAD');
      setSelectedFile(null);
      setSelectedActivity(null);
    }
  }, [selectedRepository?.id]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">
      {/* 저장소 선택 헤더 */}
      <GitRepositoryHeader
        workspaceId={workspaceId}
        selectedRepository={selectedRepository}
        onSelectRepository={setSelectedRepository}
        selectedRef={selectedRef}
        onSelectRef={setSelectedRef}
      />

      {/* 메인 콘텐츠 영역 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 좌측: 파일 트리 또는 Activity List */}
        <div className="w-80 border-r border-gray-200 flex-shrink-0 flex flex-col">
          {/* 탭 전환 */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              onClick={() => setViewMode('files')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'files'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              파일
            </button>
            <button
              onClick={() => setViewMode('activity')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'activity'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              커밋
            </button>
          </div>

          {/* 컨텐츠 */}
          <div className="flex-1 overflow-hidden">
            {viewMode === 'files' ? (
              selectedRepository ? (
                <GitFileTree
                  workspaceId={workspaceId}
                  repositoryId={selectedRepository.id}
                  gitRef={selectedRef}
                  onFileSelect={setSelectedFile}
                  selectedPath={selectedFile?.path}
                />
              ) : (
                <div className="h-full flex items-center justify-center p-4">
                  <p className="text-sm text-gray-500 text-center">
                    저장소를 선택하면<br />파일 목록이 표시됩니다.
                  </p>
                </div>
              )
            ) : (
              <CodeActivityList
                workspaceId={workspaceId}
                repositoryId={selectedRepository?.id || null}
                onSelectActivity={setSelectedActivity}
                selectedActivityId={selectedActivity?.id || null}
              />
            )}
          </div>
        </div>

        {/* 중앙: 코드 뷰어 또는 Diff View */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {selectedRepository ? (
            viewMode === 'files' && selectedFile ? (
              <GitCodeViewer
                workspaceId={workspaceId}
                repositoryId={selectedRepository.id}
                gitRef={selectedRef}
                filePath={selectedFile.path}
              />
            ) : viewMode === 'activity' && selectedActivity ? (
              <CodeDiffView
                workspaceId={workspaceId}
                repositoryId={selectedRepository.id}
                activity={selectedActivity}
                onLineSelect={setSelectedLineNumber}
                selectedLineNumber={selectedLineNumber}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <p className="text-gray-500 text-lg mb-2">
                    {viewMode === 'files' ? '파일을 선택해주세요' : '커밋을 선택해주세요'}
                  </p>
                  <p className="text-gray-400 text-sm">
                    좌측에서 {viewMode === 'files' ? '파일' : '커밋'}을 선택하세요.
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <p className="text-gray-500 text-lg mb-2">저장소를 선택해주세요</p>
                <p className="text-gray-400 text-sm">위에서 저장소를 선택하거나 새로 생성하세요.</p>
              </div>
            </div>
          )}
        </div>

        {/* 우측: Discussion / Context Panel */}
        <div className="w-96 border-l border-gray-200 flex-shrink-0">
          <CodeContextPanel
            activity={selectedActivity}
            selectedLineNumber={selectedLineNumber}
          />
        </div>
      </div>
    </div>
  );
}




