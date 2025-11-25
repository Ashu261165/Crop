# Login Quick Guide

## Error: "Invalid credentials"

This error means the email or password you entered is incorrect. This is **normal behavior** - the system is working correctly.

## Common Reasons for Login Failure

### 1. **No Admin Account Created Yet**
If this is your first time using the system:
- You need to create an admin account first
- Click the **"Setup Admin"** button on the login page
- Or use the ⚙️ Settings icon to check if any users exist

### 2. **Account Not Approved Yet**
If you just registered:
- Your account needs admin approval before you can login
- Check with your administrator
- Status will be "pending" until approved

### 3. **Wrong Email or Password**
- Double-check your email address (case doesn't matter)
- Make sure your password is correct (case DOES matter)
- Try the "Show Password" eye icon to verify what you're typing

### 4. **Account Inactive**
- Your account may have been deactivated by an administrator
- Contact your system administrator

## How to Login Successfully

### Step 1: Check if Admin Exists
1. On the login page, click the **⚙️ Settings** icon (top right)
2. Click "Show All Users"
3. If no users exist, you need to setup an admin first

### Step 2: For First Time Setup
1. Click **"Create Admin Account"** button
2. Fill in admin details:
   - Full Name: `Admin User`
   - Email: `admin@croptrace.com`
   - Password: `Admin123!` (at least 8 characters)
   - Phone: `+1234567890`
   - Address: `123 Admin St`
3. Click "Create Admin Account"
4. Now you can login with those credentials

### Step 3: For Regular Users
1. Register using **"Don't have an account? Register"**
2. Wait for admin approval
3. Once approved, login with your registered email and password

### Step 4: For Existing Users
1. Enter your **registered email** (the one you used during registration)
2. Enter your **password** (exactly as you set it)
3. Click "Sign In"

## Test Credentials

If you need to test the system, here are some default accounts you can create:

### Admin Account
```
Email: admin@croptrace.com
Password: Admin123!
```

### Farmer Account (after registration and approval)
```
Email: farmer@test.com
Password: Farmer123!
```

### Driver Account (after registration and approval)
```
Email: driver@test.com
Password: Driver123!
```

## Using the Diagnostic Tool

The **⚙️ Settings** icon opens the Diagnostic Mode where you can:

1. **View All Users** - See all registered users, their roles, and status
2. **View Database** - See all data in the system
3. **Check Sessions** - See active login sessions
4. **Fix User Issues** - Update user details if needed

### How to Check Your Account Status:
1. Click ⚙️ Settings icon
2. Click "Show All Users"
3. Find your email in the list
4. Check your **Status**:
   - ✅ **active** = You can login
   - ⏳ **pending** = Waiting for approval
   - ❌ **inactive** = Contact admin

## Troubleshooting Steps

### Problem: "Invalid credentials" error

**Solution A - Verify Your Email:**
```
1. Click ⚙️ Settings
2. Click "Show All Users"
3. Find your user record
4. Confirm the EXACT email (copy it)
5. Use that exact email to login
```

**Solution B - Reset Password (Admin only):**
```
1. Admin logs in
2. Goes to Data Management
3. Finds your user
4. Clicks "Reset Password"
5. Sets new password for you
6. Try logging in with new password
```

**Solution C - Create Test Account:**
```
1. Click "Register"
2. Fill in test details:
   - Name: Test User
   - Email: test@example.com
   - Password: Test123!
   - Phone: +1234567890
   - Address: Test Address
3. After registration, use ⚙️ Settings
4. If you're admin, approve yourself
5. Login with test@example.com / Test123!
```

### Problem: Account showing "pending" status

**Solution:**
```
1. Contact your administrator
2. Admin needs to:
   - Login as admin
   - Go to "Pending Registrations"
   - Find your registration
   - Click "Approve"
   - Select your role (farmer, driver, etc.)
3. Once approved, you can login
```

### Problem: No admin exists

**Solution:**
```
1. On login page, click "Create Admin Account"
2. Fill in admin details
3. Submit to create first admin
4. Login with those credentials
```

## Error Messages Explained

| Error Message | Meaning | Solution |
|--------------|---------|----------|
| "Invalid credentials" | Wrong email or password | Double-check email and password |
| "Account inactive" | Account disabled | Contact administrator |
| "No admin account exists" | System needs setup | Create admin account first |
| "Account pending approval" | Not approved yet | Wait for admin approval |
| "Network error" | Can't reach server | Check internet connection |
| "Session expired" | You were logged out | Login again |

## Quick Check Workflow

```
┌─────────────────────────────┐
│   Can't Login?              │
└──────────┬──────────────────┘
           │
           ▼
    ┌──────────────┐
    │ Click ⚙️      │
    │ Settings     │
    └──────┬───────┘
           │
           ▼
    ┌──────────────┐
    │ Show All     │
    │ Users        │
    └──────┬───────┘
           │
           ▼
    ┌──────────────────────┐
    │ Find Your Email      │
    └──────┬───────────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌─────────┐  ┌─────────┐
│ Found?  │  │Not Found│
└────┬────┘  └────┬────┘
     │            │
     ▼            ▼
Check Status   Register First
     │
┌────┴────┐
│         │
▼         ▼
Active   Pending
│         │
Login    Wait for
Success  Approval
```

## Still Having Issues?

### Check These:
1. ✅ Is the backend server running? (Check console for errors)
2. ✅ Is your internet connection working?
3. ✅ Are you using the correct email (check for typos)?
4. ✅ Is your Caps Lock on? (passwords are case-sensitive)
5. ✅ Have you been approved by an admin?

### Get Help:
1. Use the ⚙️ Diagnostic Mode to see system status
2. Check the browser console (F12) for error details
3. Contact your system administrator
4. Review the TECHNICAL_DOCUMENTATION.md file

## Success Indicators

When login is successful, you should:
1. ✅ See a green "Login successful!" toast message
2. ✅ Be redirected to your role-specific dashboard
3. ✅ See your name in the top right corner
4. ✅ Have access to navigation sidebar

---

**Remember**: The "Invalid credentials" error is **not a bug** - it's the system correctly telling you that the email/password combination doesn't match any approved account.
