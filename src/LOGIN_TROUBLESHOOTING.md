# Login Troubleshooting Guide

## Error: "Invalid credentials - Invalid email or password"

This error occurs when:
1. **No admin account exists yet** - You need to create the first admin account
2. **Wrong email or password** - Double-check your credentials
3. **Account not approved yet** - Your registration is still pending admin approval
4. **Typing errors** - Email addresses are case-insensitive, but passwords are case-sensitive

## Step-by-Step Solutions

### Solution 1: Create Admin Account (First Time Setup)

If you're setting up the system for the first time:

1. On the login page, click **"Setup Admin Account"** (yellow button at bottom)
2. Fill in all the required fields:
   - Full Name (minimum 2 characters)
   - Email Address (valid email format)
   - Phone Number (minimum 10 digits)
   - Password (minimum 8 characters)
   - Confirm Password (must match)
   - Address (minimum 10 characters)
3. Click **"Create Admin Account"**
4. Wait for the success message
5. Return to the login page
6. Log in with the email and password you just created

### Solution 2: Verify Your Credentials

If you've already created an account:

1. **Check your email address:**
   - Make sure there are no typos
   - Email is NOT case-sensitive (admin@test.com = ADMIN@TEST.COM)
   - Remove any extra spaces

2. **Check your password:**
   - Password IS case-sensitive
   - Make sure Caps Lock is OFF
   - Check for typing errors
   - Password must be at least 8 characters

3. **If you registered as a non-admin user:**
   - Your account must be approved by an admin first
   - You'll see a success message after registration
   - Wait for admin approval before attempting to log in

### Solution 3: Check Account Status

For registered users (Farmer, Driver, Technician):

1. Your registration creates a "pending" request
2. An admin must approve your account and assign your role
3. Only AFTER approval can you log in
4. Contact your system administrator if your account hasn't been approved

### Solution 4: Browser Console Debugging

If you're still having issues:

1. Open browser developer tools (F12)
2. Go to the **Console** tab
3. Try to log in again
4. Look for error messages that say:
   - "User not found" → Email doesn't exist in system
   - "Invalid password" → Password is incorrect
   - "Account inactive" → Account exists but is not activated
   - "Session expired" → Clear your browser cache and try again

## Common Mistakes

### ❌ Using the wrong login page
- Make sure you're on the main login page, not the registration page

### ❌ Account not created yet
- If you haven't created an admin account, do that first
- If you registered as a user, wait for admin approval

### ❌ Browser autofill issues
- Disable autofill and type credentials manually
- Clear saved passwords if they're wrong

### ❌ Multiple accounts confusion
- Make sure you're using the email for the correct account
- Admin accounts are separate from user accounts

## Testing Your Setup

### Test 1: Check if admin exists
1. Go to browser console (F12)
2. Type: `localStorage.clear()` and press Enter
3. Refresh the page
4. If you see the login page with "Setup Admin Account" button, no admin exists

### Test 2: Verify backend connection
1. On the admin setup page, check if it says "Checking Backend Connection"
2. If it says "Backend Offline", the server is not running
3. Check the server logs for errors

### Test 3: Try a fresh account
1. If admin exists, try registering a new user
2. As admin, approve the new user
3. Try logging in with the new user credentials

## Still Having Issues?

If none of the above solutions work:

1. **Clear all data and start fresh:**
   ```javascript
   // In browser console (F12)
   localStorage.clear();
   location.reload();
   ```

2. **Check the server logs** for detailed error messages

3. **Verify password hashing** by checking if the stored password hash starts with `$2a$` or `$2b$`

4. **Contact support** with:
   - The exact error message
   - Browser console logs
   - Server logs
   - Steps you've already tried

## Quick Reference

| Error Message | Likely Cause | Solution |
|--------------|--------------|----------|
| "Invalid credentials" | Wrong email/password or account doesn't exist | Verify credentials or create admin account |
| "Account inactive" | Account not approved yet | Contact admin for approval |
| "Session expired" | Old session data | Clear browser cache/localStorage |
| "Backend Offline" | Server not running | Start the backend server |
| "User not found" | Email doesn't exist | Check spelling or create account |

## Password Requirements
- ✅ Minimum 8 characters
- ✅ Can contain letters, numbers, and special characters
- ✅ Case-sensitive
- ✅ No maximum length limit
