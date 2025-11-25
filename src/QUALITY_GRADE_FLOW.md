# Quality Grade Flow Diagram

## Complete Tobacco Quality Grading Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                    TOBACCO PROCUREMENT WORKFLOW                      │
│                      WITH QUALITY GRADING                            │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: FARMER CREATES REQUEST
┌──────────────────────┐
│   Farmer Dashboard   │
│                      │
│  Creates Request:    │
│  - Location          │
│  - Tobacco Type      │
│  - Estimated Weight  │
│  ❌ No Grade Yet     │
└──────────────────────┘
          │
          │ Request submitted
          ▼

STEP 2: TECHNICIAN PROCURES & ASSIGNS GRADE ⭐
┌──────────────────────────────────────────┐
│        Technician Dashboard              │
│                                          │
│  Procures Tobacco & Creates Batch:      │
│  - Actual Weight: 500 kg                │
│  - Price: $50/kg                        │
│  - Moisture: 12%                        │
│  ✅ QUALITY GRADE: Grade A (Premium)    │  ◄─── GRADE ASSIGNED HERE
│  - Destination Warehouse                │
│  - Assigns to Driver                    │
└──────────────────────────────────────────┘
          │
          │ Batch created with Grade A
          ▼
    ┌──────────┐
    │  BATCH   │
    │  ─────   │
    │ Grade: A │  ◄─── Grade stored in batch
    │ 500 kg   │
    └──────────┘
          │
          │ Batch assigned to driver
          ▼

STEP 3: DRIVER TRANSPORT
┌──────────────────────┐
│   Driver Dashboard   │
│                      │
│  Picks up batch:     │
│  - Grade A           │
│  - 500 kg            │
│  GPS Tracking        │
│  Delivers to WH      │
└──────────────────────┘
          │
          │ Delivery notification
          ▼

STEP 4: WAREHOUSE RECEIVES (AUTO SEGREGATION) ⭐
┌────────────────────────────────────────────────────────┐
│         Warehouse Manager Dashboard                    │
│                                                        │
│  Stock In - Batch Delivered:                          │
│  ✅ System reads Grade from Batch: Grade A            │  ◄─── AUTO-DETECT
│  ✅ Weight: 500 kg                                     │
│                                                        │
│  WAREHOUSE STOCK UPDATED:                             │
│  ┌─────────────────────────────────────────┐          │
│  │  Total Stock:     +500 kg → 1500 kg     │          │
│  │  ────────────────────────────────────   │          │
│  │  🟢 Grade A:      +500 kg → 800 kg      │  ◄─── SEGREGATED
│  │  🔵 Grade B:      +0 kg → 500 kg        │
│  │  🟠 Grade C:      +0 kg → 200 kg        │
│  └─────────────────────────────────────────┘          │
└────────────────────────────────────────────────────────┘
          │
          │ Stock segregated
          ▼

STEP 5: STOCK OUT (OPTIONAL GRADE SELECTION) ⭐
┌────────────────────────────────────────────────────────┐
│         Warehouse Manager Dashboard                    │
│                                                        │
│  Stock Out to Customer:                               │
│  - Weight: 200 kg                                     │
│  - Destination: ABC Tobacco Co.                       │
│  ✅ Quality Grade: Grade A  ◄─── MANAGER SELECTS     │
│                                                        │
│  WAREHOUSE STOCK UPDATED:                             │
│  ┌─────────────────────────────────────────┐          │
│  │  Total Stock:     -200 kg → 1300 kg     │          │
│  │  ────────────────────────────────────   │          │
│  │  🟢 Grade A:      -200 kg → 600 kg      │  ◄─── DEDUCTED
│  │  🔵 Grade B:      -0 kg → 500 kg        │
│  │  🟠 Grade C:      -0 kg → 200 kg        │
│  └─────────────────────────────────────────┘          │
└────────────────────────────────────────────────────────┘
```

---

## Dashboard Views

### 📊 WAREHOUSE MANAGER DASHBOARD - OVERVIEW TAB

```
┌─────────────────────────────────────────────────────────────────┐
│  Inventory by Quality Grade                                     │
│  Total stock segregated across all warehouses                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────┐  ┌───────────────────┐  ┌──────────────┐│
│  │ 🟢 Grade A        │  │ 🔵 Grade B        │  │ 🟠 Grade C   ││
│  │ Premium           │  │ Standard          │  │ Economy      ││
│  │                   │  │                   │  │              ││
│  │   2,500 kg        │  │   1,800 kg        │  │   900 kg     ││
│  │   45.5% of total  │  │   32.7% of total  │  │  16.4% total ││
│  └───────────────────┘  └───────────────────┘  └──────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 🏢 INDIVIDUAL WAREHOUSE CARD

