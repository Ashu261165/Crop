# Warehouse Stock Update Fix - COMPLETE ✅

## Issue Identified and Fixed

### **Root Cause**
The warehouse stock update logic in the delivery completion endpoint was only recognizing users with role `'warehouse'`, but warehouse managers can also have role `'warehouse_manager'`. This caused stock updates to fail for warehouse_manager users.

**Location:** `/supabase/functions/server/index.tsx` lines 4577-4587

### **The Problem Code (Before Fix)**
```javascript
if (warehouse && warehouse.role === 'warehouse') {
  isWarehouseUser = true;
  console.log(`[Delivery] Confirmed warehouse user: ${warehouse.warehouseName}`);
} else if (warehouse) {
  console.log(`[Delivery] WARNING: User found but role is ${warehouse.role}, not warehouse`);
}
```

### **The Fixed Code (After Fix)**
```javascript
if (warehouse && (warehouse.role === 'warehouse' || warehouse.role === 'warehouse_manager')) {
  isWarehouseUser = true;
  console.log(`[Delivery] Confirmed warehouse/warehouse_manager user: ${warehouse.warehouseName} (Role: ${warehouse.role})`);
} else if (warehouse) {
  console.log(`[Delivery] WARNING: User found but role is ${warehouse.role}, not warehouse or warehouse_manager`);
}
```

## What Was Changed

### 1. **Updated Role Check**
- **Before:** Only checked for `warehouse.role === 'warehouse'`
- **After:** Now checks for BOTH `warehouse.role === 'warehouse'` OR `warehouse.role === 'warehouse_manager'`

### 2. **Enhanced Logging**
- Added role information to the console log to help with debugging
- Makes it clear which role triggered the warehouse user detection

## How the System Works

### **Warehouse Manager Registration Flow**
1. User registers as Warehouse Manager
2. User is created with:
   - `role: 'warehouse_manager'` (or potentially `'warehouse'`)
   - `warehouseName`, `capacity`, `address` fields
   - User ID becomes the warehouse ID

### **Delivery Completion Flow**
1. Driver completes delivery via `/batches/:batchId/deliver` endpoint
2. System checks if batch has `warehouseId` field
3. System looks up warehouse:
   - First checks `warehouse:${warehouseId}` (standalone warehouse records)
   - If not found, checks `user:${warehouseId}` (warehouse manager users)
4. **NEW:** System now recognizes BOTH warehouse and warehouse_manager roles
5. Updates stock fields in user record:
   - `currentStockKg` - total stock
   - `gradeAStockKg` - Grade A stock
   - `gradeBStockKg` - Grade B stock
   - `gradeCStockKg` - Grade C stock
6. Creates stock movement record
7. Sends notifications

### **Warehouse Dashboard Display Flow**
1. Warehouse Manager logs in and views Inventory tab
2. Dashboard calls `/warehouse/my-warehouse` endpoint
3. Endpoint reads stock from user record:
   - `user.currentStockKg`
   - `user.gradeAStockKg`
   - `user.gradeBStockKg`
   - `user.gradeCStockKg`
4. **RESULT:** Stock values should now display correctly!

## Testing Instructions

### **Step 1: Verify Current User Role**
1. Log in as the warehouse manager (ashi112@gmail.com)
2. Open browser console
3. Check the user role in localStorage or by viewing profile

### **Step 2: Create and Deliver a Test Batch**

#### A. Create a New Procurement Request (as Farmer)
1. Log out and log in as a Farmer
2. Create a procurement request with:
   - Weight: 100 kg
   - Grade: A
   - Price: $10/kg

#### B. Approve Request (as Technician)
1. Log in as Technician
2. Approve the procurement request
3. **IMPORTANT:** Select the warehouse manager's warehouse when approving

#### C. Assign to Driver (as Admin/Technician)
1. Assign batch to an available driver
2. Note the batch ID

#### D. Complete Delivery (as Driver)
1. Log in as Driver
2. Navigate to assigned batches
3. Confirm pickup
4. Complete delivery

