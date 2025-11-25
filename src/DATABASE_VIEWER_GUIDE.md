# Database Viewer - Structured Tables View

## Overview
The **Database Viewer** is a visual tool that displays all your application data in **structured table format** with rows and columns, just like phpMyAdmin or pgAdmin. Even though the data is stored as JSON in a Key-Value store, you can now **see and interact with it as traditional database tables**.

---

## Access the Database Viewer

### For Admin Users:
1. Log in as **Admin**
2. Click on **"Database Viewer"** in the left sidebar
3. View all your data organized in structured tables

---

## Features

### 📊 **12 Structured Tables**

The Database Viewer displays all your data organized into these tables:

| # | Table Name | Description | Typical Row Count |
|---|------------|-------------|-------------------|
| 1 | **Users** | All registered users | ~47 rows |
| 2 | **Active Sessions** | Login sessions | ~12 rows |
| 3 | **Warehouses** | Warehouse facilities | ~8 rows |
| 4 | **Tobacco Batches** | Procured batches | ~23 rows |
| 5 | **Procurement Requests** | Farmer requests | ~15 rows |
| 6 | **Pending Registrations** | User approvals | ~5 rows |
| 7 | **Pending Warehouses** | Warehouse approvals | ~2 rows |
| 8 | **Farmer Batches** | Farmer-created batches | ~34 rows |
| 9 | **Driver Deliveries** | Delivery records | ~19 rows |
| 10 | **Farmer Verifications** | Document verifications | ~12 rows |
| 11 | **Activity Log** | System activities | ~156 rows |
| 12 | **Login History** | Login tracking | Variable |

### 🔍 **Table View Features**

#### **1. Quick Statistics Cards**
- Click any table card to view its contents
- See row counts at a glance
- Color-coded table icons

#### **2. Column Headers**
Each table shows relevant columns:
- **Users**: id, email, fullName, role, status, phoneNumber, createdAt
- **Warehouses**: id, warehouseName, location, maxCapacity, currentStock, status
- **Batches**: id, batchId, farmerId, tobaccoType, weight, status, procuredAt
- And more...

#### **3. Data Display**
- **Dates/Timestamps**: Automatically formatted (e.g., "11/17/2025, 10:30:00 AM")
- **Passwords**: Masked as "********" for security
- **Objects**: Shown as "{...}" with expand option
- **Arrays**: Shown as "[X items]" with expand option
- **Null values**: Displayed as "-"

#### **4. Search & Filter**
```
┌─────────────────────────────────┐
│ 🔍 Search in table...          │
└─────────────────────────────────┘
```
- Real-time search across all columns
- Shows "X of Y rows" as you type
- Search works across all data types

#### **5. Row Expansion**
- Click the **▶ arrow** to expand any row
- See complete JSON data for that record
- Syntax-highlighted JSON view
- Easy copy-paste of data

#### **6. Export Options**

**Export Single Table (CSV):**
```
[Download] Export CSV
```
- Exports current table to CSV file
- Includes all columns and rows
- File named: `table_name_2025-11-17.csv`

**Export All Data (JSON):**
```
[Download] Export All (JSON)
```
- Exports entire database to JSON
- All tables included
- File named: `database_backup_2025-11-17.json`

---

## How to Use

### **Viewing a Table**

1. **Select Table**: Click on any table card at the top
2. **View Data**: See all rows in tabular format
3. **Search**: Type in search box to filter rows
4. **Expand**: Click arrow (▶) to see full JSON data

### **Example: Viewing Users Table**

```
┌──────────────────────────────────────────────────────────────────┐
│ Users Table                                                       │
│ All registered users in the system                                │
├──┬──────────────┬─────────────────────┬───────────┬────────┬────┤
│# │ id           │ email               │ fullName  │ role   │... │
├──┼──────────────┼─────────────────────┼───────────┼────────┼────┤
│1 │ 173186880... │ admin@example.com   │ Admin     │ admin  │... │
│2 │ 173186890... │ farmer@example.com  │ John Doe  │ farmer │... │
│3 │ 173186900... │ driver@example.com  │ Jane      │ driver │... │
└──┴──────────────┴─────────────────────┴───────────┴────────┴────┘
```

### **Example: Viewing Warehouses Table**

