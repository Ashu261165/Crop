# Login Debugging & User Fix Guide

## Overview
A comprehensive diagnostic and repair utility has been added to the Admin Panel to fix common user account and authentication issues.

## Accessing the Fix Utility

1. **Login as Admin**
2. **Navigate to Admin Dashboard**
3. **Click on "Fix Users" tab**

## Features Available

### 1. Quick Fix Tab
Automated tools to fix common issues:

#### Fix All Incorrect Roles
- **Problem**: Users registered with role 'warehouse_management' instead of 'warehouse_manager'
- **Solution**: Click "Fix All Roles" button
- **Action**: Automatically updates all users with incorrect roles
- **Result**: Users will appear correctly in the admin panel

#### Fix Specific User Role
- **Use Case**: Change a single user's role
- **Fields**:
  - Email address of the user
  - New role (farmer, driver, technician, warehouse_manager, admin)
- **Action**: Click "Update Role"

### 2. User Lookup Tab
Diagnose login and authentication issues:

#### What It Shows:
- **User Status**: Active, Pending, or Not Found
- **Email & Full Name**
- **Current Role & Status**
- **Password Hash Validation**: 
  - ✓ Valid = Password hash is properly formatted
  - ✗ Invalid = Password hash is corrupted (user cannot log in)
- **Active Sessions**: Number of valid login sessions
- **Account Creation Date**

#### How to Use:
1. Enter user's email address
2. Click "Lookup"
3. Review the diagnostic information
4. If password hash is invalid, use the Password Reset tab

### 3. Reset Password Tab
Fix login issues caused by password problems:

#### When to Use:
- User reports "Invalid credentials" error
- User lookup shows invalid password hash
- User forgot password (no email recovery available yet)

#### How to Use:
1. Enter user's email address
2. Enter new password (minimum 8 characters)
3. Click "Reset Password"
4. Inform the user of their new password

**Security Note**: The new password will be properly hashed with bcrypt.

### 4. All Users Tab
View comprehensive user database:

#### Information Displayed:
- Email address
- Full name
- Role (with color-coded badges)
- Account status
- Password hash validity
- Account creation date

#### How to Use:
1. Click "Load Users"
2. Review all users in the system
3. Identify any users with issues (invalid passwords, wrong roles, etc.)

## Common Login Issues & Solutions

### Issue 1: "Invalid credentials" Error

**Diagnosis Steps:**
1. Go to "User Lookup" tab
2. Enter user's email
3. Check "Password Hash Valid" field

**If Invalid:**
- Use "Reset Password" tab to set a new password

**If Valid:**
- User is entering wrong password
- Ask user to double-check email/password
- Check if account is in "pending" status (not yet approved)

### Issue 2: User Not Appearing in Admin Panel

**Diagnosis:**
1. Go to "User Lookup" tab
2. Check user status

**If Status = "pending":**
- User has registered but not yet approved
- Go to "Pending Requests" tab to approve

**If Role = "warehouse_management":**
- Go to "Quick Fix" tab
- Click "Fix All Roles" button

### Issue 3: User Cannot Access Their Dashboard

**Diagnosis:**
1. Check user's role in "User Lookup"
2. Check user's status

**Solutions:**
- If wrong role: Use "Fix Specific User Role" in Quick Fix tab
- If status = "inactive": Go to "All Users" tab, change status to "active"
- If status = "suspended": Change to "active" in user management

### Issue 4: Role Naming Mismatch

**Problem:** 
Users assigned role 'warehouse_management' instead of 'warehouse_manager'

**Solution:**
1. Go to "Quick Fix" tab
2. Click "Fix All Roles" button
3. System will automatically update all incorrect roles
4. Users will now appear correctly in admin panel

## Backend Endpoints Added

### POST /admin/fix-users
Handles bulk fixes and individual repairs:

**Actions:**
- `fix_roles`: Fix all incorrect role names
- `reset_password`: Reset password for specific user
- `list_users`: Get all users with diagnostic info
- `fix_user_role`: Change role for specific user

**Example Request:**
```json
{
  "action": "fix_roles"
}
```

### GET /admin/user-lookup/:email
Get detailed diagnostic information for a specific user:

**Response includes:**
- User status (active, pending, not found)
- Account details
- Password hash validation
- Active sessions count
- Full session history

## Testing the Fixes

### Test 1: Fix Warehouse Manager Roles
1. Login as admin
2. Go to "Fix Users" → "Quick Fix"
3. Click "Fix All Roles"
4. Go to "All Users" tab
5. Click "Load Users"
6. Verify all warehouse managers show correct role

### Test 2: Reset User Password
1. Go to "Fix Users" → "User Lookup"
2. Enter problematic user's email
3. Note if password hash is invalid
4. Go to "Reset Password" tab
5. Enter email and new password
6. Click "Reset Password"
7. Test login with new password

### Test 3: Diagnose Login Issue
1. User reports cannot login
2. Go to "Fix Users" → "User Lookup"
3. Enter user's email
4. Review diagnostic information:
   - Is user found?
   - Is status "active"?
   - Is password hash valid?
   - What role is assigned?
5. Apply appropriate fix based on findings

## Security Considerations

- **Admin Only**: All fix utilities require admin role
- **Password Hashing**: All new passwords are hashed with bcrypt (10 rounds)
- **Audit Trail**: All fixes are logged to server console
- **Session Validation**: All endpoints validate active admin session

## Troubleshooting the Fix Utility

### Fix Utility Not Loading
- Check browser console for errors
- Verify admin role in localStorage
- Check network tab for API call failures

### "Unauthorized" Error
- Session may have expired - log out and back in
- Verify you're logged in as admin
- Check that authToken exists in localStorage

### Changes Not Reflected
- Refresh the page after making changes
- Click "Load Users" again in All Users tab
- Log out and log back in to see updated roles

## Next Steps After Fixing Issues

1. **Test User Login**: Have the user try logging in
2. **Verify Dashboard Access**: Confirm user sees correct dashboard
3. **Document the Issue**: Note what caused the problem
4. **Prevent Recurrence**: Update registration process if needed

## Support

If issues persist after using the fix utility:
1. Check server logs in browser console
2. Verify database connectivity
3. Check Supabase Edge Function status
4. Review kv_store data integrity

---

**Last Updated**: Current session  
**Version**: 1.0  
**Requires**: Admin role access
