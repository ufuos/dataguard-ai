import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '@/state/store';
import { ROUTES } from '@/utils/constants';
import { PageLoader } from '@/components/ui/loader';

interface ProtectedRouteProps { children: React.ReactNode; redirectTo?: string; }

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, redirectTo = ROUTES.LOGIN }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useStore();
  if (isLoading) return <PageLoader text="Verifying session..." />;
  if (!isAuthenticated) return <Navigate to={redirectTo} state={{ from: location }} replace />;
  return <>{children}</>;
};

export const PublicRoute: React.FC<ProtectedRouteProps> = ({ children, redirectTo = ROUTES.DASHBOARD }) => {
  const { isAuthenticated, isLoading } = useStore();
  if (isLoading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to={redirectTo} replace />;
  return <>{children}</>;
};

export default ProtectedRoute;
