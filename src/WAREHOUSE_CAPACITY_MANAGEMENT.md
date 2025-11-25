# Warehouse Capacity Management - Complete System

## Overview

The CropTrace360 system now features comprehensive warehouse capacity management with automatic stock tracking, capacity validation, and intelligent warehouse selection based on available space.

## Warehouse Registration & Approval Flow

### 1. Warehouse Manager Registration

When a warehouse manager registers, they provide:

**Required Information:**
- ✅ **Warehouse Name** - Unique identifier (e.g., "Central Tobacco Storage Facility")
- ✅ **Manager Name** - Full name of the person managing the warehouse
- ✅ **Contact Details** - Email and phone number
- ✅ **Full Address** - Street address, city, state, ZIP code
- ✅ **Storage Capacity (kg)** - Maximum capacity in kilograms (e.g., 50,000 kg)
- ✅ **Warehouse Type** - General Storage, Climate Controlled, Processing Facility, Distribution Center, or Hybrid
- ℹ️ Available Facilities (Optional) - Loading docks, forklifts, temperature control, security cameras, etc.
- ℹ️ Certifications (Optional) - ISO 9001, FDA Registration, GMP Certification, etc.

**Registration Process:**
```
Warehouse Manager → Register Warehouse
├── Fill warehouse information
├── Fill manager information
├── Fill location details
├── Set storage capacity
└── Submit for approval
```

### 2. Admin Approval

When admin approves a warehouse:

```
Admin Dashboard → Pending Registrations → Warehouse Registrations
├── Review warehouse details
├── Verify capacity and location
├── Approve or Reject
└── Warehouse record created
```

**Created Records:**

**Warehouse Record (`warehouse:{id}`):**
```json
{
  "id": "warehouse_abc123",
  "name": "Central Tobacco Storage",
  "warehouseName": "Central Tobacco Storage",
  "managerId": "user_xyz789",
  "managerName": "John Manager",
  "email": "manager@warehouse.com",
  "phoneNumber": "+1234567890",
  "address": "123 Industrial Park Road",
  "city": "Springfield",
  "state": "Illinois",
  "zipCode": "62701",
  "fullAddress": "123 Industrial Park Road, Springfield, Illinois 62701",
  "maxCapacityKg": 100000,
  "currentStockKg": 0,
  "gradeAStockKg": 0,
  "gradeBStockKg": 0,
  "gradeCStockKg": 0,
  "warehouseType": "climate-controlled",
  "facilities": "Loading docks, forklifts, temperature control",
  "certifications": "ISO 9001, GMP",
  "status": "active",
  "createdAt": "2025-11-15T10:00:00Z",
  "approvedAt": "2025-11-15T10:30:00Z"
}
```

**Warehouse Manager User (`user:{id}`):**
```json
{
  "id": "user_xyz789",
  "fullName": "John Manager",
  "email": "manager@warehouse.com",
  "role": "warehouse_manager",
  "warehouseId": "warehouse_abc123",
  "status": "active"
}
```

## Warehouse Selection for Batch Delivery

### Technician View - Warehouse Dropdown

When a technician creates a batch, they see an enhanced warehouse selector:

**Display Format:**
```
┌─────────────────────────────────────────────────────┐
│ Select Warehouse (Optional)                         │
├─────────────────────────────────────────────────────┤
│ Central Tobacco Storage • Springfield              │
│ Available: 75,000kg • 25% full                     │
├─────────────────────────────────────────────────────┤
│ Northern Distribution Center • Chicago             │
│ Available: 45,000kg • 55% full                     │
├─────────────────────────────────────────────────────┤
│ Western Processing Facility • Denver               │
│ Available: 2,000kg • 96% full ⚠️ Insufficient      │
│ (Disabled - not enough capacity for 5000kg batch)  │
└─────────────────────────────────────────────────────┘
```

**Features:**

1. **Capacity Visualization**
   - Shows available capacity in kg
   - Shows percentage full
   - Color-coded status (green = available, red = insufficient)

2. **Smart Filtering**
   - Only shows active warehouses
   - Filters out warehouses at full capacity (0kg available)
   - Disables warehouses with insufficient capacity for current batch

3. **Hover Information**
   ```
   Hover over warehouse to see:
   - Full warehouse name
   - Complete address
   - Available capacity / Total capacity
   - Current stock and percentage full
   ```

