// 워크스페이스 관련 타입 정의

export type WorkspaceMode = 'dashboard' | 'docs' | 'tasks' | 'whiteboard' | 'diagram' | 'erd' | 'timeline' | 'code';

export type ContextTab = 'comments' | 'ai' | 'activity' | 'meeting-summary' | 'decision';

// 사용자 역할
export type UserRole = 'member' | 'lead' | 'manager';

// 사용자 정보
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole; // 현재 워크스페이스에서의 역할
}

// 선택된 대상 타입 (ContextPanel이 반응할 대상)
export type SelectedTarget = 
  | { type: 'document'; id: string; data: Document }
  | { type: 'task'; id: string; data: Task }
  | { type: 'decision'; id: string; data: Decision }
  | { type: 'whiteboard-shape'; id: string; data: any }
  | null;

export interface Workspace {
  id: string;
  name: string;
  description?: string;
}

// 미팅 컨텍스트 정보
export interface MeetingContext {
  meetingId: string;
  meetingTitle: string;
  speakerName: string;
  timestamp: string; // 미팅 내 발언 시점
}

export interface Document {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  // 컨텍스트 정보
  sourceMeeting?: MeetingContext;
  relatedTaskIds?: string[]; // 관련 태스크 ID 목록
  decisionId?: string; // 이 문서가 설명하는 결정
}

// Meeting Summary 정보
export interface MeetingSummary {
  id: string;
  title: string;
  startTime: string;
  endTime?: string;
  participants: string[];
  // 핵심 논의 요약
  keyPoints: string[];
  // 결과물
  createdTasks: Task[];
  createdDecisions: Decision[];
}

// Decision (결정) - 1급 객체
export interface Decision {
  id: string;
  title: string;
  content: string; // 결정 내용
  sourceMeetingId: string;
  sourceMeetingTitle: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected'; // 결정 상태
  requestedBy?: string; // 결정 요청자 ID
  requestedByName?: string; // 결정 요청자 이름
  // 연결된 항목들
  relatedTaskIds: string[];
  relatedDocIds: string[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'doing' | 'done';
  priority?: 'low' | 'medium' | 'high';
  assigneeId?: string;
  assigneeName?: string;
  reviewerId?: string; // 리뷰어 ID
  reviewerName?: string; // 리뷰어 이름
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  // 컨텍스트 정보
  sourceMeeting?: MeetingContext;
  decisionId?: string; // 이 태스크가 기반한 결정
  isBlocked?: boolean; // 막힌 작업 여부
  blockerReason?: string; // 막힌 이유
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  mentions?: string[];
}

export interface Activity {
  id: string;
  type: 'document_created' | 'task_created' | 'comment_added' | 'member_joined';
  userId: string;
  userName: string;
  targetId?: string;
  targetName?: string;
  createdAt: string;
}

// ============================================
// Code Collaboration Types (GitHub 스타일)
// ============================================

// Commit 정보
export interface Commit {
  id: string;
  hash: string; // 짧은 해시 (예: "a1b2c3d")
  message: string;
  author: string;
  authorAvatar?: string;
  createdAt: string;
  // 협업 맥락
  relatedTaskId?: string;
  relatedTaskTitle?: string;
  sourceMeetingId?: string;
  sourceMeetingTitle?: string;
  decisionId?: string;
  decisionTitle?: string;
}

// Pull Request 정보
export interface PullRequest {
  id: string;
  number: number;
  title: string;
  description?: string;
  author: string;
  authorAvatar?: string;
  status: 'open' | 'review' | 'merged' | 'closed';
  createdAt: string;
  updatedAt: string;
  // 협업 맥락
  relatedTaskId?: string;
  relatedTaskTitle?: string;
  sourceMeetingId?: string;
  sourceMeetingTitle?: string;
  decisionId?: string;
  decisionTitle?: string;
  // 통계
  filesChanged: number;
  additions: number;
  deletions: number;
}

// 코드 파일 정보
export interface CodeFile {
  path: string;
  name: string;
  type: 'file' | 'directory';
  status?: 'added' | 'modified' | 'deleted' | 'renamed';
  additions?: number;
  deletions?: number;
}

// 코드 라인 정보
export interface CodeLine {
  lineNumber: number;
  content: string;
  type: 'added' | 'removed' | 'context';
  // 협업 맥락
  hasDiscussion?: boolean;
  hasDecision?: boolean;
  relatedTaskId?: string;
}

// 코드 리뷰 코멘트
export interface CodeReviewComment {
  id: string;
  lineNumber: number;
  content: string;
  author: string;
  authorAvatar?: string;
  createdAt: string;
  // 협업 맥락
  relatedTaskId?: string;
  relatedDecisionId?: string;
}

