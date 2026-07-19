import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../state/store'; 
import { ROUTES } from '@/utils/constants';
import { PageLoader } from '@/components/ui/loader';

interface AuthRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * Protects application routes requiring active memory sync / authentication.
 * Redirects unauthenticated users to the neural link login interface.
 */
export const ProtectedRoute: React.FC<AuthRouteProps> = ({ 
  children, 
  redirectTo = ROUTES.LOGIN 
}) => {
  // Accessing auth state via Redux useSelector
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  if (isLoading) {
    return <PageLoader text="Connecting to OmniMemory vault..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

/**
 * Handles public-facing routes (Login, Landing Page).
 * Prevents authenticated users from re-accessing login screens by shifting them to the main vault console.
 */
export const PublicRoute: React.FC<AuthRouteProps> = ({ 
  children, 
  redirectTo = ROUTES.DASHBOARD 
}) => {
  // Accessing auth state via Redux useSelector
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  if (isLoading) {
    return <PageLoader text="Initializing memory bank..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;