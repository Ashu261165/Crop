import { useState, useEffect } from 'react';
import {
  getCurrentUser,
  logout,
  getDriverDeliveries,
  createDelivery,
  updateDelivery,
  deleteDelivery,
  Delivery,
  verifySession,
} from '../utils/api.tsx';
import { LiveTracking } from './LiveTracking';
import { ProcurementSystem } from './ProcurementSystem';
import { NotificationCenter } from './NotificationCenter';
import { DriverProfile } from './DriverProfile';
import { DriverShipmentNotifications } from './DriverShipmentNotifications';
import { DriverStockDeliveries } from './DriverStockDeliveries';
import { DriverAllStockRequests } from './DriverAllStockRequests';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  LogOut,
  Truck,
  MapPin,
  Package,
  User,
  CheckCircle2,
  Clock,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Navigation,
  Calendar,
  ArrowRight,
  Menu,
  Bell,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DriverDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function DriverDashboard({ onLogout }: DriverDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  // Tracking states
  const [activeTrackingDeliveryId, setActiveTrackingDeliveryId] = useState<string | null>(null);
  const [autoStartTracking, setAutoStartTracking] = useState(false);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Truck className="w-5 h-5" /> },
    { id: 'notifications', label: 'Shipment Notifications', icon: <Bell className="w-5 h-5" /> },
    { id: 'stockRequests', label: 'Stock Requests', icon: <Package className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'tracking', label: 'Live Tracking', icon: <Navigation className="w-5 h-5" /> },
    { id: 'procurement', label: 'Procurement', icon: <Package className="w-5 h-5" /> },
    { id: 'deliveries', label: 'Deliveries', icon: <Package className="w-5 h-5" /> },
    { id: 'history', label: 'History', icon: <Clock className="w-5 h-5" /> },
  ];

  // Form state
  const [formData, setFormData] = useState({
    batchId: '',
    pickupLocation: '',
    deliveryLocation: '',
    scheduledDate: '',
    actualPickupDate: '',
    actualDeliveryDate: '',
    vehicleNumber: '',
    distance: '',
    notes: '',
    status: 'pending' as const,
    currentLocation: '',
    proofOfDelivery: '',
  });

  // Verify session on mount
  useEffect(() => {
    const checkSession = async () => {
      const isValid = await verifySession();
      if (!isValid) {
        toast.error('Your session has expired. Please log in again.');
        handleLogout();
      } else {
        loadDeliveries();
      }
    };
    
    checkSession();
  }, []);

  const loadDeliveries = async () => {
    setIsLoading(true);
    try {
      const data = await getDriverDeliveries();
      setDeliveries(data);
    } catch (error: any) {
      console.error('Error loading deliveries:', error);
      toast.error(error.message || 'Failed to load deliveries');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      onLogout();
    } catch (error: any) {
      // Even if logout fails (e.g., expired session), still redirect to login
      console.log('[Logout] Completing logout despite error:', error?.message || error);
      toast.success('Logged out successfully');
      onLogout();
    }
  };

  const resetForm = () => {
    setFormData({
      batchId: '',
      pickupLocation: '',
      deliveryLocation: '',
      scheduledDate: '',
      actualPickupDate: '',
      actualDeliveryDate: '',
      vehicleNumber: '',
      distance: '',
      notes: '',
      status: 'pending',
      currentLocation: '',
      proofOfDelivery: '',
    });
  };

  const handleCreateDelivery = async () => {
    try {
      await createDelivery({
        batchId: formData.batchId,
        pickupLocation: formData.pickupLocation,
        deliveryLocation: formData.deliveryLocation,
        scheduledDate: formData.scheduledDate,
        vehicleNumber: formData.vehicleNumber,
        notes: formData.notes,
      });
      toast.success('Delivery created successfully');
      setCreateDialogOpen(false);
      resetForm();
      loadDeliveries();
    } catch (error: any) {
      console.error('Error creating delivery:', error);
      toast.error(error.message || 'Failed to create delivery');
    }
  };

  const handleEditDelivery = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setFormData({
      batchId: delivery.batchId,
      pickupLocation: delivery.pickupLocation,
      deliveryLocation: delivery.deliveryLocation,
      scheduledDate: delivery.scheduledDate,
      actualPickupDate: delivery.actualPickupDate || '',
      actualDeliveryDate: delivery.actualDeliveryDate || '',
      vehicleNumber: delivery.vehicleNumber,
      distance: delivery.distance || '',
      notes: delivery.notes,
      status: delivery.status,
      currentLocation: delivery.currentLocation || '',
      proofOfDelivery: delivery.proofOfDelivery || '',
    });
    setEditDialogOpen(true);
  };

  const handleUpdateDelivery = async () => {
    if (!selectedDelivery) return;

    const previousStatus = selectedDelivery.status;
    const newStatus = formData.status;

    try {
      await updateDelivery(selectedDelivery.id, formData);
      toast.success('Delivery updated successfully');
      setEditDialogOpen(false);
      
      // Auto-start tracking when status changes to "in_transit"
      if (previousStatus !== 'in_transit' && newStatus === 'in_transit') {
        console.log('[DriverDashboard] Delivery status changed to in_transit, auto-starting tracking');
        setActiveTrackingDeliveryId(selectedDelivery.id);
        setAutoStartTracking(true);
        setActiveTab('tracking');
        toast.info('🚛 Switching to live tracking...', { duration: 3000 });
      }
      
      // Auto-stop tracking when delivery is completed
      if (previousStatus === 'in_transit' && (newStatus === 'delivered' || newStatus === 'cancelled')) {
        console.log('[DriverDashboard] Delivery completed, tracking should stop');
        setActiveTrackingDeliveryId(null);
        setAutoStartTracking(false);
        toast.info('📦 Delivery completed. You can stop tracking if it\'s still active.');
      }
      
      resetForm();
      loadDeliveries();
    } catch (error: any) {
      console.error('Error updating delivery:', error);
      toast.error(error.message || 'Failed to update delivery');
    }
  };

  const handleDeleteClick = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDelivery || isDeleting) return;

    setIsDeleting(true);
    try {
      await deleteDelivery(selectedDelivery.id);
      toast.success('Delivery deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedDelivery(null);
      loadDeliveries();
    } catch (error: any) {
      console.error('Error deleting delivery:', error);
      
      // If delivery not found, it might have been already deleted - refresh list
      if (error.message === 'Delivery not found') {
        toast.info('Delivery already removed. Refreshing list...');
        setDeleteDialogOpen(false);
        setSelectedDelivery(null);
        loadDeliveries();
      } else {
        toast.error(error.message || 'Failed to delete delivery');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500',
      picked_up: 'bg-blue-500',
      in_transit: 'bg-purple-500',
      delivered: 'bg-green-500',
      cancelled: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const statistics = {
    total: deliveries.length,
    pending: deliveries.filter((d) => d.status === 'pending').length,
    pickedUp: deliveries.filter((d) => d.status === 'picked_up').length,
    inTransit: deliveries.filter((d) => d.status === 'in_transit').length,
    delivered: deliveries.filter((d) => d.status === 'delivered').length,
    cancelled: deliveries.filter((d) => d.status === 'cancelled').length,
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Active Tracking Alert */}
            {activeTrackingDeliveryId && (
              <Card className="border-green-500 bg-green-50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                      <div>
                        <p className="font-semibold text-green-900">
                          🚛 Live Tracking Active
                        </p>
                        <p className="text-sm text-green-700">
                          A delivery is currently being tracked in real-time
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => setActiveTab('tracking')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      View Tracking
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Total Deliveries</CardTitle>
                  <CardDescription>All deliveries</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.total}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending</CardTitle>
                  <CardDescription>Awaiting pickup</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.pending}</p>
                  <Badge className="bg-yellow-500 mt-2">Pending</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>In Transit</CardTitle>
                  <CardDescription>Currently delivering</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.inTransit}</p>
                  <Badge className="bg-purple-500 mt-2">Active</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Delivered</CardTitle>
                  <CardDescription>Completed deliveries</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.delivered}</p>
                  <Badge className="bg-green-500 mt-2">Complete</Badge>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common delivery tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full justify-start bg-green-600 hover:bg-green-700"
                  onClick={() => setActiveTab('tracking')}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Start Live Tracking
                </Button>
                <Button
                  className="w-full justify-start bg-blue-600 hover:bg-blue-700"
                  onClick={() => {
                    resetForm();
                    setCreateDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Delivery
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => setActiveTab('deliveries')}
                >
                  <Package className="w-4 h-4 mr-2" />
                  View All Deliveries
                </Button>
              </CardContent>
            </Card>

            {/* Recent Deliveries */}
            {deliveries.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Deliveries</CardTitle>
                  <CardDescription>Latest delivery assignments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {deliveries.slice(0, 3).map((delivery) => (
                      <div
                        key={delivery.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin className="w-4 h-4 text-blue-600" />
                            <p className="text-sm text-gray-900">
                              {delivery.pickupLocation}
                            </p>
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <p className="text-sm text-gray-900">
                              {delivery.deliveryLocation}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(delivery.scheduledDate).toLocaleDateString()}
                            </span>
                            {delivery.vehicleNumber && (
                              <span className="flex items-center gap-1">
                                <Truck className="w-3 h-3" />
                                {delivery.vehicleNumber}
                              </span>
                            )}
                            <Badge className={getStatusBadge(delivery.status)}>
                              {delivery.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 'notifications':
        return (
          <DriverShipmentNotifications />
        );

      case 'stockRequests':
        return (
          <DriverAllStockRequests />
        );

      case 'profile':
        return (
          <DriverProfile
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            userEmail={user?.email || ''}
          />
        );

      case 'tracking':
        return (
          <LiveTracking
            driverId={user?.id || ''}
            driverName={user?.fullName || ''}
            vehicleNumber={
              deliveries.find(d => d.status === 'in_transit' || d.status === 'picked_up')?.vehicleNumber || 
              user?.fullName || 
              'Vehicle'
            }
            deliveryId={activeTrackingDeliveryId || undefined}
            autoStart={autoStartTracking}
            onTrackingComplete={() => {
              setAutoStartTracking(false);
              setActiveTrackingDeliveryId(null);
            }}
          />
        );

      case 'procurement':
        return (
          <ProcurementSystem
            userRole="driver"
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            onTrackBatch={(batchId) => {
              toast.info(`Tracking batch: ${batchId}`);
            }}
          />
        );

      case 'deliveries':
        return (
          <DriverStockDeliveries />
        );

      case 'history':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Delivery History</CardTitle>
              <CardDescription>Completed deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No delivery history available</p>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center gap-3 px-4 border-b">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900 text-sm">CropTrace360</h1>
            <Badge className="bg-blue-500 text-xs">Driver Portal</Badge>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === item.id
                  ? "bg-blue-50 text-blue-600 border-r-4 border-blue-600"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 lg:px-8">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-gray-900 text-sm">{user?.fullName}</p>
              <p className="text-xs text-gray-600">{user?.email}</p>
            </div>
            <NotificationCenter />
            <Button variant="outline" onClick={handleLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {renderContent()}
        </main>
      </div>

      {/* Create Delivery Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Delivery</DialogTitle>
            <DialogDescription>Enter the details for your new delivery</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="pickupLocation">
                Pickup Location <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pickupLocation"
                placeholder="e.g., Farm A, North District"
                value={formData.pickupLocation}
                onChange={(e) =>
                  setFormData({ ...formData, pickupLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryLocation">
                Delivery Location <span className="text-red-500">*</span>
              </Label>
              <Input
                id="deliveryLocation"
                placeholder="e.g., Processing Plant, Main Road"
                value={formData.deliveryLocation}
                onChange={(e) =>
                  setFormData({ ...formData, deliveryLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduledDate">
                Scheduled Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="scheduledDate"
                type="date"
                value={formData.scheduledDate}
                onChange={(e) =>
                  setFormData({ ...formData, scheduledDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleNumber">Vehicle Number</Label>
              <Input
                id="vehicleNumber"
                placeholder="e.g., ABC-1234"
                value={formData.vehicleNumber}
                onChange={(e) =>
                  setFormData({ ...formData, vehicleNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batchId">Batch ID (Optional)</Label>
              <Input
                id="batchId"
                placeholder="e.g., BATCH-001"
                value={formData.batchId}
                onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional information about this delivery..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateDelivery}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={
                !formData.pickupLocation ||
                !formData.deliveryLocation ||
                !formData.scheduledDate
              }
            >
              Create Delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Delivery Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Delivery</DialogTitle>
            <DialogDescription>Update the details for this delivery</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-pickupLocation">Pickup Location</Label>
              <Input
                id="edit-pickupLocation"
                value={formData.pickupLocation}
                onChange={(e) =>
                  setFormData({ ...formData, pickupLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-deliveryLocation">Delivery Location</Label>
              <Input
                id="edit-deliveryLocation"
                value={formData.deliveryLocation}
                onChange={(e) =>
                  setFormData({ ...formData, deliveryLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-scheduledDate">Scheduled Date</Label>
              <Input
                id="edit-scheduledDate"
                type="date"
                value={formData.scheduledDate}
                onChange={(e) =>
                  setFormData({ ...formData, scheduledDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="picked_up">Picked Up</SelectItem>
                  <SelectItem value="in_transit">In Transit 🚛</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              {formData.status !== 'in_transit' && selectedDelivery?.status !== 'in_transit' && (
                <p className="text-xs text-blue-600 mt-1">
                  💡 Tip: Set status to "In Transit" to auto-start GPS tracking
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-actualPickupDate">Actual Pickup Date</Label>
              <Input
                id="edit-actualPickupDate"
                type="date"
                value={formData.actualPickupDate}
                onChange={(e) =>
                  setFormData({ ...formData, actualPickupDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-actualDeliveryDate">Actual Delivery Date</Label>
              <Input
                id="edit-actualDeliveryDate"
                type="date"
                value={formData.actualDeliveryDate}
                onChange={(e) =>
                  setFormData({ ...formData, actualDeliveryDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-vehicleNumber">Vehicle Number</Label>
              <Input
                id="edit-vehicleNumber"
                value={formData.vehicleNumber}
                onChange={(e) =>
                  setFormData({ ...formData, vehicleNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-distance">Distance</Label>
              <Input
                id="edit-distance"
                placeholder="e.g., 25 km"
                value={formData.distance}
                onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-currentLocation">Current Location</Label>
              <Input
                id="edit-currentLocation"
                placeholder="GPS coordinates or address"
                value={formData.currentLocation}
                onChange={(e) =>
                  setFormData({ ...formData, currentLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-proofOfDelivery">Proof of Delivery</Label>
              <Input
                id="edit-proofOfDelivery"
                placeholder="Reference number or URL"
                value={formData.proofOfDelivery}
                onChange={(e) =>
                  setFormData({ ...formData, proofOfDelivery: e.target.value })
                }
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateDelivery}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the delivery from{' '}
              <strong>{selectedDelivery?.pickupLocation}</strong> to{' '}
              <strong>{selectedDelivery?.deliveryLocation}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}