# Warehouse Stock Update Flow - Visual Diagram

## 🔄 Complete Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     STEP 1: BATCH CREATION                          │
│                        (Technician)                                  │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Technician creates     │
                    │  procurement batch      │
                    │                         │
                    │  Input:                 │
                    │  • Weight: 500 kg       │
                    │  • Grade: A             │
                    │  • Warehouse: Aswini    │
                    └─────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Server: /procure-batch │
                    │                         │
                    │  Creates batch with:    │
                    │  • batchId             │
                    │  • weight: 500         │
                    │  • gradeQuality: "A"   │
                    │  • warehouseId: "u123" │
                    │  • warehouseName:      │
                    │    "Aswini's Warehouse"│
                    └─────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Stored in database:    │
                    │  batch:batch_id         │
                    │                         │
                    │  Status: ready_for_     │
                    │          shipment       │
                    └─────────────────────────┘
                                  │
                                  │
┌─────────────────────────────────────────────────────────────────────┐
│                     STEP 2: BATCH ASSIGNMENT                         │
│                         (Driver)                                     │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Driver accepts batch   │
                    └─────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Server creates:        │
                    │  batch_assignment:      │
                    │  • batchId             │
                    │  • driverId            │
                    │  • status: assigned    │
                    └─────────────────────────┘
                                  │
                                  │
┌─────────────────────────────────────────────────────────────────────┐
│                     STEP 3: BATCH PICKUP                            │
│                         (Driver)                                     │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Driver marks picked up │
                    └─────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Server updates:        │
                    │  • assignment.status:   │
                    │    "picked_up"          │
                    │  • batch.status:        │
                    │    "in_transit"         │
                    └─────────────────────────┘
                                  │
                                  │
┌─────────────────────────────────────────────────────────────────────┐
│                  STEP 4: BATCH DELIVERY ⭐                          │
│                      (Driver)                                        │
│                 *** WAREHOUSE UPDATE HAPPENS HERE ***                │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │  Driver marks delivered │
                    └─────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Server: /batches/:batchId/deliver            │
        │                                                │
        │  1. Update assignment status → "delivered"    │
        │  2. Update batch status → "delivered"         │
        │  3. Check if batch.warehouseId exists         │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  IF warehouseId EXISTS:                       │
        │                                                │
        │  Step A: Look up warehouse user               │
        │    warehouse = kv.get(`user:${warehouseId}`)  │
        │                                                │
        │  Step B: Verify warehouse is active           │
        │    if (warehouse.role === 'warehouse' &&      │
        │        warehouse.status === 'active')         │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  WAREHOUSE STOCK UPDATE:                      │
        │                                                │
        │  1. Calculate new total stock:                │
        │     newStock = currentStock + batch.weight    │
        │     Example: 1000 + 500 = 1500 kg             │
        │                                                │
        │  2. Update total stock:                       │
        │     warehouse.currentStockKg = 1500           │
        │                                                │
        │  3. Update grade-specific stock:              │
        │     If gradeQuality = "A":                    │
        │       warehouse.gradeAStockKg += 500          │
        │     If gradeQuality = "B":                    │
        │       warehouse.gradeBStockKg += 500          │
        │     If gradeQuality = "C":                    │
        │       warehouse.gradeCStockKg += 500          │
        │                                                │
        │  4. Save updated warehouse:                   │
        │     kv.set(`user:${warehouseId}`, warehouse)  │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  CREATE STOCK MOVEMENT RECORD:                │
        │                                                │
        │  stock_movement:warehouseId:movementId        │
        │  {                                             │
        │    type: "in",                                 │
        │    weightKg: 500,                              │
        │    qualityGrade: "A",                          │
        │    batchId: "BATCH-XXX",                       │
        │    warehouseId: "user_123",                    │
        │    balanceAfter: 1500,                         │
        │    timestamp: "2025-11-15T..."                 │
        │  }                                             │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  SEND NOTIFICATIONS:                          │
        │                                                │
        │  • To Warehouse User:                         │
        │    "500kg (Grade A) delivered"                │
        │                                                │
        │  • To Warehouse Managers:                     │
        │    "Stock received at Aswini's Warehouse"     │
        │                                                │
        │  • To Farmer:                                 │
        │    "Batch delivered to warehouse"             │
        │                                                │
        │  • To Technician:                             │
        │    "Batch delivered successfully"             │
        └───────────────────────────────────────────────┘
                                  │
                                  │
