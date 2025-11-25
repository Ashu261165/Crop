import { useState, useEffect } from 'react';
import { getPendingRegistrations, getPendingWarehouses, approveUser, rejectUser, approveWarehouse, rejectWarehouse, PendingRegistration } from '../utils/api';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';
import { Search, UserCheck, UserX, Loader2, RefreshCw, Clock, Warehouse } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function PendingRegistrations() {
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<PendingRegistration[]>([]);
  const [filteredWarehouses, setFilteredWarehouses] = useState<any[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [actionDialog, setActionDialog] = useState<{
    isOpen: boolean;
    type: 'approve' | 'reject' | null;
    registration: PendingRegistration | null;
    isWarehouse: boolean;
  }>({ isOpen: false, type: null, registration: null, isWarehouse: false });
  const [isProcessing, setIsProcessing] = useState(false);

  const loadRegistrations = async () => {
    setIsLoading(true);
    try {
      const [userData, warehouseData] = await Promise.all([
        getPendingRegistrations(),
        getPendingWarehouses()
      ]);
      setRegistrations(userData);
      setWarehouses(warehouseData);
      setFilteredRegistrations(userData);
      setFilteredWarehouses(warehouseData);
    } catch (error: any) {
      console.error('Error loading registrations:', error);
      toast.error(error.message || 'Failed to load pending registrations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
    // Poll for new registrations every 30 seconds
    const interval = setInterval(loadRegistrations, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const query = searchQuery.toLowerCase();
    const filteredUsers = registrations.filter(
      (reg) =>
        reg.fullName.toLowerCase().includes(query) ||
        reg.email.toLowerCase().includes(query) ||
        reg.phoneNumber.includes(query)
    );
    const filteredWh = warehouses.filter(
      (wh) =>
        wh.warehouseName?.toLowerCase().includes(query) ||
        wh.managerName?.toLowerCase().includes(query) ||
        wh.email.toLowerCase().includes(query) ||
        wh.phoneNumber.includes(query)
    );
    setFilteredRegistrations(filteredUsers);
    setFilteredWarehouses(filteredWh);
  }, [searchQuery, registrations, warehouses]);

  const handleApprove = async () => {
    if (!actionDialog.registration) return;

    setIsProcessing(true);
    try {
      if (actionDialog.isWarehouse) {
        // Approve warehouse
        await approveWarehouse(actionDialog.registration.email);
        toast.success('Warehouse approved successfully');
      } else {
        // Approve user
        const role = selectedRoles[actionDialog.registration.email];
        if (!role) {
          toast.error('Please select a role for this user');
          setIsProcessing(false);
          return;
        }
        await approveUser(actionDialog.registration.email, role);
        toast.success(`User approved as ${role}`);
      }
      await loadRegistrations();
      setActionDialog({ isOpen: false, type: null, registration: null, isWarehouse: false });
    } catch (error: any) {
      console.error('Error approving:', error);
      toast.error(error.message || 'Failed to approve');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!actionDialog.registration) return;

    setIsProcessing(true);
    try {
      if (actionDialog.isWarehouse) {
        await rejectWarehouse(actionDialog.registration.email);
        toast.success('Warehouse registration rejected');
      } else {
        await rejectUser(actionDialog.registration.email);
        toast.success('User registration rejected');
      }
      await loadRegistrations();
      setActionDialog({ isOpen: false, type: null, registration: null, isWarehouse: false });
    } catch (error: any) {
      console.error('Error rejecting:', error);
      toast.error(error.message || 'Failed to reject');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 mb-1">Pending Registrations</h2>
          <p className="text-gray-600">
            Review and approve new user and warehouse registration requests
          </p>
        </div>
        <Button onClick={loadRegistrations} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {(registrations.length > 0 || warehouses.length > 0) && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users">
            User Registrations ({filteredRegistrations.length})
          </TabsTrigger>
          <TabsTrigger value="warehouses">
            <Warehouse className="w-4 h-4 mr-2" />
            Warehouses ({filteredWarehouses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-6">
          {filteredRegistrations.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">No Pending User Registrations</h3>
              <p className="text-gray-600">
                {registrations.length === 0
                  ? 'All user registration requests have been processed'
                  : 'No results found for your search'}
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((reg) => (
                    <TableRow key={reg.id}>
                      <TableCell>{reg.fullName}</TableCell>
                      <TableCell>{reg.email}</TableCell>
                      <TableCell>{reg.phoneNumber}</TableCell>
                      <TableCell className="max-w-xs truncate">{reg.address}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDate(reg.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={selectedRoles[reg.email] || ''}
                          onValueChange={(value) =>
                            setSelectedRoles({ ...selectedRoles, [reg.email]: value })
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="farmer">
                              <Badge className="bg-green-500">Farmer</Badge>
                            </SelectItem>
                            <SelectItem value="driver">
                              <Badge className="bg-blue-500">Driver</Badge>
                            </SelectItem>
                            <SelectItem value="technician">
                              <Badge className="bg-orange-500">Technician</Badge>
                            </SelectItem>
                            <SelectItem value="warehouse_manager">
                              <Badge className="bg-purple-500">Warehouse Manager</Badge>
                            </SelectItem>
                            <SelectItem value="processing_unit">
                              <Badge className="bg-indigo-500">Processing Unit</Badge>
                            </SelectItem>
                            <SelectItem value="admin">
                              <Badge className="bg-red-500">Admin</Badge>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {selectedRoles[reg.email] === 'warehouse_manager' && (
                          <div className="flex items-center gap-1 text-xs text-purple-600 mt-1">
                            <Warehouse className="w-3 h-3" />
                            <span>Can create warehouses</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              setActionDialog({ isOpen: true, type: 'approve', registration: reg, isWarehouse: false })
                            }
                            disabled={!selectedRoles[reg.email]}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <UserCheck className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              setActionDialog({ isOpen: true, type: 'reject', registration: reg, isWarehouse: false })
                            }
                          >
                            <UserX className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="warehouses" className="mt-6">
          {filteredWarehouses.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <Warehouse className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">No Pending Warehouse Registrations</h3>
              <p className="text-gray-600">
                {warehouses.length === 0
                  ? 'All warehouse registration requests have been processed'
                  : 'No results found for your search'}
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Warehouse Name</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Capacity (kg)</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWarehouses.map((wh) => (
                    <TableRow key={wh.id}>
                      <TableCell>{wh.warehouseName}</TableCell>
                      <TableCell>{wh.managerName}</TableCell>
                      <TableCell>{wh.email}</TableCell>
                      <TableCell>{wh.phoneNumber}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {wh.city}, {wh.state}
                      </TableCell>
                      <TableCell>{wh.capacity?.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {wh.warehouseType?.replace('-', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDate(wh.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              setActionDialog({ isOpen: true, type: 'approve', registration: wh, isWarehouse: true })
                            }
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            <UserCheck className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              setActionDialog({ isOpen: true, type: 'reject', registration: wh, isWarehouse: true })
                            }
                          >
                            <UserX className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog
        open={actionDialog.isOpen}
        onOpenChange={(open) =>
          !isProcessing && setActionDialog({ isOpen: open, type: null, registration: null, isWarehouse: false })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionDialog.type === 'approve' 
                ? `Approve ${actionDialog.isWarehouse ? 'Warehouse' : 'User'} Registration` 
                : `Reject ${actionDialog.isWarehouse ? 'Warehouse' : 'User'} Registration`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionDialog.type === 'approve' ? (
                actionDialog.isWarehouse ? (
                  <>
                    Are you sure you want to approve warehouse{' '}
                    <strong>{actionDialog.registration?.warehouseName}</strong>?
                    <br />
                    <br />
                    Manager <strong>{actionDialog.registration?.managerName}</strong> will be able to log in and manage the warehouse.
                  </>
                ) : (
                  <>
                    Are you sure you want to approve{' '}
                    <strong>{actionDialog.registration?.fullName}</strong> as a{' '}
                    <strong>{selectedRoles[actionDialog.registration?.email || '']}</strong>?
                    <br />
                    <br />
                    {selectedRoles[actionDialog.registration?.email || ''] === 'warehouse_manager' ? (
                      <>
                        A warehouse will be automatically created and assigned to this user. They will be able to log in and manage their warehouse facility.
                        <br />
                        <br />
                        <span className="text-xs text-gray-600">
                          Default warehouse settings (50,000 kg capacity, basic storage type) will be applied. The manager can update these details from their dashboard.
                        </span>
                      </>
                    ) : (
                      'They will be able to log in and access the system.'
                    )}
                  </>
                )
              ) : (
                actionDialog.isWarehouse ? (
                  <>
                    Are you sure you want to reject the warehouse registration for{' '}
                    <strong>{actionDialog.registration?.warehouseName}</strong>?
                    <br />
                    <br />
                    This action cannot be undone.
                  </>
                ) : (
                  <>
                    Are you sure you want to reject the registration request from{' '}
                    <strong>{actionDialog.registration?.fullName}</strong>?
                    <br />
                    <br />
                    This action cannot be undone.
                  </>
                )
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={actionDialog.type === 'approve' ? handleApprove : handleReject}
              disabled={isProcessing}
              className={
                actionDialog.type === 'approve'
                  ? actionDialog.isWarehouse 
                    ? 'bg-purple-600 hover:bg-purple-700'
                    : 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : actionDialog.type === 'approve' ? (
                'Approve'
              ) : (
                'Reject'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}