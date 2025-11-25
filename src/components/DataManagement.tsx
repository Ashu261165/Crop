import { useState, useEffect } from 'react';
import {
  getAllUsers,
  getAllSessions,
  getPendingRegistrations,
  getAllDatabaseData,
  updateUserDetails,
  deleteUser,
  deleteSession,
  deletePendingRegistration,
  User,
  Session,
  PendingRegistration,
} from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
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
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { 
  Database, 
  Users, 
  Key, 
  FileText, 
  Loader2, 
  Edit, 
  Trash2, 
  Search,
  RefreshCw,
  Clock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Eye
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { UserDetailsDialog } from './UserDetailsDialog';

export function DataManagement() {
  const [activeTab, setActiveTab] = useState('users');
  const [isLoading, setIsLoading] = useState(false);
  
  // Data states
  const [users, setUsers] = useState<User[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [pendingRegs, setPendingRegs] = useState<PendingRegistration[]>([]);
  const [databaseSummary, setDatabaseSummary] = useState<any>(null);
  
  // Search states
  const [userSearch, setUserSearch] = useState('');
  const [sessionSearch, setSessionSearch] = useState('');
  const [regSearch, setRegSearch] = useState('');
  
  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string; role?: string } | null>(null);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    address: '',
    role: '',
    status: '',
  });

  // Load data functions
  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (error: any) {
      console.error('Error loading users:', error);
      toast.error(error.message || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      const data = await getAllSessions();
      setSessions(data);
    } catch (error: any) {
      console.error('Error loading sessions:', error);
      toast.error(error.message || 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingRegs = async () => {
    setIsLoading(true);
    try {
      const data = await getPendingRegistrations();
      setPendingRegs(data);
    } catch (error: any) {
      console.error('Error loading pending registrations:', error);
      toast.error(error.message || 'Failed to load registrations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDatabaseSummary = async () => {
    setIsLoading(true);
    try {
      const data = await getAllDatabaseData();
      setDatabaseSummary(data.summary);
    } catch (error: any) {
      console.error('Error loading database summary:', error);
      toast.error(error.message || 'Failed to load database summary');
    } finally {
      setIsLoading(false);
    }
  };

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'sessions') {
      loadSessions();
    } else if (activeTab === 'pending') {
      loadPendingRegs();
    } else if (activeTab === 'overview') {
      loadDatabaseSummary();
    }
  }, [activeTab]);

  // Handlers
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address,
      role: user.role,
      status: user.status,
    });
    setEditDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;

    try {
      await updateUserDetails(selectedUser.id, editForm);
      toast.success('User updated successfully');
      setEditDialogOpen(false);
      loadUsers();
    } catch (error: any) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const handleViewDetails = (userId: string) => {
    setSelectedUserId(userId);
    setDetailsDialogOpen(true);
  };

  const handleDeleteClick = (type: string, id: string, name: string, role?: string) => {
    setDeleteTarget({ type, id, name, role });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === 'user') {
        const response = await deleteUser(deleteTarget.id);
        
        // Show detailed feedback for warehouse deletions
        if (response?.deletedWarehouses || response?.deletedWarehouseUsers) {
          const message = `User deleted successfully${
            response.deletedWarehouseUsers 
              ? ` (including ${response.deletedWarehouseUsers} child warehouse${response.deletedWarehouseUsers > 1 ? 's' : ''})` 
              : ''
          }`;
          toast.success(message, { duration: 5000 });
        } else {
          toast.success('User deleted successfully');
        }
        
        loadUsers();
      } else if (deleteTarget.type === 'session') {
        await deleteSession(deleteTarget.id);
        toast.success('Session deleted successfully');
        loadSessions();
      } else if (deleteTarget.type === 'registration') {
        await deletePendingRegistration(deleteTarget.id);
        toast.success('Registration deleted successfully');
        loadPendingRegs();
      }
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    } catch (error: any) {
      console.error('Error deleting:', error);
      toast.error(error.message || 'Failed to delete');
    }
  };

  // Filtered data
  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phoneNumber.includes(userSearch)
  );

  const filteredSessions = sessions.filter(
    (s) =>
      s.userEmail?.toLowerCase().includes(sessionSearch.toLowerCase()) ||
      s.userName?.toLowerCase().includes(sessionSearch.toLowerCase()) ||
      s.token.includes(sessionSearch)
  );

  const filteredRegs = pendingRegs.filter(
    (r) =>
      r.fullName.toLowerCase().includes(regSearch.toLowerCase()) ||
      r.email.toLowerCase().includes(regSearch.toLowerCase()) ||
      r.phoneNumber.includes(regSearch)
  );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'farmer':
        return 'bg-green-500';
      case 'driver':
        return 'bg-blue-500';
      case 'technician':
        return 'bg-orange-500';
      case 'warehouse_manager':
        return 'bg-purple-500';
      case 'admin':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'inactive':
        return 'bg-gray-500';
      case 'suspended':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Database Management</h2>
          <p className="text-gray-600 mt-1">View, edit, and manage all application data</p>
        </div>
        <Button onClick={() => {
          if (activeTab === 'users') loadUsers();
          else if (activeTab === 'sessions') loadSessions();
          else if (activeTab === 'pending') loadPendingRegs();
          else if (activeTab === 'overview') loadDatabaseSummary();
        }}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">
            <Database className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="sessions">
            <Key className="w-4 h-4 mr-2" />
            Sessions ({sessions.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            <FileText className="w-4 h-4 mr-2" />
            Registrations ({pendingRegs.length})
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Database Overview</CardTitle>
              <CardDescription>Summary of all data in the system</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : databaseSummary ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <Users className="w-8 h-8 text-blue-600 mb-2" />
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-gray-900">{databaseSummary.users}</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <Key className="w-8 h-8 text-green-600 mb-2" />
                    <p className="text-sm text-gray-600">Active Sessions</p>
                    <p className="text-gray-900">{databaseSummary.sessions}</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <FileText className="w-8 h-8 text-orange-600 mb-2" />
                    <p className="text-sm text-gray-600">Pending Registrations</p>
                    <p className="text-gray-900">{databaseSummary.pendingRegistrations}</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <Database className="w-8 h-8 text-purple-600 mb-2" />
                    <p className="text-sm text-gray-600">Email Lookups</p>
                    <p className="text-gray-900">{databaseSummary.emailLookups}</p>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-12">No data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>View, edit, and delete user accounts</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No users found</p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>{user.fullName}</TableCell>
                          <TableCell className="text-sm">{user.email}</TableCell>
                          <TableCell className="text-sm">{user.phoneNumber}</TableCell>
                          <TableCell>
                            <Badge className={getRoleBadgeColor(user.role)}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadgeColor(user.status)}>
                              {user.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleViewDetails(user.id)}
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditUser(user)}
                                title="Edit User"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleDeleteClick('user', user.id, user.fullName, user.role)
                                }
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Active Sessions</CardTitle>
                  <CardDescription>View and manage user login sessions</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search sessions..."
                    value={sessionSearch}
                    onChange={(e) => setSessionSearch(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : filteredSessions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Key className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No active sessions</p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Expires</TableHead>
                        <TableHead>Token</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSessions.map((session) => (
                        <TableRow key={session.token}>
                          <TableCell>{session.userName}</TableCell>
                          <TableCell className="text-sm">{session.userEmail}</TableCell>
                          <TableCell>
                            <Badge className={getRoleBadgeColor(session.userRole || '')}>
                              {session.userRole}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {new Date(session.createdAt).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {new Date(session.expiresAt).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">
                            {session.token}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleDeleteClick(
                                  'session',
                                  session.token,
                                  session.userEmail || 'Session'
                                )
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pending Registrations Tab */}
        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pending Registrations</CardTitle>
                  <CardDescription>
                    Registration requests awaiting approval
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search registrations..."
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : filteredRegs.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No pending registrations</p>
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
                        <TableHead>Submitted</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegs.map((reg) => (
                        <TableRow key={reg.id}>
                          <TableCell>{reg.fullName}</TableCell>
                          <TableCell className="text-sm">{reg.email}</TableCell>
                          <TableCell className="text-sm">{reg.phoneNumber}</TableCell>
                          <TableCell className="text-sm max-w-[200px] truncate">
                            {reg.address}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {new Date(reg.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleDeleteClick('registration', reg.email, reg.fullName)
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information and settings
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">
                <Users className="w-4 h-4 inline mr-2" />
                Full Name
              </Label>
              <Input
                id="fullName"
                value={editForm.fullName}
                onChange={(e) =>
                  setEditForm({ ...editForm, fullName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">
                <Phone className="w-4 h-4 inline mr-2" />
                Phone Number
              </Label>
              <Input
                id="phoneNumber"
                value={editForm.phoneNumber}
                onChange={(e) =>
                  setEditForm({ ...editForm, phoneNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={editForm.role}
                onValueChange={(value) => setEditForm({ ...editForm, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="farmer">Farmer</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="technician">Technician</SelectItem>
                  <SelectItem value="warehouse_manager">Warehouse Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="address">
                <MapPin className="w-4 h-4 inline mr-2" />
                Address
              </Label>
              <Input
                id="address"
                value={editForm.address}
                onChange={(e) =>
                  setEditForm({ ...editForm, address: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(value) => setEditForm({ ...editForm, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedUser && (
              <div className="space-y-2 col-span-2 pt-4 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Created: {new Date(selectedUser.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>Updated: {new Date(selectedUser.updatedAt).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveUser}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete{' '}
              <strong>{deleteTarget?.name}</strong> from the database.
              {deleteTarget?.type === 'user' && deleteTarget?.role === 'warehouse_manager' && (
                <span className="block mt-3 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                  <strong>⚠️ Warning:</strong> Deleting this warehouse manager will also permanently delete ALL warehouses created by this manager, including their warehouse accounts and all associated data.
                </span>
              )}
              {deleteTarget?.type === 'user' && deleteTarget?.role === 'warehouse' && (
                <span className="block mt-3 p-3 bg-orange-50 border border-orange-200 rounded text-orange-700">
                  <strong>⚠️ Warning:</strong> Deleting this warehouse will also delete the associated warehouse record and all stock data.
                </span>
              )}
              {deleteTarget?.type === 'user' && deleteTarget?.role !== 'warehouse_manager' && deleteTarget?.role !== 'warehouse' && (
                <span className="block mt-2 text-red-600">
                  Warning: This will also delete all associated sessions and data.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Details Dialog */}
      <UserDetailsDialog
        userId={selectedUserId}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
      />
    </div>
  );
}
