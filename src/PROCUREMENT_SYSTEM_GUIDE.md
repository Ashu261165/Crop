# Tobacco Procurement & Shipment Tracking System

## 🎯 Overview

A comprehensive procurement and shipment tracking system integrated into your CropTrace360 application. This system manages the complete workflow from tobacco procurement requests to final delivery with real-time notifications and GPS tracking.

## 📋 Complete Workflow

### Step 1: Farmer Procurement Request
- **Who**: Farmer
- **Action**: After cultivating tobacco, farmer submits a procurement request
- **Details Required**:
  - Field location
  - Tobacco type (Virginia, Burley, Oriental, etc.)
  - Estimated weight (kg)
  - Additional notes (optional)
- **Notifications Sent To**: All Technicians + Admin

### Step 2: Technician Procurement
- **Who**: Technician
- **Action**: 
  - Views procurement requests in notifications
  - Visits farmer's field
  - Procures tobacco and creates unique Batch ID
- **Details Recorded**:
  - Actual weight (kg)
  - Price per kg (₹)
  - Grade/Quality (A, B, C)
  - Moisture content (%)
  - Destination warehouse
  - Processing notes
- **Auto-calculated**: Total purchase amount
- **Status Change**: `pending` → `procured` → `ready_for_shipment`
- **Notifications Sent To**: Farmer (batch created) + All Drivers (delivery available)

### Step 3: Driver Notification & Assignment
- **Who**: Any available driver
- **Action**: Driver sees notification and can accept delivery
- **Details Required**:
  - Scheduled pickup time
  - Vehicle number (optional)
- **Critical Logic**: 
  - First driver to accept gets the assignment
  - Other drivers' notifications remain active until assignment
  - Only one driver can be assigned per batch
- **Status Change**: `ready_for_shipment` → `assigned`
- **Notifications Sent To**: Farmer + Technician (driver assigned)

### Step 4: Auto-Reassignment Logic
- **Trigger**: Driver doesn't pick up at scheduled time (30-minute grace period)
- **Automatic Actions**:
  - Current assignment is cancelled
  - Batch status returns to `ready_for_shipment`
  - All available drivers receive new notification
  - Original driver notified of cancellation
  - Activity logged for admin
- **Manual Cancellation**: Admin or assigned driver can cancel anytime before pickup

### Step 5: Pickup Confirmation
- **Who**: Assigned driver
- **Action**: Driver loads tobacco and confirms pickup
- **Status Change**: `assigned` → `in_transit`
- **Notifications Sent To**: Farmer + Technician + Admin
- **GPS Tracking Enabled**: "Track It" button becomes available

### Step 6: Live GPS Tracking
- **Who Can Track**: Farmer, Technician, Admin
- **How**: Click "Track It" button on batch card
- **Features**:
  - Real-time vehicle location on Google Maps
  - Route visualization
  - Driver information display
  - Automatic updates every 30 seconds

### Step 7: Delivery Completion
- **Who**: Driver
- **Action**: Confirms delivery at destination
- **Details Required**:
  - Receiver name
  - Delivery notes (optional)
- **Status Change**: `in_transit` → `delivered`
- **Notifications Sent To**: Farmer + Technician + Admin

## 🔐 Role-Based Access Control

### Farmer
- ✅ Create procurement requests
- ✅ View own procurement requests
- ✅ View batches for their tobacco
- ✅ See assigned driver information
- ✅ Track batches in transit
- ❌ Cannot procure batches
- ❌ Cannot accept deliveries

### Technician
- ✅ View all procurement requests
- ✅ Procure tobacco and create batches
- ✅ View batches they procured
- ✅ Track batches in transit
- ❌ Cannot create procurement requests
- ❌ Cannot accept deliveries

### Driver
- ✅ View available deliveries (ready_for_shipment)
- ✅ Accept delivery assignments
- ✅ Confirm pickup
- ✅ Complete deliveries
- ✅ Cancel own assignments (before pickup)
- ✅ View assigned batches
- ❌ Cannot create procurement requests
- ❌ Cannot procure batches

