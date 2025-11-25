# Quick Testing Guide - Warehouse Stock Updates

## 🎯 Quick Test (5 Minutes)

### Step 1: Create a Batch (as Technician)
1. Login as technician
2. Go to **Procurement** tab
3. Click **Create Batch**
4. Fill in:
   - Weight: `100` kg
   - Grade Quality: `A`
   - **Warehouse: Select "Aswini's Warehouse"** ← IMPORTANT!
5. Submit

### Step 2: Deliver the Batch (as Driver)
1. Login as driver
2. Find the batch you just created
3. Click **Accept** → **Pickup** → **Deliver**

### Step 3: Check Warehouse Dashboard (as Warehouse User)
1. Login as Aswini (warehouse account)
2. Go to **Profile** tab
3. Check **Statistics** section:
   - ✅ Current Stock should show +100 kg
   - ✅ Total Stock In should show +100 kg
   - ✅ Grade A Stock should show +100 kg
   - ✅ Total Deliveries Received should show +1

## 📊 What You Should See

### Before Delivery:
```
Current Stock: 0 kg
Total Stock In: 0 kg
Grade A Stock: 0 kg
Total Deliveries: 0
```

### After Delivery:
```
Current Stock: 100 kg
Total Stock In: 100 kg
Grade A Stock: 100 kg
Total Deliveries: 1
```

## 🔍 Server Logs to Check

Open browser console (F12) and look for:

```
[Procure Batch] Created batch BATCH-XXX with warehouseId: user_xxx, warehouseName: Aswini's Warehouse
[Delivery] Batch BATCH-XXX has warehouseId: user_xxx
[Delivery] Warehouse user lookup result: Found
[Delivery] Warehouse stock updated: +100kg (Grade: A), New total: 100kg
[My Warehouse] Aswini's Warehouse: Stock=100kg, A=100kg, B=0kg, C=0kg
```

## 🚨 Troubleshooting

### Stock not updating?

**Check #1:** Did you select a warehouse when creating the batch?
- If not, recreate the batch and make sure to select warehouse

**Check #2:** Is the warehouse user active?
- Login as admin and check warehouse status

**Check #3:** Check browser console for errors
- Press F12 and look for red error messages

**Check #4:** Wait 30 seconds
- The profile auto-refreshes every 30 seconds

### Still not working?

Check the console logs:
1. Look for `[Delivery] Warehouse user lookup result: Found`
   - If it says "Not found", the warehouseId is wrong
   
2. Look for `[Delivery] Warehouse stock updated`
   - If missing, stock update didn't happen
   
3. Look for `[My Warehouse]` logs
   - Shows what the endpoint is returning

## ✅ Success Criteria

You'll know it's working when:
1. ✅ Batch creation shows warehouse name
2. ✅ Delivery logs show "Warehouse stock updated"
3. ✅ Warehouse dashboard shows increased stock
4. ✅ Grade-specific stock increases correctly
5. ✅ Auto-refresh updates stats every 30 seconds

## 🎨 New UI Features

### Grade-Specific Stock Cards
You'll now see three colored cards:
- 🟢 **Grade A** (Green) - Premium quality
- 🔵 **Grade B** (Blue) - Standard quality
- 🟠 **Grade C** (Orange) - Lower quality

### Enhanced Statistics
- **Total Stock In** - Total weight received
- **Total Stock Out** - Total weight dispatched
- **Total Deliveries Received** - Count of batches
- **Total Batches Dispatched** - Count of dispatches

## 📝 Quick Test Script

Copy this and follow along:

```
1. LOGIN AS TECHNICIAN
   → Go to Procurement
   → Create batch: 100kg, Grade A, Warehouse: Aswini
   → Note the batch ID

2. LOGIN AS DRIVER
   → Accept batch
   → Pickup batch
   → Deliver batch

3. LOGIN AS WAREHOUSE (Aswini)
   → Go to Profile tab
   → Check Statistics section
   → Verify: Current Stock = 100kg
   → Verify: Grade A Stock = 100kg
   → Verify: Total Stock In = 100kg
   → Verify: Total Deliveries = 1

4. REPEAT TEST
   → Create another batch: 50kg, Grade B
   → Deliver it
   → Check warehouse profile again
   → Verify: Current Stock = 150kg
   → Verify: Grade A Stock = 100kg
   → Verify: Grade B Stock = 50kg
   → Verify: Total Stock In = 150kg
   → Verify: Total Deliveries = 2
```

## 🔄 Auto-Refresh Test

1. Open warehouse profile in one browser tab
2. In another tab/browser, login as driver and deliver a batch
3. Switch back to warehouse profile tab
4. Within 30 seconds, you should see stats update automatically
5. Console will show: `[WarehouseProfile] Auto-refreshing warehouse data...`

## 💡 Tips

- **Always select a warehouse** when creating batches
- **Wait 30 seconds** for auto-refresh if stats don't update immediately
- **Check console logs** (F12) for detailed debugging info
- **Refresh the page** if auto-refresh seems stuck
- **Use different grade qualities** (A, B, C) to test grade-specific tracking

## 📞 Support

If you're still having issues:
1. Check `/WAREHOUSE_STOCK_UPDATE_FIX_COMPLETE.md` for detailed explanation
2. Review console logs for errors
3. Verify all role accounts (technician, driver, warehouse) are active
4. Make sure you're using the correct warehouse user (not warehouse_manager)
