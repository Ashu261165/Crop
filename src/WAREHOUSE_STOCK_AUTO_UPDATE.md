# Warehouse Stock Auto-Update System

## 🎯 Overview

The CropTrace360 warehouse system automatically updates stock levels in real-time when drivers deliver tobacco batches to warehouses. This document explains how the automatic stock update system works and how to verify it's functioning correctly.

---

## 📊 How Stock Updates Work

### Step-by-Step Flow

1. **Driver Marks Delivery as Complete**
   - Driver navigates to Live Tracking tab
   - Selects delivery destination (warehouse)
   - Clicks "Complete Delivery" button
   - Batch status changes to `delivered_to_warehouse`

2. **Server Automatically Updates Stock** (Backend)
   - Server detects delivery completion
   - Retrieves warehouse information
   - Calculates new stock levels:
     - **Total Stock**: `currentStock + batchWeight`
     - **Grade-Specific Stock**: Updates based on tobacco quality grade
       - Grade A: Premium quality tobacco
       - Grade B: Standard quality tobacco
       - Grade C: Economy quality tobacco

3. **Stock Movement Record Created**
   - System creates audit trail entry
   - Records: weight, grade, batch ID, timestamp
   - Associates movement with warehouse manager

4. **Warehouse Dashboard Auto-Refreshes**
   - Dashboard refreshes every 30 seconds automatically
   - Detects stock increase and shows notification
   - Updates all stock displays in real-time

---

## 🔄 Auto-Refresh Features

### Dashboard Auto-Refresh

The Warehouse Manager Dashboard includes several auto-refresh features:

#### 1. **Automatic 30-Second Refresh**
- Dashboard data refreshes automatically every 30 seconds
- Runs in background without user interaction
- Ensures stock levels are always current

#### 2. **Visual Auto-Refresh Indicator**
```
🔄 Auto-Refresh Enabled
Dashboard updates every 30 seconds • Last updated: 3:45:23 PM
[Refresh Now] button
```

#### 3. **Stock Increase Notifications**
When new stock is detected, a toast notification appears:
```
📦 New Stock Received! +150kg delivered to warehouse
```

#### 4. **Manual Refresh Button**
- Click "Refresh Now" button anytime
- Forces immediate data refresh
- Shows success confirmation

---

## 📈 Stock Information Displayed

### Overview Dashboard Shows:

1. **Current Stock Card**
   - Total stock in kg
   - Current capacity usage
   - Available space remaining

2. **Capacity Usage Card**
   - Utilization percentage
   - Visual progress bar
   - Color-coded warnings (90%+ = red)

3. **Quality Grade Breakdown**
   - Grade A Stock (Premium)
   - Grade B Stock (Standard)
   - Grade C Stock (Economy)
   - Percentage of each grade

4. **Pending Deliveries**
   - Number of deliveries in transit
   - Movement count for today
   - Total deliveries received

---

## 🧪 Testing the Auto-Update System

### Test Scenario: Complete Delivery Flow

#### Setup:
1. Login as **Driver**
2. Login as **Warehouse Manager** (in separate browser/tab)

#### Steps:

**As Driver:**
1. Go to Live Tracking tab
2. Click "Start Tracking"
3. Select a warehouse from destination dropdown
4. Click "Complete Delivery"
5. Confirm warehouse selection
6. Observe success message

**As Warehouse Manager:**
1. Open Overview Dashboard
2. Note current stock level
3. Wait for auto-refresh (max 30 seconds)
4. Look for notification: `📦 New Stock Received!`
5. Verify stock increased by delivered amount
6. Check Quality Grade breakdown updated
7. Go to Stock Movements tab
8. Verify new movement record created

#### Expected Results:

✅ Stock increases by batch weight
✅ Grade-specific stock updates correctly
✅ Toast notification appears
✅ Stock movement record created
✅ Capacity utilization updates
✅ Last updated time refreshes

---

## 🔍 Verifying Stock Updates

### Method 1: Visual Dashboard Check

1. **Before Delivery:**
   - Note: Current Stock, Grade A/B/C levels
   - Take screenshot if desired

2. **After Delivery:**
   - Wait for auto-refresh (or click Refresh Now)
   - Compare stock levels
   - Verify increase matches batch weight

### Method 2: Stock Movements Tab

1. Navigate to "Stock Movements" tab
2. Look for most recent entry
3. Verify details:
   - Type: "in"
   - Weight matches delivery
   - Quality grade correct
   - Batch ID matches
   - Timestamp is recent

### Method 3: Deliveries Tab

1. Navigate to "Incoming Deliveries" tab
2. Check "Delivered Stock" section
3. Verify delivery appears in delivered list
4. Status should show "delivered_to_warehouse"

---

## 📋 Stock Update Logic (Technical Details)

### Backend Processing (Server)

```javascript
// When batch status changes to delivered_to_warehouse:

1. Get warehouse record
2. Initialize grade stocks if needed
3. Calculate new total stock:
   newStock = currentStock + batchWeight

4. Update grade-specific stock:
   if (grade === 'A') gradeAStock += batchWeight
   if (grade === 'B') gradeBStock += batchWeight
   if (grade === 'C') gradeCStock += batchWeight

5. Save warehouse record
6. Create stock movement audit entry
7. Send notification to warehouse manager
```

### Frontend Auto-Refresh

