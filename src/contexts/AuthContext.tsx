import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth as useClerkAuth } from '@clerk/clerk-react';
import type { User } from '@/lib/auth';
import { setClerkTokenGetter } from '@/lib/api';
import { fetchMe } from '@/lib/dashboardApi';

type AuthState = {
  user: User | null;
  loading: boolean;
  needsOnboarding: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, getToken, signOut } = useClerkAuth();
  const [user, setUser] = useState<User | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setClerkTokenGetter(null);
      setUser(null);
      setNeedsOnboarding(false);
      setLoading(false);
      return;
    }
    setClerkTokenGetter(getToken);
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchMe();
        if (cancelled) return;
        if (data.needsOnboarding || !data.user) {
          setUser(null);
          setNeedsOnboarding(true);
        } else {
          setUser(data.user);
          setNeedsOnboarding(false);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setNeedsOnboarding(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken]);

  const refreshUser = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const data = await fetchMe();
      if (data.needsOnboarding || !data.user) {
        setUser(null);
        setNeedsOnboarding(true);
      } else {
        setUser(data.user);
        setNeedsOnboarding(false);
      }
    } catch {
      setUser(null);
    }
  }, [isSignedIn]);

  const logout = useCallback(async () => {
    setClerkTokenGetter(null);
    setUser(null);
    setNeedsOnboarding(false);
    await signOut();
  }, [signOut]);

  const value = useMemo(
    () => ({ user, loading, needsOnboarding, logout, refreshUser }),
    [user, loading, needsOnboarding, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}



