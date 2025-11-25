# Procurement System API Reference

## Base URL
```
https://{projectId}.supabase.co/functions/v1/make-server-86ad68cb
```

## Authentication
All endpoints require authentication via `X-Session-Token` header:
```
X-Session-Token: {session_token}
```

---

## Procurement Requests

### Create Procurement Request
Creates a new tobacco procurement request from a farmer.

**Endpoint**: `POST /procurement-request`  
**Auth Required**: Yes (Farmer role)

**Request Body**:
```json
{
  "location": "North Field, Plot 5",
  "tobaccoType": "Virginia",
  "estimatedWeight": 500,
  "description": "Ready for harvest, good quality"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "request": {
    "id": "1699876543210_abc123xyz",
    "farmerId": "farmer_id_123",
    "farmerName": "John Farmer",
    "farmerPhone": "+1234567890",
    "location": "North Field, Plot 5",
    "tobaccoType": "Virginia",
    "estimatedWeight": 500,
    "description": "Ready for harvest, good quality",
    "status": "pending",
    "createdAt": "2025-11-12T10:30:00.000Z",
    "updatedAt": "2025-11-12T10:30:00.000Z"
  }
}
```

**Side Effects**:
- Notifications sent to all technicians and admins
- Activity feed entry created
- Request added to KV store with key `procurement_request:{id}`

---

### Get Procurement Requests
Retrieves procurement requests based on user role.

**Endpoint**: `GET /procurement-requests`  
**Auth Required**: Yes (All roles)

**Query Parameters**: None

**Response** (200 OK):
```json
{
  "requests": [
    {
      "id": "1699876543210_abc123xyz",
      "farmerId": "farmer_id_123",
      "farmerName": "John Farmer",
      "farmerPhone": "+1234567890",
      "location": "North Field, Plot 5",
      "tobaccoType": "Virginia",
      "estimatedWeight": 500,
      "description": "Ready for harvest, good quality",
      "status": "pending",
      "createdAt": "2025-11-12T10:30:00.000Z",
      "updatedAt": "2025-11-12T10:30:00.000Z"
    }
  ]
}
```

**Filtering**:
- **Farmer**: Only their own requests
- **Technician/Admin**: All requests

---

## Batch Management

### Procure Batch
Creates a tobacco batch from a procurement request.

**Endpoint**: `POST /procure-batch`  
**Auth Required**: Yes (Technician role)

**Request Body**:
```json
{
  "requestId": "1699876543210_abc123xyz",
  "weight": 485.5,
  "pricePerKg": 150,
  "gradeQuality": "A",
  "moistureContent": 12.5,
  "destination": "Central Warehouse, Mumbai",
  "notes": "Excellent quality, low moisture"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "batch": {
    "id": "1699876600000_def456uvw",
    "batchId": "BATCH-1699876600000-A7B3C9",
    "procurementRequestId": "1699876543210_abc123xyz",
    "technicianId": "tech_id_456",
    "technicianName": "Jane Technician",
    "farmerId": "farmer_id_123",
    "farmerName": "John Farmer",
    "farmerPhone": "+1234567890",
    "tobaccoType": "Virginia",
    "weight": 485.5,
    "pricePerKg": 150,
    "totalAmount": 72825,
    "gradeQuality": "A",
    "moistureContent": 12.5,
    "pickupLocation": "North Field, Plot 5",
    "destination": "Central Warehouse, Mumbai",
    "notes": "Excellent quality, low moisture",
    "status": "ready_for_shipment",
    "createdAt": "2025-11-12T10:40:00.000Z",
    "procuredAt": "2025-11-12T10:40:00.000Z",
    "updatedAt": "2025-11-12T10:40:00.000Z"
  }
}
```

**Side Effects**:
- Procurement request status updated to `procured`
- Notifications sent to farmer (batch created) and all drivers (delivery available)
- Activity feed entry created
- Batch added to KV store with key `batch:{id}`

---

### Get Batches
Retrieves batches based on user role.

**Endpoint**: `GET /batches`  
**Auth Required**: Yes (All roles)

**Query Parameters**: None