### Admin
- ✅ Full access to everything
- ✅ View all requests, batches, assignments
- ✅ Track any batch
- ✅ Cancel any assignment
- ✅ Monitor all activities
- ✅ Access overdue pickup checker

## 🗂️ Database Schema (KV Store)

### Procurement Requests
**Key**: `procurement_request:{id}`
```typescript
{
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  location: string;
  tobaccoType: string;
  estimatedWeight: number;
  description: string;
  status: 'pending' | 'procured';
  createdAt: string;
  updatedAt: string;
  batchId?: string;  // Set when procured
  technicianId?: string;  // Set when procured
}
```

### Batches
**Key**: `batch:{id}`
```typescript
{
  id: string;  // Internal ID
  batchId: string;  // Unique batch number (BATCH-timestamp-random)
  procurementRequestId: string;
  technicianId: string;
  technicianName: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  tobaccoType: string;
  weight: number;
  pricePerKg: number;
  totalAmount: number;
  gradeQuality: string;
  moistureContent: number | null;
  pickupLocation: string;
  destination: string;
  notes: string;
  status: 'ready_for_shipment' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';
  createdAt: string;
  procuredAt: string;
  updatedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  receiverName?: string;
}
```

### Batch Assignments
**Key**: `batch_assignment:{batchId}`
```typescript
{
  batchId: string;
  batchNumber: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  scheduledPickupTime: string;
  status: 'assigned' | 'picked_up' | 'delivered' | 'cancelled';
  assignedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  receiverName?: string;
  updatedAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancelReason?: string;
}
```

### Notifications
**Key**: `notification:{userId}:{notificationId}`
```typescript
{
  id: string;
  userId: string;
  type: string;  // procurement_request, batch_created, delivery_available, etc.
  title: string;
  message: string;
  metadata: any;
  read: boolean;
  createdAt: string;
  readAt?: string;
}
```

## 🚀 API Endpoints

### Procurement Requests

#### Create Procurement Request
```
POST /make-server-86ad68cb/procurement-request
Auth: Required (Farmer)
Body: {
  location: string;
  tobaccoType: string;
  estimatedWeight: number;
  description?: string;
}
Response: {
  success: boolean;
  request: ProcurementRequest;
}
```

#### Get Procurement Requests
```
GET /make-server-86ad68cb/procurement-requests
Auth: Required (All roles)
Response: {
  requests: ProcurementRequest[];
}
Filtering:
- Farmer: Only their requests
- Technician/Admin: All requests
```

### Batch Management

#### Procure Batch
```
POST /make-server-86ad68cb/procure-batch
Auth: Required (Technician)
Body: {
  requestId: string;
  weight: number;
  pricePerKg: number;
  gradeQuality: string;
  moistureContent?: number;
  destination: string;
  notes?: string;
}
Response: {
  success: boolean;
  batch: Batch;
}
```

#### Get Batches
```
GET /make-server-86ad68cb/batches
Auth: Required (All roles)
Response: {
  batches: Batch[];  // Includes assignment data
}
Filtering:
- Farmer: Only their batches
- Technician: Batches they procured
- Driver: Assigned batches + available batches
- Admin: All batches
```

#### Get Single Batch
```
GET /make-server-86ad68cb/batches/:batchId
Auth: Required (All roles)
Response: {
  batch: Batch;  // Includes assignment and procurement request
}
```

### Driver Assignment

#### Accept Delivery
```
POST /make-server-86ad68cb/batches/:batchId/assign
Auth: Required (Driver)
Body: {
  scheduledPickupTime: string;  // ISO datetime
  vehicleNumber?: string;
}
Response: {
  success: boolean;
  assignment: BatchAssignment;
}
```

