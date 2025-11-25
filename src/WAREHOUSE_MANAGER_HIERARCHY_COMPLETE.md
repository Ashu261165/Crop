# Warehouse Manager Hierarchy System - Complete Implementation

## Overview

The CropTrace360 system now includes a comprehensive warehouse management hierarchy where **Warehouse Managers** can create and manage multiple warehouse facilities under their supervision.

## System Architecture

### Hierarchy Structure

```
Admin
  └── Warehouse Manager (warehouse_manager role)
       ├── Warehouse 1 (warehouse role) - created by warehouse manager
       ├── Warehouse 2 (warehouse role) - created by warehouse manager
       └── Warehouse 3 (warehouse role) - created by warehouse manager
```

### Two Types of Warehouse Managers

1. **Warehouse Manager (warehouse_manager role)**
   - Has their own warehouse facility
   - Can create and manage additional warehouse accounts
   - Registered independently and approved by admin
   - Has full dashboard access with warehouse creation module

2. **Warehouse (warehouse role)**
   - Individual warehouse facility
   - Created either:
     - By warehouse manager (auto-approved)
     - Through public registration (requires admin approval)
   - Can be linked to a parent warehouse manager

## Registration Flow

### Warehouse Manager Registration

1. **User Registration**
   - User fills warehouse registration form at `/register-warehouse`
   - Provides warehouse details, capacity, address, credentials
   - Registration goes to pending state

2. **Admin Approval**
   - Admin reviews pending registration
   - Upon approval, creates:
     - User account with `warehouse_manager` role
     - Associated warehouse record
   - Account becomes active

3. **Warehouse Manager Dashboard Access**
   - Logs in and accesses dashboard
   - Gets navigation tab "My Warehouses"
   - Can manage their own facility + create new warehouses

### Warehouse Creation by Warehouse Manager

1. **Access Creation Module**
   - Warehouse manager navigates to "My Warehouses" tab
   - Clicks "Create Warehouse" button

2. **Fill Warehouse Form**
   - Warehouse Name
   - Email & Phone Number
   - Password (for warehouse login)
   - Address (Street, City, State, ZIP)
   - Storage Capacity (kg)
   - Warehouse Type
   - Facilities & Certifications

3. **Auto-Approved Creation**
   - Warehouse is created instantly (no admin approval needed)
   - Creates:
     - User account with `warehouse` role
     - Warehouse record linked to parent manager
   - Account is immediately active

4. **Parent-Child Linking**
   - `parentManagerId`: ID of warehouse manager who created it
   - `parentManagerName`: Name of warehouse manager
   - `createdBy`: Manager ID
   - `createdByName`: Manager name

## Database Schema

### Warehouse Manager User
```json
{
  "id": "user_id",
  "email": "manager@example.com",
  "role": "warehouse_manager",
  "warehouseId": "warehouse_id",
  "warehouseName": "Main Distribution Center",
  "capacity": 100000,
  "currentStock": 0,
  "status": "active",
  "approvedBy": "admin_id",
  ...
}
```

### Warehouse User (Created by Manager)
```json
{
  "id": "warehouse_user_id",
  "email": "warehouse1@example.com",
  "role": "warehouse",
  "warehouseId": "warehouse_record_id",
  "warehouseName": "North Branch Warehouse",
  "parentManagerId": "manager_user_id",
  "parentManagerName": "Main Distribution Center",
  "createdBy": "manager_user_id",
  "capacity": 50000,
  "currentStock": 0,
  "status": "active",
  ...
}
```

### Warehouse Record
```json
{
  "id": "warehouse_id",
  "name": "North Branch Warehouse",
  "managerId": "warehouse_user_id",
  "parentManagerId": "manager_user_id",
  "parentManagerName": "Main Distribution Center",
  "capacity": 50000,
  "currentStock": 0,
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "status": "active",
  "createdBy": "manager_user_id",
  ...
}
```

## Features Implemented

### Warehouse Manager Dashboard

#### New Navigation Tab: "My Warehouses"
- Added between "Dashboard" and "Incoming Deliveries"
- Shows all warehouses created by this manager
- Real-time updates on warehouse status

