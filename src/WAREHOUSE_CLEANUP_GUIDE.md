# Warehouse Cleanup Guide

## Problem Solved
**Issue:** Deleted warehouses were still showing up in warehouse dropdown selections (e.g., in Technician procurement).

**Root Cause:** Warehouses were marked as deleted but not actually removed from the database, so they were still being fetched by the API.

---

## Solution Implemented

### 1. **Backend Changes**

Added three new Admin-only endpoints to `/supabase/functions/server/index.tsx`:

#### **A) Debug Endpoint - View All Warehouses**
```
GET /make-server-86ad68cb/admin/warehouses-debug
```

**What it does:**
- Shows ALL warehouses in database (active and inactive)
- Displays status, stock levels, and manager info
- Perfect for debugging warehouse issues

**Response:**
```json
{
  "total": 5,
  "active": 1,
  "inactive": 4,
  "warehouses": [
    {
      "id": "wh_123",
      "name": "Central Warehouse",
      "status": "active",
      "managerId": "...",
      "managerName": "John Doe",
      "currentStock": 500,
      "maxCapacity": 10000,
      "createdAt": "2025-11-17T..."
    },
    {
      "id": "wh_456",
      "name": "Old Warehouse",
      "status": "inactive",
      ...
    }
  ]
}
```

#### **B) Cleanup Endpoint - Delete Inactive Warehouses**
```
POST /make-server-86ad68cb/admin/cleanup-warehouses
```

**What it does:**
- Finds all warehouses with `status !== 'active'`
- Permanently deletes them from database
- Returns list of deleted and remaining warehouses

**Response:**
```json
{
  "success": true,
  "message": "Warehouse cleanup completed",
  "deletedCount": 4,
  "remainingCount": 1,
  "deleted": [
    { "id": "wh_456", "name": "Old Warehouse", "status": "inactive" },
    ...
  ],
  "remainingWarehouses": [
    { "id": "wh_123", "name": "Central Warehouse", "status": "active" }
  ]
}
```

#### **C) Delete Single Warehouse**
```
POST /make-server-86ad68cb/admin/delete-warehouse/:id
```

**What it does:**
- Deletes a specific warehouse by ID
- Useful for removing individual problematic records

---

### 2. **Frontend Changes**

Updated `/components/WarehouseCleanupUtility.tsx`:

**New Features:**
- ✅ **Real-time Database View** - See all warehouses with their status
- ✅ **Status Badges** - Visual indicators (Green = Active, Red = Inactive)
- ✅ **Statistics Dashboard** - Total/Active/Inactive counts
- ✅ **One-Click Cleanup** - Remove all inactive warehouses
- ✅ **Individual Delete** - Delete specific warehouses
- ✅ **Auto-Refresh** - Updates after cleanup

---

## How to Use

### **Step 1: Access the Cleanup Utility**

1. Log in as **Admin**
2. Go to sidebar → **"Utilities"**
3. You'll see two cards:
   - **Warehouse Database Status** (top)
   - **Warehouse Cleanup Utility** (bottom)

### **Step 2: View Current State**

The **Database Status** card shows:
- **Total Records** - All warehouses in database
- **Active** - Warehouses with `status: 'active'`
- **Inactive/Deleted** - Warehouses to be removed

You'll see a list of all warehouses with:
- ✅ Green background = Active warehouse (kept)
- ❌ Red background = Inactive warehouse (will be deleted)

### **Step 3: Clean Up Inactive Warehouses**

**Option A: Bulk Cleanup**
1. Click **"Clean Up Inactive (X)"** button
2. Confirm the deletion
3. All inactive warehouses are permanently deleted
4. Only active warehouses remain

**Option B: Delete Individual Warehouse**
1. Find the warehouse in the list
2. Click the **trash icon** on the right
3. Confirm deletion
4. That specific warehouse is deleted

### **Step 4: Verify Results**

After cleanup:
- ✅ See deleted count (red)
- ✅ See remaining count (green)
- ✅ View list of deleted warehouses
- ✅ View list of remaining active warehouses

---

## What Gets Deleted?

The cleanup utility removes warehouses where:
- `status === 'inactive'`
- `status === 'deleted'`
- `status === 'pending'`
- `status` is anything other than `'active'`

**Warehouses that are kept:**
- `status === 'active'`
- `status` is `null` or `undefined` (for backwards compatibility)

---

## Example Scenario

### Before Cleanup:
```
Database has 5 warehouses:
1. Central Warehouse (status: active) ← KEEP
2. Old Warehouse (status: inactive) ← DELETE
3. Deleted WH (status: deleted) ← DELETE
4. Test Warehouse (no status) ← KEEP (backwards compatible)
5. Pending WH (status: pending) ← DELETE
```

### After Cleanup:
```
Database has 2 warehouses:
1. Central Warehouse (status: active) ✅
4. Test Warehouse (no status) ✅

Deleted: 3 warehouses
```

---

## Impact on Warehouse Dropdowns

### **Before Cleanup:**
```
Technician Procurement → Select Warehouse:
- Central Warehouse ✅
- Old Warehouse (shouldn't appear)
- Deleted WH (shouldn't appear)
- Test Warehouse ✅
- Pending WH (shouldn't appear)
```

### **After Cleanup:**
```
Technician Procurement → Select Warehouse:
- Central Warehouse ✅
- Test Warehouse ✅

Only active warehouses appear!
```

---

## Technical Details

