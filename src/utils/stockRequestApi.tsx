// Stock Request API Functions
import { apiCall } from './api';

export interface StockRequest {
  id: string;
  processingUnitId: string;
  processingUnitName: string;
  processingUnitEmail: string;
  quantity: number;
  grade: string;
  tobaccoType: string;
  varietyType: string;
  moistureContent: string;
  cureType: string;
  urgencyLevel: 'low' | 'normal' | 'high' | 'urgent';
  notes: string;
  warehouseManagerId: string;
  warehouseManagerName: string;
  warehouseManagerEmail: string;
  status: 'pending_wm_review' | 'pending_warehouse_acceptance' | 'pending_driver_assignment' | 'accepted_by_driver' | 'in_transit' | 'delivered' | 'rejected_by_warehouse';
  assignedWarehouseId: string | null;
  assignedWarehouseName: string | null;
  assignedDriverId: string | null;
  assignedDriverName?: string | null;
  vehicleNumber?: string;
  estimatedDeliveryDate?: string;
  rejectionReason?: string;
  deliveryNotes?: string;
  actualQuantityDelivered?: number;
  shipmentNotes?: string;
  packingDetails?: string;
  pickupNotes?: string;
  requiredByDate?: string;
  createdAt: string;
  updatedAt: string;
  wmReviewedAt: string | null;
  warehouseAcceptedAt: string | null;
  driverAssignedAt: string | null;
  pickedUpAt?: string | null;
  deliveredAt: string | null;
  rejectedAt?: string;
}

export interface WarehouseManager {
  id: string;
  fullName: string;
  email: string;
}

export interface WarehouseInfo {
  id: string;
  warehouseName: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  capacity: number;
  currentStock: number;
  city?: string;
  state?: string;
  zipCode?: string;
  warehouseType?: string;
  status?: string;
  createdAt?: string;
}

// ==================== PROCESSING UNIT FUNCTIONS ====================

// Get available warehouse managers
export async function getWarehouseManagers(): Promise<WarehouseManager[]> {
  const response = await apiCall('/warehouse-managers/list', {}, true);
  return response.warehouseManagers;
}

// Create stock request (Processing Unit)
export async function createStockRequest(data: {
  quantity: number;
  grade: string;
  warehouseManagerId: string;
  warehouseManagerName: string;
  warehouseManagerEmail: string;
  tobaccoType?: string;
  varietyType?: string;
  moistureContent?: string;
  cureType?: string;
  urgencyLevel?: string;
  notes?: string;
}): Promise<StockRequest> {
  const response = await apiCall('/processing-unit/stock-requests', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
  return response.request;
}

// Get own stock requests (Processing Unit)
export async function getMyStockRequests(): Promise<StockRequest[]> {
  const response = await apiCall('/processing-unit/stock-requests', {}, true);
  return response.requests;
}

// ==================== WAREHOUSE MANAGER FUNCTIONS ====================

// Get stock requests assigned to this warehouse manager
export async function getWarehouseManagerStockRequests(): Promise<StockRequest[]> {
  const response = await apiCall('/warehouse-manager/stock-requests', {}, true);
  return response.requests;
}

// Get warehouses managed by this warehouse manager
export async function getWarehousesForManager(): Promise<WarehouseInfo[]> {
  const response = await apiCall('/warehouse-manager/warehouses', {}, true);
  return response.warehouses;
}

// Assign warehouse to a stock request
export async function assignWarehouseToRequest(
  requestId: string,
  warehouseId: string,
  warehouseName: string,
  notes?: string
): Promise<StockRequest> {
  console.log('[assignWarehouseToRequest] Parameters:', {
    requestId,
    warehouseId,
    warehouseName,
    notes,
  });
  
  const payload = { warehouseId, warehouseName, notes };
  console.log('[assignWarehouseToRequest] Payload:', JSON.stringify(payload, null, 2));
  
  const response = await apiCall(`/warehouse-manager/stock-requests/${requestId}/assign`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }, true);
  return response.request;
}

