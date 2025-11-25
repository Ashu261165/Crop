import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { 
  Package, 
  Loader2, 
  CheckCircle, 
  Truck,
  MapPin,
  ArrowRight,
  Building2,
  Weight,
  Calendar,
  FileText,
  AlertCircle,
  Navigation,
  Clock
} from 'lucide-react';
import { 
  getDriverStockRequests, 
  completeStockRequestDelivery,
  StockRequest 
} from '../utils/stockRequestApi';

export function DriverStockDeliveries() {
  const [deliveries, setDeliveries] = useState<StockRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState<StockRequest | null>(null);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [actualQuantityDelivered, setActualQuantityDelivered] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadDeliveries();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadDeliveries, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDeliveries = async () => {
    try {
      const requests = await getDriverStockRequests();
      
      // Filter for deliveries assigned to this driver (in_transit or delivered)
      const myDeliveries = requests.filter(req => 
        req.status === 'in_transit' || req.status === 'delivered'
      );
      
      // Sort: in_transit first, then by date
      myDeliveries.sort((a, b) => {
        if (a.status === 'in_transit' && b.status !== 'in_transit') return -1;
        if (a.status !== 'in_transit' && b.status === 'in_transit') return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      
      setDeliveries(myDeliveries);
    } catch (error: any) {
      console.error('[DriverStockDeliveries] Error loading deliveries:', error);
      toast.error('Failed to load deliveries', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (delivery: StockRequest) => {
    setSelectedDelivery(delivery);
    setShowDetailsDialog(true);
  };

  const handleCompleteDelivery = (delivery: StockRequest) => {
    setSelectedDelivery(delivery);
    setActualQuantityDelivered(delivery.quantity.toString());
    setShowCompleteDialog(true);
  };

  const submitCompleteDelivery = async () => {
    if (!selectedDelivery) return;

    const qty = parseFloat(actualQuantityDelivered);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    if (qty > selectedDelivery.quantity) {
      toast.error('Delivered quantity cannot exceed requested quantity');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('[DriverStockDeliveries] Completing delivery:', {
        requestId: selectedDelivery.id,
        deliveryNotes,
        actualQuantityDelivered: qty,
      });

      await completeStockRequestDelivery(
        selectedDelivery.id,
        deliveryNotes,
        qty
      );

      console.log('[DriverStockDeliveries] Delivery completed successfully');

      toast.success('Delivery completed successfully!', {
        description: `${qty} kg delivered to ${selectedDelivery.processingUnitName}`,
      });

      // Reset form
      setDeliveryNotes('');
      setActualQuantityDelivered('');
      setShowCompleteDialog(false);
      setSelectedDelivery(null);

      // Reload deliveries
      await loadDeliveries();
    } catch (error: any) {
      console.error('[DriverStockDeliveries] Error completing delivery:', error);
      toast.error('Failed to complete delivery', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_transit':
        return <Badge className="bg-blue-500">In Transit</Badge>;
      case 'delivered':
        return <Badge className="bg-green-500">Delivered</Badge>;
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
    }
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

  const activeDeliveries = deliveries.filter(d => d.status === 'in_transit');
  const completedDeliveries = deliveries.filter(d => d.status === 'delivered');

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
      {/* Header */}
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Truck className="w-6 h-6 text-blue-600" />
            My Stock Deliveries
            {activeDeliveries.length > 0 && (
              <Badge className="bg-blue-500 text-white">
                {activeDeliveries.length} Active
              </Badge>
            )}
          </CardTitle>
          <CardDescription className="text-blue-700">
            Manage deliveries from warehouses to processing units
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Active Deliveries */}
      {activeDeliveries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-600" />
              Active Deliveries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {activeDeliveries.map((delivery) => (
                  <div
                    key={delivery.id}
                    className="border-2 border-blue-300 rounded-lg p-4 bg-blue-50 shadow-md"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            Delivery #{delivery.id.slice(0, 8)}
                          </h3>
                          {getStatusBadge(delivery.status)}
                        </div>
                        
                        {/* Route */}
                        <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                          <Building2 className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{delivery.assignedWarehouseName}</span>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                          <MapPin className="w-4 h-4 text-green-600" />
                          <span className="font-medium">{delivery.processingUnitName}</span>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-2 mt-3 p-3 bg-white rounded border">
                          <div>
                            <p className="text-xs text-gray-600">Quantity</p>
                            <p className="font-bold text-blue-600">{delivery.quantity.toLocaleString()} kg</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Type & Grade</p>
                            <p className="font-medium text-sm">{delivery.tobaccoType} • {delivery.grade}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Vehicle</p>
                            <p className="font-medium text-sm">{delivery.vehicleNumber}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Est. Delivery</p>
                            <p className="font-medium text-sm">
                              {delivery.estimatedDeliveryDate 
                                ? new Date(delivery.estimatedDeliveryDate).toLocaleDateString()
                                : 'Not set'
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Button
                        onClick={() => handleCompleteDelivery(delivery)}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        size="sm"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Complete Delivery
                      </Button>
                      <Button
                        onClick={() => handleViewDetails(delivery)}
                        variant="outline"
                        size="sm"
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Completed Deliveries */}
      {completedDeliveries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Completed Deliveries ({completedDeliveries.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-2">
                {completedDeliveries.map((delivery) => (
                  <div
                    key={delivery.id}
                    className="border rounded-lg p-3 bg-gray-50 hover:bg-gray-100 cursor-pointer transition"
                    onClick={() => handleViewDetails(delivery)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm">
                            {delivery.assignedWarehouseName} → {delivery.processingUnitName}
                          </p>
                          {getStatusBadge(delivery.status)}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-600">
                          <span>{delivery.quantity.toLocaleString()} kg</span>
                          <span>•</span>
                          <span>{delivery.tobaccoType}</span>
                          <span>•</span>
                          <span>Delivered: {formatDate(delivery.deliveredAt)}</span>
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {deliveries.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No deliveries assigned yet</p>
              <p className="text-sm text-gray-500 mt-2">
                Accept shipment notifications to start delivering
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Complete Delivery Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Complete Delivery
            </DialogTitle>
            <DialogDescription>
              Confirm delivery completion and provide details
            </DialogDescription>
          </DialogHeader>

          {selectedDelivery && (
            <div className="space-y-4 py-4">
              {/* Delivery Summary */}
              <Card className="border-2 border-green-200 bg-green-50">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">From Warehouse</span>
                      <span className="font-semibold text-green-900">
                        {selectedDelivery.assignedWarehouseName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">To Processing Unit</span>
                      <span className="font-semibold text-green-900">
                        {selectedDelivery.processingUnitName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <span className="text-sm text-green-700">Requested Quantity</span>
                      <span className="font-bold text-green-900">
                        {selectedDelivery.quantity.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-green-700">Tobacco Type</span>
                      <span className="font-semibold text-green-900">
                        {selectedDelivery.tobaccoType} (Grade {selectedDelivery.grade})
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
                    max={selectedDelivery.quantity}
                    step="0.01"
                    required
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maximum: {selectedDelivery.quantity} kg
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

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCompleteDialog(false);
                setDeliveryNotes('');
                setActualQuantityDelivered('');
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={submitCompleteDelivery}
              disabled={isSubmitting || !actualQuantityDelivered}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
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

      {/* View Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Delivery Details</DialogTitle>
            <DialogDescription>Complete information about this delivery</DialogDescription>
          </DialogHeader>

          {selectedDelivery && (
            <div className="space-y-4 py-4">
              {/* Status and ID */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Delivery ID</p>
                  <p className="font-mono font-medium">{selectedDelivery.id}</p>
                </div>
                <div>
                  {getStatusBadge(selectedDelivery.status)}
                </div>
              </div>

              {/* Route Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Route Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">Origin Warehouse</p>
                      <p className="font-semibold">{selectedDelivery.assignedWarehouseName}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    <ArrowRight className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded">
                    <MapPin className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-xs text-gray-600">Destination Processing Unit</p>
                      <p className="font-semibold">{selectedDelivery.processingUnitName}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipment Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Shipment Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Quantity</p>
                      <p className="font-bold text-lg">{selectedDelivery.quantity.toLocaleString()} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Tobacco Type</p>
                      <p className="font-semibold">{selectedDelivery.tobaccoType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Grade</p>
                      <p className="font-semibold">{selectedDelivery.grade}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Vehicle Number</p>
                      <p className="font-semibold">{selectedDelivery.vehicleNumber}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-gray-400 mt-1" />
                      <div>
                        <p className="text-xs text-gray-600">Created</p>
                        <p className="text-sm font-medium">{formatDate(selectedDelivery.createdAt)}</p>
                      </div>
                    </div>
                    {selectedDelivery.driverAssignedAt && (
                      <div className="flex items-start gap-3">
                        <Truck className="w-4 h-4 text-blue-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Accepted by Driver</p>
                          <p className="text-sm font-medium">{formatDate(selectedDelivery.driverAssignedAt)}</p>
                        </div>
                      </div>
                    )}
                    {selectedDelivery.estimatedDeliveryDate && (
                      <div className="flex items-start gap-3">
                        <Calendar className="w-4 h-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Estimated Delivery</p>
                          <p className="text-sm font-medium">
                            {new Date(selectedDelivery.estimatedDeliveryDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                    {selectedDelivery.deliveredAt && (
                      <div className="flex items-start gap-3">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Delivered</p>
                          <p className="text-sm font-medium">{formatDate(selectedDelivery.deliveredAt)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Notes */}
              {selectedDelivery.deliveryNotes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Delivery Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {selectedDelivery.deliveryNotes}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Actual Quantity Delivered */}
              {selectedDelivery.actualQuantityDelivered && selectedDelivery.status === 'delivered' && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-700">Actual Quantity Delivered</span>
                    <span className="font-bold text-green-900">
                      {selectedDelivery.actualQuantityDelivered.toLocaleString()} kg
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedDelivery?.status === 'in_transit' && (
              <Button
                onClick={() => {
                  setShowDetailsDialog(false);
                  handleCompleteDelivery(selectedDelivery);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete This Delivery
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
