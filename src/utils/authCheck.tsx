// Auth Check Utility
// Verifies that the user has both user data and auth token

import { getCurrentUser } from './api';

export function isFullyAuthenticated(): boolean {
  const user = getCurrentUser();
  const authToken = localStorage.getItem('authToken');
  
  const isAuth = !!user && !!authToken;
  
  if (!isAuth) {
    console.log('[Auth Check] Authentication incomplete:', {
      hasUser: !!user,
      hasToken: !!authToken,
      localStorageKeys: Object.keys(localStorage),
    });
  }
  
  return isAuth;
}

export function requireAuth(): boolean {
  if (!isFullyAuthenticated()) {
    console.error('[Auth Check] User is not fully authenticated. Token may be missing.');
    return false;
  }
  return true;
}
