# Warehouse Capacity Management - Visual Flow Guide

## 🏢 Complete Warehouse Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WAREHOUSE LIFECYCLE                               │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: WAREHOUSE REGISTRATION
════════════════════════════════════════════════════════════════════

┌──────────────┐
│ Warehouse    │
│ Manager      │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────┐
│  Warehouse Registration Form             │
│  ┌────────────────────────────────────┐  │
│  │ Warehouse Name: Central Tobacco   │  │
│  │ Manager Name: John Manager        │  │
│  │ Email: manager@warehouse.com      │  │
│  │ Phone: +1234567890                │  │
│  │ Address: 123 Industrial Park Rd   │  │
│  │ City: Springfield                 │  │
│  │ State: Illinois                   │  │
│  │ ZIP: 62701                        │  │
│  │ Capacity: 100,000 kg  ⭐          │  │
│  │ Type: Climate Controlled          │  │
│  │ Facilities: Loading docks...      │  │
│  │ Certifications: ISO 9001...       │  │
│  └────────────────────────────────────┘  │
└──────────────┬───────────────────────────┘
               │
               ▼
        ┌──────────────┐
        │ Submit       │
        └──────┬───────┘
               │
               ▼
     ┌──────────────────┐
     │ Status: PENDING  │
     └──────────────────┘


STEP 2: ADMIN APPROVAL
════════════════════════════════════════════════════════════════════

┌──────────────┐
│ Admin        │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────┐
│  Pending Warehouse Registrations         │
│  ┌────────────────────────────────────┐  │
│  │ Central Tobacco Storage            │  │
│  │ Manager: John Manager              │  │
│  │ Location: Springfield, IL          │  │
│  │ Capacity: 100,000 kg              │  │
│  │ Type: Climate Controlled           │  │
│  │                                    │  │
│  │ [Approve] [Reject]                │  │
│  └────────────────────────────────────┘  │
└──────────────┬───────────────────────────┘
               │ Click Approve
               ▼
        ┌─────────────────────────────────┐
        │  CREATE TWO RECORDS:            │
        │                                 │
        │  1️⃣ Warehouse Record            │
        │     warehouse:abc123            │
        │     - Name: Central Tobacco     │
        │     - maxCapacityKg: 100,000   │
        │     - currentStockKg: 0        │
        │     - gradeAStockKg: 0         │
        │     - gradeBStockKg: 0         │
        │     - gradeCStockKg: 0         │
        │     - status: active           │
        │                                 │
        │  2️⃣ Warehouse Manager User      │
        │     user:xyz789                 │
        │     - role: warehouse_manager   │
        │     - warehouseId: abc123       │
        │     - status: active            │
        └─────────────────────────────────┘


STEP 3: BATCH CREATION WITH WAREHOUSE SELECTION
════════════════════════════════════════════════════════════════════

┌──────────────┐
│ Technician   │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  Create Batch from Procurement Request                       │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Farmer: Smith Farm                                     │  │
│  │ Tobacco Type: Flue-Cured Virginia                      │  │
│  │ Weight: 5,000 kg                                       │  │
│  │ Price/kg: ₹150                                         │  │
│  │ Grade: Grade A  ⭐                                      │  │
│  │ Moisture: 12.5%                                        │  │
│  │ Destination: Central Warehouse                         │  │
│  │                                                        │  │
│  │ Select Warehouse: ⭐                                    │  │
│  │ ┌───────────────────────────────────────────────────┐  │  │
│  │ │ Central Tobacco Storage • Springfield            │  │  │
│  │ │ Available: 100,000kg • 0% full ✅                │  │  │
│  │ ├───────────────────────────────────────────────────┤  │  │
│  │ │ Northern Distribution • Chicago                   │  │  │
│  │ │ Available: 75,000kg • 25% full ✅                │  │  │
│  │ ├───────────────────────────────────────────────────┤  │  │
│  │ │ Western Processing • Denver                       │  │  │
│  │ │ Available: 2,000kg • 96% full ⚠️ Insufficient    │  │  │
│  │ │ (DISABLED - Not enough capacity)                  │  │  │
│  │ └───────────────────────────────────────────────────┘  │  │
│  │                                                        │  │
│  │ ℹ️ Stock will be automatically added on delivery      │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────┬───────────────────────────────────────────────┘
               │
               ▼
        ┌─────────────────────────────────┐
        │  CAPACITY VALIDATION             │
        │                                  │
        │  Batch Weight: 5,000 kg         │
        │  Warehouse: Central Tobacco      │
        │  Max Capacity: 100,000 kg       │
        │  Current Stock: 0 kg            │
        │  Available: 100,000 kg          │
        │                                  │
        │  ✅ 5,000 < 100,000              │
        │  ✅ SUFFICIENT CAPACITY          │
        │  ✅ ALLOW BATCH CREATION         │
        └─────────────┬───────────────────┘
                      │
                      ▼
               ┌──────────────────┐
               │ Batch Created    │
               │ BATCH-169..ABC   │
               │ warehouseId: set │
               │ Status: Ready    │
               └──────────────────┘


