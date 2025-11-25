import { useState, useEffect } from 'react';
import { apiRequest, getCurrentUser, logout, isAuthenticated } from '../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { toast } from 'sonner@2.0.3';
import { 
  Warehouse, 
  Package, 
  TrendingUp, 
  Activity, 
  BarChart3,
  Loader2,
  Truck,
  LogOut,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Menu,
  User,
  Boxes,
  Calendar,
  Clock,
  Scale,
  Mail,
  RefreshCw,
  Bell,
  Inbox,
  TrendingDown,
  MapPin,
  FileText
} from 'lucide-react';
import Messaging from './Messaging';
import { NotificationCenter } from './NotificationCenter';
import { WarehouseStockRequests } from './WarehouseStockRequests';
import { WarehouseCreateShipment } from './WarehouseCreateShipment';
import { cn } from './ui/utils';

interface WarehouseData {
  id: string;
  warehouseName: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  capacity: number;
  currentStock: number;
  gradeAStock: number;
  gradeBStock: number;
  gradeCStock: number;
  warehouseType: string;
  facilities: string;
  certifications: string;
  status: 'active' | 'inactive';
  parentManagerId: string;
  parentManagerName: string;
}

interface StockMovement {
  id: string;
  type: 'in' | 'out';
  weightKg: number;
  batchId?: string;
  qualityGrade?: string;
  destination?: string;
  notes: string;
  recordedBy: string;
  recordedByName: string;
  timestamp: string;
  balanceAfter: number;
  farmerName?: string;
  driverName?: string;
  batchDetails?: {
    batchId: string;
    farmerName: string;
    driverName: string;
    pickupLocation: string;
  };
}

