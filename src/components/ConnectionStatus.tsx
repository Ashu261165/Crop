import { useState, useEffect } from 'react';
import { AlertCircle, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { checkBackendHealth } from '../utils/api';
import { quickHealthCheck } from '../utils/deployment-check';

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [backendHealthy, setBackendHealthy] = useState(true);
  const [showWarning, setShowWarning] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    // Check browser online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setIsOnline(navigator.onLine);

    // Check backend health with retry logic
    const checkHealth = async () => {
      if (isChecking) return; // Prevent concurrent checks
      
      try {
        setIsChecking(true);
        
        // Try the quick health check first (more reliable)
        let healthy = await quickHealthCheck();
        
        // If that fails, try the full health check
        if (!healthy) {
          console.log('[ConnectionStatus] Quick check failed, trying full check...');
          healthy = await checkBackendHealth();
        }
        
        setBackendHealthy(healthy);
        
        if (healthy) {
          // Reset retry count on success
          setRetryCount(0);
          // Auto-dismiss warning after successful check
          if (showWarning) {
            setTimeout(() => setShowWarning(false), 2000);
          }
        } else {
          setShowWarning(true);
          setRetryCount(prev => prev + 1);
        }
      } catch (error) {
        console.error('[ConnectionStatus] Health check error:', error);
        setBackendHealthy(false);
        setShowWarning(true);
        setRetryCount(prev => prev + 1);
      } finally {
        setIsChecking(false);
      }
    };

    // Initial check with a slight delay to allow app to initialize
    setTimeout(checkHealth, 1000);
    
    // Check every 30 seconds, or more frequently if there are failures
    const interval = setInterval(checkHealth, retryCount > 0 ? 10000 : 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [retryCount]);
  
  const handleRetry = async () => {
    setIsChecking(true);
    try {
      const healthy = await quickHealthCheck();
      setBackendHealthy(healthy);
      if (healthy) {
        setShowWarning(false);
        setRetryCount(0);
      }
    } catch (error) {
      console.error('[ConnectionStatus] Manual retry failed:', error);
    } finally {
      setIsChecking(false);
    }
  };

  if (!showWarning && isOnline && backendHealthy) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-white px-4 py-2 flex items-center justify-center gap-3">
      {!isOnline ? (
        <>
          <WifiOff className="w-5 h-5" />
          <span>No internet connection</span>
        </>
      ) : !backendHealthy ? (
        <>
          <AlertCircle className="w-5 h-5" />
          <span>
            {isChecking 
              ? 'Checking server connection...' 
              : retryCount > 3 
                ? 'Server is not responding. The deployment may be in progress. Please wait 20-30 seconds.'
                : 'Unable to connect to server. Please try again.'}
          </span>
          {retryCount > 0 && !isChecking && (
            <span className="text-sm opacity-90">(Retry {retryCount})</span>
          )}
        </>
      ) : null}
      
      <div className="ml-auto flex gap-2">
        {!backendHealthy && (
          <button
            onClick={handleRetry}
            disabled={isChecking}
            className="px-3 py-1 bg-white/20 rounded hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            {isChecking ? 'Checking...' : 'Retry'}
          </button>
        )}
        <button
          onClick={() => setShowWarning(false)}
          className="px-3 py-1 bg-white/20 rounded hover:bg-white/30"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