**Response** (200 OK):
```json
{
  "batches": [
    {
      "id": "1699876600000_def456uvw",
      "batchId": "BATCH-1699876600000-A7B3C9",
      "procurementRequestId": "1699876543210_abc123xyz",
      "technicianId": "tech_id_456",
      "technicianName": "Jane Technician",
      "farmerId": "farmer_id_123",
      "farmerName": "John Farmer",
      "farmerPhone": "+1234567890",
      "tobaccoType": "Virginia",
      "weight": 485.5,
      "pricePerKg": 150,
      "totalAmount": 72825,
      "gradeQuality": "A",
      "moistureContent": 12.5,
      "pickupLocation": "North Field, Plot 5",
      "destination": "Central Warehouse, Mumbai",
      "notes": "Excellent quality, low moisture",
      "status": "assigned",
      "createdAt": "2025-11-12T10:40:00.000Z",
      "procuredAt": "2025-11-12T10:40:00.000Z",
      "updatedAt": "2025-11-12T10:50:00.000Z",
      "assignment": {
        "batchId": "1699876600000_def456uvw",
        "batchNumber": "BATCH-1699876600000-A7B3C9",
        "driverId": "driver_id_789",
        "driverName": "Bob Driver",
        "driverPhone": "+9876543210",
        "vehicleNumber": "KA-01-AB-1234",
        "scheduledPickupTime": "2025-11-12T14:00:00.000Z",
        "status": "assigned",
        "assignedAt": "2025-11-12T10:50:00.000Z",
        "updatedAt": "2025-11-12T10:50:00.000Z"
      }
    }
  ]
}
```

**Filtering**:
- **Farmer**: Only batches for their tobacco
- **Technician**: Only batches they procured
- **Driver**: Assigned batches + available batches (ready_for_shipment)
- **Admin**: All batches

---

### Get Single Batch
Retrieves detailed information about a specific batch.

**Endpoint**: `GET /batches/:batchId`  
**Auth Required**: Yes (All roles with authorization check)

**URL Parameters**:
- `batchId`: Internal batch ID (not the batch number)

**Response** (200 OK):
```json
{
  "batch": {
    "id": "1699876600000_def456uvw",
    "batchId": "BATCH-1699876600000-A7B3C9",
    // ... all batch fields ...
    "assignment": {
      // ... assignment details if exists ...
    },
    "procurementRequest": {
      // ... original procurement request ...
    }
  }
}
```

**Authorization**:
- Farmer: Must own the batch
- Technician: Must have procured the batch
- Driver: No restriction
- Admin: No restriction

---

## Driver Assignment

### Accept Delivery
Allows a driver to accept a delivery assignment.

**Endpoint**: `POST /batches/:batchId/assign`  
**Auth Required**: Yes (Driver role)

**URL Parameters**:
- `batchId`: Internal batch ID

**Request Body**:
```json
{
  "scheduledPickupTime": "2025-11-12T14:00:00.000Z",
  "vehicleNumber": "KA-01-AB-1234"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "assignment": {
    "batchId": "1699876600000_def456uvw",
    "batchNumber": "BATCH-1699876600000-A7B3C9",
    "driverId": "driver_id_789",
    "driverName": "Bob Driver",
    "driverPhone": "+9876543210",
    "vehicleNumber": "KA-01-AB-1234",
    "scheduledPickupTime": "2025-11-12T14:00:00.000Z",
    "status": "assigned",
    "assignedAt": "2025-11-12T10:50:00.000Z",
    "updatedAt": "2025-11-12T10:50:00.000Z"
  }
}
```

**Validation**:
- Batch must be in `ready_for_shipment` status
- No existing active assignment
- Scheduled pickup time required

**Side Effects**:
- Batch status updated to `assigned`
- Notifications sent to farmer and technician
- Activity feed entry created
- Assignment added to KV store with key `batch_assignment:{batchId}`

**Error Responses**:
- `404`: Batch not found
- `400`: Invalid batch status or already assigned
- `403`: Not a driver role

---

### Confirm Pickup
Confirms that the driver has picked up the batch.

**Endpoint**: `POST /batches/:batchId/pickup`  
**Auth Required**: Yes (Driver role, must be assigned)

**URL Parameters**:
- `batchId`: Internal batch ID

**Request Body**: Empty `{}`

