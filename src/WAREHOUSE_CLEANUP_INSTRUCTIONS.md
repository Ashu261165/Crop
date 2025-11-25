# Warehouse Cleanup - Fix Deleted Warehouses Showing in Dropdown

## Problem
**Deleted warehouses are still appearing in the warehouse dropdown in Technician procurement, even though only 1 warehouse exists in the database.**

## Root Cause
1. **Frontend Caching**: Old warehouse data was cached in browser/component state
2. **API Response**: API was returning all warehouses regardless of status
3. **No Refresh**: Warehouse list wasn't refreshing when procurement dialog opened

---

## ✅ Solutions Implemented

### 1. **Backend Filtering (Already Working)**
The API endpoint `/warehouses` already filters for active warehouses:
```typescript
// Line 5263-5270 in /supabase/functions/server/index.tsx
const activeWarehouses = warehouseRecords.filter(wh => {
  const isActive = wh.status === 'active' || !wh.status;
  return isActive;
});
```

### 2. **Frontend Double-Filtering (NEW)**
Added extra filtering in the ProcurementSystem component:
```typescript
// Filter warehouses to only show active ones
const activeWarehouses = (warehousesData.warehouses || []).filter(w => 
  w.status === 'active' || !w.status
);
setWarehouses(activeWarehouses);
```

### 3. **Auto-Refresh on Dialog Open (NEW)**
When technician clicks "Procure Batch", warehouses are automatically refreshed:
```typescript
onClick={() => {
  setSelectedRequest(request);
  setShowProcureDialog(true);
  refreshWarehouses(); // ← Fresh data!
}}
```

### 4. **Manual Refresh Button (NEW)**
Added a refresh button in the warehouse dropdown:
```
┌──────────────────────────────────────┐
│ 🔍 Search warehouse...     [🔄]      │  ← Refresh button
├──────────────────────────────────────┤
│ Available Warehouses                 │
│   ✓ warehouse1                       │
│     📍 Location                      │
└──────────────────────────────────────┘
```

### 5. **Clear State Before Load (NEW)**
Warehouses state is cleared before loading to prevent showing stale data:
```typescript
setWarehouses([]); // Clear first
const warehousesData = await apiRequest('/warehouses');
setWarehouses(activeWarehouses); // Then set fresh data
```

### 6. **Remove Inactive Section (NEW)**
Removed the "Inactive Warehouses" section from dropdown to prevent confusion.

---

## 🧹 How to Clean Up Database

### **Option A: Use Warehouse Cleanup Utility** (Recommended)

1. **Login as Admin**
2. **Go to Sidebar** → "Utilities"
3. **See "Warehouse Database Status"** card
4. **View all warehouses** with their status:
   - ✅ Green = Active (kept)
   - ❌ Red = Inactive (will be deleted)
5. **Click "Clean Up Inactive (X)"** button
6. **Confirm deletion**
7. **Done!** Only active warehouse remains

### **Option B: Delete Specific Warehouses**

In the Warehouse Database Status card:
1. Find the warehouse you want to delete
2. Click the **trash icon** on the right
3. Confirm deletion
4. Warehouse is permanently deleted

### **Option C: Use Database Viewer**

1. **Login as Admin**
2. **Go to** "Database Viewer"
3. **Select "Warehouses" table**
4. **See all warehouses** in table format
5. Note down IDs of warehouses to delete
6. Use Cleanup Utility to delete them

---

## 📋 Step-by-Step Fix Instructions

### **Step 1: Clean Database**
```
✅ Login as Admin
✅ Go to Utilities
✅ Click "Clean Up Inactive"
✅ Verify only 1 warehouse remains
```

### **Step 2: Verify API Response**
```
✅ Open browser DevTools (F12)
✅ Go to Network tab
✅ Login as Technician
✅ Open Procurement
✅ Look for /warehouses API call
✅ Check response shows only 1 warehouse
```

### **Step 3: Test Warehouse Dropdown**
```
✅ Login as Technician
✅ Go to Procurement
✅ Click "Procure Batch" on a request
✅ Click "Search and select warehouse..."
✅ Should see ONLY 1 warehouse (warehouse1)
✅ Old warehouses should NOT appear
```

### **Step 4: Test Refresh**
```
✅ In warehouse dropdown, click refresh button (🔄)
✅ Toast message: "Warehouses refreshed"
✅ Dropdown still shows only 1 warehouse
✅ No duplicates or old warehouses
```

---

## 🔍 Debugging Guide

### **Issue: Still Showing Multiple Warehouses**

**Check 1: Browser Cache**
```
1. Hard refresh: Ctrl + Shift + R (Windows) or Cmd + Shift + R (Mac)
2. Clear browser cache
3. Close and reopen browser
4. Login again
```

**Check 2: Database**
```
1. Login as Admin
2. Go to Utilities → Warehouse Database Status
3. Check "Total Records" count
4. Should be 1
5. If more than 1, run cleanup again
```

**Check 3: API Response**
```
1. Open DevTools (F12)
2. Network tab
3. Filter: /warehouses
4. Click the request
5. Check Response tab
6. Count warehouses in JSON
7. Should be 1 warehouse
```