#### E. Check Warehouse Stock (as Warehouse Manager)
1. Log in as Warehouse Manager (ashi112@gmail.com)
2. Navigate to Inventory tab
3. **EXPECTED RESULTS:**
   - Total Stock: Should show 100 kg (or sum of previous + 100)
   - Grade A Stock: Should show 100 kg (or previous + 100)
   - Grade B Stock: unchanged
   - Grade C Stock: unchanged
   - Total Stock In: Should increase by 100 kg
   - Average Daily Movement: May update

### **Step 3: Verify Stock Movement Record**
1. In Warehouse Manager dashboard, go to "Movements" tab
2. Look for the recent stock movement
3. Verify:
   - Type: "in"
   - Weight: 100 kg
   - Grade: A
   - Notes: Should mention the batch ID

### **Step 4: Check Server Logs**
Look for these log entries in the console:
```
[Delivery] Batch BATCH_XXX has warehouseId: USER_ID
[Delivery] Warehouse record lookup result: Not found
[Delivery] Warehouse user lookup result: Found
[Delivery] Confirmed warehouse/warehouse_manager user: WAREHOUSE_NAME (Role: warehouse_manager)
[Delivery] Processing stock update for warehouse: WAREHOUSE_NAME
[Delivery] Warehouse stock updated: +100kg (Grade: A), New total: XXXkg
[Delivery] Grade stocks - A: XXXkg, B: XXXkg, C: XXXkg
```

## Expected Behavior After Fix

### ✅ Stock Updates Should Work For:
1. **Standalone Warehouse Records** (`warehouse:id`)
   - Created via warehouse creation API
   - Stored separately from users

2. **Warehouse Users** (role: `'warehouse'`)
   - User accounts with warehouse role
   - Stock stored in user record

3. **Warehouse Manager Users** (role: `'warehouse_manager'`) ⭐ **NEW**
   - User accounts with warehouse_manager role
   - Stock stored in user record
   - **This was the missing piece!**

### 📊 Dashboard Should Display:
- Real-time stock levels (auto-refreshes every 30 seconds)
- Accurate grade breakdown (A/B/C)
- Correct stock in/out totals
- Proper stock movement history

## Troubleshooting

### If Stock Still Doesn't Update:

#### 1. Check Batch Assignment
- Verify batch has `warehouseId` field set
- Batch should be assigned to correct warehouse during technician approval

#### 2. Check User Role
- Warehouse manager should have role: `'warehouse_manager'` OR `'warehouse'`
- Any other role won't trigger stock updates

#### 3. Check Server Logs
- Look for `[Delivery]` prefixed log messages
- Check for any error messages or warnings
- Verify stock update confirmation messages appear

#### 4. Check Dashboard Auto-Refresh
- Dashboard auto-refreshes every 30 seconds
- Try manually refreshing the page
- Check if `lastRefreshTime` is updating

#### 5. Verify Stock Fields Exist
- User record should have fields:
  - `currentStockKg` (or `currentStock`)
  - `gradeAStockKg`
  - `gradeBStockKg`
  - `gradeCStockKg`

## Technical Details

### Code Changes Made
**File:** `/supabase/functions/server/index.tsx`

**Line 4581:** Changed role check condition
```javascript
// Before
if (warehouse && warehouse.role === 'warehouse')

// After  
if (warehouse && (warehouse.role === 'warehouse' || warehouse.role === 'warehouse_manager'))
```

### Why This Fix Works
1. The `warehouseManagerMiddleware` already accepts both roles (line 140)
2. The `/warehouse/my-warehouse` endpoint works for both roles
3. The delivery code was the ONLY place that didn't recognize warehouse_manager role
4. By adding the warehouse_manager check, we ensure consistency across the system

## Summary

✅ **Fix Applied:** Delivery completion now recognizes warehouse_manager role
✅ **Expected Result:** Stock updates work for all warehouse types
✅ **Auto-Refresh:** Dashboard updates every 30 seconds
✅ **Backward Compatible:** Existing warehouse and warehouse records still work

---

**Date Fixed:** November 15, 2025
**Issue:** Warehouse stock not updating for warehouse_manager role users
**Solution:** Added warehouse_manager role check to delivery completion logic
**Status:** ✅ COMPLETE
