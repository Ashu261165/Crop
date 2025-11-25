import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { 
  Package, 
  Loader2, 
  RefreshCw,
  Building2,
  MapPin,
  ArrowRight,
  Calendar,
  Weight,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  AlertCircle
} from 'lucide-react';
import { 
  getDriverStockRequests, 
  acceptStockRequestDelivery,
  confirmStockRequestPickup,
  completeStockRequestDelivery,
  StockRequest 
} from '../utils/stockRequestApi';

export function DriverAllStockRequests() {
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<StockRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Accept dialog state
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<StockRequest | null>(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  const [isAccepting, setIsAccepting] = useState(false);
  
  // Pickup confirmation dialog state
  const [showPickupDialog, setShowPickupDialog] = useState(false);
  const [pickupNotes, setPickupNotes] = useState('');
  const [isConfirmingPickup, setIsConfirmingPickup] = useState(false);
  
  // Complete dialog state
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [actualQuantityDelivered, setActualQuantityDelivered] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);

  // Success dialog state
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [completedDeliveryDetails, setCompletedDeliveryDetails] = useState<{
    warehouseName: string;
    processingUnitName: string;
    quantity: number;
    tobaccoType: string;
    grade: string;
    vehicleNumber: string;
    deliveryNotes: string;
  } | null>(null);

  useEffect(() => {
    loadRequests();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchTerm, statusFilter]);

  const loadRequests = async () => {
    try {
      const data = await getDriverStockRequests();
      console.log('[DriverAllStockRequests] Loaded requests:', data);
      setRequests(data);
    } catch (error: any) {
      console.error('[DriverAllStockRequests] Error loading requests:', error);
      toast.error('Failed to load stock requests', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(req => req.status === statusFilter);
    }

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(req => 
        req.id.toLowerCase().includes(term) ||
        req.processingUnitName?.toLowerCase().includes(term) ||
        req.assignedWarehouseName?.toLowerCase().includes(term) ||
        req.tobaccoType?.toLowerCase().includes(term) ||
        req.grade?.toLowerCase().includes(term)
      );
    }

    // Sort: pending_driver_assignment first, then in_transit, then by date
    filtered.sort((a, b) => {
      const statusOrder = {
        'pending_driver_assignment': 1,
        'accepted_by_driver': 2,
        'in_transit': 3,
        'delivered': 4,
        'pending_warehouse_acceptance': 5,
        'pending_wm_review': 6,
        'rejected_by_warehouse': 7
      };
      
      const aOrder = statusOrder[a.status as keyof typeof statusOrder] || 99;
      const bOrder = statusOrder[b.status as keyof typeof statusOrder] || 99;
      
      if (aOrder !== bOrder) return aOrder - bOrder;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    setFilteredRequests(filtered);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
      'pending_wm_review': { 
        label: 'Pending Review', 
        className: 'bg-yellow-500', 
        icon: Clock 
      },
      'pending_warehouse_acceptance': { 
        label: 'Pending Warehouse', 
        className: 'bg-orange-500', 
        icon: Clock 
      },
      'pending_driver_assignment': { 
        label: 'Ready to Accept', 
        className: 'bg-purple-500 animate-pulse', 
        icon: Truck 
      },
      'accepted_by_driver': { 
        label: 'Accepted - Pickup Pending', 
        className: 'bg-teal-500 animate-pulse', 
        icon: Package 
      },
      'in_transit': { 
        label: 'In Transit', 
        className: 'bg-blue-600', 
        icon: Truck 
      },
      'delivered': { 
        label: 'Delivered', 
        className: 'bg-green-500', 
        icon: CheckCircle 
      },
      'rejected_by_warehouse': { 
        label: 'Rejected', 
        className: 'bg-red-500', 
        icon: XCircle 
      }
    };

    const config = statusConfig[status] || { 
      label: status, 
      className: 'bg-gray-500', 
      icon: Clock 
    };

    const Icon = config.icon;

    return (
      <Badge className={`${config.className} text-white flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusCount = (status: string) => {
    return requests.filter(req => req.status === status).length;
  };

  const handleAcceptRequest = (request: StockRequest) => {
    setSelectedRequest(request);
    setVehicleNumber('');
    setEstimatedDeliveryDate('');
    setShowAcceptDialog(true);
  };

  const submitAcceptRequest = async () => {
    if (!selectedRequest) return;

    if (!vehicleNumber.trim()) {
      toast.error('Please enter vehicle number');
      return;
    }

    if (!estimatedDeliveryDate) {
      toast.error('Please select estimated delivery date');
      return;
    }

    setIsAccepting(true);
    try {
      console.log('[DriverAllStockRequests] Accepting request:', {
        requestId: selectedRequest.id,
        vehicleNumber,
        estimatedDeliveryDate,
      });

      await acceptStockRequestDelivery(selectedRequest.id, vehicleNumber, estimatedDeliveryDate);

      console.log('[DriverAllStockRequests] Request accepted successfully');

      toast.success('Stock request accepted!', {
        description: `You will deliver ${selectedRequest.quantity} kg to ${selectedRequest.processingUnitName}`,
      });

      // Reset form
      setVehicleNumber('');
      setEstimatedDeliveryDate('');
      setShowAcceptDialog(false);
      setSelectedRequest(null);

      // Reload requests
      await loadRequests();
    } catch (error: any) {
      console.error('[DriverAllStockRequests] Error accepting request:', error);
      toast.error('Failed to accept request', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsAccepting(false);
    }
  };

  const handleConfirmPickup = (request: StockRequest) => {
    setSelectedRequest(request);
    setPickupNotes('');
    setShowPickupDialog(true);
  };

  const submitConfirmPickup = async () => {
    if (!selectedRequest) return;

    setIsConfirmingPickup(true);
    try {
      console.log('[DriverAllStockRequests] Confirming pickup:', {
        requestId: selectedRequest.id,
        pickupNotes,
      });

      await confirmStockRequestPickup(selectedRequest.id, pickupNotes);

      console.log('[DriverAllStockRequests] Pickup confirmed successfully');

      toast.success('Pickup confirmed successfully!', {
        description: `You have picked up ${selectedRequest.quantity} kg from ${selectedRequest.assignedWarehouseName}`,
      });

      // Reset form
      setPickupNotes('');
      setShowPickupDialog(false);
      setSelectedRequest(null);

      // Reload requests
      await loadRequests();
    } catch (error: any) {
      console.error('[DriverAllStockRequests] Error confirming pickup:', error);
      toast.error('Failed to confirm pickup', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsConfirmingPickup(false);
    }
  };

  const handleCompleteDelivery = (request: StockRequest) => {
    setSelectedRequest(request);
    setActualQuantityDelivered(request.quantity.toString());
    setDeliveryNotes('');
    setShowCompleteDialog(true);
  };

  const submitCompleteDelivery = async () => {
    if (!selectedRequest) return;

    const qty = parseFloat(actualQuantityDelivered);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    if (qty > selectedRequest.quantity) {
      toast.error('Delivered quantity cannot exceed requested quantity');
      return;
    }

    setIsCompleting(true);
    try {
      console.log('[DriverAllStockRequests] Completing delivery:', {
        requestId: selectedRequest.id,
        deliveryNotes,
        actualQuantityDelivered: qty,
      });

      await completeStockRequestDelivery(
        selectedRequest.id,
        deliveryNotes,
        qty
      );

      console.log('[DriverAllStockRequests] Delivery completed successfully');

      // Save details for success dialog BEFORE clearing selectedRequest
      const deliveryDetails = {
        warehouseName: selectedRequest.assignedWarehouseName,
        processingUnitName: selectedRequest.processingUnitName,
        quantity: qty,
        tobaccoType: selectedRequest.tobaccoType,
        grade: selectedRequest.grade,
        vehicleNumber: selectedRequest.vehicleNumber,
        deliveryNotes: deliveryNotes,
      };

      toast.success('Delivery completed successfully!', {
        description: `${qty} kg delivered to ${selectedRequest.processingUnitName}`,
      });

      // Close complete dialog first
      setShowCompleteDialog(false);
      
      // Reset form
      setDeliveryNotes('');
      setActualQuantityDelivered('');
      setSelectedRequest(null);

      // Reload requests
      await loadRequests();

      // Show success dialog with a small delay to ensure smooth transition
      setTimeout(() => {
        setCompletedDeliveryDetails(deliveryDetails);
        setShowSuccessDialog(true);
      }, 300);
    } catch (error: any) {
      console.error('[DriverAllStockRequests] Error completing delivery:', error);
      toast.error('Failed to complete delivery', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsCompleting(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Package className="w-7 h-7 text-blue-600" />
                All Stock Requests
                <Badge className="bg-blue-600 text-white text-lg px-3 py-1">
                  {requests.length}
                </Badge>
              </CardTitle>
              <CardDescription className="text-blue-700 mt-2">
                Complete history of stock requests assigned to your warehouse
              </CardDescription>
            </div>
            <Button
              onClick={loadRequests}
              variant="outline"
              size="sm"
              className="border-blue-300 hover:bg-blue-100"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card 
          className={`cursor-pointer transition-all ${statusFilter === 'pending_driver_assignment' ? 'ring-2 ring-purple-500 bg-purple-50' : 'hover:bg-gray-50'}`}
          onClick={() => setStatusFilter(statusFilter === 'pending_driver_assignment' ? 'all' : 'pending_driver_assignment')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Ready to Accept</p>
                <p className="text-2xl font-bold text-purple-600">
                  {getStatusCount('pending_driver_assignment')}
                </p>
              </div>
              <Truck className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${statusFilter === 'in_transit' ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
          onClick={() => setStatusFilter(statusFilter === 'in_transit' ? 'all' : 'in_transit')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">In Transit</p>
                <p className="text-2xl font-bold text-blue-600">
                  {getStatusCount('in_transit')}
                </p>
              </div>
              <Truck className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${statusFilter === 'delivered' ? 'ring-2 ring-green-500 bg-green-50' : 'hover:bg-gray-50'}`}
          onClick={() => setStatusFilter(statusFilter === 'delivered' ? 'all' : 'delivered')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Delivered</p>
                <p className="text-2xl font-bold text-green-600">
                  {getStatusCount('delivered')}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card 
          className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'ring-2 ring-gray-500 bg-gray-50' : 'hover:bg-gray-50'}`}
          onClick={() => setStatusFilter('all')}
        >
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-600">
                  {requests.length}
                </p>
              </div>
              <Package className="w-8 h-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by request ID, warehouse, processing unit, or tobacco type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {(searchTerm || statusFilter !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card>
        <CardContent className="pt-4">
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">
                {requests.length === 0 
                  ? 'No stock requests yet' 
                  : 'No requests match your filters'
                }
              </p>
              <p className="text-sm text-gray-500 mt-2">
                {requests.length === 0 
                  ? 'Stock requests will appear here once warehouses accept processing unit requests' 
                  : 'Try adjusting your search or filters'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((request) => (
                <Card
                  key={request.id}
                  className={`border-2 transition-all hover:shadow-md ${
                    request.status === 'pending_driver_assignment' 
                      ? 'border-purple-300 bg-purple-50' 
                      : request.status === 'in_transit'
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <CardContent className="pt-4">
                    {/* Header Row */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            Request #{request.id.slice(0, 8)}...
                          </h3>
                          {getStatusBadge(request.status)}
                        </div>
                        
                        {/* Route Display */}
                        <div className="flex items-center gap-2 text-sm mb-3">
                          <Building2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <span className="font-medium text-gray-700">
                            {request.assignedWarehouseName || 'Warehouse'}
                          </span>
                          <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <MapPin className="w-4 h-4 text-green-600 flex-shrink-0" />
                          <span className="font-medium text-gray-700">
                            {request.processingUnitName || 'Processing Unit'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-white rounded-lg border">
                      <div>
                        <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                          <Weight className="w-3 h-3" />
                          Quantity
                        </p>
                        <p className="font-bold text-blue-600">
                          {request.quantity.toLocaleString()} kg
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 mb-1">Type & Grade</p>
                        <p className="font-medium text-sm">
                          {request.tobaccoType} • {request.grade}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Required By
                        </p>
                        <p className="font-medium text-sm">
                          {request.requiredByDate 
                            ? new Date(request.requiredByDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })
                            : 'Not specified'
                          }
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Created
                        </p>
                        <p className="font-medium text-sm">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Vehicle and Delivery Info (if applicable) */}
                    {(request.vehicleNumber || request.estimatedDeliveryDate) && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="grid grid-cols-2 gap-3">
                          {request.vehicleNumber && (
                            <div>
                              <p className="text-xs text-blue-700 mb-1 flex items-center gap-1">
                                <Truck className="w-3 h-3" />
                                Vehicle Number
                              </p>
                              <p className="font-semibold text-blue-900">
                                {request.vehicleNumber}
                              </p>
                            </div>
                          )}
                          {request.estimatedDeliveryDate && (
                            <div>
                              <p className="text-xs text-blue-700 mb-1 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Est. Delivery
                              </p>
                              <p className="font-semibold text-blue-900">
                                {new Date(request.estimatedDeliveryDate).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Driver Info (if assigned) */}
                    {request.assignedDriverName && (
                      <div className="mt-3 p-2 bg-gray-50 rounded border border-gray-200">
                        <p className="text-xs text-gray-600">
                          Driver: <span className="font-semibold text-gray-900">{request.assignedDriverName}</span>
                        </p>
                      </div>
                    )}

                    {/* Delivery Notes (if completed) */}
                    {request.deliveryNotes && request.status === 'delivered' && (
                      <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-xs text-green-700 mb-1">Delivery Notes</p>
                        <p className="text-sm text-green-900">{request.deliveryNotes}</p>
                      </div>
                    )}

                    {/* Actual Quantity Delivered */}
                    {request.actualQuantityDelivered && request.status === 'delivered' && (
                      <div className="mt-3 p-2 bg-green-100 rounded border border-green-300">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-green-700">Actual Quantity Delivered</span>
                          <span className="font-bold text-green-900">
                            {request.actualQuantityDelivered.toLocaleString()} kg
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Timeline (if delivered) */}
                    {request.deliveredAt && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center justify-between text-xs text-gray-600">
                          <span>Delivered on:</span>
                          <span className="font-semibold text-green-600">
                            {formatDate(request.deliveredAt)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {request.status === 'pending_driver_assignment' && (
                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={() => handleAcceptRequest(request)}
                          className="flex-1 bg-purple-600 hover:bg-purple-700"
                          size="sm"
                        >
                          <Truck className="w-4 h-4 mr-2" />
                          Accept Delivery
                        </Button>
                      </div>
                    )}

                    {request.status === 'accepted_by_driver' && (
                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={() => handleConfirmPickup(request)}
                          className="flex-1 bg-teal-600 hover:bg-teal-700"
                          size="sm"
                        >
                          <Package className="w-4 h-4 mr-2" />
                          Confirm Pickup from Warehouse
                        </Button>
                      </div>
                    )}

                    {request.status === 'in_transit' && (
                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={() => handleCompleteDelivery(request)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Complete Delivery
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Footer */}
      {filteredRequests.length > 0 && (
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-700">
                Showing {filteredRequests.length} of {requests.length} requests
              </span>
              {statusFilter !== 'all' && (
                <Badge className="bg-blue-600 text-white">
                  Filter: {statusFilter.replace('_', ' ')}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accept Request Dialog */}
      <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-purple-600" />
              Accept Stock Request - Complete Workflow
            </DialogTitle>
            <DialogDescription>
              Review the complete delivery process and confirm your acceptance
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 py-4">
              {/* Request Summary */}
              <Card className="border-2 border-purple-200 bg-purple-50">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">From Warehouse</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.assignedWarehouseName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">To Processing Unit</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.processingUnitName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">Quantity</span>
                      <span className="font-bold text-purple-900">
                        {selectedRequest.quantity.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-purple-700">Tobacco Type</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.tobaccoType} (Grade {selectedRequest.grade})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Vehicle and Delivery Information */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="vehicleNumber">
                    Vehicle Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="vehicleNumber"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g., KA-05-1234"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="estimatedDeliveryDate">
                    Estimated Delivery Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="estimatedDeliveryDate"
                    type="date"
                    value={estimatedDeliveryDate}
                    onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                    className="mt-2"
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {/* 3-Step Workflow Preview */}
              <div className="border-2 border-blue-300 rounded-lg p-4 bg-blue-50">
                <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Complete Delivery Workflow (3 Steps)
                </h4>
                
                <div className="space-y-4">
                  {/* Step 1: Accept Delivery */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
                        1
                      </div>
                      <div className="w-0.5 h-full bg-purple-300 mt-2"></div>
                    </div>
                    <div className="flex-1 pb-4">
                      <h5 className="font-semibold text-purple-900 mb-1">Accept Delivery (Current Step)</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        Enter your vehicle number and estimated delivery date to accept this delivery request.
                      </p>
                      <Button
                        className="bg-purple-600 hover:bg-purple-700 pointer-events-none"
                        size="sm"
                      >
                        <Truck className="w-4 h-4 mr-2" />
                        Accept Delivery
                      </Button>
                    </div>
                  </div>

                  {/* Step 2: Confirm Pickup */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
                        2
                      </div>
                      <div className="w-0.5 h-full bg-teal-300 mt-2"></div>
                    </div>
                    <div className="flex-1 pb-4">
                      <h5 className="font-semibold text-teal-900 mb-1">Confirm Pickup from Warehouse</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        After accepting, go to the warehouse and click this button to confirm you have picked up the stock. You can add optional pickup notes.
                      </p>
                      <Button
                        className="bg-teal-600 hover:bg-teal-700 pointer-events-none"
                        size="sm"
                      >
                        <Package className="w-4 h-4 mr-2" />
                        Confirm Pickup from Warehouse
                      </Button>
                    </div>
                  </div>

                  {/* Step 3: Complete Delivery */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                        3
                      </div>
                    </div>
                    <div className="flex-1">
                      <h5 className="font-semibold text-green-900 mb-1">Complete Delivery to Processing Unit</h5>
                      <p className="text-sm text-gray-700 mb-2">
                        After delivering to the processing unit, enter the actual quantity delivered and any delivery notes to complete the workflow.
                      </p>
                      <Button
                        className="bg-green-600 hover:bg-green-700 pointer-events-none"
                        size="sm"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Complete Delivery
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Important</p>
                  <p className="mt-1">
                    By accepting this request, you commit to completing all 3 steps: Accept → Pickup from Warehouse → Deliver to Processing Unit.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowAcceptDialog(false);
                setVehicleNumber('');
                setEstimatedDeliveryDate('');
              }}
              disabled={isAccepting}
            >
              Cancel
            </Button>
            <Button
              onClick={submitAcceptRequest}
              disabled={isAccepting || !vehicleNumber || !estimatedDeliveryDate}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isAccepting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Accepting...
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 mr-2" />
                  Confirm Acceptance
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pickup Confirmation Dialog */}
      <Dialog open={showPickupDialog} onOpenChange={setShowPickupDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-purple-600" />
              Confirm Pickup
            </DialogTitle>
            <DialogDescription>
              Confirm that you have picked up the stock from the warehouse
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 py-4">
              {/* Request Summary */}
              <Card className="border-2 border-purple-200 bg-purple-50">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">From Warehouse</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.assignedWarehouseName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">To Processing Unit</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.processingUnitName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-purple-200">
                      <span className="text-sm text-purple-700">Quantity</span>
                      <span className="font-bold text-purple-900">
                        {selectedRequest.quantity.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-purple-700">Tobacco Type</span>
                      <span className="font-semibold text-purple-900">
                        {selectedRequest.tobaccoType} (Grade {selectedRequest.grade})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pickup Information */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="pickupNotes">
                    Pickup Notes (Optional)
                  </Label>
                  <Textarea
                    id="pickupNotes"
                    value={pickupNotes}
                    onChange={(e) => setPickupNotes(e.target.value)}
                    placeholder="Add any notes about the pickup (e.g., condition, issues, recipient name)"
                    rows={4}
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Important</p>
                  <p className="mt-1">
                    Please ensure you have picked up the goods from the warehouse before confirming.
                    This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPickupDialog(false);
                setPickupNotes('');
              }}
              disabled={isConfirmingPickup}
            >
              Cancel
            </Button>
            <Button
              onClick={submitConfirmPickup}
              disabled={isConfirmingPickup}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isConfirmingPickup ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Confirming...
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 mr-2" />
                  Confirm Pickup
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete Delivery Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Complete Delivery
            </DialogTitle>
            <DialogDescription>
              Confirm delivery completion and provide details
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 py-4 overflow-y-auto pr-2">
              {/* Delivery Summary */}
              <Card className="border-2 border-green-200 bg-green-50">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">From Warehouse</span>
                      <span className="font-semibold text-green-900">
                        {selectedRequest.assignedWarehouseName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">To Processing Unit</span>
                      <span className="font-semibold text-green-900">
                        {selectedRequest.processingUnitName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">Requested Quantity</span>
                      <span className="font-bold text-green-900">
                        {selectedRequest.quantity.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-green-700">Tobacco Type</span>
                      <span className="font-semibold text-green-900">
                        {selectedRequest.tobaccoType} (Grade {selectedRequest.grade})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Information */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="actualQuantityDelivered">
                    Actual Quantity Delivered (kg) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="actualQuantityDelivered"
                    type="number"
                    value={actualQuantityDelivered}
                    onChange={(e) => setActualQuantityDelivered(e.target.value)}
                    placeholder="Enter actual quantity delivered"
                    min="0"
                    max={selectedRequest.quantity}
                    step="0.01"
                    required
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maximum: {selectedRequest.quantity} kg
                  </p>
                </div>

                <div>
                  <Label htmlFor="deliveryNotes">
                    Delivery Notes (Optional)
                  </Label>
                  <Textarea
                    id="deliveryNotes"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Add any notes about the delivery (e.g., condition, issues, recipient name)"
                    rows={4}
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Important</p>
                  <p className="mt-1">
                    Please ensure you have delivered the goods to the processing unit before marking as complete.
                    This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex-shrink-0 mt-4 border-t pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowCompleteDialog(false);
                setDeliveryNotes('');
                setActualQuantityDelivered('');
              }}
              disabled={isCompleting}
            >
              Cancel
            </Button>
            <Button
              onClick={submitCompleteDelivery}
              disabled={isCompleting || !actualQuantityDelivered}
              className="bg-green-600 hover:bg-green-700"
            >
              {isCompleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm Completion
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center animate-pulse">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <DialogTitle className="text-2xl">
                Delivery Completed Successfully! 🎉
              </DialogTitle>
              <DialogDescription className="text-base">
                Your delivery from warehouse to processing unit has been completed
              </DialogDescription>
            </div>
          </DialogHeader>

          {completedDeliveryDetails && (
            <div className="space-y-4 py-4 overflow-y-auto pr-2">
              {/* Delivery Route with Arrow */}
              <Card className="border-2 border-green-300 bg-gradient-to-r from-green-50 to-emerald-50">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center">
                        <Building2 className="w-8 h-8 text-blue-600" />
                        <span className="text-xs text-gray-500 mt-1">Warehouse</span>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-blue-900">
                          {completedDeliveryDetails.warehouseName}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-center px-4">
                      <Truck className="w-6 h-6 text-green-600 animate-bounce" />
                      <ArrowRight className="w-8 h-8 text-green-500 mt-1" />
                      <span className="text-xs text-green-700 font-medium mt-1">Delivered</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="font-semibold text-green-900">
                          {completedDeliveryDetails.processingUnitName}
                        </p>
                      </div>
                      <div className="flex flex-col items-center">
                        <MapPin className="w-8 h-8 text-green-600" />
                        <span className="text-xs text-gray-500 mt-1">Processing Unit</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Details */}
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-base text-green-900">Delivery Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Weight className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Quantity Delivered</span>
                      </div>
                      <span className="font-bold text-green-900">
                        {completedDeliveryDetails.quantity.toLocaleString()} kg
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Tobacco Type</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {completedDeliveryDetails.tobaccoType}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-700 text-white">Grade</Badge>
                      </div>
                      <span className="font-semibold text-green-900">
                        {completedDeliveryDetails.grade}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Vehicle Number</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {completedDeliveryDetails.vehicleNumber}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Delivery Time</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {new Date().toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Notes (if provided) */}
              {completedDeliveryDetails.deliveryNotes && (
                <Card className="border-2 border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-sm text-blue-900">Delivery Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-blue-800">{completedDeliveryDetails.deliveryNotes}</p>
                  </CardContent>
                </Card>
              )}

              {/* Success Message */}
              <div className="bg-green-100 border-2 border-green-300 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-green-900">
                  <p className="font-semibold mb-1">Delivery Completed!</p>
                  <p>
                    You have successfully delivered <strong>{completedDeliveryDetails.quantity.toLocaleString()} kg</strong> of {completedDeliveryDetails.tobaccoType} from{' '}
                    <strong>{completedDeliveryDetails.warehouseName}</strong> to{' '}
                    <strong>{completedDeliveryDetails.processingUnitName}</strong> through vehicle{' '}
                    <strong>{completedDeliveryDetails.vehicleNumber}</strong>.
                  </p>
                  <p className="mt-2">
                    The processing unit has been notified and the stock request has been marked as delivered.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex-shrink-0 mt-4 border-t pt-4">
            <Button
              onClick={() => {
                setShowSuccessDialog(false);
                setCompletedDeliveryDetails(null);
              }}
              className="bg-green-600 hover:bg-green-700 w-full"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}