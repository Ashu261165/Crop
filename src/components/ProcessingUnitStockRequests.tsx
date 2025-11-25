import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Package, Clock, CheckCircle, XCircle, Truck, Loader2, RefreshCw, AlertCircle, Plus } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { getMyStockRequests, type StockRequest } from '../utils/stockRequestApi';
import { StockRequestForm } from './StockRequestForm';
import { isFullyAuthenticated } from '../utils/authCheck';

export function ProcessingUnitStockRequests() {
  const [requests, setRequests] = useState<StockRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const loadRequests = async () => {
    // Check authentication before making API call
    if (!isFullyAuthenticated()) {
      console.error('[StockRequests] Not authenticated, skipping API call');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await getMyStockRequests();
      setRequests(data);
    } catch (error: any) {
      console.error('Error loading stock requests:', error);
      toast.error(error.message || 'Failed to load stock requests');
      
      // If authentication error, suggest re-login
      if (error.message?.includes('Not authenticated') || error.message?.includes('Unauthorized')) {
        toast.error('Please log in again to continue', {
          duration: 5000,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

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
        return <Clock className="w-4 h-4" />;
      case 'pending_driver_assignment':
        return <Package className="w-4 h-4" />;
      case 'in_transit':
        return <Truck className="w-4 h-4" />;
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
        return 'Pending Review';
      case 'pending_warehouse_acceptance':
        return 'Pending Acceptance';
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Stock Requests</h2>
          <p className="text-gray-600 mt-1">Manage your tobacco stock requests</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadRequests}
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={() => setShowCreateForm(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>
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
            <CardTitle className="text-sm">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">
              {requests.filter(r => ['pending_wm_review', 'pending_warehouse_acceptance', 'pending_driver_assignment'].includes(r.status)).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">In Transit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">
              {requests.filter(r => r.status === 'in_transit').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Delivered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-gray-900">
              {requests.filter(r => r.status === 'delivered').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
          <CardDescription>Track the status of your stock requests</CardDescription>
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
              <p className="mb-4">You haven't created any stock requests yet</p>
              <Button
                className="bg-indigo-600 hover:bg-indigo-700"
                onClick={() => setShowCreateForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create First Request
              </Button>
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
                          Created: {formatDate(request.createdAt)}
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
                    {request.cureType && (
                      <div>
                        <p className="text-gray-600">Cure Type</p>
                        <p className="text-gray-900">{request.cureType}</p>
                      </div>
                    )}
                    {request.warehouseManagerName && (
                      <div>
                        <p className="text-gray-600">Warehouse Manager</p>
                        <p className="text-gray-900">{request.warehouseManagerName}</p>
                      </div>
                    )}
                    {request.assignedWarehouseName && (
                      <div>
                        <p className="text-gray-600">Warehouse</p>
                        <p className="text-gray-900">{request.assignedWarehouseName}</p>
                      </div>
                    )}
                    {request.assignedDriverName && (
                      <div>
                        <p className="text-gray-600">Driver</p>
                        <p className="text-gray-900">{request.assignedDriverName}</p>
                      </div>
                    )}
                  </div>

                  {request.notes && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Notes:</p>
                      <p className="text-sm text-gray-900">{request.notes}</p>
                    </div>
                  )}

                  {request.status === 'rejected_by_warehouse' && request.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800 mb-1">Rejection Reason:</p>
                      <p className="text-sm text-red-900">{request.rejectionReason}</p>
                    </div>
                  )}

                  {request.status === 'delivered' && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <div className="text-sm text-green-800">
                        Delivered on {formatDate(request.deliveredAt!)}
                        {request.actualQuantityDelivered && request.actualQuantityDelivered !== request.quantity && (
                          <span> - Quantity delivered: {request.actualQuantityDelivered} kg</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Stock Request Form */}
      <StockRequestForm
        open={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={loadRequests}
      />
    </div>
  );
}