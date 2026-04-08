export interface Member { id: string; name: string; email: string; }

export interface Group {
  id: string;
  project_id: string;
  name: string;
  members: Member[];
  tasks: Task[];
  submissions: Submission[];
  progress: number;
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  deadline: string | null;
  sort_order: number;
}

export type TaskStatus = 'not_started' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  project_id: string;
  group_id: string;
  milestone_id: string | null;
  assigned_to: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  created_at: string;
}

export interface Submission {
  id: string;
  project_id: string;
  group_id: string;
  submitted_by: string;
  title: string;
  file_url: string | null;
  link_url: string | null;
  feedback: string | null;
  grade: number | null;
  status: 'pending' | 'reviewed' | 'graded';
  created_at: string;
  /** Present when loaded from API (teacher dashboard) */
  submitter?: Member;
}

export interface Announcement {
  id: string;
  project_id: string;
  author_id: string;
  title: string;
  content: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  message: string;
  is_read: boolean;
  related_id: string | null;
  created_at: string;
}

export interface ProjectStats {
  totalTasks: number;
  completedTasks: number;
  progress: number;
  totalSubmissions: number;
  pendingSubmissions: number;
}

export interface Project {
  id: string;
  teacher_id: string;
  title: string;
  description: string;
  deadline: string;
  created_at: string;
  groups: Group[];
  milestones: Milestone[];
  announcements: Announcement[];
  stats: ProjectStats;
}

export function getDeadlineInfo(deadline: string) {
  const now = new Date();
  const dl = new Date(deadline);
  const daysLeft = Math.ceil((dl.getTime() - now.getTime()) / 86400000);
  if (daysLeft < 0) return { daysLeft, urgency: 'overdue' as const };
  if (daysLeft <= 7) return { daysLeft, urgency: 'critical' as const };
  if (daysLeft <= 21) return { daysLeft, urgency: 'warning' as const };
  return { daysLeft, urgency: 'safe' as const };
}

export function statusLabel(s: TaskStatus) {
  return s === 'not_started' ? 'Not Started' : s === 'in_progress' ? 'In Progress' : 'Completed';
}

export function statusColor(s: TaskStatus) {
  return s === 'completed' ? 'text-emerald-600 bg-emerald-50' : s === 'in_progress' ? 'text-amber-600 bg-amber-50' : 'text-slate-500 bg-slate-100';
}
