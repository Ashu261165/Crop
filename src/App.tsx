import { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import { RegisterForm } from './components/RegisterForm';
import { LoginForm } from './components/LoginForm';
import { AdminSetup } from './components/AdminSetup';
import { AdminPasswordReset } from './components/AdminPasswordReset';
import { FarmerDashboard } from './components/FarmerDashboard';
import { DriverDashboard } from './components/DriverDashboard';
import { TechnicianDashboard } from './components/TechnicianDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { WarehouseManagerDashboard } from './components/WarehouseManagerDashboard';
import { WarehouseDashboard } from './components/WarehouseDashboard';
import { ProcessingUnitDashboard } from './components/ProcessingUnitDashboard';
import { getCurrentUser, fetchCurrentUser } from './utils/api';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { GoogleMapsProvider } from './utils/googleMapsLoader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConnectionStatus } from './components/ConnectionStatus';
import { useSessionManager } from './utils/useSessionManager';

// Log app initialization
console.log('[CropTrace360] App initializing...', {
  url: window.location.href,
  timestamp: new Date().toISOString(),
  online: navigator.onLine,
  userAgent: navigator.userAgent
});

// Catch unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('[CropTrace360] Unhandled promise rejection:', event.reason);
  event.preventDefault(); // Prevent default browser handling
});

// Catch global errors
window.addEventListener('error', (event) => {
  console.error('[CropTrace360] Global error:', event.error || event.message);
});

