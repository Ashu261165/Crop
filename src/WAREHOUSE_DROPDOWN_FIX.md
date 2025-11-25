# Warehouse Dropdown Fix - Complete

## Problem
When Admin creates a batch in the Procurement System, the warehouse dropdown was empty because:
1. Warehouses are created as user accounts with `role: "warehouse"`
2. The `/warehouses` endpoint was only looking for `warehouse:` prefix in KV store
3. The two sources were not being combined

## Solution

### 1. Updated GET /warehouses Endpoint
**File**: `/supabase/functions/server/index.tsx`

The endpoint now fetches warehouses from TWO sources:

```typescript
// Fetch both warehouse records AND user accounts with role "warehouse"
const warehouseRecords = await kv.getByPrefix('warehouse:');
const allUsers = await kv.getByPrefix('user:');
const warehouseUsers = allUsers.filter(user => user.role === 'warehouse' && user.status === 'active');
```

Then combines them into a unified list with proper field mapping.

### 2. Added "warehouse" Role Support
**File**: `/supabase/functions/server/index.tsx`

Updated the approve-user endpoint to:
- Accept "warehouse" as a valid role
- Add warehouse-specific fields when approving warehouse users:
  - `capacityKg` / `maxCapacityKg`
  - `currentStockKg`
  - `gradeAStockKg`, `gradeBStockKg`, `gradeCStockKg`
  - `warehouseName`, `warehouseCode`
  - Location fields: `city`, `state`, `district`, `country`

### 3. Warehouse Creation Paths

There are now THREE ways to create warehouses:

#### Path 1: Warehouse Facility Registration
1. User selects "Register as Warehouse" on login page
2. Fills `WarehouseRegisterForm` with facility details
3. Stored as `pending_warehouse:{email}`
4. Admin approves via `/approve-warehouse`
5. Creates:
   - Warehouse Manager user (`user:{userId}` with role `warehouse_manager`)
   - Warehouse record (`warehouse:{warehouseId}`)

#### Path 2: General Registration as Warehouse
1. User registers with general registration form
2. Admin approves and selects "warehouse" role
3. Creates user with `role: "warehouse"` and warehouse fields
4. Stored as `user:{userId}` with all warehouse properties

#### Path 3: Auto-created for Warehouse Manager
1. User registers as Warehouse Manager
2. Admin approves as `warehouse_manager` role
3. Automatically creates:
   - User with `role: "warehouse_manager"`
   - Associated warehouse record

## Field Mapping

The warehouse dropdown now properly maps fields from both sources:

| Frontend Field | Warehouse Record | Warehouse User |
|---------------|------------------|----------------|
| id | wh.id | user.id |
| warehouseName | wh.name | user.fullName / user.warehouseName |
| warehouseCode | wh.code | user.warehouseCode |
| address | wh.address | user.address |
| maxCapacityKg | wh.capacity | user.capacityKg / user.maxCapacityKg |
| currentStockKg | wh.currentStock | user.currentStockKg |
| gradeAStockKg | wh.gradeAStockKg | user.gradeAStockKg |
| gradeBStockKg | wh.gradeBStockKg | user.gradeBStockKg |
| gradeCStockKg | wh.gradeCStockKg | user.gradeCStockKg |

## Testing Steps

### 1. Create Test Warehouses

#### Option A: Via Warehouse Registration Form
1. Go to Login page
2. Click "Register as Warehouse"
3. Fill in warehouse details:
   - Warehouse Name: "Central Tobacco Storage"
   - Manager Name: "John Manager"
   - Email: "warehouse1@test.com"
   - Phone: "+1234567890"
   - Address: "123 Storage St"
   - City: "Harare"
   - State: "Harare Province"
   - Capacity: 100000 (kg)
4. Submit registration
5. Login as Admin
6. Approve the warehouse in Pending Registrations

#### Option B: Via General Registration
1. Register user normally
2. Admin approves and selects "warehouse" role from dropdown
3. User becomes a warehouse facility

### 2. Verify Warehouse Appears in Dropdown

1. Login as Admin
2. Go to Procurement System
3. Click "Create Procurement Request" (as farmer)
4. After request is created, click "Procure Batch"
5. Fill in batch details
6. Check the "Select Warehouse" dropdown
7. **Expected**: All active warehouses appear with:
   - Warehouse name
   - Available capacity
   - Current utilization

### 3. Test Capacity Validation

1. In the batch creation form, enter weight (e.g., 5000 kg)
2. Try to select a warehouse
3. **Expected**: Warehouses with insufficient capacity are disabled
4. Hover over disabled warehouse to see capacity message
5. Select a warehouse with sufficient capacity
6. Submit batch creation
7. **Expected**: Batch is created with warehouse assigned

## API Response Example

### GET /warehouses

```json
{
  "warehouses": [
    {
      "id": "1699123456789_abc123",
      "warehouseId": "1699123456789_abc123",
      "warehouseName": "Central Tobacco Storage",
      "warehouseCode": "WH-001",
      "address": "123 Storage St, Harare",
      "city": "Harare",
      "state": "Harare Province",
      "maxCapacityKg": 100000,
      "currentStockKg": 25000,
      "gradeAStockKg": 10000,
      "gradeBStockKg": 12000,
      "gradeCStockKg": 3000,
      "status": "active",
      "createdAt": "2025-11-15T10:00:00Z",
      "source": "warehouse_record"
    },
    {
      "id": "1699123456790_def456",
      "warehouseId": "1699123456790_def456",
      "warehouseName": "Northern Storage Facility",
      "warehouseCode": "WH-def456",
      "address": "456 Warehouse Ave, Bulawayo",
      "city": "Bulawayo",
      "state": "Bulawayo Province",
      "maxCapacityKg": 75000,
      "currentStockKg": 15000,
      "gradeAStockKg": 5000,
      "gradeBStockKg": 8000,
      "gradeCStockKg": 2000,
      "status": "active",
      "createdAt": "2025-11-15T11:00:00Z",
      "source": "warehouse_user"
    }
  ]
}
```

## Frontend Implementation

The `ProcurementSystem.tsx` component already has proper warehouse dropdown implementation:

```typescript
// Line 145-149
const [requestsData, batchesData, warehousesData] = await Promise.all([
  apiRequest('/procurement-requests'),
  apiRequest('/batches'),
  apiRequest('/warehouses').catch(() => ({ warehouses: [] }))
]);

// Line 862-896
<Select
  value={procureForm.warehouseId || undefined}
  onValueChange={(value) => {
    const procuredWeight = parseFloat(procureForm.weight);
    if (procuredWeight && value) {
      const selectedWarehouse = warehouses.find(w => w.id === value);
      if (selectedWarehouse) {
        const availableCapacity = selectedWarehouse.maxCapacityKg - selectedWarehouse.currentStockKg;
        if (availableCapacity < procuredWeight) {
          toast.error(`Warehouse capacity insufficient`);
          return;
        }
      }
    }
    setProcureForm({ ...procureForm, warehouseId: value });
  }}
>
```

## Status: ✅ COMPLETE

All warehouse sources are now properly combined and available in the dropdown when creating batches.

## Next Steps (Optional Enhancements)

1. **Add Warehouse Search**: Filter dropdown by name, code, or location
2. **Show Warehouse Details on Hover**: Display full capacity info in tooltip
3. **Sort Options**: Sort by name, capacity, or utilization
4. **Warehouse Status Indicators**: Visual indicators for capacity levels (green/yellow/red)
5. **Recent Warehouses**: Show recently used warehouses at the top

---

**Last Updated**: November 15, 2025  
**Status**: Production Ready
