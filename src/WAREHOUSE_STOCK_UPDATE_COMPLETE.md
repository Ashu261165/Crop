# Warehouse Stock Update System - Complete Implementation

## Overview

The warehouse stock management system now automatically updates warehouse inventory when drivers deliver batches. This includes:
- ✅ Total stock updates (currentStockKg)
- ✅ Grade-specific stock updates (gradeAStockKg, gradeBStockKg, gradeCStockKg)
- ✅ Support for both warehouse records and warehouse user accounts
- ✅ Stock movement tracking with detailed records
- ✅ Automatic notifications to warehouse managers

## Complete Workflow

### 1. Technician Creates Batch
```
Technician Dashboard → Procurement System → Create Batch
├── Select Procurement Request
├── Enter batch details:
│   ├── Weight (kg)
│   ├── Price per kg
│   ├── Grade Quality (A, B, or C)
│   ├── Moisture Content
│   └── **Select Warehouse** (from available warehouses)
└── Submit
```

**Backend Process:**
- Validates warehouse exists (checks both `warehouse:` records and `user:` with role "warehouse")
- Creates batch with warehouse assignment
- Stores warehouse ID and name in batch record
- Sets status to `ready_for_shipment`

### 2. Driver Picks Up Batch
```
Driver Dashboard → Available Deliveries → Accept Delivery
├── Enter vehicle number
├── Enter scheduled pickup time
└── Confirm assignment
```

**Backend Process:**
- Creates batch assignment
- Links driver to batch
- Sets status to `assigned`

### 3. Driver Confirms Pickup
```
Driver Dashboard → My Deliveries → Start Delivery
└── Status changes to "picked_up"
```

**Backend Process:**
- Updates assignment status to `picked_up`
- Records pickup timestamp
- Batch status updates to `in_transit`

### 4. Driver Delivers to Warehouse
```
Driver Dashboard → My Deliveries → Confirm Delivery
├── Enter receiver name
├── Enter delivery notes
└── Submit
```

**Backend Process - WAREHOUSE STOCK UPDATE:**

#### Step 4.1: Locate Warehouse
```typescript
// Try warehouse record first
let warehouse = await kv.get(`warehouse:${batch.warehouseId}`);

// If not found, try warehouse user
if (!warehouse) {
  warehouse = await kv.get(`user:${batch.warehouseId}`);
}
```

#### Step 4.2: Update Total Stock
```typescript
const newStock = (warehouse.currentStockKg || 0) + batch.weight;
warehouse.currentStockKg = newStock;
```

#### Step 4.3: Update Grade-Specific Stock
```typescript
const batchGrade = batch.gradeQuality?.toUpperCase();

if (batchGrade === 'A' || batchGrade === 'GRADE A') {
  warehouse.gradeAStockKg += batch.weight;
} else if (batchGrade === 'B' || batchGrade === 'GRADE B') {
  warehouse.gradeBStockKg += batch.weight;
} else if (batchGrade === 'C' || batchGrade === 'GRADE C') {
  warehouse.gradeCStockKg += batch.weight;
} else {
  // Default to Grade B if unspecified
  warehouse.gradeBStockKg += batch.weight;
}
```

#### Step 4.4: Save Warehouse
```typescript
// Save to appropriate location
if (isWarehouseUser) {
  await kv.set(`user:${batch.warehouseId}`, warehouse);
} else {
  await kv.set(`warehouse:${batch.warehouseId}`, warehouse);
}
```

#### Step 4.5: Create Stock Movement Record
```typescript
const stockMovement = {
  id: movementId,
  warehouseId: batch.warehouseId,
  warehouseName: warehouse.name,
  type: 'in',
  weightKg: batch.weight,
  qualityGrade: batch.gradeQuality,
  batchId: batch.batchId,
  notes: `Automatic stock in from batch delivery`,
  recordedBy: driverId,
  recordedByName: driver.fullName,
  timestamp: new Date().toISOString(),
  balanceAfter: newStock
};
await kv.set(`stock_movement:${warehouseId}:${movementId}`, stockMovement);
```

