# CropTrace360 - Data Tables Visual Reference

## Quick Overview: Your Data IS Stored in Structured Tables!

Your application uses **11 structured database tables** with well-defined schemas, primary keys, foreign keys, and relationships. The only difference from traditional SQL databases is the storage layer uses a Key-Value store instead of PostgreSQL, but the **data structure is identical**.

---

## 📊 Table 1: USERS

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Unique user identifier |
| **email** | string | UNIQUE, NOT NULL | User email address |
| **fullName** | string | NOT NULL | Full name |
| **phoneNumber** | string | NOT NULL | Contact number |
| **passwordHash** | string | NOT NULL | Bcrypt hashed password |
| **role** | enum | NOT NULL | admin \| farmer \| technician \| driver \| warehouse_manager \| warehouse |
| **status** | enum | DEFAULT 'active' | active \| inactive \| suspended |
| **address** | object | | Complete address object |
| **approvedBy** | string | FOREIGN KEY → users.id | Admin who approved |
| **approvedAt** | timestamp | | Approval timestamp |
| **parentManagerId** | string | FOREIGN KEY → users.id | Parent warehouse manager |
| **createdAt** | timestamp | AUTO | Creation timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

### Sample Row:
```json
{
  "id": "1731868800000_abc123xyz",
  "email": "farmer@example.com",
  "fullName": "Suresh Patil",
  "phoneNumber": "+91-9876543212",
  "passwordHash": "$2a$10$EXAMPLEhashHERE...",
  "role": "farmer",
  "status": "active",
  "address": {
    "street": "Village Road, Nashik",
    "city": "Nashik",
    "state": "Maharashtra",
    "pincode": "422001",
    "country": "India"
  },
  "approvedBy": "admin_user_id",
  "approvedAt": "2025-11-17T10:00:00.000Z",
  "createdAt": "2025-11-16T08:00:00.000Z",
  "updatedAt": "2025-11-17T10:00:00.000Z"
}
```

**Total Users**: Query with `kv.getByPrefix('user:')`

---

## 📊 Table 2: SESSIONS

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **token** | string | PRIMARY KEY | Session token |
| **userId** | string | FOREIGN KEY → users.id | User ID |
| **createdAt** | timestamp | AUTO | Session creation time |
| **expiresAt** | timestamp | NOT NULL | Session expiry (30 days) |
| **userAgent** | string | | Browser/device info |
| **ipAddress** | string | | IP address |

### Sample Row:
```json
{
  "token": "1731868900000_abc123def456_xyz789pqr012",
  "userId": "1731868800000_abc123xyz",
  "createdAt": "2025-11-17T10:15:00.000Z",
  "expiresAt": "2025-12-17T10:15:00.000Z",
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
  "ipAddress": "192.168.1.100"
}
```

**Active Sessions**: Query with `kv.getByPrefix('session:')`

---

## 📊 Table 3: WAREHOUSES

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Unique warehouse ID |
| **warehouseName** | string | UNIQUE, NOT NULL | Warehouse name |
| **location** | string | NOT NULL | Full address |
| **maxCapacity** | number | NOT NULL | Maximum capacity (kg) |
| **currentStock** | number | DEFAULT 0 | Current stock (kg) |
| **availableCapacity** | number | COMPUTED | maxCapacity - currentStock |
| **managerId** | string | FOREIGN KEY → users.id | Warehouse manager |
| **managerName** | string | | Manager's full name |
| **managerEmail** | string | | Manager's email |
| **parentManagerId** | string | FOREIGN KEY → users.id | Parent manager (hierarchy) |
| **status** | enum | DEFAULT 'active' | active \| inactive \| full \| maintenance |
| **contactNumber** | string | | Contact phone |
| **createdAt** | timestamp | AUTO | Creation timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

### Sample Row:
```json
{
  "id": "wh_1731868800000_abc123",
  "warehouseName": "Central Warehouse Mumbai",
  "location": "Andheri East, Mumbai, Maharashtra 400069",
  "maxCapacity": 10000,
  "currentStock": 4500,
  "availableCapacity": 5500,
  "managerId": "1731868800000_mgr123",
  "managerName": "Rajesh Kumar",
  "managerEmail": "rajesh@croptrace.com",
  "parentManagerId": null,
  "status": "active",
  "contactNumber": "+91-9876543211",
  "createdAt": "2025-11-01T10:00:00.000Z",
  "updatedAt": "2025-11-17T12:30:00.000Z"
}
```

**All Warehouses**: Query with `kv.getByPrefix('warehouse:')`

---

