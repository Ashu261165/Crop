# CropTrace360 Error Reference Guide

## How to Debug Issues

### Step 1: Open Browser Developer Tools
- Press **F12** or **Ctrl+Shift+I** (Windows/Linux)
- Press **Cmd+Option+I** (Mac)

### Step 2: Check the Console Tab
Look for errors marked in red. The system provides detailed logging.

### Step 3: Check the Network Tab
1. Filter by "Fetch/XHR"
2. Look for requests to `/make-server-86ad68cb/`
3. Click on a request to see:
   - **Headers**: Request details
   - **Payload**: Data sent to server
   - **Response**: Server's response

## Understanding Error Messages

### Admin Setup Errors

#### Error: "Missing required fields"
**Full Message:** `Please provide: [list of fields]`

**Cause:** One or more form fields are empty

**Solution:** Fill in all required fields:
- Full Name
- Email Address
- Phone Number
- Password (min 8 characters)
- Confirm Password
- Address

---

#### Error: "Invalid email format"
**Full Message:** `Please provide a valid email address`

**Cause:** Email doesn't match the pattern `user@domain.com`

**Solution:** Enter a valid email like `admin@croptrace360.com`

---

#### Error: "Password must be at least 8 characters long"
**Cause:** Password is too short

**Solution:** Use a password with at least 8 characters

---

#### Error: "Passwords do not match"
**Cause:** Password and Confirm Password fields don't match

**Solution:** Make sure both password fields have the exact same value

---

#### Error: "Admin already exists"
**Full Message:** `An administrator account has already been created. Please use the login page.`

**Cause:** An admin account has already been set up

**Solution:** 
1. Click "Cancel" on the admin setup page
2. Use the "Login" page instead
3. If you forgot the password, you'll need to reset the database

---

#### Error: "Email already registered"
**Full Message:** `This email address is already registered in the system`

**Cause:** This email is already used by another account

**Solution:** 
- Use a different email address, OR
- Log in with this email if it's your account

---

#### Error: "Password encryption failed"
**Full Message:** `Unable to securely encrypt password. Please try again.`

**Cause:** Backend bcrypt hashing failed

**Solution:** 
1. Try again (temporary glitch)
2. Check backend logs in Supabase Dashboard
3. Verify Edge Function is properly deployed

**Technical Details:**
- Check if `jsr:@stdext/crypto/hash/bcrypt` is properly imported
- Verify Deno environment supports bcrypt

---

#### Error: "Database error"
**Full Message:** Varies, but includes "Database" in the message

**Cause:** Failed to read/write to the key-value store

**Solution:**
1. Check Supabase is online
2. Verify database credentials
3. Check Supabase logs for database errors

**Technical Details:**
- The error message includes details about what failed
- Look for the "details" field in the error response

---

#### Error: "Network error: Unable to connect to server"
**Full Message:** `Cannot connect to server. Please check your internet connection and try again.`

**Cause:** Cannot reach the backend server

**Solution:**
1. Check your internet connection
2. Verify the backend Edge Function is deployed
3. Check the project ID in `/utils/supabase/info.tsx`
4. Look for CORS errors in browser console

**Technical Details:**
- This is a `Failed to fetch` error
- Usually means DNS, network, or CORS issue

---

## Backend Log Interpretation

### Successful Admin Setup Flow

```
=== ADMIN SETUP REQUEST STARTED ===
Step 1: Parsing request body...
Request body parsed successfully
Extracted fields: { email: '...', fullName: '...', ... }

Step 2: Validating required fields...

Step 3: Validating field formats...

Step 4: Checking for existing admin...
Found 0 total entries with 'user:' prefix
Found 0 actual user objects
No admin exists, proceeding with creation...

Step 5: Checking if email already registered...

Step 6: Hashing password...
Password hashed successfully

Step 7: Creating admin user object...
Generated user ID: 1234567890_abc123
Admin user object created: { id: '...', email: '...', role: 'admin', status: 'active' }

Step 8: Saving user to database...
User saved successfully with key: user:1234567890_abc123

Step 9: Creating email lookup...
Email lookup created: user_email:admin@croptrace360.com

Step 10: Verifying admin creation...
Admin created and verified successfully: admin@croptrace360.com
=== ADMIN SETUP REQUEST COMPLETED SUCCESSFULLY ===
```

