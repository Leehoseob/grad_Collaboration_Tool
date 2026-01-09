// 상단 바 컴포넌트
// 프로젝트 이름, 화면 탭, Start Meeting 버튼, 검색창, 사용자 메뉴

import { useState } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { useAuthStore } from '../../store/authStore';
import MeetingModal from '../meeting/MeetingModal';

export default function TopBar() {
  const {
    currentWorkspace,
    currentMode,
    setCurrentMode,
    meetingModalOpen,
    setMeetingModalOpen,
    meeting,
    setMeeting,
  } = useWorkspace();
  const { user, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');

  // 미팅 시작 핸들러
  const handleStartMeeting = (title: string, duration: number) => {
    setMeeting({ isActive: true, title, duration, panelOpen: false });
    setMeetingModalOpen(false);
  };

  // 화면 탭 목록 (MainWorkspace의 Mode Tabs와 동일)
  const screenTabs = [
    { mode: 'docs' as const, label: '문서' },
    { mode: 'tasks' as const, label: '태스크' },
    { mode: 'whiteboard' as const, label: '화이트보드' },
    { mode: 'code' as const, label: '코드' },
    { mode: 'diagram' as const, label: '다이어그램', disabled: true },
    { mode: 'erd' as const, label: 'ERD', disabled: true },
    { mode: 'timeline' as const, label: '타임라인', disabled: true },
  ];

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm">
      {/* 좌측: 프로젝트 이름 + 화면 탭 */}
      <div className="flex items-center gap-6">
        <h1 className="text-lg font-semibold text-gray-900">
          {currentWorkspace?.name || '워크스페이스를 선택하세요'}
        </h1>
        
        {/* 화면 탭 */}
        <div className="flex items-center gap-1">
          {screenTabs.map((tab) => (
            <button
              key={tab.mode}
              onClick={() => !tab.disabled && setCurrentMode(tab.mode)}
              disabled={tab.disabled}
              className={`px-3 py-1.5 text-sm font-medium transition-colors rounded-md ${
                currentMode === tab.mode
                  ? 'bg-gray-100 text-gray-900'
                  : tab.disabled
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 우측: Start Meeting 버튼 + 검색창 + 사용자 정보 */}
      <div className="flex items-center gap-4">
        {/* 미팅 시작 버튼 */}
        <button
          onClick={() => setMeetingModalOpen(true)}
          className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
        >
          미팅 시작
        </button>

        {/* 검색창 (UI만) */}
        <div className="relative">
          <input
            type="text"
            placeholder="검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64 px-3 py-1.5 pl-9 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg
            className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* 사용자 메뉴 */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-medium text-gray-700">
              {user.name[0]}
            </div>
            <button
              onClick={logout}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            >
              로그아웃
            </button>
          </div>
        )}
      </div>

      {/* Meeting Modal */}
      <MeetingModal
        isOpen={meetingModalOpen}
        onClose={() => setMeetingModalOpen(false)}
        onStart={handleStartMeeting}
      />
    </header>
  );
}

