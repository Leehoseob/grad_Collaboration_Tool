// 미팅 패널 컴포넌트
// 확장 시 표시되는 사이드 패널 또는 모달
// 외부 SDK (Agora / Daily / LiveKit) 통합용 플레이스홀더
// 실제 WebRTC 로직은 구현하지 않음

import { useState } from 'react';

interface MeetingPanelProps {
  title: string;
  duration: number; // 분 단위
  onClose: () => void;
  onLeave: () => void;
}

export default function MeetingPanel({
  title,
  duration,
  onClose,
  onLeave,
}: MeetingPanelProps) {
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [screenShareOn, setScreenShareOn] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // 초 단위

  // 더미 참가자 목록
  const participants = [
    { id: '1', name: 'You', isYou: true },
    { id: '2', name: 'John Doe', isYou: false },
    { id: '3', name: 'Jane Smith', isYou: false },
  ];

  // 시간 포맷팅
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed right-0 top-0 bottom-0 w-96 bg-gray-900 text-white shadow-2xl z-40 flex flex-col">
      {/* 헤더 */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-gray-400">⏱️ {formatTime(elapsedTime)}</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
          title="Close panel"
        >
          ✕
        </button>
      </div>

      {/* 비디오 그리드 영역 */}
      <div className="flex-1 p-4 overflow-y-auto">
        {/* 미팅 요약 섹션 */}
        <div className="mb-6 pb-4 border-b border-gray-700">
          <h4 className="text-sm font-semibold text-white mb-3">미팅 요약</h4>
          
          {/* 생성된 Tasks */}
          <div className="mb-3">
            <div className="text-xs text-gray-400 mb-2">생성된 태스크:</div>
            <div className="space-y-1">
              <div className="text-xs text-white bg-gray-800 px-2 py-1 rounded">
                ✅ UI 뼈대 구현
              </div>
              <div className="text-xs text-white bg-gray-800 px-2 py-1 rounded">
                ✅ 문서 화면 구현
              </div>
            </div>
          </div>

          {/* 생성된 Docs */}
          <div>
            <div className="text-xs text-gray-400 mb-2">생성된 문서:</div>
            <div className="space-y-1">
              <div className="text-xs text-white bg-gray-800 px-2 py-1 rounded">
                📄 프로젝트 개요
              </div>
              <div className="text-xs text-white bg-gray-800 px-2 py-1 rounded">
                📄 회의록 - 2024.01.15
              </div>
            </div>
          </div>
        </div>

        {/* 비디오 그리드 */}
        <div className="space-y-4">
          {participants.map((participant) => (
            <div
              key={participant.id}
              className="bg-gray-800 rounded-lg p-4 border-2 border-gray-700"
            >
              {/* 비디오 플레이스홀더 */}
              <div className="aspect-video bg-gray-700 rounded flex items-center justify-center mb-3">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-2xl text-gray-400">
                      {participant.name[0].toUpperCase()}
                    </span>
                  </div>
                  <p className="text-white text-sm font-medium">{participant.name}</p>
                  {participant.isYou && (
                    <span className="text-xs text-gray-400">(You)</span>
                  )}
                </div>
              </div>

              {/* 마이크 상태 */}
              <div className="flex items-center justify-between text-xs">
                <span className={micOn && participant.isYou ? 'text-green-400' : 'text-gray-500'}>
                  {micOn && participant.isYou ? '🎤 On' : '🔇 Off'}
                </span>
                <span className={cameraOn && participant.isYou ? 'text-green-400' : 'text-gray-500'}>
                  {cameraOn && participant.isYou ? '📹 On' : '📷 Off'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 컨트롤 바 */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-3">
        <div className="flex items-center justify-center gap-3 mb-3">
          {/* 마이크 토글 */}
          <button
            onClick={() => setMicOn(!micOn)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              micOn
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
            title={micOn ? 'Mute' : 'Unmute'}
          >
            {micOn ? '🎤' : '🔇'}
          </button>

          {/* 카메라 토글 */}
          <button
            onClick={() => setCameraOn(!cameraOn)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              cameraOn
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
            title={cameraOn ? 'Turn off camera' : 'Turn on camera'}
          >
            {cameraOn ? '📹' : '📷'}
          </button>

          {/* 화면 공유 토글 */}
          <button
            onClick={() => setScreenShareOn(!screenShareOn)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              screenShareOn
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
            title={screenShareOn ? 'Stop sharing' : 'Share screen'}
          >
            {screenShareOn ? '🖥️' : '📺'}
          </button>
        </div>

        {/* 나가기 버튼 */}
        <button
          onClick={onLeave}
          className="w-full px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
        >
          미팅 나가기
        </button>

        {/* SDK 통합 안내 */}
        <p className="mt-3 text-xs text-center text-gray-500">
          SDK-integrated placeholder (Agora / Daily / LiveKit)
        </p>
      </div>
    </div>
  );
}

