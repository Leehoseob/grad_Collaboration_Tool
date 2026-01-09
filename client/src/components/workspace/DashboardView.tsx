// 대시보드 화면 컴포넌트
// 역할에 따라 개인 대시보드 또는 팀 대시보드 표시

import { useState } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import MyDashboard from '../dashboard/MyDashboard';
import ProjectDashboard from '../dashboard/ProjectDashboard';

interface DashboardViewProps {
  workspaceId: string;
}

export default function DashboardView({ workspaceId }: DashboardViewProps) {
  const { currentUser } = useWorkspace();
  const [dashboardType, setDashboardType] = useState<'my' | 'project'>('my');

  // 역할에 따라 접근 가능한 대시보드 결정
  const canAccessProjectDashboard =
    currentUser?.role === 'lead' || currentUser?.role === 'manager';

  // member는 개인 대시보드만, lead/manager는 둘 다 가능
  const effectiveDashboardType = canAccessProjectDashboard ? dashboardType : 'my';

  return (
    <div className="h-full flex flex-col">
      {/* 대시보드 타입 선택 탭 (lead/manager만) */}
      {canAccessProjectDashboard && (
        <div className="border-b border-gray-200 bg-white">
          <div className="flex">
            <button
              onClick={() => setDashboardType('my')}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                effectiveDashboardType === 'my'
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              내 대시보드
            </button>
            <button
              onClick={() => setDashboardType('project')}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                effectiveDashboardType === 'project'
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              프로젝트 대시보드
            </button>
          </div>
        </div>
      )}

      {/* 대시보드 컨텐츠 */}
      <div className="flex-1 overflow-hidden">
        {effectiveDashboardType === 'my' ? (
          <MyDashboard workspaceId={workspaceId} />
        ) : (
          <ProjectDashboard workspaceId={workspaceId} />
        )}
      </div>
    </div>
  );
}

