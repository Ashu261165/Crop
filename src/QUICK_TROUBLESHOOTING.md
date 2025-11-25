# Quick Troubleshooting Guide

## 🚨 Can't Login? Start Here!

### Step 1: Run System Diagnostics (30 seconds)

1. Go to login page
2. Scroll to bottom
3. Click **"Run Diagnostics"**
4. Wait for results
5. Follow any red ❌ or yellow ⚠️ suggestions

### Step 2: Check Admin Status (10 seconds)

Look at the login page:

- ✅ **"System Ready: Admin account exists"**
  - Good! Continue to Step 3

- ❌ **"Setup Required: No admin account exists"**
  - Click "Setup Admin Account Now"
  - Create admin user
  - Try logging in
  - ✅ Done!

- ⏳ **"Checking system status..."**
  - Wait a moment
  - Page should update

### Step 3: Verify Your Credentials (1 minute)

**Email:**
- Must be EXACT
- Case doesn't matter (john@test.com = JOHN@TEST.COM)
- No spaces before or after

**Password:**
- Must be EXACT
- Case MATTERS (Password123 ≠ password123)
- No spaces before or after

**Still failing?** → Go to Step 4

### Step 4: Check User Status (2 minutes)

**If you just registered:**
1. Your account needs admin approval
2. Contact an admin
3. Admin approves you in "Pending Registrations"
4. Try logging in again
5. ✅ Should work!

**If you registered a while ago:**
1. Ask admin to check your account
2. Admin → User Management → Find your email
3. Check status is "active" (not "inactive")
4. If inactive, admin can activate it
5. Try logging in again

### Step 5: Try Fresh Start (1 minute)

On login page, click **"Clear Cache"**
- This resets everything
- You'll need to login again
- Fixes 90% of weird issues

## 📋 Quick Reference

### Common Error Messages

| Error | What It Means | What To Do |
|-------|---------------|------------|
| "Invalid credentials" | Wrong email or password | Double-check spelling |
| "Account inactive" | User is suspended | Contact admin |
| "User not found" | User doesn't exist | Check email spelling |
| "No admin account" | System not set up | Use "Setup Admin" |

### User Roles Quick Guide

| Role | What They Can Do |
|------|------------------|
| **Admin** | Everything - approve users, manage system |
| **Technician** | Verify farmers, create batches, assign quality |
| **Farmer** | View batches, submit documents |
| **Driver** | Accept deliveries, update delivery status |
| **Warehouse Manager** | Manage warehouse, view stock |

### Approval Status

| Status | Can Login? | What To Do |
|--------|-----------|------------|
| **Pending** | ❌ No | Wait for admin approval |
| **Active** | ✅ Yes | Login normally |
| **Inactive** | ❌ No | Contact admin to activate |
| **Suspended** | ❌ No | Contact admin |

## 🔧 Advanced Troubleshooting

### Problem: "Invalid credentials" but I'm sure my password is correct

**Possible causes:**
1. Account not approved yet
2. Account is inactive
3. Wrong email (check for typos)
4. Caps Lock is on
5. Auto-fill gave wrong password

**Solutions:**
```
1. Run Diagnostics → Check user status
2. Ask admin to verify your account exists
3. Ask admin to check your status is "active"
4. Try typing password manually (no copy-paste)
5. Ask admin to reset your password
```

### Problem: Password reset not working

**Remember:** Only admins can reset passwords!

**User process:**
```
1. Contact your admin
2. Tell them you need password reset
3. Admin resets it
4. Admin gives you new password
5. Login with new password
```

**Admin process:**
```
1. Login to admin dashboard
2. Go to User Management
3. Find the user
4. Click Actions → Reset Password
5. Enter new password
6. Give password to user
```

### Problem: Just registered but can't login

**This is NORMAL!**

New users must be approved:
```
1. You register → Status: PENDING
2. Admin receives notification
3. Admin → Pending Registrations
4. Admin approves you with role
5. Your Status: ACTIVE
6. You can now login ✅
```

**Timeline:** Depends on admin availability (minutes to hours)

### Problem: System Diagnostics shows errors

**Red ❌ errors:**

**"Backend Server: Not responding"**
- Backend might be down
- Check if Supabase Edge Functions are deployed
- Contact system administrator

**"Environment Configuration: Missing variables"**
- Project not configured correctly
- Check environment variables
- Contact developer

**Yellow ⚠️ warnings:**

**"No admin account found"**
- Use "Setup Admin" to create one
- This is required for first-time setup

**"No active session"**
- You're not logged in
- This is normal if you haven't logged in yet

## 💡 Pro Tips

### Tip 1: Browser Console
Press **F12** to open developer console
- See detailed error messages
- Helpful for debugging
- Share with admin if you need help

### Tip 2: Clear Cache Regularly
If things act weird:
1. Click "Clear Cache" on login page
2. Or manually: Clear browser cookies/cache
3. Refresh page

### Tip 3: Password Requirements
When creating passwords:
- Minimum 8 characters
- Use mix of letters and numbers
- Remember it! (no self-service reset)

### Tip 4: Email Verification
Before contacting admin:
1. Check email for typos
2. Try all variations (john@, JOHN@, John@)
3. Ask admin what email they have on file

### Tip 5: Test Credentials
Have admin test your credentials:
1. Admin logs in
2. Admin tries your email/password
3. If admin can login → problem with your browser
4. If admin can't login → wrong credentials

## 📞 When To Contact Admin

Contact admin if:
- ✉️ Account needs approval (just registered)
- 🔒 Need password reset (forgot password)
- ⚠️ Account is inactive (can't login)
- ❓ Not sure what's wrong (diagnostics unclear)

Provide admin with:
- Your email address
- Your full name
- Error message you're seeing
- Screenshot if possible

## 🎯 Success Checklist

Before you can login, you need:
- [ ] Admin account exists (or you create it)
- [ ] You have registered
- [ ] Admin has approved you
- [ ] Your status is "active"
- [ ] You know your correct email
- [ ] You know your correct password
- [ ] Backend server is running
- [ ] No network issues

If ALL checked, you should be able to login! ✅

## 📚 More Help

For detailed information, read:
- **ERROR_EXPLANATION.md** - Why "errors" happen
- **LOGIN_DEBUG_COMPLETE.md** - Full debugging guide
- **FIXES_SUMMARY_COMPLETE.md** - What was added

---

**Most common issue:** Account pending approval 
**Quick fix:** Contact admin to approve you

**Second most common:** Wrong password  
**Quick fix:** Ask admin to reset it

**Remember:** The "errors" are security features, not bugs! They protect your account. 🔒

**Last Updated:** November 15, 2025
