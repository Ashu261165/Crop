import { useState, useEffect } from 'react';
import { apiRequest, getCurrentUser } from '../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { 
  Warehouse, 
  Package, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Plus, 
  ArrowUpCircle, 
  ArrowDownCircle,
  BarChart3,
  Loader2,
  FileText,
  Truck,
  MapPin,
  LogOut,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Menu,
  User,
  Settings,
  Boxes,
  Calendar,
  Clock,
  Scale,
  MessageCircle,
  Mail,
  Send,
  RefreshCw,
  PenSquare,
  Bell,
  Inbox
} from 'lucide-react';
import { WarehouseManagerProfile } from './WarehouseManagerProfile';
import Messaging from './Messaging';
import { NotificationCenter } from './NotificationCenter';
import { WarehouseManagerStockRequests } from './WarehouseManagerStockRequests';
import { cn } from './ui/utils';

interface WarehouseDetails {
  id: string;
  warehouseName: string;
  managerName: string;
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
  createdAt: string;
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
}

interface Delivery {
  id: string;
  batchId: string;
  farmerId: string;
  farmerName: string;
  technicianId: string;
  technicianName: string;
  weight: number;
  status: string;
  pickupLocation: string;
  destination: string;
  procurementRequestId: string;
  expectedArrival?: string;
  createdAt: string;
}

interface WarehouseStats {
  totalDeliveriesReceived: number;
  totalStockIn: number;
  totalStockOut: number;
  currentUtilization: number;
  movementsToday: number;
  pendingDeliveries: number;
  averageDailyMovement: number;
}

interface WarehouseManagerDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface ManagedWarehouse {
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
  warehouseType: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export function WarehouseManagerDashboard({ onLogout }: WarehouseManagerDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [warehouseDetails, setWarehouseDetails] = useState<WarehouseDetails | null>(null);
  const [warehouseStats, setWarehouseStats] = useState<WarehouseStats | null>(null);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showStockIn, setShowStockIn] = useState(false);
  const [showStockOut, setShowStockOut] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [previousStockLevel, setPreviousStockLevel] = useState<number>(0);
  
  // Messages state
  const [messageTab, setMessageTab] = useState<'inbox' | 'sent'>('inbox');
  
  // Managed Warehouses state
  const [managedWarehouses, setManagedWarehouses] = useState<ManagedWarehouse[]>([]);
  const [showCreateWarehouse, setShowCreateWarehouse] = useState(false);
  const [warehouseForm, setWarehouseForm] = useState({
    warehouseName: '',
    email: '',
    phoneNumber: '',
    password: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    capacity: '',
    warehouseType: 'storage',
    facilities: '',
    certifications: ''
  });

  const currentUser = getCurrentUser();

  // Stock In form state
  const [stockInForm, setStockInForm] = useState({
    batchId: '',
    weightKg: '',
    qualityGrade: 'A',
    notes: ''
  });

  // Stock Out form state
  const [stockOutForm, setStockOutForm] = useState({
    weightKg: '',
    qualityGrade: 'A',
    destination: '',
    notes: ''
  });

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Dashboard', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'warehouses', label: 'My Warehouses', icon: <Building2 className="w-5 h-5" /> },
    { id: 'stockrequests', label: 'Stock Requests', icon: <Package className="w-5 h-5" /> },
    { id: 'deliveries', label: 'Incoming Deliveries', icon: <Truck className="w-5 h-5" /> },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-5 h-5" /> },
    { id: 'quality', label: 'Quality Control', icon: <Scale className="w-5 h-5" /> },
    { id: 'movements', label: 'Stock Movements', icon: <Activity className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageCircle className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  useEffect(() => {
    fetchWarehouseData();
    
    // Auto-refresh every 30 seconds to pick up new deliveries and stock updates
    const refreshInterval = setInterval(() => {
      console.log('[WarehouseManager] Auto-refreshing dashboard data...');
      fetchWarehouseData();
    }, 30000); // 30 seconds
    
    return () => clearInterval(refreshInterval);
  }, []);

  useEffect(() => {
    if (activeTab === 'warehouses' || activeTab === 'inventory') {
      fetchManagedWarehouses();
    }
  }, [activeTab]);

  const fetchWarehouseData = async () => {
    try {
      setLoading(true);
      
      // Fetch aggregated data from all managed warehouses
      const aggregatedResponse = await apiRequest('/warehouse-manager/aggregated-data');
      
      // Check if stock has increased (new delivery received)
      if (warehouseDetails && aggregatedResponse.totalStock > warehouseDetails.currentStock) {
        const stockIncrease = aggregatedResponse.totalStock - warehouseDetails.currentStock;
        toast.success(
          `📦 New Stock Received! +${stockIncrease}kg delivered to your warehouses`,
          { duration: 5000 }
        );
      }
      
      // Transform aggregated data to match warehouseDetails structure
      const aggregatedWarehouse = {
        id: currentUser?.id || '',
        warehouseName: 'All Managed Warehouses',
        managerName: currentUser?.fullName || '',
        email: currentUser?.email || '',
        phoneNumber: currentUser?.phoneNumber || '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        capacity: aggregatedResponse.totalCapacity,
        currentStock: aggregatedResponse.totalStock,
        gradeAStock: aggregatedResponse.gradeAStock,
        gradeBStock: aggregatedResponse.gradeBStock,
        gradeCStock: aggregatedResponse.gradeCStock,
        warehouseType: 'multiple',
        facilities: '',
        certifications: '',
        status: 'active' as const,
        createdAt: new Date().toISOString()
      };
      
      setWarehouseDetails(aggregatedWarehouse);
      setWarehouseStats(aggregatedResponse.stats);
      setStockMovements(aggregatedResponse.movements);
      setDeliveries(aggregatedResponse.deliveries);
      
      // Update last refresh time
      setLastRefreshTime(new Date());

      console.log(`[WarehouseManager] Aggregated data loaded: ${aggregatedResponse.totalStock}kg across ${aggregatedResponse.stats.warehouseCount} warehouses`);

    } catch (error: any) {
      console.error('Error fetching warehouse data:', error);
      toast.error(error.message || 'Failed to fetch warehouse data');
    } finally {
      setLoading(false);
    }
  };

  const fetchManagedWarehouses = async () => {
    try {
      const response = await apiRequest('/warehouse-manager/warehouses');
      setManagedWarehouses(response.warehouses || []);
    } catch (error: any) {
      console.error('Error fetching managed warehouses:', error);
      toast.error(error.message || 'Failed to fetch managed warehouses');
    }
  };

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submitting) return;

