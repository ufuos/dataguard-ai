import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  // Safely extract properties with fallback defaults in case useAuth() or its state is temporarily undefined
  const auth = useAuth() || {};
  const { user = null, isAuthenticated = false, isLoading = true } = auth;
  const location = useLocation();

  // 1. Loading State: Display full-page spinner while validating session or initializing hook state
  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-md">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-sm font-medium text-slate-400">
            Verifying DataGuard AI Session...
          </p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated: Redirect to login while preserving target route
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Unauthorized Role: Check if route requires specific permissions (e.g., Steward/Admin)
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user.role?.toLowerCase() || '';
    const hasRole = allowedRoles.some((role) => role.toLowerCase() === userRole);

    if (!hasRole) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-4">
          <div className="max-w-md w-full p-8 rounded-2xl bg-slate-900/90 border border-red-500/20 text-center shadow-2xl">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Access Restricted</h3>
            <p className="text-sm text-slate-400 mb-6">
              You do not have the required role permissions (Data Steward / Admin) to access this view or execute Human-in-the-Loop remediation approvals.
            </p>
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }
  }

  // 4. Authenticated & Authorized: Render route children
  return <>{children}</>;
};