interface Delivery {
  id: string;
  batchId: string;
  farmerId: string;
  farmerName: string;
  technicianId: string;
  technicianName: string;
  driverId?: string;
  driverName?: string;
  weight: number;
  qualityGrade?: string;
  status: string;
  pickupLocation: string;
  destination: string;
  expectedArrival?: string;
  actualArrival?: string;
  deliveredAt?: string;
  createdAt: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface WarehouseDashboardProps {
  onLogout: () => void;
}

export function WarehouseDashboard({ onLogout }: WarehouseDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [warehouseData, setWarehouseData] = useState<WarehouseData | null>(null);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Activity className="w-5 h-5" /> },
    { id: 'detailed-tracking', label: 'Detailed Tracking', icon: <Boxes className="w-5 h-5" /> },
    { id: 'deliveries', label: 'Deliveries', icon: <Truck className="w-5 h-5" /> },
    { id: 'stock', label: 'Stock Movements', icon: <Package className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <Mail className="w-5 h-5" /> },
    { id: 'stock-requests', label: 'Stock Requests', icon: <FileText className="w-5 h-5" /> },
  ];

  useEffect(() => {
    // Only load data if user is authenticated (has both token and user data)
    if (!isAuthenticated()) {
      console.log('[WarehouseDashboard] Not authenticated, redirecting to login...');
      toast.error('Please log in to continue');
      onLogout();
      return;
    }
    
    console.log('[WarehouseDashboard] User authenticated, loading warehouse data...');
    loadWarehouseData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      // Only refresh if still authenticated
      if (isAuthenticated()) {
        loadWarehouseData(true);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadWarehouseData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      // Fetch warehouse data for this user
      const response = await apiRequest('/warehouse-data', 'GET');
      
      if (response.warehouse) {
        setWarehouseData(response.warehouse);
      }
      
      // Ensure deliveries is always an array
      if (response.deliveries && Array.isArray(response.deliveries)) {
        setDeliveries(response.deliveries.filter(d => d !== null && d !== undefined));
      } else {
        setDeliveries([]);
      }
      
      // Ensure stockMovements is always an array
      if (response.stockMovements && Array.isArray(response.stockMovements)) {
        setStockMovements(response.stockMovements.filter(m => m !== null && m !== undefined));
      } else {
        setStockMovements([]);
      }
    } catch (error: any) {
      console.error('Error loading warehouse data:', error);
      
      // Handle session expiry
      if (error.message && (error.message.includes('session has expired') || error.message.includes('Unauthorized'))) {
        console.log('[Warehouse] Session expired, logging out...');
        toast.error('Your session has expired', {
          description: 'Please login again to continue.',
          duration: 3000,
        });
        // Force logout after a short delay so user can see the message
        setTimeout(() => {
          handleLogout();
        }, 1500);
        return;
      }
      
      if (!silent) {
        toast.error('Failed to load warehouse data', {
          description: error.message || 'Please try refreshing the page',
          duration: 5000,
        });
      }
      // Reset to safe defaults on error
      setDeliveries([]);
      setStockMovements([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      onLogout();
    } catch (error: any) {
      console.log('[Logout] Completing logout despite error:', error?.message || error);
      toast.success('Logged out successfully');
      onLogout();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case 'in_transit':
        return <Badge className="bg-blue-500">In Transit</Badge>;
      case 'delivered':
        return <Badge className="bg-green-500">Delivered</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500">Cancelled</Badge>;
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
    }
  };

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case 'A':
        return <Badge className="bg-green-600">Grade A</Badge>;
      case 'B':
        return <Badge className="bg-yellow-600">Grade B</Badge>;
      case 'C':
        return <Badge className="bg-orange-600">Grade C</Badge>;
      default:
        return <Badge className="bg-gray-500">{grade}</Badge>;
    }
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const calculateCapacityPercentage = () => {
    if (!warehouseData || !warehouseData.capacity || warehouseData.capacity === 0) return 0;
    return Math.round(((warehouseData.currentStock || 0) / warehouseData.capacity) * 100);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      );
    }

    if (!warehouseData) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">No warehouse data found</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'detailed-tracking':
        return renderDetailedTracking();
      case 'deliveries':
        return renderDeliveries();
      case 'stock':
        return renderStockMovements();
      case 'analytics':
        return renderAnalytics();
      case 'messages':
        return <Messaging />;
      case 'stock-requests':
        return <WarehouseStockRequests />;
      default:
        return renderOverview();
    }
  };

  const renderOverview = () => {
    if (!warehouseData) return null;

    const capacityPercentage = calculateCapacityPercentage();
    const pendingDeliveries = deliveries.filter(d => d && d.status === 'pending' || d.status === 'in_transit').length;
    // Filter out any invalid movements and only take valid ones
    const recentMovements = stockMovements
      .filter(m => m && m.id && m.timestamp)
      .slice(0, 5);

    return (
      <div className="space-y-6">
        {/* Warehouse Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-cyan-600" />
                  {warehouseData.warehouseName}
                </CardTitle>
                <CardDescription>
                  Managed by: {warehouseData.parentManagerName}
                </CardDescription>
              </div>
              <Badge className={warehouseData.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                {warehouseData.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium">{warehouseData.address}</p>
                  <p className="text-sm text-gray-600">
                    {warehouseData.city}, {warehouseData.state} {warehouseData.zipCode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="font-medium">{warehouseData.email}</p>
                  <p className="text-sm text-gray-600">{warehouseData.phoneNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Boxes className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Type & Facilities</p>
                  <p className="font-medium">{warehouseData.warehouseType}</p>
                  <p className="text-sm text-gray-600">{warehouseData.facilities}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Total Capacity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl">{(warehouseData.capacity || 0).toLocaleString()}</span>
                <span className="text-gray-600">kg</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">Maximum storage</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Current Stock (In Stock)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl text-green-600">{(warehouseData.currentStock || 0).toLocaleString()}</span>
                <span className="text-gray-600">kg</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className={cn(
                      "h-2 rounded-full transition-all",
                      capacityPercentage > 90 ? 'bg-red-500' :
                      capacityPercentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                    )}
                    style={{ width: `${Math.min(capacityPercentage, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-600">{capacityPercentage}%</span>
              </div>
            </CardContent>
          </Card>

          <Card className={cn(
            "border-2",
            capacityPercentage > 90 ? 'border-red-200 bg-red-50' :
            capacityPercentage > 70 ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50'
          )}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                Available Space
                {capacityPercentage > 90 && <AlertTriangle className="w-4 h-4 text-red-600" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className={cn(
                  "text-3xl",
                  capacityPercentage > 90 ? 'text-red-600' :
                  capacityPercentage > 70 ? 'text-yellow-600' : 'text-green-600'
                )}>{((warehouseData.capacity || 0) - (warehouseData.currentStock || 0)).toLocaleString()}</span>
                <span className="text-gray-600">kg</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {capacityPercentage > 90 ? 'Critical: Low space' :
                 capacityPercentage > 70 ? 'Warning: Limited space' : 'Remaining capacity'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Pending Deliveries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl">{pendingDeliveries}</span>
                <Truck className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-xs text-gray-500 mt-2">In transit or pending</p>
            </CardContent>
          </Card>
        </div>

        {/* Stock by Grade */}
        <Card>
          <CardHeader>
            <CardTitle>Stock by Quality Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border border-green-200 rounded-lg bg-green-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-green-900">Grade A</span>
                  <Badge className="bg-green-600">Premium</Badge>
                </div>
                <p className="text-2xl text-green-900">{(warehouseData.gradeAStock || 0).toLocaleString()} kg</p>
                <p className="text-sm text-green-700 mt-1">
                  {(warehouseData.currentStock || 0) > 0 
                    ? Math.round(((warehouseData.gradeAStock || 0) / (warehouseData.currentStock || 1)) * 100)
                    : 0}% of total
                </p>
              </div>

              <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-yellow-900">Grade B</span>
                  <Badge className="bg-yellow-600">Standard</Badge>
                </div>
                <p className="text-2xl text-yellow-900">{(warehouseData.gradeBStock || 0).toLocaleString()} kg</p>
                <p className="text-sm text-yellow-700 mt-1">
                  {(warehouseData.currentStock || 0) > 0 
                    ? Math.round(((warehouseData.gradeBStock || 0) / (warehouseData.currentStock || 1)) * 100)
                    : 0}% of total
                </p>
              </div>

              <div className="p-4 border border-orange-200 rounded-lg bg-orange-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-orange-900">Grade C</span>
                  <Badge className="bg-orange-600">Basic</Badge>
                </div>
                <p className="text-2xl text-orange-900">{(warehouseData.gradeCStock || 0).toLocaleString()} kg</p>
                <p className="text-sm text-orange-700 mt-1">
                  {(warehouseData.currentStock || 0) > 0 
                    ? Math.round(((warehouseData.gradeCStock || 0) / (warehouseData.currentStock || 1)) * 100)
                    : 0}% of total
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Stock Movements */}
        {recentMovements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Stock Movements</CardTitle>
              <CardDescription>Last 5 stock changes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentMovements.map((movement) => {
                  if (!movement) return null;
                  return (
                    <div key={movement.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {movement.type === 'in' ? (
                          <div className="p-2 bg-green-100 rounded-lg">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                          </div>
                        ) : (
                          <div className="p-2 bg-red-100 rounded-lg">
                            <TrendingDown className="w-4 h-4 text-red-600" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">
                            {movement.type === 'in' ? 'Received' : 'Dispatched'} {(movement.weightKg || 0).toLocaleString()} kg
                          </p>
                          <p className="text-sm text-gray-600">
                            {movement.qualityGrade && `Grade ${movement.qualityGrade} • `}
                            {formatDate(movement.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Balance</p>
                        <p className="font-medium">{(movement.balanceAfter || 0).toLocaleString()} kg</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderDeliveries = () => {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Incoming Deliveries</CardTitle>
          <CardDescription>All deliveries to this warehouse</CardDescription>
        </CardHeader>
        <CardContent>
          {deliveries.length === 0 ? (
            <div className="text-center py-12">
              <Truck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No deliveries found</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch ID</TableHead>
                    <TableHead>Farmer</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Pickup Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created / Delivered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveries.map((delivery) => {
                    if (!delivery) return null;
                    return (
                      <TableRow key={delivery.id}>
                        <TableCell className="font-mono text-sm">{delivery.batchId}</TableCell>
                        <TableCell>{delivery.farmerName}</TableCell>
                        <TableCell>{(delivery.weight || 0).toLocaleString()} kg</TableCell>
                        <TableCell>
                          {delivery.qualityGrade ? getGradeBadge(delivery.qualityGrade) : '-'}
                        </TableCell>
                        <TableCell>{delivery.driverName || 'Not assigned'}</TableCell>
                        <TableCell className="text-sm">{delivery.pickupLocation || '-'}</TableCell>
                        <TableCell>{getStatusBadge(delivery.status)}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          <div>Created: {formatDate(delivery.createdAt)}</div>
                          {delivery.deliveredAt && (
                            <div className="text-green-600">Delivered: {formatDate(delivery.deliveredAt)}</div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderStockMovements = () => {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stock Movement History</CardTitle>
          <CardDescription>All stock in/out transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {stockMovements.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No stock movements found</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Batch ID</TableHead>
                    <TableHead>Farmer</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Balance After</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockMovements.map((movement) => {
                    if (!movement) return null;
                    return (
                      <TableRow key={movement.id}>
                        <TableCell>
                          <Badge className={movement.type === 'in' ? 'bg-green-500' : 'bg-red-500'}>
                            {movement.type === 'in' ? 'IN' : 'OUT'}
                          </Badge>
                        </TableCell>
                        <TableCell>{(movement.weightKg || 0).toLocaleString()} kg</TableCell>
                        <TableCell>
                          {movement.qualityGrade ? getGradeBadge(movement.qualityGrade) : '-'}
                        </TableCell>
                        <TableCell className="font-mono text-sm">{movement.batchId || '-'}</TableCell>
                        <TableCell className="text-sm">
                          {movement.farmerName || movement.batchDetails?.farmerName || '-'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {movement.driverName || movement.batchDetails?.driverName || '-'}
                        </TableCell>
                        <TableCell className="font-medium">{(movement.balanceAfter || 0).toLocaleString()} kg</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {formatDate(movement.timestamp)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderDetailedTracking = () => {
    // Combine deliveries and stock movements for comprehensive tracking
    const trackingData = stockMovements.filter(m => m.type === 'in').map(movement => ({
      type: 'stock_movement' as const,
      id: movement.id,
      batchId: movement.batchId || 'N/A',
      timestamp: movement.timestamp,
      weight: movement.weightKg,
      qualityGrade: movement.qualityGrade || 'Not specified',
      farmerName: movement.farmerName || movement.batchDetails?.farmerName || 'Unknown',
      driverName: movement.driverName || movement.batchDetails?.driverName || 'Not assigned',
      pickupLocation: movement.batchDetails?.pickupLocation || 'N/A',
      recordedBy: movement.recordedByName || 'Unknown',
      balanceAfter: movement.balanceAfter,
      notes: movement.notes
    }));

    // Sort by timestamp (newest first)
    trackingData.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Boxes className="w-6 h-6 text-cyan-600" />
              Comprehensive Stock Tracking
            </CardTitle>
            <CardDescription>
              Complete details of all stock received including farmer, driver, and batch information
            </CardDescription>
          </CardHeader>
          <CardContent>
            {trackingData.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No stock received yet</p>
              </div>
            ) : (
              <ScrollArea className="h-[700px]">
                <div className="space-y-4">
                  {trackingData.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Batch & Timestamp Info */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-cyan-600">STOCK IN</Badge>
                            {item.qualityGrade && item.qualityGrade !== 'Not specified' && (
                              getGradeBadge(item.qualityGrade)
                            )}
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Batch ID</p>
                            <p className="font-mono">{item.batchId}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Received At</p>
                            <p className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-gray-400" />
                              {formatDate(item.timestamp)}
                            </p>
                          </div>
                        </div>

                        {/* Weight & Location Info */}
                        <div className="space-y-2">
                          <div>
                            <p className="text-sm text-gray-600">Weight Received</p>
                            <p className="text-2xl text-green-600 flex items-center gap-2">
                              <Scale className="w-5 h-5" />
                              {item.weight.toLocaleString()} kg
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Pickup Location</p>
                            <p className="flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              {item.pickupLocation}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Balance After</p>
                            <p className="font-medium">{item.balanceAfter.toLocaleString()} kg</p>
                          </div>
                        </div>

                        {/* People Info */}
                        <div className="space-y-2">
                          <div>
                            <p className="text-sm text-gray-600">Farmer</p>
                            <p className="flex items-center gap-1 font-medium">
                              <User className="w-4 h-4 text-green-600" />
                              {item.farmerName}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Driver</p>
                            <p className="flex items-center gap-1 font-medium">
                              <Truck className="w-4 h-4 text-blue-600" />
                              {item.driverName}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Recorded By</p>
                            <p className="flex items-center gap-1">
                              <User className="w-4 h-4 text-gray-400" />
                              {item.recordedBy}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Notes section */}
                      {item.notes && item.notes.trim() !== '' && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-sm text-gray-600">Notes</p>
                          <p className="text-sm mt-1">{item.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Total Receipts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl">{trackingData.length}</p>
              <p className="text-sm text-gray-600 mt-1">Stock receipt transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Total Weight Received</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl">{trackingData.reduce((sum, item) => sum + item.weight, 0).toLocaleString()} kg</p>
              <p className="text-sm text-gray-600 mt-1">Across all deliveries</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Unique Farmers</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl">
                {new Set(trackingData.map(item => item.farmerName).filter(name => name !== 'Unknown')).size}
              </p>
              <p className="text-sm text-gray-600 mt-1">Supplying to this warehouse</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    if (!warehouseData) return null;

    const inflowMovements = stockMovements.filter(m => m.type === 'in');
    const outflowMovements = stockMovements.filter(m => m.type === 'out');
    
    const totalIn = inflowMovements.reduce((sum, m) => sum + m.weightKg, 0);
    const totalOut = outflowMovements.reduce((sum, m) => sum + m.weightKg, 0);
    
    const netFlow = totalIn - totalOut;
    const inflowCount = inflowMovements.length;
    const outflowCount = outflowMovements.length;

    return (
      <div className="space-y-6">
        {/* Summary Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-900">Stock Inflow</CardTitle>
              <CardDescription className="text-green-700">Total stock received</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <TrendingUp className="w-8 h-8 text-green-600" />
                <span className="text-4xl text-green-900">{(totalIn || 0).toLocaleString()}</span>
                <span className="text-green-700">kg</span>
              </div>
              <div className="mt-3 pt-3 border-t border-green-200">
                <p className="text-sm text-green-700">{inflowCount} receipt{inflowCount !== 1 ? 's' : ''}</p>
                {inflowCount > 0 && (
                  <p className="text-xs text-green-600 mt-1">
                    Avg: {Math.round(totalIn / inflowCount).toLocaleString()} kg per receipt
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-900">Stock Outflow</CardTitle>
              <CardDescription className="text-red-700">Total stock dispatched</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <TrendingDown className="w-8 h-8 text-red-600" />
                <span className="text-4xl text-red-900">{(totalOut || 0).toLocaleString()}</span>
                <span className="text-red-700">kg</span>
              </div>
              <div className="mt-3 pt-3 border-t border-red-200">
                <p className="text-sm text-red-700">{outflowCount} dispatch{outflowCount !== 1 ? 'es' : ''}</p>
                {outflowCount > 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    Avg: {Math.round(totalOut / outflowCount).toLocaleString()} kg per dispatch
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">Net Flow</CardTitle>
              <CardDescription className="text-blue-700">Inflow - Outflow</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <Activity className="w-8 h-8 text-blue-600" />
                <span className="text-4xl text-blue-900">{netFlow >= 0 ? '+' : ''}{netFlow.toLocaleString()}</span>
                <span className="text-blue-700">kg</span>
              </div>
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-sm text-blue-700">Current stock: {(warehouseData.currentStock || 0).toLocaleString()} kg</p>
                <p className="text-xs text-blue-600 mt-1">
                  {netFlow > 0 ? 'Net accumulation' : netFlow < 0 ? 'Net reduction' : 'Balanced flow'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <Card>
          <CardHeader>
            <CardTitle>Capacity Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Current Usage</span>
                  <span className="font-medium">{calculateCapacityPercentage()}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className={cn(
                      "h-4 rounded-full transition-all",
                      calculateCapacityPercentage() > 90 ? 'bg-red-500' :
                      calculateCapacityPercentage() > 70 ? 'bg-yellow-500' : 'bg-green-500'
                    )}
                    style={{ width: `${Math.min(calculateCapacityPercentage(), 100)}%` }}
                  />
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600">
                  {calculateCapacityPercentage() > 90 && (
                    <span className="flex items-center gap-2 text-red-600">
                      <AlertTriangle className="w-4 h-4" />
                      Warning: Near capacity limit
                    </span>
                  )}
                  {calculateCapacityPercentage() <= 90 && calculateCapacityPercentage() > 70 && (
                    <span className="flex items-center gap-2 text-yellow-600">
                      <AlertTriangle className="w-4 h-4" />
                      Capacity above 70%
                    </span>
                  )}
                  {calculateCapacityPercentage() <= 70 && (
                    <span className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      Sufficient capacity available
                    </span>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">Grade A</span>
                    <span className="text-sm font-medium">{(warehouseData.gradeAStock || 0).toLocaleString()} kg</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full"
                      style={{ 
                        width: `${(warehouseData.currentStock || 0) > 0 ? ((warehouseData.gradeAStock || 0) / (warehouseData.currentStock || 1)) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">Grade B</span>
                    <span className="text-sm font-medium">{(warehouseData.gradeBStock || 0).toLocaleString()} kg</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full"
                      style={{ 
                        width: `${(warehouseData.currentStock || 0) > 0 ? ((warehouseData.gradeBStock || 0) / (warehouseData.currentStock || 1)) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">Grade C</span>
                    <span className="text-sm font-medium">{(warehouseData.gradeCStock || 0).toLocaleString()} kg</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full"
                      style={{ 
                        width: `${(warehouseData.currentStock || 0) > 0 ? ((warehouseData.gradeCStock || 0) / (warehouseData.currentStock || 1)) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stock Movement Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Movement Summary</CardTitle>
            <CardDescription>Overview of all stock transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg bg-green-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-green-700">Inflow Transactions</span>
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-2xl text-green-900">{inflowCount}</p>
                  <p className="text-xs text-green-600 mt-1">Total receipts processed</p>
                </div>
                <div className="p-4 border rounded-lg bg-red-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-red-700">Outflow Transactions</span>
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  </div>
                  <p className="text-2xl text-red-900">{outflowCount}</p>
                  <p className="text-xs text-red-600 mt-1">Total dispatches processed</p>
                </div>
              </div>
              
              {(inflowCount > 0 || outflowCount > 0) && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Transaction History</p>
                  <div className="space-y-2">
                    {inflowCount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">Latest inflow:</span>
                        <span className="font-medium">{formatDate(inflowMovements[0]?.timestamp)}</span>
                      </div>
                    )}
                    {outflowCount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">Latest outflow:</span>
                        <span className="font-medium">{formatDate(outflowMovements[0]?.timestamp)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm pt-2 border-t">
                      <span className="text-gray-700">Total transactions:</span>
                      <span className="font-medium">{inflowCount + outflowCount}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <Warehouse className="w-6 h-6 text-cyan-600" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900">Warehouse</h1>
                <p className="text-xs text-gray-600">Dashboard</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                  activeTab === item.id
                    ? 'bg-cyan-50 text-cyan-700'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-gray-200">
            <div className="mb-3 px-4">
              <p className="text-sm text-gray-600">Logged in as</p>
              <p className="font-medium text-gray-900 truncate">{user?.fullName || 'Warehouse User'}</p>
              <p className="text-xs text-gray-600 truncate">{user?.email}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h2 className="text-gray-900">
                  {navItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
                </h2>
                <p className="text-sm text-gray-600">
                  {warehouseData?.warehouseName || 'Loading...'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => loadWarehouseData(true)}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
              </Button>
              <NotificationCenter />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}