import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SPORTS } from '../types';

const SPORT_DESCRIPTIONS: Record<(typeof SPORTS)[number], string> = {
  Football: 'Goals, assists, pass accuracy, and top sprint speed across outfield and keeper roles.',
  Cricket: 'Batting average, strike rate, bowling economy, and pace benchmarks.',
  Athletics: '100m, 1500m, long jump, and start reaction times with direction-aware scoring.',
  Basketball: 'Scoring, playmaking, rebounding, and 3-point accuracy by position.',
  Badminton: 'Win rate, smash speed, unforced error rate, and rally endurance.',
};

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 py-4 sm:py-8">
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-xs sm:px-10 sm:py-12">
        <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
          Emerging Talent Scouting
        </p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Discover, shortlist, and compare rising athletes across five sports.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Sports Talent Connect helps coaches filter verified sport-specific benchmarks and gives
          emerging athletes a structured profile to showcase measurable progress.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {user ? (
            user.role === 'coach' ? (
              <>
                <Link
                  to="/discover"
                  className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
                >
                  Discover athletes
                </Link>
                <Link
                  to="/shortlist"
                  className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
                >
                  Open shortlist
                </Link>
              </>
            ) : (
              <Link
                to="/profile"
                className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
              >
                Manage my profile
              </Link>
            )
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="supported-sports-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="supported-sports-heading" className="text-lg font-bold text-slate-900">
            Supported sports
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Position-aware forms and direction-aware metrics
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SPORTS.map((sport) => (
            <article
              key={sport}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <h3 className="text-sm font-semibold text-slate-900">{sport}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {SPORT_DESCRIPTIONS[sport]}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
