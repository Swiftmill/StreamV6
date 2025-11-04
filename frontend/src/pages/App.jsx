import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LoginPage from './Login.jsx';
import HomePage from './Home.jsx';
import MovieDetailsPage from './MovieDetails.jsx';
import SeriesDetailsPage from './SeriesDetails.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import PlayerPage from './PlayerPage.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import Header from '../components/Header.jsx';
import { AuthProvider, useAuth } from '../hooks/useAuth.js';
import { PlaybackHistoryProvider } from '../hooks/usePlaybackHistory.js';

function AppLayout() {
  const { user } = useAuth();
  return (
    <PlaybackHistoryProvider user={user}>
      <div className="min-h-screen bg-background text-neutral-100">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 pb-16 pt-24">
          <Outlet />
        </main>
      </div>
    </PlaybackHistoryProvider>
  );
}

function AdminLayout() {
  const { user } = useAuth();
  return (
    <PlaybackHistoryProvider user={user}>
      <AdminDashboard />
    </PlaybackHistoryProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app" replace />} />
          <Route path="app" element={<HomePage />} />
          <Route path="app/movies" element={<HomePage filter="movies" />} />
          <Route path="app/series" element={<HomePage filter="series" />} />
          <Route path="app/anime" element={<HomePage filter="anime" />} />
          <Route path="title/movies/:movieId" element={<MovieDetailsPage />} />
          <Route path="title/series/:slug" element={<SeriesDetailsPage />} />
          <Route path="watch/:type/:id" element={<PlayerPage />} />
        </Route>
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AuthProvider>
  );
}
