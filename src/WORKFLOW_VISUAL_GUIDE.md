# 📊 Driver Notification Workflow - Visual Guide

## Complete Step-by-Step Flow with Screenshots

---

## 🔄 **COMPLETE WORKFLOW**

```
┌─────────────────────────────────────────────────────────────────────┐
│                    STOCK REQUEST LIFECYCLE                          │
└─────────────────────────────────────────────────────────────────────┘

Step 1: PROCESSING UNIT CREATES REQUEST
┌──────────────────────────────────────┐
│ Processing Unit Dashboard            │
│ > Stock Requests Tab                 │
│ > Click "Create New Request"         │
│ > Fill form (quantity, type, grade)  │
│ > Submit                             │
└──────────────────────────────────────┘
            ↓
    [Status: pending_warehouse_manager]


Step 2: WAREHOUSE MANAGER REVIEWS & ASSIGNS
┌──────────────────────────────────────┐
│ Warehouse Manager Dashboard          │
│ > Stock Requests Tab                 │
│ > Review request details             │
│ > Select warehouse from dropdown     │
│ > Click "Assign to Warehouse"        │
└──────────────────────────────────────┘
            ↓
    [Status: pending_warehouse_acceptance]


Step 3: WAREHOUSE ACCEPTS 🚨 **[NOTIFICATION TRIGGER]**
┌──────────────────────────────────────┐
│ Warehouse Dashboard                  │
│ > Stock Requests Tab                 │
│ > See "Action Required" badge        │
│ > Review request from WM             │
│ > Click "Accept Request" button      │
│ > Confirm in dialog box              │
│   ┌────────────────────────────────┐ │
│   │ ✓ Accept Stock Request        │ │
│   │                               │ │
│   │ 🚚 All Drivers Will Be        │ │
│   │    Notified                   │ │
│   │                               │ │
│   │ Upon acceptance, all available│ │
│   │ drivers will receive instant  │ │
│   │ notifications about this      │ │
│   │ shipment and can accept the   │ │
│   │ delivery.                     │ │
│   │                               │ │
│   │ [Cancel]  [✓ Confirm Accept]  │ │
│   └────────────────────────────────┘ │
└──────────────────────────────────────┘
            ↓
    [Status: pending_driver_assignment]
            ↓
    🔔 NOTIFICATION SENT TO ALL DRIVERS! 🔔
            ↓
┌─────────────────────────────────────────────────────┐
│ Backend automatically:                              │
│ ✅ Fetches all users with role='driver'             │
│ ✅ Creates notification for EACH driver             │
│ ✅ Notification includes:                           │
│    • Shipment details (100 kg Burley Grade A)      │
│    • Pickup location (warehouse name)              │
│    • Delivery destination (processing unit)        │
│    • Request ID for tracking                       │
│ ✅ Stores in database with timestamp                │
└─────────────────────────────────────────────────────┘


Step 4: DRIVERS SEE NOTIFICATIONS (ALL DRIVERS)
┌──────────────────────────────────────┐
│ Driver Dashboard - Header            │
│ > Bell icon 🔔 with RED badge (1)   │
│ > Unread count visible               │
└──────────────────────────────────────┘
            AND
┌──────────────────────────────────────┐
│ Driver Dashboard - Notifications Tab │
│ ┌──────────────────────────────────┐ │
│ │ 🔔 Shipment Notifications        │ │
│ │                          [1 New] │ │
│ │ New shipments ready for pickup   │ │
│ └──────────────────────────────────┘ │
│                                      │
│ ┌──────────────────────────────────┐ │
│ │ 📦 New Shipment Available   [NEW]│ │
│ │ 100 kg of Burley (Grade A) ready │ │
│ │ for pickup from Main Warehouse   │ │
│ │ to Processing Unit Alpha         │ │
│ │                                  │ │
│ │ From: Main Warehouse             │ │
│ │ To: Processing Unit Alpha        │ │
│ │ Quantity: 100 kg                 │ │
│ │ Type & Grade: Burley • A         │ │
│ │                                  │ │
│ │ [✓ Accept Shipment] [View]       │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘


Step 5: DRIVER ACCEPTS SHIPMENT (First Come, First Served)
┌──────────────────────────────────────┐
│ Driver clicks "Accept Shipment"      │
│ Dialog appears with:                 │
│ ┌────────────────────────────────┐   │
│ │ 🚚 Accept Shipment            │   │
│ │                               │   │
│ │ From: Main Warehouse          │   │
│ │ To: Processing Unit Alpha     │   │
│ │ Quantity: 100 kg              │   │
│ │ Type: Burley (Grade A)        │   │
│ │                               │   │
│ │ Vehicle Number: [ABC-1234]    │   │
│ │ Est. Delivery: [Nov 23, 2025] │   │
│ │                               │   │
│ │ [Cancel] [✓ Confirm & Accept] │   │
│ └────────────────────────────────┘   │
└──────────────────────────────────────┘
            ↓
    [Status: in_transit]
            ↓
    Driver assigned to shipment


Step 6: DELIVERY IN PROGRESS
┌──────────────────────────────────────┐
│ Driver Dashboard                     │
│ > Deliveries Tab                     │
│ > Active deliveries shown            │
│ > GPS tracking enabled               │
│ > Can update status                  │
└──────────────────────────────────────┘


Step 7: DELIVERY COMPLETED
┌──────────────────────────────────────┐
│ Driver marks as delivered            │
│ Processing Unit confirms receipt     │
└──────────────────────────────────────┘
            ↓
    [Status: completed] ✅
```

