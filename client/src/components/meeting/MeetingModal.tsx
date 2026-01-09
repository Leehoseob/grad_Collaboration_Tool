// 미팅 시작 모달 컴포넌트
// 미팅 제목, 시간 선택, Start 버튼

import { useState } from 'react';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (title: string, duration: number) => void;
}

export default function MeetingModal({ isOpen, onClose, onStart }: MeetingModalProps) {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60); // 기본 1시간 (분 단위)

  if (!isOpen) return null;

  const handleStart = () => {
    if (!title.trim()) {
      alert('미팅 제목을 입력해주세요.');
      return;
    }
    onStart(title, duration);
    setTitle('');
    setDuration(60);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">미팅 시작</h2>

        {/* 미팅 제목 */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            미팅 제목
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter meeting title..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        {/* 시간 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            시간
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 30, label: '30m' },
              { value: 60, label: '1h' },
              { value: 120, label: '2h' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setDuration(option.value)}
                className={`px-4 py-2 rounded-md border transition-colors ${
                  duration === option.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleStart}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
          >
            시작
          </button>
        </div>
      </div>
    </div>
  );
}