```javascript
// Dashboard auto-refresh cycle:

1. Every 30 seconds, fetch warehouse data
2. Compare new stock with previous stock
3. If stock increased:
   - Show toast notification
   - Display stock increase amount
4. Update all stock displays
5. Update last refresh timestamp
```

---

## 🎨 UI Components Updated

### Cards That Auto-Update:

1. ✅ **Current Stock Card** - Total stock and capacity
2. ✅ **Capacity Usage Card** - Utilization percentage
3. ✅ **Quality Grade Breakdown** - A/B/C stock levels
4. ✅ **Pending Deliveries** - Delivery counts
5. ✅ **Stock Movements List** - Recent movements
6. ✅ **Deliveries List** - Incoming and delivered

---

## ⚙️ Configuration

### Auto-Refresh Settings

**Refresh Interval:** 30 seconds (configurable)
- Location: `WarehouseManagerDashboard.tsx`
- Line: `setInterval(..., 30000)`
- To change: Modify `30000` to desired milliseconds

**Notification Duration:** 5 seconds
- Location: Stock increase toast
- Configurable in `fetchWarehouseData()`

---

## 🐛 Troubleshooting

### Stock Not Updating?

**Check 1: Is Auto-Refresh Active?**
- Look for green pulse indicator
- Verify "Last updated" time changes

**Check 2: Was Delivery Completed?**
- Driver must click "Complete Delivery"
- Check batch status = `delivered_to_warehouse`

**Check 3: Correct Warehouse Selected?**
- Verify driver selected right warehouse
- Check warehouse name matches

**Check 4: Manual Refresh**
- Click "Refresh Now" button
- If stock updates, auto-refresh is working

**Check 5: Browser Console**
- Open Developer Tools (F12)
- Look for console errors
- Check for `[WarehouseManager] Auto-refreshing...` logs

### Common Issues:

**Issue: Stock updates but no notification**
- This is normal if stock didn't change
- Notification only shows when stock increases

**Issue: Delayed update**
- Auto-refresh runs every 30 seconds
- Wait up to 30 seconds for update
- Or click "Refresh Now" for immediate update

**Issue: Wrong grade stock updated**
- Check batch quality grade assignment
- Verify technician graded batch correctly
- Default is Grade B if unspecified

---

## 📊 Stock Movement Audit Trail

Every stock change is recorded with:

- **Movement ID**: Unique identifier
- **Type**: "in" or "out"
- **Weight**: Amount in kg
- **Quality Grade**: A, B, or C
- **Batch ID**: Source batch reference
- **Recorded By**: User who triggered change
- **Timestamp**: Exact date and time
- **Balance After**: Stock level after movement
- **Notes**: Description of movement

### Accessing Audit Trail:

1. Go to "Stock Movements" tab
2. View chronological list
3. Filter by date if needed
4. Export for reporting (future feature)

---

## 🔐 Security & Permissions

### Who Can View Stock Updates?

- ✅ **Warehouse Managers** - Full access to their warehouse
- ✅ **Admin** - Can view all warehouses
- ❌ **Drivers** - Cannot view stock levels
- ❌ **Technicians** - Cannot view stock levels
- ❌ **Farmers** - Cannot view stock levels

### Who Can Trigger Auto-Updates?

- ✅ **Drivers** - By completing deliveries
- ✅ **Warehouse Managers** - Manual stock in/out
- ❌ **Others** - No direct access

---

## 📈 Future Enhancements

Planned improvements for stock management:

- [ ] Real-time WebSocket updates (instant, no 30s delay)
- [ ] Push notifications for mobile devices
- [ ] Stock level alerts (low stock warnings)
- [ ] Predictive analytics for capacity planning
- [ ] Export stock movements to CSV/PDF
- [ ] Advanced filtering and search
- [ ] Stock aging reports
- [ ] Integration with ERP systems

---

## ✅ Verification Checklist

Use this checklist to verify the stock update system:

### Initial Setup:
- [ ] Warehouse registered and approved
- [ ] Warehouse manager logged in
- [ ] Dashboard showing current stock levels

### Delivery Process:
- [ ] Driver has active delivery to warehouse
- [ ] Live Tracking shows correct warehouse in dropdown
- [ ] Delivery completion successful

### Auto-Update Verification:
- [ ] Auto-refresh indicator shows green pulse
- [ ] Last updated time changes every 30 seconds
- [ ] Stock increase notification appears
- [ ] Total stock level increased correctly
- [ ] Grade-specific stock updated
- [ ] Capacity utilization recalculated

### Audit Trail:
- [ ] Stock movement record created
- [ ] Movement shows correct details
- [ ] Timestamp is accurate
- [ ] Balance after is correct

---

## 📞 Support

If you encounter issues with stock updates:

1. Check this troubleshooting guide
2. Verify all steps in testing section
3. Check browser console for errors
4. Contact system administrator
5. Refer to main documentation in `WAREHOUSE_CAPACITY_MANAGEMENT.md`

---

## 📚 Related Documentation

- `WAREHOUSE_CAPACITY_MANAGEMENT.md` - Complete warehouse system guide
- `WAREHOUSE_CAPACITY_VALIDATION.md` - Capacity validation rules
- `WAREHOUSE_STOCK_UPDATE_COMPLETE.md` - Stock update implementation details
- `QUALITY_GRADING_SYSTEM.md` - Grade assignment process
- `VEHICLE_TRACKING_GUIDE.md` - Driver tracking and delivery

---

**Last Updated:** November 15, 2024
**System Version:** CropTrace360 v2.5
**Component:** Warehouse Management System
