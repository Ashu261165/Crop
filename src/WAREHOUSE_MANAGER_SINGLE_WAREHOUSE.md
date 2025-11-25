# Warehouse Manager Dashboard - Single Warehouse System

## Overview
The Warehouse Manager Dashboard has been completely redesigned to focus on managing a **SINGLE warehouse** rather than multiple warehouses. Each warehouse manager who registers becomes a user with warehouse-specific details and can only manage their own facility.

## Key Changes

### 1. **Dashboard Redesign**
The dashboard now shows warehouse-specific information for the logged-in warehouse manager:

- **My Warehouse Overview**: Personal warehouse details, capacity, and current stock
- **Single Warehouse Focus**: All metrics relate to ONE warehouse only
- **Warehouse-Specific Navigation**: Tabs for managing the specific warehouse facility

### 2. **New Features**

#### Dashboard Tab (Overview)
- **Warehouse Information Card**: Displays warehouse name, type, location, and manager details
- **Summary Metrics**:
  - Current Stock
  - Capacity Usage (with visual progress bar)
  - Pending Deliveries
  - Total Deliveries Received
- **Quality Grade Breakdown**: Shows stock distribution across Grade A, B, and C
- **Capacity Utilization**: Visual representation with warning alerts at 90%+ capacity
- **Quick Actions**: Direct buttons to receive or dispatch stock
- **Recent Activity**: Latest stock movements and incoming deliveries
- **Warehouse Information**: Facility details, certifications, and contact info

#### Stock Management Tab
- **Current Stock Overview**: Total stock with grade-specific breakdown
- **Stock Statistics**:
  - Total Stock In (lifetime)
  - Total Stock Out (lifetime)
  - Average Daily Movement
- **Receive Stock**: Record incoming tobacco with quality grading
- **Dispatch Stock**: Record outgoing tobacco with destination tracking

#### Incoming Deliveries Tab
- **Pending Deliveries**: Shipments en route to the warehouse
- **Delivered Stock**: Recently received shipments
- Displays batch ID, farmer, weight, status, and delivery date

#### Stock Movements Tab
- **Complete Transaction History**: All stock in/out records
- Displays:
  - Movement type (in/out)
  - Weight
  - Quality grade
  - Batch ID or destination
  - Recorded by (user)
  - Timestamp
  - Balance after transaction

#### Reports Tab
- **Performance Summary**: Key metrics and statistics
- **Current Status**: Real-time warehouse status
- **Quality Distribution**: Visual breakdown of stock by grade

### 3. **Stock Operations**

#### Receive Stock (Stock In)
- Record batch ID (optional)
- Specify weight in kg
- Select quality grade (A, B, or C)
- Add notes
- System validates against available capacity
- Automatically updates grade-specific stock levels
- Records transaction in movement history

#### Dispatch Stock (Stock Out)
- Specify weight in kg
- Select quality grade (A, B, or C)
- Enter destination (required)
- Add notes
- System validates against available stock and grade-specific quantities
- Automatically updates stock levels
- Records transaction in movement history

### 4. **Server Endpoints**

#### New Warehouse-Specific Endpoints:

**GET /warehouse/my-warehouse**
- Returns details of the logged-in warehouse manager's warehouse
- Includes capacity, current stock, grade breakdown, facilities, certifications

**GET /warehouse/my-stats**
- Returns statistics for the warehouse:
  - Total deliveries received
  - Total stock in/out
  - Current utilization percentage
  - Movements today
  - Pending deliveries
  - Average daily movement

**GET /warehouse/my-movements**
- Returns all stock movements for the warehouse
- Sorted by timestamp (newest first)

**GET /warehouse/my-deliveries**
- Returns all deliveries destined for the warehouse
- Includes pending and delivered shipments

**POST /warehouse/stock-in**
- Records incoming stock
- Validates capacity
- Updates total and grade-specific stock
- Creates movement record

**POST /warehouse/stock-out**
- Records outgoing stock
- Validates stock availability and grade-specific quantities
- Updates total and grade-specific stock
- Requires destination
- Creates movement record

