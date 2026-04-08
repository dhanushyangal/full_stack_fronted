import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth as useClerkAuth } from '@clerk/clerk-react';
import { Loader2, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { UserRole } from '@/lib/auth';
import { GraduationCap } from 'lucide-react';
import { completeOnboarding } from '@/lib/dashboardApi';

export default function Onboarding() {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { user, needsOnboarding, refreshUser, loading } = useAuth();
  const [role, setRole] = useState<UserRole | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      navigate('/login', { replace: true });
      return;
    }
    if (!loading && user && !needsOnboarding) {
      navigate('/dashboard', { replace: true });
    }
  }, [isLoaded, isSignedIn, user, needsOnboarding, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!role) {
      setError('Please select whether you are a teacher or a student.');
      return;
    }
    setSubmitting(true);
    try {
      await completeOnboarding({ role, name: name.trim() || undefined });
      await refreshUser();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete setup.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px]">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
            <div className="border-b border-border bg-muted/50 px-6 py-5 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Finish setup</h1>
              <p className="mt-1 text-sm text-muted-foreground">Choose your role for Vidhya. You can update your name if you like.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
              {error && (
                <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="onb-name">Display name (optional)</Label>
                <Input id="onb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="How we should address you" autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRole('teacher')}
                    className={role === 'teacher' ? 'border-primary bg-primary/10 text-primary' : ''}
                  >
                    <GraduationCap className="mr-1.5 h-3.5 w-3.5" /> Teacher
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRole('student')}
                    className={role === 'student' ? 'border-primary bg-primary/10 text-primary' : ''}
                  >
                    <User className="mr-1.5 h-3.5 w-3.5" /> Student
                  </Button>
                </div>
              </div>
              <Button type="submit" className="h-11 w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {submitting ? ' Saving…' : 'Continue to dashboard'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