STEP 4: DRIVER DELIVERY PROCESS
════════════════════════════════════════════════════════════════════

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│ Driver       │  -->  │ Accept       │  -->  │ Pickup       │
│ Dashboard    │       │ Delivery     │       │ Batch        │
└──────────────┘       └──────────────┘       └──────┬───────┘
                                                      │
                                                      ▼
                                            ┌──────────────────┐
                                            │ In Transit       │
                                            │ Status: Picked Up│
                                            └──────┬───────────┘
                                                   │
                                                   ▼
                                       ┌───────────────────────┐
                                       │ Confirm Delivery      │
                                       │ ┌──────────────────┐  │
                                       │ │ Receiver: WH Mgr │  │
                                       │ │ Notes: Good cond.│  │
                                       │ └──────────────────┘  │
                                       └───────┬───────────────┘
                                               │
                                               ▼


STEP 5: AUTOMATIC WAREHOUSE STOCK UPDATE ⭐
════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────┐
│  WAREHOUSE STOCK UPDATE TRIGGERED                           │
└─────────────────────────────────────────────────────────────┘

BEFORE DELIVERY:
┌────────────────────────────────────┐
│ Central Tobacco Storage            │
├────────────────────────────────────┤
│ Total Stock: 0 kg                  │
│ Grade A: 0 kg                      │
│ Grade B: 0 kg                      │
│ Grade C: 0 kg                      │
│ Available: 100,000 kg (0% full)    │
└────────────────────────────────────┘

        ⬇️  DELIVERY CONFIRMED
        ⬇️  Batch: 5,000 kg Grade A
        ⬇️

AFTER DELIVERY:
┌────────────────────────────────────┐
│ Central Tobacco Storage            │
├────────────────────────────────────┤
│ Total Stock: 5,000 kg (+5,000) ⭐  │
│ Grade A: 5,000 kg (+5,000) ⭐      │
│ Grade B: 0 kg (unchanged)          │
│ Grade C: 0 kg (unchanged)          │
│ Available: 95,000 kg (5% full)     │
└────────────────────────────────────┘

STOCK MOVEMENT RECORD CREATED:
┌────────────────────────────────────┐
│ Movement ID: mov_xyz123            │
│ Type: IN                           │
│ Weight: 5,000 kg                   │
│ Grade: Grade A                     │
│ Batch: BATCH-169...ABC             │
│ Driver: John Driver                │
│ Timestamp: 2025-11-15 10:00        │
│ Balance After: 5,000 kg            │
└────────────────────────────────────┘

NOTIFICATIONS SENT TO:
├─ 📧 Warehouse Manager
│  "5,000kg (Grade A) from BATCH-169...ABC delivered"
│
├─ 📧 Farmer
│  "Your batch has been delivered to Central Tobacco Storage"
│
├─ 📧 Technician
│  "Batch BATCH-169...ABC delivered successfully"
│
└─ 📧 Admin
   "Delivery confirmed: 5,000kg added to Central Tobacco Storage"


STEP 6: ONGOING OPERATIONS
════════════════════════════════════════════════════════════════════

Multiple Deliveries Over Time:
┌────────────────────────────────────────────────────────────┐
│ Day 1: +5,000 kg Grade A                                   │
│        Total: 5,000 kg (5% full)                           │
├────────────────────────────────────────────────────────────┤
│ Day 2: +10,000 kg Grade B                                  │
│        Total: 15,000 kg (15% full)                         │
├────────────────────────────────────────────────────────────┤
│ Day 3: +8,000 kg Grade A                                   │
│        Total: 23,000 kg (23% full)                         │
├────────────────────────────────────────────────────────────┤
│ Day 4: +12,000 kg Grade C                                  │
│        Total: 35,000 kg (35% full)                         │
├────────────────────────────────────────────────────────────┤
│ Day 5: +15,000 kg Grade B                                  │
│        Total: 50,000 kg (50% full)                         │
└────────────────────────────────────────────────────────────┘