**Response** (200 OK):
```json
{
  "success": true,
  "batch": {
    // ... updated batch with status "in_transit" ...
    "pickedUpAt": "2025-11-12T14:15:00.000Z"
  },
  "assignment": {
    // ... updated assignment with status "picked_up" ...
    "pickedUpAt": "2025-11-12T14:15:00.000Z"
  }
}
```

**Validation**:
- Assignment must be in `assigned` status
- Only assigned driver can confirm

**Side Effects**:
- Batch status updated to `in_transit`
- Assignment status updated to `picked_up`
- Notifications sent to farmer, technician, and admin
- Activity feed entry created
- GPS tracking becomes available

**Error Responses**:
- `404`: Batch or assignment not found
- `403`: Not the assigned driver
- `400`: Invalid assignment status

---

### Complete Delivery
Marks the delivery as completed.

**Endpoint**: `POST /batches/:batchId/deliver`  
**Auth Required**: Yes (Driver role, must be assigned)

**URL Parameters**:
- `batchId`: Internal batch ID

**Request Body**:
```json
{
  "receiverName": "Warehouse Manager",
  "deliveryNotes": "Delivered in good condition, all seals intact"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "batch": {
    // ... updated batch with status "delivered" ...
    "deliveredAt": "2025-11-12T18:30:00.000Z",
    "receiverName": "Warehouse Manager",
    "deliveryNotes": "Delivered in good condition, all seals intact"
  },
  "assignment": {
    // ... updated assignment with status "delivered" ...
    "deliveredAt": "2025-11-12T18:30:00.000Z",
    "receiverName": "Warehouse Manager",
    "deliveryNotes": "Delivered in good condition, all seals intact"
  }
}
```

**Validation**:
- Assignment must be in `picked_up` status
- Only assigned driver can complete
- Receiver name required

**Side Effects**:
- Batch status updated to `delivered`
- Assignment status updated to `delivered`
- Notifications sent to farmer, technician, and admin
- Activity feed entry created

---

### Cancel Assignment
Cancels a delivery assignment.

**Endpoint**: `POST /batches/:batchId/cancel-assignment`  
**Auth Required**: Yes (Driver or Admin)

**URL Parameters**:
- `batchId`: Internal batch ID

**Request Body**:
```json
{
  "reason": "Vehicle breakdown"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "assignment": {
    // ... assignment with status "cancelled" ...
    "status": "cancelled",
    "cancelledAt": "2025-11-12T13:00:00.000Z",
    "cancelledBy": "driver_id_789",
    "cancelReason": "Vehicle breakdown"
  },
  "batch": {
    // ... batch with status back to "ready_for_shipment" ...
    "status": "ready_for_shipment"
  }
}
```

**Authorization**:
- Driver: Can only cancel own assignments
- Admin: Can cancel any assignment

**Validation**:
- Cannot cancel if already `picked_up` or `delivered`

**Side Effects**:
- Assignment status updated to `cancelled`
- Batch status reverted to `ready_for_shipment`
- Notifications sent to all available drivers
- Activity feed entry created

---

## Notifications

### Get Notifications
Retrieves all notifications for the current user.

**Endpoint**: `GET /notifications`  
**Auth Required**: Yes (All roles)

**Query Parameters**: None

**Response** (200 OK):
```json
{
  "notifications": [
    {
      "id": "notif_123",
      "userId": "user_id_123",
      "type": "delivery_available",
      "title": "New Delivery Available",
      "message": "Batch BATCH-1699876600000-A7B3C9 ready for pickup at North Field, Plot 5 - 485.5kg to Central Warehouse, Mumbai",
      "metadata": {
        "batchId": "1699876600000_def456uvw",
        "batchNumber": "BATCH-1699876600000-A7B3C9",
        "pickupLocation": "North Field, Plot 5",
        "destination": "Central Warehouse, Mumbai",
        "weight": 485.5
      },
      "read": false,
      "createdAt": "2025-11-12T10:40:00.000Z"
    }
  ]
}
```

**Notification Types**:
- `procurement_request`: New procurement request
- `batch_created`: Batch created from request
- `delivery_available`: New delivery available for drivers
- `driver_assigned`: Driver assigned to delivery
- `batch_picked_up`: Batch picked up by driver
- `batch_delivered`: Batch delivered
- `assignment_cancelled`: Assignment cancelled

---