#### Warehouse Creation Dialog
- Comprehensive form with all required fields
- Real-time validation
- Password requirements (min 8 characters)
- Email uniqueness check
- Warehouse name uniqueness check (within manager's warehouses)

#### Warehouses Table
Displays for each warehouse:
- Warehouse Name (with icon)
- Email Address
- Location (City, State)
- Storage Capacity
- Current Stock Level
- Utilization Percentage (with visual bar)
- Status Badge
- Creation Date

#### Empty State
- Displayed when no warehouses exist
- Shows helpful icon and message
- Quick "Create First Warehouse" button

### Server Endpoints

#### GET `/warehouse-manager/warehouses`
- **Access**: Warehouse Managers only
- **Purpose**: Fetch all warehouses created by this manager
- **Returns**: Array of managed warehouse details
- **Filters**: By `parentManagerId` matching current user

#### POST `/warehouse-manager/create-warehouse`
- **Access**: Warehouse Managers only
- **Purpose**: Create new warehouse under management
- **Validation**:
  - Required fields check
  - Email format validation
  - Password length (min 8 chars)
  - Capacity validation (positive number)
  - Email uniqueness check
  - Warehouse name uniqueness (per manager)
- **Creates**:
  - Warehouse user account (role: warehouse)
  - Warehouse record
  - Activity feed entry
- **Auto-approved**: No admin approval required

## Integration Points

### Technician Batch Creation
- Warehouse dropdown shows all active warehouses
- Includes both:
  - Warehouses from warehouse_manager role users
  - Warehouses from warehouse role users
  - Warehouses created by warehouse managers
- Filters by `role IN ('warehouse', 'warehouse_manager')` and `status = 'active'`

### Driver Delivery
- Can deliver to any active warehouse
- Stock updates work for both:
  - warehouse_manager role users
  - warehouse role users
- Automatic stock increment on delivery completion

### Warehouse Visibility
All warehouse lists (technician, driver, admin) show:
- Self-registered warehouses (approved by admin)
- Warehouses created by warehouse managers (auto-approved)
- Properly filtered and formatted for display

## User Experience Flow

### Example Scenario

1. **Day 1: Warehouse Manager Registration**
   - "Central Distribution LLC" registers as warehouse
   - Provides 100,000 kg capacity
   - Admin approves → becomes warehouse_manager

2. **Day 2: Manager Creates Regional Warehouses**
   - Logs into dashboard
   - Navigates to "My Warehouses"
   - Creates 3 regional warehouses:
     - North Branch (50,000 kg capacity)
     - South Branch (40,000 kg capacity)
     - East Branch (30,000 kg capacity)
   - All 3 are instantly active and available

3. **Day 3: Technician Creates Batch**
   - Technician procures tobacco from farmer
   - Sees warehouse dropdown with 4 options:
     - Central Distribution LLC (manager's own warehouse)
     - North Branch
     - South Branch
     - East Branch
   - Selects "North Branch" as destination

4. **Day 4: Driver Delivers**
   - Driver picks up batch
   - Delivers to North Branch
   - Stock auto-updates in North Branch warehouse
   - Warehouse manager sees update in their dashboard

5. **Day 5: Manager Reviews**
   - Manager checks "My Warehouses" tab
   - Sees:
     - North Branch: 5,000 kg stock (10% utilization)
     - South Branch: 8,000 kg stock (20% utilization)
     - East Branch: 0 kg stock (0% utilization)
   - Can drill into each warehouse for details

## Security Features

### Access Control
- Only warehouse_manager role can access creation endpoints
- Warehouse managers can only see their own created warehouses
- Warehouse creation requires authentication
- Each warehouse gets unique login credentials

### Data Validation
- Email uniqueness across entire system
- Warehouse name uniqueness within manager's scope
- Password strength requirements
- Capacity validation (positive numbers only)
- Required field validation

### Audit Trail
- `createdBy` and `createdByName` tracked
- `parentManagerId` establishes hierarchy
- Activity feed logs warehouse creation
- Timestamps on all records

## Testing Guide

### Test Case 1: Create Warehouse Manager
1. Go to registration page
2. Register as warehouse with capacity
3. Admin approves
4. Login → should see "My Warehouses" tab

### Test Case 2: Create Warehouse
1. Login as warehouse manager
2. Click "My Warehouses"
3. Click "Create Warehouse"
4. Fill all required fields
5. Submit
6. Verify warehouse appears in table

### Test Case 3: Warehouse in Dropdown
1. Login as technician
2. Create procurement request
3. Create batch
4. Verify warehouse created by manager appears in dropdown

### Test Case 4: Stock Update
1. Driver delivers batch to manager-created warehouse
2. Check warehouse stock increases
3. Verify warehouse manager sees update in their table

### Test Case 5: Multiple Warehouses
1. Warehouse manager creates 3 warehouses
2. Verify all 3 appear in table
3. Verify stock tracking works independently
4. Verify utilization percentages calculate correctly

## Files Modified

### Frontend
- `/components/WarehouseManagerDashboard.tsx`
  - Added "warehouses" navigation item
  - Added ManagedWarehouse interface
  - Added state for managed warehouses
  - Added warehouse form state
  - Added fetchManagedWarehouses function
  - Added handleCreateWarehouse function
  - Added "warehouses" case in renderContent
  - Added warehouse creation dialog
  - Added warehouses table with utilization bars

### Backend
- `/supabase/functions/server/index.tsx`
  - Added GET `/warehouse-manager/warehouses` endpoint
  - Added POST `/warehouse-manager/create-warehouse` endpoint
  - Proper parent-child linking with `parentManagerId`
  - Activity feed integration
  - Comprehensive validation

## API Reference

### GET /warehouse-manager/warehouses

**Headers:**
```
X-Session-Token: <session_token>
```

**Response:**
```json
{
  "warehouses": [
    {
      "id": "warehouse_id",
      "warehouseName": "North Branch",
      "email": "north@example.com",
      "phoneNumber": "+1234567890",
      "address": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "capacity": 50000,
      "currentStock": 5000,
      "warehouseType": "storage",
      "status": "active",
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

### POST /warehouse-manager/create-warehouse

**Headers:**
```
X-Session-Token: <session_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "warehouseName": "North Branch Warehouse",
  "email": "north@example.com",
  "phoneNumber": "+1234567890",
  "password": "securePassword123",
  "address": "123 Main Street",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "capacity": 50000,
  "warehouseType": "storage",
  "facilities": "Loading docks, Climate control",
  "certifications": "ISO 9001, HACCP"
}
```

**Response Success:**
```json
{
  "success": true,
  "message": "Warehouse created successfully",
  "warehouseId": "warehouse_record_id",
  "warehouseUserId": "warehouse_user_id"
}
```

**Response Error (Duplicate Email):**
```json
{
  "error": "Email already registered",
  "message": "This email address is already registered. Please use a different email."
}
```

## Benefits

### For Warehouse Managers
- Centralized control over multiple facilities
- Easy warehouse creation without admin intervention
- Real-time visibility into all facilities
- Independent stock tracking per warehouse
- Scalable warehouse network management

### For Administrators
- Reduced administrative burden (auto-approved warehouse creation)
- Clear hierarchy and accountability
- Better organizational structure
- Audit trail of who created what

### For Technicians & Drivers
- More warehouse options for deliveries
- Clear warehouse names and locations
- Unified dropdown experience
- No confusion between warehouse types

### For System
- Proper parent-child relationships
- Scalable architecture
- Clean data model
- Activity tracking
- Secure access control

## Future Enhancements

### Potential Features
1. **Warehouse Transfer**: Move warehouse from one manager to another
2. **Warehouse Deactivation**: Soft-delete warehouses
3. **Warehouse Editing**: Update warehouse details
4. **Warehouse Analytics**: Per-warehouse performance metrics
5. **Warehouse Permissions**: Granular access control
6. **Warehouse Grouping**: Organize warehouses into regions
7. **Warehouse Reports**: Export warehouse data
8. **Notification System**: Alert manager when warehouse reaches capacity

## Summary

The Warehouse Manager Hierarchy System is now fully implemented and operational. Warehouse managers can:
- Create unlimited warehouses
- Manage all facilities from one dashboard
- Track stock across all warehouses
- Enable seamless integration with existing procurement/delivery flows

All warehouses (self-registered or manager-created) work uniformly across the system with proper stock updates, delivery tracking, and reporting.
