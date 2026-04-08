import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderPlus, Users, FileCheck, Upload, ListTodo, Megaphone, Bell, GraduationCap, X, LogOut, Briefcase } from 'lucide-react';
import type { UserRole } from '@/lib/auth';
import { useAuth } from '@/contexts/AuthContext';

interface Props { role: UserRole; open: boolean; onClose: () => void; }

const teacherLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', hash: '' },
  { icon: FolderPlus, label: 'Projects', hash: 'projects' },
  { icon: Users, label: 'Groups & Students', hash: 'groups' },
  { icon: ListTodo, label: 'Tasks', hash: 'tasks' },
  { icon: FileCheck, label: 'Submissions', hash: 'submissions' },
  { icon: Megaphone, label: 'Announcements', hash: 'announcements' },
];

const studentLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', hash: '' },
  { icon: Briefcase, label: 'My Projects', hash: 'projects' },
  { icon: ListTodo, label: 'Tasks', hash: 'tasks' },
  { icon: Upload, label: 'Submit Work', hash: 'submit' },
  { icon: Megaphone, label: 'Announcements', hash: 'announcements' },
  { icon: Bell, label: 'Notifications', hash: 'notifications' },
];

export default function DashboardSidebar({ role, open, onClose }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const links = role === 'teacher' ? teacherLinks : studentLinks;
  const currentHash = location.hash.replace('#', '');

  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-foreground/20 md:hidden" onClick={onClose} aria-hidden />}
      <aside className={`fixed left-0 top-14 z-50 flex h-[calc(100vh-3.5rem)] w-60 flex-col border-r border-border bg-background shadow-lg transition-transform duration-200 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-border p-4 md:hidden">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground">Vidhya</span>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>
        <div className="px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {role === 'teacher' ? 'Teacher Panel' : 'Student Panel'}
          </p>
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {links.map(({ icon: Icon, label, hash }) => {
            const active = currentHash === hash;
            return (
              <Link key={hash} to={`/dashboard#${hash}`} onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                <Icon className="h-4 w-4 shrink-0" /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <button type="button" onClick={() => void handleLogout()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
