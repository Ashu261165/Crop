# Warehouse Management System - Complete Guide

## Overview

The CropTrace360 application now includes a comprehensive **Warehouse Management System** with a dedicated **Warehouse Manager** role. This system allows you to manage warehouses, track stock movements (in/out), view all deliveries, and monitor inventory across all warehouse locations.

---

## 🎯 Features

### 1. **Warehouse Manager Role**
- New dedicated role: `warehouse_manager`
- Complete dashboard with 4 main sections
- Real-time stock tracking and reporting
- Integration with existing procurement and delivery system

### 2. **Warehouse Management**
- ✅ Create new warehouses with complete details
- ✅ View all warehouses with utilization metrics
- ✅ Update warehouse information
- ✅ Delete warehouses (only if empty)
- ✅ Track capacity and current stock levels

### 3. **Stock Management**
- ✅ Record stock IN (when deliveries arrive)
- ✅ Record stock OUT (when distributing to destinations)
- ✅ Complete movement history with timestamps
- ✅ Automatic balance calculation
- ✅ Link stock movements to batch deliveries

### 4. **Delivery Tracking**
- ✅ View all tobacco deliveries and shipments
- ✅ See delivery status in real-time
- ✅ Track driver assignments
- ✅ Monitor pending deliveries

### 5. **Dashboard Analytics**
- ✅ Total warehouses and active count
- ✅ Total stock across all warehouses
- ✅ Overall capacity utilization
- ✅ Pending deliveries count
- ✅ Daily movement statistics
- ✅ Recent movement feed

---

## 🚀 Quick Start

### Step 1: Create a Warehouse Manager User

1. **Register a new user** (or use existing unassigned user)
2. **Admin approves** and assigns `Warehouse Manager` role
3. User logs in and accesses Warehouse Manager Dashboard

### Step 2: Create Your First Warehouse

1. Navigate to **Warehouses** tab
2. Click **"Create Warehouse"** button
3. Fill in required details:
   - **Warehouse Name** (e.g., "Central Warehouse")
   - **Address** (complete address)
   - **City**
   - **District**
   - **State**
   - **Country**
   - **Max Capacity (kg)** (e.g., 10000)
4. Click **"Create Warehouse"**

### Step 3: Record Stock In

1. Navigate to **Stock Management** tab
2. Click **"Stock In"** button
3. Fill in details:
   - Select **Warehouse**
   - Enter **Weight (kg)**
   - Optionally link to **Batch ID** (from deliveries)
   - Add **Notes** if needed
4. Click **"Record Stock In"**

Stock is automatically added to warehouse inventory!

### Step 4: Record Stock Out

1. Navigate to **Stock Management** tab
2. Click **"Stock Out"** button
3. Fill in details:
   - Select **Warehouse**
   - Enter **Weight (kg)**
   - Enter **Destination** (where stock is going)
   - Add **Notes** if needed
4. Click **"Record Stock Out"**

Stock is automatically deducted from warehouse inventory!

### Step 5: Monitor Deliveries

1. Navigate to **Deliveries** tab
2. View all tobacco deliveries/shipments
3. See status, driver assignments, and tracking info
4. Monitor pending deliveries waiting for warehouse arrival

---

## 📊 Dashboard Sections

### 1. **Overview Tab**
Shows comprehensive summary:
- Summary cards (warehouses, stock, utilization, deliveries)
- Warehouses overview with utilization bars
- Recent stock movements feed

### 2. **Warehouses Tab**
Complete warehouse management:
- List all warehouses
- Create new warehouses
- View capacity and utilization
- Edit warehouse details
- Delete empty warehouses
- Color-coded utilization bars (green/yellow/red)

### 3. **Stock Management Tab**
Track all inventory movements:
- Stock In/Out action buttons
- Complete movement history table
- Filter by type (in/out)
- Link to batch deliveries
- Track who recorded each movement
- Balance after each movement

### 4. **Deliveries Tab**
Monitor all shipments:
- View all batches/deliveries
- See batch status
- Track driver assignments
- Monitor pickup locations
- Check destinations
- View creation dates

---

