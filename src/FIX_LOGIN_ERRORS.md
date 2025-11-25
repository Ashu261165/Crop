# 🔧 Fix Login Errors - Quick Guide

## Your Current Errors

```
[Health Check] Failed: TypeError: Failed to fetch
[API] Request failed with status: 401
Error: "Invalid credentials" - Password does not match
```

## 🎯 Quick Fix (3 Steps)

### Step 1: Use the Diagnostic Dashboard

I've created two diagnostic tools for you:

**Option A: React Component (Recommended)**
```
Open in browser: /DiagnosticDashboard.tsx
```

**Option B: HTML Page (Simple)**
```
Open in browser: /test-password.html
```

### Step 2: Reset Your Password

Using either tool above:

1. **Enter your email**: `admin@croptrace360.com`
2. **Enter new password**: (minimum 8 characters)
3. **Click "Reset Password"**
4. **Wait for success message**

### Step 3: Test Login

1. The password field will auto-fill with your new password
2. Click "Test Login"
3. You should see "✅ Login Successful!"

---

## 🔍 Diagnosing the Issue

### Error 1: "Failed to fetch"

**Possible Causes:**
- Edge Functions not deployed
- Incorrect project ID or API key
- Server is down
- Network/CORS issues

**Solution:**
1. Click "Check Server Health" in diagnostic tool
2. If it fails, check:
   - `/utils/supabase/info.tsx` has correct `projectId` and `publicAnonKey`
   - Edge Functions are deployed in Supabase dashboard
   - Your internet connection is working

### Error 2: "Invalid credentials - Password does not match"

**Possible Causes:**
- Wrong password entered
- Password was changed
- Password hash was corrupted during migration

**Solution:**
Use the "Reset Password" feature in the diagnostic tool to set a known password.

---

## 🛠️ Manual Password Reset (Alternative)

If the diagnostic tools don't work, you can reset password via API directly:

### Using curl:

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-86ad68cb/fix-users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "reset_password",
    "email": "admin@croptrace360.com",
    "newPassword": "YourNewPassword123!"
  }'
```

### Using Postman/Insomnia:

1. **Method:** POST
2. **URL:** `https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-86ad68cb/fix-users`
3. **Headers:**
   - `Content-Type`: `application/json`
   - `Authorization`: `Bearer YOUR_ANON_KEY`
4. **Body (JSON):**
   ```json
   {
     "action": "reset_password",
     "email": "admin@croptrace360.com",
     "newPassword": "YourNewPassword123!"
   }
   ```

---

## 📊 Server Logs

To see detailed server logs:

1. Go to Supabase Dashboard
2. Navigate to: **Edge Functions** → **Logs**
3. Look for entries with `[LOGIN]` prefix
4. Check for specific error messages

Common log messages:
- `[LOGIN] User not found` → Email doesn't exist
- `[LOGIN] Invalid password` → Password doesn't match
- `[LOGIN] Account inactive` → Account needs approval

---

## ✅ Verification Steps

After resetting password:

1. ✅ Server health check passes
2. ✅ Login test with new password succeeds
3. ✅ Session token is returned
4. ✅ User data is correct

---

## 🚀 Using the Diagnostic Dashboard

The Diagnostic Dashboard (`/DiagnosticDashboard.tsx`) provides:

### Features:
- **Server Health Check** - Tests if backend is running
- **Login Test** - Tests credentials without affecting your app
- **Password Reset** - Reset password for any user
- **Auto-Testing** - Automatically tests new password after reset
- **Detailed Results** - Shows exactly what went wrong

### How to Use:

1. **Open the Dashboard**:
   - Update `/App.tsx` temporarily to use `DiagnosticDashboard`
   - Or create a route to access it

2. **Run Tests**:
   ```
   1. Click "Check Server Health"
      → Should show "✅ Server is Online"
   
   2. Enter email and password
      → Click "Test Login"
      → If fails, proceed to step 3
   
   3. Enter new password
      → Click "Reset Password"
      → Should show "✅ Password Reset Successful!"
   
   4. Login will auto-test with new password
      → Should show "✅ Login Successful!"
   ```

3. **Review Results**:
   - All test results appear in the right panel
   - Green = Success
   - Red = Error
   - Yellow = Warning
   - Blue = Info

---

## 🔐 Default Admin Credentials

If you just set up the system, try these common defaults:

**Email:** `admin@croptrace360.com`  
**Password:** *(whatever you set during admin setup)*

If you forgot the password you set, use the Reset Password feature.

---

## 📝 Common Solutions

### Solution 1: Reset Admin Password

```typescript
// Use diagnostic tool with these values:
Email: admin@croptrace360.com
New Password: Admin123! (or any password 8+ chars)
```

### Solution 2: Check User Exists

```typescript
// The diagnostic tool will tell you if user exists
// If not found, you need to create admin account first
```

### Solution 3: Verify Email Exactly

```typescript
// Email is case-insensitive but must match exactly
// admin@croptrace360.com ✅
// Admin@CropTrace360.com ✅ (normalized to lowercase)
// admin @croptrace360.com ❌ (extra space)
```

---

## 🎯 Next Steps

1. **Open Diagnostic Dashboard** (`/DiagnosticDashboard.tsx`)
2. **Run "Check Server Health"** test
3. **Reset password** for your admin account
4. **Test login** with new password
5. **Return to main app** and login

---

## 💡 Pro Tips

1. **Always use the diagnostic tools first** - They provide detailed error messages
2. **Check server logs** - They show exactly what's happening on the backend
3. **Reset password when in doubt** - It's the fastest way to fix credential issues
4. **Note your new password** - Write it down somewhere safe

---

## 🆘 Still Having Issues?

If none of the above works:

1. **Check the browser console** (`F12` → Console tab)
2. **Check Supabase Edge Function logs**
3. **Verify database has users** (use diagnostic tool's server health check)
4. **Try creating a new admin account** if admin doesn't exist

---

## 📚 Related Files

- `/DiagnosticDashboard.tsx` - Full diagnostic tool (React)
- `/test-password.html` - Simple diagnostic tool (HTML)
- `/supabase/functions/server/index.tsx` - Backend login logic
- `/utils/supabase/info.tsx` - Supabase configuration

---

**Good luck! The diagnostic tools should help you identify and fix the issue quickly.** 🚀