#### Confirm Pickup
```
POST /make-server-86ad68cb/batches/:batchId/pickup
Auth: Required (Driver - must be assigned)
Body: {}
Response: {
  success: boolean;
  batch: Batch;
  assignment: BatchAssignment;
}
```

#### Complete Delivery
```
POST /make-server-86ad68cb/batches/:batchId/deliver
Auth: Required (Driver - must be assigned)
Body: {
  receiverName: string;
  deliveryNotes?: string;
}
Response: {
  success: boolean;
  batch: Batch;
  assignment: BatchAssignment;
}
```

#### Cancel Assignment
```
POST /make-server-86ad68cb/batches/:batchId/cancel-assignment
Auth: Required (Driver or Admin)
Body: {
  reason?: string;
}
Response: {
  success: boolean;
  assignment: BatchAssignment;
  batch: Batch;
}
```

### Notifications

#### Get Notifications
```
GET /make-server-86ad68cb/notifications
Auth: Required (All roles)
Response: {
  notifications: Notification[];
}
```

#### Mark Notification as Read
```
POST /make-server-86ad68cb/notifications/:notificationId/read
Auth: Required (All roles)
Response: {
  success: boolean;
  notification: Notification;
}
```

### Admin Tools

#### Check Overdue Pickups
```
POST /make-server-86ad68cb/check-overdue-pickups
Auth: Required (All roles)
Response: {
  success: boolean;
  overdueCount: number;
  overdueAssignments: BatchAssignment[];
}
Note: Automatically reassigns overdue batches
```

## 🎨 Frontend Components

### 1. ProcurementSystem.tsx
Main component with tabs for:
- Procurement Requests (Farmer/Technician/Admin)
- Batches (All roles)

**Features**:
- Create procurement request (Farmer)
- Procure tobacco (Technician)
- Accept delivery (Driver)
- Confirm pickup (Driver)
- Complete delivery (Driver)
- Track batches (Farmer/Technician/Admin)
- Auto-refresh every 30 seconds

### 2. NotificationCenter.tsx
Bell icon with badge showing unread count

**Features**:
- Real-time notifications
- Mark as read on click
- Mark all as read
- Auto-refresh every 30 seconds
- Notification types with icons
- Relative timestamps

### 3. BatchTracking.tsx
Dedicated batch tracking view

**Features**:
- Batch details display
- Route information
- People involved
- Delivery timeline
- "Track It" button for live GPS
- Integration with existing LiveTracking component

## 🔔 Notification Types

### For Farmers
- `procurement_request` - Request acknowledged
- `batch_created` - Tobacco procured
- `driver_assigned` - Driver assigned
- `batch_picked_up` - Batch picked up
- `batch_delivered` - Batch delivered

### For Technicians
- `procurement_request` - New request from farmer
- `driver_assigned` - Driver assigned to their batch
- `batch_picked_up` - Batch picked up
- `batch_delivered` - Batch delivered

### For Drivers
- `delivery_available` - New delivery available
- `assignment_cancelled` - Assignment cancelled (auto or manual)

### For Admin
- `procurement_request` - New request
- `batch_picked_up` - Batch picked up
- `batch_delivered` - Batch delivered

## 🔄 Status State Machine

```
Procurement Request:
pending → procured

Batch:
ready_for_shipment → assigned → in_transit → delivered
                     ↓
                  cancelled (can happen from any state before in_transit)

Assignment:
assigned → picked_up → delivered
   ↓
cancelled (before picked_up only)
```

## 📍 GPS Tracking Integration

The system integrates with your existing `LiveTracking.tsx` component:

1. When batch status is `in_transit` or `picked_up`
2. "Track It" button appears on batch card
3. Clicking opens BatchTracking component
4. Shows batch details + "Track It" button
5. Clicking "Track It" shows LiveTracking component in read-only mode
6. Displays driver's real-time location
7. Auto-updates every 30 seconds

## ⚙️ Integration with Existing Systems

