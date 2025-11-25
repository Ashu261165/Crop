import React, { useState, useEffect } from 'react';
import { MapPin, Truck, Package, ArrowLeft, User, Phone, Calendar, Weight, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';
import { LiveTracking } from './LiveTracking';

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
  procurementRequest?: any;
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

interface BatchTrackingProps {
  batchId: string;
  onClose: () => void;
  userRole: string;
}

export function BatchTracking({ batchId, onClose, userRole }: BatchTrackingProps) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    loadBatchDetails();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadBatchDetails, 30000);
    return () => clearInterval(interval);
  }, [batchId]);

  const loadBatchDetails = async () => {
    try {
      const data = await apiRequest(`/batches/${batchId}`);
      setBatch(data.batch);
    } catch (error) {
      console.error('Error loading batch details:', error);
      toast.error('Failed to load batch details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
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
          <p>Loading batch details...</p>
        </div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Package className="h-16 w-16 text-gray-400 mb-4" />
        <p className="text-gray-500">Batch not found</p>
        <Button className="mt-4" onClick={onClose}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  // Only show tracking for in_transit or picked_up batches
  const canTrack = (batch.status === 'in_transit' || batch.status === 'picked_up') && 
                    batch.assignment?.driverId;

  if (showMap && canTrack) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setShowMap(false)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Details
          </Button>
          <div>
            <h3>Live Tracking - {batch.batchId}</h3>
            <p className="text-sm text-gray-600">
              Driver: {batch.assignment?.driverName}
            </p>
          </div>
        </div>
        
        {/* Use existing LiveTracking component */}
        <LiveTracking 
          userRole={userRole} 
          userId={batch.assignment!.driverId}
          userName={batch.assignment!.driverName}
          readOnly={true}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onClose}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="flex items-center gap-2">
              <Package className="h-6 w-6" />
              {batch.batchId}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {batch.tobaccoType} - Grade {batch.gradeQuality}
            </p>
          </div>
        </div>
        {getStatusBadge(batch.status)}
      </div>

      {/* Track It Button */}
      {canTrack && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 rounded-full">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3>Live GPS Tracking Available</h3>
                  <p className="text-sm text-gray-600">
                    Track real-time location of your shipment
                  </p>
                </div>
              </div>
              <Button onClick={() => setShowMap(true)} size="lg">
                <MapPin className="h-4 w-4 mr-2" />
                Track It
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Batch Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Weight</p>
              <div className="flex items-center gap-2">
                <Weight className="h-4 w-4 text-gray-500" />
                <p>{batch.weight} kg</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Price/kg</p>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-gray-500" />
                <p>₹{batch.pricePerKg}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Amount</p>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-gray-500" />
                <p>₹{batch.totalAmount.toFixed(2)}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Procured On</p>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <p>{new Date(batch.procuredAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {batch.moistureContent && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-500">Moisture Content</p>
              <p>{batch.moistureContent}%</p>
            </div>
          )}

          {batch.notes && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-500 mb-2">Processing Notes</p>
              <p className="text-sm">{batch.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Route Information */}
      <Card>
        <CardHeader>
          <CardTitle>Route Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 rounded-full">
                <MapPin className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pickup Location</p>
                <p>{batch.pickupLocation}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 pl-4">
              <div className="w-0.5 h-8 bg-gray-300"></div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 rounded-full">
                <MapPin className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Destination</p>
                <p>{batch.destination}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* People Involved */}
      <Card>
        <CardHeader>
          <CardTitle>People Involved</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-2">Farmer</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <p>{batch.farmerName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <p className="text-sm text-gray-600">{batch.farmerPhone}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-2">Technician</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <p>{batch.technicianName}</p>
                </div>
              </div>
            </div>

            {batch.assignment && (
              <div>
                <p className="text-sm text-gray-500 mb-2">Driver</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <p>{batch.assignment.driverName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <p className="text-sm text-gray-600">{batch.assignment.driverPhone}</p>
                  </div>
                  {batch.assignment.vehicleNumber && (
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-gray-500" />
                      <p className="text-sm text-gray-600">{batch.assignment.vehicleNumber}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Timeline */}
      {batch.assignment && (
        <Card>
          <CardHeader>
            <CardTitle>Delivery Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Assigned */}
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Truck className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p>Driver Assigned</p>
                  <p className="text-sm text-gray-600">
                    {new Date(batch.assignment.assignedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Scheduled Pickup */}
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-full ${
                  batch.assignment.pickedUpAt ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Calendar className={`h-5 w-5 ${
                    batch.assignment.pickedUpAt ? 'text-green-600' : 'text-gray-400'
                  }`} />
                </div>
                <div>
                  <p>Scheduled Pickup</p>
                  <p className="text-sm text-gray-600">
                    {new Date(batch.assignment.scheduledPickupTime).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Picked Up */}
              {batch.assignment.pickedUpAt && (
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-green-100 rounded-full">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p>Picked Up</p>
                    <p className="text-sm text-gray-600">
                      {new Date(batch.assignment.pickedUpAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Delivered */}
              {batch.assignment.deliveredAt && (
                <>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-green-100 rounded-full">
                      <MapPin className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p>Delivered</p>
                      <p className="text-sm text-gray-600">
                        {new Date(batch.assignment.deliveredAt).toLocaleString()}
                      </p>
                      {batch.assignment.receiverName && (
                        <p className="text-sm text-gray-600 mt-1">
                          Received by: {batch.assignment.receiverName}
                        </p>
                      )}
                    </div>
                  </div>

                  {batch.assignment.deliveryNotes && (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-500 mb-2">Delivery Notes</p>
                      <p className="text-sm">{batch.assignment.deliveryNotes}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
