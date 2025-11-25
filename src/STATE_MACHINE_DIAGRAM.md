# Procurement System State Machine Diagrams

## Procurement Request State Machine

```
┌─────────────────────────────────────────────────────────────┐
│                   PROCUREMENT REQUEST                        │
└─────────────────────────────────────────────────────────────┘

    [START]
       │
       │ Farmer submits request
       ▼
   ┌─────────┐
   │ PENDING │────────────────┐
   └─────────┘                │
       │                      │ Admin/Technician
       │ Technician           │ rejects request
       │ procures tobacco     │ (manual deletion)
       ▼                      ▼
   ┌──────────┐          [DELETED]
   │ PROCURED │
   └──────────┘
       │
       │ Batch created
       ▼
    [END]

Actions by State:
─────────────────
PENDING:
  - Farmer can view
  - Technician can procure
  - Admin can delete

PROCURED:
  - Read-only
  - Linked to batch
  - Historical record
```

## Batch State Machine

```
┌─────────────────────────────────────────────────────────────┐
│                     BATCH LIFECYCLE                          │
└─────────────────────────────────────────────────────────────┘

                    [START]
                       │
                       │ Technician creates batch
                       ▼
            ┌──────────────────────┐
            │ READY_FOR_SHIPMENT   │◄──────────────┐
            └──────────────────────┘               │
                       │                           │
                       │ Driver accepts            │ Assignment
                       │ delivery                  │ cancelled
                       ▼                           │
                 ┌──────────┐                      │
                 │ ASSIGNED │──────────────────────┤
                 └──────────┘                      │
                       │                           │
                       │ Driver confirms           │
                       │ pickup                    │
                       ▼                           │
                 ┌────────────┐                    │
                 │ IN_TRANSIT │────────────────────┘
                 └────────────┘
                       │
                       │ Driver completes
                       │ delivery
                       ▼
                 ┌───────────┐
                 │ DELIVERED │
                 └───────────┘
                       │
                       ▼
                    [END]

Transitions:
────────────
1. READY_FOR_SHIPMENT → ASSIGNED
   Trigger: Driver accepts delivery
   Requirements: Valid scheduled pickup time
   Notifications: Farmer, Technician
   
2. ASSIGNED → READY_FOR_SHIPMENT
   Trigger: Assignment cancelled (manual or auto)
   Requirements: Status must be 'assigned' (not picked up)
   Notifications: All drivers (re-available)
   
3. ASSIGNED → IN_TRANSIT
   Trigger: Driver confirms pickup
   Requirements: Driver must be assigned
   Notifications: Farmer, Technician, Admin
   Side Effect: GPS tracking enabled
   
4. IN_TRANSIT → DELIVERED
   Trigger: Driver completes delivery
   Requirements: Must have receiver name
   Notifications: Farmer, Technician, Admin
   Side Effect: GPS tracking archived

Invalid Transitions:
────────────────────
× IN_TRANSIT → READY_FOR_SHIPMENT (cannot unload batch)
× IN_TRANSIT → ASSIGNED (cannot reassign in transit)
× DELIVERED → ANY (final state, immutable)
```

## Assignment State Machine

```
┌─────────────────────────────────────────────────────────────┐
│                  ASSIGNMENT LIFECYCLE                        │
└─────────────────────────────────────────────────────────────┘

                    [START]
                       │
                       │ Driver accepts
                       ▼
                 ┌──────────┐
            ┌────│ ASSIGNED │────┐
            │    └──────────┘    │
            │          │          │
            │          │          │ Driver/Admin
  30min     │          │          │ cancels
  overdue   │          │          │ OR
            │          │          │ doesn't pickup
            │          │          │ on time
            │          │          │
            │          │ Driver   │
            │          │ confirms │
            │          │ pickup   │
            │          ▼          │
            │    ┌────────────┐  │
            │    │ PICKED_UP  │  │
            │    └────────────┘  │
            │          │          │
            │          │          │
            │          │ Driver   │
            │          │ delivers │
            │          ▼          │
            │    ┌───────────┐   │
            │    │ DELIVERED │   │
            │    └───────────┘   │
            │          │          │
            ▼          ▼          ▼
        ┌───────────┐      [SUCCESS]
        │ CANCELLED │
        └───────────┘
             │
             ▼
          [END]

Cancellation Logic:
───────────────────
Can Cancel From:
  ✓ ASSIGNED (manual or auto)
  × PICKED_UP (cannot cancel)
  × DELIVERED (cannot cancel)

Auto-Cancellation:
  Trigger: Scheduled pickup time + 30 minutes elapsed
  Action: 
    1. Set status to CANCELLED
    2. Set cancelReason to "Overdue pickup - Auto-reassigned"
    3. Revert batch to READY_FOR_SHIPMENT
    4. Notify all drivers
    5. Notify original driver
    6. Create activity log

Manual Cancellation:
  Who: Assigned driver OR admin
  When: Before pickup only
  Action:
    1. Set status to CANCELLED
    2. Record who cancelled and reason
    3. Revert batch to READY_FOR_SHIPMENT
    4. Notify all drivers
```

