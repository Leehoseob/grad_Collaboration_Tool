// 코드 협업 뷰 메인 컴포넌트
// 3단 레이아웃: 좌측(Activity List) / 중앙(Diff View) / 우측(Context Panel)

import { useState } from 'react';
import CodeActivityList from './CodeActivityList';
import CodeDiffView from './CodeDiffView';
import CodeContextPanel from './CodeContextPanel';
import { Commit, PullRequest } from '../../types/workspace';

interface CodeViewProps {
  workspaceId: string;
}

export default function CodeView({ workspaceId }: CodeViewProps) {
  const [selectedActivity, setSelectedActivity] = useState<Commit | PullRequest | null>(null);
  const [selectedLineNumber, setSelectedLineNumber] = useState<number | null>(null);

  return (
    <div className="h-full flex overflow-hidden bg-white">
      {/* 좌측: Code Activity List */}
      <div className="w-80 border-r border-gray-200 flex-shrink-0">
        <CodeActivityList
          workspaceId={workspaceId}
          onSelectActivity={setSelectedActivity}
          selectedActivityId={selectedActivity?.id || null}
        />
      </div>

      {/* 중앙: Code / Diff View */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <CodeDiffView
          activity={selectedActivity}
          onLineSelect={setSelectedLineNumber}
          selectedLineNumber={selectedLineNumber}
        />
      </div>

      {/* 우측: Discussion / Context Panel */}
      <div className="w-96 border-l border-gray-200 flex-shrink-0">
        <CodeContextPanel
          activity={selectedActivity}
          selectedLineNumber={selectedLineNumber}
        />
      </div>
    </div>
  );
}




