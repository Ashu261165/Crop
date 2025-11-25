# Warehouse Manager Login - Quick Start Guide

## 🚀 Quick Steps to Access Warehouse Manager Dashboard

### Step 1: Check System Status
1. Open your CropTrace360 application
2. On the login page, **click the Settings icon (⚙️)** in the top-right corner
3. This opens the **Diagnostic Tool** which shows:
   - System health
   - Database contents
   - All registered users

### Step 2: Determine Your Situation

#### Situation A: No Users Exist (Fresh System)
**You'll see**: "No users found" in the diagnostic tool

**Action**: Create an admin account first:
1. Close diagnostic tool
2. Click **"Setup Admin Account Now"** button (red button on login page)
3. Fill in the admin registration form
4. Click "Create Admin Account"
5. Login with admin credentials
6. Then follow "Create Warehouse Manager" steps below

#### Situation B: Admin Exists, Need Warehouse Manager
**You'll see**: Users listed in diagnostic tool with at least one "admin" role

**Action**: 
1. Login as admin (if not already)
2. Create or assign warehouse manager role (see below)

#### Situation C: Warehouse Manager Already Exists
**You'll see**: A user with "warehouse_manager" role in the diagnostic tool

**Action**: 
1. Login with that warehouse manager's credentials
2. You'll be automatically redirected to the Warehouse Manager Dashboard

## 📋 Create Warehouse Manager Account

### Method 1: New User Registration + Approval

1. **Register New User**:
   - On login page, click "Register here"
   - Fill in registration form:
     - Full Name: (warehouse manager's name)
     - Email: (warehouse manager's email)
     - Phone: (warehouse manager's phone)
     - Password: (remember this!)
     - Address: (warehouse manager's address)
   - Click "Submit Registration"
   - You'll see "Registration successful" message

2. **Admin Approval**:
   - Login as **Admin**
   - Go to **"Registrations"** tab
   - Find the new registration in the pending list
   - In the "Role" dropdown, select **"Warehouse Manager"** (purple badge)
   - Click **"Accept"** button
   - User is now approved as Warehouse Manager

3. **Login as Warehouse Manager**:
   - Logout from admin account
   - Login with warehouse manager credentials
   - Automatically redirected to **Warehouse Manager Dashboard**

### Method 2: Convert Existing User

1. **Login as Admin**
2. **Navigate to "Users" Tab**
3. **Find the user** you want to convert
4. **Change their role**:
   - Click the role dropdown for that user
   - Select "Warehouse Manager" (purple badge)
   - Role is updated automatically
5. **User logs out and logs back in**
6. **Automatically redirected to Warehouse Manager Dashboard**

## 🔑 Login to Warehouse Manager Dashboard

Once a warehouse manager account exists:

1. **Open Login Page**
2. **Enter Credentials**:
   - Email: (warehouse manager's email)
   - Password: (warehouse manager's password)
3. **Click "Sign In"**
4. **Success**: You'll see the **Warehouse Manager Dashboard** with:
   - Warehouse overview statistics
   - Delivery tracking
   - Stock management
   - Warehouse CRUD operations

## ✅ Verification Checklist

Use the diagnostic tool to verify everything is set up correctly:

- [ ] System health: All green checkmarks
- [ ] Admin account exists
- [ ] Warehouse manager account exists with:
  - [ ] Correct email
  - [ ] Role: "warehouse_manager"
  - [ ] Status: "active"
  - [ ] Password: ✓ Valid

## 🎯 Expected Dashboard Features

After successful login, you should see:

### Dashboard Overview
- Total warehouses count
- Total deliveries count
- Current stock levels
- Pending deliveries count

### Warehouse Management
- Create new warehouse
- View all warehouses
- Edit warehouse details
- Delete warehouses
- View warehouse capacity and utilization

### Delivery Tracking
- View all incoming deliveries
- Filter by status (pending, in-transit, delivered)
- Accept deliveries
- Mark deliveries as complete

### Stock Management
- Stock in operations
- Stock out operations
- Current inventory levels
- Stock movement history

### Other Features
- Notifications for new deliveries
- Activity feed
- Messaging system
- User profile

## 🐛 Troubleshooting

### Problem: "Invalid credentials" Error

**Check**:
1. Open diagnostic tool (Settings icon)
2. Verify warehouse manager account exists
3. Verify email spelling (no typos, no extra spaces)
4. Verify account status is "active"
5. Verify password shows "✓ Valid"

**Solution**:
- Try typing credentials very carefully
- Check if caps lock is on
- If still failing, create a new warehouse manager account

### Problem: Login Works But Shows Wrong Dashboard

**Symptoms**: 
- Login successful but redirected to admin/farmer/driver dashboard

**Cause**: 
- User role is not set to "warehouse_manager"

**Solution**:
1. Admin logs in
2. Goes to "Users" tab
3. Finds the user
4. Changes role to "warehouse_manager"
5. User logs out and logs back in

### Problem: No Warehouse Manager Role Option

**Symptoms**:
- Can't find "Warehouse Manager" in role dropdown

**Solution**:
- Refresh the page (the role was recently added)
- Clear browser cache
- Check if you're on the latest version

## 📞 Quick Support Commands

Open browser console (F12) and check:

```javascript
// Check current user data
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
console.log('Current User:', currentUser);
console.log('Role:', currentUser?.role);
console.log('Status:', currentUser?.status);

// Check auth token
console.log('Auth Token exists:', !!localStorage.getItem('authToken'));

// Clear and restart (if needed)
localStorage.clear();
location.reload();
```

## 🎉 Success!

You'll know you're successfully logged in as Warehouse Manager when:
- ✅ Dashboard header shows "Warehouse Manager Dashboard"
- ✅ Purple badge next to your name shows "Warehouse Manager"
- ✅ Navigation tabs show: Overview, Warehouses, Deliveries, Stock, etc.
- ✅ You can create/manage warehouses
- ✅ You can track deliveries
- ✅ You can manage stock operations

---

## Need More Help?

See these additional guides:
- `LOGIN_FIX_GUIDE.md` - Detailed troubleshooting for login issues
- `WAREHOUSE_MANAGEMENT_GUIDE.md` - Full guide to warehouse features
- `WAREHOUSE_INTEGRATION_COMPLETE.md` - Technical implementation details

Or use the diagnostic tool:
1. Click Settings icon (⚙️) on login page
2. Click "Database Contents" to see all users and roles
3. Click "Refresh Diagnostics" to get latest data