```
┌────────────────────────────────────────────────────────────────────┐
│ Warehouses Table                                                    │
│ Warehouse facilities                                                │
├──┬────────────┬──────────────────────┬──────────────┬─────────────┤
│# │ id         │ warehouseName        │ maxCapacity  │ currentStock│
├──┼────────────┼──────────────────────┼──────────────┼─────────────┤
│1 │ wh_17318... │ Central Warehouse    │ 10000        │ 4500       │
│2 │ wh_17318... │ North Warehouse      │ 5000         │ 2300       │
│3 │ wh_17318... │ South Depot          │ 8000         │ 1200       │
└──┴────────────┴──────────────────────┴──────────────┴─────────────┘
```

### **Example: Expanded Row View**

When you click the expand arrow:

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
  "status": "active",
  "contactNumber": "+91-9876543211",
  "createdAt": "2025-11-01T10:00:00.000Z",
  "updatedAt": "2025-11-17T12:30:00.000Z"
}
```

---

## Understanding the Data Structure

### **How Data is Organized**

Your data IS stored in structured tables, just displayed through a KV store:

```
Traditional Database          Your Database (KV Store)
═══════════════════          ═══════════════════════════
SELECT * FROM users     →    kv.getByPrefix('user:')
SELECT * FROM batches   →    kv.getByPrefix('batch:')
SELECT * FROM warehouses →   kv.getByPrefix('warehouse:')

The result? IDENTICAL structured data!
```

### **What You See in Database Viewer**

✅ **Proper Tables** - Organized by entity type  
✅ **Columns & Rows** - Just like SQL databases  
✅ **Primary Keys** - Unique identifiers (id, email, token)  
✅ **Foreign Keys** - Relationships visible in data  
✅ **Structured Schema** - Consistent field names and types  

### **Example: Users Table Structure**

```
Column Name       Type        Description
───────────────────────────────────────────────────
id                string      Primary Key
email             string      Unique, indexed
fullName          string      Required
phoneNumber       string      Required
role              enum        admin|farmer|driver|...
status            enum        active|inactive|suspended
address           object      Nested address data
approvedBy        string      Foreign Key → users.id
createdAt         timestamp   Auto-generated
updatedAt         timestamp   Auto-updated
```

---

## Export & Backup

### **CSV Export (Single Table)**

**What it includes:**
- All visible columns
- All rows (respects search filter)
- Headers as first row
- Values properly escaped

**Use cases:**
- Import into Excel/Google Sheets
- Data analysis
- Reporting
- Sharing specific table data

**Example CSV output:**
```csv
id,email,fullName,role,status,createdAt
1731868800000_abc123,admin@example.com,Admin User,admin,active,2025-11-17T10:00:00.000Z
1731868900000_def456,farmer@example.com,John Farmer,farmer,active,2025-11-17T11:00:00.000Z
```

### **JSON Export (All Tables)**

**What it includes:**
- All 12 tables
- Complete data for each table
- Full JSON structure
- All nested objects and arrays

**Use cases:**
- Full database backup
- Migration to production
- Development testing
- Data recovery

**Example JSON structure:**
```json
{
  "users": [...],
  "sessions": [...],
  "warehouses": [...],
  "batches": [...],
  "procurements": [...],
  "pendingRegs": [...],
  "pendingWarehouses": [...],
  "farmerBatches": [...],
  "driverDeliveries": [...],
  "farmerVerifications": [...],
  "activities": [...],
  "loginHistory": [...]
}
```

---

## Common Tasks

### **Task 1: Find a Specific User**

1. Click **Users** table card
2. Type email or name in search box
3. View user details
4. Click expand (▶) to see full profile

### **Task 2: Check Warehouse Capacity**

1. Click **Warehouses** table card
2. Look at **currentStock** and **maxCapacity** columns
3. Calculate available: `maxCapacity - currentStock`
4. Export to CSV for analysis

### **Task 3: View All Activities**

1. Click **Activity Log** table card
2. See all system activities in chronological order
3. Search by user name or action type
4. Export for audit trail

### **Task 4: Check Active Sessions**

1. Click **Active Sessions** table card
2. See who's currently logged in
3. Check **expiresAt** to see when sessions expire
4. View **userAgent** to see devices used

### **Task 5: Review Pending Approvals**

1. Click **Pending Registrations** table card
2. See all users awaiting approval
3. Note **createdAt** to prioritize oldest requests
4. Cross-reference with main Users table

---

## Data Relationships

### **Visual Relationships in Tables**

When you view tables, you can see relationships through IDs:

**Example: Batch → Farmer Connection**
```
Batches Table:
┌────────────┬────────────────┬────────────┐
│ batchId    │ farmerId       │ farmerName │
├────────────┼────────────────┼────────────┤
│ BATCH-123  │ 173186880_xyz  │ John Doe   │
└────────────┴────────────────┴────────────┘
           ↓ (foreign key)
