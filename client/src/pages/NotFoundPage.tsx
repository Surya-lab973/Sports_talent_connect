import { Link } from 'react-router-dom';
import { EmptyState } from '../components/StatusViews';

export function NotFoundPage() {
  return (
    <EmptyState
      headingLevel="h1"
      title="Page not found"
      description="The page you requested does not exist or has been moved."
      action={
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
        >
          Go home
        </Link>
      }
    />
  );
}