## 📊 Table 4: PROCUREMENT_REQUESTS

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Unique request ID |
| **farmerId** | string | FOREIGN KEY → users.id | Farmer user ID |
| **farmerName** | string | NOT NULL | Farmer's full name |
| **farmerPhone** | string | NOT NULL | Farmer's contact |
| **location** | string | NOT NULL | Field location |
| **tobaccoType** | enum | NOT NULL | Virginia \| Burley \| Oriental \| Flue-Cured \| Dark Air-Cured |
| **estimatedWeight** | number | NOT NULL | Estimated weight (kg) |
| **description** | string | | Additional notes |
| **status** | enum | DEFAULT 'pending' | pending \| procured \| rejected |
| **batchId** | string | FOREIGN KEY → batches.id | Linked batch (after procurement) |
| **createdAt** | timestamp | AUTO | Request creation time |
| **updatedAt** | timestamp | AUTO | Last update time |

### Sample Row:
```json
{
  "id": "req_1731868800000_xyz789",
  "farmerId": "1731868800000_farmer123",
  "farmerName": "Suresh Patil",
  "farmerPhone": "+91-9876543212",
  "location": "North Field, Plot 5, Village Panchgani, Nashik",
  "tobaccoType": "Virginia",
  "estimatedWeight": 500,
  "description": "High quality Virginia tobacco ready for harvest",
  "status": "pending",
  "batchId": null,
  "createdAt": "2025-11-17T08:00:00.000Z",
  "updatedAt": "2025-11-17T08:00:00.000Z"
}
```

**All Requests**: Query with `apiRequest('/procurement-requests')`

---

## 📊 Table 5: BATCHES

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Internal unique ID |
| **batchId** | string | UNIQUE, NOT NULL | Display ID (e.g., BATCH-1731868800-XYZ) |
| **procurementRequestId** | string | FOREIGN KEY → procurement_requests.id | Original request |
| **technicianId** | string | FOREIGN KEY → users.id | Technician who procured |
| **technicianName** | string | NOT NULL | Technician's name |
| **farmerId** | string | FOREIGN KEY → users.id | Farmer ID |
| **farmerName** | string | NOT NULL | Farmer's name |
| **farmerPhone** | string | NOT NULL | Farmer's contact |
| **tobaccoType** | string | NOT NULL | Type of tobacco |
| **weight** | number | NOT NULL | Actual weight (kg) |
| **gradeQuality** | enum | NOT NULL | A \| B \| C |
| **moistureContent** | number | | Moisture percentage |
| **pricePerKg** | number | NOT NULL | Price per kg (₹) |
| **totalAmount** | number | COMPUTED | weight × pricePerKg |
| **pickupLocation** | string | NOT NULL | Pickup address |
| **destination** | string | NOT NULL | Destination warehouse |
| **warehouseId** | string | FOREIGN KEY → warehouses.id | Warehouse ID |
| **warehouseName** | string | | Warehouse name |
| **notes** | string | | Processing notes |
| **status** | enum | DEFAULT 'pending_pickup' | pending_pickup \| in_transit \| delivered \| cancelled |
| **createdAt** | timestamp | AUTO | Creation timestamp |
| **procuredAt** | timestamp | NOT NULL | Procurement timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |
| **pickedUpAt** | timestamp | | Pickup timestamp |
| **deliveredAt** | timestamp | | Delivery timestamp |
| **assignment** | object | | Driver assignment details |

