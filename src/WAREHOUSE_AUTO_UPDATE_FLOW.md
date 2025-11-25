# Warehouse Stock Auto-Update Flow Diagram

## 🔄 Complete Flow Visualization

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    WAREHOUSE STOCK AUTO-UPDATE SYSTEM                    │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────────────┐
│              │         │              │         │                      │
│   DRIVER     │────────▶│   SERVER     │────────▶│ WAREHOUSE DASHBOARD  │
│   (Mobile)   │         │  (Backend)   │         │   (Auto-Updates)     │
│              │         │              │         │                      │
└──────────────┘         └──────────────┘         └──────────────────────┘
      │                         │                           │
      │                         │                           │
      ▼                         ▼                           ▼
┌──────────────┐         ┌──────────────┐         ┌──────────────────────┐
│ 1. Complete  │         │ 2. Process   │         │ 3. Auto-Refresh      │
│    Delivery  │         │    Delivery  │         │    (Every 30s)       │
└──────────────┘         └──────────────┘         └──────────────────────┘
```

---

## 📊 Step-by-Step Flow

### Phase 1: Driver Delivers Batch 🚛

```
Driver Dashboard
┌─────────────────────────────────────┐
│  Live Tracking                      │
│                                     │
│  1. Click "Start Tracking"          │
│  2. Select Warehouse                │
│  3. Click "Complete Delivery"       │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  Destination: Warehouse A   │   │
│  │  Batch: TB-2024-001         │   │
│  │  Weight: 150 kg             │   │
│  │  Grade: A (Premium)         │   │
│  └─────────────────────────────┘   │
│                                     │
│       [Complete Delivery] ✓         │
└─────────────────────────────────────┘
           │
           │ HTTP POST /batch/deliver
           ▼
```

### Phase 2: Server Processing ⚙️

```
Backend Server (index.tsx)
┌─────────────────────────────────────────────────────────┐
│  Delivery Completion Handler                            │
│                                                          │
│  1. ✓ Update Batch Status                               │
│     batch.status = 'delivered_to_warehouse'             │
│                                                          │
│  2. ✓ Get Warehouse Record                              │
│     warehouse = getWarehouse(warehouseId)               │
│                                                          │
│  3. ✓ Calculate New Stock                               │
│     newStock = currentStock + batchWeight               │
│     newStock = 1000kg + 150kg = 1150kg                  │
│                                                          │
│  4. ✓ Update Grade-Specific Stock                       │
│     if (grade === 'A') {                                │
│       gradeAStock += 150kg                              │
│     }                                                    │
│                                                          │
│  5. ✓ Save Warehouse Record                             │
│     warehouse.currentStock = 1150kg                     │
│     warehouse.gradeAStock = 350kg (was 200kg)           │
│                                                          │
│  6. ✓ Create Stock Movement Audit                       │
│     type: 'in'                                          │
│     weightKg: 150                                       │
│     qualityGrade: 'A'                                   │
│     batchId: 'TB-2024-001'                              │
│                                                          │
│  7. ✓ Send Notification                                 │
│     to: Warehouse Manager                               │
│     message: "Stock Received: +150kg (Grade A)"         │
│                                                          │
│  8. ✓ Return Success                                    │
│     { success: true, newStock: 1150 }                   │
└─────────────────────────────────────────────────────────┘
           │
           │ Database Updated
           ▼
```

### Phase 3: Dashboard Auto-Refresh 🔄

```
Warehouse Manager Dashboard
┌─────────────────────────────────────────────────────────┐
│  Auto-Refresh Mechanism (every 30 seconds)              │
│                                                          │
│  useEffect(() => {                                      │
│    fetchWarehouseData();                                │
│                                                          │
│    setInterval(() => {                                  │
│      console.log('Auto-refreshing...');                 │
│      fetchWarehouseData(); // ← Runs every 30s          │
│    }, 30000);                                           │
│  }, []);                                                │
│                                                          │
│  ┌────────────────────────────────────────────────┐     │
│  │  fetchWarehouseData() Function:                │     │
│  │                                                 │     │
│  │  1. Fetch warehouse details from API           │     │
│  │  2. Compare new stock with previous stock      │     │
│  │  3. If stock increased:                        │     │
│  │     - Show toast notification                  │     │
│  │     - Calculate increase amount                │     │
│  │  4. Update all state variables                 │     │
│  │  5. Refresh UI components                      │     │
│  │  6. Update last refresh timestamp              │     │
│  └────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
           │
           │ GET /warehouse/my-warehouse
           ▼