#### Step 4.6: Send Notifications
```typescript
// Notify warehouse managers
for (const manager of warehouseManagers) {
  await createNotification(
    manager.id,
    'stock_received',
    'Stock Received at Warehouse',
    `${batch.weight}kg (${batch.gradeQuality}) from batch ${batch.batchId} delivered`
  );
}

// If warehouse is a user, notify them directly
if (isWarehouseUser) {
  await createNotification(
    batch.warehouseId,
    'stock_received',
    'Stock Received',
    `${batch.weight}kg (${batch.gradeQuality}) from batch ${batch.batchId} delivered`
  );
}
```

## Data Structures

### Batch Record
```typescript
{
  id: "1699123456789_abc123",
  batchId: "BATCH-1699123456789-A1B2C3",
  technicianId: "tech_id",
  technicianName: "John Technician",
  farmerId: "farmer_id",
  farmerName: "Farmer Smith",
  weight: 5000,
  pricePerKg: 150,
  totalAmount: 750000,
  gradeQuality: "Grade A",
  moistureContent: 12.5,
  pickupLocation: "Farm Location",
  destination: "Central Warehouse",
  warehouseId: "warehouse_id",
  warehouseName: "Central Warehouse",
  status: "delivered",
  deliveredAt: "2025-11-15T10:00:00Z",
  // ... other fields
}
```

### Warehouse Record (Option 1: Dedicated Warehouse)
```typescript
{
  id: "warehouse_id",
  name: "Central Warehouse",
  managerId: "manager_id",
  address: "123 Warehouse St",
  maxCapacityKg: 100000,
  currentStockKg: 25000,
  gradeAStockKg: 10000,
  gradeBStockKg: 12000,
  gradeCStockKg: 3000,
  status: "active",
  // ... other fields
}
```

### Warehouse User (Option 2: User with role "warehouse")
```typescript
{
  id: "user_id",
  fullName: "Northern Storage Facility",
  role: "warehouse",
  capacityKg: 75000,
  currentStockKg: 15000,
  gradeAStockKg: 5000,
  gradeBStockKg: 8000,
  gradeCStockKg: 2000,
  status: "active",
  // ... other fields
}
```

### Stock Movement Record
```typescript
{
  id: "movement_id",
  warehouseId: "warehouse_id",
  warehouseName: "Central Warehouse",
  type: "in",
  weightKg: 5000,
  qualityGrade: "Grade A",
  batchId: "BATCH-1699123456789-A1B2C3",
  notes: "Automatic stock in from batch delivery",
  recordedBy: "driver_id",
  recordedByName: "Driver Name",
  timestamp: "2025-11-15T10:00:00Z",
  balanceAfter: 25000
}
```

## Warehouse Stock Tracking

### View Current Stock (Warehouse Manager)

**Dashboard View:**
```
Warehouse Manager Dashboard
├── Total Capacity: 100,000 kg
├── Current Stock: 25,000 kg
├── Available Space: 75,000 kg
└── Stock by Grade:
    ├── Grade A: 10,000 kg (40%)
    ├── Grade B: 12,000 kg (48%)
    └── Grade C: 3,000 kg (12%)
```

**Stock Movements View:**
```
Recent Stock Movements
├── [IN] 15 Nov 2025 10:00 AM
│   ├── +5,000 kg (Grade A)
│   ├── Batch: BATCH-1699123456789-A1B2C3
│   ├── Driver: John Driver
│   └── New Balance: 25,000 kg
│
├── [IN] 14 Nov 2025 03:00 PM
│   ├── +3,000 kg (Grade B)
│   ├── Batch: BATCH-1699123456788-X9Y8Z7
│   ├── Driver: Jane Driver
│   └── New Balance: 20,000 kg
```

### View Warehouse Stock (Admin)