```
┌──────────────────────────────────────────────────────────────┐
│  Central Warehouse - Mumbai                         [Active]  │
│  Location: Andheri East, Mumbai, Maharashtra, India          │
├──────────────────────────────────────────────────────────────┤
│  Current: 1,500 kg  │ Capacity: 5,000 kg  │ Utilization: 30% │
├──────────────────────────────────────────────────────────────┤
│  Stock by Quality Grade:                                      │
│                                                               │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐ │
│  │ 🟢 Grade A     │  │ 🔵 Grade B     │  │ 🟠 Grade C     │ │
│  │ Premium        │  │ Standard       │  │ Economy        │ │
│  │   800 kg       │  │   500 kg       │  │   200 kg       │ │
│  └────────────────┘  └────────────────┘  └────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### 📝 STOCK MOVEMENTS TABLE

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Stock Movements                                                         │
├──────────────┬────────┬────────────┬───────┬──────────┬────────────────┤
│ Date & Time  │  Type  │ Warehouse  │Weight │  Grade   │    Details     │
├──────────────┼────────┼────────────┼───────┼──────────┼────────────────┤
│ 2025-11-13   │ In ⬆️  │ Central WH │+500kg │🟢Grade A │Batch: #B4F82A  │
│ 14:30        │        │            │       │          │                │
├──────────────┼────────┼────────────┼───────┼──────────┼────────────────┤
│ 2025-11-13   │ Out ⬇️ │ Central WH │-200kg │🟢Grade A │To: ABC Tobacco │
│ 16:45        │        │            │       │          │                │
├──────────────┼────────┼────────────┼───────┼──────────┼────────────────┤
│ 2025-11-12   │ In ⬆️  │ East WH    │+300kg │🔵Grade B │Batch: #C7G21F  │
│ 11:20        │        │            │       │          │                │
└──────────────┴────────┴────────────┴───────┴──────────┴────────────────┘
```

### 🚚 DELIVERIES TAB

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Incoming Deliveries                                                        │
├──────────┬─────────┬───────────┬────────┬──────────┬──────────┬──────────┤
│ Batch ID │ Farmer  │Technician │ Weight │  Grade   │ Location │  Status  │
├──────────┼─────────┼───────────┼────────┼──────────┼──────────┼──────────┤
│ #B4F82A  │ Ramesh  │ Suresh K. │ 500 kg │🟢Grade A │ Nashik   │In Transit│
├──────────┼─────────┼───────────┼────────┼──────────┼──────────┼──────────┤
│ #C7G21F  │ Priya S.│ Amit P.   │ 300 kg │🔵Grade B │ Pune     │Delivered │
├──────────┼─────────┼───────────┼────────┼──────────┼──────────┼──────────┤
│ #D2H94M  │ Kumar R.│ Raj M.    │ 150 kg │🟠Grade C │ Nashik   │Picked Up │
└──────────┴─────────┴───────────┴────────┴──────────┴──────────┴──────────┘
```

---

## 🎨 Color Coding Reference

| Grade | Color  | Badge Color | Use Case              |
|-------|--------|-------------|-----------------------|
| A     | 🟢 Green | bg-green-600 | Premium quality       |
| B     | 🔵 Blue  | bg-blue-600  | Standard quality      |
| C     | 🟠 Orange| bg-orange-600| Economy quality       |

---

## ✅ Key Features

1. **Automatic Grade Detection**: System reads grade from batch during Stock In
2. **Real-time Segregation**: Stock instantly categorized by quality
3. **Visual Clarity**: Color-coded throughout all interfaces
4. **Grade-Specific Stock Out**: Option to specify which grade to ship
5. **Complete Traceability**: Every movement records the quality grade
6. **Dashboard Analytics**: View grade distribution across all warehouses
7. **Validation**: Prevents removing more stock than available for a specific grade

---

## 🔄 Data Flow Summary

```
Technician selects Grade → Stored in Batch → Batch delivered → 
Auto-detected at Stock In → Segregated in Warehouse → 
Tracked in movements → Displayed in Dashboard → 
Optional selection in Stock Out → Complete traceability
```