## 🔗 Integration with Other Roles

### **Integration with Driver Dashboard**
- When driver completes delivery, status updates to "delivered"
- Warehouse manager can then record Stock In and link to batch ID
- Automatic status update to "delivered_to_warehouse"

### **Integration with Technician Dashboard**
- Technician creates procurement batch
- Batch becomes available for driver assignment
- Warehouse manager sees all batches in Deliveries tab
- Can track from creation to warehouse arrival

### **Integration with Admin Dashboard**
- Admin can assign Warehouse Manager role
- Admin can view all warehouse activities in Activity Feed
- Admin has access to all warehouse data

### **Integration with Farmer Dashboard**
- Farmer submits procurement request
- Technician procures batch
- Driver delivers batch
- Warehouse manager receives and stocks batch
- Complete traceability maintained

---

## 📋 API Endpoints

All warehouse management endpoints are now available:

### **Warehouse Endpoints**
```
POST   /make-server-86ad68cb/warehouses                    # Create warehouse
GET    /make-server-86ad68cb/warehouses                    # Get all warehouses
GET    /make-server-86ad68cb/warehouses/:id                # Get single warehouse
PUT    /make-server-86ad68cb/warehouses/:id                # Update warehouse
DELETE /make-server-86ad68cb/warehouses/:id                # Delete warehouse
```

### **Stock Management Endpoints**
```
POST   /make-server-86ad68cb/stock/in                      # Record stock in
POST   /make-server-86ad68cb/stock/out                     # Record stock out
GET    /make-server-86ad68cb/stock/movements               # Get all movements
GET    /make-server-86ad68cb/warehouses/:id/stock-report  # Get warehouse report
```

### **Dashboard & Deliveries**
```
GET    /make-server-86ad68cb/warehouse/dashboard           # Get dashboard summary
GET    /make-server-86ad68cb/deliveries/all                # Get all deliveries
```

---

## 🎨 Warehouse Details Structure

When creating a warehouse, the following fields are required:

```typescript
{
  warehouseName: string;      // e.g., "Central Warehouse"
  address: string;            // e.g., "123 Main Street"
  city: string;               // e.g., "Mumbai"
  district: string;           // e.g., "Mumbai Suburban"
  state: string;              // e.g., "Maharashtra"
  country: string;            // e.g., "India"
  maxCapacityKg: number;      // e.g., 10000
}
```

The system automatically tracks:
- Current stock (kg)
- Creation timestamp
- Created by user
- Status (active/inactive)
- Last update timestamp

---

## 🔄 Stock Movement Flow

### **Stock In Flow:**
1. Driver delivers batch to warehouse
2. Warehouse manager records Stock In
3. Links to batch ID (optional but recommended)
4. System updates:
   - Warehouse current stock increases
   - Stock movement recorded
   - Batch status updates to "delivered_to_warehouse"
   - Activity feed updated

### **Stock Out Flow:**
1. Stock needs to be distributed to destination
2. Warehouse manager records Stock Out
3. Specifies destination (factory, distributor, etc.)
4. System updates:
   - Warehouse current stock decreases
   - Stock movement recorded
   - Activity feed updated

---

## 📈 Capacity Management

### **Utilization Colors:**
- 🟢 **Green** (0-70%): Normal operation
- 🟡 **Yellow** (70-90%): Approaching capacity
- 🔴 **Red** (90-100%): Near or at capacity

### **Capacity Checks:**
- System prevents Stock In if it would exceed max capacity
- Warning displayed when trying to exceed
- Must increase capacity or distribute stock first

### **Stock Checks:**
- System prevents Stock Out if insufficient stock
- Error displayed showing available stock
- Cannot record negative stock

---

## 🔔 Notifications & Activity Feed

All warehouse activities are logged:
- ✅ Warehouse created
- ✅ Warehouse updated
- ✅ Warehouse deleted
- ✅ Stock in recorded
- ✅ Stock out recorded

Activities appear in:
- Admin dashboard activity feed
- Real-time notification system
- Recent movements section

---

## 👥 Role Permissions

