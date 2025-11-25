# 🚀 CropTrace360 Quick Start Guide

## ⚠️ Current Issue: Backend Not Deployed

Your application is showing these errors because the **Supabase Edge Function** (backend server) is not deployed yet.

---

## 📝 Step-by-Step Setup Instructions

### Option 1: Deploy to Supabase (Recommended)

#### 1. Install Supabase CLI
```bash
npm install -g supabase
```

#### 2. Login to Supabase
```bash
supabase login
```

#### 3. Link Your Project
```bash
supabase link --project-ref hgaplwjyjaqrxxzgjujn
```

#### 4. Deploy the Edge Function
```bash
cd supabase/functions
supabase functions deploy make-server-86ad68cb
```

#### 5. Verify Deployment
Open the browser console and look for:
```
[Health Check] Backend is HEALTHY ✅
```

---

### Option 2: Run Backend Locally

#### 1. Start Local Supabase
```bash
supabase start
```

#### 2. Serve Edge Function
```bash
supabase functions serve make-server-86ad68cb
```

#### 3. Update API Configuration
Edit `/utils/api.tsx` line 3:
```typescript
// Change from:
const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;

// To:
const API_BASE = `http://localhost:54321/functions/v1/make-server-86ad68cb`;
```

---

## 🎯 After Backend is Running

### Step 1: Create Admin Account
1. Click **"Setup Admin Account"** button on login page
2. Fill in the form:
   ```
   Full Name: Admin User
   Email: admin@croptrace360.com
   Phone Number: +1234567890
   Password: Admin123!
   Confirm Password: Admin123!
   Address: Main Office, CropTrace HQ
   ```
3. Click **"Create Admin Account"**

### Step 2: Login
1. Use these credentials:
   ```
   Email: admin@croptrace360.com
   Password: Admin123!
   ```
2. Click **"Sign In"**

### Step 3: You're In!
You can now:
- ✅ Access the Admin Dashboard
- ✅ Approve user registrations
- ✅ Manage the system
- ✅ Create other users

---

## 🔍 Troubleshooting

### Error: "Backend timeout - Server may not be deployed"
**Solution:** Deploy the backend using Option 1 or 2 above.

### Error: "Invalid credentials"
**Cause:** You're trying to login but:
1. Backend is not deployed (deploy first!)
2. Admin account doesn't exist (create admin first!)
3. Wrong password (use: `Admin123!`)

**Solution:**
1. Deploy backend first
2. Create admin account via Setup Admin
3. Use correct password: `Admin123!` (case-sensitive)

### Error: "No admin account exists"
**Solution:** Click **"Setup Admin Account Now"** button and create the admin account.

---

## 📊 System Architecture

```
Frontend (React)
    ↓
API Calls (/utils/api.tsx)
    ↓
Supabase Edge Function (/supabase/functions/server/index.tsx)
    ↓
PostgreSQL Database (key-value store)
```

**Current Status:**
- ✅ Frontend: Running
- ❌ Backend: **NOT DEPLOYED** ← You are here!
- ❌ Database: Can't connect without backend

---

## 🎓 Understanding the Error Messages

| Error Message | Meaning | Solution |
|---------------|---------|----------|
| `[Health Check] Backend timeout` | Backend not deployed | Deploy edge function |
| `Invalid credentials` | Login failed | Create admin first, then login |
| `Backend server is not responding` | Can't reach backend | Deploy or start locally |
| `No admin account exists` | System not initialized | Click "Setup Admin" |

---

## ✨ What You'll See After Setup

### ✅ Success Messages:
```
[Health Check] Backend is HEALTHY ✅
Admin account created successfully!
Login successful!
```

### ✅ Working Features:
- 🔐 User authentication
- 👥 User management
- 📊 Role-based dashboards
- 🌾 Tobacco tracing
- 📦 Stock requests
- 🚚 Driver notifications

---

## 📞 Still Having Issues?

1. **Check browser console** for detailed error messages
2. **Verify Supabase project** is active and accessible
3. **Check deployment logs** in Supabase dashboard
4. **Review** `/BACKEND_DEPLOYMENT_REQUIRED.md` for more details

---

## 🎉 Ready to Start?

Follow **Option 1** above to deploy the backend, then create your admin account and start using CropTrace360!
