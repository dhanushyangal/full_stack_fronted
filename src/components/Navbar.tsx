import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Menu, X, UserPlus } from 'lucide-react';
import { UserButton, useAuth as useClerkAuth } from '@clerk/clerk-react';
import { useState } from 'react';

export default function Navbar() {
  const { isSignedIn, isLoaded } = useClerkAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md" role="navigation" aria-label="Main">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90 focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-sm">
            <GraduationCap className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">Vidhya</span>
        </Link>

        <div className="hidden items-center gap-0.5 md:flex">
          <Link to="/" className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive('/') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
            Home
          </Link>
          {!isLoaded ? (
            <span className="ml-2 h-9 w-28 animate-pulse rounded-lg bg-muted" aria-hidden />
          ) : isSignedIn ? (
            <>
              <Link to="/dashboard" className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive('/dashboard') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                Dashboard
              </Link>
              <div className="ml-2 flex items-center gap-2">
                <UserButton afterSignOutUrl="/" />
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                Sign In
              </Link>
              <Link to="/signup" className="ml-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow">
                <UserPlus className="h-4 w-4" /> Sign Up
              </Link>
            </>
          )}
        </div>

        <button type="button" onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 text-foreground transition-colors hover:bg-secondary md:hidden" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background p-4 md:hidden animate-in">
          <div className="flex flex-col gap-0.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Home</Link>
            {!isLoaded ? (
              <span className="mx-3 my-2 h-10 animate-pulse rounded-lg bg-muted" aria-hidden />
            ) : isSignedIn ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Dashboard</Link>
                <div className="flex items-center gap-2 px-3 py-2">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Sign In</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="rounded-lg bg-primary px-3 py-2.5 text-center text-sm font-semibold text-primary-foreground">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
