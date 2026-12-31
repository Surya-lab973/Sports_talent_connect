import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCoach } from '../context/CoachContext';
import { BrandMark } from './Icons';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0 sm:py-1.5 ${
    isActive
      ? 'bg-teal-700/10 text-teal-900'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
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
    <div className="flex min-h-screen flex-col text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-xl text-[15px] font-extrabold tracking-tight text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
          >
            <BrandMark className="h-8 w-8 shrink-0" />
            <span>Sports Talent Connect</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2.5">
              <span className="hidden rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase sm:inline-flex">
                {user.role === 'coach' ? 'Coach' : 'Athlete'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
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
        className="mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
        {notice ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-950 shadow-xs">
            <span>{notice}</span>
            <button
              type="button"
              onClick={clearNotice}
              aria-label="Dismiss notification"
              className="rounded-lg px-2 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Dismiss
            </button>
          </div>
        ) : null}
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 outline-none sm:px-6 sm:py-8"
      >
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/90 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-xs font-medium text-slate-500 sm:px-6">
          Sports Talent Connect · Fictional athlete data for evaluation only.
        </div>
      </footer>
    </div>
  );
}
