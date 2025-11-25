# CropTrace360 Testing Guide

## System Status Check

Before testing, verify the backend is running:

1. **Open Browser Console** (F12)
2. **Check for Errors** - Look for any red errors in the console
3. **Network Tab** - Monitor API calls to see requests and responses

## Testing the Admin Setup

### Step 1: Access Admin Setup
- Navigate to the application
- If no admin exists, you should see the "Admin Setup" screen

### Step 2: Fill Out the Form
Use these test values:
```
Full Name: Admin User
Email: admin@croptrace360.com
Phone Number: +1234567890
Password: Admin123!
Confirm Password: Admin123!
Address: 123 Main Street, City, State 12345
```

### Step 3: Monitor the Process
**In Browser Console, you should see:**
```
=== FORM SUBMISSION STARTED ===
Calling setupAdmin API...
[API] Making request to: https://...
[API] Using auth: Anon Key
[API] Response status: 200 OK
=== ADMIN SETUP SUCCESSFUL ===
```

**On Success:**
- Toast notification: "Admin account created successfully!"
- Redirected to login page

### Step 4: Verify Admin Login
1. Enter the admin credentials on login page
2. Click "Sign In"
3. You should be redirected to the Admin Dashboard

## Common Error Messages and Solutions

### Backend Connection Errors

**Error:** `Network error: Unable to connect to server`
**Cause:** Backend is not running or not accessible
**Solution:** 
- Check that Supabase Edge Functions are deployed
- Verify the project ID in `/utils/supabase/info.tsx`
- Check browser console for CORS errors

### Validation Errors

**Error:** `Missing required fields`
**Solution:** Ensure all form fields are filled

**Error:** `Password must be at least 8 characters long`
**Solution:** Use a password with 8 or more characters

**Error:** `Invalid email format`
**Solution:** Enter a valid email address (e.g., user@domain.com)

### Database Errors

**Error:** `Admin already exists`
**Cause:** An admin account has already been created
**Solution:** Use the login page instead of admin setup

**Error:** `Email already registered`
**Cause:** The email is already in the system
**Solution:** Use a different email or log in if it's your account

### Password Hashing Errors

**Error:** `Password encryption failed`
**Cause:** bcrypt hashing error in backend
**Solution:** 
- Check backend logs for bcrypt errors
- Ensure jsr:@stdext/crypto/hash/bcrypt is properly installed
- Try redeploying the Edge Function

## Detailed Logging

### Backend Logs (Server Console)
The server provides step-by-step logging:
```
=== ADMIN SETUP REQUEST STARTED ===
Step 1: Parsing request body...
Request body parsed successfully
Step 2: Validating required fields...
Step 3: Validating field formats...
Step 4: Checking for existing admin...
Step 5: Checking if email already registered...
Step 6: Hashing password...
Password hashed successfully
Step 7: Creating admin user object...
Step 8: Saving user to database...
Step 9: Creating email lookup...
Step 10: Verifying admin creation...
=== ADMIN SETUP REQUEST COMPLETED SUCCESSFULLY ===
```

### Frontend Logs (Browser Console)
The frontend provides detailed request/response logging:
```
=== FRONTEND: Setting up admin ===
[API] Making request to: https://[project].supabase.co/functions/v1/...
[API] Using auth: Anon Key
[API] Response status: 200 OK
[API] Parsed response: { success: true, ... }
[API] Request successful
=== FRONTEND: Admin setup successful ===
```

## Testing Other Features

### Public Registration
1. Click "Don't have an account? Register"
2. Fill out the registration form
3. Submit
4. Should show: "Registration submitted! Please wait for admin approval."

### Admin Approval
1. Log in as admin
2. Navigate to "Pending Registrations" tab
3. Select a pending user
4. Choose a role (Farmer, Driver, Technician, or Admin)
5. Click "Approve"
6. User should now appear in "All Users" list

### User Login
1. After approval, the user can log in
2. They will be redirected to their role-specific dashboard

## Troubleshooting Checklist

- [ ] Backend Edge Function is deployed
- [ ] Project ID is correct in `/utils/supabase/info.tsx`
- [ ] Anon key is correct in `/utils/supabase/info.tsx`
- [ ] Service role key is set in Supabase (for backend)
- [ ] All form fields are filled correctly
- [ ] Browser console shows no errors
- [ ] Network requests return 200 status
- [ ] No admin already exists in the database

## Database Verification

You can verify data in Supabase:

1. Go to Supabase Dashboard
2. Navigate to Table Editor
3. Select `kv_store_86ad68cb` table
4. Look for keys like:
   - `user:[id]` - User records
   - `user_email:[email]` - Email lookup
   - `pending_reg:[email]` - Pending registrations
   - `session:[token]` - Active sessions

## Support

If you encounter persistent errors:

1. **Check Server Logs** - Look at Supabase Edge Function logs
2. **Check Browser Console** - Look for JavaScript errors
3. **Check Network Tab** - Verify request/response data
4. **Clear Browser Storage** - Sometimes cached data causes issues
5. **Redeploy Backend** - Try redeploying the Edge Function

## Success Indicators

✅ No errors in browser console
✅ API requests return 200 status
✅ Backend logs show successful completion
✅ Toast notification shows success message
✅ Redirected to appropriate page
✅ Can log in with created credentials