┌─────────────────────────────────────────────────────────────────────┐
│                 STEP 5: WAREHOUSE DASHBOARD UPDATE                   │
│                      (Warehouse User)                                │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Option A: Manual Page Load/Refresh           │
        │  ────────────────────────────────────────────  │
        │  User navigates to Profile tab                 │
        └───────────────────────────────────────────────┘
                                  │
                         OR       │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Option B: Auto-Refresh (Every 30 seconds)     │
        │  ────────────────────────────────────────────  │
        │  useEffect with setInterval runs:              │
        │  loadProfile() every 30000ms                   │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Frontend: /warehouse/profile/:userId          │
        │                                                │
        │  Fetches warehouse profile data                │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Server: /warehouse/profile/:userId            │
        │                                                │
        │  1. Get warehouse user:                        │
        │     user = kv.get(`user:${userId}`)            │
        │                                                │
        │  2. Get all batches delivered to warehouse:    │
        │     batches = all batches where                │
        │       warehouseId === userId &&                │
        │       status === 'delivered'                   │
        │                                                │
        │  3. Get all stock movements:                   │
        │     movements = all stock_movement where       │
        │       warehouseId === userId                   │
        │                                                │
        │  4. Calculate statistics:                      │
        │     totalStockIn = sum of 'in' movements       │
        │     totalStockOut = sum of 'out' movements     │
        │     currentStock = user.currentStockKg         │
        │     gradeAStock = user.gradeAStockKg           │
        │     gradeBStock = user.gradeBStockKg           │
        │     gradeCStock = user.gradeCStockKg           │
        │     totalReceived = count of delivered batches │
        │                                                │
        │  5. Return complete profile with stats         │
        └───────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────┐
        │  Frontend Updates UI:                          │
        │                                                │
        │  📊 Statistics Cards Update:                   │
        │  ┌──────────────────────────────────┐         │
        │  │ Total Capacity    : 10,000 kg    │         │
        │  │ Current Stock     : 1,500 kg ⬆️  │         │
        │  │ Total Stock In    : 2,000 kg ⬆️  │         │
        │  │ Total Stock Out   : 500 kg       │         │
        │  └──────────────────────────────────┘         │
        │                                                │
        │  🎨 Grade-Specific Cards:                      │
        │  ┌──────────────────────────────────┐         │
        │  │ 🟢 Grade A Stock  : 800 kg ⬆️    │         │
        │  │ 🔵 Grade B Stock  : 500 kg       │         │
        │  │ 🟠 Grade C Stock  : 200 kg       │         │
        │  └──────────────────────────────────┘         │
        │                                                │
        │  📦 Delivery Counts:                           │
        │  ┌──────────────────────────────────┐         │
        │  │ Total Received    : 4 batches ⬆️ │         │
        │  │ Total Dispatched  : 1 batch      │         │
        │  └──────────────────────────────────┘         │
        └───────────────────────────────────────────────┘
                                  │
                                  │
                         ✅ COMPLETE!


═══════════════════════════════════════════════════════════════════════
                        KEY DATA STRUCTURES
═══════════════════════════════════════════════════════════════════════

📦 Batch Record (batch:batch_id):
{
  id: "batch_xxx",
  batchId: "BATCH-1234567890-ABCD",
  weight: 500,
  gradeQuality: "A",
  warehouseId: "user_aswini_123",      ← Links to warehouse
  warehouseName: "Aswini's Warehouse",
  status: "delivered",
  farmerId: "farmer_xxx",
  technicianId: "tech_xxx",
  ...
}

👤 Warehouse User Record (user:user_aswini_123):
{
  id: "user_aswini_123",
  role: "warehouse",
  warehouseName: "Aswini's Warehouse",
  capacity: 10000,
  currentStockKg: 1500,        ← Updated on delivery
  gradeAStockKg: 800,          ← Updated on delivery
  gradeBStockKg: 500,          ← Updated on delivery
  gradeCStockKg: 200,          ← Updated on delivery
  status: "active",
  ...
}

📊 Stock Movement Record (stock_movement:warehouseId:movement_id):
{
  id: "movement_xxx",
  warehouseId: "user_aswini_123",
  type: "in",
  weightKg: 500,
  qualityGrade: "A",
  batchId: "BATCH-1234567890-ABCD",
  balanceAfter: 1500,
  timestamp: "2025-11-15T10:30:00Z",
  recordedBy: "driver_xxx",
  ...
}


═══════════════════════════════════════════════════════════════════════
                         CRITICAL POINTS
═══════════════════════════════════════════════════════════════════════

⚠️  MUST SELECT WAREHOUSE during batch creation!
    If warehouseId is null, stock won't update.

⚠️  Warehouse must be ACTIVE!
    Inactive warehouses won't receive stock updates.

⚠️  User role must be 'warehouse'!
    Not 'warehouse_manager' - that's a different role.

✅  Stock updates happen IMMEDIATELY on delivery
    No delay, no background job needed.

✅  Auto-refresh shows changes within 30 seconds
    Even if page is left open.

✅  Grade tracking is automatic
    Based on batch.gradeQuality field.

✅  All movements are logged
    Full audit trail in stock_movement records.


═══════════════════════════════════════════════════════════════════════
                    TROUBLESHOOTING DECISION TREE
═══════════════════════════════════════════════════════════════════════

Stock not updating?
│
├─ Was warehouse selected during batch creation?
│  ├─ NO → Select warehouse and recreate batch
│  └─ YES → Continue
│
├─ Is warehouse user active?
│  ├─ NO → Activate warehouse user
│  └─ YES → Continue
│
├─ Check console logs for "Warehouse user lookup result"
│  ├─ "Not found" → Check warehouseId in batch
│  └─ "Found" → Continue
│
├─ Check console logs for "Warehouse stock updated"
│  ├─ Missing → Check warehouse.status and role
│  └─ Present → Continue
│
├─ Check frontend auto-refresh
│  ├─ No logs → Check if auto-refresh is working
│  └─ Has logs → Wait 30 seconds for update
│
└─ Check API response
   ├─ Error → Check server logs
   └─ Success → Verify data in response