### 5. **Key Differences from Multi-Warehouse System**

| Feature | Old (Multi-Warehouse) | New (Single Warehouse) |
|---------|----------------------|------------------------|
| **Scope** | Manages multiple warehouses | Manages ONE warehouse |
| **View** | System-wide overview | Warehouse-specific view |
| **Create Warehouse** | Can create new warehouses | Cannot create warehouses (registered at signup) |
| **User Role** | Warehouse Manager (admin-like) | Warehouse Manager (facility-specific) |
| **Dashboard** | Shows all warehouses | Shows my warehouse only |
| **Stock** | Aggregated across all | Specific to my warehouse |
| **Deliveries** | All deliveries | Deliveries to my warehouse |
| **Reports** | System-wide | Warehouse-specific |

### 6. **Data Structure**

When a warehouse registers, they become a user with these additional fields:
```typescript
{
  id: string,
  role: 'warehouse_manager',
  warehouseName: string,
  managerName: string,
  email: string,
  phoneNumber: string,
  address: string,
  city: string,
  state: string,
  zipCode: string,
  capacity: number,
  currentStock: number,
  gradeAStock: number,
  gradeBStock: number,
  gradeCStock: number,
  warehouseType: string,
  facilities: string,
  certifications: string,
  status: 'active' | 'inactive',
  createdAt: string
}
```

### 7. **Quality Grading System**

The warehouse tracks three quality grades:
- **Grade A (Premium)**: Highest quality tobacco
- **Grade B (Standard)**: Medium quality tobacco
- **Grade C (Economy)**: Lower quality tobacco

Each grade is tracked separately to ensure accurate inventory management.

### 8. **Validation & Safety**

**Capacity Validation:**
- Stock-in operations check available capacity
- Prevents over-capacity storage
- Shows clear error messages

**Stock Validation:**
- Stock-out operations check available stock
- Validates grade-specific quantities
- Prevents negative stock levels
- Requires destination for all dispatches

### 9. **User Interface**

**Sidebar Navigation:**
- Fixed left sidebar (264px wide)
- Purple color theme
- Mobile-responsive with hamburger menu
- Active state highlighting
- Integrated profile and logout

**Dashboard Cards:**
- Color-coded metrics (purple, green, blue, orange)
- Visual progress bars
- Warning alerts for near-capacity
- Badge indicators for status and grades

**Dialogs:**
- Stock In: Modal form with batch ID, weight, grade, notes
- Stock Out: Modal form with weight, grade, destination, notes

## Testing the System

### 1. Register a Warehouse
- Go to registration page
- Select "Warehouse" registration
- Fill in warehouse details
- Wait for admin approval

### 2. Login as Warehouse Manager
- Use warehouse email and password
- Access warehouse-specific dashboard

### 3. Receive Stock
- Click "Receive Stock" button
- Enter batch ID (optional), weight, quality grade
- Submit to record incoming stock
- Verify stock levels update correctly

### 4. Dispatch Stock
- Click "Dispatch Stock" button
- Enter weight, quality grade, destination
- Submit to record outgoing stock
- Verify stock levels decrease correctly

### 5. View Reports
- Check stock movements history
- Review incoming deliveries
- Analyze performance metrics

## Benefits

1. **Role-Specific Access**: Each warehouse manager sees only their facility
2. **Simplified Interface**: Focused on single warehouse operations
3. **Real-Time Updates**: Stock levels update immediately
4. **Quality Tracking**: Separate tracking for different tobacco grades
5. **Complete Audit Trail**: All movements recorded with timestamp and user
6. **Capacity Management**: Visual warnings and validation
7. **Performance Metrics**: Warehouse-specific analytics and reports

## Next Steps

1. **Test Warehouse Registration**: Register a new warehouse and verify approval workflow
2. **Test Stock Operations**: Perform stock in/out operations
3. **Monitor Performance**: Review statistics and reports
4. **Add Notifications**: Implement alerts for low stock, near-capacity, etc.
5. **Enhance Reporting**: Add charts and graphs for better visualization
