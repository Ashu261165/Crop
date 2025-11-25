# Warehouse Capacity Validation Feature

## Overview
Added intelligent warehouse capacity validation during batch creation to prevent technicians from selecting warehouses that cannot accommodate the procured tobacco weight.

## Implementation Details

### What Was Added

#### 1. **Smart Warehouse Filtering**
- **Zero Capacity Warehouses**: Completely hidden from the dropdown
  - If `availableCapacity = 0`, warehouse is not displayed
  
- **Insufficient Capacity Warehouses**: Shown but disabled
  - If `availableCapacity < procuredWeight`, warehouse appears disabled
  - Visual indicators show the warehouse is unavailable
  
- **Sufficient Capacity Warehouses**: Normal and selectable
  - Only these can be selected for batch destination

#### 2. **User Feedback**

**Visual Indicators:**
- Red text for capacity display on insufficient warehouses
- Warning icon (⚠️) with "Insufficient Capacity" label
- Helper text below the dropdown explaining disabled state
- Capacity shown as: `(currentStock/maxCapacity kg)`

**Toast Notification:**
- When clicking on a disabled warehouse option, shows error:
  ```
  "{warehouse_name} warehouse capacity is less than your procured Tobacco Weight"
  ```

#### 3. **Validation Logic**

```typescript
// Available capacity calculation
availableCapacity = maxCapacityKg - currentStockKg

// Filter logic
if (availableCapacity === 0) {
  // Don't show warehouse at all
} else if (availableCapacity < procuredWeight) {
  // Show as disabled with warning
} else {
  // Show as normal selectable option
}
```

#### 4. **Real-time Updates**
- Capacity validation updates dynamically as the technician enters the procured weight
- Warehouses become enabled/disabled automatically based on weight input

## User Experience Flow

### For Technicians Creating Batches:

1. **Enter Procured Weight**: Type actual tobacco weight (e.g., 500 kg)

2. **View Available Warehouses**:
   - Only warehouses with some available capacity are shown
   - Warehouses with zero capacity are hidden

3. **Select Warehouse**:
   - ✅ **Green/Normal**: Sufficient capacity - can select
   - 🚫 **Red/Disabled**: Insufficient capacity - cannot select
   - Visual warning shows exact reason

4. **Attempt Invalid Selection**:
   - If trying to select insufficient warehouse
   - Error toast appears with warehouse name
   - Selection is prevented
   - Must choose different warehouse or reduce weight

## Technical Details

### Files Modified
- `/components/ProcurementSystem.tsx`
  - Updated warehouse selection logic in "Procure Batch Dialog"
  - Added capacity validation in `onValueChange` handler
  - Enhanced visual feedback with conditional styling
  - Added TypeScript interfaces for `warehouseName` and `warehouseId`

### Key Features
- **Performance**: Validation runs in-memory, no API calls
- **Safety**: Backend validation still required as additional layer
- **UX**: Clear feedback prevents user confusion
- **Accessibility**: Disabled state properly communicated

## Benefits

1. **Prevents Errors**: Users can't select warehouses that can't handle the load
2. **Clear Communication**: Visual and text feedback explains why options are disabled
3. **Better Planning**: Users can see capacity status of all warehouses at a glance
4. **Data Integrity**: Ensures warehouse capacity constraints are respected

## Testing Checklist

- [ ] Create batch with weight less than all warehouses - all should be selectable
- [ ] Create batch with weight exceeding some warehouses - those should be disabled
- [ ] Create batch with weight exceeding all warehouses - all should be disabled
- [ ] Try clicking disabled warehouse - should show toast message
- [ ] Warehouses with zero capacity should not appear in dropdown
- [ ] Update weight value - disabled states should update dynamically
- [ ] Successfully select warehouse with sufficient capacity
- [ ] Complete delivery - warehouse stock should update correctly

## Next Steps

Optional enhancements:
1. Sort warehouses by available capacity (highest first)
2. Show recommended warehouse based on location proximity
3. Add "Available: X kg" display for clarity
4. Multi-warehouse split for large batches
5. Capacity forecast based on pending deliveries