    try {
      setSubmitting(true);
      
      // Check if email already exists in managed warehouses
      const emailExists = managedWarehouses.some(
        wh => wh.email.toLowerCase() === warehouseForm.email.toLowerCase().trim()
      );
      
      if (emailExists) {
        toast.error('This email is already used by one of your warehouses. Please use a different email address.', {
          duration: 5000,
        });
        setSubmitting(false);
        return;
      }
      
      await apiRequest('/warehouse-manager/create-warehouse', {
        method: 'POST',
        body: JSON.stringify(warehouseForm)
      });

      toast.success('Warehouse created successfully!', {
        description: `${warehouseForm.warehouseName} has been added to your warehouses`,
      });
      setShowCreateWarehouse(false);
      setWarehouseForm({
        warehouseName: '',
        email: '',
        phoneNumber: '',
        password: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        capacity: '',
        warehouseType: 'storage',
        facilities: '',
        certifications: ''
      });
      fetchManagedWarehouses();
    } catch (error: any) {
      console.error('Error creating warehouse:', error);
      
      // Provide specific error messages based on the error type
      if (error.message?.includes('Email already registered')) {
        toast.error('Email Already In Use', {
          description: 'This email is already registered in the system. Please use a different email address or check if the warehouse already exists.',
          duration: 6000,
        });
      } else if (error.message?.includes('Warehouse name already exists')) {
        toast.error('Duplicate Warehouse Name', {
          description: 'You already have a warehouse with this name. Please use a different name.',
          duration: 5000,
        });
      } else if (error.message?.includes('Invalid email')) {
        toast.error('Invalid Email Format', {
          description: 'Please provide a valid email address.',
          duration: 4000,
        });
      } else if (error.message?.includes('Password')) {
        toast.error('Invalid Password', {
          description: 'Password must be at least 8 characters long.',
          duration: 4000,
        });
      } else {
        toast.error('Failed to Create Warehouse', {
          description: error.message || 'An unexpected error occurred. Please try again.',
          duration: 5000,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submitting) return;

    try {
      setSubmitting(true);
      
      await apiRequest('/warehouse/stock-in', {
        method: 'POST',
        body: JSON.stringify(stockInForm)
      });

      toast.success('Stock received successfully!');
      setShowStockIn(false);
      setStockInForm({
        batchId: '',
        weightKg: '',
        qualityGrade: 'A',
        notes: ''
      });
      fetchWarehouseData();
    } catch (error: any) {
      console.error('Error recording stock in:', error);
      toast.error(error.message || 'Failed to record stock receipt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockOut = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submitting) return;

    try {
      setSubmitting(true);
      
      await apiRequest('/warehouse/stock-out', {
        method: 'POST',
        body: JSON.stringify(stockOutForm)
      });

      toast.success('Stock dispatch recorded successfully!');
      setShowStockOut(false);
      setStockOutForm({
        weightKg: '',
        qualityGrade: 'A',
        destination: '',
        notes: ''
      });
      fetchWarehouseData();
    } catch (error: any) {
      console.error('Error recording stock out:', error);
      toast.error(error.message || 'Failed to record stock dispatch');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      toast.success('Logged out successfully');
      onLogout();
    } catch (error: any) {
      console.log('[Logout] Completing logout despite error:', error?.message || error);
      toast.success('Logged out successfully');
      onLogout();
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: { [key: string]: string } = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      ready_for_shipment: 'bg-blue-100 text-blue-800',
      in_transit: 'bg-purple-100 text-purple-800',
      picked_up: 'bg-orange-100 text-orange-800',
      delivered: 'bg-green-100 text-green-800',
      delivered_to_warehouse: 'bg-teal-100 text-teal-800'
    };

    return (
      <Badge className={colors[status] || 'bg-gray-100 text-gray-800'}>
        {status.replace(/_/g, ' ')}
      </Badge>
    );
  };

  const getUtilizationColor = (percent: number) => {
    if (percent >= 90) return 'text-red-600';
    if (percent >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getUtilizationBgColor = (percent: number) => {
    if (percent >= 90) return 'bg-red-600';
    if (percent >= 70) return 'bg-yellow-600';
    return 'bg-green-600';
  };

  const getGradeBadgeColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-green-600';
      case 'B':
        return 'bg-blue-600';
      case 'C':
        return 'bg-orange-600';
      default:
        return 'bg-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading warehouse dashboard...</p>
        </div>
      </div>
    );
  }

  if (!warehouseDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Warehouse Found</CardTitle>
            <CardDescription>Unable to load warehouse details</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              There was an issue loading your warehouse information. Please contact support.
            </p>
            <Button onClick={handleLogout} variant="outline" className="w-full">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const utilizationPercent = (warehouseDetails.currentStock / warehouseDetails.capacity) * 100;

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Auto-Refresh Indicator */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        🔄 Auto-Refresh Enabled
                      </p>
                      <p className="text-xs text-gray-600">
                        Dashboard updates every 30 seconds • Last updated: {lastRefreshTime.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      fetchWarehouseData();
                      toast.success('Dashboard refreshed successfully');
                    }}
                    variant="outline"
                    size="sm"
                    className="bg-white"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Warehouse Info Header */}
            <Card className="bg-gradient-to-r from-purple-600 to-purple-700 text-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Building2 className="w-8 h-8" />
                      <div>
                        <h2 className="text-white">Warehouse Management Dashboard</h2>
                        <p className="text-purple-100 text-sm">
                          Managing {warehouseStats?.warehouseCount || 0} warehouse(s) • Aggregated Data View
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-purple-100 text-sm">
                      <User className="w-4 h-4" />
                      Manager: {warehouseDetails.managerName}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-white text-purple-700">
                      {warehouseStats?.warehouseCount || 0} Warehouses
                    </Badge>
                    <p className="text-purple-100 text-sm mt-2">
                      Total Capacity: {warehouseDetails.capacity.toLocaleString()} kg
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Current Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-900">{warehouseDetails.currentStock.toLocaleString()} kg</p>
                      <p className="text-sm text-gray-600">
                        of {warehouseDetails.capacity.toLocaleString()} kg capacity
                      </p>
                    </div>
                    <Badge className="bg-purple-500">
                      <Package className="w-4 h-4" />
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Capacity Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-gray-900 ${getUtilizationColor(utilizationPercent)}`}>
                        {utilizationPercent.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-600">
                        {(warehouseDetails.capacity - warehouseDetails.currentStock).toLocaleString()} kg available
                      </p>
                    </div>
                    <Badge className="bg-blue-500">
                      <BarChart3 className="w-4 h-4" />
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Deliveries</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-900">{warehouseStats?.pendingDeliveries || 0}</p>
                      <p className="text-sm text-gray-600">
                        {warehouseStats?.movementsToday || 0} movements today
                      </p>
                    </div>
                    <Badge className="bg-orange-500">
                      <Truck className="w-4 h-4" />
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Total Received</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-900">{warehouseStats?.totalDeliveriesReceived || 0}</p>
                      <p className="text-sm text-gray-600">deliveries received</p>
                    </div>
                    <Badge className="bg-green-500">
                      <CheckCircle2 className="w-4 h-4" />
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Capacity Utilization */}
            <Card>
              <CardHeader>
                <CardTitle>Storage Capacity</CardTitle>
                <CardDescription>Current warehouse capacity usage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Overall Utilization</span>
                      <span className={`font-medium ${getUtilizationColor(utilizationPercent)}`}>
                        {utilizationPercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all ${getUtilizationBgColor(utilizationPercent)}`}
                        style={{ width: `${utilizationPercent}%` }}
                      />
                    </div>
                    {utilizationPercent >= 90 && (
                      <div className="flex items-center gap-2 mt-3 text-sm text-red-600">
                        <AlertTriangle className="w-4 h-4" />
                        Warning: Approaching maximum capacity
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-2xl text-gray-900">
                        {warehouseDetails.capacity.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">Total Capacity (kg)</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-purple-600">
                        {warehouseDetails.currentStock.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">Current Stock (kg)</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-green-600">
                        {(warehouseDetails.capacity - warehouseDetails.currentStock).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">Available Space (kg)</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Grade Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory by Quality Grade</CardTitle>
                <CardDescription>Stock segregation by tobacco quality</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-green-700">Grade A</span>
                      <Badge className="bg-green-600">Premium</Badge>
                    </div>
                    <p className="text-3xl font-semibold text-green-900">
                      {(warehouseDetails.gradeAStock || 0).toLocaleString()} kg
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      {warehouseDetails.currentStock > 0 
                        ? ((warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100).toFixed(1)
                        : 0}% of total stock
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-700">Grade B</span>
                      <Badge className="bg-blue-600">Standard</Badge>
                    </div>
                    <p className="text-3xl font-semibold text-blue-900">
                      {(warehouseDetails.gradeBStock || 0).toLocaleString()} kg
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      {warehouseDetails.currentStock > 0 
                        ? ((warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100).toFixed(1)
                        : 0}% of total stock
                    </p>
                  </div>

                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-orange-700">Grade C</span>
                      <Badge className="bg-orange-600">Economy</Badge>
                    </div>
                    <p className="text-3xl font-semibold text-orange-900">
                      {(warehouseDetails.gradeCStock || 0).toLocaleString()} kg
                    </p>
                    <p className="text-xs text-orange-600 mt-1">
                      {warehouseDetails.currentStock > 0 
                        ? ((warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100).toFixed(1)
                        : 0}% of total stock
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common warehouse operations</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button
                  onClick={() => setShowStockIn(true)}
                  className="w-full justify-start bg-green-600 hover:bg-green-700"
                >
                  <ArrowUpCircle className="w-4 h-4 mr-2" />
                  Receive Stock
                </Button>
                <Button
                  onClick={() => setShowStockOut(true)}
                  className="w-full justify-start bg-red-600 hover:bg-red-700"
                  disabled={warehouseDetails.currentStock === 0}
                >
                  <ArrowDownCircle className="w-4 h-4 mr-2" />
                  Dispatch Stock
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case 'warehouses':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-900">My Warehouses</h2>
                <p className="text-sm text-gray-600">Manage warehouses under your supervision</p>
              </div>
              <Button
                onClick={() => {
                  setShowCreateWarehouse(true);
                }}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Warehouse
              </Button>
            </div>

            {/* Warehouses Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Managed Warehouses</CardTitle>
                    <CardDescription>
                      Warehouses registered under your management
                    </CardDescription>
                  </div>
                  <Button
                    onClick={fetchManagedWarehouses}
                    variant="outline"
                    size="sm"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {managedWarehouses.length === 0 ? (
                  <div className="text-center py-12">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">No warehouses created yet</p>
                    <p className="text-sm text-gray-500 mb-4">
                      Create your first warehouse to start managing facilities
                    </p>
                    <Button
                      onClick={() => setShowCreateWarehouse(true)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Warehouse
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Warehouse Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Current Stock</TableHead>
                        <TableHead>Utilization</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {managedWarehouses.map((warehouse) => {
                        const utilization = (warehouse.currentStock / warehouse.capacity) * 100;
                        return (
                          <TableRow key={warehouse.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-purple-600" />
                                <span className="font-medium">{warehouse.warehouseName}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {warehouse.email}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {warehouse.city}, {warehouse.state}
                            </TableCell>
                            <TableCell className="text-sm">
                              {warehouse.capacity.toLocaleString()} kg
                            </TableCell>
                            <TableCell className="text-sm">
                              {warehouse.currentStock.toLocaleString()} kg
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${getUtilizationBgColor(utilization)}`}
                                    style={{ width: `${Math.min(utilization, 100)}%` }}
                                  />
                                </div>
                                <span className={`text-sm ${getUtilizationColor(utilization)}`}>
                                  {utilization.toFixed(0)}%
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(warehouse.status)}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {new Date(warehouse.createdAt).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Create Warehouse Dialog */}
            <Dialog open={showCreateWarehouse} onOpenChange={setShowCreateWarehouse}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Warehouse</DialogTitle>
                  <DialogDescription>
                    Register a new warehouse facility under your management
                  </DialogDescription>
                </DialogHeader>
                
                {managedWarehouses.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-1">Important Information</p>
                        <p className="text-xs">
                          You currently have {managedWarehouses.length} warehouse{managedWarehouses.length !== 1 ? 's' : ''}. 
                          Each warehouse must have a <strong>unique email address</strong>. Using a duplicate email will result in an error.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <form onSubmit={handleCreateWarehouse} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="warehouseName">Warehouse Name *</Label>
                      <Input
                        id="warehouseName"
                        value={warehouseForm.warehouseName}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, warehouseName: e.target.value })
                        }
                        required
                        placeholder="Central Distribution Center"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={warehouseForm.email}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, email: e.target.value })
                        }
                        required
                        placeholder="warehouse@example.com"
                        className={
                          warehouseForm.email && 
                          managedWarehouses.some(wh => 
                            wh.email.toLowerCase() === warehouseForm.email.toLowerCase().trim()
                          ) 
                          ? 'border-red-500 focus-visible:ring-red-500' 
                          : ''
                        }
                      />
                      {warehouseForm.email && 
                       managedWarehouses.some(wh => 
                         wh.email.toLowerCase() === warehouseForm.email.toLowerCase().trim()
                       ) && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          This email is already used by one of your warehouses
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phoneNumber">Phone Number *</Label>
                      <Input
                        id="phoneNumber"
                        value={warehouseForm.phoneNumber}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, phoneNumber: e.target.value })
                        }
                        required
                        placeholder="+1234567890"
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        value={warehouseForm.password}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, password: e.target.value })
                        }
                        required
                        placeholder="Minimum 8 characters"
                        minLength={8}
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="address">Street Address *</Label>
                      <Input
                        id="address"
                        value={warehouseForm.address}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, address: e.target.value })
                        }
                        required
                        placeholder="123 Main Street"
                      />
                    </div>

                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={warehouseForm.city}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, city: e.target.value })
                        }
                        required
                        placeholder="New York"
                      />
                    </div>

                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        value={warehouseForm.state}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, state: e.target.value })
                        }
                        required
                        placeholder="NY"
                      />
                    </div>

                    <div>
                      <Label htmlFor="zipCode">ZIP Code *</Label>
                      <Input
                        id="zipCode"
                        value={warehouseForm.zipCode}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, zipCode: e.target.value })
                        }
                        required
                        placeholder="10001"
                      />
                    </div>

                    <div>
                      <Label htmlFor="capacity">Storage Capacity (kg) *</Label>
                      <Input
                        id="capacity"
                        type="number"
                        value={warehouseForm.capacity}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, capacity: e.target.value })
                        }
                        required
                        placeholder="50000"
                        min="1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="warehouseType">Warehouse Type</Label>
                      <Select
                        value={warehouseForm.warehouseType}
                        onValueChange={(value) =>
                          setWarehouseForm({ ...warehouseForm, warehouseType: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="storage">Storage Facility</SelectItem>
                          <SelectItem value="distribution">Distribution Center</SelectItem>
                          <SelectItem value="processing">Processing Plant</SelectItem>
                          <SelectItem value="cold_storage">Cold Storage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="facilities">Facilities</Label>
                      <Textarea
                        id="facilities"
                        value={warehouseForm.facilities}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, facilities: e.target.value })
                        }
                        placeholder="Loading docks, Climate control, Security systems..."
                        rows={2}
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="certifications">Certifications</Label>
                      <Textarea
                        id="certifications"
                        value={warehouseForm.certifications}
                        onChange={(e) =>
                          setWarehouseForm({ ...warehouseForm, certifications: e.target.value })
                        }
                        placeholder="ISO 9001, HACCP, GMP..."
                        rows={2}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateWarehouse(false)}
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-purple-600 hover:bg-purple-700"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Create Warehouse
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        );

      case 'deliveries':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-900">Incoming Deliveries</h2>
                <p className="text-sm text-gray-600">Track shipments arriving at your warehouse</p>
              </div>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-600">
                  {deliveries.filter(d => d.status !== 'delivered_to_warehouse').length} pending
                </span>
              </div>
            </div>

            {/* Pending Deliveries with enhanced UI */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Pending Deliveries</CardTitle>
                    <CardDescription>Shipments en route to warehouse</CardDescription>
                  </div>
                  <Button onClick={fetchWarehouseData} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {deliveries.filter(d => d.status !== 'delivered_to_warehouse').length > 0 ? (
                  <div className="space-y-3">
                    {deliveries
                      .filter(d => d.status !== 'delivered_to_warehouse')
                      .map((delivery) => (
                        <div 
                          key={delivery.id} 
                          className="border border-purple-200 rounded-lg p-4 hover:bg-purple-50 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                                <Truck className="w-6 h-6 text-purple-600" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">Batch {delivery.batchId}</p>
                                <p className="text-sm text-gray-600">{delivery.farmerName}</p>
                              </div>
                            </div>
                            {getStatusBadge(delivery.status)}
                          </div>
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">Destination</p>
                              <p className="font-medium text-gray-900 flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {delivery.destination || delivery.warehouseName || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Weight</p>
                              <p className="font-medium text-gray-900">{delivery.weight} kg</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Technician</p>
                              <p className="font-medium text-gray-900">{delivery.technicianName}</p>
                            </div>
                            <div>
                              <p className="text-gray-600">Created</p>
                              <p className="font-medium text-gray-900">
                                {new Date(delivery.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No pending deliveries</p>
                    <p className="text-sm text-gray-500 mt-2">All shipments have been received</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Delivered Stock */}
            <Card>
              <CardHeader>
                <CardTitle>Delivered Stock</CardTitle>
                <CardDescription>Recently received shipments</CardDescription>
              </CardHeader>
              <CardContent>
                {deliveries.filter(d => d.status === 'delivered_to_warehouse').length > 0 ? (
                  <div className="space-y-3">
                    {deliveries
                      .filter(d => d.status === 'delivered_to_warehouse')
                      .map((delivery) => (
                        <div 
                          key={delivery.id} 
                          className="border border-green-200 rounded-lg p-4 bg-green-50"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <div>
                                <p className="font-medium text-gray-900">Batch {delivery.batchId}</p>
                                <p className="text-sm text-gray-600">
                                  {delivery.farmerName} • {delivery.weight} kg • 
                                  <Building2 className="w-3 h-3 inline ml-1 mr-1" />
                                  {delivery.destination || delivery.warehouseName || 'N/A'}
                                </p>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(delivery.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CheckCircle2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No delivered stock yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'inventory':
        return (
          <div className="space-y-6">
            {/* Real-Time Stock Monitor */}
            <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Activity className="w-6 h-6 text-green-600 animate-pulse" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        Real-Time Stock Monitoring Active
                      </p>
                      <p className="text-sm text-gray-600">
                        Stock levels update automatically every 30 seconds • Last sync: {lastRefreshTime.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={fetchWarehouseData}
                    variant="outline"
                    size="sm"
                    className="bg-white"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-900">Inventory Management</h2>
                <p className="text-sm text-gray-600">Manage warehouse stock and quality grades</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowStockIn(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <ArrowUpCircle className="w-4 h-4 mr-2" />
                  Receive Stock
                </Button>
                <Button
                  onClick={() => setShowStockOut(true)}
                  className="bg-red-600 hover:bg-red-700"
                  disabled={warehouseDetails.currentStock === 0}
                >
                  <ArrowDownCircle className="w-4 h-4 mr-2" />
                  Dispatch Stock
                </Button>
              </div>
            </div>

            {/* Current Stock Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Total Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl text-gray-900">{warehouseDetails.currentStock.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">kilograms</p>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardHeader>
                  <CardTitle className="text-green-700">Grade A Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl text-green-900">{(warehouseDetails.gradeAStock || 0).toLocaleString()}</p>
                  <p className="text-sm text-green-600">kg Premium</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-blue-700">Grade B Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl text-blue-900">{(warehouseDetails.gradeBStock || 0).toLocaleString()}</p>
                  <p className="text-sm text-blue-600">kg Standard</p>
                </CardContent>
              </Card>

              <Card className="bg-orange-50 border-orange-200">
                <CardHeader>
                  <CardTitle className="text-orange-700">Grade C Stock</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl text-orange-900">{(warehouseDetails.gradeCStock || 0).toLocaleString()}</p>
                  <p className="text-sm text-orange-600">kg Economy</p>
                </CardContent>
              </Card>
            </div>

            {/* Stock Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowUpCircle className="w-5 h-5 text-green-600" />
                    Total Stock In
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl text-gray-900">{warehouseStats?.totalStockIn.toLocaleString() || 0} kg</p>
                  <p className="text-sm text-gray-600">Lifetime received</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowDownCircle className="w-5 h-5 text-red-600" />
                    Total Stock Out
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl text-gray-900">{warehouseStats?.totalStockOut.toLocaleString() || 0} kg</p>
                  <p className="text-sm text-gray-600">Lifetime dispatched</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-600" />
                    Average Daily Movement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl text-gray-900">{warehouseStats?.averageDailyMovement.toLocaleString() || 0} kg</p>
                  <p className="text-sm text-gray-600">Per day</p>
                </CardContent>
              </Card>
            </div>

            {/* Warehouse Breakdown */}
            {managedWarehouses && managedWarehouses.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    Stock by Warehouse
                  </CardTitle>
                  <CardDescription>Individual warehouse stock levels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {managedWarehouses.map((warehouse) => {
                      const utilization = warehouse.capacity > 0 
                        ? (warehouse.currentStock / warehouse.capacity) * 100 
                        : 0;
                      
                      return (
                        <div key={warehouse.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="font-medium text-gray-900">{warehouse.warehouseName}</p>
                              <p className="text-sm text-gray-600">{warehouse.email}</p>
                            </div>
                            <Badge className={getStatusBadge(warehouse.status).props.className}>
                              {warehouse.status}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                            <div>
                              <p className="text-xs text-gray-600">Current Stock</p>
                              <p className="font-medium text-gray-900">{warehouse.currentStock.toLocaleString()} kg</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600">Capacity</p>
                              <p className="font-medium text-gray-900">{warehouse.capacity.toLocaleString()} kg</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600">Available</p>
                              <p className="font-medium text-green-600">
                                {(warehouse.capacity - warehouse.currentStock).toLocaleString()} kg
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600">Utilization</p>
                              <p className={`font-medium ${getUtilizationColor(utilization)}`}>
                                {utilization.toFixed(1)}%
                              </p>
                            </div>
                          </div>

                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getUtilizationBgColor(utilization)} transition-all`}
                              style={{ width: `${Math.min(utilization, 100)}%` }}
                            />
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

      case 'quality':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-gray-900">Quality Control</h2>
              <p className="text-sm text-gray-600">Monitor and manage tobacco quality grading</p>
            </div>

            {/* Quality Distribution Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Quality Grade Distribution</CardTitle>
                <CardDescription>Current inventory breakdown by quality</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Grade A */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-600">Grade A</Badge>
                        <span className="text-sm text-gray-600">Premium Quality</span>
                      </div>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeAStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div 
                        className="h-4 rounded-full bg-green-600 transition-all"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Grade B */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-600">Grade B</Badge>
                        <span className="text-sm text-gray-600">Standard Quality</span>
                      </div>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeBStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div 
                        className="h-4 rounded-full bg-blue-600 transition-all"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Grade C */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-orange-600">Grade C</Badge>
                        <span className="text-sm text-gray-600">Economy Quality</span>
                      </div>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeCStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div 
                        className="h-4 rounded-full bg-orange-600 transition-all"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-green-200">
                <CardHeader>
                  <CardTitle className="text-green-700 flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    Grade A - Premium
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Stock Amount</span>
                      <span className="font-medium">{(warehouseDetails.gradeAStock || 0).toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Percentage</span>
                      <span className="font-medium">
                        {warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="pt-3 border-t">
                      <p className="text-xs text-gray-600">
                        Premium quality tobacco with excellent characteristics
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200">
                <CardHeader>
                  <CardTitle className="text-blue-700 flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    Grade B - Standard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Stock Amount</span>
                      <span className="font-medium">{(warehouseDetails.gradeBStock || 0).toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Percentage</span>
                      <span className="font-medium">
                        {warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="pt-3 border-t">
                      <p className="text-xs text-gray-600">
                        Standard quality tobacco suitable for general use
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200">
                <CardHeader>
                  <CardTitle className="text-orange-700 flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    Grade C - Economy
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Stock Amount</span>
                      <span className="font-medium">{(warehouseDetails.gradeCStock || 0).toLocaleString()} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Percentage</span>
                      <span className="font-medium">
                        {warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="pt-3 border-t">
                      <p className="text-xs text-gray-600">
                        Economy grade tobacco for cost-effective applications
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'movements':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-gray-900">Stock Movement History</h2>
              <p className="text-sm text-gray-600">Complete record of all stock transactions</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>All Stock Movements</CardTitle>
                <CardDescription>Complete transaction history</CardDescription>
              </CardHeader>
              <CardContent>
                {stockMovements.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Warehouse</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Weight (kg)</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Batch/Destination</TableHead>
                        <TableHead>Recorded By</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Balance After</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stockMovements.map((movement) => (
                        <TableRow key={movement.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-gray-400" />
                              <span className="text-sm">{movement.warehouseName || 'Unknown'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {movement.type === 'in' ? (
                                <ArrowUpCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <ArrowDownCircle className="w-4 h-4 text-red-600" />
                              )}
                              <span className={movement.type === 'in' ? 'text-green-600' : 'text-red-600'}>
                                {movement.type === 'in' ? 'Stock In' : 'Stock Out'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className={movement.type === 'in' ? 'text-green-600' : 'text-red-600'}>
                            {movement.type === 'in' ? '+' : '-'}{movement.weightKg}
                          </TableCell>
                          <TableCell>
                            {movement.qualityGrade && (
                              <Badge className={getGradeBadgeColor(movement.qualityGrade)}>
                                {movement.qualityGrade}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>{movement.batchId || movement.destination || '-'}</TableCell>
                          <TableCell>{movement.recordedByName}</TableCell>
                          <TableCell>{new Date(movement.timestamp).toLocaleString()}</TableCell>
                          <TableCell className="font-medium">{movement.balanceAfter} kg</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12">
                    <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No stock movements recorded</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'messages':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-900">Messages</h2>
                <p className="text-sm text-gray-600">Send and receive messages from other users</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <Send className="w-4 h-4 mr-2" />
                  Compose
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Messages List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 border-b">
                    <button
                      onClick={() => setMessageTab('inbox')}
                      className={cn(
                        "flex-1 px-4 py-2 rounded-t-lg transition-colors",
                        messageTab === 'inbox' 
                          ? "bg-white border-b-2 border-purple-600 text-purple-600" 
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      Inbox
                    </button>
                    <button
                      onClick={() => setMessageTab('sent')}
                      className={cn(
                        "flex-1 px-4 py-2 rounded-t-lg transition-colors",
                        messageTab === 'sent' 
                          ? "bg-white border-b-2 border-purple-600 text-purple-600" 
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      Sent
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No messages</p>
                    <p className="text-sm text-gray-500 mt-2">Your {messageTab} is empty</p>
                  </div>
                </CardContent>
              </Card>

              {/* Message Detail */}
              <Card>
                <CardHeader>
                  <CardTitle>Message Detail</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Inbox className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">Select a message to view</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-gray-900">Warehouse Reports</h2>
              <p className="text-sm text-gray-600">Analytics and performance metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-gray-700">Total Deliveries Received</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.totalDeliveriesReceived || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700">Total Stock Received</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.totalStockIn.toLocaleString() || 0} kg</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <span className="text-gray-700">Total Stock Dispatched</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.totalStockOut.toLocaleString() || 0} kg</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-700">Average Daily Movement</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.averageDailyMovement.toLocaleString() || 0} kg</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-gray-700">Warehouse Status</span>
                    {getStatusBadge(warehouseDetails.status)}
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700">Capacity Utilization</span>
                    <span className={`font-medium ${getUtilizationColor(utilizationPercent)}`}>
                      {utilizationPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span className="text-gray-700">Pending Deliveries</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.pendingDeliveries || 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-700">Movements Today</span>
                    <span className="font-medium text-gray-900">{warehouseStats?.movementsToday || 0}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quality Distribution</CardTitle>
                <CardDescription>Stock breakdown by quality grade</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Grade A (Premium)</span>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeAStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full bg-green-600"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeAStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Grade B (Standard)</span>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeBStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full bg-blue-600"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeBStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600">Grade C (Economy)</span>
                      <span className="text-sm font-medium">
                        {(warehouseDetails.gradeCStock || 0).toLocaleString()} kg
                        ({warehouseDetails.currentStock > 0 
                          ? ((warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100).toFixed(1)
                          : 0}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full bg-orange-600"
                        style={{ 
                          width: `${warehouseDetails.currentStock > 0 
                            ? (warehouseDetails.gradeCStock / warehouseDetails.currentStock) * 100 
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'stockrequests':
        return <WarehouseManagerStockRequests />;

      case 'profile':
        return (
          <WarehouseManagerProfile
            userId={currentUser?.id || ''}
            userName={currentUser?.name || ''}
            userEmail={currentUser?.email || ''}
          />
        );

      default:
        return <div>Unknown tab</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transition-transform duration-300 lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center">
                <Warehouse className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-purple-900">Warehouse</h2>
                <p className="text-xs text-gray-600">Manager Portal</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 py-4">
            <nav className="space-y-1 px-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
                    activeTab === item.id
                      ? "bg-purple-600 text-white"
                      : "text-gray-700 hover:bg-purple-50"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </ScrollArea>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-gray-200">
            <div className="mb-3 p-3 bg-purple-50 rounded-lg">
              <p className="text-sm font-medium text-purple-900">
                {currentUser?.name || 'Warehouse Manager'}
              </p>
              <p className="text-xs text-purple-600">{currentUser?.email}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-gray-900">
                  {navItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
                </h1>
                <p className="text-sm text-gray-600">
                  {warehouseDetails?.warehouseName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-gray-900 text-sm">{currentUser?.name || 'Warehouse Manager'}</p>
                <p className="text-xs text-gray-600">{currentUser?.email}</p>
              </div>
              <NotificationCenter />
              <Button variant="outline" onClick={handleLogout} size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="p-6">
          {renderContent()}
        </main>
      </div>

      {/* Stock In Dialog */}
      <Dialog open={showStockIn} onOpenChange={setShowStockIn}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Receive Stock</DialogTitle>
            <DialogDescription>
              Record incoming stock to the warehouse
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleStockIn} className="space-y-4">
            <div>
              <Label htmlFor="batchId">Batch ID</Label>
              <Input
                id="batchId"
                value={stockInForm.batchId}
                onChange={(e) => setStockInForm({ ...stockInForm, batchId: e.target.value })}
                placeholder="BATCH-001"
              />
            </div>
            <div>
              <Label htmlFor="weightKg">Weight (kg) *</Label>
              <Input
                id="weightKg"
                type="number"
                value={stockInForm.weightKg}
                onChange={(e) => setStockInForm({ ...stockInForm, weightKg: e.target.value })}
                placeholder="1000"
                min="1"
                required
              />
            </div>
            <div>
              <Label htmlFor="qualityGrade">Quality Grade *</Label>
              <Select
                value={stockInForm.qualityGrade}
                onValueChange={(value) => setStockInForm({ ...stockInForm, qualityGrade: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Grade A (Premium)</SelectItem>
                  <SelectItem value="B">Grade B (Standard)</SelectItem>
                  <SelectItem value="C">Grade C (Economy)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={stockInForm.notes}
                onChange={(e) => setStockInForm({ ...stockInForm, notes: e.target.value })}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <Button 
                type="submit" 
                disabled={submitting}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Recording...
                  </>
                ) : (
                  'Record Stock In'
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setShowStockIn(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Stock Out Dialog */}
      <Dialog open={showStockOut} onOpenChange={setShowStockOut}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispatch Stock</DialogTitle>
            <DialogDescription>
              Record outgoing stock from the warehouse
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleStockOut} className="space-y-4">
            <div>
              <Label htmlFor="weightKg">Weight (kg) *</Label>
              <Input
                id="weightKg"
                type="number"
                value={stockOutForm.weightKg}
                onChange={(e) => setStockOutForm({ ...stockOutForm, weightKg: e.target.value })}
                placeholder="500"
                min="1"
                max={warehouseDetails?.currentStock || 0}
                required
              />
              <p className="text-xs text-gray-600 mt-1">
                Available: {warehouseDetails?.currentStock.toLocaleString()} kg
              </p>
            </div>
            <div>
              <Label htmlFor="qualityGrade">Quality Grade *</Label>
              <Select
                value={stockOutForm.qualityGrade}
                onValueChange={(value) => setStockOutForm({ ...stockOutForm, qualityGrade: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Grade A (Premium)</SelectItem>
                  <SelectItem value="B">Grade B (Standard)</SelectItem>
                  <SelectItem value="C">Grade C (Economy)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="destination">Destination *</Label>
              <Input
                id="destination"
                value={stockOutForm.destination}
                onChange={(e) => setStockOutForm({ ...stockOutForm, destination: e.target.value })}
                placeholder="Destination location"
                required
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={stockOutForm.notes}
                onChange={(e) => setStockOutForm({ ...stockOutForm, notes: e.target.value })}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <Button 
                type="submit" 
                disabled={submitting}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Recording...
                  </>
                ) : (
                  'Record Stock Out'
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setShowStockOut(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
