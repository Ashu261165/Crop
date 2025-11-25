# CropTrace360 Technical Documentation

**Version:** 2.0  
**Date:** November 15, 2025  
**Status:** Production Ready

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Core Features](#core-features)
6. [Database Design](#database-design)
7. [API Reference](#api-reference)
8. [Frontend Architecture](#frontend-architecture)
9. [Backend Services](#backend-services)
10. [Authentication & Security](#authentication--security)
11. [Deployment Guide](#deployment-guide)
12. [Troubleshooting](#troubleshooting)

---

## Executive Summary

### Overview

CropTrace360 is a comprehensive tobacco tracing and procurement management system built with modern web technologies. The platform enables end-to-end tracking of tobacco from farm to warehouse, featuring real-time GPS tracking, quality grading, certification management, and ESG (Environmental, Social, and Governance) scoring.

### Key Capabilities

- **Multi-Role Access Control**: Six distinct user roles with specialized dashboards
- **Real-Time Tracking**: GPS-based vehicle and batch tracking
- **Quality Management**: Three-tier quality grading system (A, B, C)
- **Warehouse Management**: Capacity tracking, stock movements, and utilization monitoring
- **Analytics Dashboard**: Comprehensive system-wide analytics and reporting
- **Messaging System**: Built-in chat functionality for role-based communication
- **Document Management**: Certification tracking and document verification

### Business Value

- **Traceability**: Complete chain of custody from farm to warehouse
- **Compliance**: Built-in ESG scoring and certification tracking
- **Efficiency**: Automated workflow management and real-time notifications
- **Transparency**: Live tracking and comprehensive audit trails
- **Data-Driven**: Advanced analytics for operational insights

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend Layer (React)                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │  Admin   │ │  Farmer  │ │  Driver  │ │Warehouse │       │
│  │Dashboard │ │Dashboard │ │Dashboard │ │  Manager │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTPS
┌─────────────────────────────────────────────────────────────┐
│              Backend Layer (Hono + Deno Edge)                │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         RESTful API (Supabase Edge Functions)        │   │
│  │  - Authentication Middleware                         │   │
│  │  - Role-Based Authorization                          │   │
│  │  - Business Logic Layer                              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer (Supabase)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  PostgreSQL  │  │   Storage    │  │     Auth     │      │
│  │  (Key-Value) │  │   (Files)    │  │   Service    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Three-Tier Architecture

1. **Frontend Tier**: React 18+ with TypeScript, Tailwind CSS
2. **Application Tier**: Hono web server on Deno Edge Functions
3. **Data Tier**: Supabase (PostgreSQL + Auth + Storage)

### Communication Flow

```
User Request → Frontend Component → API Client → 
Edge Function → Auth Middleware → Business Logic → 
Key-Value Store → Response → Frontend Update
```

---

## Technology Stack

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI Framework |
| TypeScript | 5.x | Type Safety |
| Tailwind CSS | 4.0 | Styling |
| Vite | Latest | Build Tool |
| ShadcN UI | Latest | Component Library |
| Lucide React | 0.553.0 | Icons |
| Sonner | 2.0.3 | Toast Notifications |
| React Hook Form | 7.55.0 | Form Management |
| Recharts | Latest | Data Visualization |

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Deno | Latest | Runtime Environment |
| Hono | Latest | Web Framework |
| Supabase | Latest | Backend Platform |
| PostgreSQL | 15.x | Database |
| Edge Functions | Latest | Serverless Compute |

### External Services

- **Google Maps API**: Location services and geocoding
- **Supabase Auth**: User authentication
- **Supabase Storage**: File storage (future use)

---

## User Roles & Permissions

### Role Hierarchy

```
┌─────────────────────────────────────────────────┐
│                     Admin                        │
│  • Full system access                           │
│  • User management                               │
│  • Analytics & reporting                         │
│  • System configuration                          │
└─────────────────────────────────────────────────┘
                    ↓
┌──────────────┬──────────────┬──────────────┬────────────────┐
│   Farmer     │ Technician   │   Driver     │   Warehouse    │
│              │              │              │    Manager     │
└──────────────┴──────────────┴──────────────┴────────────────┘
                    ↓
        ┌───────────────────┐
        │    Warehouse      │
        │   (Facility)      │
        └───────────────────┘
```

### 1. Admin

**Color Theme**: Red (#DC2626)

**Capabilities**:
- User registration approval/rejection
- Role assignment and modification
- System-wide analytics access
- Procurement batch management
- Warehouse creation and management
- Document verification
- Performance monitoring
- Data management and utilities

**Dashboard Sections**:
- Activity Feed
- Personal Profile
- Analytics Dashboard
- All Users Management
- Pending Registrations
- Document Verification
- Procurement System
- Data Management
- Messaging
- Utilities

### 2. Farmer

**Color Theme**: Green (#16A34A)

**Capabilities**:
- Farm information management
- Tobacco batch creation
- Certification uploads
- ESG scoring tracking
- GPS farm location mapping
- Procurement request submission
- Profile management with social links

**Dashboard Sections**:
- Activity Feed
- Profile (Facebook-style)
- Procurement Requests
- Batch Management
- Farm Details
- Certifications
- ESG Score Dashboard
- Messages

**Profile Features**:
- Cover photo and profile picture
- Bio and farm description
- Social media links (Facebook, Twitter, Instagram, LinkedIn)
- Farm statistics (total batches, area, yield)
- Certifications and achievements
- Farm location mapping

### 3. Technician

**Color Theme**: Orange (#EA580C)

**Capabilities**:
- Quality inspection and grading
- Batch verification
- QR code scanning
- Certification validation
- Field assessments
- Training record management

**Dashboard Sections**:
- Activity Feed
- Profile
- Verification Queue
- Quality Inspections
- Training Records
- Certifications
- Messages

**Inspection Workflow**:
1. Scan batch QR code
2. Perform quality assessment
3. Assign grade (A, B, or C)
4. Add verification notes
5. Submit inspection report

### 4. Driver

**Color Theme**: Blue (#2563EB)

**Capabilities**:
- Batch assignment viewing
- GPS route tracking
- Delivery status updates
- Live location sharing
- Vehicle information management
- Delivery history

**Dashboard Sections**:
- Activity Feed
- Profile
- My Assignments
- Live Tracking
- Delivery History
- Vehicle Information
- Messages

**Delivery States**:
- `assigned`: Batch assigned to driver
- `in_transit`: Active delivery in progress
- `delivered_to_warehouse`: Successfully delivered

**Profile Features**:
- License information
- Vehicle details
- Delivery statistics
- Performance metrics
- Route history

### 5. Warehouse Manager

**Color Theme**: Purple (#9333EA)

**Capabilities**:
- Single warehouse management
- Stock receiving and dispatching
- Quality grading assignment
- Capacity monitoring
- Stock movement tracking
- Inventory management

**Dashboard Sections**:
- Activity Feed
- Profile
- Warehouse Overview
- Stock Receiving
- Stock Dispatching
- Quality Management
- Capacity Monitor
- Messages

**Stock Operations**:
- **Receive Stock**: Log incoming batches
- **Dispatch Stock**: Process outgoing shipments
- **Grade Assignment**: Quality classification
- **Capacity Tracking**: Real-time utilization

### 6. Warehouse (Facility Role)

**Color Theme**: Indigo (#4F46E5)

**Capabilities**:
- Facility profile management
- Capacity information
- Certification display
- Operational statistics
- Social media presence

**Profile Features**:
- Warehouse details (name, code, address)
- Storage capacity (kg)
- Current stock levels
- Utilization percentage
- Certifications (e.g., ISO standards)
- Facility achievements
- Social media links

**Key Distinction**:
- **Warehouse**: Physical facility entity
- **Warehouse Manager**: Person managing warehouse operations

---

## Core Features

### 1. Procurement Management

#### Batch Creation Flow

```
Farmer Creates Request → Admin Reviews → Admin Creates Batch →
Driver Assignment → Quality Grading → Warehouse Receipt
```

#### Batch Properties

```typescript
interface Batch {
  id: string;
  batchNumber: string;
  farmerId: string;
  farmerName: string;
  tobaccoType: string;
  weightKg: number;
  qualityGrade: 'A' | 'B' | 'C' | null;
  pricePerKg: number;
  totalValue: number;
  status: 'created' | 'assigned' | 'in_transit' | 
          'delivered_to_warehouse' | 'quality_graded';
  assignedDriverId?: string;
  warehouseId?: string;
  createdAt: string;
  updatedAt: string;
  qrCode?: string;
}
```

#### Quality Grading System

| Grade | Description | Price Premium |
|-------|-------------|---------------|
| A | Premium quality - Superior leaf condition | +20% |
| B | Standard quality - Good condition | Base price |
| C | Economy quality - Acceptable condition | -15% |

### 2. Real-Time Tracking

#### GPS Tracking Features

- **Live Location Updates**: Real-time driver position
- **Route Visualization**: Google Maps integration
- **Batch Status Tracking**: Current delivery state
- **ETA Calculation**: Estimated delivery time
- **Geofencing**: Automated location-based triggers

#### Tracking Data Model

```typescript
interface TrackingUpdate {
  batchId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  speed?: number;
  heading?: number;
  accuracy?: number;
}
```

### 3. Warehouse Management

#### Stock Movement Types

1. **Stock In** (Receiving)
   - Batch arrival logging
   - Quality verification
   - Capacity validation
   - Storage location assignment

2. **Stock Out** (Dispatching)
   - Order processing
   - Inventory deduction
   - Shipment documentation
   - Tracking number generation

#### Capacity Management

```typescript
interface WarehouseCapacity {
  warehouseId: string;
  totalCapacityKg: number;
  currentStockKg: number;
  utilizationPercent: number;
  availableSpaceKg: number;
  gradeBreakdown: {
    gradeA: number;
    gradeB: number;
    gradeC: number;
  };
}
```

### 4. Analytics & Reporting

#### Admin Analytics Dashboard

**User Statistics**:
- Total users by role
- Active vs inactive users
- Registration trends
- Role distribution

**Warehouse Statistics**:
- Total capacity across all warehouses
- Current stock levels
- Utilization percentages
- Stock by quality grade
- Top 5 warehouses by volume

**Procurement Statistics**:
- Total batches created
- Batch status breakdown
- Total weight processed
- Total value transacted
- Approval rates

**Stock Movement Statistics**:
- Total stock in (kg)
- Total stock out (kg)
- Daily movement count
- Weekly trends

**System Health**:
- Total entities in system
- Active deliveries
- System uptime
- Performance metrics

### 5. Messaging System

#### Chat Features

- **Direct Messaging**: One-on-one conversations
- **Real-Time Updates**: Instant message delivery
- **Conversation History**: Persistent chat logs
- **User Presence**: Online/offline status
- **Unread Counts**: Message notification badges

#### Message Data Model

```typescript
interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
  metadata?: {
    senderName: string;
    senderRole: string;
  };
}
```

### 6. ESG Scoring System

#### Scoring Categories

1. **Environmental** (35%)
   - Sustainable farming practices
   - Water conservation
   - Pesticide management
   - Soil health

2. **Social** (35%)
   - Fair labor practices
   - Community engagement
   - Worker safety
   - Education programs

3. **Governance** (30%)
   - Transparency
   - Compliance
   - Documentation
   - Traceability

#### Score Calculation

```
Total ESG Score = (Environmental × 0.35) + 
                  (Social × 0.35) + 
                  (Governance × 0.30)
```

**Score Ranges**:
- 80-100: Excellent
- 60-79: Good
- 40-59: Fair
- 0-39: Needs Improvement

---

## Database Design

### Key-Value Store Architecture

CropTrace360 uses a flexible key-value store pattern for data persistence:

```
Pattern: {entity}:{id}
Example: user:farmer-123
         batch:batch-456
         warehouse:wh-789
```

### Core Entities

#### 1. User Entity

```typescript
interface User {
  id: string;
  email: string;
  password: string; // bcrypt hashed
  fullName: string;
  phoneNumber: string;
  role: 'admin' | 'farmer' | 'technician' | 'driver' | 
        'warehouse_manager' | 'warehouse';
  status: 'pending' | 'active' | 'inactive' | 'suspended';
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
  
  // Role-specific fields
  farmLocation?: string;
  farmSizeHectares?: number;
  vehicleRegistration?: string;
  licenseNumber?: string;
  warehouseId?: string;
  warehouseName?: string;
  
  // Profile fields
  bio?: string;
  profilePhoto?: string;
  coverPhoto?: string;
  certifications?: string[];
  achievements?: string[];
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}
```

**Key**: `user:{userId}`

#### 2. Batch Entity

```typescript
interface Batch {
  id: string;
  batchNumber: string;
  farmerId: string;
  farmerName: string;
  tobaccoType: string;
  weightKg: number;
  qualityGrade: 'A' | 'B' | 'C' | null;
  pricePerKg: number;
  totalValue: number;
  status: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  warehouseId?: string;
  warehouseName?: string;
  createdAt: string;
  updatedAt: string;
  qrCode?: string;
  verificationNotes?: string;
  technicianId?: string;
}
```

**Key**: `batch:{batchId}`

#### 3. Warehouse Entity

```typescript
interface Warehouse {
  id: string;
  name: string;
  code: string;
  location: string;
  address: string;
  capacityKg: number;
  currentStockKg: number;
  managerId?: string;
  managerName?: string;
  status: 'active' | 'inactive';
  gradeAStockKg: number;
  gradeBStockKg: number;
  gradeCStockKg: number;
  createdAt: string;
  updatedAt: string;
}
```

**Key**: `warehouse:{warehouseId}`

#### 4. Stock Movement Entity

```typescript
interface StockMovement {
  id: string;
  warehouseId: string;
  batchId: string;
  type: 'in' | 'out';
  weightKg: number;
  qualityGrade: 'A' | 'B' | 'C';
  operatorId: string;
  operatorName: string;
  notes?: string;
  timestamp: string;
  referenceNumber?: string;
}
```

**Key**: `stock_movement:{movementId}`

#### 5. Session Entity

```typescript
interface Session {
  sessionToken: string;
  userId: string;
  role: string;
  email: string;
  fullName: string;
  createdAt: string;
  expiresAt: string;
}
```

**Key**: `session:{sessionToken}`

#### 6. Conversation Entity

```typescript
interface Conversation {
  id: string;
  participant1Id: string;
  participant2Id: string;
  lastMessage?: string;
  lastMessageTime?: string;
  createdAt: string;
}
```

**Key**: `conversation:{conversationId}`

#### 7. Message Entity

```typescript
interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
}
```

**Key**: `message:{messageId}`

### Data Access Patterns

#### KV Store Operations

```typescript
// Import KV utilities
import * as kv from './kv_store.tsx';

// Single operations
await kv.get('user:123');
await kv.set('user:123', userData);
await kv.del('user:123');

// Multiple operations
await kv.mget(['user:123', 'user:456']);
await kv.mset({ 'user:123': data1, 'user:456': data2 });
await kv.mdel(['user:123', 'user:456']);

// Prefix-based queries
await kv.getByPrefix('batch:');
await kv.getByPrefix('warehouse:');
```

### Indexing Strategy

**Prefix-based Indexing**:
- Users: `user:{role}:{userId}` (future optimization)
- Batches: `batch:{status}:{batchId}` (future optimization)
- Current: Simple `{entity}:{id}` pattern

---

## API Reference

### Base URL

```
https://{projectId}.supabase.co/functions/v1/make-server-86ad68cb
```

### Authentication

All protected endpoints require:

```http
Authorization: Bearer {publicAnonKey}
X-Session-Token: {sessionToken}
```

### Endpoints

#### Authentication

##### POST /register
Register a new user

**Request**:
```json
{
  "email": "farmer@example.com",
  "password": "securePassword123",
  "fullName": "John Farmer",
  "phoneNumber": "+1234567890",
  "role": "farmer",
  "farmLocation": "Harare Region",
  "farmSizeHectares": 50
}
```

**Response**:
```json
{
  "message": "Registration submitted successfully",
  "userId": "user-123",
  "status": "pending"
}
```

##### POST /login
Authenticate user

**Request**:
```json
{
  "email": "farmer@example.com",
  "password": "securePassword123"
}
```

**Response**:
```json
{
  "message": "Login successful",
  "sessionToken": "token-abc-123",
  "user": {
    "id": "user-123",
    "email": "farmer@example.com",
    "fullName": "John Farmer",
    "role": "farmer",
    "status": "active"
  }
}
```

##### POST /logout
End user session

**Headers**: Requires authentication

**Response**:
```json
{
  "message": "Logout successful"
}
```

#### User Management (Admin Only)

##### GET /admin/users
Get all users

**Headers**: Requires admin authentication

**Response**:
```json
{
  "users": [...]
}
```

##### PUT /admin/users/:userId/approve
Approve pending registration

**Headers**: Requires admin authentication

**Response**:
```json
{
  "message": "User approved successfully"
}
```

##### PUT /admin/users/:userId/reject
Reject pending registration

**Headers**: Requires admin authentication

**Body**:
```json
{
  "reason": "Incomplete documentation"
}
```

#### Procurement

##### GET /procurement/batches
Get all batches (filtered by role)

**Headers**: Requires authentication

**Response**:
```json
{
  "batches": [
    {
      "id": "batch-123",
      "batchNumber": "BATCH-2025-001",
      "tobaccoType": "Virginia",
      "weightKg": 1000,
      "status": "created"
    }
  ]
}
```

##### POST /procurement/batches
Create new batch (Admin only)

**Request**:
```json
{
  "farmerId": "user-123",
  "tobaccoType": "Burley",
  "weightKg": 1500,
  "pricePerKg": 2.5
}
```

##### PUT /procurement/batches/:batchId/assign
Assign batch to driver (Admin only)

**Request**:
```json
{
  "driverId": "driver-456"
}
```

##### PUT /procurement/batches/:batchId/status
Update batch status

**Request**:
```json
{
  "status": "in_transit"
}
```

#### Warehouse Operations

##### GET /warehouse/list
Get all warehouses

**Response**:
```json
{
  "warehouses": [...]
}
```

##### POST /warehouse/stock/receive
Receive stock (Warehouse Manager)

**Request**:
```json
{
  "batchId": "batch-123",
  "warehouseId": "wh-001",
  "weightKg": 1000,
  "qualityGrade": "A"
}
```

##### POST /warehouse/stock/dispatch
Dispatch stock (Warehouse Manager)

**Request**:
```json
{
  "warehouseId": "wh-001",
  "weightKg": 500,
  "qualityGrade": "A",
  "destination": "Export Terminal",
  "referenceNumber": "SHIP-2025-001"
}
```

##### GET /warehouse/:warehouseId/capacity
Get warehouse capacity

**Response**:
```json
{
  "totalCapacityKg": 50000,
  "currentStockKg": 25000,
  "utilizationPercent": 50,
  "gradeBreakdown": {
    "gradeA": 10000,
    "gradeB": 12000,
    "gradeC": 3000
  }
}
```

#### Analytics

##### GET /admin/analytics
Get system-wide analytics (Admin only)

**Response**:
```json
{
  "analytics": {
    "userStats": {...},
    "warehouseStats": {...},
    "procurementStats": {...},
    "stockStats": {...}
  }
}
```

#### Messaging

##### GET /chat/conversations
Get user conversations

**Response**:
```json
{
  "conversations": [...]
}
```

##### POST /chat/conversations
Create new conversation

**Request**:
```json
{
  "recipientId": "user-456"
}
```

##### GET /chat/conversations/:conversationId/messages
Get conversation messages

**Response**:
```json
{
  "messages": [...]
}
```

##### POST /chat/messages
Send message

**Request**:
```json
{
  "conversationId": "conv-123",
  "recipientId": "user-456",
  "content": "Hello, delivery confirmed!"
}
```

---

## Frontend Architecture

### Component Structure

```
components/
├── Dashboards (Role-specific)
│   ├── AdminDashboard.tsx
│   ├── FarmerDashboard.tsx
│   ├── DriverDashboard.tsx
│   ├── TechnicianDashboard.tsx
│   └── WarehouseManagerDashboard.tsx
│
├── Profiles (Facebook-style)
│   ├── AdminProfile.tsx
│   ├── FarmerProfile.tsx
│   ├── DriverProfile.tsx
│   ├── TechnicianProfile.tsx
│   ├── WarehouseManagerProfile.tsx
│   └── WarehouseProfile.tsx
│
├── Features
│   ├── ProcurementSystem.tsx
│   ├── BatchTracking.tsx
│   ├── LiveTracking.tsx
│   ├── TechnicianVerification.tsx
│   ├── AdminAnalytics.tsx
│   ├── ESGScoring.tsx
│   └── CertificationTracking.tsx
│
├── Shared
│   ├── ActivityFeed.tsx
│   ├── ChatWindow.tsx
│   ├── NotificationCenter.tsx
│   ├── UserDetailsDialog.tsx
│   └── ConnectionStatus.tsx
│
└── UI Components (ShadCN)
    └── ui/
```

### State Management

**Local State**: React useState for component-level state

**Global State**: Props drilling and context (lightweight approach)

**Server State**: Direct API calls with loading states

### Routing

```typescript
// Main App Routes
<Route path="/" element={<LoginForm />} />
<Route path="/register" element={<RegisterForm />} />
<Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
<Route path="/farmer" element={<ProtectedRoute><FarmerDashboard /></ProtectedRoute>} />
<Route path="/driver" element={<ProtectedRoute><DriverDashboard /></ProtectedRoute>} />
<Route path="/technician" element={<ProtectedRoute><TechnicianDashboard /></ProtectedRoute>} />
<Route path="/warehouse-manager" element={<ProtectedRoute><WarehouseManagerDashboard /></ProtectedRoute>} />
```

### Design System

#### Color Palette by Role

```css
/* Admin */
--admin-primary: #DC2626 (red-600)
--admin-hover: #B91C1C (red-700)

/* Farmer */
--farmer-primary: #16A34A (green-600)
--farmer-hover: #15803D (green-700)

/* Driver */
--driver-primary: #2563EB (blue-600)
--driver-hover: #1D4ED8 (blue-700)

/* Technician */
--technician-primary: #EA580C (orange-600)
--technician-hover: #C2410C (orange-700)

/* Warehouse Manager */
--warehouse-mgr-primary: #9333EA (purple-600)
--warehouse-mgr-hover: #7E22CE (purple-700)

/* Warehouse (Facility) */
--warehouse-primary: #4F46E5 (indigo-600)
--warehouse-hover: #4338CA (indigo-700)
```

#### Typography

```css
/* Headings */
h1: 2.25rem (36px)
h2: 1.875rem (30px)
h3: 1.5rem (24px)
h4: 1.25rem (20px)

/* Body */
body: 1rem (16px)
small: 0.875rem (14px)
xs: 0.75rem (12px)
```

### Responsive Design

**Breakpoints**:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

**Layout Pattern**:
- Mobile: Hamburger menu, single column
- Tablet: Collapsible sidebar, flexible grid
- Desktop: Fixed sidebar (264px), multi-column grid

---

## Backend Services

### Edge Function Architecture

**Location**: `/supabase/functions/server/index.tsx`

**Framework**: Hono (lightweight Express alternative)

**Runtime**: Deno (secure, modern JavaScript runtime)

### Middleware Stack

```typescript
// Logger
app.use('*', logger(console.log));

// CORS
app.use('*', cors({
  origin: '*',
  credentials: true
}));

// Authentication
const authMiddleware = async (c, next) => {
  const sessionToken = c.req.header('X-Session-Token');
  const session = await kv.get(`session:${sessionToken}`);
  if (!session || new Date(session.expiresAt) < new Date()) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  c.set('userId', session.userId);
  c.set('role', session.role);
  await next();
};

// Role-based authorization
const adminMiddleware = async (c, next) => {
  const role = c.get('role');
  if (role !== 'admin') {
    return c.json({ error: 'Forbidden' }, 403);
  }
  await next();
};
```

### Error Handling

```typescript
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json({
    error: 'Internal server error',
    message: err.message
  }, 500);
});
```

### Environment Variables

```bash
SUPABASE_URL=https://{projectId}.supabase.co
SUPABASE_ANON_KEY={publicAnonKey}
SUPABASE_SERVICE_ROLE_KEY={serviceRoleKey}
SUPABASE_DB_URL=postgresql://...
```

---

## Authentication & Security

### Authentication Flow

```
1. User submits credentials (email + password)
2. Server validates credentials
3. Password verified using bcrypt
4. Session token generated (UUID)
5. Session stored in KV with 7-day expiry
6. Token returned to client
7. Client stores token in localStorage
8. Token sent with all subsequent requests
```

### Password Security

**Hashing**: bcrypt with salt rounds = 10

```typescript
import { hash, compare } from 'npm:bcryptjs@2.4.3';

// Registration
const hashedPassword = await hash(password, 10);

// Login
const isValid = await compare(password, user.password);
```

### Session Management

**Session Duration**: 7 days

**Session Storage**:
```typescript
const session = {
  sessionToken: crypto.randomUUID(),
  userId: user.id,
  role: user.role,
  email: user.email,
  fullName: user.fullName,
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
};
await kv.set(`session:${sessionToken}`, session);
```

### Authorization Levels

1. **Public**: Login, Register
2. **Authenticated**: All logged-in users
3. **Role-Specific**: Farmer, Driver, Technician, Warehouse Manager
4. **Admin**: Full system access

### Security Best Practices

✅ HTTPS-only communication
✅ Password hashing with bcrypt
✅ Session token authentication
✅ Role-based access control
✅ Input validation
✅ SQL injection prevention (KV store)
✅ XSS protection (React escaping)
✅ CORS configuration
✅ Error message sanitization

---

## Deployment Guide

### Prerequisites

1. Supabase account
2. Node.js 18+ (for build)
3. Supabase CLI (optional)

### Environment Setup

#### 1. Supabase Project

```bash
# Create new Supabase project
# https://supabase.com/dashboard

# Note your project details:
PROJECT_ID=your-project-id
ANON_KEY=your-anon-key
SERVICE_ROLE_KEY=your-service-role-key
```

#### 2. Update Configuration

`/utils/supabase/info.tsx`:
```typescript
export const projectId = 'your-project-id';
export const publicAnonKey = 'your-anon-key';
```

### Deployment Steps

#### Frontend Deployment

The frontend is deployed automatically to Figma Make's hosting:

1. Code is bundled with Vite
2. Assets are optimized
3. Deployed to CDN

#### Backend Deployment

Edge Functions are deployed to Supabase:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref your-project-id

# Deploy functions
supabase functions deploy make-server-86ad68cb
```

### Post-Deployment

#### 1. Create Admin Account

```bash
# Use registration endpoint with admin role
POST /register
{
  "email": "admin@company.com",
  "password": "SecureAdminPass123",
  "fullName": "System Administrator",
  "phoneNumber": "+1234567890",
  "role": "admin"
}

# Manually approve in database
UPDATE kv_store_86ad68cb 
SET value = jsonb_set(value, '{status}', '"active"')
WHERE key = 'user:{adminUserId}';
```

#### 2. Configure Google Maps (Optional)

```typescript
// Add API key to googleMapsLoader.ts
const GOOGLE_MAPS_API_KEY = 'your-api-key';
```

#### 3. Test System

1. Login as admin
2. Create test users for each role
3. Approve test registrations
4. Create test batches
5. Test procurement workflow
6. Verify analytics

---

## Troubleshooting

### Common Issues

#### 1. Login Fails with 401

**Cause**: Invalid session or expired token

**Solution**:
```typescript
// Clear local storage
localStorage.clear();

// Re-login
// Check session expiry in backend logs
```

#### 2. Analytics Shows Null Errors

**Cause**: Missing data in analytics response

**Solution**: All analytics properties now have null safety:
```typescript
{analytics.warehouseStats?.totalCurrentStockKg || 0}
```

#### 3. Warehouse Manager Can't See Dashboard

**Cause**: No warehouse assigned

**Solution**:
```bash
# Assign warehouse to manager
PUT /admin/users/{managerId}
{
  "warehouseId": "wh-001"
}
```

#### 4. Batches Not Showing for Farmer

**Cause**: Role-based filtering

**Solution**: Ensure farmerId matches user ID in batch creation

#### 5. Google Maps Not Loading

**Cause**: Missing or invalid API key

**Solution**:
1. Enable Maps JavaScript API in Google Cloud Console
2. Add API key to `googleMapsLoader.ts`
3. Enable Geocoding API

### Debug Mode

Enable diagnostic logging:

```typescript
// In any component
console.log('[Component] State:', state);
console.log('[API] Request:', request);
console.log('[API] Response:', response);
```

### Backend Logs

View Supabase function logs:
```bash
supabase functions logs make-server-86ad68cb
```

### Performance Monitoring

Monitor key metrics:
- API response times
- Database query performance
- User session duration
- Error rates

---

## Appendix

### A. Database Schema Diagram

```
┌─────────────┐         ┌─────────────┐
│    User     │         │    Batch    │
├─────────────┤         ├─────────────┤
│ id          │◄───────►│ id          │
│ email       │         │ farmerId    │
│ role        │         │ driverId    │
│ status      │         │ warehouseId │
└─────────────┘         └─────────────┘
      │                       │
      │                       │
      ▼                       ▼
┌─────────────┐         ┌─────────────┐
│  Warehouse  │         │   Stock     │
├─────────────┤         │  Movement   │
│ id          │         ├─────────────┤
│ managerId   │         │ warehouseId │
│ capacityKg  │         │ batchId     │
└─────────────┘         └─────────────┘
```

### B. API Response Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful request |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error |

### C. Glossary

- **Batch**: A collection of tobacco from a single farmer
- **ESG**: Environmental, Social, and Governance scoring
- **KV Store**: Key-Value data storage pattern
- **Quality Grade**: A, B, or C classification of tobacco
- **Session Token**: Authentication credential
- **Utilization**: Percentage of warehouse capacity in use

### D. Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Oct 2025 | Initial release |
| 1.5 | Nov 2025 | Added warehouse management |
| 2.0 | Nov 2025 | Complete RBAC, profiles, analytics |

---

## Support & Maintenance

### System Requirements

**Browser Support**:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Server Requirements**:
- Supabase Edge Functions
- PostgreSQL 15+
- Deno runtime

### Contact Information

**Technical Support**: support@croptrace360.com  
**Documentation**: docs.croptrace360.com  
**GitHub**: github.com/croptrace360/platform

---

**Document Version**: 2.0  
**Last Updated**: November 15, 2025  
**Prepared By**: CropTrace360 Development Team

---

*This document contains confidential and proprietary information. Distribution is limited to authorized personnel only.*
