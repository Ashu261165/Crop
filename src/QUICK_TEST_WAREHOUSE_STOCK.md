# Quick Test Guide - Warehouse Stock Update Fix

## 🎯 What Was Fixed
The warehouse stock wasn't updating because the system only recognized `'warehouse'` role, but your warehouse manager has `'warehouse_manager'` role. We fixed the delivery code to recognize BOTH roles.

---

## ⚡ Quick Test (5 Minutes)

### Step 1: Note Current Stock
1. Log in as Warehouse Manager (ashi112@gmail.com)
2. Go to **Inventory** tab
3. **Write down current values:**
   - Total Stock: _____ kg
   - Grade A: _____ kg
   - Grade B: _____ kg
   - Grade C: _____ kg

### Step 2: Create Test Delivery

#### Option A: Use Existing Batch
1. Check if there's already a batch assigned to a driver
2. Ask driver to complete delivery
3. **Skip to Step 3**

#### Option B: Create New Batch
1. **As Farmer:** Create procurement request (100 kg, Grade A)
2. **As Technician:** Approve request → Select your warehouse
3. **As Admin/Technician:** Assign to driver
4. **As Driver:** 
   - Confirm pickup
   - Complete delivery

### Step 3: Verify Stock Updated
1. **Go back to Warehouse Manager dashboard**
2. **Wait 30 seconds** (auto-refresh) OR **refresh page**
3. **Check values:**
   - Total Stock: Should be HIGHER ✅
   - Grade A/B/C: Corresponding grade should increase ✅
   - Total Stock In: Should increase ✅

---

## 🔍 What to Look For

### ✅ SUCCESS Indicators:
- Stock values change from 0 to actual amounts
- Toast notification: "New Stock Received!"
- Stock movements appear in Movements tab
- Grade breakdown shows correct values

### ❌ If Still Not Working:
1. **Check Server Logs** for:
   ```
   [Delivery] Confirmed warehouse/warehouse_manager user
   [Delivery] Warehouse stock updated: +XXXkg
   ```

2. **Verify Batch Has Warehouse ID:**
   - Technician must SELECT warehouse when approving
   - Batch must show "Warehouse: [Name]" field

3. **Check User Role:**
   - Should be `warehouse_manager` or `warehouse`
   - Any other role won't work

---

## 📊 Expected Results

### Before Fix:
```
Total Stock: 0 kg
Grade A: 0 kg
Grade B: 0 kg
Grade C: 0 kg
```

### After Fix (100kg Grade A delivery):
```
Total Stock: 100 kg  ⬆️
Grade A: 100 kg      ⬆️
Grade B: 0 kg        ➡️
Grade C: 0 kg        ➡️
Total Stock In: 100 kg
```

---

## 🔧 Troubleshooting

### Issue: Stock still shows 0

**Check 1: Batch Assignment**
- Open technician approval screen
- Verify warehouse was selected in dropdown
- Batch details should show warehouseId field

**Check 2: Role Verification**
- Profile should show "Warehouse Manager" role
- If it shows something else, role might be wrong

**Check 3: Delivery Status**
- Batch status should be "delivered"
- Driver should have clicked "Complete Delivery"

**Check 4: Dashboard Refresh**
- Try manually refreshing the page
- Check if last refresh time updates

---

## 💡 Quick Facts

- **Auto-refresh:** Dashboard updates every 30 seconds
- **Role Support:** Now works for `warehouse` AND `warehouse_manager` roles
- **Grade Detection:** System automatically categorizes by batch grade
- **Stock Movement:** Every delivery creates a movement record
- **Notifications:** Warehouse managers get notified on deliveries

---

## 📝 What Changed in Code

**File:** `/supabase/functions/server/index.tsx` (Line 4581)

**Before:**
```javascript
if (warehouse && warehouse.role === 'warehouse')
```

**After:**
```javascript
if (warehouse && (warehouse.role === 'warehouse' || warehouse.role === 'warehouse_manager'))
```

**Impact:** This single line change makes stock updates work for warehouse_manager users! 🎉

---

## Need Help?

### Check Console Logs:
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for `[Delivery]` or `[Warehouse]` messages
4. These show exactly what's happening with stock updates

### Server Logs Should Show:
```
[Delivery] Batch BATCH_XXX has warehouseId: USER_XXX
[Delivery] Warehouse user lookup result: Found
[Delivery] Confirmed warehouse/warehouse_manager user: WAREHOUSE_NAME (Role: warehouse_manager)
[Delivery] Processing stock update for warehouse: WAREHOUSE_NAME
[Delivery] Warehouse stock updated: +100kg (Grade: A), New total: 100kg
[Delivery] Grade stocks - A: 100kg, B: 0kg, C: 0kg
Stock automatically added to warehouse WAREHOUSE_NAME: 100kg (Grade: A)
```

---

**Status:** ✅ Fix Applied
**Test Time:** 5 minutes
**Expected Result:** Stock values update automatically after delivery
