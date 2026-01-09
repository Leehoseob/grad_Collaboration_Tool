// 최상위 레이아웃 컴포넌트
// 3분할 구조: TopBar + MeetingBar(조건부) + (Sidebar + MainWorkspace + ContextPanel + MeetingPanel(조건부))
// ContextPanel은 항상 표시
// Meeting Bar는 미팅 중일 때만 표시
// Meeting Panel은 확장 시 우측에 표시 (메인 워크스페이스는 계속 사용 가능)

import { ReactNode } from 'react';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import MainWorkspace from './MainWorkspace';
import ContextPanel from './ContextPanel';
import MeetingBar from '../meeting/MeetingBar';
import MeetingPanel from '../meeting/MeetingPanel';
import { useWorkspace } from '../../contexts/WorkspaceContext';

interface AppLayoutProps {
  children?: ReactNode; // 필요시 확장용
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { meeting, setMeeting, currentMode } = useWorkspace();

  // 미팅 종료 핸들러
  const handleLeaveMeeting = () => {
    setMeeting({ isActive: false, title: '', duration: 60, panelOpen: false });
  };

  // Meeting Panel 확장/닫기 핸들러
  const handleExpandMeeting = () => {
    setMeeting({ ...meeting, panelOpen: true });
  };

  const handleCloseMeetingPanel = () => {
    setMeeting({ ...meeting, panelOpen: false });
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* 상단 바 - 항상 표시 */}
      <TopBar />

      {/* Meeting Bar - 미팅 중일 때만 표시 */}
      {meeting.isActive && (
        <MeetingBar
          title={meeting.title}
          duration={meeting.duration}
          participantCount={3} // 더미 데이터
          onLeave={handleLeaveMeeting}
          onExpand={handleExpandMeeting}
        />
      )}

      {/* 메인 영역 - 3분할 레이아웃 (절대 변경 금지) */}
      <div className="flex-1 flex overflow-hidden">
        {/* 좌측: Sidebar */}
        <Sidebar />

        {/* 중앙: Main Workspace (미팅 중에도 계속 사용 가능) */}
        <MainWorkspace />

        {/* 우측: Context Panel (Code 모드가 아닐 때만 표시 - Code 모드는 자체 패널 사용) */}
        {currentMode !== 'code' && <ContextPanel />}

        {/* Meeting Panel - 확장 시 우측에 표시 */}
        {meeting.isActive && meeting.panelOpen && (
          <MeetingPanel
            title={meeting.title}
            duration={meeting.duration}
            onClose={handleCloseMeetingPanel}
            onLeave={handleLeaveMeeting}
          />
        )}
      </div>

      {/* 필요시 children 렌더링 (현재는 사용 안 함) */}
      {children}
    </div>
  );
}

