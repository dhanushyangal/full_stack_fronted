import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Trash2, Edit3, X, Check, Calendar, Users, BarChart3, FileCheck, Clock, AlertTriangle, CheckCircle, FolderPlus, Megaphone, ListTodo, UserPlus, MessageSquare, Star, ExternalLink } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDeadlineInfo, statusLabel, statusColor, type Project, type Submission } from '@/lib/store';
import * as api from '@/lib/dashboardApi';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';

export default function MentorDashboard() {
  const section = useLocation().hash.replace('#', '') || '';
  const qc = useQueryClient();
  const { data: dash, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: api.fetchDashboard, refetchInterval: 5000 });
  const { data: studentsRes } = useQuery({ queryKey: ['students'], queryFn: api.fetchStudents });
  const projects = dash?.projects ?? [];
  const students = studentsRes?.students ?? [];
  const inv = () => qc.invalidateQueries({ queryKey: ['dashboard'] });

  // ─── Project form state
  const [pTitle, setPTitle] = useState(''); const [pDesc, setPDesc] = useState(''); const [pDeadline, setPDeadline] = useState('');
  const [pErr, setPErr] = useState(''); const [pOk, setPOk] = useState(false);
  const [editId, setEditId] = useState<string | null>(null); const [eTitle, setETitle] = useState(''); const [eDesc, setEDesc] = useState(''); const [eDeadline, setEDeadline] = useState('');

  // ─── Group form state
  const [gProjectId, setGProjectId] = useState(''); const [gName, setGName] = useState('');
  const [addStudentGroupId, setAddStudentGroupId] = useState(''); const [addStudentId, setAddStudentId] = useState('');

  // ─── Task form state
  const [tProjectId, setTProjectId] = useState(''); const [tGroupId, setTGroupId] = useState(''); const [tTitle, setTTitle] = useState(''); const [tDesc, setTDesc] = useState('');
  const [tMilestone, setTMilestone] = useState(''); const [tAssignee, setTAssignee] = useState('');

  // ─── Milestone form
  const [msProjectId, setMsProjectId] = useState(''); const [msTitle, setMsTitle] = useState(''); const [msDeadline, setMsDeadline] = useState('');

  // ─── Announcement form
  const [annProjectId, setAnnProjectId] = useState(''); const [annTitle, setAnnTitle] = useState(''); const [annContent, setAnnContent] = useState('');

  // ─── Review state
  const [reviewId, setReviewId] = useState<string | null>(null); const [feedback, setFeedback] = useState(''); const [grade, setGrade] = useState(''); const [reviewStatus, setReviewStatus] = useState('');
  const [subFilter, setSubFilter] = useState<'all' | 'pending' | 'reviewed' | 'graded'>('all');

  const mutCreate = useMutation({ mutationFn: (b: Parameters<typeof api.createProject>[0]) => api.createProject(b), onSuccess: () => { inv(); setPTitle(''); setPDesc(''); setPDeadline(''); setPOk(true); setTimeout(() => setPOk(false), 3000); } });
  const mutDelete = useMutation({ mutationFn: api.deleteProject, onSuccess: inv });
  const mutUpdate = useMutation({ mutationFn: ({ id, ...b }: { id: string } & Record<string, unknown>) => api.updateProject(id, b), onSuccess: () => { inv(); setEditId(null); } });
  const mutCreateGroup = useMutation({ mutationFn: ({ pid, name }: { pid: string; name: string }) => api.createGroup(pid, name), onSuccess: () => { inv(); setGName(''); } });
  const mutDeleteGroup = useMutation({ mutationFn: api.deleteGroup, onSuccess: inv });
  const mutAddMember = useMutation({ mutationFn: ({ gid, sid }: { gid: string; sid: string }) => api.addGroupMember(gid, sid), onSuccess: () => { inv(); setAddStudentId(''); } });
  const mutRemoveMember = useMutation({ mutationFn: ({ gid, sid }: { gid: string; sid: string }) => api.removeGroupMember(gid, sid), onSuccess: inv });
  const mutCreateTask = useMutation({
    mutationFn: (b: Parameters<typeof api.createTask>[0]) => api.createTask(b),
    onSuccess: () => { inv(); setTTitle(''); setTDesc(''); },
  });
  const mutDeleteTask = useMutation({ mutationFn: api.deleteTask, onSuccess: inv });
  const mutCreateMs = useMutation({ mutationFn: ({ pid, ...b }: { pid: string; title: string; deadline?: string }) => api.createMilestone(pid, b), onSuccess: () => { inv(); setMsTitle(''); setMsDeadline(''); } });
  const mutDeleteMs = useMutation({ mutationFn: api.deleteMilestone, onSuccess: inv });
  const mutAnn = useMutation({ mutationFn: (b: Parameters<typeof api.postAnnouncement>[0]) => api.postAnnouncement(b), onSuccess: () => { inv(); setAnnTitle(''); setAnnContent(''); } });
  const mutReview = useMutation({
    mutationFn: ({ id, ...b }: { id: string; feedback?: string; grade?: number; status?: string }) => api.reviewSubmission(id, b),
    onSuccess: () => { inv(); setReviewId(null); toast.success('Review saved'); },
    onError: (err: Error) => toast.error(err.message || 'Could not save review'),
  });

  if (isLoading && !dash) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;

  const totalProjects = projects.length;
  const totalGroups = projects.reduce((a, p) => a + p.groups.length, 0);
  const totalTasks = projects.reduce((a, p) => a + p.stats.totalTasks, 0);
  const completedTasks = projects.reduce((a, p) => a + p.stats.completedTasks, 0);
  const pendingSubs = projects.reduce((a, p) => a + p.stats.pendingSubmissions, 0);
  const overallProgress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const allGroups = projects.flatMap(p => p.groups.map(g => ({ ...g, projectTitle: p.title, projectId: p.id, deadline: p.deadline })));
  const allSubs: (Submission & { projectTitle: string; groupName: string })[] = projects.flatMap(p => p.groups.flatMap(g => g.submissions.map(s => ({ ...s, projectTitle: p.title, groupName: g.name }))));
  const allAnns = projects.flatMap(p => p.announcements.map(a => ({ ...a, projectTitle: p.title })));

  const selectedProject = projects.find(p => p.id === tProjectId);
  const selectedGroupsForTask = selectedProject?.groups ?? [];
  const selectedMsForTask = selectedProject?.milestones ?? [];
  const selectedGroupForTask = selectedGroupsForTask.find(g => g.id === tGroupId);
  const membersForTask = (selectedGroupForTask?.members ?? []).filter((m) => m?.id);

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
          <h1 className="text-2xl font-bold tracking-tight">Teacher Dashboard</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={BarChart3} label="Projects" value={totalProjects} accent="primary" />
            <StatCard icon={Users} label="Groups" value={totalGroups} accent="blue" />
            <StatCard icon={ListTodo} label="Tasks Done" value={`${completedTasks}/${totalTasks}`} accent="emerald" />
            <StatCard icon={FileCheck} label="Pending Reviews" value={pendingSubs} accent="amber" />
          </div>
          <div className="rounded-xl border bg-background p-5 shadow-sm">
            <h2 className="mb-3 font-semibold">Overall Progress</h2>
            <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">All projects combined</span><span className="font-semibold">{overallProgress}%</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${overallProgress}%` }} /></div>
          </div>
          {projects.map(p => (
            <div key={p.id} className="rounded-xl border bg-background p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2"><h3 className="font-semibold">{p.title}</h3><DeadlineBadge deadline={p.deadline} /></div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>{p.groups.length} groups · {p.stats.totalTasks} tasks</span><span>{p.stats.progress}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary/70 transition-all duration-500" style={{ width: `${p.stats.progress}%` }} /></div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ PROJECTS ═══ */}
      {section === 'projects' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <form onSubmit={e => { e.preventDefault(); setPErr(''); if (!pTitle.trim() || !pDeadline) { setPErr('Title and deadline required.'); return; } mutCreate.mutate({ title: pTitle.trim(), description: pDesc.trim(), deadline: pDeadline }); }} className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><Plus className="h-5 w-5 text-primary" /> New Project</h2>
            {pErr && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600">{pErr}</div>}
            {pOk && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-600">Project created!</div>}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1"><Label>Title *</Label><Input value={pTitle} onChange={e => setPTitle(e.target.value)} placeholder="e.g., Capstone 2026" /></div>
              <div className="space-y-1"><Label>Deadline *</Label><Input type="date" value={pDeadline} onChange={e => setPDeadline(e.target.value)} min={new Date().toISOString().split('T')[0]} /></div>
            </div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={pDesc} onChange={e => setPDesc(e.target.value)} rows={2} className="resize-none" placeholder="Project objectives…" /></div>
            <Button type="submit" disabled={mutCreate.isPending}><Plus className="h-4 w-4" /> Create</Button>
          </form>

          {/* Milestones section */}
          <div className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><Clock className="h-5 w-5 text-primary" /> Add Milestone</h2>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1"><Label>Project</Label>
                <Select value={msProjectId} onValueChange={setMsProjectId}><SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger><SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent></Select>
              </div>
              <div className="space-y-1"><Label>Title *</Label><Input value={msTitle} onChange={e => setMsTitle(e.target.value)} placeholder="Phase 1" /></div>
              <div className="space-y-1"><Label>Deadline</Label><Input type="date" value={msDeadline} onChange={e => setMsDeadline(e.target.value)} /></div>
            </div>
            <Button size="sm" disabled={!msProjectId || !msTitle.trim()} onClick={() => mutCreateMs.mutate({ pid: msProjectId, title: msTitle.trim(), deadline: msDeadline || undefined })}><Plus className="h-4 w-4" /> Add Milestone</Button>
          </div>

          {/* Project list */}
          <div className="space-y-3">
            {projects.map(p => (
              <div key={p.id} className="rounded-xl border bg-background p-5 shadow-sm">
                {editId === p.id ? (
                  <div className="space-y-3">
                    <Input value={eTitle} onChange={e => setETitle(e.target.value)} /><Textarea value={eDesc} onChange={e => setEDesc(e.target.value)} rows={2} className="resize-none" /><Input type="date" value={eDeadline} onChange={e => setEDeadline(e.target.value)} />
                    <div className="flex gap-2"><Button size="sm" onClick={() => mutUpdate.mutate({ id: p.id, title: eTitle, description: eDesc, deadline: eDeadline })}><Check className="h-3 w-3" /> Save</Button><Button size="sm" variant="outline" onClick={() => setEditId(null)}><X className="h-3 w-3" /> Cancel</Button></div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1"><p className="font-semibold">{p.title}</p><DeadlineBadge deadline={p.deadline} /></div>
                        {p.description && <p className="text-sm text-muted-foreground mb-2">{p.description}</p>}
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground"><span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {p.deadline}</span><span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {p.groups.length} groups</span><span>{p.stats.totalTasks} tasks · {p.stats.progress}%</span></div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => { setEditId(p.id); setETitle(p.title); setEDesc(p.description); setEDeadline(p.deadline); }}><Edit3 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => mutDelete.mutate(p.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                    {p.milestones.length > 0 && (
                      <div className="mt-3 border-t pt-3">
                        <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Milestones</p>
                        <div className="flex flex-wrap gap-2">
                          {p.milestones.map(ms => (
                            <span key={ms.id} className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium">
                              {ms.title}{ms.deadline && <span className="text-muted-foreground">· {ms.deadline}</span>}
                              <button type="button" className="ml-1 text-muted-foreground hover:text-red-500" onClick={() => mutDeleteMs.mutate(ms.id)}><X className="h-3 w-3" /></button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {!projects.length && <EmptyState icon={FolderPlus} title="No projects yet" sub="Create your first project above." />}
          </div>
        </div>
      )}

      {/* ═══ GROUPS & STUDENTS ═══ */}
      {section === 'groups' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Groups &amp; Students</h1>
          {/* Create group */}
          <div className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><UserPlus className="h-5 w-5 text-primary" /> Create Group</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <Select value={gProjectId} onValueChange={setGProjectId}><SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger><SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent></Select>
              <Input value={gName} onChange={e => setGName(e.target.value)} placeholder="Group name" />
            </div>
            <Button size="sm" disabled={!gProjectId || !gName.trim()} onClick={() => mutCreateGroup.mutate({ pid: gProjectId, name: gName.trim() })}><Plus className="h-4 w-4" /> Create Group</Button>
          </div>
          {/* Add student to group */}
          <div className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><Users className="h-5 w-5 text-primary" /> Assign Student to Group</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <Select value={addStudentGroupId} onValueChange={setAddStudentGroupId}><SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger><SelectContent>{allGroups.map(g => <SelectItem key={g.id} value={g.id}>{g.name} — {g.projectTitle}</SelectItem>)}</SelectContent></Select>
              <Select value={addStudentId} onValueChange={setAddStudentId}><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger><SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.email})</SelectItem>)}</SelectContent></Select>
            </div>
            <Button size="sm" disabled={!addStudentGroupId || !addStudentId} onClick={() => mutAddMember.mutate({ gid: addStudentGroupId, sid: addStudentId })}><UserPlus className="h-4 w-4" /> Add</Button>
          </div>
          {/* Group list */}
          {allGroups.length ? (
            <div className="space-y-4">
              {allGroups.map(g => (
                <div key={g.id} className="rounded-xl border bg-background p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div><h3 className="font-semibold">{g.name}</h3><p className="text-xs text-muted-foreground">{g.projectTitle}</p></div>
                    <div className="flex items-center gap-2">
                      <DeadlineBadge deadline={g.deadline} />
                      <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{g.progress}%</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => mutDeleteGroup.mutate(g.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary mb-3"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${g.progress}%` }} /></div>
                  <div className="flex flex-wrap gap-2">
                    {g.members.map(m => (
                      <span key={m.id} className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium">
                        {m.name}
                        <button type="button" className="ml-1 text-muted-foreground hover:text-red-500" onClick={() => mutRemoveMember.mutate({ gid: g.id, sid: m.id })}><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                    {!g.members.length && <span className="text-xs text-muted-foreground">No members yet</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Users} title="No groups" sub="Create a project first, then add groups." />}
        </div>
      )}

      {/* ═══ TASKS ═══ */}
      {section === 'tasks' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <div className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><Plus className="h-5 w-5 text-primary" /> New Task</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <Select value={tProjectId} onValueChange={v => { setTProjectId(v); setTGroupId(''); setTMilestone(''); setTAssignee(''); }}><SelectTrigger><SelectValue placeholder="Project" /></SelectTrigger><SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent></Select>
              <Select value={tGroupId} onValueChange={setTGroupId}><SelectTrigger><SelectValue placeholder="Group" /></SelectTrigger><SelectContent>{selectedGroupsForTask.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select>
              <Input value={tTitle} onChange={e => setTTitle(e.target.value)} placeholder="Task title *" />
              <Select value={tMilestone} onValueChange={setTMilestone}><SelectTrigger><SelectValue placeholder="Milestone (optional)" /></SelectTrigger><SelectContent><SelectItem value="none">None</SelectItem>{selectedMsForTask.map(ms => <SelectItem key={ms.id} value={ms.id}>{ms.title}</SelectItem>)}</SelectContent></Select>
              <Select value={tAssignee} onValueChange={setTAssignee}><SelectTrigger><SelectValue placeholder="Assign to (optional)" /></SelectTrigger><SelectContent><SelectItem value="none">Unassigned</SelectItem>{membersForTask.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent></Select>
              <Textarea value={tDesc} onChange={e => setTDesc(e.target.value)} placeholder="Description (optional)" rows={2} className="resize-none" />
            </div>
            <Button size="sm" disabled={!tProjectId || !tGroupId || !tTitle.trim()} onClick={() => mutCreateTask.mutate({ projectId: tProjectId, groupId: tGroupId, title: tTitle.trim(), description: tDesc.trim(), milestoneId: tMilestone && tMilestone !== 'none' ? tMilestone : undefined, assignedTo: tAssignee && tAssignee !== 'none' ? tAssignee : undefined })}><Plus className="h-4 w-4" /> Create Task</Button>
          </div>
          {/* All tasks */}
          {projects.map(p => p.groups.map(g => g.tasks.length > 0 && (
            <div key={g.id} className="rounded-xl border bg-background p-5 shadow-sm">
              <h3 className="font-semibold mb-1">{p.title} — {g.name}</h3>
              <div className="space-y-2 mt-3">
                {g.tasks.map(t => (
                  <div key={t.id} className="flex items-center justify-between rounded-lg border bg-secondary/30 px-3 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${statusColor(t.status)}`}>{statusLabel(t.status)}</span>
                      <span className="text-sm truncate">{t.title}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 shrink-0" onClick={() => mutDeleteTask.mutate(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                ))}
              </div>
            </div>
          )))}
        </div>
      )}

      {/* ═══ SUBMISSIONS ═══ */}
      {section === 'submissions' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Submissions</h1>
            {allSubs.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'reviewed', 'graded'] as const).map((f) => (
                  <Button key={f} type="button" size="sm" variant={subFilter === f ? 'default' : 'outline'} onClick={() => setSubFilter(f)} className="capitalize">
                    {f === 'all' ? 'All' : f}
                  </Button>
                ))}
              </div>
            )}
          </div>
          {allSubs.length ? (() => {
            const filtered = subFilter === 'all' ? allSubs : allSubs.filter((s) => s.status === subFilter);
            const sorted = [...filtered].sort((a, b) => {
              const o = { pending: 0, reviewed: 1, graded: 2 };
              return o[a.status] - o[b.status] || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
            return (
            <div className="overflow-x-auto rounded-xl border bg-background shadow-sm">
              <table className="w-full min-w-[880px] text-sm">
                <thead><tr className="border-b bg-secondary/50">
                  {(['Student', 'Project', 'Group', 'Title', 'Submitted', 'Work', 'Status', 'Grade', 'Action'] as const).map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {sorted.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-10 text-center text-sm text-muted-foreground">No submissions match this filter.</td></tr>
                  ) : sorted.map((s) => (
                    <tr key={s.id} className="border-b last:border-0 hover:bg-secondary/20">
                      <td className="px-4 py-3 font-medium">{s.submitter?.name ?? 'Student'}</td>
                      <td className="px-4 py-3">{s.projectTitle}</td>
                      <td className="px-4 py-3">{s.groupName}</td>
                      <td className="px-4 py-3 max-w-[200px]"><span className="line-clamp-2" title={s.title}>{s.title}</span></td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{new Date(s.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {s.file_url && (
                            <a href={s.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-primary hover:bg-secondary">
                              <ExternalLink className="h-3 w-3" /> File
                            </a>
                          )}
                          {s.link_url && (
                            <a href={s.link_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-primary hover:bg-secondary">
                              <ExternalLink className="h-3 w-3" /> Link
                            </a>
                          )}
                          {!s.file_url && !s.link_url && <span className="text-muted-foreground">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className={`rounded px-2 py-0.5 text-xs font-medium ${s.status === 'graded' ? 'bg-emerald-50 text-emerald-600' : s.status === 'reviewed' ? 'bg-amber-50 text-amber-600' : 'bg-secondary text-muted-foreground'}`}>{s.status}</span></td>
                      <td className="px-4 py-3">{s.grade !== null && s.grade !== undefined ? <span className="font-semibold">{s.grade}/100</span> : '—'}</td>
                      <td className="px-4 py-3">
                        <Button variant="outline" size="sm" onClick={() => { setReviewId(s.id); setFeedback(s.feedback || ''); setGrade(s.grade !== null && s.grade !== undefined ? String(s.grade) : ''); setReviewStatus(s.status); }}><MessageSquare className="h-3.5 w-3.5 mr-1" /> Review</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            );
          })() : <EmptyState icon={FileCheck} title="No submissions yet" sub="Students submit from Submit Work after you add them to a group." />}

          {reviewId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4">
              <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl space-y-4">
                <h2 className="font-semibold text-lg">Review submission</h2>
                <p className="text-xs text-muted-foreground">Set status to &quot;Graded&quot; when you assign a numeric grade. Grade 0 is allowed.</p>
                <div className="space-y-1"><Label>Feedback</Label><Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={3} className="resize-none" placeholder="Write feedback for the student…" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label>Grade (0–100)</Label><Input type="number" min="0" max="100" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="Optional" /></div>
                  <div className="space-y-1"><Label>Status</Label>
                    <Select value={reviewStatus} onValueChange={setReviewStatus}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="reviewed">Reviewed</SelectItem><SelectItem value="graded">Graded</SelectItem></SelectContent></Select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      const gTrim = grade.trim();
                      let gradeNum: number | undefined;
                      if (gTrim !== '') {
                        gradeNum = Number(gTrim);
                        if (Number.isNaN(gradeNum) || gradeNum < 0 || gradeNum > 100) {
                          toast.error('Grade must be a number from 0 to 100.');
                          return;
                        }
                      }
                      mutReview.mutate({
                        id: reviewId,
                        feedback: feedback.trim() || undefined,
                        grade: gradeNum,
                        status: reviewStatus || undefined,
                      });
                    }}
                    disabled={mutReview.isPending}
                  >
                    <Star className="h-4 w-4" /> Save review
                  </Button>
                  <Button variant="outline" onClick={() => setReviewId(null)}>Cancel</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══ ANNOUNCEMENTS ═══ */}
      {section === 'announcements' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold tracking-tight">Announcements</h1>
          <div className="rounded-xl border bg-background p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 font-semibold"><Megaphone className="h-5 w-5 text-primary" /> Post Announcement</h2>
            <Select value={annProjectId} onValueChange={setAnnProjectId}><SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger><SelectContent>{projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent></Select>
            <Input value={annTitle} onChange={e => setAnnTitle(e.target.value)} placeholder="Title *" />
            <Textarea value={annContent} onChange={e => setAnnContent(e.target.value)} rows={3} className="resize-none" placeholder="Announcement content…" />
            <Button disabled={!annProjectId || !annTitle.trim()} onClick={() => mutAnn.mutate({ projectId: annProjectId, title: annTitle.trim(), content: annContent.trim() })}><Megaphone className="h-4 w-4" /> Post</Button>
          </div>
          {allAnns.length ? (
            <div className="space-y-3">
              {allAnns.map(a => (
                <div key={a.id} className="rounded-xl border bg-background p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-1"><Megaphone className="h-4 w-4 text-primary" /><p className="font-semibold">{a.title}</p></div>
                  <p className="text-xs text-muted-foreground mb-2">{a.projectTitle} · {new Date(a.created_at).toLocaleDateString()}</p>
                  {a.content && <p className="text-sm text-muted-foreground">{a.content}</p>}
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Megaphone} title="No announcements" sub="Post one above." />}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: React.ElementType; label: string; value: string | number; accent: string }) {
  const bg = `bg-${accent}-500/10`; const text = `text-${accent}-600`;
  return (
    <div className="rounded-2xl border bg-background p-5 shadow-sm hover:shadow-md transition-all">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${bg} ${text}`}><Icon className="h-5 w-5" /></div>
      <p className="text-3xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-sm font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function EmptyState({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
      <Icon className="mb-3 h-12 w-12 text-muted-foreground" />
      <p className="font-semibold">{title}</p><p className="mt-1 text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}