```

### Phase 4: Stock Comparison & Notification 📢

```
Stock Change Detection
┌─────────────────────────────────────────────────────────┐
│  if (newStock > previousStock) {                        │
│                                                          │
│    Previous Stock: 1000 kg                              │
│    New Stock:      1150 kg                              │
│    Increase:       +150 kg                              │
│                                                          │
│    Show Notification:                                   │
│    ┌──────────────────────────────────────────────┐    │
│    │  📦 New Stock Received!                      │    │
│    │  +150kg delivered to warehouse               │    │
│    │                                              │    │
│    │  [Dismiss in 5 seconds]                      │    │
│    └──────────────────────────────────────────────┘    │
│  }                                                       │
└─────────────────────────────────────────────────────────┘
           │
           │ UI Updates
           ▼
```

### Phase 5: UI Components Update 🎨

```
Dashboard UI Updates (Automatic)
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  🔄 Auto-Refresh Enabled                        │   │
│  │  Last updated: 3:45:23 PM [Refresh Now]         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────┬─────────────────┬──────────────┐  │
│  │ Current Stock   │ Capacity Usage  │ Pending      │  │
│  │                 │                 │ Deliveries   │  │
│  │ 1,150 kg ↑     │ 23.0% ↑        │ 3            │  │
│  │ of 5000 kg     │ 850 kg avail.  │ movements    │  │
│  └─────────────────┴─────────────────┴──────────────┘  │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Inventory by Quality Grade                     │   │
│  │                                                  │   │
│  │  Grade A: 350 kg ↑ (30.4%)  [Premium]          │   │
│  │  Grade B: 600 kg    (52.2%)  [Standard]         │   │
│  │  Grade C: 200 kg    (17.4%)  [Economy]          │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Recent Stock Movements                          │   │
│  │                                                  │   │
│  │  ↑ In  | 150 kg | Grade A | TB-2024-001        │   │
│  │  Time: 3:45 PM | Balance: 1150 kg               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🕐 Timeline Visualization

```
Time: 0s
┌──────────────────────────────────────────────────────┐
│ Driver clicks "Complete Delivery"                    │
└──────────────────────────────────────────────────────┘

Time: 0.5s
┌──────────────────────────────────────────────────────┐
│ Server processes delivery and updates stock          │
│ Database: warehouse.currentStock = 1150kg            │
└──────────────────────────────────────────────────────┘

Time: 1s - 30s
┌──────────────────────────────────────────────────────┐
│ Warehouse dashboard waiting for next auto-refresh    │
│ [Auto-refresh runs every 30 seconds]                 │
└──────────────────────────────────────────────────────┘

Time: 30s (or when manual refresh clicked)
┌──────────────────────────────────────────────────────┐
│ Dashboard fetches latest data                        │
│ Detects stock increase: 1000kg → 1150kg              │
└──────────────────────────────────────────────────────┘

Time: 30.5s
┌──────────────────────────────────────────────────────┐
│ 📦 Toast Notification Appears                        │
│ "New Stock Received! +150kg delivered"               │
└──────────────────────────────────────────────────────┘

Time: 30.5s - 35.5s
┌──────────────────────────────────────────────────────┐
│ Notification displays for 5 seconds                  │
│ All UI components update with new values             │
└──────────────────────────────────────────────────────┘

Time: 35.5s
┌──────────────────────────────────────────────────────┐
│ Notification fades out                               │
│ Dashboard shows updated stock: 1150kg                │
└──────────────────────────────────────────────────────┘

Time: 60s
┌──────────────────────────────────────────────────────┐
│ Next auto-refresh cycle (confirms stock still 1150)  │
│ No notification (stock didn't change)                │
└──────────────────────────────────────────────────────┘
```

---

## 🔄 Refresh Cycle Diagram

```
                    AUTO-REFRESH CYCLE
                    
    ┌────────────────────────────────────┐
    │      Dashboard Mounted             │
    │   (useEffect initializes)          │
    └──────────────┬─────────────────────┘
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Immediate Fetch (t=0s)           │
    │   - Get warehouse details          │
    │   - Get stats                      │
    │   - Get movements                  │
    │   - Get deliveries                 │
    └──────────────┬─────────────────────┘
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Set Interval Timer               │
    │   (triggers every 30 seconds)      │
    └──────────────┬─────────────────────┘
                   │
                   ▼
         ╔═════════════════════╗
         ║   Wait 30 seconds   ║
         ╚═════════╤═══════════╝
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Auto-Refresh Trigger (t=30s)     │
    │   console.log('Auto-refreshing')   │
    └──────────────┬─────────────────────┘
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Fetch Latest Data                │
    │   - API: /warehouse/my-warehouse   │
    │   - API: /warehouse/my-stats       │
    │   - API: /warehouse/my-movements   │
    │   - API: /warehouse/my-deliveries  │
    └──────────────┬─────────────────────┘
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Compare Stock Levels             │
    │   newStock > previousStock?        │
    └──────────┬─────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
      YES              NO
       │                │
       ▼                ▼
┌─────────────┐  ┌──────────────┐
│ Show Toast  │  │ Silent       │
│ Notification│  │ Update       │
└──────┬──────┘  └──────┬───────┘
       │                │
       └────────┬───────┘
                │
                ▼
    ┌────────────────────────────────────┐
    │   Update UI Components             │
    │   - Stock values                   │
    │   - Grade breakdown                │
    │   - Capacity usage                 │
    │   - Movement list                  │
    └──────────────┬─────────────────────┘
                   │
                   ▼
    ┌────────────────────────────────────┐
    │   Update Last Refresh Time         │
    │   lastRefreshTime = new Date()     │
    └──────────────┬─────────────────────┘
                   │
                   ▼
         ╔═════════════════════╗
         ║   Wait 30 seconds   ║
         ╚═════════╤═══════════╝
                   │
                   └──────┐
                          │
                          ▼
                   (Cycle repeats)
```

