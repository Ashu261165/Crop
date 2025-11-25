import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { 
  Bell, 
  Package, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Clock,
  MapPin,
  ArrowRight,
  Truck,
  Building2,
  Weight,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { apiCall } from '../utils/api';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedId: string;
  relatedType: string;
  metadata: {
    requestId: string;
    processingUnitName: string;
    warehouseName: string;
    quantity: number;
    tobaccoType: string;
    grade: string;
  };
  isRead: boolean;
  createdAt: string;
}

interface StockRequest {
  id: string;
  processingUnitName: string;
  quantity: number;
  grade: string;
  tobaccoType: string;
  assignedWarehouseName: string;
  status: string;
}

export function DriverShipmentNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadNotifications();
    
    // Refresh notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const response = await apiCall('/notifications', {}, true);
      
      // Filter for shipment notifications (both available and assigned)
      const shipmentNotifications = response.notifications
        .filter((n: Notification) => 
          n.type === 'shipment_available' || n.type === 'shipment_assigned'
        )
        .sort((a: Notification, b: Notification) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      
      setNotifications(shipmentNotifications);
    } catch (error: any) {
      console.error('[DriverShipmentNotifications] Error loading notifications:', error);
      toast.error('Failed to load notifications', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await apiCall(`/notifications/${notificationId}/read`, {
        method: 'POST',
      }, true);
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
    } catch (error: any) {
      console.error('[DriverShipmentNotifications] Error marking as read:', error);
    }
  };

  const handleViewDetails = async (notification: Notification) => {
    setSelectedNotification(notification);
    
    // Mark as read when viewing
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
  };

  const handleAcceptShipment = (notification: Notification) => {
    setSelectedNotification(notification);
    setShowAcceptDialog(true);
  };

  const submitAcceptShipment = async () => {
    if (!selectedNotification) return;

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
      console.log('[DriverShipmentNotifications] Accepting shipment:', {
        requestId: selectedNotification.metadata.requestId,
        vehicleNumber,
        estimatedDeliveryDate,
      });

      const response = await apiCall(
        `/driver/stock-requests/${selectedNotification.metadata.requestId}/accept`,
        {
          method: 'POST',
          body: JSON.stringify({
            vehicleNumber: vehicleNumber.trim(),
            estimatedDeliveryDate,
          }),
        },
        true
      );

      console.log('[DriverShipmentNotifications] Shipment accepted:', response);

      toast.success('Shipment accepted successfully!', {
        description: 'You can now start transit to deliver the goods',
      });

      // Reset form
      setVehicleNumber('');
      setEstimatedDeliveryDate('');
      setShowAcceptDialog(false);
      setSelectedNotification(null);

      // Reload notifications
      await loadNotifications();
    } catch (error: any) {
      console.error('[DriverShipmentNotifications] Error accepting shipment:', error);
      toast.error('Failed to accept shipment', {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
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

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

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
            <Bell className="w-6 h-6 text-blue-600" />
            Shipment Notifications
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white">
                {unreadCount} New
              </Badge>
            )}
          </CardTitle>
          <CardDescription className="text-blue-700">
            New shipments ready for pickup from warehouses
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardContent className="pt-6">
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No shipment notifications</p>
              <p className="text-sm text-gray-500 mt-2">
                You'll be notified when warehouses have shipments ready for pickup
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border rounded-lg p-4 transition-all ${
                      notification.isRead 
                        ? 'bg-white border-gray-200' 
                        : 'bg-blue-50 border-blue-300 shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          notification.isRead ? 'bg-gray-100' : 'bg-blue-500'
                        }`}>
                          <Package className={`w-5 h-5 ${
                            notification.isRead ? 'text-gray-500' : 'text-white'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {notification.title}
                          </h3>
                          <p className="text-sm text-gray-700 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDate(notification.createdAt)}
                            </div>
                            {!notification.isRead && (
                              <Badge className="bg-blue-500 text-white text-xs">NEW</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Shipment Details Preview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-xs text-gray-600">From</p>
                        <p className="font-medium text-sm">{notification.metadata.warehouseName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">To</p>
                        <p className="font-medium text-sm">{notification.metadata.processingUnitName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Quantity</p>
                        <p className="font-semibold text-sm">{notification.metadata.quantity.toLocaleString()} kg</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Type & Grade</p>
                        <p className="font-medium text-sm">
                          {notification.metadata.tobaccoType} • {notification.metadata.grade}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      {notification.type === 'shipment_available' ? (
                        <>
                          <Button
                            onClick={() => handleAcceptShipment(notification)}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Accept Shipment
                          </Button>
                          <Button
                            onClick={() => handleViewDetails(notification)}
                            variant="outline"
                            size="sm"
                          >
                            View Details
                          </Button>
                        </>
                      ) : (
                        <div className="w-full space-y-2">
                          <div className="flex items-center gap-2 p-2 bg-green-100 border border-green-300 rounded">
                            <CheckCircle className="w-4 h-4 text-green-700" />
                            <p className="text-sm text-green-800 font-medium">
                              This shipment has been assigned to you
                            </p>
                          </div>
                          <Button
                            onClick={() => {
                              // Navigate to deliveries tab would go here
                              // For now, just show a toast
                              toast.info('Please go to the "Deliveries" tab to view and manage this shipment');
                              markAsRead(notification.id);
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            size="sm"
                          >
                            <Truck className="w-4 h-4 mr-2" />
                            Go to My Deliveries
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Accept Shipment Dialog */}
      <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-green-600" />
              Accept Shipment
            </DialogTitle>
            <DialogDescription>
              Confirm shipment details and provide vehicle information
            </DialogDescription>
          </DialogHeader>

          {selectedNotification && (
            <div className="space-y-4 py-4">
              {/* Shipment Summary */}
              <Card className="border-2 border-green-200 bg-green-50">
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">From Warehouse</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {selectedNotification.metadata.warehouseName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">To Processing Unit</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {selectedNotification.metadata.processingUnitName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-green-200">
                      <div className="flex items-center gap-2">
                        <Weight className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Quantity</span>
                      </div>
                      <span className="font-bold text-green-900">
                        {selectedNotification.metadata.quantity.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-green-700" />
                        <span className="text-sm text-green-700">Tobacco Type</span>
                      </div>
                      <span className="font-semibold text-green-900">
                        {selectedNotification.metadata.tobaccoType} (Grade {selectedNotification.metadata.grade})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Vehicle Information */}
              <div className="space-y-4">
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
                    When do you expect to complete this delivery?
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
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={submitAcceptShipment}
              disabled={isSubmitting || !vehicleNumber.trim() || !estimatedDeliveryDate}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Accepting...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm & Accept Shipment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={!!selectedNotification && !showAcceptDialog} onOpenChange={() => setSelectedNotification(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Shipment Details</DialogTitle>
            <DialogDescription>Complete information about this shipment</DialogDescription>
          </DialogHeader>

          {selectedNotification && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1">From Warehouse</p>
                  <p className="font-semibold">{selectedNotification.metadata.warehouseName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">To Processing Unit</p>
                  <p className="font-semibold">{selectedNotification.metadata.processingUnitName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Quantity</p>
                  <p className="font-bold">{selectedNotification.metadata.quantity.toLocaleString()} kg</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Tobacco Type</p>
                  <p className="font-semibold">{selectedNotification.metadata.tobaccoType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Grade</p>
                  <p className="font-semibold">{selectedNotification.metadata.grade}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Notification Time</p>
                  <p className="text-sm">{formatDate(selectedNotification.createdAt)}</p>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">{selectedNotification.message}</p>
              </div>
            </div>
          )}

          <DialogFooter>
            {selectedNotification?.type === 'shipment_available' ? (
              <Button
                onClick={() => {
                  setSelectedNotification(null);
                  handleAcceptShipment(selectedNotification!);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Accept This Shipment
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setSelectedNotification(null);
                  toast.info('Please go to the "Deliveries" tab to view and manage this shipment');
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Truck className="w-4 h-4 mr-2" />
                Go to My Deliveries
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}