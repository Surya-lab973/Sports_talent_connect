import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoadingState } from './components/StatusViews';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CoachProvider } from './context/CoachContext';
import { AthleteDetailPage } from './pages/AthleteDetailPage';
import { AthleteProfilePage } from './pages/AthleteProfilePage';
import { ComparePage } from './pages/ComparePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';
import { ShortlistPage } from './pages/ShortlistPage';

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState message="Checking session…" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === 'coach' ? '/discover' : '/profile'} replace />;
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CoachProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                  path="/discover"
                  element={
                    <ProtectedRoute allowedRoles={['coach']}>
                      <DiscoverPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/shortlist"
                  element={
                    <ProtectedRoute allowedRoles={['coach']}>
                      <ShortlistPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/compare"
                  element={
                    <ProtectedRoute allowedRoles={['coach']}>
                      <ComparePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/athletes/:id"
                  element={
                    <ProtectedRoute>
                      <AthleteDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['athlete']}>
                      <AthleteProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CoachProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
