import React from 'react';
import { Navigate } from 'react-router-dom';
import Spinner from './Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner size={48} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  return children;
}
