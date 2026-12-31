import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCoach } from '../context/CoachContext';
import { BrandMark } from './Icons';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0 sm:py-1.5 ${
    isActive
      ? 'bg-teal-50 text-teal-800'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

export function Layout() {
  const { user, logout } = useAuth();
  const { shortlist, compare, notice, clearNotice } = useCoach();
  const navigate = useNavigate();

  function handleLogout(): void {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
          >
            <BrandMark className="h-7 w-7 shrink-0" />
            <span>Sports Talent Connect</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 sm:inline-flex">
                {user.role === 'coach' ? 'Coach' : 'Athlete'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0 sm:px-2.5"
              >
                Sign out
              </button>
            </div>
          ) : (
            <nav aria-label="Account navigation" className="flex items-center gap-1">
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <NavLink to="/register" className={navLinkClass}>
                Register
              </NavLink>
            </nav>
          )}

          {user ? (
            <nav
              aria-label="Main navigation"
              className="flex w-full flex-wrap items-center gap-1 border-t border-slate-100 pt-2 sm:w-auto sm:border-t-0 sm:pt-0"
            >
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              {user.role === 'coach' ? (
                <>
                  <NavLink to="/discover" className={navLinkClass}>
                    Discover
                  </NavLink>
                  <NavLink
                    to="/shortlist"
                    className={navLinkClass}
                    aria-label={`Shortlist (${shortlist.length})`}
                  >
                    <span>Shortlist</span>
                    <span
                      aria-hidden="true"
                      className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 tabular-nums"
                    >
                      {shortlist.length}
                    </span>
                  </NavLink>
                  <NavLink
                    to="/compare"
                    className={navLinkClass}
                    aria-label={`Compare (${compare.length})`}
                  >
                    <span>Compare</span>
                    <span
                      aria-hidden="true"
                      className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 tabular-nums"
                    >
                      {compare.length}
                    </span>
                  </NavLink>
                </>
              ) : (
                <NavLink to="/profile" className={navLinkClass}>
                  My Profile
                </NavLink>
              )}
            </nav>
          ) : null}
        </div>
      </header>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="mx-auto w-full max-w-6xl px-4"
      >
        {notice ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-sm text-teal-900">
            <span>{notice}</span>
            <button
              type="button"
              onClick={clearNotice}
              aria-label="Dismiss notification"
              className="rounded px-1.5 py-0.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Dismiss
            </button>
          </div>
        ) : null}
      </div>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-slate-500">
          Sports Talent Connect · Fictional athlete data for evaluation only.
        </div>
      </footer>
    </div>
  );
}