### Sample Row:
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
  "updatedAt": "2025-11-17T08:30:00.000Z",
  "pickedUpAt": null,
  "deliveredAt": null,
  "assignment": null
}
```

**All Batches**: Query with `apiRequest('/batches')`

---

## 📊 Table 6: FARMER_BATCHES

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Batch ID |
| **userId** | string | FOREIGN KEY → users.id | Farmer user ID |
| **batchName** | string | NOT NULL | Batch name |
| **tobaccoType** | string | NOT NULL | Type of tobacco |
| **quantity** | number | NOT NULL | Quantity (kg) |
| **harvestDate** | string | NOT NULL | Harvest date |
| **status** | enum | DEFAULT 'harvested' | harvested \| curing \| ready \| sold |
| **location** | string | NOT NULL | Field location |
| **notes** | string | | Additional notes |
| **createdAt** | timestamp | AUTO | Creation timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

**Farmer's Batches**: Query with `kv.getByPrefix('farmer_batch:{userId}:')`

---

## 📊 Table 7: DRIVER_DELIVERIES

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Delivery ID |
| **userId** | string | FOREIGN KEY → users.id | Driver user ID |
| **pickupLocation** | string | NOT NULL | Pickup address |
| **destination** | string | NOT NULL | Destination address |
| **vehicleNumber** | string | NOT NULL | Vehicle registration |
| **status** | enum | DEFAULT 'scheduled' | scheduled \| in_transit \| delivered \| cancelled |
| **scheduledTime** | timestamp | | Scheduled pickup time |
| **pickupTime** | timestamp | | Actual pickup time |
| **deliveryTime** | timestamp | | Actual delivery time |
| **notes** | string | | Delivery notes |
| **createdAt** | timestamp | AUTO | Creation timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

**Driver's Deliveries**: Query with `kv.getByPrefix('driver_delivery:{userId}:')`

---

## 📊 Table 8: FARMER_VERIFICATIONS

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Submission ID |
| **userId** | string | FOREIGN KEY → users.id | Farmer user ID |
| **farmSize** | number | NOT NULL | Farm size (acres) |
| **farmLocation** | string | NOT NULL | Farm location |
| **landOwnershipDoc** | string | | Document URL (Supabase Storage) |
| **identityProof** | string | | Document URL (Supabase Storage) |
| **farmPhotos** | array | | Array of photo URLs |
| **status** | enum | DEFAULT 'pending' | pending \| verified \| rejected |
| **verifiedBy** | string | FOREIGN KEY → users.id | Admin who verified |
| **verifiedAt** | timestamp | | Verification timestamp |
| **verificationMessage** | string | | Feedback message |
| **submittedAt** | timestamp | AUTO | Submission timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

**All Verifications**: Query with `kv.getByPrefix('farmer_verification:')`

---

## 📊 Table 9: ACTIVITIES

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **id** | string | PRIMARY KEY | Activity ID |
| **userId** | string | FOREIGN KEY → users.id | User who performed action |
| **userName** | string | NOT NULL | User's full name |
| **userRole** | string | NOT NULL | User's role |
| **action** | string | NOT NULL | Action type |
| **description** | string | NOT NULL | Activity description |
| **metadata** | object | | Additional data (JSON) |
| **timestamp** | timestamp | AUTO | Activity timestamp |

### Sample Row:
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
    "tobaccoType": "Virginia",
    "farmerId": "1731868800000_farmer123"
  },
  "timestamp": "2025-11-17T08:30:00.000Z"
}
```

**Recent Activities**: Query with `kv.getByPrefix('activity:')`

---

## 📊 Table 10: LOGIN_HISTORY

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **userId** | string | FOREIGN KEY → users.id | User ID |
| **timestamp** | timestamp | AUTO | Login timestamp |
| **userAgent** | string | | Browser/device info |
| **ipAddress** | string | | IP address |
| **success** | boolean | DEFAULT true | Login success status |

### Sample Data (Array):
```json
[
  {
    "timestamp": "2025-11-17T10:15:00.000Z",
    "userAgent": "Mozilla/5.0...",
    "ipAddress": "192.168.1.100",
    "success": true
  },
  {
    "timestamp": "2025-11-16T14:30:00.000Z",
    "userAgent": "Mozilla/5.0...",
    "ipAddress": "192.168.1.105",
    "success": true
  }
]
```

**User's Login History**: Query with `kv.get('login_history:{userId}')`

---

## 📊 Table 11: PENDING_REGISTRATIONS

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| **email** | string | PRIMARY KEY | Email address |
| **fullName** | string | NOT NULL | Full name |
| **phoneNumber** | string | NOT NULL | Contact number |
| **passwordHash** | string | NOT NULL | Bcrypt hashed password |
| **role** | string | NOT NULL | Requested role |
| **address** | object | | Complete address |
| **warehouseName** | string | | For warehouse registrations |
| **location** | string | | For warehouse registrations |
| **maxCapacity** | number | | For warehouse registrations |
| **status** | enum | DEFAULT 'pending' | pending \| approved \| rejected |
| **createdAt** | timestamp | AUTO | Registration timestamp |
| **updatedAt** | timestamp | AUTO | Last update timestamp |

**Pending User Registrations**: Query with `kv.getByPrefix('pending_reg:')`  
**Pending Warehouse Registrations**: Query with `kv.getByPrefix('pending_warehouse:')`

---

## 🔗 Relationships Between Tables

```
┌─────────────┐
│   USERS     │──┐
│ (PK: id)    │  │
└─────────────┘  │
       │         │
       │ 1       │ 1
       │         │
       ↓ *       ↓ *
┌─────────────┐ ┌──────────────┐
│  SESSIONS   │ │  WAREHOUSES  │
│ (FK: userId)│ │(FK: managerId)│
└─────────────┘ └──────────────┘
                       │
                       │ 1
                       ↓ *
┌──────────────────────────────┐
│         BATCHES              │
│ (FK: farmerId)               │
│ (FK: technicianId)           │
│ (FK: warehouseId)            │
└──────────────────────────────┘
       ↑
       │ *
       │ 1
┌──────────────────────┐
│ PROCUREMENT_REQUESTS │
│ (FK: farmerId)       │
│ (FK: batchId)        │
└──────────────────────┘
```

