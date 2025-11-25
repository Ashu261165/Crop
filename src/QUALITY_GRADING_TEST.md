# Quality Grading System - Testing Checklist

## Test Scenarios for Quality Grade Segregation

### ✅ Test 1: Create Batch with Quality Grade

**Role**: Technician

**Steps**:
1. Log in as Technician
2. Go to Procurement tab
3. Select a pending request
4. Click "Procure & Create Batch"
5. Fill in the form:
   - Weight: 500 kg
   - Price: $50/kg
   - **Grade/Quality: Select "Grade A (Premium)"** ⭐
   - Moisture: 12%
   - Destination: Test Warehouse
   - Select warehouse from dropdown
   - Assign to driver
6. Submit the batch

**Expected Result**:
- ✅ Batch created successfully
- ✅ Batch shows Grade A in the batches table
- ✅ Driver receives assignment

---

### ✅ Test 2: Driver Delivers Batch

**Role**: Driver

**Steps**:
1. Log in as Driver
2. View assigned batch (Grade A, 500kg)
3. Click "Pick Up"
4. Confirm pickup
5. Click "Mark as Delivered"
6. Enter receiver name and notes
7. Submit delivery

**Expected Result**:
- ✅ Batch status changes to "Delivered"
- ✅ Notification sent to Warehouse Manager
- ✅ Batch ready for Stock In

---

### ✅ Test 3: Warehouse Stock In (Auto-Segregation)

**Role**: Warehouse Manager

**Steps**:
1. Log in as Warehouse Manager
2. Go to Deliveries tab
3. Verify batch shows **Grade A** in Quality Grade column ⭐
4. Go to Stock Management tab
5. Click "Stock In"
6. Fill form:
   - Select warehouse
   - **DO NOT select batch** (manual stock in)
   - Weight: 300 kg
   - Notes: "Test manual stock in"
7. Submit

**Expected Result (Manual without batch)**:
- ✅ Stock added to warehouse
- ✅ Total stock increases by 300kg
- ✅ Quality grade shows "Not specified" (no batch linked)
- ✅ Grade A/B/C stock unchanged

**Now test with batch**:
1. Click "Stock In" again
2. Fill form:
   - Select warehouse
   - **Select the delivered batch (Grade A)** ⭐
   - Weight: 500 kg
   - Notes: "Grade A batch received"
3. Submit

**Expected Result (With batch)**:
- ✅ Stock added to warehouse
- ✅ Total stock increases by 500kg
- ✅ **Grade A stock increases by 500kg** ⭐
- ✅ Grade B and C unchanged
- ✅ Stock movement shows Grade A badge (green)
- ✅ Batch status becomes "delivered_to_warehouse"

---

### ✅ Test 4: Verify Warehouse Display

**Role**: Warehouse Manager

**Steps**:
1. Go to Warehouses tab
2. Find the warehouse that received stock
3. Check the "Stock by Quality Grade" section

**Expected Result**:
- ✅ Total stock shows correctly (800kg if had 300kg before)
- ✅ Grade A shows 500kg in green box with "Premium" badge
- ✅ Grade B shows 0kg in blue box with "Standard" badge
- ✅ Grade C shows 0kg in orange box with "Economy" badge
- ✅ Utilization percentage calculated correctly

---

### ✅ Test 5: Dashboard Overview Quality Breakdown

**Role**: Warehouse Manager

**Steps**:
1. Go to Overview tab (Dashboard)
2. Check "Inventory by Quality Grade" card

**Expected Result**:
- ✅ Card displays with 3 columns (A, B, C)
- ✅ Grade A shows total across all warehouses
- ✅ Percentage of total stock calculated
- ✅ Color coding: Green for A, Blue for B, Orange for C
- ✅ "Premium", "Standard", "Economy" badges shown

---

### ✅ Test 6: Stock Out with Grade Selection

**Role**: Warehouse Manager

**Steps**:
1. Go to Stock Management tab
2. Click "Stock Out"
3. Fill form:
   - Select warehouse (one with Grade A stock)
   - Weight: 200 kg
   - **Quality Grade: Select "Grade A (Premium)"** ⭐
   - Destination: "Customer ABC"
   - Notes: "Test grade-specific stock out"
4. Submit

**Expected Result**:
- ✅ Stock removed successfully
- ✅ Total stock decreases by 200kg
- ✅ **Grade A stock decreases by 200kg** ⭐
- ✅ Grade B and C unchanged
- ✅ Stock movement shows Grade A badge
- ✅ Warehouse card reflects updated Grade A stock

---

### ✅ Test 7: Stock Out Without Grade (Optional)

**Role**: Warehouse Manager

**Steps**:
1. Click "Stock Out"
2. Fill form:
   - Select warehouse
   - Weight: 100 kg
   - **Quality Grade: Leave empty (not selected)** ⭐
   - Destination: "Customer XYZ"
   - Notes: "Unspecified grade"
3. Submit

**Expected Result**:
- ✅ Stock removed successfully
- ✅ Total stock decreases by 100kg
- ✅ Grade-specific stocks unchanged (or system chooses logic)
- ✅ Stock movement shows "Not specified" for grade

---

### ✅ Test 8: Insufficient Grade Stock Validation

