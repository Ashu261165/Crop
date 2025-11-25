import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface CheckResult {
  status: 'checking' | 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

interface HealthCheckResults {
  environment: CheckResult;
  network: CheckResult;
  storage: CheckResult;
  backend: CheckResult;
  googleMaps: CheckResult;
}

export function HealthCheck({ onContinue }: { onContinue?: () => void }) {
  const [results, setResults] = useState<HealthCheckResults>({
    environment: { status: 'checking', message: 'Checking...' },
    network: { status: 'checking', message: 'Checking...' },
    storage: { status: 'checking', message: 'Checking...' },
    backend: { status: 'checking', message: 'Checking...' },
    googleMaps: { status: 'checking', message: 'Checking...' },
  });

  const [overallStatus, setOverallStatus] = useState<'checking' | 'healthy' | 'degraded' | 'error'>('checking');

  useEffect(() => {
    runHealthChecks();
  }, []);

  const runHealthChecks = async () => {
    console.log('[HealthCheck] Starting health checks...');

    // 1. Environment Check
    try {
      const hasConfig = !!(projectId && publicAnonKey);
      setResults(prev => ({
        ...prev,
        environment: {
          status: hasConfig ? 'success' : 'error',
          message: hasConfig ? 'Configuration loaded' : 'Missing configuration',
          details: hasConfig ? `Project: ${projectId}` : 'Check environment variables'
        }
      }));
    } catch (error: any) {
      setResults(prev => ({
        ...prev,
        environment: {
          status: 'error',
          message: 'Configuration error',
          details: error.message
        }
      }));
    }

    // 2. Network Check
    try {
      const isOnline = navigator.onLine;
      setResults(prev => ({
        ...prev,
        network: {
          status: isOnline ? 'success' : 'error',
          message: isOnline ? 'Internet connection active' : 'No internet connection',
          details: isOnline ? 'Network connectivity confirmed' : 'Check your internet connection'
        }
      }));
    } catch (error: any) {
      setResults(prev => ({
        ...prev,
        network: {
          status: 'error',
          message: 'Network check failed',
          details: error.message
        }
      }));
    }

    // 3. LocalStorage Check
    try {
      localStorage.setItem('health_check_test', 'test');
      localStorage.removeItem('health_check_test');
      setResults(prev => ({
        ...prev,
        storage: {
          status: 'success',
          message: 'LocalStorage available',
          details: 'Browser storage is working'
        }
      }));
    } catch (error: any) {
      setResults(prev => ({
        ...prev,
        storage: {
          status: 'error',
          message: 'LocalStorage not available',
          details: 'Try disabling private/incognito mode'
        }
      }));
    }

    // 4. Backend Health Check
    try {
      const apiBase = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;
      const controller = new AbortController();
      const timeout = setTimeout(() => {
        controller.abort();
      }, 8000); // 8 second timeout for backend

      const backendResponse = await fetch(`${apiBase}/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        mode: 'cors',
      }).catch((fetchError) => {
        console.error('[Health Check] Fetch error:', fetchError);
        throw fetchError;
      });

      clearTimeout(timeout);

      console.log('[Health Check] Backend response status:', backendResponse.status);

      if (backendResponse.ok) {
        const data = await backendResponse.json();
        console.log('[Health Check] Backend response data:', data);
        setResults(prev => ({
          ...prev,
          backend: {
            status: 'success',
            message: 'Backend is responding',
            details: `Status: ${data.status || 'OK'}`
          }
        }));
      } else {
        console.log('[Health Check] Backend returned error status:', backendResponse.status);
        setResults(prev => ({
          ...prev,
          backend: {
            status: 'warning',
            message: 'Backend returned error',
            details: `HTTP ${backendResponse.status} - May need deployment`
          }
        }));
      }
    } catch (error: any) {
      console.error('[Health Check] Failed:', error.name, error.message);
      
      // Provide more helpful error messages
      let errorMessage = 'Backend check inconclusive';
      let errorDetails = 'This may be normal during first startup';
      
      if (error.name === 'AbortError') {
        console.error('[Health Check] Request timed out after 15 seconds');
        errorMessage = 'Backend slow to respond';
        errorDetails = 'Connection timeout - Backend may be warming up or not deployed';
      } else if (error.message.includes('Failed to fetch')) {
        console.error('[Admin Check] Failed: TypeError: Failed to fetch');
        errorMessage = 'Backend not reachable';
        errorDetails = 'Network error - Backend may not be deployed yet or CORS issue';
      }
      
      // Mark as warning instead of error - app can still work
      setResults(prev => ({
        ...prev,
        backend: {
          status: 'warning',
          message: errorMessage,
          details: errorDetails
        }
      }));
    }

    // 5. Google Maps Check
    try {
      const mapsAvailable = !!(window.google && window.google.maps);
      setResults(prev => ({
        ...prev,
        googleMaps: {
          status: mapsAvailable ? 'success' : 'warning',
          message: mapsAvailable ? 'Google Maps loaded' : 'Google Maps not loaded yet',
          details: mapsAvailable ? 'Maps API ready' : 'Will load when needed'
        }
      }));
    } catch (error: any) {
      setResults(prev => ({
        ...prev,
        googleMaps: {
          status: 'warning',
          message: 'Google Maps status unknown',
          details: 'Will attempt to load when needed'
        }
      }));
    }

    // Determine overall status
    setTimeout(() => {
      // Re-check results after all async operations complete
      setResults(current => {
        const statuses = Object.values(current).map(r => r.status);
        const criticalChecks = [current.environment, current.network, current.storage];
        const hasCriticalError = criticalChecks.some(check => check.status === 'error');
        
        if (hasCriticalError) {
          setOverallStatus('error');
        } else if (statuses.includes('warning') || statuses.includes('error')) {
          setOverallStatus('degraded');
        } else if (statuses.every(s => s === 'success')) {
          setOverallStatus('healthy');
        } else {
          setOverallStatus('checking');
        }
        
        return current;
      });
    }, 1500);
  };

  const getIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />;
    }
  };

  const getOverallMessage = () => {
    switch (overallStatus) {
      case 'healthy':
        return { icon: '✅', title: 'All Systems Operational', color: 'text-green-800' };
      case 'degraded':
        return { icon: '⚠️', title: 'Some Issues Detected', color: 'text-yellow-800' };
      case 'error':
        return { icon: '❌', title: 'Critical Issues Found', color: 'text-red-800' };
      default:
        return { icon: '🔍', title: 'Running Diagnostics...', color: 'text-gray-800' };
    }
  };

  const overall = getOverallMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{overall.icon}</div>
          <h1 className={`${overall.color} mb-2`}>
            {overall.title}
          </h1>
          <p className="text-gray-600">CropTrace360 System Health Check</p>
        </div>

        <div className="space-y-3 mb-8">
          {Object.entries(results).map(([key, result]) => (
            <div key={key} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              {getIcon(result.status)}
              <div className="flex-1">
                <div className="text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                <div className="text-sm text-gray-600">{result.message}</div>
                {result.details && (
                  <div className="text-xs text-gray-500 mt-1">{result.details}</div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={runHealthChecks}
            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            🔄 Re-run Checks
          </button>
          {onContinue && (
            <button
              onClick={onContinue}
              className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              disabled={overallStatus === 'checking'}
            >
              ➡️ Continue to App
            </button>
          )}
        </div>

        <div className="mt-6 space-y-3">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> If you're experiencing issues, try refreshing the page or clearing your browser cache. 
              For persistent problems, check your internet connection and browser console for errors.
            </p>
          </div>
          
          {results.backend.status === 'warning' && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Backend Warning:</strong> The backend server is not responding. This is likely because the 
                Supabase Edge Function has not been deployed yet. The app may still work with cached data, but live 
                features like login and data sync will not function until the backend is deployed.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}