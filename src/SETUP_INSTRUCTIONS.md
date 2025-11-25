# CropTrace360 RBAC System - Setup Instructions

## 🚀 System Overview

CropTrace360 is now a comprehensive role-based access control (RBAC) tobacco tracing system with admin approval workflow.

### User Roles:
- **Admin** 🔴 - Full system access, user management, approval workflow
- **Farmer** 🟢 - Crop registration, harvest data, traceability
- **Technician** 🟠 - Quality inspections, testing, reports
- **Driver** 🔵 - Delivery management, GPS tracking, shipment status

---

## 📋 First-Time Setup

### Step 1: Create Initial Admin Account

1. Open the application (you'll see the login page)
2. Click **"Setup Admin Account"** button in the yellow warning box
3. Fill in the admin details:
   - Full Name
   - Email (this will be your admin login)
   - Phone Number
   - Password (min. 8 characters)
   - Address
4. Click **"Create Admin Account"**
5. You'll be redirected to the login page

### Step 2: Login as Admin

1. Enter your admin email and password
2. Click **"Sign In"**
3. You'll be taken to the Admin Dashboard

---

## 👥 User Registration & Approval Flow

### For New Users (Public Registration):

1. Go to the login page
2. Click **"Register here"**
3. Fill in the registration form:
   - Full Name (required)
   - Email (required, unique)
   - Phone Number (required)
   - Password (min. 8 characters, with strength indicator)
   - Confirm Password
   - Complete Address
4. Click **"Register"**
5. You'll see a success message: "Registration submitted! Please wait for admin approval"
6. Wait for admin to approve your account

### For Admins (Approval Process):

1. Login to Admin Dashboard
2. Click on **"Pending Requests"** tab
3. You'll see all pending registration requests in a table
4. For each request:
   - Review user details (Name, Email, Phone, Address)
   - Select a **Role** from dropdown (Farmer, Driver, Technician, or Admin)
   - Click **"Accept"** to approve
   - OR click **"Reject"** to deny
5. Approved users can now login with their credentials

---

## 🎯 Role-Based Dashboards

### Admin Dashboard Features:
- **Overview** - System statistics and user counts
- **Pending Requests** - Review and approve/reject new registrations
- **All Users** - Manage existing users:
  - Change user roles
  - Update user status (Active/Inactive/Suspended)
  - View user details
- **Settings** - System configuration

### Farmer Dashboard Features:
- **Overview** - Crop batch statistics
- **Crop Batches** - Register and manage tobacco batches
- **Trace History** - View traceability information
- **Profile** - View account details

### Technician Dashboard Features:
- **Overview** - Inspection statistics
- **Inspections** - Quality control inspections
- **Testing** - Laboratory test results
- **Reports** - Generate inspection reports
- **Profile** - View account details

### Driver Dashboard Features:
- **Overview** - Delivery statistics
- **Deliveries** - View assigned deliveries
- **Tracking** - GPS tracking and routes
- **Profile** - View account details

---

## 🔐 Authentication & Security

### Features Implemented:
✅ Password hashing with bcrypt (10 rounds)
✅ Session-based authentication with tokens
✅ "Remember Me" option (30 days vs 24 hours)
✅ Password strength indicator
✅ Email validation
✅ Phone number validation
✅ Protected routes based on user role
✅ Session expiration handling
✅ Logout functionality

### Security Best Practices:
- Passwords are hashed before storage
- Tokens expire after 24 hours (or 30 days with "Remember Me")
- Admin-only endpoints are protected with middleware
- Role-based access control enforced on all routes

---

## 🗄️ Database Schema

The system uses a key-value store with the following patterns:

### Pending Registrations:
```
Key: pending_reg:{email}
Value: {
  id, fullName, email, phoneNumber, 
  address, passwordHash, status, createdAt
}
```

### Users:
```
Key: user:{userId}
Value: {
  id, fullName, email, phoneNumber, address,
  passwordHash, role, status, approvedBy,
  approvedAt, createdAt, updatedAt
}

Key: user_email:{email}
Value: userId (for email lookups)
```

### Sessions:
```
Key: session:{token}
Value: {
  userId, token, expiresAt, createdAt
}
```

---

## 🔧 API Endpoints

### Public Endpoints:
- `POST /register` - Create pending registration
- `POST /login` - Login with email/password
- `POST /setup-admin` - Create initial admin (one-time)

### Authenticated Endpoints:
- `GET /me` - Get current user
- `POST /logout` - Logout current session

### Admin-Only Endpoints:
- `GET /pending-registrations` - Get all pending requests
- `POST /approve-user` - Approve a pending registration
- `POST /reject-user` - Reject a pending registration
- `GET /users` - Get all users
- `PATCH /users/:id` - Update user role/status

---

## 🎨 Color-Coded Role Badges

- **Admin** - Red badge (bg-red-500)
- **Farmer** - Green badge (bg-green-500)
- **Technician** - Orange badge (bg-orange-500)
- **Driver** - Blue badge (bg-blue-500)

---

## 📱 User Interface Features

✅ Responsive design (mobile, tablet, desktop)
✅ Loading states for all async operations
✅ Toast notifications for success/error messages
✅ Confirmation dialogs for destructive actions
✅ Search and filter for pending registrations
✅ Real-time auto-refresh (pending registrations poll every 30 seconds)
✅ Password visibility toggle
✅ Form validation with error messages
✅ Accessible forms with proper labels

---

## 🧪 Testing the System

### Test Flow 1: Complete Registration & Approval
1. Setup admin account
2. Register a new user (use different email)
3. Login as admin
4. Approve the new user as "Farmer"
5. Logout
6. Login as the approved farmer
7. Verify farmer dashboard loads

### Test Flow 2: Role-Based Access
1. Login as farmer
2. Verify you CANNOT access admin features
3. Logout and login as admin
4. Verify you CAN access admin features

### Test Flow 3: User Management
1. Login as admin
2. Go to "All Users" tab
3. Change a user's role from Farmer to Driver
4. Change a user's status to Inactive
5. Logout
6. Try to login as the inactive user (should fail)

---

## ⚠️ Important Notes

1. **First-time setup**: Always create admin account first
2. **Email uniqueness**: Each email can only be used once
3. **Pending requests**: Auto-refresh every 30 seconds
4. **Session expiration**: Sessions expire after 24 hours (or 30 days with "Remember Me")
5. **Password requirements**: Minimum 8 characters
6. **Role changes**: Take effect immediately (user may need to re-login)

---

## 🚨 Troubleshooting

### Issue: "Admin already exists" error
**Solution**: An admin has already been created. Use the login form instead.

### Issue: Can't login after approval
**Solution**: Make sure the admin selected a role during approval.

### Issue: Session expired error
**Solution**: Login again. Sessions expire after 24 hours.

### Issue: Pending registrations not showing
**Solution**: Click the "Refresh" button or wait 30 seconds for auto-refresh.

---

## 📈 Future Enhancements (Not Yet Implemented)

- Email notifications for registration approval/rejection
- Password reset functionality
- Two-factor authentication
- Audit logs for admin actions
- Export users to CSV
- Advanced analytics dashboard
- Real-time notifications using WebSockets
- Social login (Google, Facebook, GitHub)

---

## 💡 Tips for Admins

1. **Role Selection**: Choose roles carefully during approval:
   - Farmers: Manage crop batches
   - Drivers: Handle deliveries
   - Technicians: Quality control
   - Admins: Full system access

2. **User Management**: 
   - Use "Inactive" status for temporary suspension
   - Use "Suspended" status for violations
   - Change roles if user's responsibilities change

3. **Security**:
   - Regularly review active users
   - Monitor pending registrations
   - Don't share admin credentials

---

## 📞 Support

For issues or questions about the RBAC system, contact your system administrator.

---

**System Version**: 1.0.0  
**Last Updated**: November 11, 2025  
**Built with**: React, TypeScript, Tailwind CSS, Supabase, Hono
