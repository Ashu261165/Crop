# Warehouse Stock Update - Quick Testing Guide

## Test the Complete Flow

### Prerequisites
1. ✅ Admin account created and logged in
2. ✅ At least one warehouse registered and approved
3. ✅ Farmer, Technician, and Driver accounts created and approved

## Step-by-Step Test

### 1. Setup Warehouse (Admin)
```
Login as Admin → Pending Registrations
├── Approve a warehouse registration
│   (This creates a warehouse record OR approve user with role "warehouse")
└── Verify warehouse appears in system
```

**Expected Result:**
- Warehouse status: "active"
- Initial stock: 0 kg
- Capacity: Set during registration

### 2. Create Procurement Request (Farmer)
```
Login as Farmer → Procurement System → "Request Procurement"
├── Location: "My Farm, Harare"
├── Tobacco Type: "Flue-Cured Virginia"
├── Estimated Weight: 5000 kg
├── Description: "High quality harvest"
└── Submit
```

**Expected Result:**
- Request created with status "pending"
- Request appears in technician's view

### 3. Create Batch with Warehouse Assignment (Technician)
```
Login as Technician → Procurement System → View Requests
├── Find the pending request
├── Click "Procure Batch"
├── Enter details:
│   ├── Weight: 5000 kg
│   ├── Price per kg: ₹150
│   ├── Grade Quality: "Grade A" ⭐
│   ├── Moisture Content: 12.5%
│   ├── Destination: "Central Warehouse"
│   └── **Select Warehouse**: Choose from dropdown ⭐
└── Submit
```

**Important:** Make sure to select a warehouse from the dropdown!

**Expected Result:**
- Batch created with status "ready_for_shipment"
- Batch has `warehouseId` and `warehouseName` fields populated
- Driver receives notification
- Console shows: Batch created with warehouse assignment

### 4. Accept Delivery (Driver)
```
Login as Driver → Available Deliveries
├── Find the batch
├── Click "Accept Delivery"
├── Enter:
│   ├── Vehicle Number: "TRK-123"
│   └── Scheduled Pickup: [Select date/time]
└── Confirm
```

**Expected Result:**
- Assignment created
- Status changes to "assigned"
- Batch appears in driver's "My Deliveries"

### 5. Start Delivery (Driver)
```
My Deliveries → Find assigned batch → "Start Delivery"
```

**Expected Result:**
- Status changes to "picked_up"
- Batch can now be delivered

### 6. Confirm Delivery (Driver) ⭐ KEY STEP
```
My Deliveries → Find picked up batch → "Confirm Delivery"
├── Receiver Name: "Warehouse Supervisor"
├── Delivery Notes: "Delivered in good condition"
└── Submit
```

**Expected Result:**
✅ **Warehouse Stock Updated!**
```
Warehouse Stock BEFORE:
- Total: 0 kg
- Grade A: 0 kg
- Grade B: 0 kg
- Grade C: 0 kg

Warehouse Stock AFTER:
- Total: 5000 kg ⭐
- Grade A: 5000 kg ⭐
- Grade B: 0 kg
- Grade C: 0 kg

Console Output:
[Delivery] Warehouse stock updated: +5000kg (Grade: Grade A), New total: 5000kg
[Delivery] Grade stocks - A: 5000kg, B: 0kg, C: 0kg
Stock automatically added to warehouse Central Warehouse: 5000kg (Grade: Grade A)
```

### 7. Verify Stock Update (Warehouse Manager/Admin)

#### Option A: Warehouse Manager Dashboard
```
Login as Warehouse Manager → Dashboard
└── View Warehouse Stock:
    ├── Total Stock: 5000 kg
    ├── Grade A: 5000 kg
    └── Recent Deliveries: Shows batch
```

#### Option B: Admin Analytics
```
Login as Admin → Analytics Dashboard
└── Warehouse Stock Summary:
    ├── Central Warehouse: 5000 / 100000 kg
    └── Grade Breakdown: A: 5000kg
```

#### Option C: Direct Verification (Using Diagnostics)
```
Login Page → Click ⚙️ Settings → "Show Database"
├── Filter by: "warehouse:"
└── Find warehouse record:
    {
      "currentStockKg": 5000,
      "gradeAStockKg": 5000,
      "gradeBStockKg": 0,
      "gradeCStockKg": 0
    }
```

## Test Multiple Grade Deliveries