---

## 🎨 **UI INDICATORS AT EACH STAGE**

### Warehouse View:
| Status | Badge Color | Badge Text | Actions Available |
|--------|------------|------------|-------------------|
| Pending WM | 🟡 Yellow | "Pending WM" | - (waiting) |
| Action Required | 🔵 Blue | "Action Required" | Accept / Reject |
| **Pending Driver** | 🟣 **Purple** | **"Pending Driver"** | - (waiting for driver) |
| In Transit | 🟦 Cyan | "In Transit" | Track |
| Completed | 🟢 Green | "Completed" | View |
| Rejected | 🔴 Red | "Rejected" | View reason |

### Driver View:
| Notification State | Visual Indicator |
|-------------------|------------------|
| New/Unread | • Blue highlight on card<br>• "NEW" blue badge<br>• Red count badge on bell icon<br>• Bold text |
| Read | • White background<br>• Gray icon<br>• Normal text weight |
| Accepted by another driver | • Notification remains visible<br>• Shipment shows "unavailable" |

---

## 🔍 **HOW TO VERIFY IT'S WORKING**

### Test Scenario:
1. **Setup**: Create 2+ driver accounts and log in separately
2. **Trigger**: Have warehouse accept a stock request
3. **Verify**: 
   - ✅ Check each driver's bell icon shows unread count
   - ✅ Check each driver's Notifications tab shows the new shipment
   - ✅ First driver accepts → others see it become unavailable
   - ✅ Check warehouse sees status change to "In Transit"

### Backend Logs to Check:
```bash
# In Supabase Functions logs:
"Stock request {requestId} accepted by warehouse {email}"
"Created shipment notifications for {N} drivers"
```

### Database State:
```typescript
// After warehouse accepts:
stock_request:{requestId}
  status: "pending_driver_assignment"
  warehouseAcceptedAt: "2025-11-22T..."

// For each driver:
notification:{notificationId}
  type: "shipment_available"
  userId: "{driverId}"
  isRead: false
  metadata: { requestId, warehouseName, quantity, ... }
```

---

## ⚡ **REAL-TIME FEATURES**

| Feature | Refresh Rate | Technology |
|---------|--------------|------------|
| Driver Notifications | 30 seconds | Auto-polling |
| Unread Count Badge | On page load | API call |
| Status Updates | On action | Immediate |
| New Notification Alert | 30 seconds | Auto-polling |

---

## 🛠️ **TROUBLESHOOTING**

### "Drivers not receiving notifications"
✅ **Check**:
1. Backend server deployed? (`supabase functions deploy make-server-86ad68cb`)
2. Driver accounts exist in database?
3. Driver role is exactly "driver" (case-sensitive)?
4. Check backend logs for "Created shipment notifications for X drivers"

### "Notification shows but can't accept"
✅ **Check**:
1. Stock request status is "pending_driver_assignment"?
2. Another driver didn't already accept?
3. Vehicle number and date fields filled?

### "No unread count showing"
✅ **Check**:
1. Notifications tab loaded successfully?
2. Check network tab for API errors
3. Try manually refreshing the page

---

## 📱 **MOBILE RESPONSIVE**

The notification system works on:
- ✅ Desktop (full table view)
- ✅ Tablet (responsive grid)
- ✅ Mobile (stacked cards)

---

## 🎯 **SUCCESS METRICS**

After warehouse accepts request:
- ✅ **Instant**: Notifications created server-side
- ✅ **Within 30s**: All drivers see notification
- ✅ **Real-time**: Unread count updates
- ✅ **Interactive**: Drivers can accept immediately

---

✨ **Your system is production-ready!** The notification flow is fully automated and requires no manual intervention.