---

## 📱 User Interface Flow

```
WAREHOUSE MANAGER VIEW

┌─────────────────────────────────────────────────────────┐
│  CropTrace360 - Warehouse Manager Dashboard            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  [Dashboard] [Deliveries] [Inventory] [Movements]       │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  🔄 Auto-Refresh Enabled                       │    │
│  │  Dashboard updates every 30 seconds            │    │
│  │  Last updated: 3:45:23 PM  [Refresh Now] ●     │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────┐  ┌────────────────┐               │
│  │ Current Stock  │  │ Capacity Usage │               │
│  │                │  │                │               │
│  │ 1,150 kg ↑    │  │ 23.0% ↑       │               │
│  └────────────────┘  └────────────────┘               │
│                                                          │
│  ┌──────────────────────────────────────────────┐      │
│  │  Quality Grade Breakdown                     │      │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐    │      │
│  │  │ Grade A  │ │ Grade B  │ │ Grade C  │    │      │
│  │  │ 350 kg ↑ │ │ 600 kg   │ │ 200 kg   │    │      │
│  │  │ Premium  │ │ Standard │ │ Economy  │    │      │
│  │  └──────────┘ └──────────┘ └──────────┘    │      │
│  └──────────────────────────────────────────────┘      │
│                                                          │
└─────────────────────────────────────────────────────────┘

         ↓ When Stock Increases ↓

┌─────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────┐      │
│  │  📦 New Stock Received!                      │      │
│  │  +150kg delivered to warehouse               │      │
│  │                                    [Dismiss]  │      │
│  └──────────────────────────────────────────────┘      │
│                                                          │
│  All values update automatically:                       │
│  - Total stock increases                                │
│  - Grade A stock increases                              │
│  - Capacity % recalculates                              │
│  - New movement record appears                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🔍 Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      DATA FLOW LAYERS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Layer 1: User Action (Driver)                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Driver → Complete Delivery → API Call             │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  Layer 2: Server Processing                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Validate → Update Batch → Calculate Stock         │    │
│  │  → Update Warehouse → Create Movement              │    │
│  │  → Send Notification → Save to DB                  │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  Layer 3: Database Storage                                  │
│  ┌────────────────────────────────────────────────────┐    │
│  │  warehouse:xxx → Updated                            │    │
│  │  batch:xxx → Status changed                         │    │
│  │  stock_movement:xxx → Created                       │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  Layer 4: Auto-Refresh (Every 30s)                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Timer → API Call → Fetch Data → Compare           │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  Layer 5: UI Update                                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Detect Change → Show Notification                  │    │
│  │  → Update State → Re-render Components             │    │
│  └────────────────────────────────────────────────────┘    │
│                           │                                  │
│                           ▼                                  │
│  Layer 6: User Sees Update                                  │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Warehouse Manager sees new stock value            │    │
│  │  Toast notification appears                         │    │
│  │  All cards refresh with new data                    │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## ⚡ Performance Metrics

```
Action                      Response Time    Frequency
─────────────────────────   ─────────────   ──────────────
Driver completes delivery   < 1 second      Per delivery
Server processes stock      < 500ms         Per delivery
Database update             < 200ms         Per delivery
Auto-refresh triggers       Instant         Every 30s
API data fetch              < 1 second      Every 30s
UI update                   < 100ms         Every 30s
Notification display        Instant         On stock change
Stock comparison            < 10ms          Every 30s

Total Delivery → Update:    ≤ 30 seconds    (worst case)
                            ≤ 2 seconds     (if manual refresh)
```

---

## 🎯 Key Points

1. **Automatic**: No user action required
2. **Fast**: Updates within 30 seconds
3. **Reliable**: Always fetches latest data
4. **Visible**: Clear indicators and notifications
5. **Manual Override**: Refresh Now button available
6. **Complete**: All tabs and components update
7. **Auditable**: Every change is logged
8. **Secure**: Role-based access control

---

**Last Updated:** November 15, 2024
**System:** CropTrace360 v2.5
**Component:** Warehouse Management System
