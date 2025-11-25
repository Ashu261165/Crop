import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { Package, Loader2, CheckCircle, XCircle, Clock, AlertCircle, Building2, Calendar, Truck } from 'lucide-react';
import { getWarehouseStockRequests, respondToStockRequest, type StockRequest } from '../utils/stockRequestApi';
import { WarehouseCreateShipment } from './WarehouseCreateShipment';

export function WarehouseStockRequests() {
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<StockRequest | null>(null);
  const [showRespondDialog, setShowRespondDialog] = useState(false);
  const [respondAction, setRespondAction] = useState<'accept' | 'reject' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCreateShipment, setShowCreateShipment] = useState(false);
  const [shipmentRequestId, setShipmentRequestId] = useState<string | null>(null);

  useEffect(() => {
    loadStockRequests();
  }, []);

  const loadStockRequests = async () => {
    setIsLoading(true);
    try {
      console.log('[WarehouseStockRequests] Loading stock requests...');
      const data = await getWarehouseStockRequests();
      console.log('[WarehouseStockRequests] Loaded requests:', data);
      setRequests(data || []);
    } catch (error: any) {
      console.error('[WarehouseStockRequests] Error loading requests:', error);
      toast.error('Failed to load stock requests', {
        description: error.message || 'Please try again',
      });
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRespondClick = (request: StockRequest, action: 'accept' | 'reject') => {
    setSelectedRequest(request);
    setRespondAction(action);
    setRejectionReason('');
    setShowRespondDialog(true);
  };

  const handleSubmitResponse = async () => {
    if (!selectedRequest || !respondAction) return;

    if (respondAction === 'reject' && !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log(`[WarehouseStockRequests] ${respondAction}ing request ${selectedRequest.id}`);
      
      await respondToStockRequest(
        selectedRequest.id,
        respondAction,
        respondAction === 'reject' ? rejectionReason : undefined
      );

      toast.success(
        respondAction === 'accept' 
          ? 'Stock request accepted successfully' 
          : 'Stock request rejected',
        {
          description: respondAction === 'accept'
            ? 'All available drivers have been notified about this shipment'
            : 'The warehouse manager has been notified',
        }
      );

      setShowRespondDialog(false);
      setSelectedRequest(null);
      setRespondAction(null);
      setRejectionReason('');
      
      // Reload requests
      await loadStockRequests();
    } catch (error: any) {
      console.error('[WarehouseStockRequests] Error responding to request:', error);
      toast.error(`Failed to ${respondAction} request`, {
        description: error.message || 'Please try again',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_warehouse_manager':
        return <Badge className="bg-yellow-500"><Clock className="w-3 h-3 mr-1" />Pending WM</Badge>;
      case 'pending_warehouse_acceptance':
        return <Badge className="bg-blue-500"><AlertCircle className="w-3 h-3 mr-1" />Action Required</Badge>;
      case 'pending_driver_assignment':
        return <Badge className="bg-purple-500"><Clock className="w-3 h-3 mr-1" />Pending Driver</Badge>;
      case 'in_transit':
        return <Badge className="bg-cyan-500"><Package className="w-3 h-3 mr-1" />In Transit</Badge>;
      case 'completed':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'rejected_by_warehouse':
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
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

  const pendingRequests = requests.filter(r => r.status === 'pending_warehouse_acceptance');
  const otherRequests = requests.filter(r => r.status !== 'pending_warehouse_acceptance');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Requests - Action Required */}
      {pendingRequests.length > 0 && (
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <AlertCircle className="w-6 h-6" />
                  Pending Your Response
                </CardTitle>
                <CardDescription className="text-blue-700">
                  {pendingRequests.length} {pendingRequests.length === 1 ? 'request' : 'requests'} requiring action
                </CardDescription>
              </div>
              <Badge className="bg-blue-600 text-white text-lg px-4 py-2">
                {pendingRequests.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {pendingRequests.map((request) => (
                  <Card key={request.id} className="border-2 border-blue-300 bg-white">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">
                              Request from {request.processingUnitName}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Request ID: {request.id.substring(0, 8)}...
                            </p>
                          </div>
                          {getStatusBadge(request.status)}
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-xs text-gray-600">Requested Quantity</p>
                            <p className="font-semibold text-lg">{request.quantity.toLocaleString()} kg</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Tobacco Type</p>
                            <p className="font-medium">{request.tobaccoType}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Grade</p>
                            <p className="font-medium">{request.grade}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Assigned By</p>
                            <p className="font-medium text-sm">{request.warehouseManagerName || 'N/A'}</p>
                          </div>
                        </div>

                        {/* Purpose */}
                        {request.notes && (
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-xs text-blue-700 mb-1">Notes</p>
                            <p className="text-sm text-blue-900">{request.notes}</p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                          <Button
                            onClick={() => handleRespondClick(request, 'accept')}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Accept Request
                          </Button>
                          <Button
                            onClick={() => handleRespondClick(request, 'reject')}
                            variant="destructive"
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject Request
                          </Button>
                        </div>

                        {/* Timeline */}
                        <div className="text-xs text-gray-500 space-y-1 pt-2 border-t">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            <span>Created: {formatDate(request.createdAt)}</span>
                          </div>
                          {request.wmReviewedAt && (
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3 h-3" />
                              <span>Assigned to you: {formatDate(request.wmReviewedAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* All Other Requests */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-6 h-6 text-cyan-600" />
                All Stock Requests
              </CardTitle>
              <CardDescription>
                Complete history of stock requests assigned to your warehouse
              </CardDescription>
            </div>
            <Button onClick={loadStockRequests} variant="outline" size="sm">
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No stock requests found</p>
              <p className="text-sm text-gray-500 mt-2">
                Stock requests assigned to your warehouse will appear here
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Processing Unit</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Required By</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-mono text-sm">
                        {request.id.substring(0, 8)}...
                      </TableCell>
                      <TableCell>{request.processingUnitName}</TableCell>
                      <TableCell className="font-semibold">
                        {request.quantity.toLocaleString()} kg
                      </TableCell>
                      <TableCell>{request.tobaccoType}</TableCell>
                      <TableCell className="text-sm">
                        {formatDate(request.createdAt)}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell className="text-sm">
                        {request.warehouseManagerName || '-'}
                      </TableCell>
                      <TableCell>
                        {request.status === 'pending_warehouse_acceptance' ? (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleRespondClick(request, 'accept')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRespondClick(request, 'reject')}
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {request.status === 'completed' ? 'Fulfilled' :
                             request.status === 'rejected_by_warehouse' ? 'Rejected' :
                             request.status === 'in_transit' ? 'In Transit' :
                             request.status === 'pending_driver_assignment' ? 'Accepted' :
                             '-'}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Respond Dialog */}
      <Dialog open={showRespondDialog} onOpenChange={setShowRespondDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {respondAction === 'accept' ? 'Accept' : 'Reject'} Stock Request
            </DialogTitle>
            <DialogDescription>
              {respondAction === 'accept' 
                ? 'Are you sure you want to accept this stock request? It will move to pending driver assignment.'
                : 'Please provide a reason for rejecting this stock request.'}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 py-4">
              {/* Driver Notification Info Banner */}
              {respondAction === 'accept' && (
                <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Truck className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-green-900 mb-1">
                        All Drivers Will Be Notified
                      </p>
                      <p className="text-sm text-green-700">
                        Upon acceptance, all available drivers will receive instant notifications 
                        about this shipment and can accept the delivery.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-600">Processing Unit</p>
                  <p className="font-medium">{selectedRequest.processingUnitName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Quantity</p>
                  <p className="font-semibold">{selectedRequest.quantity.toLocaleString()} kg</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Tobacco Type</p>
                  <p className="font-medium">{selectedRequest.tobaccoType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Grade</p>
                  <p className="font-medium">{selectedRequest.grade}</p>
                </div>
              </div>

              {respondAction === 'reject' && (
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Rejection Reason <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection..."
                    rows={4}
                    className="resize-none"
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRespondDialog(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitResponse}
              disabled={isSubmitting || (respondAction === 'reject' && !rejectionReason.trim())}
              className={respondAction === 'accept' ? 'bg-green-600 hover:bg-green-700' : ''}
              variant={respondAction === 'reject' ? 'destructive' : 'default'}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {respondAction === 'accept' ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Accept
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 mr-2" />
                      Confirm Reject
                    </>
                  )}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Shipment Dialog */}
      <Dialog open={showCreateShipment} onOpenChange={setShowCreateShipment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Create Shipment
            </DialogTitle>
            <DialogDescription>
              Create a shipment for the selected stock request.
            </DialogDescription>
          </DialogHeader>

          {shipmentRequestId && (
            <WarehouseCreateShipment requestId={shipmentRequestId} />
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateShipment(false)}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}