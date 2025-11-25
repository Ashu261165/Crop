# Login Credential Errors - Complete Fix Guide

## Problem Summary
Getting **401 "Invalid credentials" error** when trying to log in with correct email and password.

## Root Causes
1. **Password hash mismatch** - Password in database doesn't match what you're entering
2. **User not approved** - Account is still pending admin approval
3. **Account inactive** - User status is not "active"
4. **Email normalization** - Email stored differently than what you're entering

## Quick Fix Solutions

### Solution 1: Use the Built-in Diagnostic Tools (RECOMMENDED)

1. **Open Diagnostic Mode**
   - On the login page, click the **⚙️ Settings icon** in the top-right corner
   - Or add `?health=true` to your URL

2. **Check Database Contents**
   - Click "Database Contents" to expand the section
   - Look at the list of registered users
   - Check for:
     - ✓ Email matches what you're trying to log in with
     - ✓ Status is "active" (not "inactive" or "suspended")
     - ✓ Password shows "✓ Valid" (not "✗ Invalid" or "Missing")

3. **Test Your Credentials**
   - Scroll down to the "Test Login Credentials" section
   - Enter your email and password
   - Click "Test Login"
   - This will tell you exactly what's wrong without logging you in

4. **Reset Password (Admin Only)**
   - If you're logged in as an admin, you'll see a "Reset" button next to each user
   - Click it to reset any user's password
   - This will:
     - Create a new secure password hash
     - Invalidate all existing sessions for that user
     - Allow them to log in with the new password

### Solution 2: Manual Password Reset via Backend

If you have admin access but can't log in, you can reset passwords directly:

```bash
# Use the diagnostic endpoint to see all users
curl https://{your-project-id}.supabase.co/functions/v1/make-server-86ad68cb/diagnostic

# Then reset the password via admin endpoint (requires admin login)
curl -X POST https://{your-project-id}.supabase.co/functions/v1/make-server-86ad68cb/users/{userId}/reset-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {anon-key}" \
  -H "X-Session-Token: {your-session-token}" \
  -d '{"newPassword": "newpassword123"}'
```

### Solution 3: Create a New Admin Account

If no one can log in (including admins):

1. Go to the login page
2. You should see a **red alert** saying "Setup Required: No admin account exists"
3. Click **"Setup Admin Account Now"**
4. Fill in the form with:
   - Email
   - Password (minimum 8 characters)
   - Full name
   - Phone number
   - Address
5. This creates a fresh admin account with a valid password hash

### Solution 4: Check Pending Registrations

If you registered but can't log in:

1. Your account might be pending approval
2. Ask an admin to:
   - Log in to the admin dashboard
   - Go to "Pending Registrations"
   - Find your email
   - Select a role (e.g., "Farmer", "Driver", "Warehouse Manager")
   - Click "Accept"
3. Once approved, you can log in

## Common Error Messages & Solutions

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Invalid credentials" | Wrong password or user doesn't exist | Use Test Login tool to diagnose |
| "Account inactive" | User status is not "active" | Admin must change status to "active" |
| "No admin account exists" | System not initialized | Create admin account via setup |
| "Please wait for admin approval" | Account pending | Wait for admin to approve |

## Prevention Tips

1. **Always use strong passwords** (minimum 8 characters)
2. **Remember the exact email** you used to register (case doesn't matter, but typos do)
3. **Admins should regularly check** Pending Registrations
4. **Use the "Remember me" checkbox** to avoid frequent re-logins

## Technical Details

### How Login Works

1. Email is normalized (lowercased and trimmed)
2. System looks up user by email: `user_email:{normalized-email}`
3. Retrieves user data: `user:{userId}`
4. Checks if status is "active"
5. Verifies password using bcrypt: `bcrypt.compareSync(password, user.passwordHash)`
6. Creates session token if all checks pass

### Password Hash Requirements

- Must be bcrypt hash (starts with `$2a$`, `$2b$`, or `$2y$`)
- Generated with salt rounds = 10
- Length typically 60 characters
- Example: `$2a$10$N9qo8uLOickgx2ZMRZoMye...`

### Diagnostic Endpoint

Public endpoint to check system health:
```
GET https://{project-id}.supabase.co/functions/v1/make-server-86ad68cb/diagnostic
```

Returns:
- Total users by role
- Active/inactive counts
- Password hash validity for each user
- Pending registrations
- Session counts

## Step-by-Step Troubleshooting

### Step 1: Verify Backend is Running
```bash
# Test health endpoint
curl https://{project-id}.supabase.co/functions/v1/make-server-86ad68cb/health
# Should return: {"status":"ok"}
```

### Step 2: Check User Exists
1. Open Diagnostic Mode (Settings icon on login page)
2. Expand "Database Contents"
3. Look for your email in the user list
4. If not there → Register or ask admin to create account

### Step 3: Check Account Status
- Status should be "active" (green badge)
- If "inactive" → Ask admin to activate
- If not in list → Account may be pending approval

### Step 4: Test Password Hash
- Look at "Password" column in diagnostic mode
- Should show "✓ Valid" with a green checkmark
- If "✗ Invalid" or "Missing" → Password needs to be reset

### Step 5: Test Credentials
- Use the "Test Login Credentials" tool in Diagnostic Mode
- Enter exact email and password
- Read the error message for specific guidance

### Step 6: Reset Password
- Admin logs in
- Opens Diagnostic Mode
- Clicks "Reset" button next to problem user
- Sets new password (min 8 characters)
- User can now log in with new password

## API Functions Reference

### Frontend (utils/api.tsx)
```typescript
// Reset user password (admin only)
resetUserPassword(userId: string, newPassword: string)

// Test login without creating session
// (Custom implementation in TestLogin.tsx)
```

### Backend (supabase/functions/server/index.tsx)
```typescript
// Password reset endpoint
POST /make-server-86ad68cb/users/:id/reset-password
Body: { newPassword: string }
Headers: { X-Session-Token: admin-token }

// Diagnostic endpoint
GET /make-server-86ad68cb/diagnostic
Public endpoint - no auth required
```

## Need More Help?

1. **Check the browser console** (F12) for detailed error logs
2. **Run full diagnostics** via Settings icon on login page
3. **Clear browser cache** and try again
4. **Ensure backend is deployed** and running
5. **Verify environment variables** are set correctly

## Security Notes

⚠️ **Important Security Information**:
- Password reset endpoint requires admin authentication
- All passwords are hashed with bcrypt before storage
- Never store plain-text passwords
- Password hashes are excluded from API responses
- Sessions are invalidated after password reset
- Test Login tool doesn't create actual sessions

## Files Modified

This fix includes:
1. `/supabase/functions/server/index.tsx` - Added password reset endpoint
2. `/utils/api.tsx` - Added `resetUserPassword()` function
3. `/components/PasswordReset.tsx` - New password reset dialog component
4. `/components/TestLogin.tsx` - New credential testing component
5. `/components/DiagnosticMode.tsx` - Enhanced with password reset and test login
6. `/LOGIN_CREDENTIAL_FIX.md` - This comprehensive guide

---

**Last Updated**: November 13, 2025  
**CropTrace360** - Tobacco Tracing Application
