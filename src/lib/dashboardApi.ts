import { apiFetch } from './api';
import type { User } from './auth';
import type { Project, Notification } from './store';

export async function fetchMe(): Promise<{ user: User | null; needsOnboarding?: boolean }> {
  return apiFetch('/api/auth/me');
}
export async function completeOnboarding(body: { name?: string; role: User['role'] }) {
  return apiFetch<{ user: User }>('/api/auth/onboarding', { method: 'POST', body: JSON.stringify(body) });
}

export async function fetchDashboard(): Promise<{ projects: Project[] }> {
  return apiFetch('/api/dashboard');
}
export async function fetchStudents(): Promise<{ students: { id: string; email: string; name: string }[] }> {
  return apiFetch('/api/students');
}

// Projects
export async function createProject(b: { title: string; description: string; deadline: string }) {
  return apiFetch<{ project: Project }>('/api/projects', { method: 'POST', body: JSON.stringify(b) });
}
export async function updateProject(id: string, b: Record<string, unknown>) {
  return apiFetch<{ project: Project }>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(b) });
}
export async function deleteProject(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/projects/${id}`, { method: 'DELETE' });
}

// Groups
export async function createGroup(projectId: string, name: string) {
  return apiFetch<{ group: unknown }>(`/api/projects/${projectId}/groups`, { method: 'POST', body: JSON.stringify({ name }) });
}
export async function deleteGroup(id: string) {
  return apiFetch(`/api/groups/${id}`, { method: 'DELETE' });
}
export async function addGroupMember(groupId: string, studentId: string) {
  return apiFetch(`/api/groups/${groupId}/members`, { method: 'POST', body: JSON.stringify({ studentId }) });
}
export async function removeGroupMember(groupId: string, studentId: string) {
  return apiFetch(`/api/groups/${groupId}/members/${studentId}`, { method: 'DELETE' });
}

// Milestones
export async function createMilestone(projectId: string, b: { title: string; deadline?: string; sort_order?: number }) {
  return apiFetch(`/api/projects/${projectId}/milestones`, { method: 'POST', body: JSON.stringify(b) });
}
export async function deleteMilestone(id: string) {
  return apiFetch(`/api/milestones/${id}`, { method: 'DELETE' });
}

// Tasks
export async function createTask(b: { projectId: string; groupId: string; milestoneId?: string; assignedTo?: string; title: string; description?: string }) {
  return apiFetch<{ task: unknown }>('/api/tasks', { method: 'POST', body: JSON.stringify(b) });
}
export async function patchTask(id: string, b: Record<string, unknown>) {
  return apiFetch(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(b) });
}
export async function deleteTask(id: string) {
  return apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
}

// Submissions
export async function createSubmission(b: { projectId: string; groupId: string; title: string; fileUrl?: string; linkUrl?: string }) {
  return apiFetch(`/api/submissions`, { method: 'POST', body: JSON.stringify(b) });
}
export async function reviewSubmission(id: string, b: { feedback?: string; grade?: number; status?: string }) {
  return apiFetch(`/api/submissions/${id}`, { method: 'PATCH', body: JSON.stringify(b) });
}

// Announcements
export async function postAnnouncement(b: { projectId: string; title: string; content?: string }) {
  return apiFetch(`/api/announcements`, { method: 'POST', body: JSON.stringify(b) });
}

// Notifications
export async function fetchNotifications(): Promise<{ notifications: Notification[] }> {
  return apiFetch('/api/notifications');
}
export async function markNotificationsRead() {
  return apiFetch('/api/notifications/read', { method: 'PATCH' });
}
