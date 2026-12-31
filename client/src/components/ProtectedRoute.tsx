import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { ErrorState, LoadingState } from './StatusViews';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, loading, error, refreshMe } = useAuth();

  if (loading) {
    return (
      <div className="py-8">
        <LoadingState message="Checking session…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <ErrorState
          title="Unable to verify session"
          message={error}
          onRetry={() => void refreshMe()}
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'coach' ? '/discover' : '/profile';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