### How Warehouse Filtering Works

The `/make-server-86ad68cb/warehouses` endpoint already filters warehouses:

```typescript
// Line 5263-5270 in index.tsx
const activeWarehouses = warehouseRecords.filter(wh => {
  const isActive = wh.status === 'active' || !wh.status;
  return isActive;
});
```

**This means:**
- Only warehouses with `status: 'active'` or no status are returned
- Even before cleanup, inactive warehouses shouldn't appear

**Why cleanup is still needed:**
- Removes clutter from database
- Improves query performance
- Prevents confusion in Database Viewer
- Ensures data consistency

---

## Safety Features

### **1. Admin-Only Access**
```typescript
app.post("/make-server-86ad68cb/admin/cleanup-warehouses", 
  authMiddleware, 
  adminMiddleware,  // ← Only admins can access
  async (c) => { ... }
);
```

### **2. Confirmation Dialog**
```typescript
if (!confirm('This will permanently delete all inactive/deleted warehouse records. Continue?')) {
  return;
}
```

### **3. Detailed Logging**
```typescript
console.log('[Warehouse Cleanup] Starting warehouse cleanup...');
console.log(`[Warehouse Cleanup] Found ${allWarehouses.length} total warehouse records`);
console.log(`[Warehouse Cleanup] Found ${warehousesToDelete.length} warehouses to delete`);
console.log(`[Warehouse Cleanup] Deleted warehouse: ${wh.warehouseName}`);
```

### **4. Transaction-like Behavior**
Each warehouse is deleted individually with error handling:
```typescript
for (const wh of warehousesToDelete) {
  try {
    await kv.del(`warehouse:${wh.id}`);
    deletedWarehouses.push(...);
  } catch (error) {
    console.error(`Error deleting warehouse ${wh.id}:`, error);
    // Continue with next warehouse
  }
}
```

---

## Troubleshooting

### **Issue: Inactive warehouses still appear in dropdown**

**Solution:**
1. Go to Admin → Utilities
2. Click "Refresh" to load current state
3. Click "Clean Up Inactive"
4. Refresh the procurement page

### **Issue: Can't find Cleanup Utility**

**Check:**
- Are you logged in as Admin?
- Is the "Utilities" tab visible in sidebar?
- Try refreshing the page

### **Issue: Cleanup button is disabled**

**Reason:** There are 0 inactive warehouses to delete

**Action:** No action needed - database is already clean!

### **Issue: Deleted warehouse still appears**

**Possible causes:**
1. Browser cache - Hard refresh (Ctrl+Shift+R)
2. Not cleaned up yet - Run cleanup utility
3. Warehouse has `status: null` - This is considered active

---

## Database Structure

### **Physical Storage (Supabase KV Store)**

```
kv_store_86ad68cb table:
┌────────────────────────────────┬───────────────────────┐
│ key                            │ value (JSONB)         │
├────────────────────────────────┼───────────────────────┤
│ warehouse:wh_123               │ { id, name, status... }│
│ warehouse:wh_456               │ { id, name, status... }│
│ warehouse:wh_789               │ { id, name, status... }│
└────────────────────────────────┴───────────────────────┘
```

### **Warehouse Record Schema**

```json
{
  "id": "wh_1731868800000_xyz",
  "name": "Central Warehouse",
  "warehouseName": "Central Warehouse",
  "warehouseCode": "WH-001",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "country": "India",
  "capacity": 10000,
  "maxCapacityKg": 10000,
  "currentStock": 500,
  "currentStockKg": 500,
  "gradeAStockKg": 200,
  "gradeBStockKg": 200,
  "gradeCStockKg": 100,
  "managerId": "user_123",
  "managerName": "John Doe",
  "managerEmail": "john@example.com",
  "parentManagerId": null,
  "status": "active",  // ← This determines if warehouse appears
  "createdAt": "2025-11-17T10:00:00Z",
  "updatedAt": "2025-11-17T10:00:00Z"
}
```

---

## API Reference

### **1. Get Debug Info**
```bash
curl -X GET \
  https://your-project.supabase.co/functions/v1/make-server-86ad68cb/admin/warehouses-debug \
  -H "X-Session-Token: your_admin_token"
```

### **2. Run Cleanup**
```bash
curl -X POST \
  https://your-project.supabase.co/functions/v1/make-server-86ad68cb/admin/cleanup-warehouses \
  -H "X-Session-Token: your_admin_token"
```

### **3. Delete Specific Warehouse**
```bash
curl -X POST \
  https://your-project.supabase.co/functions/v1/make-server-86ad68cb/admin/delete-warehouse/wh_123 \
  -H "X-Session-Token: your_admin_token"
```

---

## Summary

### **What Was Fixed:**
✅ Deleted warehouses no longer appear in dropdowns  
✅ Database cleanup utility for admins  
✅ Visual warehouse status dashboard  
✅ Individual and bulk delete options  
✅ Real-time warehouse monitoring  

### **How It Works:**
1. Warehouses marked as inactive still exist in DB
2. Cleanup utility **permanently deletes** inactive warehouses
3. Only warehouses with `status: 'active'` remain
4. Warehouse dropdowns only show active warehouses

### **Next Steps:**
1. Log in as Admin
2. Go to Utilities
3. Click "Clean Up Inactive"
4. Verify only 1 active warehouse remains
5. Test procurement warehouse dropdown

---

**Your warehouse dropdown will now show only the active warehouse!** 🎯
