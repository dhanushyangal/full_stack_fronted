import { useState } from 'react';
import { Menu, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import DashboardSidebar from '@/components/DashboardSidebar';
import { Button } from '@/components/ui/button';
import MentorDashboard from './MentorDashboard';
import StudentDashboard from './StudentDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <DashboardSidebar role={user.role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="md:ml-60">
        <header className="sticky top-14 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm md:px-6">
          <Button type="button" variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-sm font-medium text-muted-foreground md:hidden">
            {user.role === 'teacher' ? 'Teacher' : 'Student'}
          </span>
        </header>

        <main className="p-4 md:p-6 lg:p-8">
          <section className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <LayoutDashboard className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Welcome back</p>
                  <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{user.name}</h1>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {user.role === 'teacher' ? 'Teacher dashboard' : 'Student dashboard'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {user.role === 'teacher' ? <MentorDashboard /> : <StudentDashboard />}
        </main>
      </div>
    </div>
  );
}
