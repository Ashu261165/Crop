import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { 
  Package, 
  Loader2, 
  CheckCircle, 
  Truck,
  ArrowRight,
  Building2,
  MapPin,
  Calendar,
  Weight,
  AlertCircle,
  FileText,
  User,
  Clock,
  ChevronLeft
} from 'lucide-react';
import { getWarehouseStockRequests, type StockRequest } from '../utils/stockRequestApi';
import { apiCall } from '../utils/api';

interface WarehouseCreateShipmentProps {
  requestId?: string;
  onBack?: () => void;
  onShipmentCreated?: () => void;
}

interface Driver {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  licenseNumber?: string;
  vehicleNumber?: string;
  vehicleType?: string;
}

export function WarehouseCreateShipment({ requestId, onBack, onShipmentCreated }: WarehouseCreateShipmentProps) {
  const [stockRequests, setStockRequests] = useState<StockRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<StockRequest | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  const [shipmentNotes, setShipmentNotes] = useState('');
  const [packingDetails, setPackingDetails] = useState('');

  useEffect(() => {
    loadData();
  }, [requestId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load stock requests that are pending driver assignment
      const requests = await getWarehouseStockRequests();
      const pendingDriverRequests = requests.filter(
        r => r.status === 'pending_driver_assignment'
      );
      setStockRequests(pendingDriverRequests);

      // If requestId is provided, select that request
      if (requestId) {
        const request = pendingDriverRequests.find(r => r.id === requestId);
        if (request) {
          setSelectedRequest(request);
        }
      }

      // Load available drivers
      await loadDrivers();
    } catch (error: any) {
      console.error('[WarehouseCreateShipment] Error loading data:', error);
      toast.error('Failed to load data', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadDrivers = async () => {
    try {
      const response = await apiCall('/warehouse/available-drivers', {}, true);
      console.log('[WarehouseCreateShipment] Available drivers:', response.drivers);
      setDrivers(response.drivers || []);
    } catch (error: any) {
      console.error('[WarehouseCreateShipment] Error loading drivers:', error);
      // Don't show error toast as this is not critical
      setDrivers([]);
    }
  };

  const handleDriverChange = (driverId: string) => {
    setSelectedDriverId(driverId);
    const driver = drivers.find(d => d.id === driverId);
    if (driver && driver.vehicleNumber) {
      setVehicleNumber(driver.vehicleNumber);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRequest) {
      toast.error('No request selected');
      return;
    }

    if (!selectedDriverId) {
      toast.error('Please select a driver');
      return;
    }

    if (!vehicleNumber.trim()) {
      toast.error('Please enter vehicle number');
      return;
    }

    if (!estimatedDeliveryDate) {
      toast.error('Please select estimated delivery date');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('[WarehouseCreateShipment] Creating shipment:', {
        requestId: selectedRequest.id,
        driverId: selectedDriverId,
        vehicleNumber,
        estimatedDeliveryDate,
        shipmentNotes,
        packingDetails,
      });

      const response = await apiCall(`/warehouse/stock-requests/${selectedRequest.id}/create-shipment`, {
        method: 'POST',
        body: JSON.stringify({
          driverId: selectedDriverId,
          vehicleNumber: vehicleNumber.trim(),
          estimatedDeliveryDate,
          shipmentNotes: shipmentNotes.trim() || undefined,
          packingDetails: packingDetails.trim() || undefined,
        }),
      }, true);

      console.log('[WarehouseCreateShipment] Shipment created:', response);

      toast.success('Shipment created successfully', {
        description: 'The driver has been notified and can now begin transit',
      });

      // Reset form
      setSelectedRequest(null);
      setSelectedDriverId('');
      setVehicleNumber('');
      setEstimatedDeliveryDate('');
      setShipmentNotes('');
      setPackingDetails('');

      // Reload data
      await loadData();

      // Callback
      if (onShipmentCreated) {
        onShipmentCreated();
      }
    } catch (error: any) {
      console.error('[WarehouseCreateShipment] Error creating shipment:', error);
      toast.error('Failed to create shipment', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsSubmitting(false);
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
        minute: '2-digit',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900 flex items-center gap-3">
            <Package className="w-7 h-7 text-cyan-600" />
            Create Shipment
          </h2>
          <p className="text-gray-600 mt-1">
            Prepare and assign driver for stock delivery to processing unit
          </p>
        </div>
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Stock Requests
          </Button>
        )}
      </div>

      {/* Request Selection */}
      {!selectedRequest && (
        <Card>
          <CardHeader>
            <CardTitle>Select Stock Request</CardTitle>
            <CardDescription>
              Choose a request that has been accepted and is ready for shipment
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stockRequests.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No requests pending driver assignment</p>
                <p className="text-sm text-gray-500 mt-2">
                  Accepted stock requests will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stockRequests.map((request) => (
                  <div
                    key={request.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedRequest(request)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{request.processingUnitName}</h3>
                        <p className="text-sm text-gray-600">Request ID: {request.id.substring(0, 8)}...</p>
                      </div>
                      <Badge className="bg-purple-500">Pending Driver</Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">Quantity</p>
                        <p className="font-semibold">{request.quantity.toLocaleString()} kg</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Type</p>
                        <p className="font-medium">{request.tobaccoType}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Grade</p>
                        <p className="font-medium">{request.grade}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Accepted</p>
                        <p className="font-medium">{formatDate(request.warehouseAcceptedAt)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Shipment Creation Form */}
      {selectedRequest && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selected Request Details */}
          <Card className="border-2 border-cyan-200 bg-cyan-50">
            <CardHeader>
              <CardTitle className="text-cyan-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Selected Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-cyan-700 mt-1" />
                  <div>
                    <p className="text-sm text-cyan-700">Processing Unit</p>
                    <p className="font-semibold text-cyan-900">{selectedRequest.processingUnitName}</p>
                    <p className="text-sm text-cyan-700">{selectedRequest.processingUnitEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Weight className="w-5 h-5 text-cyan-700 mt-1" />
                  <div>
                    <p className="text-sm text-cyan-700">Order Details</p>
                    <p className="font-semibold text-cyan-900">{selectedRequest.quantity.toLocaleString()} kg</p>
                    <p className="text-sm text-cyan-700">
                      {selectedRequest.tobaccoType} • Grade {selectedRequest.grade}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-cyan-700 mt-1" />
                  <div>
                    <p className="text-sm text-cyan-700">Request ID</p>
                    <p className="font-mono text-cyan-900">{selectedRequest.id.substring(0, 12)}...</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-cyan-700 mt-1" />
                  <div>
                    <p className="text-sm text-cyan-700">Accepted At</p>
                    <p className="text-cyan-900">{formatDate(selectedRequest.warehouseAcceptedAt)}</p>
                  </div>
                </div>
              </div>
              {selectedRequest.notes && (
                <div className="mt-4 pt-4 border-t border-cyan-200">
                  <p className="text-sm text-cyan-700">Request Notes</p>
                  <p className="text-cyan-900 mt-1">{selectedRequest.notes}</p>
                </div>
              )}
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedRequest(null)}
                  className="text-cyan-700 border-cyan-300 hover:bg-cyan-100"
                >
                  Change Request
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Driver Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyan-600" />
                Assign Driver
              </CardTitle>
              <CardDescription>Select a driver to transport the shipment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="driver">
                  Driver <span className="text-red-500">*</span>
                </Label>
                {drivers.length === 0 ? (
                  <div className="mt-2 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-900">No drivers available</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          Please contact your warehouse manager to add drivers to the system.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <select
                    id="driver"
                    value={selectedDriverId}
                    onChange={(e) => handleDriverChange(e.target.value)}
                    className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    required
                  >
                    <option value="">Select a driver...</option>
                    {drivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.fullName} - {driver.email}
                        {driver.vehicleNumber && ` (${driver.vehicleNumber})`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedDriverId && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="font-medium text-blue-900 mb-2">Selected Driver Details</p>
                  {drivers.filter(d => d.id === selectedDriverId).map(driver => (
                    <div key={driver.id} className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <span className="text-blue-900">{driver.fullName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        <span className="text-blue-700">{driver.email} • {driver.phoneNumber}</span>
                      </div>
                      {driver.licenseNumber && (
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-blue-700">License: {driver.licenseNumber}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vehicle & Delivery Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyan-600" />
                Vehicle & Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="vehicleNumber">
                  Vehicle Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="vehicleNumber"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g., ABC-1234"
                  required
                  className="mt-2"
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
                  min={getMinDate()}
                  required
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Select the expected delivery date
                </p>
              </div>

              <div>
                <Label htmlFor="packingDetails">Packing Details (Optional)</Label>
                <Textarea
                  id="packingDetails"
                  value={packingDetails}
                  onChange={(e) => setPackingDetails(e.target.value)}
                  placeholder="Number of packages, packing type, special handling instructions..."
                  rows={3}
                  className="mt-2 resize-none"
                />
              </div>

              <div>
                <Label htmlFor="shipmentNotes">Shipment Notes (Optional)</Label>
                <Textarea
                  id="shipmentNotes"
                  value={shipmentNotes}
                  onChange={(e) => setShipmentNotes(e.target.value)}
                  placeholder="Any additional notes for the driver or processing unit..."
                  rows={3}
                  className="mt-2 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-900">Shipment Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-green-200">
                  <span className="text-green-700">From (Warehouse)</span>
                  <span className="font-medium text-green-900">Your Warehouse</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-green-200">
                  <span className="text-green-700">To (Processing Unit)</span>
                  <span className="font-medium text-green-900">{selectedRequest.processingUnitName}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-green-200">
                  <span className="text-green-700">Quantity</span>
                  <span className="font-semibold text-green-900">{selectedRequest.quantity.toLocaleString()} kg</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-green-200">
                  <span className="text-green-700">Driver</span>
                  <span className="font-medium text-green-900">
                    {selectedDriverId ? drivers.find(d => d.id === selectedDriverId)?.fullName : 'Not selected'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-green-200">
                  <span className="text-green-700">Vehicle</span>
                  <span className="font-medium text-green-900">{vehicleNumber || 'Not entered'}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-green-700">Expected Delivery</span>
                  <span className="font-medium text-green-900">
                    {estimatedDeliveryDate ? new Date(estimatedDeliveryDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    }) : 'Not selected'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || !selectedDriverId || !vehicleNumber.trim() || !estimatedDeliveryDate}
              className="flex-1 bg-green-600 hover:bg-green-700"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Creating Shipment...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Create Shipment & Notify Driver
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