## Notification Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    NOTIFICATION FLOWS                        │
└─────────────────────────────────────────────────────────────┘

EVENT: Procurement Request Created
─────────────────────────────────
Farmer submits request
       │
       ├─► Notification to all Technicians
       │   Type: "procurement_request"
       │   Title: "New Procurement Request"
       │
       └─► Notification to all Admins
           Type: "procurement_request"
           Title: "New Procurement Request"


EVENT: Batch Created (Tobacco Procured)
───────────────────────────────────────
Technician procures tobacco
       │
       ├─► Notification to Farmer
       │   Type: "batch_created"
       │   Title: "Tobacco Procured Successfully"
       │
       └─► Notification to all Drivers
           Type: "delivery_available"
           Title: "New Delivery Available"


EVENT: Driver Accepts Delivery
───────────────────────────────
Driver assigns to batch
       │
       ├─► Notification to Farmer
       │   Type: "driver_assigned"
       │   Title: "Driver Assigned to Your Batch"
       │
       └─► Notification to Technician
           Type: "driver_assigned"
           Title: "Driver Assigned"


EVENT: Driver Confirms Pickup
──────────────────────────────
Driver picks up batch
       │
       ├─► Notification to Farmer
       │   Type: "batch_picked_up"
       │   Title: "Batch Picked Up"
       │
       ├─► Notification to Technician
       │   Type: "batch_picked_up"
       │   Title: "Batch Picked Up"
       │
       └─► Notification to all Admins
           Type: "batch_picked_up"
           Title: "Batch Picked Up"


EVENT: Driver Completes Delivery
─────────────────────────────────
Driver delivers batch
       │
       ├─► Notification to Farmer
       │   Type: "batch_delivered"
       │   Title: "Batch Delivered"
       │
       ├─► Notification to Technician
       │   Type: "batch_delivered"
       │   Title: "Batch Delivered"
       │
       └─► Notification to all Admins
           Type: "batch_delivered"
           Title: "Batch Delivered"


EVENT: Assignment Cancelled
────────────────────────────
Driver/Admin cancels OR auto-reassign
       │
       ├─► Notification to Original Driver
       │   Type: "assignment_cancelled"
       │   Title: "Assignment Cancelled"
       │
       └─► Notification to all Drivers
           Type: "delivery_available"
           Title: "Delivery Re-available"
```

## User Journey Diagrams

### Farmer Journey

```
┌────────────────────────────────────────────────────────────┐
│                      FARMER FLOW                           │
└────────────────────────────────────────────────────────────┘

1. Tobacco Ready
   │
   ▼
2. Create Procurement Request
   - Enter location
   - Select tobacco type
   - Enter estimated weight
   - Add notes
   │
   ▼
3. Wait for Technician
   - View request in "Pending" status
   - Receive notification when procured
   │
   ▼
4. Batch Created
   - View batch details
   - See total amount
   - Wait for driver assignment
   │
   ▼
5. Driver Assigned
   - View driver details
   - See scheduled pickup time
   - Receive pickup confirmation
   │
   ▼
6. Track Shipment
   - Click "Track It" button
   - View real-time GPS location
   - Monitor delivery progress
   │
   ▼
7. Delivery Complete
   - Receive delivery confirmation
   - View delivery details
   - Check receiver information
   │
   ▼
[END]
```

### Technician Journey

```
┌────────────────────────────────────────────────────────────┐
│                    TECHNICIAN FLOW                         │
└────────────────────────────────────────────────────────────┘

1. Receive Notification
   - New procurement request alert
   │
   ▼
2. View Request Details
   - Farmer information
   - Location
   - Estimated weight
   - Tobacco type
   │
   ▼
3. Visit Field
   - Inspect tobacco
   - Assess quality
   - Measure actual weight
   │
   ▼
4. Procure Tobacco
   - Enter actual weight
   - Set price per kg
   - Select grade/quality
   - Measure moisture content
   - Enter destination
   - Add processing notes
   │
   ▼
5. Batch Created
   - Unique Batch ID generated
   - Farmer notified
   - Drivers notified
   │
   ▼
6. Monitor Delivery
   - Track driver assignment
   - View pickup confirmation
   - Track shipment (if needed)
   - Receive delivery confirmation
   │
   ▼