### Failed Admin Setup Flow (Example)

```
=== ADMIN SETUP REQUEST STARTED ===
Step 1: Parsing request body...
Request body parsed successfully

Step 2: Validating required fields...
Missing required fields: ['password']
```

## Frontend Log Interpretation

### Successful Flow

```
=== FORM SUBMISSION STARTED ===
Validation passed. Calling setupAdmin API...
=== FRONTEND: Setting up admin ===
[API] Making request to: https://[project].supabase.co/functions/v1/make-server-86ad68cb/setup-admin
[API] Using auth: Anon Key
[API] Response status: 200 OK
[API] Response body length: 123 bytes
[API] Parsed response: { success: true, message: '...' }
[API] Request successful
=== FRONTEND: Admin setup successful ===
=== ADMIN SETUP SUCCESSFUL ===
=== FORM SUBMISSION ENDED ===
```

### Failed Flow (Example)

```
=== FORM SUBMISSION STARTED ===
Validation passed. Calling setupAdmin API...
=== FRONTEND: Setting up admin ===
[API] Making request to: https://[project].supabase.co/functions/v1/make-server-86ad68cb/setup-admin
[API] Using auth: Anon Key
[API] Response status: 400 Bad Request
[API] Request failed with status: 400
[API] Error data: { error: 'Admin already exists', message: '...' }
=== FRONTEND: Admin setup failed ===
Error: Admin already exists
=== FORM SUBMISSION ENDED ===
```

## Network Response Codes

- **200 OK** - Success
- **400 Bad Request** - Validation error or bad input
- **401 Unauthorized** - Invalid credentials
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server-side error

## Common Issues and Solutions

### Issue: "Backend Offline" button shown

**Symptoms:**
- Button shows "Backend Offline"
- Red alert: "Unable to connect to the backend server"

**Diagnosis:**
1. Check browser console for `[Health Check]` logs
2. Look for network errors

**Solutions:**
1. Verify Supabase Edge Function is deployed
2. Check project ID: `/utils/supabase/info.tsx`
3. Check CORS configuration
4. Try deploying the Edge Function again

---

### Issue: Form submits but nothing happens

**Symptoms:**
- Click "Create Admin Account"
- Button shows loading state
- No error or success message appears

**Diagnosis:**
1. Check browser console for JavaScript errors
2. Check Network tab for stuck requests

**Solutions:**
1. Check if request timed out
2. Look for server errors in Supabase logs
3. Try refreshing the page

---

### Issue: "Invalid server response"

**Symptoms:**
- Error: `Invalid server response`
- OR: `Failed to parse JSON response`

**Cause:** Server returned non-JSON response

**Diagnosis:**
1. Check Network tab → Response
2. Look for HTML error pages
3. Check if Edge Function crashed

**Solutions:**
1. Check Supabase Edge Function logs
2. Verify Edge Function is properly deployed
3. Check for syntax errors in server code

---

## Getting Help

When reporting issues, please provide:

1. **Error Message** - Exact error shown
2. **Browser Console** - Copy relevant console logs
3. **Network Response** - From Network tab
4. **Steps to Reproduce** - What you did before the error
5. **Backend Logs** - From Supabase Dashboard (if accessible)

### Where to Find Logs

**Browser Console:**
- F12 → Console tab
- Copy everything from `=== FORM SUBMISSION STARTED ===` to `=== FORM SUBMISSION ENDED ===`

**Backend Logs:**
1. Go to Supabase Dashboard
2. Navigate to Edge Functions
3. Select `server` function
4. Click "Logs" tab
5. Look for logs from your request

**Network Details:**
1. F12 → Network tab
2. Filter by "Fetch/XHR"
3. Find request to `/setup-admin`
4. Click on it
5. Copy Response tab content

## Prevention Tips

✅ Always fill all required fields
✅ Use valid email format
✅ Use strong passwords (8+ characters)
✅ Check backend is online before submitting
✅ Don't create multiple admin accounts
✅ Keep browser console open when testing
✅ Check Network tab if something seems stuck