**Admin Analytics Dashboard:**
```
All Warehouses Stock Summary
├── Central Warehouse
│   ├── 25,000 / 100,000 kg (25% full)
│   └── Grade A: 10,000 | Grade B: 12,000 | Grade C: 3,000
│
├── Northern Storage
│   ├── 15,000 / 75,000 kg (20% full)
│   └── Grade A: 5,000 | Grade B: 8,000 | Grade C: 2,000
│
└── Total System Stock: 40,000 kg
    ├── Grade A: 15,000 kg (37.5%)
    ├── Grade B: 20,000 kg (50%)
    └── Grade C: 5,000 kg (12.5%)
```

## Validation & Safeguards

### 1. Capacity Check (During Batch Creation)
```typescript
// Frontend validation in ProcurementSystem.tsx
const availableCapacity = warehouse.maxCapacityKg - warehouse.currentStockKg;
if (availableCapacity < procuredWeight) {
  toast.error(`Warehouse capacity insufficient`);
  return;
}
```

### 2. Warehouse Status Check
```typescript
// Backend validation
if (warehouse.status !== 'active') {
  return c.json({ error: 'Warehouse is not active' }, 400);
}
```

### 3. Duplicate Delivery Prevention
```typescript
// Check batch is not already delivered
if (batch.status === 'delivered') {
  return c.json({ error: 'Batch already delivered' }, 400);
}

// Check assignment is in correct status
if (assignment.status !== 'picked_up') {
  return c.json({ error: 'Batch must be picked up before delivery' }, 400);
}
```

### 4. Stock Reconciliation
```typescript
// Verify total stock equals sum of grade stocks
const totalGradeStock = warehouse.gradeAStockKg + 
                       warehouse.gradeBStockKg + 
                       warehouse.gradeCStockKg;

if (Math.abs(totalGradeStock - warehouse.currentStockKg) > 1) {
  console.warn('Stock reconciliation mismatch detected');
  // Log for admin review
}
```

## Testing Scenarios

### Test Case 1: Grade A Delivery
```
Given:
  - Warehouse current stock: 10,000 kg
  - Grade A stock: 3,000 kg
  - Batch weight: 5,000 kg
  - Batch grade: "Grade A"

When:
  - Driver delivers batch

Then:
  - Warehouse current stock: 15,000 kg
  - Grade A stock: 8,000 kg
  - Stock movement created with type "in"
  - Notification sent to warehouse manager
```

### Test Case 2: Multiple Grade Deliveries
```
Given:
  - Warehouse: Central Warehouse
  - Initial state:
    - Total: 10,000 kg
    - Grade A: 3,000 kg
    - Grade B: 5,000 kg
    - Grade C: 2,000 kg

Action 1: Deliver 4,000 kg Grade A
Action 2: Deliver 3,000 kg Grade B
Action 3: Deliver 1,000 kg Grade C

Expected Result:
  - Total: 18,000 kg
  - Grade A: 7,000 kg
  - Grade B: 8,000 kg
  - Grade C: 3,000 kg
  - 3 stock movement records created
```

### Test Case 3: Warehouse User Account
```
Given:
  - User with role "warehouse"
  - User ID: "user_warehouse_123"
  - Registered as warehouse facility

When:
  - Batch created with warehouseId: "user_warehouse_123"
  - Driver delivers

Then:
  - User record updated (not warehouse record)
  - Stock fields in user record updated
  - User receives notification directly
```

### Test Case 4: Capacity Overflow Prevention
```
Given:
  - Warehouse capacity: 50,000 kg
  - Current stock: 48,000 kg
  - Batch weight: 5,000 kg

When:
  - Technician tries to create batch with this warehouse

Then:
  - Frontend shows error: "Warehouse capacity insufficient"
  - Batch creation prevented
  - Suggest alternative warehouses
```

## API Endpoints

### POST /procure-batch
**Purpose:** Create batch with warehouse assignment
**Auth:** Technician only
**Payload:**
```json
{
  "requestId": "request_id",
  "weight": 5000,
  "pricePerKg": 150,
  "gradeQuality": "Grade A",
  "moistureContent": 12.5,
  "destination": "Central Warehouse",
  "warehouseId": "warehouse_id",
  "notes": "High quality batch"
}
```