[END]
```

### Driver Journey

```
┌────────────────────────────────────────────────────────────┐
│                      DRIVER FLOW                           │
└────────────────────────────────────────────────────────────┘

1. Receive Notification
   - New delivery available alert
   │
   ▼
2. View Available Deliveries
   - Batch details
   - Pickup location
   - Destination
   - Weight
   │
   ▼
3. Accept Delivery
   - Enter scheduled pickup time
   - Enter vehicle number
   - Confirm acceptance
   │
   ▼
4. Travel to Pickup Location
   - View batch details
   - Contact farmer if needed
   - Arrive at location
   │
   ▼
5. Confirm Pickup
   - Load tobacco
   - Verify weight/seals
   - Confirm in app
   - GPS tracking starts
   │
   ▼
6. Travel to Destination
   - Route to destination
   - GPS tracked in real-time
   - Others can track progress
   │
   ▼
7. Complete Delivery
   - Unload tobacco
   - Get receiver signature
   - Enter receiver name
   - Add delivery notes
   - Confirm delivery
   │
   ▼
[END]

ALTERNATE PATH: Cancellation
────────────────────────────
From "Accept Delivery":
   │
   ▼
Unable to Complete?
   │
   ▼
Cancel Assignment
   - Provide reason
   - Batch returns to available
   - Other drivers notified
   │
   ▼
[END]
```

## Status Validation Rules

```
┌─────────────────────────────────────────────────────────────┐
│                  VALIDATION MATRIX                           │
└─────────────────────────────────────────────────────────────┘

Action: Create Procurement Request
───────────────────────────────────
✓ User must be Farmer
✓ Location required
✓ Tobacco type required
✓ Estimated weight > 0


Action: Procure Batch
──────────────────────
✓ User must be Technician
✓ Request must exist
✓ Request status must be "pending"
✓ Actual weight > 0
✓ Price per kg > 0
✓ Destination required


Action: Accept Delivery
────────────────────────
✓ User must be Driver
✓ Batch must exist
✓ Batch status must be "ready_for_shipment"
✓ No existing active assignment
✓ Scheduled pickup time required
✓ Scheduled time must be in future


Action: Confirm Pickup
───────────────────────
✓ User must be assigned Driver
✓ Assignment status must be "assigned"
✓ Current time must be near scheduled time


Action: Complete Delivery
──────────────────────────
✓ User must be assigned Driver
✓ Assignment status must be "picked_up"
✓ Receiver name required


Action: Cancel Assignment
──────────────────────────
✓ User must be assigned Driver OR Admin
✓ Assignment status must be "assigned" (not picked up)
✓ Batch must not be delivered


Action: Track Batch
───────────────────
✓ Batch status must be "in_transit" or "picked_up"
✓ User must be Farmer (owner), Technician (procurer), or Admin
✓ Active GPS tracking session must exist
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    ERROR SCENARIOS                           │
└─────────────────────────────────────────────────────────────┘

SCENARIO: Driver accepts already assigned batch
───────────────────────────────────────────────
Request: POST /batches/:id/assign
   │
   ▼
Check existing assignment
   │
   ▼
Assignment exists?
   │
   ├─ YES → Return 400 "Batch already assigned"
   │
   └─ NO → Continue with assignment


SCENARIO: Driver late for pickup
─────────────────────────────────
Scheduled time + 30 min passed
   │
   ▼
Auto-reassignment check runs
   │
   ▼
Status still "assigned"?
   │
   ├─ YES → Cancel assignment
   │         │
   │         ├─ Update assignment status
   │         ├─ Update batch status
   │         ├─ Notify drivers
   │         └─ Create activity log
   │
   └─ NO → Already picked up or delivered, skip


SCENARIO: Trying to cancel after pickup
────────────────────────────────────────
Request: POST /batches/:id/cancel-assignment
   │
   ▼
Check assignment status
   │
   ▼
Status is "picked_up" or "delivered"?
   │
   ├─ YES → Return 400 "Cannot cancel"
   │
   └─ NO → Continue with cancellation


SCENARIO: GPS tracking unavailable
───────────────────────────────────
User clicks "Track It"
   │
   ▼
Check batch status
   │
   ▼
Status is "in_transit" or "picked_up"?
   │
   ├─ NO → Show error "Tracking not available"
   │
   └─ YES → Check driver has active tracking
              │
              ├─ NO → Show "Driver hasn't started tracking"
              │
              └─ YES → Load GPS tracking map
```

---

**State Machine Documentation v1.0**  
**Last Updated**: November 12, 2025  
**System**: CropTrace360 Procurement & Shipment Tracking