4. **Real-time Validation**
   - When weight is entered, warehouses update in real-time
   - Insufficient capacity warehouses are disabled
   - Clear warning messages shown

### Capacity Validation Logic

**When Technician Selects Warehouse:**

```typescript
// Step 1: Get batch weight
const batchWeight = 5000; // kg

// Step 2: Calculate available capacity
const warehouse = selectedWarehouse;
const currentStock = warehouse.currentStockKg || 0;
const maxCapacity = warehouse.maxCapacityKg || warehouse.capacity;
const availableCapacity = maxCapacity - currentStock;

// Step 3: Check if sufficient capacity
if (batchWeight > availableCapacity) {
  // Show error and prevent selection
  toast.error(`${warehouse.warehouseName} warehouse capacity is less than your procured Tobacco Weight`);
  // Warehouse is disabled in dropdown
} else {
  // Allow selection
  // Batch can be created with this warehouse
}
```

## Automatic Stock Updates on Delivery

### When Driver Delivers Batch

```
Driver → My Deliveries → Confirm Delivery
├── Enter receiver name
├── Enter delivery notes
└── Submit
    ↓
[AUTOMATIC WAREHOUSE STOCK UPDATE]
    ↓
✅ Total stock updated
✅ Grade-specific stock updated
✅ Stock movement recorded
✅ Notifications sent
```

**Stock Update Process:**

**Before Delivery:**
```
Central Tobacco Storage
├── Total Stock: 25,000 kg
├── Grade A: 10,000 kg
├── Grade B: 12,000 kg
├── Grade C: 3,000 kg
└── Available: 75,000 kg (25% full)
```

**Batch Details:**
```
Batch: BATCH-1699123456789-ABC123
├── Weight: 5,000 kg
├── Grade: Grade A
└── Warehouse: Central Tobacco Storage
```

**After Delivery:**
```
Central Tobacco Storage
├── Total Stock: 30,000 kg (+5,000)
├── Grade A: 15,000 kg (+5,000) ⭐
├── Grade B: 12,000 kg (unchanged)
├── Grade C: 3,000 kg (unchanged)
└── Available: 70,000 kg (30% full)
```

**Console Output:**
```
[Delivery] Warehouse stock updated: +5000kg (Grade: Grade A), New total: 30000kg
[Delivery] Grade stocks - A: 15000kg, B: 12000kg, C: 3000kg
Stock automatically added to warehouse Central Tobacco Storage: 5000kg (Grade: Grade A)
```

## Warehouse Dashboard Views

### Warehouse Manager Dashboard

**Stock Overview Card:**
```
┌────────────────────────────────────────┐
│ 📦 Central Tobacco Storage             │
├────────────────────────────────────────┤
│ Total Stock: 30,000 / 100,000 kg       │
│ [████████░░░░░░░░░░░] 30%             │
│                                        │
│ Available Space: 70,000 kg             │
│                                        │
│ Stock by Grade:                        │
│ ├─ Grade A: 15,000 kg (50%)           │
│ ├─ Grade B: 12,000 kg (40%)           │
│ └─ Grade C: 3,000 kg (10%)            │
└────────────────────────────────────────┘
```

**Recent Stock Movements:**
```
┌────────────────────────────────────────┐
│ Recent Stock Movements                 │
├────────────────────────────────────────┤
│ [IN] Nov 15, 10:00 AM                  │
│ +5,000 kg (Grade A)                    │
│ Batch: BATCH-169...ABC123              │
│ Driver: John Driver                    │
│ New Balance: 30,000 kg                 │
├────────────────────────────────────────┤
│ [IN] Nov 14, 3:00 PM                   │
│ +3,000 kg (Grade C)                    │
│ Batch: BATCH-169...XYZ789              │
│ Driver: Jane Driver                    │
│ New Balance: 25,000 kg                 │
└────────────────────────────────────────┘
```

### Admin Analytics Dashboard

