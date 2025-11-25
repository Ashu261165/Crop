# Warehouse Management Hierarchy - Visual Flow

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         ADMIN PANEL                              │
│  • Approves warehouse manager registrations                     │
│  • Views all warehouses (managers + created warehouses)         │
│  • Full system oversight                                        │
└────────────────────┬────────────────────────────────────────────┘
                     │ Approves
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│              WAREHOUSE MANAGER DASHBOARD                         │
│  Role: warehouse_manager                                         │
│  • Own warehouse facility (100,000 kg capacity)                 │
│  • Can create multiple child warehouses                         │
│  • Manages warehouse network                                    │
└────────────────────┬────────────────────────────────────────────┘
                     │ Creates (Auto-approved)
                     ▼
        ┌────────────┴────────────┬───────────────┐
        ▼                         ▼               ▼
┌──────────────┐         ┌──────────────┐  ┌──────────────┐
│ WAREHOUSE 1  │         │ WAREHOUSE 2  │  │ WAREHOUSE 3  │
│ Role: warehouse│        │ Role: warehouse│ │ Role: warehouse│
│ North Branch │         │ South Branch │  │ East Branch  │
│ 50,000 kg    │         │ 40,000 kg    │  │ 30,000 kg    │
│              │         │              │  │              │
│ parentManagerId       │ parentManagerId │ parentManagerId
│ = manager_id │        │ = manager_id │  │ = manager_id │
└──────────────┘         └──────────────┘  └──────────────┘
```

## Registration & Creation Flow

### Path 1: Warehouse Manager Registration (Admin Approval Required)

```
┌─────────────────┐
│  User Visits    │
│  /register      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Fills Warehouse │
│ Registration    │
│ Form            │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Pending State   │
│ Awaits Admin    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Admin Reviews   │
│ & Approves      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Creates:        │
│ • User Account  │
│   (warehouse_   │
│    manager)     │
│ • Warehouse     │
│   Record        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Warehouse       │
│ Manager Can     │
│ Login           │
└─────────────────┘
```

### Path 2: Warehouse Creation by Manager (Auto-Approved)

```
┌──────────────────┐
│ Warehouse Manager│
│ Logs In          │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Navigates to     │
│ "My Warehouses"  │
│ Tab              │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Clicks "Create   │
│ Warehouse"       │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Fills Warehouse  │
│ Creation Form:   │
│ • Name           │
│ • Email          │
│ • Password       │
│ • Address        │
│ • Capacity       │
│ • Type           │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Validates:       │
│ ✓ Email unique   │
│ ✓ Name unique    │
│ ✓ Password 8+    │
│ ✓ Capacity > 0   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ AUTO-APPROVED    │
│ Creates:         │
│ • User Account   │
│   (warehouse)    │
│ • Warehouse      │
│   Record         │
│ • Links to       │
│   parent         │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Warehouse        │
│ Immediately      │
│ Active & Visible │
└──────────────────┘
```

## Data Flow & Relationships

### Warehouse Manager User Record

```
user:manager_123
├── id: "manager_123"
├── email: "manager@central.com"
├── role: "warehouse_manager"
├── warehouseId: "warehouse_456"
├── warehouseName: "Central Distribution"
├── capacity: 100000
├── currentStock: 25000
├── approvedBy: "admin_789"
└── status: "active"
```

### Warehouse User Record (Created by Manager)

```
user:warehouse_abc
├── id: "warehouse_abc"
├── email: "north@central.com"
├── role: "warehouse"
├── warehouseId: "warehouse_xyz"
├── warehouseName: "North Branch"
├── parentManagerId: "manager_123" ◄─── Links to parent
├── parentManagerName: "Central Distribution"
├── createdBy: "manager_123"
├── capacity: 50000
├── currentStock: 5000
└── status: "active"
```

### Warehouse Record

```
warehouse:warehouse_xyz
├── id: "warehouse_xyz"
├── name: "North Branch"
├── managerId: "warehouse_abc"
├── parentManagerId: "manager_123" ◄─── Links to parent
├── parentManagerName: "Central Distribution"
├── capacity: 50000
├── currentStock: 5000
├── createdBy: "manager_123"
└── status: "active"
```

## Integration with Procurement Flow

### Technician Creates Batch

```
┌──────────────────┐
│ Technician       │
│ Creates Batch    │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Selects          │
│ Warehouse from   │
│ Dropdown         │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Dropdown Shows ALL Active Warehouses:│
│ ✓ Central Distribution (Manager)     │
│ ✓ North Branch (Created by Manager)  │
│ ✓ South Branch (Created by Manager)  │
│ ✓ East Branch (Created by Manager)   │
│ ✓ Independent Warehouse (Self-reg)   │
└────────┬─────────────────────────────┘
         │ Selects "North Branch"
         ▼
