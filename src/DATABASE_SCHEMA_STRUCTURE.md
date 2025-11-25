# CropTrace360 Database Schema & Structure

## Overview
This document provides a comprehensive view of how data is stored in the CropTrace360 application. While the underlying storage mechanism is a Key-Value store, the data is organized in a **structured, table-like format** with clear schemas for each entity.

---

## Data Storage Architecture

### Storage Model
```
KV Store (kv_store_86ad68cb)
├── Keys: Prefixed strings (e.g., "user:123", "batch:456")
└── Values: JSON objects with structured schemas
```

### Benefits of This Approach
✅ **Structured Data** - Each entity has a well-defined schema  
✅ **Fast Lookups** - Direct key access (O(1) complexity)  
✅ **Flexible Queries** - Prefix-based scanning for "table" queries  
✅ **Easy Updates** - Simple key-value updates  
✅ **Data Integrity** - Schema validation in application layer  

---

## Database Tables (Entity Schemas)

## 1. **USERS Table**

### Keys Structure
```
user:{userId}                  → User record
user_email:{email}             → Email lookup (stores userId)
login_history:{userId}         → Login history array
```

### Schema
```typescript
{
  // Primary Fields
  id: string;                    // Unique user ID (PK)
  email: string;                 // Email address (UNIQUE)
  fullName: string;              // Full name
  phoneNumber: string;           // Contact number
  passwordHash: string;          // Bcrypt hashed password
  
  // Role & Status
  role: 'admin' | 'farmer' | 'technician' | 'driver' | 'warehouse_manager' | 'warehouse';
  status: 'active' | 'inactive' | 'suspended';
  
  // Address Information
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  
  // Metadata
  approvedBy?: string;           // User ID who approved (FK → users)
  approvedAt?: string;           // ISO timestamp
  parentManagerId?: string;      // For warehouse users (FK → users)
  
  // Timestamps
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

### Indexes
- **Primary Key**: `id`
- **Unique Index**: `email` (via `user_email:{email}`)
- **Foreign Keys**: 
  - `approvedBy` → `users.id`
  - `parentManagerId` → `users.id`

### Sample Data
```json
{
  "id": "1731868800000_abc123xyz",
  "email": "admin@croptrace.com",
  "fullName": "System Admin",
  "phoneNumber": "+91-9876543210",
  "passwordHash": "$2a$10$...",
  "role": "admin",
  "status": "active",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "country": "India"
  },
  "createdAt": "2025-11-17T10:00:00.000Z",
  "updatedAt": "2025-11-17T10:00:00.000Z"
}
```

---

## 2. **SESSIONS Table**

### Keys Structure
```
session:{token}                → Session record
```

### Schema
```typescript
{
  userId: string;                // User ID (FK → users)
  token: string;                 // Session token (PK)
  createdAt: string;             // ISO timestamp
  expiresAt: string;             // ISO timestamp (30 days from creation)
  userAgent?: string;            // Browser/device info
  ipAddress?: string;            // IP address
}
```

### Indexes
- **Primary Key**: `token`
- **Foreign Keys**: 
  - `userId` → `users.id`

### Sample Data
```json
{
  "userId": "1731868800000_abc123xyz",
  "token": "1731868900000_abc123def456_xyz789pqr012",
  "createdAt": "2025-11-17T10:15:00.000Z",
  "expiresAt": "2025-12-17T10:15:00.000Z",
  "userAgent": "Mozilla/5.0...",
  "ipAddress": "192.168.1.1"
}
```

---

## 3. **PENDING_REGISTRATIONS Table**

### Keys Structure
```
pending_reg:{email}            → Pending user registration
pending_warehouse:{email}      → Pending warehouse registration
```

### Schema (User Registration)
```typescript
{
  email: string;                 // Email address (PK)
  fullName: string;              // Full name
  phoneNumber: string;           // Contact number
  passwordHash: string;          // Bcrypt hashed password
  role: string;                  // Requested role
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

### Schema (Warehouse Registration)
```typescript
{
  email: string;                 // Email address (PK)
  fullName: string;              // Manager full name
  phoneNumber: string;           // Contact number
  passwordHash: string;          // Bcrypt hashed password
  warehouseName: string;         // Warehouse name (UNIQUE)
  location: string;              // Warehouse location
  maxCapacity: number;           // Capacity in kg
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

---

## 4. **WAREHOUSES Table**

### Keys Structure
```
warehouse:{warehouseId}        → Warehouse record
```

### Schema
```typescript
{
  // Primary Fields
  id: string;                    // Unique warehouse ID (PK)
  warehouseName: string;         // Warehouse name (UNIQUE)
  location: string;              // Address/location
  
  // Capacity Management
  maxCapacity: number;           // Maximum capacity in kg
  currentStock: number;          // Current stock in kg
  availableCapacity: number;     // Computed: maxCapacity - currentStock
  
  // Ownership & Management
  managerId?: string;            // Warehouse manager user ID (FK → users)
  managerName?: string;          // Manager's full name
  managerEmail?: string;         // Manager's email
  parentManagerId?: string;      // Parent manager ID (for hierarchy)
  
  // Status
  status: 'active' | 'inactive' | 'full' | 'maintenance';
  
  // Contact Information
  contactNumber?: string;        // Contact phone
  
  // Timestamps
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

### Indexes
- **Primary Key**: `id`
- **Unique Index**: `warehouseName`
- **Foreign Keys**: 
  - `managerId` → `users.id`
  - `parentManagerId` → `users.id`

### Sample Data
```json
{
  "id": "wh_1731868800000_abc123",
  "warehouseName": "Central Warehouse Mumbai",
  "location": "Andheri East, Mumbai, Maharashtra",
  "maxCapacity": 10000,
  "currentStock": 4500,
  "availableCapacity": 5500,
  "managerId": "1731868800000_mgr123",
  "managerName": "Rajesh Kumar",
  "managerEmail": "rajesh@croptrace.com",
  "status": "active",
  "contactNumber": "+91-9876543211",
  "createdAt": "2025-11-17T10:00:00.000Z",
  "updatedAt": "2025-11-17T12:30:00.000Z"
}
```

---

## 5. **PROCUREMENT_REQUESTS Table**

### Keys Structure
```
procurement:{requestId}        → Procurement request record
procurements:all               → Array of all procurement IDs
```

### Schema
```typescript
{
  // Primary Fields
  id: string;                    // Unique request ID (PK)
  
  // Farmer Information
  farmerId: string;              // Farmer user ID (FK → users)
  farmerName: string;            // Farmer's full name
  farmerPhone: string;           // Farmer's contact
  
  // Request Details
  location: string;              // Field location
  tobaccoType: 'Virginia' | 'Burley' | 'Oriental' | 'Flue-Cured' | 'Dark Air-Cured';
  estimatedWeight: number;       // Estimated weight in kg
  description?: string;          // Additional notes
  
  // Status & Tracking
  status: 'pending' | 'procured' | 'rejected';
  batchId?: string;              // Linked batch ID (FK → batches)
  
  // Timestamps
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

### Indexes
- **Primary Key**: `id`
- **Foreign Keys**: 
  - `farmerId` → `users.id`
  - `batchId` → `batches.id`

### Sample Data
```json
{
  "id": "req_1731868800000_xyz789",
  "farmerId": "1731868800000_farmer123",
  "farmerName": "Suresh Patil",
  "farmerPhone": "+91-9876543212",
  "location": "North Field, Plot 5, Nashik",
  "tobaccoType": "Virginia",
  "estimatedWeight": 500,
  "description": "High quality Virginia tobacco ready for harvest",
  "status": "pending",
  "createdAt": "2025-11-17T08:00:00.000Z",
  "updatedAt": "2025-11-17T08:00:00.000Z"
}
```

---

## 6. **BATCHES Table**

### Keys Structure
```
batch:{batchId}                → Batch record
batches:all                    → Array of all batch IDs
```

### Schema
```typescript
{
  // Primary Fields
  id: string;                    // Internal unique ID (PK)
  batchId: string;               // Display batch ID (e.g., "BATCH-1731868800-ABC")
  
  // Procurement Link
  procurementRequestId: string;  // Original request (FK → procurement_requests)
  
  // Technician Information
  technicianId: string;          // Technician user ID (FK → users)
  technicianName: string;        // Technician's full name
  
  // Farmer Information
  farmerId: string;              // Farmer user ID (FK → users)
  farmerName: string;            // Farmer's full name
  farmerPhone: string;           // Farmer's contact
  
  // Tobacco Details
  tobaccoType: string;           // Type of tobacco
  weight: number;                // Actual weight in kg
  gradeQuality: 'A' | 'B' | 'C'; // Quality grade
  moistureContent?: number;      // Moisture percentage
  
  // Pricing
  pricePerKg: number;            // Price per kg in ₹
  totalAmount: number;           // Computed: weight * pricePerKg
  
  // Locations
  pickupLocation: string;        // Pickup address
  destination: string;           // Destination warehouse name
  
  // Warehouse Link
  warehouseId?: string;          // Warehouse ID (FK → warehouses)
  warehouseName?: string;        // Warehouse name
  
  // Processing Notes
  notes?: string;                // Processing notes
  
  // Status & Tracking
  status: 'pending_pickup' | 'in_transit' | 'delivered' | 'cancelled';
  
  // Timestamps
  createdAt: string;             // ISO timestamp
  procuredAt: string;            // ISO timestamp
  updatedAt: string;             // ISO timestamp
  pickedUpAt?: string;           // ISO timestamp
  deliveredAt?: string;          // ISO timestamp
  
  // Assignment (if assigned to driver)
  assignment?: {
    batchId: string;
    batchNumber: string;
    driverId: string;            // Driver user ID (FK → users)
    driverName: string;
    driverPhone: string;
    vehicleNumber: string;
    scheduledPickupTime: string;
    status: string;
    assignedAt: string;
    pickedUpAt?: string;
    deliveredAt?: string;
    deliveryNotes?: string;
    receiverName?: string;
  };
}
```

### Indexes
- **Primary Key**: `id`
- **Unique Index**: `batchId`
- **Foreign Keys**: 
  - `procurementRequestId` → `procurement_requests.id`
  - `technicianId` → `users.id`
  - `farmerId` → `users.id`
  - `warehouseId` → `warehouses.id`
  - `assignment.driverId` → `users.id`

### Sample Data
```json
{
  "id": "1731869000000_batch456",
  "batchId": "BATCH-1731869000-XYZ",
  "procurementRequestId": "req_1731868800000_xyz789",
  "technicianId": "1731868800000_tech123",
  "technicianName": "Amit Sharma",
  "farmerId": "1731868800000_farmer123",
  "farmerName": "Suresh Patil",
  "farmerPhone": "+91-9876543212",
  "tobaccoType": "Virginia",
  "weight": 485.5,
  "gradeQuality": "A",
  "moistureContent": 12.5,
  "pricePerKg": 150,
  "totalAmount": 72825,
  "pickupLocation": "North Field, Plot 5, Nashik",
  "destination": "Central Warehouse Mumbai",
  "warehouseId": "wh_1731868800000_abc123",
  "warehouseName": "Central Warehouse Mumbai",
  "notes": "Premium quality tobacco, properly cured",
  "status": "pending_pickup",
  "createdAt": "2025-11-17T08:30:00.000Z",
  "procuredAt": "2025-11-17T08:30:00.000Z",
  "updatedAt": "2025-11-17T08:30:00.000Z"
}
```

---

## 7. **FARMER_BATCHES Table**

### Keys Structure
```
farmer_batch:{userId}:{batchId} → Farmer's batch record
```

### Schema
```typescript
{
  id: string;                    // Batch ID (PK)
  userId: string;                // Farmer user ID (FK → users)
  batchName: string;             // Batch name
  tobaccoType: string;           // Type of tobacco
  quantity: number;              // Quantity in kg
  harvestDate: string;           // Harvest date
  status: 'harvested' | 'curing' | 'ready' | 'sold';
  location: string;              // Field location
  notes?: string;                // Additional notes
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

---

## 8. **DRIVER_DELIVERIES Table**

### Keys Structure
```
driver_delivery:{userId}:{deliveryId} → Driver's delivery record
```

### Schema
```typescript
{
  id: string;                    // Delivery ID (PK)
  userId: string;                // Driver user ID (FK → users)
  pickupLocation: string;        // Pickup address
  destination: string;           // Destination address
  vehicleNumber: string;         // Vehicle registration
  status: 'scheduled' | 'in_transit' | 'delivered' | 'cancelled';
  scheduledTime?: string;        // Scheduled pickup time
  pickupTime?: string;           // Actual pickup time
  deliveryTime?: string;         // Actual delivery time
  notes?: string;                // Delivery notes
  createdAt: string;             // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

---

## 9. **FARMER_VERIFICATIONS Table**

### Keys Structure
```
farmer_verification:{userId}:{submissionId} → Verification submission
farmer_verification_latest:{userId}         → Latest submission ID
```

### Schema
```typescript
{
  id: string;                    // Submission ID (PK)
  userId: string;                // Farmer user ID (FK → users)
  
  // Farm Details
  farmSize: number;              // Farm size in acres
  farmLocation: string;          // Farm location
  
  // Documents (Supabase Storage URLs)
  landOwnershipDoc?: string;     // Land ownership document URL
  identityProof?: string;        // Identity proof URL
  farmPhotos?: string[];         // Array of farm photo URLs
  
  // Verification Status
  status: 'pending' | 'verified' | 'rejected';
  verifiedBy?: string;           // Admin user ID (FK → users)
  verifiedAt?: string;           // ISO timestamp
  verificationMessage?: string;  // Feedback message
  
  // Timestamps
  submittedAt: string;           // ISO timestamp
  updatedAt: string;             // ISO timestamp
}
```

---

## 10. **ACTIVITIES Table**

### Keys Structure
```
activity:{activityId}          → Activity record
activities:all                 → Array of all activity IDs
```

### Schema
```typescript
{
  id: string;                    // Activity ID (PK)
  userId: string;                // User who performed action (FK → users)
  userName: string;              // User's full name
  userRole: string;              // User's role
  action: string;                // Action performed
  description: string;           // Activity description
  metadata?: object;             // Additional data
  timestamp: string;             // ISO timestamp
}
```

### Sample Data
```json
{
  "id": "act_1731869100000_xyz",
  "userId": "1731868800000_tech123",
  "userName": "Amit Sharma",
  "userRole": "technician",
  "action": "batch_created",
  "description": "Created new batch BATCH-1731869000-XYZ for 485.5 kg of Virginia tobacco",
  "metadata": {
    "batchId": "BATCH-1731869000-XYZ",
    "weight": 485.5,
    "tobaccoType": "Virginia"
  },
  "timestamp": "2025-11-17T08:30:00.000Z"
}
```

---

## 11. **LOGIN_HISTORY Table**

### Keys Structure
```
login_history:{userId}         → Array of login records
```

### Schema (Array Items)
```typescript
{
  timestamp: string;             // ISO timestamp
  userAgent?: string;            // Browser/device info
  ipAddress?: string;            // IP address
  success: boolean;              // Whether login was successful
}
```

---

## Entity Relationship Diagram (ERD)

```
┌─────────────────┐
│     USERS       │
│ PK: id          │
│ UQ: email       │
└─────┬───────────┘
      │
      ├─────────────────────┐
      │                     │
      ↓                     ↓
┌─────────────┐    ┌──────────────────┐
│  SESSIONS   │    │   WAREHOUSES     │
│ PK: token   │    │ PK: id           │
│ FK: userId  │    │ UQ: warehouseName│
└─────────────┘    │ FK: managerId    │
                   │ FK: parentMgrId  │
                   └────────┬─────────┘
                            │
┌──────────────────┐        │
│ PROCUREMENT_REQ  │        │
│ PK: id           │        │
│ FK: farmerId     │        │
│ FK: batchId      │        │
└────────┬─────────┘        │
         │                  │
         ↓                  ↓
    ┌─────────────────────────┐
    │       BATCHES           │
    │ PK: id                  │
    │ UQ: batchId             │
    │ FK: procurementReqId    │
    │ FK: technicianId        │
    │ FK: farmerId            │
    │ FK: warehouseId         │
    │ FK: assignment.driverId │
    └─────────────────────────┘
         │
         ├────────────────────┐
         ↓                    ↓
┌──────────────────┐   ┌────────────────┐
│ FARMER_BATCHES   │   │ DRIVER_DELIV.  │
│ PK: id           │   │ PK: id         │
│ FK: userId       │   │ FK: userId     │
└──────────────────┘   └────────────────┘

┌──────────────────────┐
│ FARMER_VERIFICATIONS │
│ PK: id               │
│ FK: userId           │
│ FK: verifiedBy       │
└──────────────────────┘

┌──────────────────┐
│   ACTIVITIES     │
│ PK: id           │
│ FK: userId       │
└──────────────────┘

┌──────────────────────┐
│ PENDING_REGISTRATIONS│
│ PK: email            │
└──────────────────────┘
```

---

## Query Patterns

### 1. Get User by Email
```typescript
const userId = await kv.get(`user_email:${email}`);
const user = await kv.get(`user:${userId}`);
```

### 2. Get All Users (Table Scan)
```typescript
const users = await kv.getByPrefix('user:');
const actualUsers = users.filter(u => u.id && u.email);
```

### 3. Get User's Batches
```typescript
const batches = await kv.getByPrefix(`farmer_batch:${userId}:`);
```

### 4. Get User's Deliveries
```typescript
const deliveries = await kv.getByPrefix(`driver_delivery:${userId}:`);
```

### 5. Get All Warehouses
```typescript
const warehouses = await kv.getByPrefix('warehouse:');
```

### 6. Get Active Sessions
```typescript
const sessions = await kv.getByPrefix('session:');
const activeSessions = sessions.filter(s => 
  new Date(s.expiresAt) > new Date()
);
```

### 7. Get Pending Registrations
```typescript
const pendingUsers = await kv.getByPrefix('pending_reg:');
const pendingWarehouses = await kv.getByPrefix('pending_warehouse:');
```

---

## Data Integrity Rules

### 1. **Referential Integrity**
- All foreign key references validated in application layer
- Cascading deletes implemented for:
  - User → Sessions
  - User → Farmer Batches
  - User → Driver Deliveries
  - Warehouse Manager → Child Warehouse Users
  - Warehouse Manager → Child Warehouses

### 2. **Unique Constraints**
- Email addresses (enforced via `user_email:` lookup)
- Warehouse names (checked before creation)
- Batch IDs (auto-generated with timestamp + random)

### 3. **Default Values**
- `status` fields default to appropriate initial values
- `createdAt` and `updatedAt` auto-set on creation
- `currentStock` defaults to 0 for warehouses

### 4. **Validation Rules**
- Email format validation
- Phone number format validation
- Password strength requirements (enforced)
- Capacity constraints for warehouses

---

## Backup & Export Strategy

### Export All Data
```typescript
app.get("/make-server-86ad68cb/database/export", async (c) => {
  const users = await kv.getByPrefix('user:');
  const sessions = await kv.getByPrefix('session:');
  const warehouses = await kv.getByPrefix('warehouse:');
  const batches = await kv.getByPrefix('batch:');
  const procurements = await kv.getByPrefix('procurement:');
  const activities = await kv.getByPrefix('activity:');
  
  return c.json({
    users,
    sessions,
    warehouses,
    batches,
    procurements,
    activities,
    exportedAt: new Date().toISOString()
  });
});
```

---

## Migration to Relational Database

If you decide to migrate to a proper PostgreSQL/MySQL database later, here's the SQL schema:

### SQL CREATE TABLE Statements

```sql
-- Users Table
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'farmer', 'technician', 'driver', 'warehouse_manager', 'warehouse')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  address_street VARCHAR(255),
  address_city VARCHAR(100),
  address_state VARCHAR(100),
  address_pincode VARCHAR(20),
  address_country VARCHAR(100),
  approved_by VARCHAR(50) REFERENCES users(id),
  approved_at TIMESTAMP,
  parent_manager_id VARCHAR(50) REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions Table
CREATE TABLE sessions (
  token VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  user_agent TEXT,
  ip_address VARCHAR(45)
);

-- Warehouses Table
CREATE TABLE warehouses (
  id VARCHAR(50) PRIMARY KEY,
  warehouse_name VARCHAR(255) UNIQUE NOT NULL,
  location TEXT NOT NULL,
  max_capacity INTEGER NOT NULL,
  current_stock INTEGER DEFAULT 0,
  manager_id VARCHAR(50) REFERENCES users(id),
  manager_name VARCHAR(255),
  manager_email VARCHAR(255),
  parent_manager_id VARCHAR(50) REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'full', 'maintenance')),
  contact_number VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Procurement Requests Table
CREATE TABLE procurement_requests (
  id VARCHAR(50) PRIMARY KEY,
  farmer_id VARCHAR(50) NOT NULL REFERENCES users(id),
  farmer_name VARCHAR(255) NOT NULL,
  farmer_phone VARCHAR(20) NOT NULL,
  location TEXT NOT NULL,
  tobacco_type VARCHAR(50) NOT NULL,
  estimated_weight DECIMAL(10,2) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'procured', 'rejected')),
  batch_id VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Batches Table