Current Warehouse State:
┌────────────────────────────────────────────────────────────┐
│ Central Tobacco Storage                                    │
│ ╔══════════════════════════════════════════════════════╗   │
│ ║ CAPACITY                                             ║   │
│ ║ [████████████████████░░░░░░░░░░░░░░░░░░░░] 50%      ║   │
│ ║ 50,000 / 100,000 kg                                  ║   │
│ ╚══════════════════════════════════════════════════════╝   │
│                                                            │
│ ╔══════════════════════════════════════════════════════╗   │
│ ║ STOCK BY GRADE                                       ║   │
│ ║ ┌─────────────────────────────────────────────────┐  ║   │
│ ║ │ Grade A: 13,000 kg (26%)                        │  ║   │
│ ║ │ [████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░]      │  ║   │
│ ║ ├─────────────────────────────────────────────────┤  ║   │
│ ║ │ Grade B: 25,000 kg (50%)                        │  ║   │
│ ║ │ [█████████████████████████░░░░░░░░░░░░░░░░░░░]  │  ║   │
│ ║ ├─────────────────────────────────────────────────┤  ║   │
│ ║ │ Grade C: 12,000 kg (24%)                        │  ║   │
│ ║ │ [████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]    │  ║   │
│ ║ └─────────────────────────────────────────────────┘  ║   │
│ ╚══════════════════════════════════════════════════════╝   │
│                                                            │
│ ╔══════════════════════════════════════════════════════╗   │
│ ║ AVAILABILITY                                         ║   │
│ ║ Available Space: 50,000 kg                          ║   │
│ ║ Status: ACCEPTING DELIVERIES ✅                     ║   │
│ ╚══════════════════════════════════════════════════════╝   │
└────────────────────────────────────────────────────────────┘
```

## 📊 Capacity Status Indicators

```
┌─────────────────────────────────────────────────────────┐
│  CAPACITY INDICATOR LEGEND                              │
└─────────────────────────────────────────────────────────┘

0% - 50%: GREEN ✅
├─ Status: Excellent availability
├─ Action: Accept all deliveries
└─ Display: [████████░░░░░░░░░░░░] 25% full

51% - 80%: YELLOW ⚠️
├─ Status: Moderate capacity
├─ Action: Monitor closely
└─ Display: [████████████████░░░░] 65% full

81% - 95%: ORANGE ⚠️⚠️
├─ Status: Low capacity
├─ Action: Limit new assignments
└─ Display: [███████████████████░] 88% full

96% - 100%: RED ❌
├─ Status: Critical / Full
├─ Action: Do not accept deliveries
└─ Display: [████████████████████] 98% full
```

## 🔄 Real-Time Capacity Updates

```
TIME: 09:00 AM
┌──────────────────────────┐
│ Warehouse: 40% full      │
│ Available: 60,000 kg     │
│ Status: ✅ ACCEPTING     │
└──────────────────────────┘

TIME: 10:00 AM - Delivery #1 (8,000 kg Grade A)
┌──────────────────────────┐
│ Warehouse: 48% full      │
│ Available: 52,000 kg     │
│ Status: ✅ ACCEPTING     │
└──────────────────────────┘

TIME: 11:30 AM - Delivery #2 (12,000 kg Grade B)
┌──────────────────────────┐
│ Warehouse: 60% full      │
│ Available: 40,000 kg     │
│ Status: ⚠️ MODERATE      │
└──────────────────────────┘

TIME: 02:00 PM - Delivery #3 (20,000 kg Grade A)
┌──────────────────────────┐
│ Warehouse: 80% full      │
│ Available: 20,000 kg     │
│ Status: ⚠️⚠️ LOW         │
└──────────────────────────┘

TIME: 04:00 PM - Delivery #4 (15,000 kg Grade C)
┌──────────────────────────┐
│ Warehouse: 95% full      │
│ Available: 5,000 kg      │
│ Status: ❌ CRITICAL       │
└──────────────────────────┘

⚠️ ALERT: Warehouse at 95% capacity!
📧 Notification sent to admin and warehouse manager
🚫 Warehouse removed from available options for new batches > 5,000 kg
```

## 📈 Multi-Warehouse Comparison View

```
┌────────────────────────────────────────────────────────────────┐
│  SYSTEM-WIDE CAPACITY OVERVIEW                                 │
└────────────────────────────────────────────────────────────────┘

Central Tobacco Storage - Springfield, IL
[████████████████████░░░░░░░░░░░░░░] 50% | 50k/100k kg ✅
├─ Grade A: 13k │ Grade B: 25k │ Grade C: 12k
└─ Available: 50,000 kg