### Activity Feed
All procurement activities are logged:
- `procurement_requested` - Farmer creates request
- `batch_procured` - Technician creates batch
- `delivery_assigned` - Driver accepts delivery
- `batch_picked_up` - Driver confirms pickup
- `batch_delivered` - Driver completes delivery
- `assignment_cancelled` - Manual cancellation
- `assignment_auto_cancelled` - Auto-reassignment

### Database Management
Admin can view/edit/delete:
- Procurement requests via `procurement_request:` prefix
- Batches via `batch:` prefix
- Assignments via `batch_assignment:` prefix
- Notifications via `notification:` prefix

## 🚨 Auto-Reassignment Logic

Prevents deliveries from getting stuck:

1. **Trigger**: 30 minutes after scheduled pickup time
2. **Check**: Batch still has status `assigned` (not picked up)
3. **Actions**:
   - Cancel current assignment
   - Update batch status to `ready_for_shipment`
   - Notify all available drivers
   - Notify original driver of cancellation
   - Log activity for admin audit

**How to Use**:
- Admin can manually trigger: `POST /check-overdue-pickups`
- Can be automated with a cron job/scheduler if needed
- Recommended: Run every 15-30 minutes

## 📱 Usage in Dashboards

### Farmer Dashboard
```tsx
import { ProcurementSystem } from './components/ProcurementSystem';
import { NotificationCenter } from './components/NotificationCenter';

// Add to header
<NotificationCenter />

// Add as tab or section
<ProcurementSystem 
  userRole="farmer" 
  userId={userId}
  userName={userName}
  onTrackBatch={(batchId) => {
    // Navigate to tracking view
    setTrackingBatchId(batchId);
    setView('tracking');
  }}
/>
```

### Technician Dashboard
```tsx
<ProcurementSystem 
  userRole="technician" 
  userId={userId}
  userName={userName}
  onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
/>
```

### Driver Dashboard
```tsx
<ProcurementSystem 
  userRole="driver" 
  userId={userId}
  userName={userName}
/>
```

### Admin Dashboard
```tsx
<ProcurementSystem 
  userRole="admin" 
  userId={userId}
  userName={userName}
  onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
/>
```

## 🎯 Key Features

✅ Complete procurement workflow
✅ Real-time notifications
✅ Auto-reassignment for overdue pickups
✅ GPS tracking integration
✅ Role-based access control
✅ Activity feed integration
✅ Mobile-responsive design
✅ Auto-refresh data
✅ Comprehensive error handling
✅ Toast notifications for user feedback

## 🔧 Testing Checklist

- [ ] Farmer can create procurement request
- [ ] Technician receives notification
- [ ] Admin receives notification
- [ ] Technician can procure batch
- [ ] Unique batch ID is generated
- [ ] Farmer receives batch created notification
- [ ] All drivers receive delivery available notification
- [ ] Driver can accept delivery
- [ ] Only one driver can accept
- [ ] Farmer/Technician receive driver assigned notification
- [ ] Driver can confirm pickup
- [ ] Batch status changes to in_transit
- [ ] "Track It" button appears
- [ ] GPS tracking works
- [ ] Driver can complete delivery
- [ ] All stakeholders receive delivery notification
- [ ] Driver can cancel assignment (before pickup)
- [ ] Batch becomes available again
- [ ] Auto-reassignment works for overdue pickups
- [ ] Notifications auto-refresh
- [ ] Data auto-refreshes every 30 seconds

## 🚀 Next Steps

1. **Integration**: Add components to your existing dashboards
2. **Testing**: Follow the testing checklist above
3. **Automation**: Set up periodic calls to `/check-overdue-pickups` endpoint
4. **Monitoring**: Watch activity feed for procurement activities
5. **Optimization**: Add indexes if performance becomes an issue with large datasets

## 📞 Support

For issues or questions:
- Check browser console for detailed error logs
- Verify all API endpoints return proper responses
- Ensure session token is being sent correctly
- Check notification bell for unread count

---

**Built for CropTrace360** - Comprehensive Tobacco Tracing System
