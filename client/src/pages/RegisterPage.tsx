import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import type { UserRole } from '../types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'coach', label: 'Coach' },
  { value: 'athlete', label: 'Athlete' },
];

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

function inputClass(hasError: boolean): string {
  return `mt-1 min-h-11 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:outline-none sm:min-h-0 ${
    hasError
      ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-red-600/20'
      : 'border-slate-300 bg-white focus:border-teal-700 focus:ring-teal-700/20'
  }`;
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('coach');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  if (user) {
    return <Navigate to={user.role === 'coach' ? '/discover' : '/profile'} replace />;
  }

  function clearFieldError(field: keyof RegisterFieldErrors): void {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (error) setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const errors: RegisterFieldErrors = {};

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = 'Full name must be between 2 and 80 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Enter your email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (e.g. name@example.com).';
    }

    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (password.length > 72) {
      errors.password = 'Password must be at most 72 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const createdUser = await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role,
      });
      navigate(createdUser.role === 'coach' ? '/discover' : '/profile', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        const mapped: RegisterFieldErrors = {};
        for (const detail of err.details) {
          if (detail.field === 'name' || detail.field === 'email' || detail.field === 'password') {
            mapped[detail.field] = detail.message;
          }
        }
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
        }
        const detailMessage = err.details.map((d) => d.message).join(' ');
        setError(detailMessage || err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-2xl border border-slate-200/90 border-t-4 border-t-teal-700 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">Create account</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Choose whether you are registering as a coach or an athlete.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {error}
          </div>
        ) : null}

        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <fieldset>
            <legend className="text-sm font-medium text-slate-800">Account role</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-sm font-semibold transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-700 sm:min-h-0 ${
                    role === option.value
                      ? 'border-teal-700 bg-teal-50 text-teal-900 ring-1 ring-teal-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={role === option.value}
                    onChange={() => setRole(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="register-name" className="block text-sm font-medium text-slate-800">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={name}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError('name');
              }}
              className={inputClass(Boolean(fieldErrors.name))}
            />
            {fieldErrors.name ? (
              <p
                id="register-name-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-700"
              >
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-slate-800">
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              className={inputClass(Boolean(fieldErrors.email))}
            />
            {fieldErrors.email ? (
              <p
                id="register-email-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-700"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              maxLength={72}
              value={password}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password
                  ? 'register-password-help register-password-error'
                  : 'register-password-help'
              }
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              className={inputClass(Boolean(fieldErrors.password))}
            />
            <p id="register-password-help" className="mt-1 text-xs text-slate-500">
              At least 8 characters.
            </p>
            {fieldErrors.password ? (
              <p
                id="register-password-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-700"
              >
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-3 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded px-1 font-semibold text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
