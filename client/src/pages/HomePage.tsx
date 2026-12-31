import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SPORTS } from '../types';

const SPORT_META: Record<(typeof SPORTS)[number], { desc: string; accent: string; dot: string }> = {
  Football: {
    desc: 'Goals, assists, pass accuracy, and top sprint speed across outfield and keeper roles.',
    accent: 'border-t-emerald-600',
    dot: 'bg-emerald-600',
  },
  Cricket: {
    desc: 'Batting average, strike rate, bowling economy, and pace benchmarks.',
    accent: 'border-t-sky-600',
    dot: 'bg-sky-600',
  },
  Athletics: {
    desc: '100m, 1500m, long jump, and start reaction times with direction-aware scoring.',
    accent: 'border-t-amber-500',
    dot: 'bg-amber-500',
  },
  Basketball: {
    desc: 'Scoring, playmaking, rebounding, and 3-point accuracy by position.',
    accent: 'border-t-orange-600',
    dot: 'bg-orange-600',
  },
  Badminton: {
    desc: 'Win rate, smash speed, unforced error rate, and rally endurance.',
    accent: 'border-t-teal-600',
    dot: 'bg-teal-600',
  },
};

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-10 py-4 sm:py-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-pitch-900 to-teal-950 px-6 py-10 text-white shadow-md sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-60 w-60 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-[11px] font-semibold tracking-widest text-teal-200 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-300" aria-hidden="true" />
            Emerging Talent Scouting
          </span>

          <h1 className="mt-4 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-5xl">
            Discover, shortlist, and compare rising athletes across five sports.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Sports Talent Connect helps coaches filter verified sport-specific benchmarks and gives
            emerging athletes a structured profile to showcase measurable progress.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {user ? (
              user.role === 'coach' ? (
                <>
                  <Link
                    to="/discover"
                    className="inline-flex min-h-11 items-center rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-xs transition hover:bg-teal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:min-h-0"
                  >
                    Discover athletes
                  </Link>
                  <Link
                    to="/shortlist"
                    className="inline-flex min-h-11 items-center rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-0"
                  >
                    Open shortlist
                  </Link>
                </>
              ) : (
                <Link
                  to="/profile"
                  className="inline-flex min-h-11 items-center rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-xs transition hover:bg-teal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:min-h-0"
                >
                  Manage my profile
                </Link>
              )
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex min-h-11 items-center rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-xs transition hover:bg-teal-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 sm:min-h-0"
                >
                  Create account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-0"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="supported-sports-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="supported-sports-heading" className="text-xl font-bold text-slate-950">
            Supported sports
          </h2>
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Position-aware · Direction-aware benchmarks
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SPORTS.map((sport) => {
            const meta = SPORT_META[sport];
            return (
              <article
                key={sport}
                className={`rounded-2xl border border-slate-200/90 border-t-4 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-sm ${meta.accent}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <h3 className="text-sm font-bold text-slate-950">{sport}</h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{meta.desc}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
