# Login Troubleshooting Guide

## Error: "Invalid credentials" / "Invalid email or password"

This error occurs when the email or password you entered doesn't match any active user account in the system.

### Quick Solutions

#### 1. **Check Your Credentials**
- Verify you're using the correct email address
- Ensure your password is correct (passwords are case-sensitive)
- Make sure there are no extra spaces before or after the email or password

#### 2. **Use System Diagnostics to View All Users**
1. Click the **Settings gear icon** (⚙️) in the top-right corner of the login page
2. The Diagnostic Mode will open showing:
   - All registered users and their emails
   - User roles (admin, farmer, driver, technician, warehouse_manager)
   - Account status (active/inactive)
   - Password hash validation status

#### 3. **Common Issues**

**Issue: "I just registered but can't login"**
- **Solution**: New registrations require admin approval before you can login
- Check with an administrator to approve your account
- Admin can approve users from the Admin Dashboard > Pending Registrations tab

**Issue: "I'm an admin and forgot my password"**
- **Solution**: 
  1. Click Settings (⚙️) on the login page to open Diagnostics
  2. View your email in the user list
  3. If you have another admin account, login with that and reset the password
  4. If you're the only admin, you may need to use the password reset feature

**Issue: "Password shows as Invalid in Diagnostics"**
- **Solution**: The password hash is corrupted or missing
- An admin needs to reset your password using the Diagnostic Mode:
  1. Admin logs in
  2. Opens Diagnostic Mode (⚙️)
  3. Clicks "Reset" button next to your user
  4. Sets a new password for you

**Issue: "Account status shows as inactive"**
- **Solution**: Your account is not active
- Contact an administrator to activate your account
- Admin can change status in Admin Dashboard > User Management

#### 4. **For First-Time Setup**

**No users exist yet?**
1. Close the login form
2. Click **"Create Admin Account"** button
3. Complete the admin setup form
4. Return to login with your new admin credentials

**Warehouse Manager Role**
- When viewing users in Diagnostic Mode or Admin Dashboard, warehouse managers will show their role as `warehouse_manager`
- This is the correct role name in the system

### Testing Accounts

If you want to create a test account:

1. **Register a new account**:
   - Click "Register" on login page
   - Fill in all required fields
   - Submit registration

2. **Admin approves the account**:
   - Login as admin
   - Go to "Pending Registrations" tab
   - Approve the user and assign a role

3. **Login with new account**:
   - Use the email and password you registered with
   - Account must be approved and active

### Debug Information

When you encounter a login error:
1. Open browser Developer Tools (F12)
2. Check the Console tab for detailed error messages
3. Look for lines starting with `[API]` which show:
   - The email being used for login
   - Whether the user was found
   - Password validation status
   - Any database errors

### Password Reset Process

**If you're an Admin:**
1. Login to admin account
2. Open Diagnostic Mode (⚙️ Settings icon)
3. Find the user in the list
4. Click "Reset" button next to their name
5. Enter new password (minimum 8 characters)
6. Inform the user of their new password

**If you forgot your admin password:**
1. Check if you have another admin account
2. If not, you may need to contact system administrator
3. As a last resort, the database can be reset (loses all data)

### Roles Available

The system supports 5 user roles:
- **admin**: Full system access, user management, approvals
- **farmer**: Can create tobacco batches, upload documents, request procurement
- **technician**: Can verify farmer documents, manage procurement requests
- **driver**: Can view and update delivery assignments, GPS tracking
- **warehouse_manager**: Can manage warehouses, stock, and deliveries

### Need More Help?

Check these other guides:
- `QUICK_START.md` - Getting started with the system
- `TESTING_GUIDE.md` - How to test all features
- `PASSWORD_RESET_GUIDE.md` - Detailed password reset instructions
- `README_FIRST.md` - Complete system overview

### Database Issues

If users are missing or data seems corrupted:
1. Check Server Logs in Developer Tools Console
2. Look for backend errors starting with `[API]`
3. Verify the Supabase backend is running
4. Check network connectivity

### Still Can't Login?

If none of the above solutions work:
1. **Verify backend is running**: Check console for connection errors
2. **Clear browser cache**: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
3. **Try incognito/private mode**: Rules out extension conflicts
4. **Check diagnostic mode**: Verify your user exists and is active
5. **Reset password**: Have an admin reset your password
