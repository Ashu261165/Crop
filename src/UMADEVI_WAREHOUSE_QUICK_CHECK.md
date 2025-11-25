# Umadevi Warehouse - Quick Status Check

## Warehouse Details
- **Warehouse Name**: Umadevi
- **Email**: umawarehouse@gmail.com
- **Batch Accessed**: BATCH-1763472848468-5OSN7X
- **Delivery Weight**: 1,000 kg

---

## ✅ Expected Values After Update

### Overview Tab:
```
Total Capacity:        6,000 kg
Current Stock (IN):    1,000 kg  
Available Space:       5,000 kg (83.3% available) ← THIS SHOULD UPDATE
Capacity Status:       🟢 Green (Healthy)
Pending Deliveries:    [As per system]
```

**Formula Applied:**
```
Available Space = Total Capacity - Current Stock
Available Space = 6,000 kg - 1,000 kg = 5,000 kg
```

---

## 📦 Detailed Tracking Tab

### What You Should See:

**Batch Information:**
- Batch ID: BATCH-1763472848468-5OSN7X
- Weight Received: 1,000 kg
- Quality Grade: [A/B/C - as assigned]
- Farmer Name: [Linked from batch]
- Driver Name: [Linked from batch]
- Timestamp: [Delivery timestamp]
- Balance After: 1,000 kg

**Summary Cards (Bottom of Tab):**
```
┌─────────────────────┬─────────────────────────┬──────────────────┐
│  Total Receipts     │  Total Weight Received  │  Unique Farmers  │
│        1            │        1,000 kg         │        1         │
└─────────────────────┴─────────────────────────┴──────────────────┘
```

---

## 📊 Analytics Tab

### Stock Flow Summary:

#### Stock Inflow (Green Card):
```
Total: 1,000 kg
Receipts: 1 receipt
Average: 1,000 kg per receipt
```

#### Stock Outflow (Red Card):
```
Total: 0 kg (if no dispatches)
Dispatches: 0 dispatches
Average: N/A
```

#### Net Flow (Blue Card):
```
Net Flow: +1,000 kg
Current Stock: 1,000 kg
Status: Net accumulation
```

### Stock Movement Summary:
- **Inflow Transactions**: 1
- **Outflow Transactions**: 0
- **Total Transactions**: 1
- **Latest Inflow**: [Timestamp of delivery]

---

## 🔍 How to Verify

### Step 1: Login
1. Go to your CropTrace360 application
2. Login with: umawarehouse@gmail.com
3. Password: [Your warehouse password]

### Step 2: Check Overview Tab
✅ Verify Available Space = 5,000 kg
✅ Verify Current Stock = 1,000 kg
✅ Verify card is green (healthy status)

### Step 3: Check Detailed Tracking Tab
✅ Look for batch BATCH-1763472848468-5OSN7X
✅ Verify Total Receipts shows "1"
✅ Verify Total Weight shows "1,000 kg"
✅ Verify all farmer/driver details are visible

### Step 4: Check Stock Movements Tab
✅ Look for an IN movement
✅ Verify weight is 1,000 kg
✅ Verify balance after is 1,000 kg
✅ Verify farmer and driver names are linked

### Step 5: Check Analytics Tab
✅ Verify Stock Inflow = 1,000 kg
✅ Verify 1 receipt transaction
✅ Verify Net Flow = +1,000 kg

---

## 🎨 Visual Guide

### Available Space Display:

```
╔══════════════════════════════════════════╗
║  Available Space              ⚠️         ║
║                                          ║
║  5,000 kg                                ║
║                                          ║
║  Remaining capacity                      ║
╚══════════════════════════════════════════╝
```

Color coding:
- 🟢 **Green background**: 0-70% used (Your case: 16.7% used)
- 🟡 **Yellow background**: 70-90% used
- 🔴 **Red background**: 90-100% used

---

## 📱 Real-Time Updates

### Auto-Refresh:
- Dashboard updates every **30 seconds** automatically
- No manual refresh needed
- Silent background updates

### Manual Refresh:
If you want immediate update:
1. Click the refresh icon (🔄) in the header
2. Or reload the page (F5)

---

## 🐛 Troubleshooting

### If Available Space is NOT 5,000 kg:

**Check 1:** Verify total capacity
```
Expected: 6,000 kg
```

**Check 2:** Verify current stock
```
Expected: 1,000 kg after delivery
```

**Check 3:** Browser Console
1. Press F12
2. Go to Console tab
3. Look for any red errors
4. Check Network tab for API responses

**Check 4:** Server Logs
Look for these log messages:
```
[Warehouse Data] Capacity: 6000kg, Current Stock: 1000kg, Available: 5000kg
[Delivery] Warehouse stock updated: +1000kg
[Delivery] Stock movement created: [movement-id] for warehouse [warehouse-id]
```

---

## 🔧 Backend Verification

### To Check Database Records:

**Warehouse User Record:**
```
Key: user:[warehouse-user-id]

Fields to check:
- capacity: 6000
- currentStock: 1000
- currentStockKg: 1000
- gradeAStock / gradeAStockKg: [based on grade]
- gradeBStock / gradeBStockKg: [based on grade]
- gradeCStock / gradeCStockKg: [based on grade]
```

