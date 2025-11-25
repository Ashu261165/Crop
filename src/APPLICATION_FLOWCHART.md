# CropTrace360 Application Flow Chart

**Version:** 2.0  
**Date:** November 15, 2025

---

## Table of Contents

1. [Overall System Flow](#overall-system-flow)
2. [User Registration & Approval Flow](#user-registration--approval-flow)
3. [Authentication Flow](#authentication-flow)
4. [Role-Based Access Flow](#role-based-access-flow)
5. [Procurement Workflow](#procurement-workflow)
6. [Quality Grading Flow](#quality-grading-flow)
7. [Batch Lifecycle Flow](#batch-lifecycle-flow)
8. [Warehouse Management Flow](#warehouse-management-flow)
9. [Live Tracking Flow](#live-tracking-flow)
10. [Messaging Flow](#messaging-flow)
11. [Admin Analytics Flow](#admin-analytics-flow)

---

## Overall System Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         START                                    │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │ Landing Page │
                  └──────┬───────┘
                         │
           ┌─────────────┴─────────────┐
           │                           │
           ▼                           ▼
    ┌────────────┐              ┌───────────┐
    │   Login    │              │ Register  │
    └─────┬──────┘              └─────┬─────┘
          │                           │
          │                           ▼
          │                  ┌─────────────────┐
          │                  │ Pending Approval│
          │                  └────────┬────────┘
          │                           │
          │                           ▼
          │                  ┌─────────────────┐
          │                  │ Admin Reviews   │
          │                  └────────┬────────┘
          │                           │
          │              ┌────────────┴────────────┐
          │              │                         │
          │              ▼                         ▼
          │         ┌─────────┐             ┌──────────┐
          │         │Approved │             │ Rejected │
          │         └────┬────┘             └────┬─────┘
          │              │                       │
          └──────────────┴───────────────────────┘
                         │
                         ▼
              ┌────────────────────┐
              │ Session Created    │
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │ Role-Based Router  │
              └──────────┬─────────┘
                         │
        ┌────────────────┼────────────────┬────────────────┐
        │                │                │                │
        ▼                ▼                ▼                ▼
   ┌────────┐      ┌─────────┐     ┌─────────┐      ┌──────────┐
   │ Admin  │      │ Farmer  │     │ Driver  │      │Warehouse │
   │Dashboard│     │Dashboard│     │Dashboard│      │ Manager  │
   └────────┘      └─────────┘     └─────────┘      └──────────┘
        │                │                │                │
        └────────────────┴────────────────┴────────────────┘
                         │
                         ▼
              ┌────────────────────┐
              │ Logout / Session   │
              │     Expires        │
              └────────────────────┘
```

---

## User Registration & Approval Flow

```
┌─────────────┐
│   START     │
│ (New User)  │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│ Select Role     │
│ - Farmer        │
│ - Driver        │
│ - Technician    │
│ - Warehouse Mgr │
│ - Warehouse     │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│ Fill Registration Form  │
│ • Email                 │
│ • Password              │
│ • Full Name             │
│ • Phone Number          │
│ • Role-Specific Fields  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Submit Registration     │
│ POST /register          │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Backend Validation      │
│ • Email unique?         │
│ • Password strength?    │
│ • Required fields?      │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌─────────┐  ┌──────────┐
│  Valid  │  │ Invalid  │
└────┬────┘  └─────┬────┘
     │             │
     │             ▼
     │      ┌──────────────┐
     │      │ Error Message│
     │      │ Return to    │
     │      │ Form         │
     │      └──────────────┘
     │
     ▼
┌─────────────────────────┐
│ Create User Record      │
│ status: "pending"       │
│ Store in KV: user:{id}  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Success Message         │
│ "Registration Pending   │
│  Admin Approval"        │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Admin Notification      │
│ (New pending user)      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Admin Reviews           │
│ - Checks credentials    │
│ - Verifies documents    │
│ - Validates info        │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌─────────┐  ┌──────────┐
│ Approve │  │  Reject  │
└────┬────┘  └─────┬────┘
     │             │
     ▼             ▼
┌─────────┐  ┌──────────────┐
│ status: │  │ status:      │
│ "active"│  │ "rejected"   │
└────┬────┘  │ + reason     │
     │       └──────┬───────┘
     │              │
     ▼              ▼
┌─────────┐  ┌──────────────┐
│User can │  │ User notified│
│ login   │  │ (email/SMS)  │
└─────────┘  └──────────────┘
```

### Role-Specific Registration Fields

```
┌──────────────────────────────────────────────────────────────┐
│ FARMER                                                        │
├──────────────────────────────────────────────────────────────┤
│ • Farm Location (GPS coordinates)                            │
│ • Farm Size (hectares)                                       │
│ • Tobacco Types                                              │
│ • Certifications (optional)                                  │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ DRIVER                                                        │
├──────────────────────────────────────────────────────────────┤
│ • License Number                                             │
│ • Vehicle Registration                                       │
│ • Vehicle Type                                               │
│ • Experience Years                                           │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ TECHNICIAN                                                    │
├──────────────────────────────────────────────────────────────┤
│ • Certification Number                                       │
│ • Specialization                                             │
│ • Years of Experience                                        │
│ • Qualifications                                             │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ WAREHOUSE MANAGER                                             │
├──────────────────────────────────────────────────────────────┤
│ • Warehouse Assignment (selected by admin post-approval)     │
│ • Management Experience                                       │
│ • Certifications                                              │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ WAREHOUSE (Facility)                                          │
├──────────────────────────────────────────────────────────────┤
│ • Warehouse Name                                             │
│ • Warehouse Code                                             │
│ • Location/Address                                           │
│ • Storage Capacity (kg)                                      │
│ • Facility Type                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
┌─────────────┐
│   LOGIN     │
│   SCREEN    │
└──────┬──────┘
       │
       ▼
┌────────────────────┐
│ User Enters:       │
│ • Email            │
│ • Password         │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Frontend Validation│
│ • Email format     │
│ • Password length  │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ POST /login        │
│ {                  │
│   email,           │
│   password         │
│ }                  │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Backend:           │
│ Find user by email │
└──────┬─────────────┘
       │
   ┌───┴───┐
   │       │
   ▼       ▼
┌──────┐ ┌────────┐
│Found │ │Not Found│
└──┬───┘ └───┬────┘
   │         │
   │         ▼
   │    ┌────────────┐
   │    │Return 401  │
   │    │"Invalid    │
   │    │credentials"│
   │    └────────────┘
   │
   ▼
┌────────────────────┐
│ Verify Password    │
│ bcrypt.compare()   │
└──────┬─────────────┘
       │
   ┌───┴───┐
   │       │
   ▼       ▼
┌──────┐ ┌────────┐
│Match │ │No Match│
└──┬───┘ └───┬────┘
   │         │
   │         ▼
   │    ┌────────────┐
   │    │Return 401  │
   │    │"Invalid    │
   │    │credentials"│
   │    └────────────┘
   │
   ▼
┌────────────────────┐
│ Check Status       │
└──────┬─────────────┘
       │
   ┌───┴─────────┐
   │             │
   ▼             ▼
┌────────┐  ┌─────────┐
│"active"│  │"pending"│
└───┬────┘  │"inactive"│
    │       └────┬────┘
    │            │
    │            ▼
    │       ┌────────────┐
    │       │Return 403  │
    │       │"Account    │
    │       │ pending"   │
    │       └────────────┘
    │
    ▼
┌────────────────────┐
│ Generate Session   │
│ • UUID token       │
│ • 7-day expiry     │
│ • Store in KV      │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Return Response    │
│ {                  │
│   sessionToken,    │
│   user: {          │
│     id, email,     │
│     role, name     │
│   }                │
│ }                  │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Frontend:          │
│ Store session in   │
│ localStorage       │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Redirect to        │
│ Role Dashboard     │
└────────────────────┘
```

### Session Management

```
┌─────────────────────────────────────────┐
│         SUBSEQUENT REQUESTS             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Frontend adds headers:                  │
│ Authorization: Bearer {anonKey}         │
│ X-Session-Token: {sessionToken}         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Backend Middleware:                     │
│ Retrieve session from KV                │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌────────────┐  ┌──────────┐
│  Found &   │  │Not Found │
│  Valid     │  │or Expired│
└─────┬──────┘  └────┬─────┘
      │              │
      │              ▼
      │         ┌──────────┐
      │         │Return 401│
      │         │"Session  │
      │         │ expired" │
      │         └──────────┘
      │
      ▼
┌─────────────────────────────────────────┐
│ Attach user context to request:         │
│ • userId                                │
│ • role                                  │
│ • email                                 │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Process Request                         │
└─────────────────────────────────────────┘
```

---

## Role-Based Access Flow

```
┌─────────────────────────────────────────┐
│      USER AUTHENTICATED                 │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      Check User Role                    │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼──────────┬──────────┬─────────────┬──────────┐
    │          │          │          │             │          │
    ▼          ▼          ▼          ▼             ▼          ▼
┌───────┐ ┌────────┐ ┌────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐
│ Admin │ │ Farmer │ │ Driver │ │Technician│ │Warehouse │ │Warehouse│
│       │ │        │ │        │ │          │ │ Manager  │ │(Facility)│
└───┬───┘ └───┬────┘ └───┬────┘ └────┬─────┘ └────┬─────┘ └────┬────┘
    │         │          │           │            │            │
    ▼         ▼          ▼           ▼            ▼            ▼
```

### Admin Dashboard Access

```
┌─────────────────────────────────────────┐
│         ADMIN DASHBOARD                 │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Activity │ │Profile│ │ Analytics  │ │   All Users  │ │  Pending   │
│  Feed   │ │       │ │            │ │              │ │Registrations│
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Document │ │Procure│ │   Data     │ │  Messaging   │ │ Utilities  │
│Verify   │ │System │ │ Management │ │              │ │            │
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
```

### Farmer Dashboard Access

```
┌─────────────────────────────────────────┐
│        FARMER DASHBOARD                 │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Activity │ │Profile│ │Procurement │ │Batch Mgmt    │ │    Farm    │
│  Feed   │ │(FB)   │ │  Requests  │ │              │ │   Details  │
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
               │
    ┌──────────┼────────────┐
    │          │            │
    ▼          ▼            ▼
┌─────────┐ ┌──────┐ ┌────────────┐
│Certific │ │  ESG │ │  Messages  │
│ations   │ │Score │ │            │
└─────────┘ └──────┘ └────────────┘
```

### Driver Dashboard Access

```
┌─────────────────────────────────────────┐
│         DRIVER DASHBOARD                │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Activity │ │Profile│ │    My      │ │     Live     │ │  Delivery  │
│  Feed   │ │(FB)   │ │Assignments │ │   Tracking   │ │  History   │
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌─────────┐ ┌──────┐ ┌───────┐
│Vehicle  │ │Messages│
│  Info   │ │      │ │
└─────────┘ └──────┘ └───────┘
```

### Technician Dashboard Access

```
┌─────────────────────────────────────────┐
│      TECHNICIAN DASHBOARD               │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Activity │ │Profile│ │Verification│ │   Quality    │ │  Training  │
│  Feed   │ │(FB)   │ │   Queue    │ │ Inspections  │ │  Records   │
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌─────────┐ ┌──────┐
│Certific │ │Messages│
│ations   │ │      │
└─────────┘ └──────┘
```

### Warehouse Manager Dashboard Access

```
┌─────────────────────────────────────────┐
│    WAREHOUSE MANAGER DASHBOARD          │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼────────────┬─────────────────┬───────────────┐
    │          │            │                 │               │
    ▼          ▼            ▼                 ▼               ▼
┌─────────┐ ┌──────┐ ┌────────────┐ ┌──────────────┐ ┌────────────┐
│Activity │ │Profile│ │ Warehouse  │ │    Stock     │ │   Stock    │
│  Feed   │ │(FB)   │ │  Overview  │ │  Receiving   │ │Dispatching │
└─────────┘ └──────┘ └────────────┘ └──────────────┘ └────────────┘
               │
    ┌──────────┼────────────┬──────────┐
    │          │            │          │
    ▼          ▼            ▼          ▼
┌─────────┐ ┌──────┐ ┌────────┐ ┌────────┐
│ Quality │ │Capacity│ │Messages│
│  Mgmt   │ │Monitor │ │        │
└─────────┘ └────────┘ └────────┘
```

---

## Procurement Workflow

```
┌─────────────────────────────────────────┐
│        COMPLETE PROCUREMENT FLOW        │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 1: Farmer Creates Request         │
│  • Select tobacco type                  │
│  • Enter weight (kg)                    │
│  • Add notes                            │
│  • Submit for approval                  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Farmer Dashboard Shows:                │
│  Status: "Pending Admin Review"         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 2: Admin Reviews Request          │
│  • Views in Procurement System          │
│  • Checks farmer details                │
│  • Validates tobacco type & quantity    │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────┐
│   Approve   │ │  Reject  │
└──────┬──────┘ └────┬─────┘
       │             │
       │             ▼
       │      ┌──────────────┐
       │      │ Farmer gets  │
       │      │ notification │
       │      │ Request ends │
       │      └──────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  STEP 3: Admin Creates Batch            │
│  • Auto-generate batch number           │
│  • Set tobacco type                     │
│  • Set weight (kg)                      │
│  • Set price per kg                     │
│  • Calculate total value                │
│  • Generate QR code                     │
│  • Status: "created"                    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Store in Database:                     │
│  batch:{batchId}                        │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 4: Admin Assigns Driver           │
│  • Select available driver              │
│  • Assign batch to driver               │
│  • Status: "assigned"                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Driver Receives Assignment             │
│  • Notification sent                    │
│  • Batch appears in "My Assignments"    │
│  • Can view batch details               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 5: Driver Starts Delivery         │
│  • Click "Start Delivery"               │
│  • Enable GPS tracking                  │
│  • Status: "in_transit"                 │
│  • Live location updates every 30s      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Live Tracking Active                   │
│  • Driver sees route on map             │
│  • Admin can track in real-time         │
│  • GPS coordinates saved                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 6: Arrival at Warehouse           │
│  • Driver marks "Delivered"             │
│  • Status: "delivered_to_warehouse"     │
│  • GPS tracking stops                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 7: Warehouse Manager Receives     │
│  • Batch appears in Stock Receiving     │
│  • Manager logs receipt                 │
│  • Assigns initial quality grade        │
│  • Stock movement created (type: "in")  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Warehouse Updated:                     │
│  • Current stock += weight              │
│  • Grade breakdown updated              │
│  • Utilization recalculated             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  STEP 8: Technician Verification        │
│  • Scan batch QR code                   │
│  • Perform quality inspection           │
│  • Assign final grade (A/B/C)           │
│  • Add verification notes               │
│  • Status: "quality_graded"             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Batch Price Updated:                   │
│  • Grade A: +20% premium                │
│  • Grade B: Base price                  │
│  • Grade C: -15% discount               │
│  • Total value recalculated             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  COMPLETE - Batch Ready for Sale        │
│  • Full traceability recorded           │
│  • All quality checks passed            │
│  • Available for dispatch               │
└─────────────────────────────────────────┘
```

### Batch Status States

```
┌──────────┐    ┌──────────┐    ┌───────────┐    ┌──────────────────┐
│ created  │───▶│ assigned │───▶│in_transit │───▶│delivered_to_     │
│          │    │          │    │           │    │warehouse         │
└──────────┘    └──────────┘    └───────────┘    └────────┬─────────┘
                                                            │
                                                            ▼
                                                   ┌─────────────────┐
                                                   │quality_graded   │
                                                   │   (FINAL)       │
                                                   └─────────────────┘
```

---

## Quality Grading Flow

```
┌─────────────────────────────────────────┐
│      QUALITY GRADING WORKFLOW           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Batch Delivered to Warehouse           │
│  Status: "delivered_to_warehouse"       │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Technician Opens Verification Queue    │
│  • Sees all ungraded batches            │
│  • Filters available                    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Select Batch for Inspection            │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│   Scan QR   │ │Manual Select │
│    Code     │ │   from List  │
└──────┬──────┘ └──────┬───────┘
       │               │
       └───────┬───────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  View Batch Details                     │
│  • Farmer name                          │
│  • Tobacco type                         │
│  • Weight                               │
│  • Batch number                         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Physical Inspection                    │
│  • Leaf color                           │
│  • Moisture content                     │
│  • Damage assessment                    │
│  • Aroma/smell                          │
│  • Size uniformity                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Assign Quality Grade                   │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐
│Grade A │ │Grade B │ │Grade C │
│Premium │ │Standard│ │Economy │
│+20%    │ │ Base   │ │ -15%   │
└───┬────┘ └───┬────┘ └───┬────┘
    │          │          │
    └──────────┼──────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Add Verification Notes                 │
│  (Optional detailed comments)           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Submit Verification                    │
│  PUT /procurement/batches/:id/verify    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend Updates:                       │
│  • batch.qualityGrade = grade           │
│  • batch.status = "quality_graded"      │
│  • batch.technicianId = tech.id         │
│  • batch.verificationNotes = notes      │
│  • Recalculate pricing                  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Price Adjustment                       │
│  if (grade === 'A')                     │
│    totalValue = basePrice * 1.20        │
│  else if (grade === 'C')                │
│    totalValue = basePrice * 0.85        │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Warehouse Stock                 │
│  • Update grade breakdown               │
│  • warehouse.gradeAStockKg += weight    │
│  • (or gradeBStockKg or gradeCStockKg)  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Success Notification                   │
│  • Technician sees confirmation         │
│  • Batch removed from queue             │
│  • Farmer notified (future feature)    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  COMPLETE                               │
│  Batch fully verified and graded        │
└─────────────────────────────────────────┘
```

### Grade Criteria Matrix

```
┌──────────────────────────────────────────────────────────────────┐
│                         GRADE A (Premium)                         │
├──────────────────────────────────────────────────────────────────┤
│ • Uniform golden-brown color                                     │
│ • 12-14% moisture content                                        │
│ • No visible damage or blemishes                                 │
│ • Pleasant aroma                                                 │
│ • Consistent leaf size                                           │
│ • Clean, no foreign matter                                       │
│ PRICE: Base price + 20%                                          │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                         GRADE B (Standard)                        │
├──────────────────────────────────────────────────────────────────┤
│ • Acceptable color variations                                    │
│ • 14-16% moisture content                                        │
│ • Minor blemishes acceptable (<5%)                               │
│ • Normal aroma                                                   │
│ • Some size variation acceptable                                 │
│ • Minimal foreign matter                                         │
│ PRICE: Base price (no adjustment)                                │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                         GRADE C (Economy)                         │
├──────────────────────────────────────────────────────────────────┤
│ • Significant color variations                                   │
│ • 16-18% moisture content                                        │
│ • Visible damage or blemishes (5-15%)                            │
│ • Weak or off aroma                                              │
│ • Inconsistent leaf sizes                                        │
│ • Some foreign matter present                                    │
│ PRICE: Base price - 15%                                          │
└──────────────────────────────────────────────────────────────────┘
```

---

## Batch Lifecycle Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  COMPLETE BATCH LIFECYCLE                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  Batch Created     │
              │  by Admin          │
              │  Status: created   │
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  Driver Assigned   │
              │  Status: assigned  │
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  Delivery Started  │
              │  Status: in_transit│
              │  GPS: Active       │
              └──────────┬─────────┘
                         │
                         │ [Location Updates Every 30s]
                         │
                         ▼
              ┌────────────────────┐
              │  Warehouse Arrival │
              │  Status:           │
              │  delivered_to_     │
              │  warehouse         │
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  Stock Received    │
              │  by Warehouse Mgr  │
              │  • Stock Movement  │
              │    created         │
              │  • Capacity updated│
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  Quality Inspection│
              │  by Technician     │
              │  • Grade assigned  │
              │  • Price adjusted  │
              │  Status:           │
              │  quality_graded    │
              └──────────┬─────────┘
                         │
                         ▼
              ┌────────────────────┐
              │  COMPLETE          │
              │  Ready for Sale    │
              │  or Export         │
              └────────────────────┘
```

### Timeline Example

```
Day 1:
08:00 - Farmer creates procurement request
09:30 - Admin reviews and approves
10:00 - Admin creates batch (BATCH-2025-001)
10:15 - Driver assigned to batch
10:30 - Driver starts delivery
10:35 - GPS tracking begins
      - Location updates every 30s
12:00 - Arrival at warehouse
12:15 - Driver marks delivered
12:20 - GPS tracking ends

Day 1:
14:00 - Warehouse manager logs receipt
14:05 - Stock movement recorded
14:10 - Warehouse capacity updated

Day 2:
09:00 - Technician scans QR code
09:15 - Physical inspection conducted
09:30 - Grade B assigned
09:35 - Verification notes added
09:40 - Batch status: quality_graded
09:45 - Price finalized

TOTAL TIME: ~25 hours from request to completion
```

---

## Warehouse Management Flow

```
┌─────────────────────────────────────────┐
│    WAREHOUSE MANAGEMENT WORKFLOW        │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│  STOCK IN   │ │  STOCK OUT   │
│ (Receiving) │ │(Dispatching) │
└──────┬──────┘ └──────┬───────┘
       │               │
       ▼               ▼
```

### Stock Receiving Flow

```
┌─────────────────────────────────────────┐
│  Batch Delivered to Warehouse           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Warehouse Manager Opens                │
│  "Stock Receiving" Section              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  View Available Batches                 │
│  (Status: delivered_to_warehouse)       │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Select Batch to Receive                │
│  • Batch number                         │
│  • Farmer name                          │
│  • Weight                               │
│  • Tobacco type                         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Check Warehouse Capacity               │
│  currentStock + batchWeight <= capacity │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│  Capacity   │ │  Capacity    │
│  Available  │ │  Exceeded    │
└──────┬──────┘ └──────┬───────┘
       │               │
       │               ▼
       │        ┌──────────────┐
       │        │ Show Error   │
       │        │ "Warehouse   │
       │        │  at capacity"│
       │        └──────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Assign Initial Quality Grade           │
│  (Preliminary assessment)               │
│  • Grade A                              │
│  • Grade B                              │
│  • Grade C                              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Add Receiving Notes                    │
│  (Optional)                             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Submit Receipt                         │
│  POST /warehouse/stock/receive          │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend Creates Stock Movement         │
│  {                                      │
│    type: "in",                          │
│    warehouseId,                         │
│    batchId,                             │
│    weightKg,                            │
│    qualityGrade,                        │
│    operatorId,                          │
│    timestamp                            │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Warehouse Record                │
│  • currentStockKg += weight             │
│  • gradeAStockKg += weight (if A)       │
│  • gradeBStockKg += weight (if B)       │
│  • gradeCStockKg += weight (if C)       │
│  • Recalculate utilization %            │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Success Notification                   │
│  • Stock received                       │
│  • Batch status updated                 │
│  • Dashboard refreshed                  │
└─────────────────────────────────────────┘
```

### Stock Dispatching Flow

```
┌─────────────────────────────────────────┐
│  Warehouse Manager Opens                │
│  "Stock Dispatching" Section            │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  View Current Stock Levels              │
│  • Grade A: X kg                        │
│  • Grade B: Y kg                        │
│  • Grade C: Z kg                        │
│  • Total: X+Y+Z kg                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Enter Dispatch Details                 │
│  • Select quality grade                 │
│  • Enter weight to dispatch             │
│  • Destination                          │
│  • Reference/Order number               │
│  • Notes                                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Validate Stock Availability            │
│  weight <= currentStockKg (for grade)   │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│  Stock      │ │ Insufficient │
│  Available  │ │    Stock     │
└──────┬──────┘ └──────┬───────┘
       │               │
       │               ▼
       │        ┌──────────────┐
       │        │ Show Error   │
       │        │ "Not enough  │
       │        │  stock"      │
       │        └──────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Submit Dispatch                        │
│  POST /warehouse/stock/dispatch         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend Creates Stock Movement         │
│  {                                      │
│    type: "out",                         │
│    warehouseId,                         │
│    weightKg,                            │
│    qualityGrade,                        │
│    destination,                         │
│    referenceNumber,                     │
│    operatorId,                          │
│    timestamp                            │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Warehouse Record                │
│  • currentStockKg -= weight             │
│  • gradeXStockKg -= weight              │
│  • Recalculate utilization %            │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Generate Dispatch Document             │
│  • Movement ID                          │
│  • Date/Time                            │
│  • Weight & Grade                       │
│  • Destination                          │
│  • Operator signature                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Success Notification                   │
│  • Stock dispatched                     │
│  • Dashboard updated                    │
│  • Document ready for print             │
└─────────────────────────────────────────┘
```

### Capacity Monitoring

```
┌─────────────────────────────────────────┐
│     WAREHOUSE CAPACITY CALCULATION      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Utilization % =                        │
│  (currentStockKg / totalCapacityKg) × 100│
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Color-Coded Status                     │
│  • Green:  0-70% (Good)                 │
│  • Yellow: 71-85% (Warning)             │
│  • Red:    86-100% (Critical)           │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Alerts Triggered:                      │
│  • > 85%: Warning notification          │
│  • > 95%: Critical alert                │
│  • 100%: Reject new stock               │
└─────────────────────────────────────────┘
```

---

## Live Tracking Flow

```
┌─────────────────────────────────────────┐
│      LIVE GPS TRACKING WORKFLOW         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Driver Receives Batch Assignment       │
│  Status: "assigned"                     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Driver Opens "My Assignments"          │
│  • Sees assigned batches                │
│  • View batch details                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Click "Start Delivery" Button          │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Browser Requests Geolocation           │
│  Permission                             │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│  Granted    │ │   Denied     │
└──────┬──────┘ └──────┬───────┘
       │               │
       │               ▼
       │        ┌──────────────┐
       │        │ Show Error   │
       │        │ "GPS access  │
       │        │  required"   │
       │        └──────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Update Batch Status                    │
│  PUT /procurement/batches/:id/status    │
│  { status: "in_transit" }               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Start Location Tracking                │
│  • Get initial GPS position             │
│  • Start 30-second interval timer       │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Every 30 Seconds:                      │
│  1. Get current GPS position            │
│  2. Extract lat/lng                     │
│  3. Send to backend                     │
│  4. Update map marker                   │
└──────────────┬──────────────────────────┘
               │
               │ [Loop continues]
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend Stores Location                │
│  PUT /procurement/batches/:id/location  │
│  {                                      │
│    latitude,                            │
│    longitude,                           │
│    timestamp,                           │
│    accuracy                             │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Real-Time Map Updates                  │
│  • Driver sees route trail              │
│  • Admin sees driver position           │
│  • Blue marker indicates driver         │
│  • Green marker indicates warehouse     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Driver Arrives at Warehouse            │
│  • Click "Mark as Delivered"            │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Status                          │
│  { status: "delivered_to_warehouse" }   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Stop GPS Tracking                      │
│  • Clear interval timer                 │
│  • Save final position                  │
│  • Calculate total distance             │
│  • Calculate delivery time              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Delivery Complete Notification         │
│  • Driver confirmation                  │
│  • Admin notified                       │
│  • Warehouse manager alerted            │
└─────────────────────────────────────────┘
```

### Tracking Data Structure

```
Location Update Object:
{
  batchId: "batch-123",
  driverId: "driver-456",
  latitude: -17.8252,
  longitude: 31.0335,
  timestamp: "2025-11-15T10:35:42Z",
  accuracy: 10, // meters
  speed: 60, // km/h (optional)
  heading: 45 // degrees (optional)
}

Stored in Batch:
{
  ...batchFields,
  currentLatitude: -17.8252,
  currentLongitude: 31.0335,
  lastLocationUpdate: "2025-11-15T10:35:42Z"
}
```

---

## Messaging Flow

```
┌─────────────────────────────────────────┐
│         MESSAGING SYSTEM FLOW           │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│   Start     │ │   Continue   │
│   New       │ │   Existing   │
│Conversation │ │Conversation  │
└──────┬──────┘ └──────┬───────┘
       │               │
       ▼               │
┌─────────────┐        │
│  Select     │        │
│  Recipient  │        │
│  from User  │        │
│  List       │        │
└──────┬──────┘        │
       │               │
       ▼               │
┌─────────────┐        │
│  Check for  │        │
│  Existing   │        │
│Conversation │        │
└──────┬──────┘        │
       │               │
   ┌───┴───┐           │
   │       │           │
   ▼       ▼           │
┌──────┐ ┌──────┐      │
│Found │ │ New  │      │
└──┬───┘ └──┬───┘      │
   │        │          │
   │        ▼          │
   │  ┌──────────┐     │
   │  │ Create   │     │
   │  │Conversation│   │
   │  │  Record  │     │
   │  └────┬─────┘     │
   │       │           │
   └───────┴───────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Open Chat Window                       │
│  • Load conversation history            │
│  • Display messages                     │
│  • Show participant info                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  User Types Message                     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Click Send                             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  POST /chat/messages                    │
│  {                                      │
│    conversationId,                      │
│    recipientId,                         │
│    content                              │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend Creates Message                │
│  {                                      │
│    id: UUID,                            │
│    conversationId,                      │
│    senderId,                            │
│    recipientId,                         │
│    content,                             │
│    timestamp,                           │
│    read: false                          │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Store in Database                      │
│  message:{messageId}                    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Conversation                    │
│  • lastMessage = content                │
│  • lastMessageTime = timestamp          │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Return Success                         │
│  Message appears in chat                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Recipient Views Message                │
│  (When they open conversation)          │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Mark as Read                           │
│  PUT /chat/messages/:id/read            │
│  { read: true }                         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Update Message Record                  │
│  message.read = true                    │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Unread Badge Cleared                   │
└─────────────────────────────────────────┘
```

### Message Notification Flow

```
┌─────────────────────────────────────────┐
│  New Message Received                   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Check if Recipient is Active           │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│  Active     │ │   Inactive   │
│(Chat open)  │ │              │
└──────┬──────┘ └──────┬───────┘
       │               │
       ▼               ▼
┌─────────────┐ ┌──────────────┐
│Auto-refresh │ │ Badge count  │
│chat window  │ │ increments   │
└─────────────┘ └──────────────┘
       │               │
       └───────┬───────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Show Toast Notification                │
│  "New message from {Sender}"            │
└─────────────────────────────────────────┘
```

---

## Admin Analytics Flow

```
┌─────────────────────────────────────────┐
│      ADMIN ANALYTICS GENERATION         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Admin Opens Analytics Dashboard        │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  GET /admin/analytics                   │
│  Headers: X-Session-Token               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Backend: Verify Admin Role             │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌─────────────┐ ┌──────────────┐
│   Admin     │ │  Not Admin   │
└──────┬──────┘ └──────┬───────┘
       │               │
       │               ▼
       │        ┌──────────────┐
       │        │ Return 403   │
       │        │ Forbidden    │
       │        └──────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Collect User Statistics                │
│  • Get all users from KV                │
│  • Count by role                        │
│  • Count by status                      │
│  • Calculate trends                     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Collect Warehouse Statistics           │
│  • Get all warehouses                   │
│  • Sum total capacity                   │
│  • Sum current stock                    │
│  • Calculate utilization                │
│  • Get grade breakdown                  │
│  • Find top 5 warehouses                │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Collect Procurement Statistics         │
│  • Get all batches                      │
│  • Count by status                      │
│  • Sum weights                          │
│  • Sum values                           │
│  • Calculate approval rate              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Collect Stock Movement Statistics      │
│  • Get all stock movements              │
│  • Sum stock in                         │
│  • Sum stock out                        │
│  • Count daily movements                │
│  • Calculate weekly trends              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Calculate System Health                │
│  • Total entities                       │
│  • Active deliveries                    │
│  • Error counts                         │
│  • Performance metrics                  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Compile Analytics Object               │
│  {                                      │
│    userStats: {...},                    │
│    warehouseStats: {...},               │
│    procurementStats: {...},             │
│    stockStats: {...},                   │
│    systemHealth: {...}                  │
│  }                                      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Return to Frontend                     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Frontend Renders:                      │
│  • Stat Cards                           │
│  • Charts (Recharts)                    │
│  • Tables                               │
│  • Gauges                               │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│  Null Safety Applied                    │
│  • Optional chaining (?.)               │
│  • Default values (|| 0)                │
│  • Prevents "Cannot read properties     │
│    of null" errors                      │
└─────────────────────────────────────────┘
```

### Analytics Data Structure

```typescript
{
  analytics: {
    userStats: {
      totalUsers: number,
      adminCount: number,
      farmerCount: number,
      driverCount: number,
      technicianCount: number,
      warehouseManagerCount: number,
      warehouseCount: number,
      activeUsers: number,
      pendingUsers: number,
      inactiveUsers: number
    },
    warehouseStats: {
      totalWarehouses: number,
      totalCapacityKg: number,
      totalCurrentStockKg: number,
      averageUtilization: number,
      gradeAStockKg: number,
      gradeBStockKg: number,
      gradeCStockKg: number,
      topWarehouses: Array<{
        name: string,
        currentStockKg: number,
        utilization: number
      }>
    },
    procurementStats: {
      totalBatches: number,
      createdBatches: number,
      assignedBatches: number,
      inTransitBatches: number,
      deliveredBatches: number,
      gradedBatches: number,
      totalWeightKg: number,
      totalValue: number,
      approvalRate: number
    },
    stockStats: {
      totalStockIn: number,
      totalStockOut: number,
      dailyMovementCount: number,
      weeklyTrend: Array<{
        date: string,
        stockIn: number,
        stockOut: number
      }>
    },
    systemHealth: {
      totalEntities: number,
      activeDeliveries: number,
      systemUptime: number,
      errorRate: number
    }
  }
}
```

---

## Summary Flow - End to End

```
┌─────────────────────────────────────────────────────────────────┐
│                    CROPTRACE360 COMPLETE FLOW                    │
│                                                                  │
│  1. User Registration → Admin Approval → Account Active         │
│  2. User Login → Session Created → Role-Based Dashboard         │
│  3. Farmer Creates Request → Admin Reviews → Creates Batch      │
│  4. Admin Assigns Driver → Driver Receives Notification         │
│  5. Driver Starts Delivery → GPS Tracking Active               │
│  6. Driver Arrives → Marks Delivered → Tracking Stops           │
│  7. Warehouse Manager Receives → Stock Movement Created         │
│  8. Technician Inspects → Assigns Grade → Price Adjusted        │
│  9. Analytics Updated → Real-Time Dashboard Refresh             │
│ 10. Messaging Available → Real-Time Communication               │
│                                                                  │
│  ✓ Complete Traceability                                        │
│  ✓ Real-Time Updates                                            │
│  ✓ Role-Based Access Control                                    │
│  ✓ Quality Management                                           │
│  ✓ Comprehensive Analytics                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Decision Points

### Critical Yes/No Decisions in the System

```
1. Registration Approval
   └─ Admin Decision: Approve or Reject?
      ├─ YES → User can login
      └─ NO → User notified, account inactive

2. Procurement Request
   └─ Admin Decision: Create batch?
      ├─ YES → Batch created, workflow continues
      └─ NO → Request rejected, farmer notified

3. GPS Permission
   └─ User Decision: Allow location access?
      ├─ YES → Tracking enabled
      └─ NO → Cannot start delivery

4. Warehouse Capacity
   └─ System Check: Space available?
      ├─ YES → Accept stock
      └─ NO → Reject, show capacity error

5. Quality Grade Assignment
   └─ Technician Decision: A, B, or C?
      ├─ A → +20% premium
      ├─ B → Base price
      └─ C → -15% discount
```

---

**End of Application Flow Chart**

*For technical implementation details, see TECHNICAL_DOCUMENTATION.md*

*Last Updated: November 15, 2025*
