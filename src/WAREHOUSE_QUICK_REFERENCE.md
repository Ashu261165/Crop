# Warehouse System - Quick Reference Card

## 🚀 One-Page Quick Reference

### Warehouse Registration Fields

| Field | Required | Example |
|-------|----------|---------|
| Warehouse Name | ✅ | "Central Tobacco Storage" |
| Manager Name | ✅ | "John Manager" |
| Email | ✅ | "manager@warehouse.com" |
| Phone | ✅ | "+1234567890" |
| Street Address | ✅ | "123 Industrial Park Road" |
| City | ✅ | "Springfield" |
| State | ✅ | "Illinois" |
| ZIP Code | ✅ | "62701" |
| **Capacity (kg)** | ✅ | **100000** |
| Warehouse Type | ✅ | "Climate Controlled" |
| Facilities | ℹ️ | "Loading docks, forklifts" |
| Certifications | ℹ️ | "ISO 9001" |

### Database Fields (After Approval)

```
Warehouse Record (warehouse:{id})
├── maxCapacityKg: 100000       (set during registration)
├── currentStockKg: 0           (starts at 0)
├── gradeAStockKg: 0            (starts at 0)
├── gradeBStockKg: 0            (starts at 0)
├── gradeCStockKg: 0            (starts at 0)
├── address: "123 Industrial..."
├── city: "Springfield"
├── state: "Illinois"
├── zipCode: "62701"
├── fullAddress: "123 Industrial Park Road, Springfield, IL 62701"
└── status: "active"
```

### Stock Update Formula (On Delivery)

```javascript
// Total Stock
currentStockKg = currentStockKg + batchWeight

// Grade Stock (based on batch.gradeQuality)
if (grade === 'Grade A') {
  gradeAStockKg += batchWeight
} else if (grade === 'Grade B') {
  gradeBStockKg += batchWeight
} else if (grade === 'Grade C') {
  gradeCStockKg += batchWeight
}

// Available Capacity
availableCapacity = maxCapacityKg - currentStockKg
```

### Capacity Validation

```javascript
// Before allowing warehouse selection
const batchWeight = 5000;  // kg
const available = warehouse.maxCapacityKg - warehouse.currentStockKg;

if (batchWeight > available) {
  // DISABLE warehouse in dropdown
  // SHOW error message
} else {
  // ALLOW selection
}
```

### Warehouse Dropdown Display

```
{warehouseName} • {city}
Available: {available}kg • {percentage}% full

Example:
Central Tobacco Storage • Springfield
Available: 75,000kg • 25% full
```

### Color Codes

| Percentage | Color | Status | Action |
|------------|-------|--------|--------|
| 0-50% | 🟢 Green | Excellent | Accept all |
| 51-80% | 🟡 Yellow | Moderate | Monitor |
| 81-95% | 🟠 Orange | Low | Limit assignments |
| 96-100% | 🔴 Red | Critical | Do not accept |

### Console Debug Messages

**During Delivery:**
```
[Delivery] Warehouse stock updated: +5000kg (Grade: Grade A), New total: 30000kg
[Delivery] Grade stocks - A: 15000kg, B: 12000kg, C: 3000kg
Stock automatically added to warehouse Central Tobacco Storage: 5000kg (Grade: Grade A)
```

### API Endpoints

| Endpoint | Method | Role | Purpose |
|----------|--------|------|---------|
| `/register-warehouse` | POST | Public | Register new warehouse |
| `/approve-warehouse` | POST | Admin | Approve warehouse |
| `/warehouses` | GET | Any | Get all warehouses |
| `/procure-batch` | POST | Technician | Create batch with warehouse |
| `/batches/:id/confirm-delivery` | POST | Driver | Deliver & update stock |

### Notification Recipients (On Delivery)

- ✉️ Warehouse Manager: "5,000kg (Grade A) from BATCH-XXX delivered"
- ✉️ Warehouse User (if applicable): Same as above
- ✉️ Farmer: "Your batch delivered to Central Tobacco Storage"
- ✉️ Technician: "Batch BATCH-XXX delivered successfully"
- ✉️ Admin: "Delivery confirmed: 5,000kg added to warehouse"

### Quick Test Flow

```
1. Register Warehouse
   └─ Capacity: 100,000 kg

2. Admin Approves
   └─ Stock: 0 / 100,000 kg

3. Technician Creates Batch
   └─ 5,000 kg Grade A
   └─ Selects warehouse

4. Driver Delivers
   └─ Stock: 5,000 / 100,000 kg
   └─ Grade A: 5,000 kg

5. Verify
   └─ Available: 95,000 kg (5% full)
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Warehouse not in dropdown | Check status is "active" |
| Stock not updating | Check console for errors |
| Capacity validation failing | Verify maxCapacityKg and currentStockKg fields exist |
| Wrong grade updated | Check batch.gradeQuality field spelling |
| Notifications not sent | Check user roles and status |

### Important Field Names

**Consistent Naming:**
- `maxCapacityKg` - Maximum capacity (NEW)
- `currentStockKg` - Current total stock (NEW)
- `gradeAStockKg` - Grade A stock (NEW)
- `gradeBStockKg` - Grade B stock (NEW)
- `gradeCStockKg` - Grade C stock (NEW)

**Legacy Fields (for compatibility):**
- `capacity` - Same as maxCapacityKg
- `currentStock` - Same as currentStockKg

### Stock Movement Record

```javascript
{
  id: "movement_xyz",
  warehouseId: "warehouse_abc",
  warehouseName: "Central Tobacco Storage",
  type: "in",                    // or "out"
  weightKg: 5000,
  qualityGrade: "Grade A",
  batchId: "BATCH-XXX",
  recordedBy: "driver_id",
  recordedByName: "John Driver",
  timestamp: "2025-11-15T10:00:00Z",
  balanceAfter: 30000
}
```

### Grade Quality Matching

```javascript
// Batch grade quality can be:
"Grade A" or "A" → gradeAStockKg
"Grade B" or "B" → gradeBStockKg
"Grade C" or "C" → gradeCStockKg
null or undefined → gradeBStockKg (default)
```

### Capacity Status Messages

| Status | Message |
|--------|---------|
| Sufficient | ✅ "Available: 75,000kg • 25% full" |
| Moderate | ⚠️ "Available: 30,000kg • 70% full" |
| Low | ⚠️⚠️ "Available: 5,000kg • 95% full" |
| Insufficient | ❌ "Insufficient Capacity" (disabled) |
| Full | 🚫 "No warehouses with available capacity" |

### Success Criteria

After delivery, verify:
- [ ] `currentStockKg` increased by batch weight
- [ ] Correct grade stock increased
- [ ] Stock movement record created
- [ ] Notifications sent
- [ ] Console shows success logs
- [ ] Dropdown shows updated capacity
- [ ] Warehouse status still "active"

---

## 📌 Remember

1. **Capacity is required** during warehouse registration
2. **Address is required** (street, city, state, ZIP)
3. **Stock updates automatically** on delivery confirmation
4. **Grade tracking is automatic** based on batch quality
5. **Validation prevents overfilling** warehouses
6. **Works with both** warehouse records and warehouse users
7. **All movements are logged** for audit trail

---

**Print this page for quick reference!**

**Status:** ✅ Production Ready  
**Last Updated:** November 15, 2025
