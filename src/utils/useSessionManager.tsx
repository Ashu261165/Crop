import { useEffect, useRef, useCallback } from 'react';
import { refreshSession, verifySession, removeAuthToken } from './api';
import { toast } from 'sonner@2.0.3';

interface UseSessionManagerProps {
  onSessionExpired?: () => void;
  checkInterval?: number; // milliseconds
  refreshInterval?: number; // milliseconds
}

/**
 * Custom hook to manage session lifecycle
 * - Periodically verifies session is still valid
 * - Auto-refreshes session before it expires
 * - Calls onSessionExpired callback when session becomes invalid
 */
export function useSessionManager({
  onSessionExpired,
  checkInterval = 5 * 60 * 1000, // Check every 5 minutes
  refreshInterval = 15 * 60 * 1000, // Refresh every 15 minutes
}: UseSessionManagerProps = {}) {
  const checkTimerRef = useRef<NodeJS.Timeout | null>(null);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isCheckingRef = useRef(false);

  const handleSessionExpired = useCallback(() => {
    console.log('[SessionManager] Session expired, cleaning up...');
    
    // Clear all timers
    if (checkTimerRef.current) {
      clearInterval(checkTimerRef.current);
      checkTimerRef.current = null;
    }
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    
    // Clear auth data
    removeAuthToken();
    
    // Call the callback
    if (onSessionExpired) {
      onSessionExpired();
    }
  }, [onSessionExpired]);

  const checkSession = useCallback(async () => {
    // Prevent concurrent checks
    if (isCheckingRef.current) {
      console.log('[SessionManager] Check already in progress, skipping...');
      return;
    }

    isCheckingRef.current = true;
    
    try {
      console.log('[SessionManager] Checking session validity...');
      const isValid = await verifySession();
      
      if (!isValid) {
        console.log('[SessionManager] Session is no longer valid');
        handleSessionExpired();
      } else {
        console.log('[SessionManager] Session is valid');
      }
    } catch (error) {
      console.error('[SessionManager] Error checking session:', error);
      // If there's an error checking the session, assume it's expired
      handleSessionExpired();
    } finally {
      isCheckingRef.current = false;
    }
  }, [handleSessionExpired]);

  const refreshSessionIfNeeded = useCallback(async () => {
    try {
      console.log('[SessionManager] Attempting to refresh session...');
      const refreshed = await refreshSession();
      
      if (refreshed) {
        console.log('[SessionManager] Session refreshed successfully');
        // Optional: Show a subtle notification
        // toast.success('Session refreshed', { duration: 2000 });
      } else {
        console.log('[SessionManager] Failed to refresh session');
        // If refresh fails, check if session is still valid
        await checkSession();
      }
    } catch (error) {
      console.error('[SessionManager] Error refreshing session:', error);
      // If refresh fails, verify session is still valid
      await checkSession();
    }
  }, [checkSession]);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('authToken');
    
    if (!token) {
      console.log('[SessionManager] No auth token found, not starting session manager');
      return;
    }

    console.log('[SessionManager] Starting session manager...');
    console.log('[SessionManager] Check interval:', checkInterval, 'ms');
    console.log('[SessionManager] Refresh interval:', refreshInterval, 'ms');

    // Initial check
    checkSession();

    // Set up periodic session check
    checkTimerRef.current = setInterval(() => {
      checkSession();
    }, checkInterval);

    // Set up periodic session refresh
    refreshTimerRef.current = setInterval(() => {
      refreshSessionIfNeeded();
    }, refreshInterval);

    // Cleanup on unmount
    return () => {
      console.log('[SessionManager] Cleaning up session manager...');
      if (checkTimerRef.current) {
        clearInterval(checkTimerRef.current);
      }
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, [checkInterval, refreshInterval, checkSession, refreshSessionIfNeeded]);

  return {
    checkSession,
    refreshSession: refreshSessionIfNeeded,
  };
}
