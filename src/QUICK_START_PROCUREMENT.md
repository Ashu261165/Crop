# 🚀 Quick Start Guide - Procurement System

## In 5 Minutes, Get Your Procurement System Running!

### Step 1: Add Notification Bell (1 minute)

Add to **ALL** dashboards (Farmer, Technician, Driver, Admin):

```tsx
import { NotificationCenter } from './NotificationCenter';

// In your dashboard header, add:
<div className="flex items-center gap-4">
  <NotificationCenter />
  {/* Your other header items */}
</div>
```

### Step 2: Add Procurement Tab (2 minutes)

#### For FarmerDashboard.tsx:
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { useState } from 'react';

// Add state at top of component:
const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

// Add new tab:
<TabsTrigger value="procurement">Procurement</TabsTrigger>

// Add tab content:
<TabsContent value="procurement">
  {trackingBatchId ? (
    <BatchTracking
      batchId={trackingBatchId}
      onClose={() => setTrackingBatchId(null)}
      userRole="farmer"
    />
  ) : (
    <ProcurementSystem
      userRole="farmer"
      userId={user.id}
      userName={user.fullName}
      onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
    />
  )}
</TabsContent>
```

#### For TechnicianDashboard.tsx:
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { useState } from 'react';

const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

<TabsTrigger value="procurement">Procurement</TabsTrigger>

<TabsContent value="procurement">
  {trackingBatchId ? (
    <BatchTracking
      batchId={trackingBatchId}
      onClose={() => setTrackingBatchId(null)}
      userRole="technician"
    />
  ) : (
    <ProcurementSystem
      userRole="technician"
      userId={user.id}
      userName={user.fullName}
      onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
    />
  )}
</TabsContent>
```

#### For DriverDashboard.tsx:
```tsx
import { ProcurementSystem } from './ProcurementSystem';

<TabsTrigger value="deliveries">Deliveries</TabsTrigger>

<TabsContent value="deliveries">
  <ProcurementSystem
    userRole="driver"
    userId={user.id}
    userName={user.fullName}
  />
</TabsContent>
```

#### For AdminDashboard.tsx:
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { useState } from 'react';

const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

<TabsTrigger value="procurement">Procurement</TabsTrigger>

<TabsContent value="procurement">
  {trackingBatchId ? (
    <BatchTracking
      batchId={trackingBatchId}
      onClose={() => setTrackingBatchId(null)}
      userRole="admin"
    />
  ) : (
    <ProcurementSystem
      userRole="admin"
      userId={user.id}
      userName={user.fullName}
      onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
    />
  )}
</TabsContent>
```

### Step 3: Add Auto-Reassignment (2 minutes)

**Only in AdminDashboard.tsx:**

```tsx
import { useEffect } from 'react';
import { apiRequest } from '../utils/api';

// Add inside your AdminDashboard component:
useEffect(() => {
  const checkOverduePickups = async () => {
    try {
      const response = await apiRequest('/check-overdue-pickups', {
        method: 'POST'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.overdueCount > 0) {
          console.log(`✅ Auto-reassigned ${data.overdueCount} overdue deliveries`);
          // Optionally show a toast
          toast.success(`Auto-reassigned ${data.overdueCount} overdue deliveries`);
        }
      }
    } catch (error) {
      console.error('❌ Error checking overdue pickups:', error);
    }
  };

  // Run immediately on mount
  checkOverduePickups();

  // Then run every 15 minutes
  const interval = setInterval(checkOverduePickups, 15 * 60 * 1000);

  return () => clearInterval(interval);
}, []);
```

### Step 4: Test It! (5-10 minutes)

#### Test as Farmer:
1. Login as farmer
2. Click notification bell (should be 0)
3. Go to "Procurement" tab
4. Click "New Procurement Request"
5. Fill form and submit
6. Should see success toast
7. Request appears in list

#### Test as Technician:
1. Login as technician
2. Click notification bell (should have 1 notification)
3. Click notification
4. Go to "Procurement" tab
5. Click "Procure Tobacco" on the request
6. Fill details and create batch
7. Should see unique batch ID generated

#### Test as Driver:
1. Login as driver
2. Click notification bell (should have delivery notification)
3. Go to "Deliveries" tab
4. See available batch
5. Click "Accept Delivery"
6. Fill scheduled time
7. Click "Confirm Pickup"
8. Click "Complete Delivery"

#### Test as Admin:
1. Login as admin
2. Click notification bell (multiple notifications)
3. Go to "Procurement" tab
4. See all requests and batches
5. Click "Track It" on in-transit batch
6. See GPS tracking

## 🎯 You're Done!

Your procurement system is now live and fully functional!

## Quick Reference

### Farmer Can:
- ✅ Create procurement requests
- ✅ View their batches
- ✅ Track shipments

### Technician Can:
- ✅ View requests
- ✅ Procure tobacco
- ✅ Create batches
- ✅ Track shipments

### Driver Can:
- ✅ Accept deliveries
- ✅ Confirm pickup
- ✅ Complete delivery
- ✅ Cancel (before pickup)

### Admin Can:
- ✅ View everything
- ✅ Cancel assignments
- ✅ Track anything
- ✅ Monitor activities

## Status Flow
```
Request: pending → procured
Batch: ready_for_shipment → assigned → in_transit → delivered
```

## Need More Info?

Check these detailed guides:
- **PROCUREMENT_SYSTEM_GUIDE.md** - Complete documentation
- **API_REFERENCE.md** - API details
- **STATE_MACHINE_DIAGRAM.md** - Flow diagrams
- **INTEGRATION_STEPS.md** - Detailed integration
- **IMPLEMENTATION_COMPLETE.md** - Full implementation details

## Troubleshooting

**Notifications not showing?**
- Check browser console
- Verify session token is valid

**Can't track batch?**
- Batch must be in_transit or picked_up
- Driver must have started GPS tracking

**Driver can't accept delivery?**
- Batch must be ready_for_shipment
- No existing assignment

## Support

All backend APIs are working ✅  
All frontend components are ready ✅  
All documentation is complete ✅  

Just integrate, test, and launch! 🚀

---

**Happy Tracking! 🌾🚛📍**
