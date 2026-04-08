import { Navigate, useLocation } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  children: React.ReactNode;
};

export function ProtectedRoute({ children }: Props) {
  const { isLoaded: clerkLoaded, isSignedIn } = useClerkAuth();
  const { user, loading, needsOnboarding } = useAuth();
  const location = useLocation();

  if (!clerkLoaded || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (needsOnboarding || !user) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
