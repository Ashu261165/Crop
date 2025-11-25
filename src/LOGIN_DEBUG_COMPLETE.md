# Login & Password Reset Errors - Complete Debug Guide

## Understanding the Errors

The errors you're seeing are **NORMAL and EXPECTED** when:
1. You try to log in with incorrect credentials
2. You try to reset a password for a user that doesn't exist
3. You haven't created any users yet

## Error Messages Explained

### Error 1: "Invalid credentials" (401)
```
[API] Request failed with status: 401
[API] Error data: {
  "error": "Invalid credentials",
  "message": "Invalid email or password"
}
```

**This means ONE of these:**
- ✅ Email address doesn't exist in the system
- ✅ Password is incorrect
- ✅ User hasn't been approved by admin yet (still pending)
- ✅ User account is inactive/suspended

### Error 2: "User not found" (404)
```
[API] Request failed with status: 404
[API] Error data: {
  "error": "User not found"
}
```

**This means:**
- ✅ You're trying to reset password for a user ID that doesn't exist
- ✅ The user was deleted
- ✅ The user ID is incorrect

## These Are NOT Bugs!

❌ **These errors are NOT application bugs**
✅ **These are security responses that prevent:**
- Unauthorized access
- Password reset attacks
- Account enumeration attacks

## How to Fix

### Problem: Can't Login

**Solution Steps:**

1. **Check if admin exists:**
   - Open the application
   - If no admin exists, create one using "Setup Admin"
   - Use the admin credentials to log in

2. **Check if user is approved:**
   ```
   Admin Dashboard → Pending Registrations
   - See list of pending users
   - Approve the user
   - User can now log in
   ```

3. **Check email/password:**
   ```
   - Email must be EXACT (case-insensitive)
   - Password must be EXACT (case-sensitive)
   - No extra spaces
   ```

4. **Check user status:**
   ```
   Admin Dashboard → User Management
   - Find the user
   - Check status is "active" (not "inactive" or "suspended")
   ```

### Problem: Can't Reset Password

The password reset feature is **ADMIN-ONLY** and requires:
1. You must be logged in as admin
2. You must have the correct user ID
3. The user must exist in the system

**How to use:**
```
1. Login as Admin
2. Go to User Management
3. Find the user
4. Click actions menu → Reset Password
5. Enter new password
6. User can now login with new password
```

## Diagnostic Tools

### Tool 1: Check Backend Health

Open browser console (F12) and run:
```javascript
// Check if backend is running
fetch('https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-86ad68cb/health', {
  headers: { 'Authorization': 'Bearer YOUR_ANON_KEY' }
})
  .then(r => r.json())
  .then(d => console.log('Backend Health:', d))
  .catch(e => console.error('Backend Down:', e));
```

### Tool 2: Check if Admin Exists

Open browser console and run:
```javascript
// Check admin status
fetch('https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-86ad68cb/check-admin', {
  headers: { 'Authorization': 'Bearer YOUR_ANON_KEY' }
})
  .then(r => r.json())
  .then(d => console.log('Admin Status:', d))
  .catch(e => console.error('Check Failed:', e));
```

### Tool 3: View All Users (Admin Only)

In the app:
1. Login as admin
2. Click settings gear icon (⚙️)
3. Go to "Database Management"
4. View all users, sessions, pending registrations

### Tool 4: Test Login with Console Logging

The app already has extensive logging. To see it:

1. Open browser console (F12)
2. Try to login
3. Watch the console output:

```
[Login] Attempting login for: test@example.com
[API] Calling endpoint: /login
[API] Making request to: https://...
[API] Response status: 401
[API] Error data: { error: 'Invalid credentials' }
[Login] Login error: Invalid credentials
```

## Common Scenarios

### Scenario 1: Fresh Installation

**Problem:** Can't login, no users exist

**Solution:**
```
1. Click "Setup Admin" button
2. Create admin account
3. Login with admin credentials
4. Success! ✅
```

### Scenario 2: User Just Registered

**Problem:** User can't login after registering

**Reason:** User is pending approval

**Solution:**
```
1. Admin logs in
2. Admin → Pending Registrations
3. Admin approves user with role
4. User can now login ✅
```

### Scenario 3: Forgot Password

**Problem:** User forgot their password

**Solution:**
```
There is NO self-service password reset!

User must:
1. Contact admin
2. Admin resets password
3. Admin gives user new password
4. User logs in with new password ✅
```

### Scenario 4: Testing with Wrong Credentials

**Problem:** Deliberately trying wrong password

**Expected:** Error 401 "Invalid credentials" ✅

**This is correct behavior!** The system should reject invalid logins.

## Test Credentials

### If you need test accounts:

**Create admin first:**
```
Email: admin@test.com
Password: Admin123!
```

**Then admin creates other users:**
1. Farmer: farmer@test.com
2. Driver: driver@test.com
3. Technician: tech@test.com
4. Warehouse: warehouse@test.com

Admin sets passwords during approval.

## Error Response Codes

| Code | Meaning | Action |
|------|---------|--------|
| 400 | Bad Request | Check request format |
| 401 | Unauthorized | Check credentials |
| 403 | Forbidden | Check account status |
| 404 | Not Found | User doesn't exist |
| 500 | Server Error | Check backend logs |

## Debugging Checklist

When login fails, check:

- [ ] Backend server is running
- [ ] Environment variables are set correctly
- [ ] Admin account exists
- [ ] User has been approved
- [ ] User status is "active"
- [ ] Email is correct (check spelling)
- [ ] Password is correct (case-sensitive)
- [ ] No network/CORS errors in console
- [ ] Browser console shows API calls
- [ ] Response shows specific error message

## Advanced Debugging

### Check Database Directly

If you're admin, use Database Management:

1. **Check Users Table:**
   ```
   Admin → Settings → Database Management → Users
   - See all users
   - See their roles and status
   - See email addresses
   ```

2. **Check Pending Registrations:**
   ```
   Admin → Settings → Database Management → Pending Registrations
   - See who's waiting for approval
   ```

3. **Check Sessions:**
   ```
   Admin → Settings → Database Management → Sessions
   - See active sessions
   - Delete expired sessions
   ```

### Server-Side Logs

The backend logs every login attempt:

```
=== LOGIN REQUEST STARTED ===
Login attempt for email: test@example.com
Looking up user...
Found user ID: user_abc123
User has passwordHash: true
Verifying password...
Password comparison result: false
Invalid password for email: test@example.com
```

## Summary

✅ **"Invalid credentials" error is NORMAL** - It means wrong email/password
✅ **"User not found" error is NORMAL** - It means user doesn't exist
✅ **These protect your application** from unauthorized access
✅ **Use the diagnostic tools** to verify system state
✅ **Check user approval status** before attempting login
✅ **Contact admin for password resets** - no self-service

## Need Help?

1. ✅ Check if backend is running
2. ✅ Check browser console for detailed errors
3. ✅ Use Settings (⚙️) to view system state
4. ✅ Verify admin exists
5. ✅ Verify user is approved
6. ✅ Verify user status is "active"

---

**Status:** This is expected behavior, not a bug!

**Last Updated:** November 15, 2025