**Check 4: Component State**
```
1. Open DevTools Console
2. Look for logs:
   - "[ProcurementSystem] Active warehouses: 1"
   - "[ProcurementSystem] Warehouse details: [...]"
3. Should show only 1 warehouse
```

### **Issue: Dropdown Shows "No warehouses available"**

**Solution:**
```
1. Check if warehouse has status: 'active'
2. In Admin → Database Viewer → Warehouses
3. Find your warehouse
4. Check "status" field
5. Should be "active" or null
6. If "inactive", change to "active" or use cleanup utility
```

### **Issue: Warehouse Not Showing After Cleanup**

**Possible causes:**
1. **Warehouse deleted by mistake**
   - Check Database Viewer
   - Only 1 warehouse should exist
   
2. **Warehouse has wrong status**
   - Status should be "active" or null
   - Not "inactive", "deleted", "pending"
   
3. **Cache not cleared**
   - Hard refresh browser
   - Click refresh button in dropdown

---

## 🎯 Expected Behavior

### **Before Fix:**
```
Warehouse Dropdown:
├── warehouse1 ❌
├── warehouse's Warehouse ❌
├── Warehouse1 ❌
├── Aswini's Warehouse ❌
└── kiran's Warehouse ❌

Total: 5 warehouses (all deleted except 1)
```

### **After Fix:**
```
Warehouse Dropdown:
└── warehouse1 ✅

Total: 1 warehouse (only active one)
```

---

## 🧪 Testing Checklist

### **Test 1: Database Cleanup**
- [ ] Login as Admin
- [ ] Go to Utilities
- [ ] See Warehouse Database Status
- [ ] Total Records = 1
- [ ] Active = 1
- [ ] Inactive = 0
- [ ] Only "warehouse1" shows in list

### **Test 2: API Response**
- [ ] Login as Technician
- [ ] Open DevTools → Network
- [ ] Go to Procurement
- [ ] Click "Procure Batch"
- [ ] See `/warehouses` API call
- [ ] Response shows 1 warehouse
- [ ] Warehouse name is "warehouse1"

### **Test 3: Dropdown Display**
- [ ] Login as Technician
- [ ] Go to Procurement
- [ ] Click "Procure Batch"
- [ ] Click warehouse dropdown
- [ ] See only 1 warehouse
- [ ] Warehouse name is "warehouse1"
- [ ] No other warehouses appear

### **Test 4: Refresh Button**
- [ ] In warehouse dropdown
- [ ] Click refresh button (🔄)
- [ ] Toast shows "Warehouses refreshed"
- [ ] Still shows only 1 warehouse
- [ ] No errors in console

### **Test 5: Create Batch**
- [ ] Select the warehouse
- [ ] Fill other fields
- [ ] Click "Create Batch"
- [ ] Batch created successfully
- [ ] Warehouse saved correctly

---

## 📊 Technical Changes Summary

### **Files Modified:**
1. `/components/ProcurementSystem.tsx`
   - Added `refreshWarehouses()` function
   - Added double-filtering for active warehouses
   - Added auto-refresh on dialog open
   - Added manual refresh button
   - Removed inactive warehouses section
   - Clear state before loading

2. `/supabase/functions/server/index.tsx`
   - Added `/admin/warehouses-debug` endpoint
   - Added `/admin/cleanup-warehouses` endpoint
   - Added `/admin/delete-warehouse/:id` endpoint

3. `/components/WarehouseCleanupUtility.tsx`
   - Updated to use new debug endpoint
   - Added individual delete buttons
   - Added status badges

### **New Features:**
- ✅ Auto-refresh warehouses on procurement dialog open
- ✅ Manual refresh button in dropdown
- ✅ Double-filtering (backend + frontend)
- ✅ Clear state before loading
- ✅ Admin cleanup utility
- ✅ Debug endpoint for troubleshooting

---

## 🚀 Quick Fix (3 Steps)

### **For Technician Users:**
```
1. Hard refresh browser (Ctrl + Shift + R)
2. Login as Technician
3. Test procurement - should show 1 warehouse
```

### **For Admin Users:**
```
1. Login as Admin
2. Go to Utilities → Click "Clean Up Inactive"
3. Done - database cleaned!
```

---

## ✅ Verification

After following the steps above, verify:

1. **Database has only 1 warehouse**
   - Admin → Utilities → Warehouse Database Status
   - Total Records: 1

2. **API returns only 1 warehouse**
   - DevTools → Network → /warehouses
   - Response: 1 warehouse

3. **Dropdown shows only 1 warehouse**
   - Technician → Procurement → Warehouse dropdown
   - Only "warehouse1" visible

4. **Procurement works correctly**
   - Can select warehouse
   - Can create batch
   - Batch saves warehouse correctly

---

## 📞 Still Having Issues?

If you still see multiple warehouses:

1. **Clear browser cache completely**
2. **Run database cleanup again**
3. **Check browser console for errors**
4. **Check Network tab for API response**
5. **Contact admin for database inspection**

---

## 🎉 Success Criteria

✅ Only 1 warehouse in database  
✅ Only 1 warehouse in API response  
✅ Only 1 warehouse in dropdown  
✅ Procurement works correctly  
✅ No errors in console  
✅ Refresh button works  

**Your warehouse dropdown now shows only active warehouses!** 🚀