**All Warehouses Overview:**
```
┌────────────────────────────────────────────────────────┐
│ Warehouse Capacity Summary                             │
├────────────────────────────────────────────────────────┤
│ Central Tobacco Storage - Springfield                  │
│ ├─ 30,000 / 100,000 kg (30% full)                     │
│ ├─ Grade A: 15,000 | B: 12,000 | C: 3,000            │
│ └─ Available: 70,000 kg                               │
├────────────────────────────────────────────────────────┤
│ Northern Distribution - Chicago                        │
│ ├─ 45,000 / 100,000 kg (45% full)                     │
│ ├─ Grade A: 20,000 | B: 18,000 | C: 7,000            │
│ └─ Available: 55,000 kg                               │
├────────────────────────────────────────────────────────┤
│ Western Processing - Denver                            │
│ ├─ 48,000 / 50,000 kg (96% full) ⚠️                   │
│ ├─ Grade A: 25,000 | B: 15,000 | C: 8,000            │
│ └─ Available: 2,000 kg ⚠️ Low Capacity                │
└────────────────────────────────────────────────────────┘

Total System Capacity: 250,000 kg
Total Current Stock: 123,000 kg (49.2% full)
Total Available: 127,000 kg
```

## Field Reference

### Warehouse Record Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `id` | String | Unique warehouse identifier | "warehouse_abc123" |
| `name` | String | Warehouse name (legacy) | "Central Tobacco Storage" |
| `warehouseName` | String | Warehouse name (current) | "Central Tobacco Storage" |
| `managerId` | String | Manager user ID | "user_xyz789" |
| `managerName` | String | Manager full name | "John Manager" |
| `address` | String | Street address | "123 Industrial Park Road" |
| `city` | String | City name | "Springfield" |
| `state` | String | State/province | "Illinois" |
| `zipCode` | String | Postal code | "62701" |
| `fullAddress` | String | Complete address | "123 Industrial Park Road, Springfield, IL 62701" |
| `maxCapacityKg` | Number | Maximum capacity in kg | 100000 |
| `currentStockKg` | Number | Current total stock in kg | 30000 |
| `gradeAStockKg` | Number | Grade A stock in kg | 15000 |
| `gradeBStockKg` | Number | Grade B stock in kg | 12000 |
| `gradeCStockKg` | Number | Grade C stock in kg | 3000 |
| `capacity` | Number | Legacy capacity field | 100000 |
| `currentStock` | Number | Legacy stock field | 30000 |
| `warehouseType` | String | Type of warehouse | "climate-controlled" |
| `facilities` | String | Available facilities | "Loading docks, forklifts" |
| `certifications` | String | Certifications held | "ISO 9001, GMP" |
| `status` | String | Active status | "active" |

### Stock Movement Record Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `id` | String | Movement ID | "movement_xyz789" |
| `warehouseId` | String | Warehouse ID | "warehouse_abc123" |
| `warehouseName` | String | Warehouse name | "Central Tobacco Storage" |
| `type` | String | Movement type | "in" or "out" |
| `weightKg` | Number | Weight moved | 5000 |
| `qualityGrade` | String | Tobacco grade | "Grade A" |
| `batchId` | String | Related batch | "BATCH-169...ABC123" |
| `notes` | String | Movement notes | "Automatic stock in from batch delivery" |
| `recordedBy` | String | User ID who recorded | "driver_id" |
| `recordedByName` | String | User name | "John Driver" |
| `timestamp` | String | ISO timestamp | "2025-11-15T10:00:00Z" |
| `balanceAfter` | Number | Stock after movement | 30000 |

## Capacity Alerts & Warnings

### Frontend Warnings

**Low Capacity Warning (< 20% available):**
```
⚠️ WARNING: Central Tobacco Storage is at 85% capacity
Only 15,000 kg remaining
```

**Insufficient Capacity Error:**
```
❌ ERROR: Cannot select Western Processing Facility
Batch weight: 5,000 kg
Available capacity: 2,000 kg
Shortage: 3,000 kg
```

**No Warehouses Available:**
```
ℹ️ No warehouses with available capacity
Please select manual delivery or wait for stock clearance
```

### Backend Validation

**Batch Creation Validation:**
```typescript
// Check warehouse capacity before creating batch
if (warehouseId) {
  const warehouse = await kv.get(`warehouse:${warehouseId}`);
  const availableCapacity = warehouse.maxCapacityKg - warehouse.currentStockKg;
  
  if (batchWeight > availableCapacity) {
    return c.json({ 
      error: 'Insufficient warehouse capacity',
      available: availableCapacity,
      required: batchWeight,
      shortage: batchWeight - availableCapacity
    }, 400);
  }
}
```

## API Endpoints

### GET /warehouses

**Purpose:** Get all active warehouses with capacity information

