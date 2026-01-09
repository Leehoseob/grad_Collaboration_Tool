// 새로운 UI 뼈대 구조를 사용하는 WorkspacePage
// WorkspaceProvider로 감싸서 Context 사용

import { WorkspaceProvider } from '../contexts/WorkspaceContext';
import AppLayout from '../components/layout/AppLayout';

export default function WorkspacePage() {
  return (
    <WorkspaceProvider>
      <AppLayout />
    </WorkspaceProvider>
  );
}