┌──────────────────┐
│ Batch Created    │
│ Destination:     │
│ North Branch     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Driver Assigned  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Driver Delivers  │
│ to North Branch  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Stock Updates    │
│ North Branch:    │
│ +2500 kg         │
└──────────────────┘
```

## Warehouse Manager Dashboard View

### My Warehouses Tab Display

```
╔═══════════════════════════════════════════════════════════════╗
║                     MY WAREHOUSES                             ║
╠═══════════════════════════════════════════════════════════════╣
║                                        [+ Create Warehouse]   ║
╠═══════════════════════════════════════════════════════════════╣
║ Name              Location      Capacity    Stock   Usage     ║
╟───────────────────────────────────────────────────────────────╢
║ 🏢 North Branch   NY, USA       50,000 kg   5,000   ████░░ 10%║
║ 🏢 South Branch   TX, USA       40,000 kg   8,000   ████░░ 20%║
║ 🏢 East Branch    FL, USA       30,000 kg   0       ░░░░░░  0%║
╚═══════════════════════════════════════════════════════════════╝

Total Managed Capacity: 120,000 kg
Total Stock Across Network: 13,000 kg
Overall Network Utilization: 10.8%
```

## Warehouse Visibility Matrix

| User Role        | Own Warehouse | Manager's Warehouses | All Warehouses |
|------------------|---------------|---------------------|----------------|
| Admin            | N/A           | ✓                   | ✓              |
| Warehouse Manager| ✓             | ✓                   | ✗              |
| Warehouse        | ✓             | ✗                   | ✗              |
| Technician       | ✗             | ✓ (dropdown)        | ✓ (dropdown)   |
| Driver           | ✗             | ✓ (delivery)        | ✓ (delivery)   |
| Farmer           | ✗             | ✗                   | ✗              |

## Stock Update Flow

### Delivery to Manager-Created Warehouse

```
┌─────────────────┐
│ Driver Completes│
│ Delivery        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ System Checks   │
│ Warehouse Role: │
│ "warehouse"     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Updates Stock:  │
│ user:warehouse_ │
│ abc.currentStock│
│ += 2500         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Updates Stock:  │
│ warehouse:      │
│ warehouse_xyz.  │
│ currentStock    │
│ += 2500         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Creates Stock   │
│ Movement Record │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Manager Sees    │
│ Updated Stock   │
│ in Table        │
└─────────────────┘
```

## Access Control Flow

### Endpoint Authorization

```
┌─────────────────────────────────────────────────┐
│ POST /warehouse-manager/create-warehouse        │
└────────────┬────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────┐
│ authMiddleware                                  │
│ ✓ Valid session token?                          │
│ ✓ User exists?                                  │
│ ✓ Session not expired?                          │
└────────────┬────────────────────────────────────┘
             │ PASS
             ▼
┌─────────────────────────────────────────────────┐
│ warehouseManagerMiddleware                      │
│ ✓ User role = "warehouse_manager"?              │
└────────────┬────────────────────────────────────┘
             │ PASS
             ▼
┌─────────────────────────────────────────────────┐
│ Endpoint Logic                                  │
│ • Validate form data                            │
│ • Check email uniqueness                        │
│ • Check warehouse name uniqueness               │
│ • Create warehouse user                         │
│ • Create warehouse record                       │
│ • Link to parent manager                        │
└─────────────────────────────────────────────────┘
```

## Activity Feed Integration

### Warehouse Creation Event

```
┌─────────────────────────────────────────────────┐
│ Activity Feed Entry Created:                    │
├─────────────────────────────────────────────────┤
│ Type: warehouse_created                         │
│ User ID: manager_123                            │
│ User Name: Central Distribution                 │
│ Role: warehouse_manager                         │
│ Description: Created new warehouse: North Branch│
│ Metadata:                                       │
│   - warehouseId: warehouse_xyz                  │
│   - warehouseName: North Branch                 │
│   - capacity: 50000                             │
│   - location: New York, NY                      │
│ Timestamp: 2025-01-15T10:30:00Z                 │
└─────────────────────────────────────────────────┘
```

## Summary

The Warehouse Manager Hierarchy System provides:

✅ **Two-Tier Structure**: Warehouse Managers → Warehouses
✅ **Auto-Approval**: Manager-created warehouses are instantly active
✅ **Parent-Child Linking**: Clear hierarchical relationships
✅ **Independent Stock Tracking**: Each warehouse has separate inventory
✅ **Unified Visibility**: All warehouses visible in dropdowns
✅ **Secure Access**: Role-based permissions enforced
✅ **Activity Logging**: Full audit trail of warehouse creation
✅ **Scalability**: Managers can create unlimited warehouses

This architecture enables warehouse managers to efficiently manage distributed warehouse networks while maintaining centralized oversight and control.
