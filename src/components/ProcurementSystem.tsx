import React, { useState, useEffect } from 'react';
import { Bell, Package, Truck, CheckCircle, XCircle, Clock, MapPin, User, Phone, Calendar, Weight, DollarSign, FileText, AlertCircle, RefreshCw, Search, Check, ChevronsUpDown, Warehouse, Building2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface ProcurementRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  location: string;
  tobaccoType: string;
  estimatedWeight: number;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  batchId?: string;
}

interface Batch {
  id: string;
  batchId: string;
  procurementRequestId: string;
  technicianId: string;
  technicianName: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  tobaccoType: string;
  weight: number;
  pricePerKg: number;
  totalAmount: number;
  gradeQuality: string;
  moistureContent: number | null;
  pickupLocation: string;
  destination: string;
  notes: string;
  status: string;
  createdAt: string;
  procuredAt: string;
  updatedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  assignment?: BatchAssignment;
  warehouseName?: string;
  warehouseId?: string;
}

interface BatchAssignment {
  batchId: string;
  batchNumber: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  scheduledPickupTime: string;
  status: string;
  assignedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  receiverName?: string;
}

interface ProcurementSystemProps {
  userRole: string;
  userId: string;
  userName: string;
  onTrackBatch?: (batchId: string) => void;
}

