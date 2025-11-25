# Analytics 401 Error - Debugging & Fix Guide

## Problem
When clicking "Load Analytics" in the Admin Panel, a 401 error appears: "server returned 401: error"

## What Was Done

### 1. Enhanced Server-Side Logging
Added comprehensive logging to the authentication middleware and analytics endpoint to help diagnose the issue:

**Authentication Middleware (`/supabase/functions/server/index.tsx`)**:
- Logs when authentication is checked
- Shows if X-Session-Token header is present
- Displays token length and session lookup details
- Reports session expiry status
- Shows user authentication success/failure

**Analytics Endpoint**:
- Logs when analytics request starts
- Shows authenticated user details
- Reports data fetching progress
- Logs successful completion or errors

### 2. Enhanced Client-Side Logging
Updated the AdminAnalytics component to provide better error diagnostics:

**AdminAnalytics Component (`/components/AdminAnalytics.tsx`)**:
- Logs auth token presence and length
- Shows request headers being sent
- Displays detailed 401 error information
- Provides specific guidance for authentication failures

### 3. Added Diagnostic Tools

#### New Endpoint: `/make-server-86ad68cb/check-session`
A dedicated endpoint to test if a session token is valid.

**Features**:
- Checks if token exists in database
- Verifies session hasn't expired
- Confirms user still exists
- Returns detailed diagnostic information

**Usage** (from browser console):
```javascript
const token = localStorage.getItem('authToken');
fetch('https://[PROJECT_ID].supabase.co/functions/v1/make-server-86ad68cb/check-session', {
  headers: { 'X-Session-Token': token }
}).then(r => r.json()).then(console.log);
```

#### Enhanced Diagnostic Endpoint
Updated `/make-server-86ad68cb/diagnostic` to include:
- Active vs expired sessions count
- Session creation and expiry times
- Token prefix for identification

#### UI Test Button
Added "Test Session" button in AdminAnalytics that:
- Calls the check-session endpoint
- Shows toast notifications with results
- Helps identify authentication issues quickly

## How to Debug the 401 Error

### Step 1: Check Browser Console
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Click "Load Analytics"
4. Look for log messages starting with `[AdminAnalytics]` and `[Auth Middleware]`

### Step 2: Use Test Session Button
1. In Admin Panel, go to Analytics tab
2. Click "Test Session" button
3. Read the toast notification:
   - ✅ **If valid**: Shows user email and role - proceed to Step 4
   - ❌ **If invalid**: Shows specific error - proceed to Step 3

### Step 3: Common Issues & Solutions

#### Issue: "Session not found in database"
**Cause**: The session token in localStorage doesn't exist in the server database.

**Solutions**:
1. **Re-login**: Log out and log back in to create a fresh session
2. **Check Server Logs**: The session might not have been created during login
3. **Verify Token**: Check if localStorage has the correct authToken

**How to Check**:
```javascript
// In browser console
console.log('Token:', localStorage.getItem('authToken'));
console.log('User:', localStorage.getItem('currentUser'));
```

#### Issue: "Session has expired"
**Cause**: The session token has passed its expiration time.

**Solution**: 
1. Log out and log back in
2. If "Remember Me" was unchecked, session expires after 24 hours
3. If "Remember Me" was checked, session expires after 30 days

#### Issue: "No session token provided"
**Cause**: No authToken in localStorage.

**Solution**: 
1. Make sure you're logged in
2. Check if login was successful
3. Try logging in again

#### Issue: "User not found"
**Cause**: User account was deleted after session was created.

**Solution**: 
1. Contact system administrator
2. Re-register and get approved again

### Step 4: Check Server Logs
If the session is valid but analytics still fails, check the Supabase Function logs:

1. Go to Supabase Dashboard
2. Navigate to Edge Functions
3. View logs for `make-server-86ad68cb`
4. Look for `[Analytics]` and `[Auth Middleware]` entries

### Step 5: Use Diagnostic Endpoint
Get complete system state:

```javascript
fetch('https://[PROJECT_ID].supabase.co/functions/v1/make-server-86ad68cb/diagnostic')
  .then(r => r.json())
  .then(data => {
    console.log('Total Sessions:', data.sessions.total);
    console.log('Active Sessions:', data.sessions.active);
    console.log('Expired Sessions:', data.sessions.expired);
    console.log('Session Details:', data.sessions.list);
  });
```

## Most Likely Cause

Based on the error "server returned 401: error", the most likely causes are:

1. **Session Expired**: The admin logged in a while ago and the 24-hour session expired
2. **Session Not Created**: There was an error during login that prevented the session from being saved to the database
3. **Token Mismatch**: The token in localStorage doesn't match what's in the database

## Quick Fix

**Try this first**:
1. Log out of the system
2. Log back in with admin credentials
3. Ensure "Remember Me" is checked if you want a longer session
4. Try loading analytics again

**If that doesn't work**:
1. Click "Test Session" button
2. Read the error message
3. Follow the specific guidance provided

## Monitoring

All authentication attempts and analytics requests now generate detailed console logs:

**Frontend logs** (Browser Console):
- `[AdminAnalytics]` - Analytics loading process
- `[Session Check]` - Session validation tests

**Backend logs** (Supabase Function Logs):
- `[Auth Middleware]` - Authentication checks
- `[Analytics]` - Analytics data retrieval
- `=== REQUEST STARTED/COMPLETED ===` - Request boundaries

## Technical Details

### Authentication Flow
1. Frontend reads `authToken` from localStorage
2. Frontend sends token in `X-Session-Token` header
3. Server middleware looks up `session:${token}` in KV store
4. Server checks session expiry
5. Server fetches user from `user:${userId}`
6. If all checks pass, request proceeds to analytics endpoint
7. Analytics endpoint verifies user role is 'admin'
8. Analytics data is compiled and returned

### Session Structure
```javascript
{
  userId: "...",
  token: "...",
  createdAt: "2024-11-13T...",
  expiresAt: "2024-11-14T..."  // +24h or +720h if rememberMe
}
```

### Key Storage Pattern
- Sessions: `session:${token}`
- Users: `user:${userId}`
- Email Lookup: `user_email:${email}`

## Next Steps

After the 401 error is resolved:
1. Monitor the logs for any recurring patterns
2. Consider implementing automatic session refresh
3. Add a session timeout warning to the UI
4. Implement activity-based session extension

---

**Note**: All diagnostic tools are safe to use in production as they don't expose sensitive information like passwords or full authentication tokens.