Users Table:
┌────────────────┬──────────────────┐
│ id             │ fullName         │
├────────────────┼──────────────────┤
│ 173186880_xyz  │ John Doe         │
└────────────────┴──────────────────┘
```

### **Following Relationships**

1. Note the ID in one table (e.g., `farmerId`)
2. Switch to related table (e.g., Users)
3. Search for that ID
4. View complete related record

---

## Technical Details

### **Backend API Endpoint**

```
GET /make-server-86ad68cb/database/all-data
Authorization: Required (Admin only)
```

**Response Structure:**
```json
{
  "users": [...],
  "sessions": [...],
  "warehouses": [...],
  // ... all other tables
  "summary": {
    "totalUsers": 47,
    "totalWarehouses": 8,
    "totalBatches": 23,
    "totalActivities": 156,
    "totalSessions": 12,
    "pendingApprovals": 5
  }
}
```

### **Data Processing**

1. **Fetch**: All data loaded from KV store using prefix queries
2. **Filter**: Remove internal keys (like `user_email:`)
3. **Clean**: Strip sensitive data (password hashes)
4. **Structure**: Organize into table format
5. **Display**: Render as HTML tables with search/filter

### **Security**

- ✅ **Admin-only access** - Requires admin authentication
- ✅ **Password masking** - Passwords shown as "********"
- ✅ **Session validation** - Checks for valid admin session
- ✅ **No mutations** - Read-only view (no delete/edit from viewer)

---

## Troubleshooting

### **Issue: "Failed to load database tables"**

**Solution:**
1. Refresh the page
2. Check you're logged in as admin
3. Verify your session hasn't expired
4. Click the Refresh button in Database Viewer

### **Issue: "No records in this table"**

**Reasons:**
- Table might genuinely be empty (e.g., no pending registrations)
- Search filter might be too restrictive
- Data might be in a different table

**Solution:**
1. Clear search box
2. Check other related tables
3. Verify data exists in Data Management tab

### **Issue: "Search not finding records"**

**Solution:**
- Search is case-insensitive
- Search looks in ALL columns
- Try partial match (e.g., "john" instead of "john@email.com")
- Clear search and browse manually

---

## Best Practices

### **Regular Backups**

1. Export full database (JSON) weekly
2. Store backups in safe location
3. Test restore process periodically

### **Data Auditing**

1. Review Activity Log regularly
2. Check for suspicious activities
3. Monitor user creation patterns
4. Track warehouse stock changes

### **Performance**

1. Search instead of scrolling through large tables
2. Export to CSV for Excel analysis of large datasets
3. Close expanded rows after viewing
4. Refresh periodically to see latest data

---

## Comparison: Database Viewer vs Data Management

| Feature | Database Viewer | Data Management |
|---------|----------------|-----------------|
| **Purpose** | View structured data | Cleanup & utilities |
| **Table View** | ✅ Yes, all tables | ❌ No |
| **Search** | ✅ Yes, per table | ❌ No |
| **Export CSV** | ✅ Yes | ❌ No |
| **Export JSON** | ✅ Yes (all data) | ✅ Yes (selective) |
| **Edit Data** | ❌ No (read-only) | ✅ Yes (some tables) |
| **Delete Records** | ❌ No | ✅ Yes (with utilities) |
| **Row Expansion** | ✅ Yes (full JSON) | ❌ No |
| **Best For** | Viewing & analyzing | Maintenance & cleanup |

**Recommendation**: Use **Database Viewer** for viewing and analyzing data, use **Data Management** for cleanup and maintenance tasks.

---

## Summary

The **Database Viewer** proves that your data **IS stored in structured tables** with:

✅ **12 Well-Organized Tables**  
✅ **Clear Columns and Rows**  
✅ **Searchable and Filterable**  
✅ **Exportable to CSV/JSON**  
✅ **Expandable for Full JSON View**  
✅ **Professional Database Management UI**  

**Your data is structured exactly like a traditional SQL database - you can now SEE it!** 🎉

---

**Last Updated**: November 17, 2025  
**Version**: 1.0  
**Access**: Admin users only  
**Location**: Admin Dashboard → Database Viewer