### Batch 1: Grade A
```
Technician creates batch:
- Weight: 3000 kg
- Grade: "Grade A"
- Warehouse: Central Warehouse

Driver delivers →
Expected Stock:
- Total: 3000 kg
- Grade A: 3000 kg
```

### Batch 2: Grade B
```
Technician creates batch:
- Weight: 4000 kg
- Grade: "Grade B"
- Warehouse: Central Warehouse

Driver delivers →
Expected Stock:
- Total: 7000 kg
- Grade A: 3000 kg
- Grade B: 4000 kg
```

### Batch 3: Grade C
```
Technician creates batch:
- Weight: 2000 kg
- Grade: "Grade C"
- Warehouse: Central Warehouse

Driver delivers →
Expected Stock:
- Total: 9000 kg
- Grade A: 3000 kg
- Grade B: 4000 kg
- Grade C: 2000 kg
```

## Verification Checklist

After each delivery, check:

- [ ] Batch status changed to "delivered"
- [ ] Batch has `deliveredAt` timestamp
- [ ] Warehouse `currentStockKg` increased by batch weight
- [ ] Correct grade stock increased (gradeAStockKg/gradeBStockKg/gradeCStockKg)
- [ ] Stock movement record created
- [ ] Warehouse manager received notification
- [ ] Farmer received delivery confirmation
- [ ] Technician received delivery confirmation
- [ ] Console shows stock update log

## Test Warehouse User Account

If warehouse is registered as a user (not a dedicated warehouse record):

### 1. Register Warehouse as User
```
Registration → Select Role: "Warehouse" (if available in dropdown)
OR
Admin approves user and assigns role: "warehouse"
```

### 2. Create Batch with Warehouse User
```
Technician creates batch:
- Select warehouse that is a user account
- Complete batch creation
```

### 3. Verify Stock Update
```
After delivery, check:
- User record (not warehouse record) is updated
- User has currentStockKg field
- User has gradeAStockKg, gradeBStockKg, gradeCStockKg
```

## Troubleshooting

### Issue: Warehouse dropdown is empty
**Solution:** 
1. Check warehouses exist (Settings → Show All Users → Filter role: "warehouse")
2. Check warehouse status is "active"
3. Check warehouse records exist (Settings → Show Database → "warehouse:")

### Issue: Stock not updating after delivery
**Solution:**
1. Check console for errors
2. Verify batch has `warehouseId` field (use Diagnostics)
3. Check warehouse exists and is active
4. Look for error log: "Error updating warehouse stock:"

### Issue: Wrong grade stock updated
**Solution:**
1. Verify batch `gradeQuality` field
2. Check spelling: "Grade A", "Grade B", "Grade C"
3. Default is Grade B if unspecified

### Issue: Notification not received
**Solution:**
1. Check user role is "warehouse_manager" or "warehouse"
2. Verify notification system is working (test with other notifications)
3. Check NotificationCenter component

## Quick Console Verification

Open browser console (F12) and look for:

**During batch creation:**
```
Batch created successfully with warehouse assignment
```

**During delivery confirmation:**
```
[Delivery] Warehouse stock updated: +5000kg (Grade: Grade A), New total: 5000kg
[Delivery] Grade stocks - A: 5000kg, B: 0kg, C: 0kg
Stock automatically added to warehouse Central Warehouse: 5000kg (Grade: Grade A)
```

## Expected API Responses

### POST /procure-batch (Success)
```json
{
  "success": true,
  "batch": {
    "batchId": "BATCH-1699123456789-A1B2C3",
    "warehouseId": "warehouse_id",
    "warehouseName": "Central Warehouse",
    "gradeQuality": "Grade A",
    "weight": 5000
  }
}
```

### POST /batches/:id/confirm-delivery (Success)
```json
{
  "success": true,
  "message": "Delivery confirmed successfully",
  "batch": {
    "status": "delivered",
    "deliveredAt": "2025-11-15T10:00:00Z"
  }
}
```

## Performance Check

The stock update should be:
- ⚡ Fast (< 500ms)
- ✅ Atomic (all fields updated together)
- 🔒 Safe (validation before update)
- 📝 Logged (console output visible)
- 🔔 Notified (warehouse manager alerted)

## Success Criteria

✅ All tests pass
✅ Stock updates correctly for all grades
✅ Works with both warehouse records and warehouse users
✅ Notifications sent successfully
✅ Stock movement records created
✅ No console errors
✅ UI reflects changes immediately

---

**Ready to test?** Start with Step 1 above!

**Having issues?** Check the troubleshooting section or review WAREHOUSE_STOCK_UPDATE_COMPLETE.md
