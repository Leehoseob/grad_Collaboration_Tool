// 미팅 바 컴포넌트
// 미팅이 활성화되면 상단에 지속적으로 표시되는 수평 바
// 미팅 중에도 메인 워크스페이스가 계속 사용 가능하도록 함

import { useState } from 'react';

interface MeetingBarProps {
  title: string;
  duration: number; // 분 단위
  participantCount: number;
  onLeave: () => void;
  onExpand: () => void;
}

export default function MeetingBar({
  title,
  duration,
  participantCount,
  onLeave,
  onExpand,
}: MeetingBarProps) {
  const [micOn, setMicOn] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // 초 단위

  // 시간 포맷팅
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-12 bg-blue-600 text-white flex items-center justify-between px-4 shadow-md">
      {/* 좌측: 미팅 정보 */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">미팅 중</span>
        </div>
        <span className="text-sm">{title}</span>
        <span className="text-xs text-blue-200">
          참가자 {participantCount}명
        </span>
        <span className="text-xs text-blue-200">⏱️ {formatTime(elapsedTime)}</span>
      </div>

      {/* 우측: 컨트롤 */}
      <div className="flex items-center gap-2">
        {/* 마이크 토글 */}
        <button
          onClick={() => setMicOn(!micOn)}
          className={`p-2 rounded-md transition-colors ${
            micOn ? 'hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'
          }`}
          title={micOn ? 'Mute mic' : 'Unmute mic'}
        >
          {micOn ? '🎤' : '🔇'}
        </button>

        {/* 음소거 토글 */}
        <button
          onClick={() => setMuted(!muted)}
          className={`p-2 rounded-md transition-colors ${
            !muted ? 'hover:bg-blue-700' : 'bg-yellow-600 hover:bg-yellow-700'
          }`}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔕' : '🔊'}
        </button>

        {/* 확장 버튼 */}
        <button
          onClick={onExpand}
          className="px-3 py-1.5 text-sm bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
        >
          확장
        </button>

        {/* 나가기 버튼 */}
        <button
          onClick={onLeave}
          className="px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 rounded-md transition-colors"
        >
          나가기
        </button>
      </div>
    </div>
  );
}