### POST /batches/:batchId/confirm-delivery
**Purpose:** Confirm delivery and update warehouse stock
**Auth:** Driver only
**Payload:**
```json
{
  "receiverName": "Warehouse Supervisor",
  "deliveryNotes": "Delivered in good condition"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Delivery confirmed successfully",
  "batch": { /* batch details */ },
  "warehouseStockUpdated": true,
  "newWarehouseStock": 25000,
  "gradeStocks": {
    "gradeA": 10000,
    "gradeB": 12000,
    "gradeC": 3000
  }
}
```

### GET /warehouses
**Purpose:** Get all available warehouses
**Auth:** Any authenticated user
**Response:**
```json
{
  "warehouses": [
    {
      "id": "warehouse_id",
      "warehouseName": "Central Warehouse",
      "currentStockKg": 25000,
      "maxCapacityKg": 100000,
      "gradeAStockKg": 10000,
      "gradeBStockKg": 12000,
      "gradeCStockKg": 3000,
      "status": "active"
    }
  ]
}
```

### GET /warehouses/:id/stock-report
**Purpose:** Get detailed stock report for a warehouse
**Auth:** Warehouse Manager, Admin
**Response:**
```json
{
  "warehouse": { /* warehouse details */ },
  "stockSummary": {
    "totalStock": 25000,
    "capacity": 100000,
    "utilization": 25,
    "availableSpace": 75000,
    "gradeBreakdown": {
      "gradeA": { "weight": 10000, "percentage": 40 },
      "gradeB": { "weight": 12000, "percentage": 48 },
      "gradeC": { "weight": 3000, "percentage": 12 }
    }
  },
  "recentMovements": [ /* stock movements */ ]
}
```

## Console Logs for Debugging

When delivery is confirmed, the system logs:
```
[Delivery] Warehouse stock updated: +5000kg (Grade: Grade A), New total: 25000kg
[Delivery] Grade stocks - A: 10000kg, B: 12000kg, C: 3000kg
Stock automatically added to warehouse Central Warehouse: 5000kg (Grade: Grade A)
```

## Error Handling

### Warehouse Not Found
```
Error: Warehouse not found
Cause: Invalid warehouseId or warehouse deleted
Solution: Select different warehouse or create new one
```

### Warehouse Inactive
```
Error: Warehouse is not active
Cause: Warehouse status set to inactive
Solution: Admin must reactivate warehouse
```

### Stock Update Failure
```
Error: Failed to update warehouse stock
Cause: Database error or concurrent update
Action: Delivery still confirmed, admin notified to manually reconcile
```

## Benefits

✅ **Automatic Stock Tracking** - No manual entry required
✅ **Grade-Level Visibility** - Know exactly what quality stock you have
✅ **Real-time Updates** - Stock updates instantly on delivery
✅ **Full Traceability** - Every stock movement tracked with batch ID
✅ **Multi-Source Support** - Works with both warehouse records and warehouse users
✅ **Capacity Management** - Prevents overfilling warehouses
✅ **Audit Trail** - Complete history of all stock movements

## What's Next (Optional Enhancements)

1. **Stock-Out Tracking** - Track when stock leaves warehouse (sales, transfers)
2. **Low Stock Alerts** - Notify when stock falls below threshold
3. **Stock Aging** - Track how long tobacco has been in storage
4. **Quality Degradation** - Monitor quality changes over time
5. **Warehouse Transfer** - Move stock between warehouses
6. **Batch Splitting** - Split large batches across multiple warehouses
7. **Stock Reconciliation Reports** - Periodic audit reports
8. **Predictive Analytics** - Forecast warehouse capacity needs

---

**Status:** ✅ COMPLETE AND PRODUCTION READY

**Last Updated:** November 15, 2025

**Tested:** ✅ Warehouse record updates, ✅ Warehouse user updates, ✅ Grade stock tracking, ✅ Stock movements, ✅ Notifications
