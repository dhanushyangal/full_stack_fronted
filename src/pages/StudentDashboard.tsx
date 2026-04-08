import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, CheckCircle, Circle, Clock, AlertTriangle, Upload, Send, FileText, ListTodo, Briefcase, Users, Megaphone, Bell, Link2, ExternalLink } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDeadlineInfo, statusLabel, statusColor, type TaskStatus } from '@/lib/store';
import { useAuth } from '@/contexts/AuthContext';
import * as api from '@/lib/dashboardApi';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

export default function StudentDashboard() {
  const section = useLocation().hash.replace('#', '') || '';
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: dash, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: api.fetchDashboard, refetchInterval: 5000 });
  const { data: notifRes } = useQuery({ queryKey: ['notifications'], queryFn: api.fetchNotifications, refetchInterval: 10000 });
  const projects = dash?.projects ?? [];
  const notifications = notifRes?.notifications ?? [];
  const unreadCount = notifications.filter(n => !n.is_read).length;
  const inv = () => qc.invalidateQueries({ queryKey: ['dashboard'] });

  // Submit form
  const [subProjectId, setSubProjectId] = useState('');
  const [subGroupId, setSubGroupId] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [subFileUrl, setSubFileUrl] = useState('');
  const [subLinkUrl, setSubLinkUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const mutUpdateTask = useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => api.patchTask(id, { status }), onSuccess: inv });
  const mutSubmit = useMutation({
    mutationFn: (b: Parameters<typeof api.createSubmission>[0]) => api.createSubmission(b),
    onSuccess: () => {
      inv();
      setSubTitle('');
      setSubFileUrl('');
      setSubLinkUrl('');
      setSubmitted(true);
      toast.success('Submission sent. Your teacher will review it.');
      setTimeout(() => setSubmitted(false), 3000);
    },
    onError: (err: Error) => toast.error(err.message || 'Could not submit'),
  });
  const mutMarkRead = useMutation({ mutationFn: api.markNotificationsRead, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });

  const selectedSubProject = projects.find((p) => p.id === subProjectId);
  const subGroups = useMemo(
    () => selectedSubProject?.groups.filter((g) => g.members.some((m) => m?.id === user?.id)) ?? [],
    [selectedSubProject, user?.id]
  );

  useEffect(() => {
    if (!subProjectId) {
      setSubGroupId('');
      return;
    }
    if (subGroups.length === 1) {
      setSubGroupId(subGroups[0].id);
      return;
    }
    setSubGroupId((prev) => (prev && subGroups.some((g) => g.id === prev) ? prev : ''));
  }, [subProjectId, subGroups]);

  if (isLoading && !dash) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;

  const myGroups = projects.flatMap((p) => p.groups.filter((g) => g.members.some((m) => m?.id === user?.id)));
  const myTasks = projects.flatMap((p) =>
    p.groups.flatMap((g) =>
      g.tasks.filter((t) => t.assigned_to === user?.id || g.members.some((m) => m?.id === user?.id))
    )
  );
  const totalTasks = myTasks.length;
  const completedTasks = myTasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = myTasks.filter(t => t.status === 'in_progress').length;
  const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const allAnns = projects.flatMap(p => p.announcements.map(a => ({ ...a, projectTitle: p.title })));
  const allSubs = projects.flatMap(p => p.groups.flatMap(g => g.submissions.filter(s => s.submitted_by === user?.id).map(s => ({ ...s, projectTitle: p.title, groupName: g.name }))));

  const StatusIcon = ({ s }: { s: TaskStatus }) => s === 'completed' ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : s === 'in_progress' ? <Clock className="h-4 w-4 text-amber-500" /> : <Circle className="h-4 w-4 text-slate-400" />;

  const DeadlineBadge = ({ deadline }: { deadline: string }) => {
    const { daysLeft, urgency } = getDeadlineInfo(deadline);
    const c = { overdue: 'text-red-600 bg-red-50', critical: 'text-red-600 bg-red-50', warning: 'text-amber-600 bg-amber-50', safe: 'text-emerald-600 bg-emerald-50' };
    const Icon = urgency === 'safe' ? CheckCircle : urgency === 'warning' ? Clock : AlertTriangle;
    return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${c[urgency]}`}><Icon className="h-3 w-3" />{daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}</span>;
  };

  return (
    <div className="space-y-6">
      {/* ═══ DASHBOARD ═══ */}
      {(section === '' || section === 'dashboard') && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Student Dashboard</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border bg-background p-5 shadow-sm"><p className="text-3xl font-bold">{projects.length}</p><p className="mt-1 text-sm text-muted-foreground">Projects</p></div>
            <div className="rounded-2xl border bg-background p-5 shadow-sm"><p className="text-3xl font-bold">{completedTasks}/{totalTasks}</p><p className="mt-1 text-sm text-muted-foreground">Tasks Done</p></div>
            <div className="rounded-2xl border bg-background p-5 shadow-sm"><p className="text-3xl font-bold">{inProgressTasks}</p><p className="mt-1 text-sm text-muted-foreground">In Progress</p></div>
            <div className="rounded-2xl border bg-background p-5 shadow-sm"><p className="text-3xl font-bold">{allSubs.length}</p><p className="mt-1 text-sm text-muted-foreground">Submissions</p></div>
          </div>
          <div className="rounded-xl border bg-background p-5 shadow-sm">
            <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">Overall Progress</span><span className="font-semibold">{progress}%</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} /></div>
            <p className="mt-2 text-sm text-muted-foreground">{progress >= 80 ? 'Excellent work!' : progress >= 40 ? 'Good progress — keep going.' : totalTasks ? 'Behind schedule — prioritize tasks.' : 'No tasks assigned yet.'}</p>
          </div>
          {projects.slice(0, 3).map(p => (
            <div key={p.id} className="rounded-xl border bg-background p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2"><h3 className="font-semibold">{p.title}</h3><DeadlineBadge deadline={p.deadline} /></div>
              <p className="text-sm text-muted-foreground mb-2">{p.description || 'No description'}</p>
              <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary/70 transition-all" style={{ width: `${p.stats.progress}%` }} /></div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ MY PROJECTS ═══ */}
      {section === 'projects' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">My Projects</h1>
          {projects.length ? projects.map(p => (
            <div key={p.id} className="rounded-xl border bg-background p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2"><h2 className="text-lg font-semibold">{p.title}</h2><DeadlineBadge deadline={p.deadline} /></div>
              {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {p.deadline}</span>
                <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {p.groups.length} groups</span>
              </div>
              {p.milestones.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Milestones</p>
                  <div className="flex flex-wrap gap-2">{p.milestones.map(ms => <span key={ms.id} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium">{ms.title}{ms.deadline && ` · ${ms.deadline}`}</span>)}</div>
                </div>
              )}
              {myGroups.filter(g => g.project_id === p.id).map(g => (
                <div key={g.id} className="border-t pt-3">
                  <p className="text-sm font-medium mb-1">Group: {g.name}</p>
                  <p className="text-xs text-muted-foreground">Members: {g.members.map(m => m.name).join(', ')}</p>
                  <div className="mt-2 mb-1 flex justify-between text-xs"><span>Progress</span><span className="font-medium">{g.progress}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary/70 transition-all" style={{ width: `${g.progress}%` }} /></div>
                </div>
              ))}
            </div>
          )) : <Empty icon={Briefcase} title="No projects assigned" sub="Your teacher will add you to a project." />}
        </div>
      )}

      {/* ═══ TASKS ═══ */}
      {section === 'tasks' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">My Tasks</h1>
          <div className="rounded-xl border bg-background p-5 shadow-sm">
            <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">Completion</span><span className="font-semibold">{completedTasks}/{totalTasks} ({progress}%)</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
          {['not_started', 'in_progress', 'completed'].map(status => {
            const filtered = myTasks.filter(t => t.status === status);
            if (!filtered.length) return null;
            return (
              <div key={status}>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{statusLabel(status as TaskStatus)} ({filtered.length})</h3>
                <div className="space-y-2">
                  {filtered.map(t => (
                    <div key={t.id} className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <StatusIcon s={t.status as TaskStatus} />
                        <div className="min-w-0"><p className="text-sm font-medium truncate">{t.title}</p>{t.description && <p className="text-xs text-muted-foreground truncate">{t.description}</p>}</div>
                      </div>
                      <Select value={t.status} onValueChange={v => mutUpdateTask.mutate({ id: t.id, status: v })}>
                        <SelectTrigger className="w-[140px] h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {!myTasks.length && <Empty icon={ListTodo} title="No tasks yet" sub="Tasks assigned by your teacher will appear here." />}
        </div>
      )}

      {/* ═══ SUBMIT WORK ═══ */}
      {section === 'submit' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Submit Work</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Paste a share link to your file (Google Drive, OneDrive, etc.) and/or your repository or demo URL. You need at least one link so your teacher can open your work.
          </p>
          {!projects.length && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              You are not in any project group yet. Ask your teacher to add you to a group, then return here to submit.
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!subProjectId || !subTitle.trim()) {
                toast.error('Choose a project and enter a title.');
                return;
              }
              if (!subGroupId) {
                toast.error('Choose your group for this project. If the list is empty, your teacher still needs to add you to a group.');
                return;
              }
              const file = subFileUrl.trim();
              const link = subLinkUrl.trim();
              if (!file && !link) {
                toast.error('Add at least a file URL or a link (GitHub, Drive, etc.).');
                return;
              }
              mutSubmit.mutate({
                projectId: subProjectId,
                groupId: subGroupId,
                title: subTitle.trim(),
                fileUrl: file || undefined,
                linkUrl: link || undefined,
              });
            }}
            className="max-w-xl rounded-xl border bg-background p-6 shadow-sm space-y-4"
          >
            <h2 className="flex items-center gap-2 font-semibold"><Upload className="h-5 w-5 text-primary" /> New submission</h2>
            {submitted && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-600">Saved successfully.</div>}
            <div className="space-y-1">
              <Label>Project *</Label>
              <Select value={subProjectId || undefined} onValueChange={(v) => { setSubProjectId(v); setSubGroupId(''); }}>
                <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                <SelectContent>{projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Your group *</Label>
              <Select value={subGroupId || undefined} onValueChange={setSubGroupId} disabled={!subProjectId || subGroups.length === 0}>
                <SelectTrigger><SelectValue placeholder={!subProjectId ? 'Pick a project first' : subGroups.length === 0 ? 'No group — ask your teacher' : subGroups.length === 1 ? subGroups[0].name : 'Select group'} /></SelectTrigger>
                <SelectContent>{subGroups.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Submission title *</Label><Input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} placeholder="e.g., Phase 2 — prototype ZIP link" /></div>
            <div className="space-y-1">
              <Label>File or folder URL</Label>
              <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground shrink-0" /><Input value={subFileUrl} onChange={(e) => setSubFileUrl(e.target.value)} placeholder="https://drive.google.com/... or shared file link" /></div>
            </div>
            <div className="space-y-1">
              <Label>Repo or demo link</Label>
              <div className="flex items-center gap-2"><Link2 className="h-4 w-4 text-muted-foreground shrink-0" /><Input value={subLinkUrl} onChange={(e) => setSubLinkUrl(e.target.value)} placeholder="https://github.com/... or live demo" /></div>
            </div>
            <p className="text-xs text-muted-foreground">At least one of the two URLs above is required.</p>
            <Button type="submit" disabled={mutSubmit.isPending || !projects.length}>
              {mutSubmit.isPending ? 'Submitting…' : <><Send className="h-4 w-4" /> Submit</>}
            </Button>
          </form>

          {allSubs.length > 0 && (
            <div>
              <h2 className="mb-3 font-semibold">Your Submissions</h2>
              <div className="space-y-2">
                {allSubs.map(s => (
                  <div key={s.id} className="rounded-xl border bg-background px-4 py-3 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{s.title}</p>
                        <p className="text-xs text-muted-foreground">{s.projectTitle} · {s.groupName} · {new Date(s.created_at).toLocaleDateString()}</p>
                        <div className="flex items-center gap-3 mt-1">
                          {s.file_url && <a href={s.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline"><ExternalLink className="h-3 w-3" /> File</a>}
                          {s.link_url && <a href={s.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline"><ExternalLink className="h-3 w-3" /> Link</a>}
                        </div>
                        {s.feedback && <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">{s.feedback}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`rounded px-2 py-0.5 text-xs font-medium ${s.status === 'graded' ? 'bg-emerald-50 text-emerald-600' : s.status === 'reviewed' ? 'bg-amber-50 text-amber-600' : 'bg-secondary text-muted-foreground'}`}>{s.status}</span>
                        {s.grade !== null && <p className="mt-1 text-lg font-bold text-primary">{s.grade}/100</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══ ANNOUNCEMENTS ═══ */}
      {section === 'announcements' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Announcements</h1>
          {allAnns.length ? allAnns.map(a => (
            <div key={a.id} className="rounded-xl border bg-background p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-1"><Megaphone className="h-4 w-4 text-primary" /><p className="font-semibold">{a.title}</p></div>
              <p className="text-xs text-muted-foreground mb-2">{a.projectTitle} · {new Date(a.created_at).toLocaleDateString()}</p>
              {a.content && <p className="text-sm text-muted-foreground">{a.content}</p>}
            </div>
          )) : <Empty icon={Megaphone} title="No announcements" sub="Your teacher's announcements will show here." />}
        </div>
      )}

      {/* ═══ NOTIFICATIONS ═══ */}
      {section === 'notifications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Notifications {unreadCount > 0 && <span className="ml-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">{unreadCount}</span>}</h1>
            {unreadCount > 0 && <Button variant="outline" size="sm" onClick={() => mutMarkRead.mutate()}>Mark all read</Button>}
          </div>
          {notifications.length ? (
            <div className="space-y-2">
              {notifications.map(n => (
                <div key={n.id} className={`rounded-xl border px-4 py-3 shadow-sm transition-colors ${n.is_read ? 'bg-background' : 'bg-primary/5 border-primary/20'}`}>
                  <div className="flex items-center gap-2"><Bell className={`h-4 w-4 ${n.is_read ? 'text-muted-foreground' : 'text-primary'}`} /><p className="text-sm">{n.message}</p></div>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : <Empty icon={Bell} title="No notifications" sub="You're all caught up!" />}
        </div>
      )}
    </div>
  );
}

function Empty({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
      <Icon className="mb-3 h-12 w-12 text-muted-foreground" /><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}
