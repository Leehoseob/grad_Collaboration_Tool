// 워크스페이스 상태 관리 Context
// 간단한 상태만 관리 (나중에 Zustand로 대체 가능)

import { createContext, useContext, useState, ReactNode } from 'react';
import { WorkspaceMode, ContextTab, Workspace, SelectedTarget, User, UserRole } from '../types/workspace';

interface MeetingState {
  isActive: boolean;
  title: string;
  duration: number; // 분 단위
  panelOpen: boolean; // Meeting Panel 열림/닫힘 상태
}

interface WorkspaceContextType {
  // 워크스페이스
  workspaces: Workspace[];
  setWorkspaces: (workspaces: Workspace[]) => void;
  currentWorkspace: Workspace | null;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  
  // 사용자 정보
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  
  // 모드 전환
  currentMode: WorkspaceMode;
  setCurrentMode: (mode: WorkspaceMode) => void;
  
  // 선택된 대상 (ContextPanel이 반응할 대상)
  selectedTarget: SelectedTarget;
  setSelectedTarget: (target: SelectedTarget) => void;
  
  // Context Panel
  contextTab: ContextTab;
  setContextTab: (tab: ContextTab) => void;
  
  // Meeting
  meeting: MeetingState;
  setMeeting: (meeting: MeetingState) => void;
  meetingModalOpen: boolean;
  setMeetingModalOpen: (open: boolean) => void;
  
  // Meeting Summary Panel
  meetingSummaryOpen: boolean;
  setMeetingSummaryOpen: (open: boolean) => void;
  selectedMeetingId: string | null;
  setSelectedMeetingId: (id: string | null) => void;
  highlightedTaskId: string | null; // Meeting Summary에서 하이라이트할 태스크
  setHighlightedTaskId: (id: string | null) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  // 더미 사용자 (실제로는 로그인 후 설정)
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: 'user-1',
    name: '김철수',
    email: 'kim@example.com',
    role: 'lead', // 테스트용: member / lead / manager 변경 가능
  });
  const [currentMode, setCurrentMode] = useState<WorkspaceMode>('dashboard');
  const [selectedTarget, setSelectedTarget] = useState<SelectedTarget>(null);
  const [contextTab, setContextTab] = useState<ContextTab>('comments');
  const [meeting, setMeeting] = useState<MeetingState>({
    isActive: false,
    title: '',
    duration: 60,
    panelOpen: false,
  });
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [meetingSummaryOpen, setMeetingSummaryOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        setWorkspaces,
        currentWorkspace,
        setCurrentWorkspace,
        currentUser,
        setCurrentUser,
        currentMode,
        setCurrentMode,
        selectedTarget,
        setSelectedTarget,
        contextTab,
        setContextTab,
        meeting,
        setMeeting,
        meetingModalOpen,
        setMeetingModalOpen,
        meetingSummaryOpen,
        setMeetingSummaryOpen,
        selectedMeetingId,
        setSelectedMeetingId,
        highlightedTaskId,
        setHighlightedTaskId,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

