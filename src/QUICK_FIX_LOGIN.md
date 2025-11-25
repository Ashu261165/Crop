# Quick Fix: Login Credential Errors

## ⚡ 3-Step Quick Fix

### Step 1: Open Diagnostics
1. Go to the login page
2. Click the **⚙️ Settings icon** (top-right corner)
3. Click "Database Contents" to expand

### Step 2: Check Your Account
Look for your email in the user list and check:
- ✅ Email is correct
- ✅ Status is "active" (green badge)
- ✅ Password shows "✓ Valid" (green checkmark)

### Step 3: Fix the Problem

**If you don't see your email:**
→ You need to register or wait for admin approval

**If status is "inactive":**
→ Ask an admin to activate your account

**If password shows "✗ Invalid":**
→ Admin can click the "Reset" button to fix it

**Not sure what's wrong?**
→ Scroll down in diagnostics and use "Test Login Credentials"

## 🔧 Admin Quick Fix

If you're an admin and need to reset someone's password:

1. Click ⚙️ Settings on login page
2. Expand "Database Contents"
3. Find the user having trouble
4. Click the "Reset" button next to their name
5. Enter a new password (min 8 characters)
6. Give the new password to the user

**Done!** The user can now log in.

## 🆘 Emergency: No One Can Log In

If even admins can't log in:

1. Look for the **red alert** on login page
2. Click "Setup Admin Account Now"
3. Create a fresh admin account
4. Use this to reset other passwords

## 💡 Common Solutions

| Problem | Quick Fix |
|---------|-----------|
| "Invalid credentials" | Use Test Login tool in diagnostics |
| Just registered | Wait for admin approval |
| Forgot password | Admin resets it via diagnostics |
| Backend not working | Check red alerts on login page |

## 📱 Contact Admin

If you need your account activated or password reset:
- Email your system administrator
- Provide your registered email address
- They can fix it in 30 seconds using the diagnostic tools

---

**Full documentation:** See `LOGIN_CREDENTIAL_FIX.md` for complete troubleshooting guide
