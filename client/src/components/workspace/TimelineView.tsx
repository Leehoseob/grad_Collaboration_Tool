// 타임라인 화면 컴포넌트
// 세로 타임라인 플레이스홀더

interface TimelineViewProps {
  workspaceId: string;
}

// 더미 타임라인 데이터
const DUMMY_TIMELINE_EVENTS = [
  {
    id: '1',
    date: '2024-01-15',
    title: '프로젝트 시작',
    description: '프로젝트 초기 설정 완료',
    type: 'milestone',
  },
  {
    id: '2',
    date: '2024-01-20',
    title: 'UI 뼈대 완성',
    description: '레이아웃 구조 구현 완료',
    type: 'event',
  },
  {
    id: '3',
    date: '2024-01-25',
    title: '문서 기능 추가',
    description: 'Docs 모드 구현',
    type: 'event',
  },
  {
    id: '4',
    date: '2024-02-01',
    title: '태스크 기능 추가',
    description: 'Kanban 보드 구현',
    type: 'event',
  },
];

export default function TimelineView({ workspaceId }: TimelineViewProps) {
  return (
    <div className="h-full overflow-y-auto p-8 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">타임라인</h1>

        {/* 세로 타임라인 */}
        <div className="relative">
          {/* 타임라인 라인 */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>

          {/* 타임라인 이벤트들 */}
          <div className="space-y-8">
            {DUMMY_TIMELINE_EVENTS.map((event, index) => (
              <div key={event.id} className="relative flex items-start gap-4">
                {/* 타임라인 점 */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className={`w-4 h-4 rounded-full border-2 ${
                      event.type === 'milestone'
                        ? 'bg-blue-500 border-blue-600'
                        : 'bg-white border-gray-400'
                    }`}
                  ></div>
                </div>

                {/* 이벤트 내용 */}
                <div className="flex-1 pt-0.5">
                  <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{event.title}</h3>
                      <span className="text-xs text-gray-500">{event.date}</span>
                    </div>
                    <p className="text-sm text-gray-600">{event.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