**Response:**
```json
{
  "warehouses": [
    {
      "id": "warehouse_abc123",
      "warehouseName": "Central Tobacco Storage",
      "city": "Springfield",
      "state": "Illinois",
      "fullAddress": "123 Industrial Park Road, Springfield, IL 62701",
      "maxCapacityKg": 100000,
      "currentStockKg": 30000,
      "gradeAStockKg": 15000,
      "gradeBStockKg": 12000,
      "gradeCStockKg": 3000,
      "status": "active",
      "warehouseType": "climate-controlled",
      "facilities": "Loading docks, forklifts, temperature control"
    }
  ]
}
```

### POST /procure-batch

**Purpose:** Create batch with warehouse assignment

**Request:**
```json
{
  "requestId": "request_id",
  "weight": 5000,
  "pricePerKg": 150,
  "gradeQuality": "Grade A",
  "destination": "Central Tobacco Storage",
  "warehouseId": "warehouse_abc123"
}
```

**Validation:**
- ✅ Warehouse exists
- ✅ Warehouse is active
- ✅ Sufficient capacity available
- ✅ Batch weight > 0

### POST /batches/:id/confirm-delivery

**Purpose:** Confirm delivery and update warehouse stock

**Request:**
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
  "warehouseStockUpdated": true,
  "newStock": {
    "total": 30000,
    "gradeA": 15000,
    "gradeB": 12000,
    "gradeC": 3000
  }
}
```

## Testing Scenarios

### Scenario 1: Normal Batch Delivery
```
Given:
  - Warehouse: Central Tobacco Storage
  - Capacity: 100,000 kg
  - Current Stock: 25,000 kg
  - Available: 75,000 kg
  
When:
  - Technician creates batch: 5,000 kg Grade A
  - Selects Central Tobacco Storage
  - Driver delivers batch

Then:
  - ✅ Warehouse accepts batch
  - ✅ Total stock: 30,000 kg
  - ✅ Grade A stock: +5,000 kg
  - ✅ Available: 70,000 kg
```

### Scenario 2: Insufficient Capacity
```
Given:
  - Warehouse: Western Processing
  - Capacity: 50,000 kg
  - Current Stock: 48,000 kg
  - Available: 2,000 kg
  
When:
  - Technician creates batch: 5,000 kg
  - Tries to select Western Processing

Then:
  - ❌ Warehouse disabled in dropdown
  - ❌ Error shown: "Insufficient capacity"
  - ℹ️ Suggests other warehouses
```

### Scenario 3: Multiple Deliveries
```
Given:
  - Warehouse: Northern Distribution
  - Capacity: 100,000 kg
  - Current Stock: 40,000 kg

Delivery 1: 3,000 kg Grade A
  → Stock: 43,000 kg, Grade A: +3,000
  
Delivery 2: 4,000 kg Grade B
  → Stock: 47,000 kg, Grade B: +4,000
  
Delivery 3: 2,000 kg Grade C
  → Stock: 49,000 kg, Grade C: +2,000

Result:
  - Total: 49,000 kg (49% full)
  - Available: 51,000 kg
  - All grades tracked accurately
```

## Benefits

✅ **Smart Capacity Management** - Never overfill warehouses
✅ **Real-time Validation** - Instant feedback on capacity
✅ **Automatic Stock Tracking** - No manual data entry
✅ **Grade-Level Visibility** - Know exactly what you have
✅ **Location Information** - Full address tracking
✅ **Capacity Forecasting** - See space availability at a glance
✅ **Intelligent Filtering** - Only show suitable warehouses
✅ **Complete Audit Trail** - Every movement tracked
✅ **Multi-warehouse Support** - Manage unlimited warehouses

## What's Next (Future Enhancements)

1. **Capacity Alerts**
   - Email notifications when warehouse reaches 80% capacity
   - SMS alerts for critical capacity levels

2. **Predictive Analytics**
   - Forecast when warehouse will be full
   - Suggest optimal batch distribution

3. **Load Balancing**
   - Auto-suggest warehouse based on proximity and capacity
   - Optimize delivery routes

4. **Stock Aging Reports**
   - Track how long tobacco has been in storage
   - Quality degradation monitoring

5. **Warehouse Transfer**
   - Move stock between warehouses
   - Balance capacity across network

6. **Dynamic Pricing**
   - Storage fees based on duration
   - Premium for climate-controlled storage

---

**Status:** ✅ PRODUCTION READY

**Last Updated:** November 15, 2025

**Documentation:** Complete with examples, API reference, and testing scenarios
