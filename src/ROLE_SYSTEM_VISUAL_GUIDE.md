# CropTrace360 - Complete Role System Visual Guide

## All 6 Roles Explained

```
┌────────────────────────────────────────────────────────────────────────┐
│                         ROLE HIERARCHY                                  │
└────────────────────────────────────────────────────────────────────────┘

                            ┌─────────────┐
                            │    ADMIN    │
                            │  (System)   │
                            └──────┬──────┘
                                   │
                         Approves Registrations
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
    ┌──────────┐           ┌──────────────┐         ┌────────────┐
    │  FARMER  │           │  TECHNICIAN  │         │   DRIVER   │
    └──────────┘           └──────────────┘         └────────────┘
          │                        │                        │
    Requests Crop                  │                   Delivers
          │                        │                        │
          └────────────────►  Creates Batch  ◄──────────────┘
                                   │
                          Assigns Warehouse
                                   │
                                   ▼
                       ┌────────────────────────┐
                       │  WAREHOUSE MANAGER     │
                       │  (Has Dashboard)       │
                       └───────────┬────────────┘
                                   │
                            Creates & Manages
                                   │
                                   ▼
                         ┌──────────────────┐
                         │    WAREHOUSE     │
                         │  (Record Only -  │
                         │   No Dashboard)  │
                         └──────────────────┘
```

## Role Details

### 1️⃣ ADMIN 🔴
```
Role Code:      admin
Badge Color:    Red (bg-red-500)
Dashboard:      ✅ AdminDashboard.tsx
Can Login:      ✅ YES
Created By:     System (first admin) or another admin
Count:          Usually 1-5

Capabilities:
• Approve/reject all user registrations
• Manage all users and roles
• View system-wide analytics
• Access all data and reports
• Manage warehouse registrations
• System configuration
```

### 2️⃣ FARMER 🟢
```
Role Code:      farmer
Badge Color:    Green (bg-green-500)
Dashboard:      ✅ FarmerDashboard.tsx
Can Login:      ✅ YES
Created By:     Admin approval required
Count:          Many (main users)

Capabilities:
• Submit procurement requests
• Upload farm documents
• Track certifications
• View ESG scores
• Manage farm locations
• See batch history
```

### 3️⃣ TECHNICIAN 🟠
```
Role Code:      technician
Badge Color:    Orange (bg-orange-500)
Dashboard:      ✅ TechnicianDashboard.tsx
Can Login:      ✅ YES
Created By:     Admin approval required
Count:          Medium (10-50)

Capabilities:
• Review procurement requests
• Create procurement batches
• Verify farmer documents
• Assign warehouses to batches
• Quality assessment
• Field inspections
```

### 4️⃣ DRIVER 🔵
```
Role Code:      driver
Badge Color:    Blue (bg-blue-500)
Dashboard:      ✅ DriverDashboard.tsx
Can Login:      ✅ YES
Created By:     Admin approval required
Count:          Medium (10-30)

Capabilities:
• View assigned deliveries
• Update delivery status
• GPS tracking
• Record delivery completion
• Vehicle management
• Route planning
```

### 5️⃣ WAREHOUSE MANAGER 🟣
```
Role Code:      warehouse_manager
Badge Color:    Purple (bg-purple-500)
Dashboard:      ✅ WarehouseManagerDashboard.tsx
Can Login:      ✅ YES
Created By:     Admin approval required
Count:          Few (5-20)

Capabilities:
• Create warehouse accounts (role: warehouse)
• Manage multiple warehouses
• View incoming deliveries
• Track inventory across all warehouses
• Quality grading
• Stock movement tracking
• Warehouse analytics
```

### 6️⃣ WAREHOUSE 🩵
```
Role Code:      warehouse
Badge Color:    Cyan (bg-cyan-500)
Dashboard:      ❌ NO DASHBOARD
Can Login:      ❌ NO (Not a user, just a record)
Created By:     Warehouse Manager (auto-approved)
Count:          Many (50-200+)

NOT a user - This is a LOCATION/FACILITY RECORD

Data Stored:
• Warehouse name & location
• Storage capacity
• Current stock levels (by grade)
• Contact information
• Facilities & certifications
• Link to parent warehouse manager

Used For:
• Delivery destinations
• Inventory tracking
• Capacity management
• Stock allocation
```

## Login Capability Matrix

```
┌─────────────────────────────────────────────────────────────┐
│ Role               │ Can Login? │ Has Dashboard? │ Component │
├─────────────────────────────────────────────────────────────┤
│ Admin              │     ✅     │      ✅        │ Admin...  │
│ Farmer             │     ✅     │      ✅        │ Farmer... │
│ Technician         │     ✅     │      ✅        │ Techni... │
│ Driver             │     ✅     │      ✅        │ Driver... │
│ Warehouse Manager  │     ✅     │      ✅        │ Wareho... │
│ Warehouse          │     ❌     │      ❌        │ (none)    │
└─────────────────────────────────────────────────────────────┘
```

## Typical System Population

```
Example system with 500 total users/records:

Admin:              5 users    ( 1%)  🔴🔴🔴🔴🔴
Farmer:           300 users    (60%)  🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢...
Technician:        25 users    ( 5%)  🟠🟠🟠🟠🟠
Driver:            20 users    ( 4%)  🔵🔵🔵🔵
Warehouse Manager: 10 users    ( 2%)  🟣🟣🟣🟣🟣🟣🟣🟣🟣🟣
Warehouse:        140 records  (28%)  🩵🩵🩵🩵🩵🩵🩵🩵🩵🩵...
                  ───
Total:            500
```

