# Login Error Fix Guide

## Problem
You're encountering a **401 "Invalid credentials"** error when trying to log in. This error occurs when:
1. No admin account exists in the database yet
2. The email/password combination doesn't match any existing user
3. The user account exists but the password is incorrect

## Solution Steps

### Step 1: Use the Diagnostic Tool

I've enhanced the diagnostic tool to help you troubleshoot login issues:

1. **Open the Login Page**
2. **Click the Settings icon** (⚙️) in the top-right corner
3. **View System Diagnostics** - This will show:
   - System health status
   - Whether an admin account exists
   - Database contents (click "Database Contents" to expand)
   - List of all registered users with their roles and status

### Step 2: Check If Admin Exists

The diagnostic tool will tell you:
- **If no admin exists**: You'll see "No users found" message
- **If admin exists**: You'll see a list of users including admin accounts

### Step 3: Create Admin Account (If Needed)

If **NO admin account exists**:

1. **On the Login Page**, scroll down to see the "Setup Required" warning box (red background)
2. **Click "Setup Admin Account Now"** button
3. **Fill in the admin registration form**:
   - Full Name: (your name)
   - Email: (your email - remember this!)
   - Phone Number: (your phone)
   - Password: (at least 8 characters - remember this!)
   - Address: (your address)
4. **Click "Create Admin Account"**
5. **Wait for success message**
6. **Return to Login Page**

### Step 4: Login with Correct Credentials

Now you can login:

1. **Enter the exact email** you used during admin setup
2. **Enter the exact password** you used during admin setup
3. **Click "Sign In"**

## Common Issues and Solutions

### Issue 1: "Invalid credentials" Error
**Cause**: Email or password doesn't match

**Solutions**:
- Open Diagnostic Tool (Settings icon) and check if your email exists in the database
- Make sure you're using the correct email (check for typos, extra spaces)
- Make sure you're using the correct password (passwords are case-sensitive)
- If you forgot your password, you'll need to use the diagnostic tool to see which email accounts exist

### Issue 2: "No admin account exists" Error
**Cause**: Database is empty, no admin has been created

**Solution**:
- Click the "Setup Admin Account Now" button on the login page
- Follow the admin setup process
- Then login with those credentials

### Issue 3: Account Exists But Can't Login
**Cause**: Account might be inactive or password hash is invalid

**Solution**:
1. Open Diagnostic Tool
2. Click "Database Contents" to expand
3. Look for your email in the user list
4. Check the "Password" status:
   - ✓ Valid = password hash is good
   - ✗ Invalid = password hash is corrupted
   - Missing = no password set
5. Check the account status badge (should be "active", not "inactive")

If password is invalid or missing, you'll need to:
- Create a new account with a different email, OR
- Use the diagnostic tool to identify other admin accounts that can help

### Issue 4: Created Admin But Still Can't Login
**Possible causes**:
1. **Typo in email during setup** - Check diagnostic tool to see what email was actually saved
2. **Typo in email during login** - Double-check your email spelling
3. **Wrong password** - Password is case-sensitive and must match exactly

**Solution**:
1. Open Diagnostic Tool
2. Check "Database Contents" section
3. Verify your email appears in the user list
4. Verify it shows "✓ Valid" for password
5. Verify status is "active"
6. If everything looks good, carefully re-type your credentials

## Testing Your Login

After creating an admin account:

1. **Email**: Use the EXACT email you registered with (lowercase, no spaces)
2. **Password**: Use the EXACT password (case-sensitive, no typos)
3. **Check "Remember me"** if you want to stay logged in for 30 days
4. **Click "Sign In"**

## Warehouse Manager Login Process

To access the Warehouse Manager Dashboard:

### Option A: New Warehouse Manager Account

1. **Register** a new user account (click "Register here" on login page)
2. **Wait** for admin approval
3. **Admin logs in** and goes to "Registrations" tab
4. **Admin selects "Warehouse Manager"** role from dropdown
5. **Admin clicks "Accept"**
6. **Warehouse Manager logs in** with their credentials
7. **Automatically redirected** to Warehouse Manager Dashboard

### Option B: Convert Existing User

1. **Admin logs in**
2. **Go to "Users" tab**
3. **Find the user** in the list
4. **Change role to "warehouse_manager"** in the dropdown
5. **User logs out and logs back in**
6. **Automatically redirected** to Warehouse Manager Dashboard

## Quick Diagnostic Commands

Open browser console (F12) and run:

```javascript
// Check what's in localStorage
console.log('Auth Token:', localStorage.getItem('authToken'));
console.log('Current User:', localStorage.getItem('currentUser'));

// Clear everything and start fresh
localStorage.clear();
location.reload();
```

## Still Having Issues?

If you're still having trouble:

1. **Open Diagnostic Tool** - Get the full system status
2. **Take a screenshot** of the diagnostic results
3. **Check browser console** (F12) for error messages
4. **Try clearing cache**: On login page, click "Clear Cache" link
5. **Try a different browser** to rule out browser-specific issues

## Success Indicators

You'll know login is working when:
- ✅ No error message appears
- ✅ You see a "Login successful!" toast notification
- ✅ You're redirected to a dashboard (not the login page)
- ✅ The dashboard shows your name/email
- ✅ You see role-specific features

## Error Reference

| Error Message | Meaning | Solution |
|--------------|---------|----------|
| "Invalid credentials" | Email or password doesn't match | Check diagnostic tool for registered emails |
| "Account inactive" | Account exists but is not active | Admin needs to activate the account |
| "No admin account exists" | Database is empty | Create admin account first |
| "Session expired" | You were logged out | Login again |
| "Unauthorized" | Invalid session token | Login again |

## Technical Details (For Debugging)

The login process:
1. Frontend sends email + password to `/make-server-86ad68cb/login`
2. Server looks up `user_email:{email}` to get userId
3. Server looks up `user:{userId}` to get user object
4. Server compares password with stored bcrypt hash
5. If valid, server creates session token
6. Token returned to frontend and stored in localStorage
7. Frontend stores user data and redirects to dashboard

If step 2 fails → "Invalid credentials" (email not found)
If step 4 fails → "Invalid credentials" (wrong password)