Northern Distribution - Chicago, IL
[█████████████████████████████░░░░░] 73% | 73k/100k kg ⚠️
├─ Grade A: 30k │ Grade B: 28k │ Grade C: 15k
└─ Available: 27,000 kg

Western Processing - Denver, CO
[████████████████████████████████░░] 85% | 42.5k/50k kg ⚠️⚠️
├─ Grade A: 20k │ Grade B: 15k │ Grade C: 7.5k
└─ Available: 7,500 kg

Southern Storage - Atlanta, GA
[██████░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 15% | 11.25k/75k kg ✅
├─ Grade A: 5k │ Grade B: 4k │ Grade C: 2.25k
└─ Available: 63,750 kg

Eastern Hub - New York, NY
[████████████████████████████████░░] 88% | 66k/75k kg ⚠️⚠️
├─ Grade A: 28k │ Grade B: 25k │ Grade C: 13k
└─ Available: 9,000 kg

┌─────────────────────────────────────────────────────────┐
│ SYSTEM TOTALS                                           │
├─────────────────────────────────────────────────────────┤
│ Total Capacity: 400,000 kg                             │
│ Total Stock: 242,750 kg (60.7% full)                   │
│ Total Available: 157,250 kg                            │
├─────────────────────────────────────────────────────────┤
│ Total Grade A: 96,000 kg (39.5%)                       │
│ Total Grade B: 97,000 kg (40.0%)                       │
│ Total Grade C: 49,750 kg (20.5%)                       │
└─────────────────────────────────────────────────────────┘
```

## 🎯 Smart Warehouse Recommendation

```
SCENARIO: Technician creating 10,000 kg Grade A batch

┌────────────────────────────────────────────────────────┐
│  RECOMMENDED WAREHOUSES                                │
└────────────────────────────────────────────────────────┘

1. BEST MATCH ⭐⭐⭐
   Southern Storage - Atlanta, GA
   ├─ Available: 63,750 kg (plenty of space)
   ├─ Current fill: 15% (lots of room)
   ├─ Grade A stock: 5,000 kg (can balance grades)
   └─ Recommendation: HIGHLY RECOMMENDED

2. GOOD MATCH ⭐⭐
   Central Tobacco Storage - Springfield, IL
   ├─ Available: 50,000 kg (sufficient)
   ├─ Current fill: 50% (moderate)
   ├─ Grade A stock: 13,000 kg
   └─ Recommendation: GOOD CHOICE

3. ACCEPTABLE ⭐
   Northern Distribution - Chicago, IL
   ├─ Available: 27,000 kg (sufficient)
   ├─ Current fill: 73% (getting full)
   ├─ Grade A stock: 30,000 kg
   └─ Recommendation: ACCEPTABLE

NOT RECOMMENDED ❌
   Western Processing - Denver, CO
   ├─ Available: 7,500 kg (INSUFFICIENT)
   ├─ Current fill: 85% (almost full)
   ├─ Shortage: 2,500 kg
   └─ Recommendation: CANNOT ACCEPT

   Eastern Hub - New York, NY
   ├─ Available: 9,000 kg (INSUFFICIENT)
   ├─ Current fill: 88% (critical)
   ├─ Shortage: 1,000 kg
   └─ Recommendation: CANNOT ACCEPT
```

---

## 📝 Quick Reference Card

```
┌────────────────────────────────────────────────────────┐
│  WAREHOUSE CAPACITY - QUICK REFERENCE                  │
└────────────────────────────────────────────────────────┘

REGISTRATION:
✓ Warehouse name (unique)
✓ Full address (street, city, state, ZIP)
✓ Maximum capacity in kg
✓ Warehouse type
✓ Manager details

CAPACITY CHECK:
Available = maxCapacityKg - currentStockKg
Batch accepted if: batchWeight ≤ available

STOCK UPDATE (ON DELIVERY):
1. currentStockKg += batchWeight
2. gradeXStockKg += batchWeight (based on grade)
3. Create stock movement record
4. Send notifications
5. Update availability in real-time

COLOR CODES:
🟢 Green (0-50%): Excellent availability
🟡 Yellow (51-80%): Moderate capacity
🟠 Orange (81-95%): Low capacity
🔴 Red (96-100%): Critical/Full

VALIDATION:
✓ Warehouse must be active
✓ Capacity must be sufficient
✓ Address must be complete
✓ Manager must be assigned
```

---

**Status:** ✅ PRODUCTION READY  
**Visual Guide:** Complete with diagrams and examples  
**Last Updated:** November 15, 2025