**Stock Movement Record:**
```
Key: stock_movement:[warehouse-id]:[movement-id]

Fields to check:
- type: 'in'
- weightKg: 1000
- batchId: 'BATCH-1763472848468-5OSN7X'
- warehouseId: [your warehouse id]
- balanceAfter: 1000
- timestamp: [delivery time]
```

**Batch Record:**
```
Key: batch:[batch-id]

Fields to check:
- status: 'delivered'
- warehouseId: [your warehouse id]
- weight: 1000
- deliveredAt: [timestamp]
```

---

## 📞 Quick Test Scenarios

### Test 1: Check Current State
1. Login to warehouse
2. Go to Overview
3. Screenshot the Available Space card
4. Expected: 5,000 kg in green

### Test 2: Trigger Refresh
1. Click the refresh button
2. Watch the loading spinner
3. Verify values update

### Test 3: Check All Tabs
1. Overview ✓
2. Detailed Tracking ✓
3. Deliveries ✓
4. Stock Movements ✓
5. Analytics ✓
6. Messages ✓

### Test 4: Simulate New Delivery
1. Have a driver deliver another batch
2. Watch Available Space decrease
3. Watch Analytics Inflow increase
4. Verify new entry in Detailed Tracking

---

## 📊 Expected Analytics After Updates

### Before Any Deliveries:
```
Stock Inflow:  0 kg
Stock Outflow: 0 kg
Net Flow:      0 kg
Current Stock: 0 kg
```

### After BATCH-1763472848468-5OSN7X:
```
Stock Inflow:  1,000 kg  ← Updated
Stock Outflow: 0 kg
Net Flow:      +1,000 kg ← Updated
Current Stock: 1,000 kg  ← Updated
Available:     5,000 kg  ← Updated
```

### After Second 500kg Delivery (Example):
```
Stock Inflow:  1,500 kg  ← Would update
Stock Outflow: 0 kg
Net Flow:      +1,500 kg ← Would update
Current Stock: 1,500 kg  ← Would update
Available:     4,500 kg  ← Would update
```

---

## ✅ Validation Checklist

Use this checklist to verify everything works:

- [ ] Login successful
- [ ] Dashboard loads without errors
- [ ] Total Capacity shows 6,000 kg
- [ ] Current Stock shows 1,000 kg
- [ ] Available Space shows 5,000 kg
- [ ] Available Space card is GREEN
- [ ] Capacity bar shows 16-17%
- [ ] Detailed Tracking shows batch BATCH-1763472848468-5OSN7X
- [ ] Total Receipts shows 1
- [ ] Total Weight shows 1,000 kg
- [ ] Farmer name is visible and correct
- [ ] Driver name is visible and correct
- [ ] Stock Movements tab shows IN movement
- [ ] Analytics Inflow shows 1,000 kg
- [ ] Analytics shows 1 receipt transaction
- [ ] Net Flow shows +1,000 kg
- [ ] Auto-refresh works (wait 30 seconds)

---

## 🎯 Success Criteria

**The update is successful if:**

1. ✅ Available Space = Total Capacity - Current Stock
2. ✅ Available Space updates automatically on delivery
3. ✅ Detailed Tracking shows all delivery details
4. ✅ Total Weight and Total Receipts are visible
5. ✅ Stock Movements History is visible and complete
6. ✅ Analytics Inflow/Outflow update on delivery
7. ✅ All calculations are accurate
8. ✅ Dashboard refreshes every 30 seconds

---

## 🚨 Common Issues & Solutions

### Issue: Available Space not updating
**Solution**: Check if currentStock field is being updated in user record

### Issue: Stock movements not showing
**Solution**: Verify stock_movement record was created with correct warehouseId

### Issue: Analytics show 0
**Solution**: Check that stock movements have type 'in' and correct weightKg

### Issue: Farmer/Driver names missing
**Solution**: Backend enrichment should link batch data - check batch record

### Issue: Total Weight incorrect
**Solution**: Verify all stock movements have correct weightKg values

---

## 📈 Monitoring

### What to Monitor:
1. **Available Space** - Should decrease as deliveries come in
2. **Stock Inflow** - Should increase with each delivery
3. **Total Receipts** - Should increment by 1 per delivery
4. **Balance After** - Should match current stock
5. **Analytics Net Flow** - Should match current stock if no outflows

### Health Indicators:
- 🟢 **Healthy**: Available Space > 30% of capacity
- 🟡 **Watch**: Available Space 10-30% of capacity
- 🔴 **Critical**: Available Space < 10% of capacity

---

## 📝 Notes

- All calculations happen in real-time on the server
- Frontend displays server-calculated values
- Auto-refresh ensures data is always current
- Field names are now consistent across entire system
- Both `capacity` and `maxCapacityKg` fields are handled
- Both `currentStock` and `currentStockKg` fields are handled

---

## 🎉 System Ready!

Your warehouse tracking system is now fully operational with:
- ✅ Accurate available space calculation
- ✅ Complete delivery details
- ✅ Full stock movement history  
- ✅ Comprehensive analytics
- ✅ Real-time updates

**Everything should work perfectly!** 🚀

---

*Last Updated: November 18, 2025*
*Warehouse: Umadevi (umawarehouse@gmail.com)*
*Batch: BATCH-1763472848468-5OSN7X*