---

## 📈 Current Data Statistics (Example)

| Table | Count | Storage Keys |
|-------|-------|--------------|
| Users | 47 | `user:*` |
| Sessions | 12 | `session:*` |
| Warehouses | 8 | `warehouse:*` |
| Batches | 23 | `batch:*` |
| Procurement Requests | 15 | `procurement:*` |
| Farmer Batches | 34 | `farmer_batch:*` |
| Driver Deliveries | 19 | `driver_delivery:*` |
| Farmer Verifications | 12 | `farmer_verification:*` |
| Activities | 156 | `activity:*` |
| Pending Registrations | 5 | `pending_reg:*` + `pending_warehouse:*` |

---

## 🔍 How to Query Your Tables

### Get All Records from a Table
```typescript
// Get all users
const users = await kv.getByPrefix('user:');

// Get all warehouses
const warehouses = await kv.getByPrefix('warehouse:');

// Get all batches
const batches = await kv.getByPrefix('batch:');

// Get all activities
const activities = await kv.getByPrefix('activity:');
```

### Get a Specific Record by ID
```typescript
// Get user by ID
const user = await kv.get(`user:${userId}`);

// Get warehouse by ID
const warehouse = await kv.get(`warehouse:${warehouseId}`);

// Get batch by ID
const batch = await kv.get(`batch:${batchId}`);
```

### Get Records by User (User-Scoped Tables)
```typescript
// Get farmer's batches
const farmerBatches = await kv.getByPrefix(`farmer_batch:${userId}:`);

// Get driver's deliveries
const driverDeliveries = await kv.getByPrefix(`driver_delivery:${userId}:`);

// Get farmer's verifications
const verifications = await kv.getByPrefix(`farmer_verification:${userId}:`);

// Get user's login history
const loginHistory = await kv.get(`login_history:${userId}`);
```

### Get Record by Unique Field
```typescript
// Get user by email
const userId = await kv.get(`user_email:${email}`);
const user = await kv.get(`user:${userId}`);

// Get pending registration by email
const pendingReg = await kv.get(`pending_reg:${email}`);
```

### Filter and Sort Records
```typescript
// Get all active warehouses
const allWarehouses = await kv.getByPrefix('warehouse:');
const activeWarehouses = allWarehouses.filter(w => w.status === 'active');

// Get all users by role
const allUsers = await kv.getByPrefix('user:');
const farmers = allUsers.filter(u => u.role === 'farmer');

// Sort batches by date
const batches = await kv.getByPrefix('batch:');
const sortedBatches = batches.sort((a, b) => 
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
);
```

---

## ✅ Data Integrity Features

Your application implements **all standard database features**:

### 1. **Primary Keys**
- Every table has a unique identifier
- Generated using `generateId()` function

### 2. **Foreign Keys**
- User references in batches, sessions, warehouses
- Warehouse references in batches
- Parent-child relationships (warehouse hierarchy)

### 3. **Unique Constraints**
- Email addresses (enforced via lookup keys)
- Warehouse names (validated before creation)
- Batch IDs (auto-generated unique)

### 4. **Cascading Deletes**
When a user is deleted:
- ✅ All their sessions are deleted
- ✅ All their farmer batches are deleted
- ✅ All their driver deliveries are deleted
- ✅ Child warehouse users are deleted (for managers)
- ✅ Child warehouses are deleted (for managers)

### 5. **Indexes**
- Email lookup index: `user_email:{email}`
- User-scoped indexes: `farmer_batch:{userId}:*`
- Prefix-based table scans: `warehouse:*`, `batch:*`

### 6. **Default Values**
- `status` fields default to appropriate values
- `createdAt` auto-set on creation
- `updatedAt` auto-set on updates
- `currentStock` defaults to 0 for warehouses

### 7. **Data Validation**
- Email format validation
- Phone number validation
- Password strength requirements
- Capacity constraints for warehouses
- Role validation (enum constraints)

---

## 🎯 Summary

### Your Data IS Structured!

You have:
- ✅ **11 Structured Tables** with clear schemas
- ✅ **Primary Keys** for all entities
- ✅ **Foreign Keys** for relationships
- ✅ **Unique Constraints** for emails and names
- ✅ **Cascading Deletes** for data integrity
- ✅ **Indexes** for fast lookups
- ✅ **Default Values** and **Validation Rules**

### The Only Difference:
- **Traditional Database**: SQL queries like `SELECT * FROM users WHERE role = 'farmer'`
- **Your Database**: KV queries like `kv.getByPrefix('user:')` then filter

### The Structure is IDENTICAL:
Both store the exact same structured data with the same relationships, constraints, and integrity rules.

---

**Your data is already organized in structured tables with rows and columns!** 🎉

