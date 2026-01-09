// 중앙: Code / Diff View 컴포넌트
// GitHub 스타일의 diff 표시

import { Commit, PullRequest, CodeFile, CodeLine } from '../../types/workspace';
import { useState } from 'react';

interface CodeDiffViewProps {
  activity: Commit | PullRequest | null;
  onLineSelect: (lineNumber: number | null) => void;
  selectedLineNumber: number | null;
}

// 더미 파일 목록
const DUMMY_FILES: CodeFile[] = [
  { path: 'src/auth/auth.service.ts', name: 'auth.service.ts', type: 'file', status: 'modified', additions: 25, deletions: 10 },
  { path: 'src/auth/jwt.strategy.ts', name: 'jwt.strategy.ts', type: 'file', status: 'modified', additions: 15, deletions: 5 },
  { path: 'src/auth/auth.controller.ts', name: 'auth.controller.ts', type: 'file', status: 'added', additions: 45, deletions: 0 },
];

// 더미 코드 라인 (실제 diff처럼 보이게)
const DUMMY_CODE_LINES: CodeLine[] = [
  { lineNumber: 1, content: 'import { Injectable } from \'@nestjs/common\';', type: 'context' },
  { lineNumber: 2, content: 'import { JwtService } from \'@nestjs/jwt\';', type: 'context' },
  { lineNumber: 3, content: '', type: 'context' },
  { lineNumber: 4, content: '@Injectable()', type: 'context' },
  { lineNumber: 5, content: 'export class AuthService {', type: 'context' },
  { lineNumber: 6, content: '  constructor(', type: 'context' },
  { lineNumber: 7, content: '    private jwtService: JwtService,', type: 'added', hasDiscussion: true },
  { lineNumber: 8, content: '  ) {}', type: 'context' },
  { lineNumber: 9, content: '', type: 'context' },
  { lineNumber: 10, content: '  async login(email: string, password: string) {', type: 'context' },
  { lineNumber: 11, content: '    // JWT 기반 인증으로 전환', type: 'added', hasDecision: true, relatedTaskId: 'task-1' },
  { lineNumber: 12, content: '    const user = await this.findUser(email);', type: 'context' },
  { lineNumber: 13, content: '    if (!user) {', type: 'removed' },
  { lineNumber: 14, content: '      throw new UnauthorizedException();', type: 'removed' },
  { lineNumber: 15, content: '    }', type: 'removed' },
  { lineNumber: 16, content: '    if (!user || !await this.validatePassword(user, password)) {', type: 'added' },
  { lineNumber: 17, content: '      throw new UnauthorizedException(\'Invalid credentials\');', type: 'added' },
  { lineNumber: 18, content: '    }', type: 'added' },
  { lineNumber: 19, content: '', type: 'context' },
  { lineNumber: 20, content: '    const token = this.jwtService.sign({ userId: user.id });', type: 'added' },
  { lineNumber: 21, content: '    return { token, user };', type: 'context' },
  { lineNumber: 22, content: '  }', type: 'context' },
];

export default function CodeDiffView({
  activity,
  onLineSelect,
  selectedLineNumber,
}: CodeDiffViewProps) {
  const [selectedFile, setSelectedFile] = useState<CodeFile | null>(DUMMY_FILES[0]);

  if (!activity) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-4">📝</div>
          <div className="text-sm">코드 활동을 선택하세요</div>
        </div>
      </div>
    );
  }

  const isPR = 'number' in activity;

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 헤더 */}
      <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            {isPR ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">
                  Pull Request #{activity.number}
                </span>
                <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded">
                  {activity.status === 'open' ? 'Open' : activity.status === 'review' ? 'In Review' : activity.status === 'merged' ? 'Merged' : 'Closed'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-gray-600">{activity.hash}</span>
                <span className="text-sm text-gray-900">{activity.message}</span>
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1">
              {activity.author} • {new Date(activity.createdAt).toLocaleString()}
            </div>
          </div>
          {isPR && 'filesChanged' in activity && (
            <div className="text-xs text-gray-500">
              <span className="text-green-600">+{activity.additions}</span>
              {' '}
              <span className="text-red-600">-{activity.deletions}</span>
              {' '}
              {activity.filesChanged} files
            </div>
          )}
        </div>
      </div>

      {/* 파일 목록 */}
      <div className="border-b border-gray-200 bg-white">
        <div className="flex overflow-x-auto">
          {DUMMY_FILES.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelectedFile(file)}
              className={`px-4 py-2 text-sm border-b-2 transition-colors ${
                selectedFile?.path === file.path
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center gap-2">
                {file.status === 'added' && <span className="text-green-600">+</span>}
                {file.status === 'modified' && <span className="text-yellow-600">~</span>}
                {file.status === 'deleted' && <span className="text-red-600">-</span>}
                <span>{file.name}</span>
                {file.additions !== undefined && file.deletions !== undefined && (
                  <span className="text-xs text-gray-500">
                    <span className="text-green-600">+{file.additions}</span>
                    {' '}
                    <span className="text-red-600">-{file.deletions}</span>
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Diff View */}
      <div className="flex-1 overflow-auto font-mono text-sm">
        <table className="w-full border-collapse">
          <tbody>
            {DUMMY_CODE_LINES.map((line) => {
              const isSelected = selectedLineNumber === line.lineNumber;
              const bgColor =
                line.type === 'added'
                  ? 'bg-green-50'
                  : line.type === 'removed'
                  ? 'bg-red-50'
                  : 'bg-white';
              const borderColor = isSelected ? 'border-l-4 border-l-blue-600' : '';

              return (
                <tr
                  key={line.lineNumber}
                  onClick={() => onLineSelect(line.lineNumber)}
                  className={`${bgColor} ${borderColor} cursor-pointer hover:bg-opacity-80 transition-colors ${
                    isSelected ? 'bg-blue-50' : ''
                  }`}
                >
                  {/* 라인 넘버 */}
                  <td className="w-12 px-2 text-right text-gray-400 select-none border-r border-gray-200">
                    {line.lineNumber}
                  </td>
                  {/* +/- 아이콘 */}
                  <td className="w-8 px-2 text-center select-none">
                    {line.type === 'added' && <span className="text-green-600">+</span>}
                    {line.type === 'removed' && <span className="text-red-600">-</span>}
                    {line.type === 'context' && <span className="text-gray-300"> </span>}
                  </td>
                  {/* 코드 내용 */}
                  <td className="px-4 py-1">
                    <span className="flex items-center gap-2">
                      <span className={line.type === 'removed' ? 'text-red-700' : line.type === 'added' ? 'text-green-700' : 'text-gray-900'}>
                        {line.content || ' '}
                      </span>
                      {/* 협업 맥락 표시 */}
                      {(line.hasDiscussion || line.hasDecision || line.relatedTaskId) && (
                        <span className="flex items-center gap-1 text-xs">
                          {line.hasDiscussion && (
                            <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded" title="관련 논의 있음">
                              💬
                            </span>
                          )}
                          {line.hasDecision && (
                            <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded" title="결정 연결됨">
                              🟨
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}




