# 🧪 Procurement System Testing Checklist

## Quick Test Flow (5 Minutes)

### ✅ Step 1: Farmer Submits Request
1. Log in as a **Farmer**
2. Go to **Procurement** tab
3. Click **"Submit Procurement Request"**
4. Fill in:
   - Tobacco Type (e.g., "Virginia Tobacco")
   - Estimated Weight (e.g., "500 kg")
   - Location (e.g., "Field A, Village Road")
   - Notes (optional)
5. Click **Submit**
6. ✅ **Verify**: Toast shows "Request submitted successfully"
7. ✅ **Verify**: Request appears in "My Procurement Requests" section

---

### ✅ Step 2: Technician Approves & Procures
1. Log in as a **Technician**  
2. Check **notification bell** (should show red badge)
3. Click bell → see farmer's request notification
4. Go to **Procurement** tab
5. See request in "Pending Requests" section
6. Click **"Approve"**
7. Click **"Procure Tobacco"** button
8. Fill in procurement details:
   - Weight (kg): 485
   - Price per kg: $5.50
   - Quality Grade: Premium
   - Moisture Content: 12%
   - Destination: "Main Warehouse"
   - Notes: "High quality batch"
9. Click **Create Batch**
10. ✅ **Verify**: Toast shows "Batch created and drivers notified"
11. ✅ **Verify**: Batch appears in "Procurement Batches" section

---

### ✅ Step 3: Driver Accepts Delivery
1. Log in as a **Driver**
2. Check **notification bell** (should show red badge)
3. Click bell → see "New batch available for pickup" notification
4. Go to **Procurement Deliveries** tab
5. See batch in "Available Batches" section
6. Click **"Accept Delivery"** button
7. Fill in:
   - Vehicle Number (e.g., "TRK-1234")
   - Scheduled Pickup Time (select a time)
8. Click **Schedule Pickup**
9. ✅ **Verify**: Toast shows "Delivery accepted successfully"
10. ✅ **Verify**: Batch moves to "My Active Deliveries"

---

### ✅ Step 4: Driver Marks Pickup
1. Still logged in as **Driver**
2. In "My Active Deliveries", find the batch
3. Click **"Mark as Picked Up"** button
4. Confirm the action
5. ✅ **Verify**: Status changes to "picked_up"
6. ✅ **Verify**: "Track It" button appears

---

### ✅ Step 5: Test GPS Tracking
1. Click **"Track It"** button on the batch
2. Allow browser location permissions if prompted
3. ✅ **Verify**: Map loads with:
   - Your current location (blue marker)
   - Pickup location (green pin)
   - Destination (red pin)
4. Click **"Start Tracking"**
5. ✅ **Verify**: Status shows "Tracking Active"
6. Move your device/laptop to a different location
7. ✅ **Verify**: Blue marker moves on map (refreshes every 5 seconds)

---

### ✅ Step 6: Other Roles View Tracking
1. **While driver tracking is active**, log in as:
   - **Farmer** → Procurement tab → Click batch → Should see live tracking
   - **Technician** → Procurement tab → Click batch → Should see live tracking
   - **Admin** → Procurement tab → Click batch → Should see live tracking
2. ✅ **Verify**: All users can see the same real-time tracking

---

### ✅ Step 7: Complete Delivery
1. Back to **Driver** dashboard
2. In tracking view, click **"Complete Delivery"**
3. Add delivery notes (optional)
4. Click **Confirm**
5. ✅ **Verify**: Status changes to "delivered"
6. ✅ **Verify**: All stakeholders receive completion notification

---

### ✅ Step 8: Check Notifications Throughout
- **Farmer** should receive notifications for:
  - ✅ Request approved
  - ✅ Batch created
  - ✅ Driver assigned
  - ✅ Pickup completed
  - ✅ Delivery completed

- **Technician** should receive notifications for:
  - ✅ New farmer request

- **Driver** should receive notifications for:
  - ✅ New batch available
  - ✅ Assignment confirmation

- **Admin** should receive ALL notifications

---

## 🧪 Advanced Testing

### Test Auto-Reassignment
1. Driver accepts batch and schedules pickup for "now"
2. Wait 30+ minutes without marking as picked up
3. System should auto-cancel and notify other drivers
4. ✅ **Verify**: Assignment cancelled
5. ✅ **Verify**: Batch returns to "awaiting_driver" status
6. ✅ **Verify**: All drivers notified again

### Test Multiple Drivers
1. Have 2-3 drivers logged in
2. Technician creates a batch
3. ✅ **Verify**: ALL drivers receive notification
4. First driver accepts
5. ✅ **Verify**: Batch disappears from other drivers' available list

### Test Search and Filters
1. Create multiple requests/batches
2. Use search bar to find specific batch IDs
3. Test status filters (All, Created, Assigned, Delivered)
4. ✅ **Verify**: Filtering works correctly

### Test Real-time Updates
1. Open farmer dashboard in one browser
2. Open technician dashboard in another browser
3. Technician creates batch
4. ✅ **Verify**: Farmer sees update within 30 seconds

---

## 🐛 Common Issues & Fixes

### Notifications Not Showing
- **Fix**: Refresh page, notifications load on mount
- **Fix**: Check notification bell, might be at bottom of list
- **Fix**: Verify user role has permission for that notification type

### GPS Not Working
- **Fix**: Allow browser location permissions
- **Fix**: Must be on HTTPS (localhost is ok)
- **Fix**: Check browser console for Google Maps errors
- **Fix**: Verify you clicked "Start Tracking" button

### Batches Not Appearing
- **Fix**: Check you're looking in right section (Available vs Active)
- **Fix**: Verify status filter isn't hiding the batch
- **Fix**: Refresh the page

### Auto-Reassignment Not Working
- **Fix**: System checks every 5 minutes, be patient
- **Fix**: Ensure scheduled time is actually in the past
- **Fix**: Check browser console for any errors

---

## ✅ Success Criteria

After testing, you should have:
- ✅ 1 completed request
- ✅ 1 created batch
- ✅ 1 driver assignment
- ✅ 1 completed delivery
- ✅ Multiple notifications in each user's notification center
- ✅ Successful GPS tracking session
- ✅ All status transitions working correctly

---

## 📸 What to Look For

### Visual Indicators:
- 🔴 Red notification badge with count
- ✅ Green success toasts
- 🔵 Blue status badges
- 📍 Map markers in correct positions
- 🚛 Moving truck icon during tracking

### Status Flow:
```
REQUEST: pending → approved
BATCH: created → awaiting_driver → assigned → picked_up → in_transit → delivered
ASSIGNMENT: assigned → picked_up → in_transit → delivered
```

---

## 🎯 Production Readiness

This system is production-ready if all tests pass! You should see:
- ✅ Smooth user experience
- ✅ Clear feedback messages
- ✅ No console errors
- ✅ Fast loading times
- ✅ Responsive on mobile
- ✅ Real-time updates working
- ✅ GPS tracking accurate

---

## 🚀 Next Steps After Testing

Once basic testing is complete:
1. Add more farmers, drivers, technicians
2. Create multiple batches to test load
3. Test concurrent deliveries
4. Monitor system performance
5. Gather user feedback
6. Add optional enhancements from PROCUREMENT_INTEGRATED.md

---

**Happy Testing! 🎉**

Any issues? Check the browser console for detailed error logs.