### Mark Notification as Read
Marks a specific notification as read.

**Endpoint**: `POST /notifications/:notificationId/read`  
**Auth Required**: Yes (All roles)

**URL Parameters**:
- `notificationId`: Notification ID

**Request Body**: Empty `{}`

**Response** (200 OK):
```json
{
  "success": true,
  "notification": {
    // ... notification with read: true and readAt timestamp ...
    "read": true,
    "readAt": "2025-11-12T11:00:00.000Z"
  }
}
```

**Side Effects**:
- Notification `read` field set to `true`
- `readAt` timestamp added

---

## Admin Tools

### Check Overdue Pickups
Checks for overdue pickups and automatically reassigns them.

**Endpoint**: `POST /check-overdue-pickups`  
**Auth Required**: Yes (All roles, typically called by admin)

**Request Body**: Empty `{}`

**Response** (200 OK):
```json
{
  "success": true,
  "overdueCount": 2,
  "overdueAssignments": [
    {
      "batchId": "batch_id_1",
      "batchNumber": "BATCH-123",
      "driverId": "driver_id_1",
      "driverName": "Driver 1",
      "scheduledPickupTime": "2025-11-12T10:00:00.000Z",
      "status": "cancelled",
      "cancelReason": "Overdue pickup - Auto-reassigned"
    }
  ]
}
```

**Logic**:
1. Finds all assignments with status `assigned`
2. Checks if scheduled pickup time + 30 minutes grace period has passed
3. For each overdue assignment:
   - Cancels assignment
   - Reverts batch to `ready_for_shipment`
   - Notifies all available drivers
   - Notifies original driver
   - Creates activity log

**Side Effects**:
- Multiple assignments may be cancelled
- Multiple batches made available again
- Notifications sent to drivers
- Activity feed entries created

**Recommended Usage**:
- Call periodically (every 15-30 minutes) via cron job or admin dashboard
- Can be triggered manually by admin

---

## Error Responses

All endpoints return consistent error responses:

### 400 Bad Request
```json
{
  "error": "Missing required fields",
  "message": "Location, tobacco type, and estimated weight are required"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized - Invalid or expired session"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden - Farmer access required"
}
```

### 404 Not Found
```json
{
  "error": "Batch not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error creating procurement request"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting in production:
- Per user: 100 requests/minute
- Per IP: 1000 requests/minute

## Pagination

For large datasets, consider implementing pagination:
```
GET /batches?page=1&limit=20
```

## WebSocket Support

For real-time updates, consider implementing WebSocket connections for:
- Live notification delivery
- Real-time batch status updates
- Live GPS tracking updates

---

## Example Usage

### Complete Flow Example

```javascript
// 1. Farmer creates procurement request
const createRequest = await fetch(`${baseUrl}/procurement-request`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Session-Token': farmerToken
  },
  body: JSON.stringify({
    location: 'North Field',
    tobaccoType: 'Virginia',
    estimatedWeight: 500,
    description: 'Ready for harvest'
  })
});

// 2. Technician procures batch
const procureBatch = await fetch(`${baseUrl}/procure-batch`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Session-Token': technicianToken
  },
  body: JSON.stringify({
    requestId: 'request_id_123',
    weight: 485.5,
    pricePerKg: 150,
    gradeQuality: 'A',
    destination: 'Central Warehouse'
  })
});

// 3. Driver accepts delivery
const acceptDelivery = await fetch(`${baseUrl}/batches/batch_id/assign`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Session-Token': driverToken
  },
  body: JSON.stringify({
    scheduledPickupTime: '2025-11-12T14:00:00.000Z',
    vehicleNumber: 'KA-01-AB-1234'
  })
});

// 4. Driver confirms pickup
const confirmPickup = await fetch(`${baseUrl}/batches/batch_id/pickup`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Session-Token': driverToken
  }
});

// 5. Driver completes delivery
const completeDelivery = await fetch(`${baseUrl}/batches/batch_id/deliver`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Session-Token': driverToken
  },
  body: JSON.stringify({
    receiverName: 'Warehouse Manager',
    deliveryNotes: 'Delivered successfully'
  })
});
```

---

**API Version**: 1.0  
**Last Updated**: November 12, 2025  
**Base Path**: `/make-server-86ad68cb`
