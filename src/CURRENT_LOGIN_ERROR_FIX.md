# Current Login Error - Immediate Fix Guide

## Error Being Encountered

```
[API] Request failed with status: 401
[API] Error data: {
  "error": "Invalid credentials",
  "message": "Invalid email or password"
}
Login error: Error: Invalid credentials
```

## What This Means

The 401 error indicates one of the following:
1. **Incorrect Email or Password** - Most common
2. **Corrupted Password Hash** - Password stored incorrectly in database
3. **Email Case Mismatch** - Email stored differently than entered
4. **User in Pending Status** - Not yet approved by admin
5. **Wrong Role Name** - 'warehouse_management' vs 'warehouse_manager'

## Immediate Diagnostic Steps

### Step 1: Verify Email Format
- Email should be: **lowercase, no spaces**
- Example: `user@example.com` not `User@Example.com`

### Step 2: Check User Status

**Using Admin Panel:**
1. Login as admin (if you have admin access)
2. Go to **"Fix Users"** tab
3. Go to **"User Lookup"** sub-tab
4. Enter the email address having issues
5. Click **"Lookup"**

**What to Look For:**
- ✓ **User Found** and **Status = "active"** → Check password hash
- ✗ **Status = "pending"** → User needs approval (go to Pending Requests)
- ✗ **User Not Found** → User hasn't registered yet
- ✗ **Password Hash Invalid** → Need to reset password

### Step 3: Fix Based on Diagnosis

#### If Status = Pending
**Problem**: User registered but admin hasn't approved yet

**Fix:**
1. As admin, go to **"Pending Requests"** tab
2. Find the user
3. Select their role from dropdown
4. Click **"Approve"**
5. User can now login

#### If Password Hash Invalid
**Problem**: Password corrupted in database

**Fix:**
1. Go to **"Fix Users"** → **"Reset Password"**
2. Enter user's email
3. Enter new password (min 8 characters)
4. Click **"Reset Password"**
5. Give new password to user
6. User can now login

#### If Role = 'warehouse_management'
**Problem**: Wrong role name in system

**Fix:**
1. Go to **"Fix Users"** → **"Quick Fix"**
2. Click **"Fix All Roles"** button
3. All warehouse_management roles → warehouse_manager
4. User should now appear correctly

#### If User Not Found
**Problem**: User hasn't registered

**Fix:**
1. User needs to register at registration page
2. Fill out all required fields
3. Wait for admin approval
4. Then login

## Quick Fix for ALL Role Issues

If you want to fix all users with incorrect roles at once:

1. **Login as admin**
2. **Go to Admin Dashboard**
3. **Click "Fix Users" tab**
4. **Click "Quick Fix" sub-tab**
5. **Click "Fix All Roles" button**
6. **Done!** All incorrect roles are now fixed

## Testing After Fix

### Test User Can Login:
1. Go to login page
2. Enter email (lowercase, exact match)
3. Enter password
4. Click Login
5. Should redirect to appropriate dashboard

### Verify Correct Dashboard:
- **Admin** → Admin Dashboard with all tabs
- **Farmer** → Farmer Dashboard with farm management
- **Technician** → Technician Dashboard with batch creation
- **Driver** → Driver Dashboard with deliveries
- **Warehouse Manager** → Warehouse Dashboard with stock management

## Common Mistakes

### ❌ Email Case Sensitivity
- **Wrong**: `User@Example.COM`
- **Right**: `user@example.com`

### ❌ Extra Spaces
- **Wrong**: ` user@example.com ` (spaces before/after)
- **Right**: `user@example.com`

### ❌ Wrong Password
- Make sure caps lock is off
- Check for special characters
- Minimum 8 characters required

### ❌ Using Wrong Role Name
- **Wrong**: `warehouse_management`
- **Right**: `warehouse_manager`

## If You Don't Have Admin Access

### Option 1: Create Admin Account
If no admin exists yet, you can set up initial admin:

1. Register a new account
2. Use the **AdminSetup** component to set yourself as admin
3. This is a one-time setup for first admin

### Option 2: Database Direct Fix
If you have database access but no admin account:

1. Access Supabase dashboard
2. Go to key-value store
3. Find user by email lookup: `user_email:{email}`
4. Get user ID
5. Update user record to set role = 'admin'
6. Update status = 'active'

## Backend Logging

The system now logs detailed information for every login attempt:

```javascript
[API] Calling endpoint: /login
[API] Auth check - useSessionAuth: false, token present: false
[API] Making request to: {URL}/login
[API] Response status: 401 
[API] Error data: { error: "Invalid credentials" }
```

**To debug**, check browser console (F12) during login attempt.

## Role Reference

Valid roles in the system:
- `farmer` - Farm management and batch requests
- `technician` - Batch creation and farmer verification  
- `driver` - Delivery and shipment tracking
- `warehouse_manager` - Warehouse and stock management
- `admin` - Full system administration

## Password Requirements

When resetting passwords:
- **Minimum**: 8 characters
- **Maximum**: No limit
- **Special Characters**: Allowed
- **Numbers**: Allowed
- **Uppercase/Lowercase**: Both allowed

## Session Management

After successful login:
- Session token stored in localStorage as `authToken`
- User info stored in localStorage as `currentUser`
- Session expires after inactivity
- Re-login required if session expires

## Next Steps

1. **Identify which user is having issues**
2. **Use Admin Panel → Fix Users → User Lookup** to diagnose
3. **Apply appropriate fix** based on diagnosis
4. **Test login** with the user
5. **Document what caused the issue** to prevent recurrence

## Emergency Reset Procedure

If all else fails and you need to completely reset a user:

1. As admin, go to "Fix Users" → "Reset Password"
2. Set a temporary password
3. Note the temporary password
4. Have user login with temporary password
5. User should change password immediately after login

---

## Summary

**Most Common Issue**: Incorrect email or password  
**Most Common Fix**: Reset password via Admin Panel  
**Second Most Common**: User in pending status (needs approval)  
**Quick Bulk Fix**: Use "Fix All Roles" for role name issues

**Remember**: Always use the User Lookup tool first to diagnose before applying fixes!
