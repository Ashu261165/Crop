# Quick Integration Steps

## Step 1: Add Notification Center to All Dashboards

Add the NotificationCenter component to the header of each dashboard:

### Farmer Dashboard
```tsx
import { NotificationCenter } from './NotificationCenter';

// In the header section, add:
<div className="flex items-center gap-4">
  <NotificationCenter />
  {/* Other header buttons */}
</div>
```

### Technician Dashboard
```tsx
import { NotificationCenter } from './NotificationCenter';

// Add to header
<NotificationCenter />
```

### Driver Dashboard
```tsx
import { NotificationCenter } from './NotificationCenter';

// Add to header
<NotificationCenter />
```

### Admin Dashboard
```tsx
import { NotificationCenter } from './NotificationCenter';

// Add to header (next to existing controls)
<NotificationCenter />
```

## Step 2: Add Procurement System as Tab/Section

### Option A: Add as New Tab (Recommended)

#### Farmer Dashboard
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';

function FarmerDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
        <TabsTrigger value="procurement">Procurement</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        {/* Existing overview content */}
      </TabsContent>

      <TabsContent value="documents">
        {/* Existing documents content */}
      </TabsContent>

      <TabsContent value="procurement">
        {trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="farmer"
          />
        ) : (
          <ProcurementSystem
            userRole="farmer"
            userId={user.id}
            userName={user.fullName}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
```

#### Technician Dashboard
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';

function TechnicianDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('verification');
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="verification">Verification</TabsTrigger>
        <TabsTrigger value="procurement">Procurement</TabsTrigger>
      </TabsList>

      <TabsContent value="verification">
        {/* Existing verification content */}
      </TabsContent>

      <TabsContent value="procurement">
        {trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="technician"
          />
        ) : (
          <ProcurementSystem
            userRole="technician"
            userId={user.id}
            userName={user.fullName}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
```

#### Driver Dashboard
```tsx
import { ProcurementSystem } from './ProcurementSystem';

function DriverDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('tracking');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="tracking">Vehicle Tracking</TabsTrigger>
        <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
      </TabsList>

      <TabsContent value="tracking">
        {/* Existing LiveTracking component */}
      </TabsContent>

      <TabsContent value="deliveries">
        <ProcurementSystem
          userRole="driver"
          userId={user.id}
          userName={user.fullName}
        />
      </TabsContent>
    </Tabs>
  );
}
```

#### Admin Dashboard
```tsx
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';

function AdminDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="users">Users</TabsTrigger>
        <TabsTrigger value="procurement">Procurement</TabsTrigger>
        <TabsTrigger value="activity">Activity Feed</TabsTrigger>
        <TabsTrigger value="database">Database</TabsTrigger>
      </TabsList>

      {/* Existing tabs... */}

      <TabsContent value="procurement">
        {trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="admin"
          />
        ) : (
          <ProcurementSystem
            userRole="admin"
            userId={user.id}
            userName={user.fullName}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
```

### Option B: Add as Separate Section (Alternative)

If you don't want to use tabs, you can add it as a separate card/section:

```tsx
<div className="space-y-6">
  {/* Existing content */}
  
  <Card>
    <CardHeader>
      <CardTitle>Procurement & Deliveries</CardTitle>
    </CardHeader>
    <CardContent>
      <ProcurementSystem
        userRole={user.role}
        userId={user.id}
        userName={user.fullName}
        onTrackBatch={(batchId) => {
          // Handle tracking
        }}
      />
    </CardContent>
  </Card>
</div>
```

## Step 3: Add Auto-Reassignment Checker (Admin Only)

In your Admin Dashboard, add a periodic check for overdue pickups:

```tsx
import { useEffect } from 'react';
import { apiRequest } from '../utils/api';

function AdminDashboard() {
  useEffect(() => {
    // Check for overdue pickups every 15 minutes
    const checkOverduePickups = async () => {
      try {
        const response = await apiRequest('/check-overdue-pickups', {
          method: 'POST'
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.overdueCount > 0) {
            console.log(`Auto-reassigned ${data.overdueCount} overdue deliveries`);
          }
        }
      } catch (error) {
        console.error('Error checking overdue pickups:', error);
      }
    };

    // Run immediately
    checkOverduePickups();

    // Then every 15 minutes
    const interval = setInterval(checkOverduePickups, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Rest of component...
}
```

## Step 4: Update Database Management (Admin Only)

Add procurement-related keys to the DataManagement component:

```tsx
// In DataManagement.tsx, update the getDataCategories function:

const categories = [
  { key: 'user:', label: 'Users', icon: <Users className="h-4 w-4" /> },
  { key: 'session:', label: 'Sessions', icon: <Key className="h-4 w-4" /> },
  { key: 'pending_reg:', label: 'Pending Registrations', icon: <UserPlus className="h-4 w-4" /> },
  { key: 'document:', label: 'Farmer Documents', icon: <FileText className="h-4 w-4" /> },
  { key: 'activity:', label: 'Activity Feed', icon: <Activity className="h-4 w-4" /> },
  { key: 'tracking:', label: 'Tracking Sessions', icon: <MapPin className="h-4 w-4" /> },
  
  // Add these new categories:
  { key: 'procurement_request:', label: 'Procurement Requests', icon: <Package className="h-4 w-4" /> },
  { key: 'batch:', label: 'Tobacco Batches', icon: <Package className="h-4 w-4" /> },
  { key: 'batch_assignment:', label: 'Batch Assignments', icon: <Truck className="h-4 w-4" /> },
  { key: 'notification:', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
];
```

## Step 5: Test the Integration

### Test Farmer Flow:
1. Login as farmer
2. Click notification bell (should see 0 notifications initially)
3. Go to Procurement tab
4. Create a new procurement request
5. Verify request appears in list

### Test Technician Flow:
1. Login as technician
2. Check notification bell (should have 1 notification from farmer)
3. Click notification to mark as read
4. Go to Procurement tab → Requests tab
5. Click "Procure Tobacco" on the request
6. Fill in details and create batch
7. Verify batch appears in Batches tab

### Test Driver Flow:
1. Login as driver
2. Check notification bell (should have delivery available notification)
3. Go to Deliveries tab
4. See available batch with "Accept Delivery" button
5. Accept delivery with scheduled time
6. Verify assignment shows in list
7. Click "Confirm Pickup"
8. Verify status changes to "In Transit"
9. Complete delivery

### Test Admin Flow:
1. Login as admin
2. Check notification bell (should have multiple notifications)
3. Go to Procurement tab
4. See all requests and batches from all users
5. Try tracking a batch in transit
6. Check activity feed for procurement activities
7. Go to Database tab and verify procurement data

### Test Auto-Reassignment:
1. Login as driver
2. Accept a delivery but set scheduled time in the past
3. Wait 30 minutes or manually trigger via admin
4. Verify assignment is cancelled
5. Verify batch becomes available again
6. Verify notifications sent to drivers

## Step 6: Optional Enhancements

### Add Quick Stats to Dashboard Overview
```tsx
function DashboardStats({ userId, userRole }) {
  const [stats, setStats] = useState({
    pendingRequests: 0,
    activeBatches: 0,
    unreadNotifications: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [requestsRes, batchesRes, notificationsRes] = await Promise.all([
      apiRequest('/procurement-requests'),
      apiRequest('/batches'),
      apiRequest('/notifications')
    ]);

    const requests = await requestsRes.json();
    const batches = await batchesRes.json();
    const notifications = await notificationsRes.json();

    setStats({
      pendingRequests: requests.requests?.filter(r => r.status === 'pending').length || 0,
      activeBatches: batches.batches?.filter(b => b.status !== 'delivered').length || 0,
      unreadNotifications: notifications.notifications?.filter(n => !n.read).length || 0
    });
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      <StatCard title="Pending Requests" value={stats.pendingRequests} />
      <StatCard title="Active Batches" value={stats.activeBatches} />
      <StatCard title="Notifications" value={stats.unreadNotifications} />
    </div>
  );
}
```

### Add Batch Search/Filter
```tsx
// In ProcurementSystem.tsx, add search functionality
const [searchTerm, setSearchTerm] = useState('');
const [statusFilter, setStatusFilter] = useState('all');

const filteredBatches = batches.filter(batch => {
  const matchesSearch = batch.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       batch.farmerName.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
  return matchesSearch && matchesStatus;
});
```

## Common Issues & Solutions

### Issue: Notifications not appearing
**Solution**: Check browser console for API errors. Verify session token is being sent.

### Issue: "Track It" button not showing
**Solution**: Batch must be in `in_transit` or `picked_up` status AND have an assignment with driverId.

### Issue: Driver can't accept delivery
**Solution**: Verify batch status is `ready_for_shipment` and no existing active assignment.

### Issue: Auto-refresh not working
**Solution**: Check browser console for errors. Verify useEffect cleanup is working properly.

### Issue: GPS tracking not working
**Solution**: Verify browser has location permissions and HTTPS is enabled.

## Performance Tips

1. **Pagination**: For large datasets, implement pagination in the API
2. **Caching**: Consider caching frequently accessed data
3. **Debouncing**: Add debounce to search inputs
4. **Lazy Loading**: Load tracking map only when needed
5. **WebSockets**: For real-time updates, consider WebSocket implementation

---

**You're all set!** The procurement system is now fully integrated with your existing CropTrace360 application.
