import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Package, Clock, CheckCircle, XCircle, Warehouse, Loader2, RefreshCw, AlertCircle, Building2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { 
  getWarehouseManagerStockRequests, 
  assignWarehouseToRequest, 
  getWarehousesForManager,
  type StockRequest,
  type WarehouseInfo
} from '../utils/stockRequestApi';
import { isFullyAuthenticated } from '../utils/authCheck';

export function WarehouseManagerStockRequests() {
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<StockRequest | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [assignForm, setAssignForm] = useState({
    warehouseId: '',
    notes: '',
  });

  // Check and log authentication status on component mount
  useEffect(() => {
    console.log('=== WarehouseManagerStockRequests Component Mounted ===');
    console.log('localStorage contents:', {
      keys: Object.keys(localStorage),
      authToken: localStorage.getItem('authToken') ? 'present' : 'MISSING',
      currentUser: localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')!) : null,
    });
    console.log('Is authenticated:', isFullyAuthenticated());
  }, []);

  const loadRequests = async () => {
    // Check authentication before making API call
    if (!isFullyAuthenticated()) {
      console.error('[WM StockRequests] Not authenticated, skipping API call');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await getWarehouseManagerStockRequests();
      setRequests(data);
    } catch (error: any) {
      console.error('Error loading stock requests:', error);
      toast.error(error.message || 'Failed to load stock requests');
    } finally {
      setIsLoading(false);
    }
  };

  const loadWarehouses = async () => {
    // Detailed auth check with debugging
    console.log('[loadWarehouses] Starting...');
    console.log('[loadWarehouses] localStorage keys:', Object.keys(localStorage));
    console.log('[loadWarehouses] authToken:', localStorage.getItem('authToken') ? 'present' : 'MISSING');
    console.log('[loadWarehouses] currentUser:', localStorage.getItem('currentUser') ? 'present' : 'MISSING');
    
    if (!isFullyAuthenticated()) {
      console.error('[loadWarehouses] Authentication failed - user may need to re-login');
      toast.error('Session expired. Please log in again.');
      return;
    }

    setLoadingWarehouses(true);
    try {
      console.log('[loadWarehouses] Calling API...');
      const data = await getWarehousesForManager();
      console.log('[loadWarehouses] Received warehouses:', data);
      setWarehouses(data);
    } catch (error: any) {
      console.error('Error loading warehouses:', error);
      toast.error(error.message || 'Failed to load warehouses');
    } finally {
      setLoadingWarehouses(false);
    }
  };

  useEffect(() => {
    loadRequests();
    loadWarehouses();
  }, []);

  const handleAssignWarehouse = async () => {
    console.log('[handleAssignWarehouse] Starting...', {
      selectedRequest: selectedRequest?.id,
      warehouseId: assignForm.warehouseId,
      notes: assignForm.notes,
      warehouses: warehouses.length
    });

    if (!selectedRequest) {
      toast.error('No request selected');
      console.error('[handleAssignWarehouse] Missing selected request');
      return;
    }

    if (!assignForm.warehouseId) {
      toast.error('Please select a warehouse');
      console.error('[handleAssignWarehouse] Missing warehouse ID');
      return;
    }

    const selectedWarehouse = warehouses.find(w => w.id === assignForm.warehouseId);
    console.log('[handleAssignWarehouse] Found warehouse:', selectedWarehouse);
    
    if (!selectedWarehouse) {
      toast.error('Warehouse not found');
      console.error('[handleAssignWarehouse] Warehouse not found in list:', {
        searchingFor: assignForm.warehouseId,
        availableWarehouses: warehouses.map(w => ({ id: w.id, name: w.warehouseName }))
      });
      return;
    }

    if (!selectedWarehouse.warehouseName) {
      toast.error('Warehouse name is missing');
      console.error('[handleAssignWarehouse] Warehouse has no name:', selectedWarehouse);
      return;
    }

    console.log('[handleAssignWarehouse] Calling API with:', {
      requestId: selectedRequest.id,
      warehouseId: assignForm.warehouseId,
      warehouseName: selectedWarehouse.warehouseName,
      notes: assignForm.notes || undefined
    });

    try {
      await assignWarehouseToRequest(
        selectedRequest.id,
        assignForm.warehouseId,
        selectedWarehouse.warehouseName,
        assignForm.notes || undefined
      );

      console.log('[handleAssignWarehouse] Success!');
      toast.success('Warehouse assigned successfully');
      setShowAssignDialog(false);
      setSelectedRequest(null);
      setAssignForm({ warehouseId: '', notes: '' });
      loadRequests();
    } catch (error: any) {
      console.error('[handleAssignWarehouse] Error:', error);
      toast.error(error.message || 'Failed to assign warehouse');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: StockRequest['status']) => {
    switch (status) {
      case 'pending_wm_review':
        return <Clock className="w-4 h-4" />;
      case 'pending_warehouse_acceptance':
        return <Warehouse className="w-4 h-4" />;
      case 'pending_driver_assignment':
        return <Package className="w-4 h-4" />;
      case 'in_transit':
        return <Package className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected_by_warehouse':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: StockRequest['status']) => {
    switch (status) {
      case 'pending_wm_review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'pending_warehouse_acceptance':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending_driver_assignment':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'in_transit':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected_by_warehouse':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: StockRequest['status']) => {
    switch (status) {
      case 'pending_wm_review':
        return 'Pending Your Review';
      case 'pending_warehouse_acceptance':
        return 'Pending Warehouse';
      case 'pending_driver_assignment':
        return 'Assigning Driver';
      case 'in_transit':
        return 'In Transit';
      case 'delivered':
        return 'Delivered';
      case 'rejected_by_warehouse':
        return 'Rejected';
      default:
        return status;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low':
        return 'bg-gray-100 text-gray-800';
      case 'normal':
        return 'bg-blue-100 text-blue-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending_wm_review');
  const assignedRequests = requests.filter(r => r.status !== 'pending_wm_review');

  // Calculate warehouse availability and sort by available capacity
  const getAvailableCapacity = (warehouse: WarehouseInfo) => {
    return warehouse.capacity - warehouse.currentStock;
  };

  const getUtilizationPercent = (warehouse: WarehouseInfo) => {
    return (warehouse.currentStock / warehouse.capacity) * 100;
  };

  const getCapacityStatus = (percent: number) => {
    if (percent < 60) return { color: 'text-green-600', bg: 'bg-green-50', label: 'Good Capacity' };
    if (percent < 85) return { color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Moderate' };
    return { color: 'text-red-600', bg: 'bg-red-50', label: 'Limited' };
  };

  // Sort warehouses by available capacity (highest first)
  const sortedWarehouses = [...warehouses].sort((a, b) => {
    return getAvailableCapacity(b) - getAvailableCapacity(a);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Stock Requests</h2>
          <p className="text-gray-600 mt-1">Review and assign stock requests to warehouses</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadRequests}
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{requests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">{pendingRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Assigned</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">
              {requests.filter(r => r.status === 'pending_warehouse_acceptance' || r.status === 'pending_driver_assignment').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">
              {requests.filter(r => r.status === 'delivered').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Review</CardTitle>
            <CardDescription>New stock requests awaiting your approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${getStatusColor(request.status).split(' ')[0]}`}>
                        {getStatusIcon(request.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="text-gray-900">
                            {request.quantity} kg - Grade {request.grade}
                          </h4>
                          <Badge className={getStatusColor(request.status)}>
                            {getStatusText(request.status)}
                          </Badge>
                          {request.urgencyLevel !== 'normal' && (
                            <Badge className={getUrgencyColor(request.urgencyLevel)}>
                              {request.urgencyLevel.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          From: {request.processingUnitName} • Created: {formatDate(request.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => {
                        setSelectedRequest(request);
                        setShowAssignDialog(true);
                      }}
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Assign Warehouse
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    {request.tobaccoType && (
                      <div>
                        <p className="text-gray-600">Type</p>
                        <p className="text-gray-900">{request.tobaccoType}</p>
                      </div>
                    )}
                    {request.cureType && (
                      <div>
                        <p className="text-gray-600">Cure Type</p>
                        <p className="text-gray-900">{request.cureType}</p>
                      </div>
                    )}
                    {request.varietyType && (
                      <div>
                        <p className="text-gray-600">Variety</p>
                        <p className="text-gray-900">{request.varietyType}</p>
                      </div>
                    )}
                    {request.moistureContent && (
                      <div>
                        <p className="text-gray-600">Moisture</p>
                        <p className="text-gray-900">{request.moistureContent}</p>
                      </div>
                    )}
                  </div>

                  {request.notes && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Notes:</p>
                      <p className="text-sm text-gray-900">{request.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Requests */}
      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
          <CardDescription>Complete history of stock requests</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">No Stock Requests</h3>
              <p>No requests have been sent to you yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${getStatusColor(request.status).split(' ')[0]}`}>
                        {getStatusIcon(request.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="text-gray-900">
                            {request.quantity} kg - Grade {request.grade}
                          </h4>
                          <Badge className={getStatusColor(request.status)}>
                            {getStatusText(request.status)}
                          </Badge>
                          {request.urgencyLevel !== 'normal' && (
                            <Badge className={getUrgencyColor(request.urgencyLevel)}>
                              {request.urgencyLevel.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          From: {request.processingUnitName} • Created: {formatDate(request.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    {request.tobaccoType && (
                      <div>
                        <p className="text-gray-600">Type</p>
                        <p className="text-gray-900">{request.tobaccoType}</p>
                      </div>
                    )}
                    {request.assignedWarehouseName && (
                      <div>
                        <p className="text-gray-600">Assigned Warehouse</p>
                        <p className="text-gray-900">{request.assignedWarehouseName}</p>
                      </div>
                    )}
                    {request.assignedDriverName && (
                      <div>
                        <p className="text-gray-600">Driver</p>
                        <p className="text-gray-900">{request.assignedDriverName}</p>
                      </div>
                    )}
                    {request.vehicleNumber && (
                      <div>
                        <p className="text-gray-600">Vehicle</p>
                        <p className="text-gray-900">{request.vehicleNumber}</p>
                      </div>
                    )}
                  </div>

                  {request.status === 'delivered' && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <div className="text-sm text-green-800">
                        Delivered on {formatDate(request.deliveredAt!)}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Warehouse Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <DialogTitle>Assign Warehouse</DialogTitle>
            <DialogDescription>
              Select a warehouse to fulfill this stock request
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-scroll px-6 py-4" style={{ 
            scrollbarWidth: 'auto',
            scrollbarColor: '#9ca3af #f3f4f6'
          }}>
            {selectedRequest && (
              <div className="space-y-4 pb-4">
                {/* Request Summary */}
                <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                  <h4 className="text-gray-900">Request Details</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Quantity:</span>
                      <span className="ml-2 text-gray-900">{selectedRequest.quantity} kg</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Grade:</span>
                      <span className="ml-2 text-gray-900">{selectedRequest.grade}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">From:</span>
                      <span className="ml-2 text-gray-900">{selectedRequest.processingUnitName}</span>
                    </div>
                    {selectedRequest.urgencyLevel !== 'normal' && (
                      <div>
                        <span className="text-gray-600">Urgency:</span>
                        <Badge className={`ml-2 ${getUrgencyColor(selectedRequest.urgencyLevel)}`}>
                          {selectedRequest.urgencyLevel.toUpperCase()}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                {/* Warehouse Selection */}
                <div className="space-y-2">
                  <Label htmlFor="warehouse">Select Warehouse *</Label>
                  {loadingWarehouses ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                    </div>
                  ) : sortedWarehouses.length === 0 ? (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">No active warehouses available</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        {sortedWarehouses.map((warehouse) => {
                          const percent = getUtilizationPercent(warehouse);
                          const available = getAvailableCapacity(warehouse);
                          const status = getCapacityStatus(percent);
                          const isSelected = assignForm.warehouseId === warehouse.id;
                          
                          return (
                            <button
                              key={warehouse.id}
                              type="button"
                              onClick={() => {
                                console.log('[Warehouse Selection] Clicked:', warehouse.id, warehouse.warehouseName);
                                setAssignForm({ ...assignForm, warehouseId: warehouse.id });
                              }}
                              className={`w-full text-left p-3 rounded-lg border-2 transition-all hover:border-purple-300 ${
                                isSelected 
                                  ? 'border-purple-600 bg-purple-50' 
                                  : 'border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Building2 className="w-4 h-4 text-purple-600" />
                                    <span className="text-gray-900">{warehouse.warehouseName}</span>
                                  </div>
                                  {warehouse.city && warehouse.state && (
                                    <p className="text-xs text-gray-500">
                                      📍 {warehouse.city}, {warehouse.state}
                                    </p>
                                  )}
                                </div>
                                <Badge className={status.bg + ' ' + status.color}>
                                  {status.label}
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="bg-white p-2 rounded border">
                                  <p className="text-gray-500">Available</p>
                                  <p className="text-gray-900">{available.toLocaleString()} kg</p>
                                </div>
                                <div className="bg-white p-2 rounded border">
                                  <p className="text-gray-500">Total Capacity</p>
                                  <p className="text-gray-900">{warehouse.capacity.toLocaleString()} kg</p>
                                </div>
                              </div>
                              
                              <div className="mt-2">
                                <div className="flex items-center justify-between text-xs mb-1">
                                  <span className="text-gray-600">Utilization</span>
                                  <span className={status.color}>{percent.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${
                                      percent < 60 ? 'bg-green-500' : 
                                      percent < 85 ? 'bg-yellow-500' : 
                                      'bg-red-500'
                                    }`}
                                    style={{ width: `${Math.min(percent, 100)}%` }}
                                  />
                                </div>
                              </div>

                              {warehouse.warehouseType && (
                                <div className="mt-2 text-xs">
                                  <Badge variant="outline" className="text-gray-600">
                                    {warehouse.warehouseType}
                                  </Badge>
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      
                      {sortedWarehouses.length > 0 && (
                        <p className="text-xs text-gray-500 mt-2">
                          💡 Warehouses are sorted by available capacity (highest first)
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional instructions..."
                    value={assignForm.notes}
                    onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-white">
            <Button
              variant="outline"
              onClick={() => {
                setShowAssignDialog(false);
                setSelectedRequest(null);
                setAssignForm({ warehouseId: '', notes: '' });
              }}
            >
              Cancel
            </Button>
            <Button
              className="bg-purple-600 hover:bg-purple-700"
              onClick={handleAssignWarehouse}
              disabled={!assignForm.warehouseId || loadingWarehouses}
            >
              {assignForm.warehouseId ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Assign Warehouse
                </>
              ) : (
                'Select Warehouse First'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}