# Quality Grading System - Complete Implementation

## Overview
The CropTrace360 warehouse management system now includes automatic quality grade segregation for tobacco batches. Stock is automatically separated into three quality grades (A, B, C) when received at warehouses.

## How It Works

### 1. **Batch Creation (Technician)**
When technicians create a batch in the Procurement System, they select a quality grade:
- **Grade A (Premium)** - Highest quality tobacco
- **Grade B (Standard)** - Standard quality tobacco  
- **Grade C (Economy)** - Economy grade tobacco

This grade is permanently assigned to the batch and travels with it through the entire system.

### 2. **Automatic Segregation at Warehouse**
When a batch is delivered to a warehouse (Stock In operation):
- The system automatically reads the quality grade from the batch
- Updates the warehouse's total stock
- **Segregates the stock** by adding to the appropriate grade counter:
  - `gradeAStockKg` for Grade A batches
  - `gradeBStockKg` for Grade B batches
  - `gradeCStockKg` for Grade C batches

### 3. **Stock Out Operations**
When removing stock from warehouse (Stock Out):
- Warehouse managers can **optionally** specify which quality grade to remove
- If specified, the system checks grade-specific stock levels
- Deducts from both total stock and the specific grade stock
- If not specified, only total stock is reduced

## User Interface Features

### Warehouse Manager Dashboard

#### Dashboard Overview Tab
- **Quality Grade Overview Card**: Shows total stock across all warehouses by grade
  - Grade A stock with percentage of total
  - Grade B stock with percentage of total
  - Grade C stock with percentage of total
  - Color-coded (Green for A, Blue for B, Orange for C)

#### Warehouses Tab
Each warehouse card displays:
- Total current stock
- **Stock by Quality Grade** breakdown:
  - Grade A (Premium) in green
  - Grade B (Standard) in blue
  - Grade C (Economy) in orange
- Max capacity and utilization

#### Stock Management Tab
- Stock movements table shows quality grade badges for each transaction
- Color-coded by grade (A=green, B=blue, C=orange)

#### Deliveries Tab
- Quality Grade column shows the grade of each incoming batch
- Helps warehouse managers prepare for incoming stock segregation

### Stock Out Form
- Optional "Quality Grade" dropdown
- Allows selecting which grade to remove from inventory
- Validates that sufficient stock of that grade exists
- Helpful text: "Specify which quality grade to remove from stock"

## Backend Implementation

### Database Structure
Warehouses now track:
```typescript
{
  currentStockKg: number,        // Total stock
  gradeAStockKg: number,         // Grade A stock
  gradeBStockKg: number,         // Grade B stock
  gradeCStockKg: number,         // Grade C stock
  maxCapacityKg: number,
  // ... other fields
}
```

### Stock Movements
Each stock movement records:
```typescript
{
  type: 'in' | 'out',
  weightKg: number,
  qualityGrade: 'A' | 'B' | 'C' | 'Not specified',
  warehouseId: string,
  batchId?: string,
  // ... other fields
}
```

### API Endpoints Enhanced

#### POST `/stock/in`
- Automatically reads `gradeQuality` from linked batch
- Updates both total stock and grade-specific stock
- Records quality grade in stock movement

#### POST `/stock/out`
- Accepts optional `qualityGrade` parameter
- Validates grade-specific stock if specified
- Updates both total stock and grade-specific stock
- Records quality grade in stock movement

#### GET `/warehouses`
- Returns warehouses with grade stock fields
- Includes backward compatibility (initializes missing fields to 0)

#### GET `/warehouse-manager-dashboard`
- Returns summary with total stock by grade across all warehouses
- Includes grade breakdown for each warehouse

## Usage Example

### Scenario: Tobacco Procurement to Warehouse
1. **Farmer** creates procurement request for 500kg tobacco
2. **Technician** procures the tobacco and creates batch:
   - Weight: 500kg
   - Quality Grade: **Grade A (Premium)**
   - Assigns to driver
3. **Driver** picks up and delivers to warehouse
4. **Warehouse Manager** receives delivery (Stock In):
   - System reads Grade A from batch automatically
   - Warehouse total stock: +500kg
   - **Warehouse Grade A stock: +500kg**
   - Grade B stock: unchanged
   - Grade C stock: unchanged
5. Later, **Warehouse Manager** ships 200kg (Stock Out):
   - Selects Quality Grade: **Grade A**
   - Warehouse total stock: -200kg
   - **Warehouse Grade A stock: -200kg**
   - Remaining: 300kg total (300kg Grade A, 0kg Grade B, 0kg Grade C)

## Benefits

1. **Inventory Precision**: Track exactly how much of each quality grade is stored
2. **Better Planning**: Know quality distribution across warehouses
3. **Quality Control**: Ensure customers receive the grade they ordered
4. **Traceability**: Complete history of quality grades through stock movements
5. **Automated**: No manual classification needed - uses batch quality from procurement

## Backward Compatibility

- Existing warehouses automatically get grade fields initialized to 0
- Old stock movements without grades show "Not specified"
- System remains fully functional for warehouses created before this feature

## Color Coding

Consistent throughout the UI:
- 🟢 **Grade A** = Green (Premium quality)
- 🔵 **Grade B** = Blue (Standard quality)  
- 🟠 **Grade C** = Orange (Economy quality)

---

## Implementation Complete ✅

All components updated:
- ✅ Backend API endpoints
- ✅ Warehouse data structure
- ✅ Stock In/Out operations
- ✅ Warehouse Manager Dashboard UI
- ✅ Stock movements tracking
- ✅ Deliveries display
- ✅ Dashboard summary with grade totals
- ✅ Quality grade breakdown per warehouse
- ✅ Backward compatibility for existing data