export function ProcurementSystem({ userRole, userId, userName, onTrackBatch }: ProcurementSystemProps) {
  const [requests, setRequests] = useState<ProcurementRequest[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [showProcureDialog, setShowProcureDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showDeliveryDialog, setShowDeliveryDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ProcurementRequest | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [openWarehouseSearch, setOpenWarehouseSearch] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<any | null>(null);

  // Form states
  const [requestForm, setRequestForm] = useState({
    location: '',
    tobaccoType: '',
    estimatedWeight: '',
    description: ''
  });

  const [procureForm, setProcureForm] = useState({
    weight: '',
    pricePerKg: '',
    gradeQuality: '',
    moistureContent: '',
    destination: '',
    notes: ''
  });

  const [assignForm, setAssignForm] = useState({
    scheduledPickupTime: '',
    vehicleNumber: ''
  });

  const [deliveryForm, setDeliveryForm] = useState({
    receiverName: '',
    deliveryNotes: ''
  });

  useEffect(() => {
    loadData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      // Clear warehouses first to avoid showing stale data
      setWarehouses([]);
      
      const [requestsData, batchesData, warehousesData] = await Promise.all([
        apiRequest('/procurement-requests').catch((err) => {
          console.error('Error loading procurement requests:', err);
          return { requests: [] };
        }),
        apiRequest('/batches').catch((err) => {
          console.error('Error loading batches:', err);
          return { batches: [] };
        }),
        apiRequest('/warehouses').catch((err) => {
          console.error('Error loading warehouses:', err);
          return { warehouses: [] };
        })
      ]);

      setRequests(requestsData.requests || []);
      setBatches(batchesData.batches || []);
      
      // Filter warehouses to only show active ones (extra safety)
      const activeWarehouses = (warehousesData.warehouses || []).filter(w => 
        w.status === 'active' || !w.status
      );
      
      setWarehouses(activeWarehouses);
      
      // Debug logging to see what warehouses are being loaded
      console.log('[ProcurementSystem] Total warehouses from API:', warehousesData.warehouses?.length || 0);
      console.log('[ProcurementSystem] Active warehouses:', activeWarehouses.length);
      console.log('[ProcurementSystem] Warehouse details:', activeWarehouses.map(w => ({
        id: w.id,
        name: w.warehouseName,
        status: w.status
      })));
    } catch (error: any) {
      console.error('Error loading procurement data:', error);
      // Only show error toast if it's not an auth error (user will see login page)
      if (!error?.message?.includes('Unauthorized') && !error?.message?.includes('session')) {
        toast.error('Failed to load procurement data');
      }
    } finally {
      setLoading(false);
    }
  };

  // Refresh warehouses only (useful when opening procurement dialog)
  const refreshWarehouses = async () => {
    try {
      console.log('[ProcurementSystem] Refreshing warehouses...');
      const warehousesData = await apiRequest('/warehouses');
      
      // Filter warehouses to only show active ones
      const activeWarehouses = (warehousesData.warehouses || []).filter(w => 
        w.status === 'active' || !w.status
      );
      
      setWarehouses(activeWarehouses);
      
      console.log('[ProcurementSystem] Warehouses refreshed. Active warehouses:', activeWarehouses.length);
      console.log('[ProcurementSystem] Warehouse list:', activeWarehouses.map(w => w.warehouseName));
    } catch (error: any) {
      console.error('[ProcurementSystem] Error refreshing warehouses:', error);
    }
  };

  const createProcurementRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submitting) return;
    
    setSubmitting(true);
    try {
      await apiRequest('/procurement-request', {
        method: 'POST',
        body: JSON.stringify(requestForm)
      });

      toast.success('Procurement request submitted successfully!');
      setShowRequestDialog(false);
      setRequestForm({
        location: '',
        tobaccoType: '',
        estimatedWeight: '',
        description: ''
      });
      loadData();
    } catch (error: any) {
      console.error('Error creating procurement request:', error);
      toast.error(error.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const procureBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRequest) return;

    try {
      const data = await apiRequest('/procure-batch', {
        method: 'POST',
        body: JSON.stringify({
          requestId: selectedRequest.id,
          ...procureForm
        })
      });

      toast.success(`Batch created successfully! Batch ID: ${data.batch.batchId}`);
      setShowProcureDialog(false);
      setProcureForm({
        weight: '',
        pricePerKg: '',
        gradeQuality: '',
        moistureContent: '',
        destination: '',
        notes: ''
      });
      setSelectedRequest(null);
      setSelectedWarehouse(null);
      loadData();
    } catch (error: any) {
      console.error('Error procuring batch:', error);
      toast.error(error.message || 'Failed to procure batch');
    }
  };

  const assignDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedBatch) return;

    try {
      await apiRequest(`/batches/${selectedBatch.id}/assign`, {
        method: 'POST',
        body: JSON.stringify(assignForm)
      });

      toast.success('Delivery accepted successfully!');
      setShowAssignDialog(false);
      setSelectedBatch(null);
      setAssignForm({
        scheduledPickupTime: '',
        vehicleNumber: ''
      });
      loadData();
    } catch (error: any) {
      console.error('Error accepting delivery:', error);
      toast.error(error.message || 'Failed to accept delivery');
    }
  };

  const confirmPickup = async (batchId: string) => {
    try {
      await apiRequest(`/batches/${batchId}/pickup`, {
        method: 'POST'
      });

      toast.success('Pickup confirmed! Batch is now in transit');
      loadData();
    } catch (error: any) {
      console.error('Error confirming pickup:', error);
      toast.error(error.message || 'Failed to confirm pickup');
    }
  };

  const completeDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedBatch) return;

    try {
      await apiRequest(`/batches/${selectedBatch.id}/deliver`, {
        method: 'POST',
        body: JSON.stringify(deliveryForm)
      });

      toast.success('Delivery completed successfully!');
      setShowDeliveryDialog(false);
      setSelectedBatch(null);
      setDeliveryForm({
        receiverName: '',
        deliveryNotes: ''
      });
      loadData();
    } catch (error: any) {
      console.error('Error completing delivery:', error);
      toast.error(error.message || 'Failed to complete delivery');
    }
  };

  const cancelAssignment = async (batchId: string, reason: string) => {
    try {
      await apiRequest(`/batches/${batchId}/cancel-assignment`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });

      toast.success('Assignment cancelled successfully');
      loadData();
    } catch (error: any) {
      console.error('Error cancelling assignment:', error);
      toast.error(error.message || 'Failed to cancel assignment');
    }
  };

  const clearProcurementRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to clear this procurement request? This action cannot be undone.')) {
      return;
    }

    try {
      await apiRequest(`/procurement-request/${requestId}`, {
        method: 'DELETE'
      });

      toast.success('Procurement request cleared successfully');
      loadData();
    } catch (error: any) {
      console.error('Error clearing procurement request:', error);
      toast.error(error.message || 'Failed to clear procurement request');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      pending: { label: 'Pending', variant: 'outline' },
      procured: { label: 'Procured', variant: 'secondary' },
      ready_for_shipment: { label: 'Ready for Shipment', variant: 'default' },
      assigned: { label: 'Assigned', variant: 'default' },
      picked_up: { label: 'Picked Up', variant: 'default' },
      in_transit: { label: 'In Transit', variant: 'default' },
      delivered: { label: 'Delivered', variant: 'secondary' },
      cancelled: { label: 'Cancelled', variant: 'destructive' }
    };

    const config = statusConfig[status] || { label: status, variant: 'outline' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading procurement data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="flex items-center gap-2">
            <Package className="h-6 w-6" />
            Procurement & Shipment Tracking
          </h2>
          <p className="text-gray-600 mt-1">
            Track tobacco procurement and deliveries
          </p>
        </div>
        {userRole === 'farmer' && (
          <Button onClick={() => setShowRequestDialog(true)}>
            <Package className="h-4 w-4 mr-2" />
            New Procurement Request
          </Button>
        )}
      </div>

      <Tabs defaultValue="batches" className="w-full">
        <TabsList>
          {(userRole === 'farmer' || userRole === 'technician' || userRole === 'admin') && (
            <TabsTrigger value="requests">
              Procurement Requests ({requests.length})
            </TabsTrigger>
          )}
          <TabsTrigger value="batches">
            Batches ({batches.length})
          </TabsTrigger>
        </TabsList>

        {/* Procurement Requests Tab */}
        {(userRole === 'farmer' || userRole === 'technician' || userRole === 'admin') && (
          <TabsContent value="requests" className="space-y-4">
            {requests.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No procurement requests yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {requests.map((request) => (
                  <Card key={request.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            {request.farmerName}
                          </CardTitle>
                          <CardDescription>{request.tobaccoType}</CardDescription>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span>{request.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Weight className="h-4 w-4 text-gray-500" />
                        <span>{request.estimatedWeight} kg (estimated)</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span>{request.farmerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                      </div>
                      {request.description && (
                        <div className="pt-2 border-t">
                          <p className="text-sm text-gray-600">{request.description}</p>
                        </div>
                      )}
                      {userRole === 'technician' && request.status === 'pending' && (
                        <Button 
                          className="w-full mt-4" 
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowProcureDialog(true);
                            // Refresh warehouses to get latest data
                            refreshWarehouses();
                          }}
                        >
                          <Package className="h-4 w-4 mr-2" />
                          Procure Tobacco
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        )}

        {/* Batches Tab */}
        <TabsContent value="batches" className="space-y-4">
          {batches.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No batches yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {batches.map((batch) => (
                <Card key={batch.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Package className="h-5 w-5" />
                          {batch.batchId}
                        </CardTitle>
                        <CardDescription>{batch.tobaccoType} - Grade: {batch.gradeQuality}</CardDescription>
                      </div>
                      {getStatusBadge(batch.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Batch Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Weight</p>
                        <p>{batch.weight} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Price/kg</p>
                        <p>₹{batch.pricePerKg}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Total Amount</p>
                        <p>₹{batch.totalAmount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Procured On</p>
                        <p>{new Date(batch.procuredAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Location Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Pickup Location</p>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span>{batch.pickupLocation}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Destination</p>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span>{batch.destination}</span>
                        </div>
                      </div>
                    </div>

                    {/* Warehouse Information */}
                    {batch.warehouseName && (
                      <div className="pt-4 border-t">
                        <p className="text-sm text-gray-500 mb-1">Linked Warehouse</p>
                        <div className="flex items-center gap-2 p-2 bg-purple-50 border border-purple-200 rounded">
                          <Package className="h-4 w-4 text-purple-600" />
                          <span className="font-medium text-purple-900">{batch.warehouseName}</span>
                          {batch.status === 'delivered' && (
                            <Badge className="bg-green-500 ml-auto">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Stock Added
                            </Badge>
                          )}
                          {batch.status !== 'delivered' && (
                            <Badge className="bg-blue-500 ml-auto">
                              Auto Stock Update on Delivery
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* People Involved */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Farmer</p>
                        <p>{batch.farmerName}</p>
                        <p className="text-sm text-gray-600">{batch.farmerPhone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Technician</p>
                        <p>{batch.technicianName}</p>
                      </div>
                      {batch.assignment && (
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Driver</p>
                          <p>{batch.assignment.driverName}</p>
                          <p className="text-sm text-gray-600">{batch.assignment.driverPhone}</p>
                          {batch.assignment.vehicleNumber && (
                            <p className="text-sm text-gray-600">Vehicle: {batch.assignment.vehicleNumber}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Assignment Details */}
                    {batch.assignment && (
                      <div className="pt-4 border-t space-y-2">
                        <h4 className="flex items-center gap-2">
                          <Truck className="h-4 w-4" />
                          Delivery Status
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          {batch.assignment.scheduledPickupTime && (
                            <div>
                              <p className="text-gray-500">Scheduled Pickup</p>
                              <p>{new Date(batch.assignment.scheduledPickupTime).toLocaleString()}</p>
                            </div>
                          )}
                          {batch.assignment.pickedUpAt && (
                            <div>
                              <p className="text-gray-500">Picked Up At</p>
                              <p>{new Date(batch.assignment.pickedUpAt).toLocaleString()}</p>
                            </div>
                          )}
                          {batch.assignment.deliveredAt && (
                            <div>
                              <p className="text-gray-500">Delivered At</p>
                              <p>{new Date(batch.assignment.deliveredAt).toLocaleString()}</p>
                            </div>
                          )}
                        </div>
                        {batch.assignment.deliveryNotes && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-500">Delivery Notes</p>
                            <p className="text-sm">{batch.assignment.deliveryNotes}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-4 border-t flex flex-wrap gap-2">
                      {/* Driver Actions */}
                      {userRole === 'driver' && batch.status === 'ready_for_shipment' && (
                        <Button 
                          onClick={() => {
                            setSelectedBatch(batch);
                            setShowAssignDialog(true);
                          }}
                        >
                          <Truck className="h-4 w-4 mr-2" />
                          Accept Delivery
                        </Button>
                      )}
                      
                      {userRole === 'driver' && 
                       batch.assignment?.driverId === userId && 
                       batch.status === 'assigned' && (
                        <>
                          <Button onClick={() => confirmPickup(batch.id)}>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Confirm Pickup
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => cancelAssignment(batch.id, 'Driver cancelled')}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Cancel Assignment
                          </Button>
                        </>
                      )}
                      
                      {userRole === 'driver' && 
                       batch.assignment?.driverId === userId && 
                       batch.status === 'in_transit' && (
                        <Button 
                          onClick={() => {
                            setSelectedBatch(batch);
                            setShowDeliveryDialog(true);
                          }}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Complete Delivery
                        </Button>
                      )}

                      {/* Track Button - Available for Farmer, Technician, Admin when in transit */}
                      {(userRole === 'farmer' || userRole === 'technician' || userRole === 'admin') && 
                       (batch.status === 'in_transit' || batch.status === 'picked_up') && 
                       onTrackBatch && (
                        <Button 
                          variant="outline"
                          onClick={() => onTrackBatch(batch.id)}
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          Track It
                        </Button>
                      )}

                      {/* Admin - Cancel Assignment */}
                      {userRole === 'admin' && 
                       batch.assignment && 
                       batch.status !== 'delivered' && 
                       batch.status !== 'cancelled' && (
                        <Button 
                          variant="destructive"
                          onClick={() => cancelAssignment(batch.id, 'Admin cancelled')}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Cancel Assignment
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Procurement Request Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New Procurement Request</DialogTitle>
            <DialogDescription>
              Request tobacco procurement from technicians
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={createProcurementRequest} className="space-y-4">
            <div>
              <Label htmlFor="location">Field Location *</Label>
              <Input
                id="location"
                value={requestForm.location}
                onChange={(e) => setRequestForm({ ...requestForm, location: e.target.value })}
                placeholder="e.g., North Field, Plot 5"
                required
              />
            </div>
            <div>
              <Label htmlFor="tobaccoType">Tobacco Type *</Label>
              <Select
                value={requestForm.tobaccoType}
                onValueChange={(value) => setRequestForm({ ...requestForm, tobaccoType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tobacco type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Virginia">Virginia</SelectItem>
                  <SelectItem value="Burley">Burley</SelectItem>
                  <SelectItem value="Oriental">Oriental</SelectItem>
                  <SelectItem value="Flue-Cured">Flue-Cured</SelectItem>
                  <SelectItem value="Dark Air-Cured">Dark Air-Cured</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="estimatedWeight">Estimated Weight (kg) *</Label>
              <Input
                id="estimatedWeight"
                type="number"
                step="0.01"
                value={requestForm.estimatedWeight}
                onChange={(e) => setRequestForm({ ...requestForm, estimatedWeight: e.target.value })}
                placeholder="e.g., 500"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">Additional Notes (Optional)</Label>
              <Textarea
                id="description"
                value={requestForm.description}
                onChange={(e) => setRequestForm({ ...requestForm, description: e.target.value })}
                placeholder="Any special instructions or notes..."
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">Submit Request</Button>
              <Button type="button" variant="outline" onClick={() => setShowRequestDialog(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Procure Batch Dialog */}
      <Dialog open={showProcureDialog} onOpenChange={(open) => {
        setShowProcureDialog(open);
        if (!open) {
          setSelectedWarehouse(null);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Procure Tobacco Batch</DialogTitle>
            <DialogDescription>
              Record procurement details for {selectedRequest?.farmerName}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(90vh-120px)] pr-4">
            <form onSubmit={procureBatch} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="weight">Actual Weight (kg) *</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.01"
                  value={procureForm.weight}
                  onChange={(e) => setProcureForm({ ...procureForm, weight: e.target.value })}
                  placeholder={selectedRequest?.estimatedWeight.toString()}
                  required
                />
              </div>
              <div>
                <Label htmlFor="pricePerKg">Price per kg (₹) *</Label>
                <Input
                  id="pricePerKg"
                  type="number"
                  step="0.01"
                  value={procureForm.pricePerKg}
                  onChange={(e) => setProcureForm({ ...procureForm, pricePerKg: e.target.value })}
                  placeholder="e.g., 150"
                  required
                />
              </div>
            </div>
            {procureForm.weight && procureForm.pricePerKg && (
              <div className="p-3 bg-green-50 border border-green-200 rounded">
                <p className="text-sm">
                  <strong>Total Amount:</strong> ₹{(parseFloat(procureForm.weight) * parseFloat(procureForm.pricePerKg)).toFixed(2)}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="gradeQuality">Grade/Quality *</Label>
                <Select
                  value={procureForm.gradeQuality}
                  onValueChange={(value) => setProcureForm({ ...procureForm, gradeQuality: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Grade A (Premium)</SelectItem>
                    <SelectItem value="B">Grade B (Standard)</SelectItem>
                    <SelectItem value="C">Grade C (Economy)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="moistureContent">Moisture Content (%)</Label>
                <Input
                  id="moistureContent"
                  type="number"
                  step="0.1"
                  value={procureForm.moistureContent}
                  onChange={(e) => setProcureForm({ ...procureForm, moistureContent: e.target.value })}
                  placeholder="e.g., 12.5"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="destination">Destination Warehouse *</Label>
              <Popover open={openWarehouseSearch} onOpenChange={setOpenWarehouseSearch}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openWarehouseSearch}
                    className="w-full justify-between"
                  >
                    {selectedWarehouse ? (
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-purple-600" />
                        <span>{selectedWarehouse.warehouseName}</span>
                      </div>
                    ) : (
                      <span className="text-gray-500">Search and select warehouse...</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[500px] p-0" align="start">
                  <Command>
                    <div className="flex items-center border-b px-3">
                      <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                      <CommandInput placeholder="Search warehouse by name or location..." className="border-0" />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          refreshWarehouses();
                          toast.success('Warehouses refreshed');
                        }}
                        className="shrink-0"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                    <CommandList>
                      <CommandEmpty>
                        <div className="p-4 text-center">
                          <p className="text-sm text-gray-500 mb-2">No warehouses found.</p>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => refreshWarehouses()}
                          >
                            <RefreshCw className="h-3 w-3 mr-2" />
                            Refresh
                          </Button>
                        </div>
                      </CommandEmpty>
                      <CommandGroup heading="Available Warehouses">
                        {warehouses.length === 0 ? (
                          <div className="p-4 text-center text-sm text-gray-500">
                            No warehouses available. Please contact admin.
                          </div>
                        ) : (
                          warehouses.map((warehouse) => (
                            <CommandItem
                              key={warehouse.id}
                              value={`${warehouse.warehouseName} ${warehouse.city || ''} ${warehouse.state || ''}`}
                              onSelect={() => {
                                setSelectedWarehouse(warehouse);
                                setProcureForm({ 
                                  ...procureForm, 
                                  destination: warehouse.warehouseName 
                                });
                                setOpenWarehouseSearch(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  selectedWarehouse?.id === warehouse.id
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                              />
                              <div className="flex flex-col flex-1">
                                <div className="flex items-center gap-2">
                                  <Building2 className="h-4 w-4 text-purple-600" />
                                  <span className="font-medium">{warehouse.warehouseName}</span>
                                  <Badge variant="outline" className="ml-auto text-xs">
                                    {warehouse.currentStockKg || 0} / {warehouse.maxCapacityKg || 0} kg
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                                  <MapPin className="h-3 w-3" />
                                  <span>{warehouse.city || warehouse.fullAddress || 'Location not set'}</span>
                                </div>
                              </div>
                            </CommandItem>
                          ))
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedWarehouse && (
                <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Warehouse className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-purple-900">{selectedWarehouse.warehouseName}</p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedWarehouse(null);
                            setProcureForm({ ...procureForm, destination: '' });
                          }}
                          className="h-6 text-purple-600 hover:text-purple-700"
                        >
                          Change
                        </Button>
                      </div>
                      <p className="text-sm text-purple-700">
                        <MapPin className="h-3 w-3 inline mr-1" />
                        {selectedWarehouse.location}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-purple-600">
                        <span>Current Stock: {selectedWarehouse.currentStock || 0} kg</span>
                        <span>•</span>
                        <span>Capacity: {selectedWarehouse.maxCapacity} kg</span>
                        <span>•</span>
                        <span>Available: {(selectedWarehouse.maxCapacity - (selectedWarehouse.currentStock || 0))} kg</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="notes">Processing Notes</Label>
              <Textarea
                id="notes"
                value={procureForm.notes}
                onChange={(e) => setProcureForm({ ...procureForm, notes: e.target.value })}
                placeholder="Any observations or special notes..."
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">Create Batch</Button>
              <Button type="button" variant="outline" onClick={() => setShowProcureDialog(false)}>
                Cancel
              </Button>
            </div>
          </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Assign Driver Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept Delivery</DialogTitle>
            <DialogDescription>
              Batch: {selectedBatch?.batchId}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={assignDriver} className="space-y-4">
            <div>
              <Label htmlFor="scheduledPickupTime">Scheduled Pickup Time *</Label>
              <Input
                id="scheduledPickupTime"
                type="datetime-local"
                value={assignForm.scheduledPickupTime}
                onChange={(e) => setAssignForm({ ...assignForm, scheduledPickupTime: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="vehicleNumber">Vehicle Number</Label>
              <Input
                id="vehicleNumber"
                value={assignForm.vehicleNumber}
                onChange={(e) => setAssignForm({ ...assignForm, vehicleNumber: e.target.value })}
                placeholder="e.g., KA-01-AB-1234"
              />
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm">
                <strong>Pickup Location:</strong> {selectedBatch?.pickupLocation}<br />
                <strong>Destination:</strong> {selectedBatch?.destination}<br />
                <strong>Weight:</strong> {selectedBatch?.weight} kg
              </p>
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">Accept Delivery</Button>
              <Button type="button" variant="outline" onClick={() => setShowAssignDialog(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Complete Delivery Dialog */}
      <Dialog open={showDeliveryDialog} onOpenChange={setShowDeliveryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Delivery</DialogTitle>
            <DialogDescription>
              Batch: {selectedBatch?.batchId}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={completeDelivery} className="space-y-4">
            <div>
              <Label htmlFor="receiverName">Receiver Name *</Label>
              <Input
                id="receiverName"
                value={deliveryForm.receiverName}
                onChange={(e) => setDeliveryForm({ ...deliveryForm, receiverName: e.target.value })}
                placeholder="Name of person who received the delivery"
                required
              />
            </div>
            <div>
              <Label htmlFor="deliveryNotes">Delivery Notes</Label>
              <Textarea
                id="deliveryNotes"
                value={deliveryForm.deliveryNotes}
                onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryNotes: e.target.value })}
                placeholder="Any delivery observations or notes..."
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">
                <CheckCircle className="h-4 w-4 mr-2" />
                Complete Delivery
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowDeliveryDialog(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