CREATE TABLE batches (
  id VARCHAR(50) PRIMARY KEY,
  batch_id VARCHAR(100) UNIQUE NOT NULL,
  procurement_request_id VARCHAR(50) REFERENCES procurement_requests(id),
  technician_id VARCHAR(50) NOT NULL REFERENCES users(id),
  technician_name VARCHAR(255) NOT NULL,
  farmer_id VARCHAR(50) NOT NULL REFERENCES users(id),
  farmer_name VARCHAR(255) NOT NULL,
  farmer_phone VARCHAR(20) NOT NULL,
  tobacco_type VARCHAR(50) NOT NULL,
  weight DECIMAL(10,2) NOT NULL,
  grade_quality CHAR(1) CHECK (grade_quality IN ('A', 'B', 'C')),
  moisture_content DECIMAL(5,2),
  price_per_kg DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  pickup_location TEXT NOT NULL,
  destination TEXT NOT NULL,
  warehouse_id VARCHAR(50) REFERENCES warehouses(id),
  warehouse_name VARCHAR(255),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'pending_pickup' CHECK (status IN ('pending_pickup', 'in_transit', 'delivered', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  procured_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  picked_up_at TIMESTAMP,
  delivered_at TIMESTAMP
);

-- Batch Assignments (normalized from batch.assignment)
CREATE TABLE batch_assignments (
  batch_id VARCHAR(50) PRIMARY KEY REFERENCES batches(id) ON DELETE CASCADE,
  batch_number VARCHAR(100) NOT NULL,
  driver_id VARCHAR(50) NOT NULL REFERENCES users(id),
  driver_name VARCHAR(255) NOT NULL,
  driver_phone VARCHAR(20) NOT NULL,
  vehicle_number VARCHAR(50) NOT NULL,
  scheduled_pickup_time TIMESTAMP NOT NULL,
  status VARCHAR(20) NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  picked_up_at TIMESTAMP,
  delivered_at TIMESTAMP,
  delivery_notes TEXT,
  receiver_name VARCHAR(255)
);

-- Farmer Verifications Table
CREATE TABLE farmer_verifications (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_size DECIMAL(10,2) NOT NULL,
  farm_location TEXT NOT NULL,
  land_ownership_doc TEXT,
  identity_proof TEXT,
  farm_photos TEXT[], -- PostgreSQL array
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  verified_by VARCHAR(50) REFERENCES users(id),
  verified_at TIMESTAMP,
  verification_message TEXT,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activities Table
CREATE TABLE activities (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL REFERENCES users(id),
  user_name VARCHAR(255) NOT NULL,
  user_role VARCHAR(20) NOT NULL,
  action VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Login History Table
CREATE TABLE login_history (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  user_agent TEXT,
  ip_address VARCHAR(45),
  success BOOLEAN DEFAULT TRUE
);

-- Indexes for better query performance
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX idx_warehouses_manager_id ON warehouses(manager_id);
CREATE INDEX idx_warehouses_parent_manager_id ON warehouses(parent_manager_id);
CREATE INDEX idx_batches_status ON batches(status);
CREATE INDEX idx_batches_warehouse_id ON batches(warehouse_id);
CREATE INDEX idx_batches_farmer_id ON batches(farmer_id);
CREATE INDEX idx_batches_technician_id ON batches(technician_id);
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_timestamp ON activities(timestamp);
CREATE INDEX idx_login_history_user_id ON login_history(user_id);
```

---

## Summary

Your CropTrace360 application already stores data in a **highly structured format** with:

✅ **11 Well-Defined Tables/Entities**  
✅ **Clear Primary Keys and Foreign Keys**  
✅ **Referential Integrity Enforcement**  
✅ **Unique Constraints**  
✅ **Cascading Delete Operations**  
✅ **Comprehensive Indexes**  
✅ **Data Validation Rules**  

The only difference from a traditional SQL database is the **storage mechanism** (KV store vs SQL), but the **data structure is identical** to what you would have in a relational database.

This approach gives you the best of both worlds:
- **Prototype Speed** (no migrations, instant setup)
- **Production Structure** (proper schemas, relationships, validation)
- **Easy Migration Path** (clear SQL schema provided above)

---

**Document Version**: 1.0  
**Last Updated**: November 17, 2025  
**Application**: CropTrace360 Tobacco Tracing System