// Legacy function for backwards compatibility
export async function getAllStockRequests(): Promise<StockRequest[]> {
  return getWarehouseManagerStockRequests();
}

// ==================== WAREHOUSE FUNCTIONS ====================

// Get assigned stock requests (Warehouse)
export async function getWarehouseStockRequests(): Promise<StockRequest[]> {
  const response = await apiCall('/warehouse/stock-requests', {}, true);
  return response.requests;
}

// Accept or reject stock request (Warehouse)
export async function respondToStockRequest(
  requestId: string,
  action: 'accept' | 'reject',
  rejectionReason?: string
): Promise<StockRequest> {
  const response = await apiCall(`/warehouse/stock-requests/${requestId}/respond`, {
    method: 'POST',
    body: JSON.stringify({ action, rejectionReason }),
  }, true);
  return response.request;
}

// ==================== DRIVER FUNCTIONS ====================

// Get available stock requests (Driver)
export async function getDriverStockRequests(): Promise<StockRequest[]> {
  const response = await apiCall('/driver/stock-requests', {}, true);
  return response.requests;
}

// Accept stock request and start delivery (Driver)
export async function acceptStockRequestDelivery(
  requestId: string,
  vehicleNumber: string,
  estimatedDeliveryDate?: string
): Promise<StockRequest> {
  const response = await apiCall(`/driver/stock-requests/${requestId}/accept`, {
    method: 'POST',
    body: JSON.stringify({ vehicleNumber, estimatedDeliveryDate }),
  }, true);
  return response.request;
}

// Confirm pickup from warehouse (Driver)
export async function confirmStockRequestPickup(
  requestId: string,
  pickupNotes?: string
): Promise<StockRequest> {
  const response = await apiCall(`/driver/stock-requests/${requestId}/confirm-pickup`, {
    method: 'POST',
    body: JSON.stringify({ pickupNotes }),
  }, true);
  return response.request;
}

// Complete delivery (Driver)
export async function completeStockRequestDelivery(
  requestId: string,
  deliveryNotes?: string,
  actualQuantityDelivered?: number
): Promise<StockRequest> {
  const response = await apiCall(`/driver/stock-requests/${requestId}/complete`, {
    method: 'POST',
    body: JSON.stringify({ deliveryNotes, actualQuantityDelivered }),
  }, true);
  return response.request;
}

// ==================== HELPER FUNCTIONS ====================

// Get status badge color
export function getStatusColor(status: StockRequest['status']): string {
  switch (status) {
    case 'pending_wm_review':
      return 'bg-yellow-100 text-yellow-800';
    case 'pending_warehouse_acceptance':
      return 'bg-blue-100 text-blue-800';
    case 'pending_driver_assignment':
      return 'bg-purple-100 text-purple-800';
    case 'accepted_by_driver':
      return 'bg-green-100 text-green-800';
    case 'in_transit':
      return 'bg-indigo-100 text-indigo-800';
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'rejected_by_warehouse':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get status display text
export function getStatusText(status: StockRequest['status']): string {
  switch (status) {
    case 'pending_wm_review':
      return 'Pending Review';
    case 'pending_warehouse_acceptance':
      return 'Pending Warehouse';
    case 'pending_driver_assignment':
      return 'Pending Driver';
    case 'accepted_by_driver':
      return 'Accepted by Driver';
    case 'in_transit':
      return 'In Transit';
    case 'delivered':
      return 'Delivered';
    case 'rejected_by_warehouse':
      return 'Rejected';
    default:
      return status;
  }
}

// Get urgency color
export function getUrgencyColor(urgency: string): string {
  switch (urgency) {
    case 'urgent':
      return 'bg-red-100 text-red-800';
    case 'high':
      return 'bg-orange-100 text-orange-800';
    case 'normal':
      return 'bg-blue-100 text-blue-800';
    case 'low':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}