## Creation & Approval Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER REGISTRATION FLOW                        │
└─────────────────────────────────────────────────────────────────┘

REGULAR USERS (Farmer, Driver, Technician, Warehouse Manager):
1. User fills registration form
2. Submitted as pending registration
3. Admin reviews in "Registrations" tab
4. Admin approves with specific role
5. User can now log in

WAREHOUSE ACCOUNTS (Different!):
1. Warehouse Manager logs into dashboard
2. Goes to "My Warehouses" tab
3. Clicks "Create New Warehouse"
4. Fills warehouse details
5. Warehouse auto-created (no admin approval needed!)
6. Appears as role: warehouse in admin user list
```

## Data Flow Example

```
┌─────────────────────────────────────────────────────────────────┐
│              TOBACCO PROCUREMENT FLOW                            │
└─────────────────────────────────────────────────────────────────┘

1. FARMER 🟢
   └─► Submits procurement request
         │
2. TECHNICIAN 🟠
   └─► Reviews request
   └─► Creates batch
   └─► Selects WAREHOUSE 🩵 as destination (not warehouse manager!)
         │
3. DRIVER 🔵  
   └─► Picks up from farmer
   └─► Delivers to WAREHOUSE 🩵 location
         │
4. System
   └─► Updates WAREHOUSE 🩵 stock levels
         │
5. WAREHOUSE MANAGER 🟣
   └─► Views updated stock in dashboard
   └─► Sees data from all their WAREHOUSE 🩵 accounts
         │
6. ADMIN 🔴
   └─► Monitors entire process
   └─► Views system-wide analytics
```

## Admin Dashboard View

```
When Admin filters by "All Roles", they see:

┌─────────────────────────────────────────────────────────────┐
│ Name              │ Email              │ Role              │
├─────────────────────────────────────────────────────────────┤
│ System Admin      │ admin@crop.com     │ Admin         🔴  │
│ John Farmer       │ john@farm.com      │ Farmer        🟢  │
│ Sarah Farmer      │ sarah@farm.com     │ Farmer        🟢  │
│ Mike Tech         │ mike@tech.com      │ Technician    🟠  │
│ Bob Driver        │ bob@drive.com      │ Driver        🔵  │
│ Mary Manager      │ mary@wh.com        │ Warehouse Mgr 🟣  │
│ North Storage     │ north@warehouse.cm │ Warehouse     🩵  │ ← Record!
│ South Facility    │ south@warehouse.cm │ Warehouse     🩵  │ ← Record!
│ East Hub          │ east@warehouse.com │ Warehouse     🩵  │ ← Record!
└─────────────────────────────────────────────────────────────┘

Filter by "Warehouse" shows:
┌─────────────────────────────────────────────────────────────┐
│ North Storage     │ north@warehouse.cm │ Warehouse     🩵  │
│ South Facility    │ south@warehouse.cm │ Warehouse     🩵  │
│ East Hub          │ east@warehouse.com │ Warehouse     🩵  │
│ West Distribution │ west@warehouse.com │ Warehouse     🩵  │
│ Central Storage   │ central@warehouse. │ Warehouse     🩵  │
└─────────────────────────────────────────────────────────────┘
```

## Why Warehouse ≠ Warehouse Manager

```
❌ WRONG Understanding:
   Warehouse Manager = Senior Warehouse
   Warehouse = Junior Warehouse
   (Both are people who log in)

✅ CORRECT Understanding:
   Warehouse Manager = PERSON (employee)
   Warehouse = BUILDING (location)
```

**Real-world analogy:**
```
McDonald's Regional Manager (Warehouse Manager)
    ↓ Manages
McDonald's Store #1 (Warehouse)
McDonald's Store #2 (Warehouse)
McDonald's Store #3 (Warehouse)

The manager is a PERSON who logs in to manage.
The stores are LOCATIONS that store inventory.
```

## Key Takeaways

1. **5 roles can log in** (admin, farmer, driver, technician, warehouse_manager)
2. **1 role cannot log in** (warehouse - it's just a record)
3. **Warehouse Manager** creates **Warehouse** accounts
4. **Warehouse** accounts are destinations for deliveries
5. **All roles** are visible in admin dashboard
6. **Only logged-in users** have dashboards

## Statistics Display

```
Admin Dashboard → Analytics:

User Roles:
├─ Total Users: 355
├─ Admins: 5
├─ Farmers: 300
├─ Technicians: 25
├─ Drivers: 20
├─ Warehouse Managers: 10
└─ Warehouses: 140  ← These are locations, not login users!
```

## Component Files

```
components/
├─ AdminDashboard.tsx              ← Used by: admin
├─ FarmerDashboard.tsx             ← Used by: farmer
├─ TechnicianDashboard.tsx         ← Used by: technician
├─ DriverDashboard.tsx             ← Used by: driver
├─ WarehouseManagerDashboard.tsx   ← Used by: warehouse_manager
└─ (No WarehouseDashboard.tsx)     ← warehouse role doesn't log in!
```

---

**Summary:** CropTrace360 has 6 roles, but only 5 can log in. The 6th role (warehouse) represents physical storage locations managed by warehouse managers, not actual system users.
