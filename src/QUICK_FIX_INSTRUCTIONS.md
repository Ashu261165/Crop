# 🚨 QUICK FIX: Login Error "Invalid credentials"

## ⚡ FASTEST SOLUTION (30 seconds)

### Step 1: Open Password Reset Tool
Add `?reset-password=true` to your app URL:

```
http://localhost:5173/?reset-password=true
```

Or if deployed:
```
https://your-app.com/?reset-password=true
```

### Step 2: Reset Your Password
1. The page will load with **admin@croptrace360.com** pre-filled
2. **Default new password is already set to:** `Admin123456!`
3. Click the big orange button: **"Reset Password Now"**
4. Wait 2 seconds for success message

### Step 3: Login
1. Click **"Go to Login Page"** button
2. Login with:
   - **Email:** `admin@croptrace360.com`
   - **Password:** `Admin123456!`

## 🎯 Alternative: Quick Reset Button

On the Password Reset page, there's a button at the bottom:
- **"Reset Admin Password to 'Admin123456!'"**
- This button does everything in one click!

## ✅ What This Does

The Password Reset Utility will:
1. ✅ Connect to your backend
2. ✅ Find your admin account by email
3. ✅ Generate a new password hash using bcrypt
4. ✅ Update the password in the database
5. ✅ Confirm the reset was successful
6. ✅ Show your new credentials clearly

## 🔍 If It Still Doesn't Work

### Option 1: Try the quick reset button again
The utility has a one-click reset at the bottom

### Option 2: Check if you can see the toast notification
When login fails, a toast notification appears with a "Reset Password" button - click it!

### Option 3: Manual reset via browser console
Open browser console (F12) and run:

```javascript
fetch('https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-86ad68cb/fix-users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_ANON_KEY'
  },
  body: JSON.stringify({
    action: 'reset_password',
    email: 'admin@croptrace360.com',
    newPassword: 'Admin123456!'
  })
})
.then(r => r.json())
.then(console.log)
```

Replace `YOUR_PROJECT_ID` and `YOUR_ANON_KEY` with values from `/utils/supabase/info.tsx`

## 📋 Summary

The error you're seeing means:
- ❌ The password you're entering doesn't match what's stored in the database
- ✅ The solution is to reset the password to a known value

**Just visit:** `?reset-password=true` and click the reset button!

---

## 🆘 Still Need Help?

The Password Reset Utility shows detailed error messages. If it fails:

1. Check the error message displayed
2. Verify your Supabase Edge Functions are deployed
3. Check `/utils/supabase/info.tsx` has correct project ID and API key
4. Look at browser console for detailed logs

---

**This should fix your issue in under 1 minute!** 🚀
