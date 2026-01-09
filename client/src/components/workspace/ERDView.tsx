// ERD 화면 컴포넌트 (Coming Soon)
// 아직 구현되지 않은 기능

interface ERDViewProps {
  workspaceId: string;
}

export default function ERDView({ workspaceId }: ERDViewProps) {
  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-6xl mb-4">🗄️</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">ERD</h3>
        <p className="text-gray-500 mb-4">이 기능은 준비 중입니다.</p>
        <div className="inline-block px-4 py-2 bg-gray-200 text-gray-600 rounded-md text-sm">
          Coming Soon
        </div>
      </div>
    </div>
  );
}




