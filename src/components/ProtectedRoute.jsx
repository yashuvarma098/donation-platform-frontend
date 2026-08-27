import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Usage:
 * <ProtectedRoute allowedRoles={['donor']}>
 *   <CreateDonation />
 * </ProtectedRoute>
 *
 * Agar user logged in nahi hai → /login pe bhejo
 * Agar role match nahi karta → /dashboard/<role> pe bhejo
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  return children;
};

export default ProtectedRoute;