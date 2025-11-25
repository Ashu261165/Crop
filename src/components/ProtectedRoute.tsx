import { ReactNode } from 'react';
import { getCurrentUser } from '../utils/api';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: string[];
  onUnauthorized: () => void;
}

export function ProtectedRoute({ children, allowedRoles, onUnauthorized }: ProtectedRouteProps) {
  const user = getCurrentUser();

  if (!user) {
    onUnauthorized();
    return null;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
          <div className="text-red-500 text-5xl mb-4">🚫</div>
          <h2 className="mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">
            You don't have permission to access this page.
          </p>
          <button
            onClick={onUnauthorized}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
