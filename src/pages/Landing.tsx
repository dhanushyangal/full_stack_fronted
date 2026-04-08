import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Users, ListTodo, FileCheck, BarChart3, Bell, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';

export default function Landing() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Collaborative Project Management for Education
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Teachers create &amp; monitor projects. Students collaborate &amp; submit work.
            Track progress, manage milestones, and grade submissions — all in one place.
          </p>
          <div className="mt-10 flex min-h-[44px] flex-wrap items-center justify-center gap-3">
            {!isLoaded ? (
              <span className="h-11 w-56 animate-pulse rounded-md bg-muted" aria-hidden />
            ) : isSignedIn ? (
              <Button asChild size="lg" className="gap-2">
                <Link to="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Go to dashboard
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="gap-2">
                  <Link to="/signup">Get started <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-4xl gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-semibold text-foreground">For Teachers</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Create projects, define milestones, assign groups, track progress with visual dashboards, and grade submissions.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-semibold text-foreground">For Students</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              View assigned projects, update task status, submit work with files and links, and receive feedback from teachers.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ListTodo, title: 'Task Management', desc: 'Not Started → In Progress → Completed' },
            { icon: FileCheck, title: 'Submissions', desc: 'Upload files & links, get graded' },
            { icon: BarChart3, title: 'Progress Tracking', desc: 'Visual progress bars & charts' },
            { icon: Bell, title: 'Notifications', desc: 'Deadline alerts & feedback updates' },
          ].map(f => (
            <div key={f.title} className="rounded-xl border bg-card p-4 shadow-sm text-center">
              <f.icon className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-2 text-sm font-semibold">{f.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