**Role**: Warehouse Manager

**Steps**:
1. Click "Stock Out"
2. Fill form:
   - Select warehouse with 300kg Grade A
   - Weight: 500 kg
   - **Quality Grade: Select "Grade A"** ⭐
   - Destination: "Customer"
3. Submit

**Expected Result**:
- ✅ Error message displayed
- ✅ Message: "Warehouse only has 300kg of Grade A in stock"
- ✅ Stock out prevented
- ✅ No stock changes

---

### ✅ Test 9: Multiple Grades in Same Warehouse

**Role**: Create batches with different grades

**Steps**:
1. As Technician: Create 3 batches
   - Batch 1: 400kg, **Grade A**
   - Batch 2: 300kg, **Grade B**
   - Batch 3: 200kg, **Grade C**
2. As Driver: Deliver all 3 batches to same warehouse
3. As Warehouse Manager: Stock In all 3 batches

**Expected Result**:
- ✅ Warehouse shows:
  - Total: 900kg
  - Grade A: 400kg (green)
  - Grade B: 300kg (blue)
  - Grade C: 200kg (orange)
- ✅ Dashboard overview shows all grades
- ✅ Each stock movement shows correct grade badge

---

### ✅ Test 10: Stock Movements Table Display

**Role**: Warehouse Manager

**Steps**:
1. Go to Stock Management tab
2. Scroll down to stock movements table
3. Check recent movements

**Expected Result**:
- ✅ Each movement shows quality grade badge in Details column
- ✅ Grade A movements have green badge
- ✅ Grade B movements have blue badge
- ✅ Grade C movements have orange badge
- ✅ Movements without grade show "Not specified"
- ✅ Batch ID shown if linked to batch

---

### ✅ Test 11: Recent Movements on Dashboard

**Role**: Warehouse Manager

**Steps**:
1. Go to Overview tab
2. Check "Recent Stock Movements" card

**Expected Result**:
- ✅ Latest 5 movements displayed
- ✅ Quality grade badge shown next to warehouse name
- ✅ Color-coded (A=green, B=blue, C=orange)
- ✅ Shows +/- weight correctly
- ✅ Balance after displayed

---

### ✅ Test 12: Deliveries Tab Grade Display

**Role**: Warehouse Manager

**Steps**:
1. Go to Deliveries tab
2. Check incoming/delivered batches

**Expected Result**:
- ✅ Quality Grade column present
- ✅ Each batch shows its grade with colored badge
- ✅ Grade A batches: Green "Grade A" badge
- ✅ Grade B batches: Blue "Grade B" badge
- ✅ Grade C batches: Orange "Grade C" badge
- ✅ Batches without grade: "Not set" in gray

---

### ✅ Test 13: Backward Compatibility

**Role**: Admin or Warehouse Manager

**Steps**:
1. If there are old warehouses created before this feature
2. Check those warehouses

**Expected Result**:
- ✅ Old warehouses display grade fields
- ✅ All grade stocks show 0kg initially
- ✅ No errors or crashes
- ✅ Can add stock to old warehouses
- ✅ Grade segregation works for new stock

---

### ✅ Test 14: Multi-Warehouse Overview

**Role**: Warehouse Manager (with multiple warehouses)

**Steps**:
1. Create multiple warehouses
2. Add different grade stocks to each:
   - Warehouse 1: 500kg Grade A, 200kg Grade B
   - Warehouse 2: 300kg Grade B, 400kg Grade C
   - Warehouse 3: 600kg Grade A, 100kg Grade C
3. Go to Overview tab

**Expected Result**:
- ✅ Dashboard shows total across all warehouses:
  - Total Grade A: 1100kg (500+600)
  - Total Grade B: 500kg (200+300)
  - Total Grade C: 500kg (400+100)
- ✅ Percentages calculated correctly
- ✅ All warehouses show individual breakdowns

---

### ✅ Test 15: Form Reset After Submission

**Role**: Warehouse Manager

**Steps**:
1. Perform Stock Out with Grade A selected
2. Submit successfully
3. Open Stock Out dialog again

**Expected Result**:
- ✅ Form is completely reset
- ✅ Quality Grade dropdown shows "Select quality grade"
- ✅ All other fields empty
- ✅ No pre-filled values from previous submission

---

## 🎯 Success Criteria

All tests should pass with:
- ✅ Correct stock calculations
- ✅ Proper grade segregation
- ✅ Color-coded UI elements
- ✅ No data loss
- ✅ Accurate real-time updates
- ✅ Proper validation messages
- ✅ Complete traceability

---

## 🐛 Common Issues to Check

1. **Grade not showing**: Ensure batch has gradeQuality field
2. **Stock not segregating**: Check backend receives qualityGrade
3. **Old warehouses**: Should auto-initialize grade fields to 0
4. **Form not resetting**: Check qualityGrade in reset object
5. **Wrong colors**: Verify Badge className mapping (A=green, B=blue, C=orange)

---

## 📝 Testing Notes

- Test with fresh batches created after this feature
- Test with multiple warehouses
- Test with multiple grades in same warehouse
- Test edge cases (0 stock, max capacity, insufficient grade stock)
- Verify all UI elements render correctly
- Check mobile responsiveness of grade displays