type Page = 'login' | 'register' | 'admin-setup' | 'dashboard' | 'registration-success';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [showDebugInfo, setShowDebugInfo] = useState(false);

  // Session manager - only active when user is logged in
  const { checkSession } = useSessionManager({
    onSessionExpired: () => {
      console.log('[App] Session expired, redirecting to login...');
      setCurrentPage('login');
    },
    checkInterval: 5 * 60 * 1000, // Check every 5 minutes
    refreshInterval: 15 * 60 * 1000, // Refresh every 15 minutes
  });

  // Check session when user returns to tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && currentPage === 'dashboard') {
        console.log('[App] Tab became visible, checking session...');
        checkSession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentPage, checkSession]);

  useEffect(() => {
    // Add loading class to body for visual indicator
    document.body.classList.add('loading');
    
    // Listen for session expiration events
    const handleSessionExpired = (event: any) => {
      console.log('[App] Received session-expired event:', event.detail);
      setCurrentPage('login');
      // Show a user-friendly notification
      setInitError('Your session has expired. Please login again.');
      // Clear error after 5 seconds
      setTimeout(() => setInitError(null), 5000);
    };
    
    window.addEventListener('session-expired', handleSessionExpired);
    
    // Maximum timeout for the entire initialization process
    const maxInitTimeout = setTimeout(() => {
      console.error('[App] Initialization timeout - forcing login page');
      setInitError('Initialization timeout. App will continue in safe mode.');
      setIsCheckingAuth(false);
      setCurrentPage('login');
      document.body.classList.remove('loading');
    }, 15000); // 15 second absolute maximum

    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        console.log('[App] Starting auth check...');
        const user = getCurrentUser();
        
        if (user) {
          console.log('[App] Found stored user, verifying session...');
          try {
            // Verify the session is still valid with a timeout
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Auth check timeout')), 8000)
            );
            
            await Promise.race([
              fetchCurrentUser(),
              timeoutPromise
            ]);
            
            console.log('[App] Session valid, redirecting to dashboard');
            setCurrentPage('dashboard');
          } catch (error: any) {
            // Session expired, invalid, or timeout - clear auth data and show login
            console.log('[Auth Check] Session check failed:', error.message);
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
            setCurrentPage('login');
          }
        } else {
          console.log('[App] No stored user, showing login');
          setCurrentPage('login');
        }
      } catch (error: any) {
        console.error('[Auth Check] Unexpected error:', error);
        // On any error, default to login page
        setCurrentPage('login');
      } finally {
        // Always complete the auth check, even if there's an error
        clearTimeout(maxInitTimeout);
        setIsCheckingAuth(false);
        document.body.classList.remove('loading');
        console.log('[App] Auth check complete');
      }
    };

    // Small delay to ensure DOM is ready
    setTimeout(() => {
      checkAuth();
    }, 100);

    return () => {
      clearTimeout(maxInitTimeout);
      document.body.classList.remove('loading');
      window.removeEventListener('session-expired', handleSessionExpired);
    };
  }, []);

  const handleLoginSuccess = () => {
    setCurrentPage('dashboard');
  };

  const handleRegisterSuccess = () => {
    setCurrentPage('registration-success');
  };

  const handleLogout = () => {
    setCurrentPage('login');
  };

  const renderDashboard = () => {
    const user = getCurrentUser();
    if (!user) {
      setCurrentPage('login');
      return null;
    }

    switch (user.role) {
      case 'farmer':
        return <FarmerDashboard onLogout={handleLogout} />;
      case 'driver':
        return <DriverDashboard onLogout={handleLogout} />;
      case 'technician':
        return <TechnicianDashboard onLogout={handleLogout} />;
      case 'admin':
        return <AdminDashboard onLogout={handleLogout} />;
      case 'warehouse_manager':
        return <WarehouseManagerDashboard onLogout={handleLogout} />;
      case 'warehouse':
        return <WarehouseDashboard onLogout={handleLogout} />;
      case 'processing_unit':
        return <ProcessingUnitDashboard onLogout={handleLogout} />;
      default:
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h2 className="text-gray-900 mb-2">Unknown Role</h2>
              <p className="text-gray-600 mb-4">Your account role is not recognized.</p>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        );
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-blue-50 to-green-50">
        <div className="text-center max-w-md mx-auto p-8">
          <Loader2 className="w-12 h-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Loading CropTrace360...</p>
          
          {/* Emergency skip button appears after 5 seconds */}
          <button
            onClick={() => {
              console.log('[App] User triggered emergency skip');
              setIsCheckingAuth(false);
              setCurrentPage('login');
            }}
            className="mt-4 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Taking too long? Click to continue
          </button>
          
          {/* Debug info toggle */}
          <button
            onClick={() => setShowDebugInfo(!showDebugInfo)}
            className="mt-2 text-xs text-gray-400 hover:text-gray-600"
          >
            {showDebugInfo ? 'Hide' : 'Show'} debug info
          </button>
          
          {/* Health check link */}
          <div className="mt-4">
            <a
              href="?health=true"
              className="text-xs text-blue-600 hover:text-blue-800 underline"
            >
              Run System Diagnostics
            </a>
          </div>
          
          {showDebugInfo && (
            <div className="mt-4 p-4 bg-white rounded-lg shadow text-left">
              <p className="text-xs text-gray-600 mb-2">
                <strong>URL:</strong> {window.location.href}
              </p>
              <p className="text-xs text-gray-600 mb-2">
                <strong>Online:</strong> {navigator.onLine ? 'Yes' : 'No'}
              </p>
              <p className="text-xs text-gray-600 mb-2">
                <strong>LocalStorage:</strong> {typeof localStorage !== 'undefined' ? 'Available' : 'Not available'}
              </p>
              <p className="text-xs text-gray-600">
                <strong>Browser:</strong> {navigator.userAgent.split(' ').slice(-2).join(' ')}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <GoogleMapsProvider>
      <ConnectionStatus />
      
      {/* Show initialization error if any */}
      {initError && (
        <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-lg z-50">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800">{initError}</p>
            </div>
            <button
              onClick={() => setInitError(null)}
              className="text-yellow-600 hover:text-yellow-800"
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      {currentPage === 'login' && (
        <LoginForm
          onSuccess={handleLoginSuccess}
          onRegister={() => setCurrentPage('register')}
          onAdminSetup={() => setCurrentPage('admin-setup')}
        />
      )}

      {currentPage === 'register' && (
        <RegisterForm
          onSuccess={handleRegisterSuccess}
          onBackToLogin={() => setCurrentPage('login')}
        />
      )}

      {currentPage === 'registration-success' && (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h2 className="text-green-800 mb-4">Registration Submitted!</h2>
              <p className="text-gray-600 mb-6">
                Your registration request has been submitted successfully. An administrator will
                review your application and you'll receive notification once your account is
                approved.
              </p>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
                <p className="text-sm text-blue-800">
                  <strong>What's next?</strong>
                  <br />
                  You'll receive an email notification once your account is approved. This usually
                  takes 1-2 business days.
                </p>
              </div>
              <button
                onClick={() => setCurrentPage('login')}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>
      )}

      {currentPage === 'admin-setup' && (
        <AdminSetup
          onSuccess={() => setCurrentPage('login')}
          onCancel={() => setCurrentPage('login')}
        />
      )}

      {currentPage === 'dashboard' && renderDashboard()}

      <Toaster position="top-right" />
    </GoogleMapsProvider>
  );
}

export default function App() {
  // Check if health check mode is requested via URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const showHealthCheck = urlParams.get('health') === 'true';
  const showPasswordReset = urlParams.get('reset-password') === 'true';

  // Password Reset Utility - EMERGENCY FIX FOR LOGIN ISSUES
  if (showPasswordReset) {
    const PasswordResetUtility = require('./PasswordResetUtility').default;
    return (
      <ErrorBoundary>
        <PasswordResetUtility />
        <Toaster position="top-right" />
      </ErrorBoundary>
    );
  }

  if (showHealthCheck) {
    const { HealthCheck } = require('./components/HealthCheck');
    return (
      <ErrorBoundary>
        <HealthCheck onContinue={() => {
          window.location.href = window.location.pathname;
        }} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}