### **Warehouse Manager Can:**
- ✅ Create, update, delete warehouses
- ✅ Record stock in/out movements
- ✅ View all deliveries
- ✅ Access warehouse reports
- ✅ Monitor inventory levels
- ✅ View dashboard analytics

### **Warehouse Manager Cannot:**
- ❌ Approve users (Admin only)
- ❌ Create batches (Technician only)
- ❌ Accept deliveries (Driver only)
- ❌ Submit procurement requests (Farmer only)

### **Admin Can:**
- ✅ Everything Warehouse Manager can do
- ✅ Plus all admin functions

---

## 🛠️ Technical Implementation

### **Backend:**
- 13 new API endpoints
- Warehouse CRUD operations
- Stock movement tracking
- Integration with existing batch system
- Activity logging

### **Frontend:**
- Complete WarehouseManagerDashboard component
- 4 tabbed sections (Overview, Warehouses, Stock, Deliveries)
- Real-time data updates
- Responsive design
- Form validation

### **Database:**
- Warehouse records stored with prefix `warehouse:`
- Stock movements stored with prefix `stock_movement:warehouseId:`
- Linked to existing batch system
- Activity feed integration

---

## 📝 Best Practices

### **1. Link Stock In to Batches**
Always link Stock In movements to batch IDs when recording delivered tobacco. This maintains complete traceability.

### **2. Add Detailed Notes**
Include relevant information in notes field:
- Quality observations
- Issues during delivery
- Special handling requirements

### **3. Monitor Capacity**
Regularly check utilization percentages and plan distribution to avoid capacity issues.

### **4. Regular Reporting**
Use the stock report endpoint to generate periodic warehouse reports for management.

### **5. Verify Driver Deliveries**
Cross-check Stock In records with driver delivery confirmations to ensure accuracy.

---

## 🐛 Troubleshooting

### **Issue: Cannot delete warehouse**
**Solution:** Warehouse must have 0 current stock. Record Stock Out to empty warehouse first.

### **Issue: Stock In exceeds capacity**
**Solution:** Reduce the amount being recorded, or increase warehouse max capacity.

### **Issue: Insufficient stock for Stock Out**
**Solution:** Check current stock level and reduce the amount being removed.

### **Issue: Cannot see deliveries**
**Solution:** Ensure you're logged in as Warehouse Manager or Admin.

---

## 🎉 What's Integrated

✅ **Backend Server** - 13 new endpoints in `/supabase/functions/server/index.tsx`  
✅ **Warehouse Manager Dashboard** - `/components/WarehouseManagerDashboard.tsx`  
✅ **App Routing** - Updated `/App.tsx` to handle warehouse_manager role  
✅ **Role Assignment** - Updated PendingRegistrations for warehouse_manager  
✅ **Database Management** - Updated DataManagement for warehouse_manager  
✅ **Role Colors** - Purple badge for warehouse manager role  

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify user has warehouse_manager role assigned
3. Ensure backend server is running
4. Check network requests in browser DevTools

---

## 🎯 Next Steps

Now that warehouse management is integrated:

1. **Test the Complete Flow:**
   - Create warehouse → Record stock in → Check inventory → Record stock out

2. **Create Multiple Warehouses:**
   - Set up warehouses in different locations

3. **Link to Deliveries:**
   - Record Stock In with batch IDs from driver deliveries

4. **Monitor Analytics:**
   - Use Overview dashboard to track overall inventory

5. **Generate Reports:**
   - Use stock report API for detailed warehouse analysis

---

## ✨ Key Features Summary

🏢 **Warehouse Management** - Create, update, delete, track  
📦 **Stock Tracking** - In/out movements with complete history  
🚚 **Delivery Monitoring** - View all shipments and status  
📊 **Analytics Dashboard** - Real-time metrics and summaries  
🔗 **Full Integration** - Works with all existing roles  
🎨 **Beautiful UI** - Modern, responsive interface  
🔔 **Activity Logging** - All actions tracked  
✅ **Validation** - Capacity checks, stock checks  

---

**Warehouse Management System is now fully operational! 🎉**

Create your first warehouse manager user and start managing your tobacco inventory today!
