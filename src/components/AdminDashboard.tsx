import { useState, useEffect } from 'react';
import { getCurrentUser, logout, getAllUsers, updateUser, User, verifySession } from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';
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
import { LogOut, Shield, Users, UserCheck, Settings, BarChart3, Loader2, Database, FileCheck, Mail, Activity, Package, Wrench, Menu, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { PendingRegistrations } from './PendingRegistrations';
import { DataManagement } from './DataManagement';
import { UserDetailsDialog } from './UserDetailsDialog';
import { FarmerDocumentsAdmin } from './FarmerDocumentsAdmin';
import Messaging from './Messaging';
import { ActivityFeed } from './ActivityFeed';
import { AdminProfile } from './AdminProfile';
import { UserSearch } from './UserSearch';
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { NotificationCenter } from './NotificationCenter';
import { AdminAnalytics } from './AdminAnalytics';
import { UserFixUtility } from './UserFixUtility';
import { WarehouseCleanupUtility } from './WarehouseCleanupUtility';
import { EmergencyWarehouseClear } from './EmergencyWarehouseClear';
import { QuickWarehouseDelete } from './QuickWarehouseDelete';
import { DatabaseViewer } from './DatabaseViewer';

interface AdminDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('feed');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [viewingProfile, setViewingProfile] = useState<string | null>(null);
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

  const navItems: NavItem[] = [
    { id: 'feed', label: 'Activity Feed', icon: <Activity className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'database', label: 'Database Viewer', icon: <Database className="w-5 h-5" /> },
    { id: 'users', label: 'All Users', icon: <Users className="w-5 h-5" /> },
    { id: 'registrations', label: 'Registrations', icon: <UserCheck className="w-5 h-5" /> },
    { id: 'documents', label: 'Documents', icon: <FileCheck className="w-5 h-5" /> },
    { id: 'procurement', label: 'Procurement', icon: <Package className="w-5 h-5" /> },
    { id: 'data', label: 'Data Management', icon: <Settings className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <Mail className="w-5 h-5" /> },
    { id: 'utilities', label: 'Utilities', icon: <Wrench className="w-5 h-5" /> },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      onLogout();
    } catch (error: any) {
      // Even if logout fails (e.g., expired session), still redirect to login
      console.log('[Logout] Completing logout despite error:', error?.message || error);
      toast.success('Logged out successfully');
      onLogout();
    }
  };

  const loadUsers = async () => {
    // Check if we have a valid session before trying to load
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      console.error('[AdminDashboard] No auth token found when loading users');
      console.error('[AdminDashboard] Available keys:', Object.keys(localStorage));
      toast.error('Session expired. Please log in again.');
      handleLogout();
      return;
    }

    setIsLoading(true);
    try {
      const users = await getAllUsers();
      setAllUsers(users);
    } catch (error: any) {
      console.error('Error loading users:', error);
      
      // If unauthorized, force logout
      if (error.message?.includes('Unauthorized') || error.message?.includes('expired')) {
        toast.error('Your session has expired. Please log in again.');
        handleLogout();
      } else {
        toast.error(error.message || 'Failed to load users');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Verify session on mount
  useEffect(() => {
    const checkSession = async () => {
      const isValid = await verifySession();
      if (!isValid) {
        console.error('[AdminDashboard] Session verification failed on mount');
        toast.error('Your session has expired. Please log in again.');
        handleLogout();
      }
    };
    
    checkSession();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab]);

  const handleUpdateUserStatus = async (userId: string, status: string) => {
    try {
      await updateUser(userId, { status });
      toast.success('User status updated');
      await loadUsers();
    } catch (error: any) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    try {
      await updateUser(userId, { role });
      toast.success('User role updated');
      await loadUsers();
    } catch (error: any) {
      console.error('Error updating user:', error);
      toast.error(error.message || 'Failed to update user');
    }
  };

  const handleViewDetails = (userId: string) => {
    setSelectedUserId(userId);
    setDetailsDialogOpen(true);
  };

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
      case 'warehouse':
        return 'bg-cyan-500';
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

  const userStats = {
    total: allUsers.length,
    farmers: allUsers.filter((u) => u.role === 'farmer').length,
    drivers: allUsers.filter((u) => u.role === 'driver').length,
    technicians: allUsers.filter((u) => u.role === 'technician').length,
    warehouseManagers: allUsers.filter((u) => u.role === 'warehouse_manager').length,
    warehouses: allUsers.filter((u) => u.role === 'warehouse').length,
    admins: allUsers.filter((u) => u.role === 'admin').length,
    active: allUsers.filter((u) => u.status === 'active').length,
  };

  // Filter users based on selected role
  const filteredUsers = roleFilter === 'all' 
    ? allUsers 
    : allUsers.filter(u => u.role === roleFilter);

  const renderContent = () => {
    switch (activeTab) {
      case 'feed':
        return <ActivityFeed />;

      case 'profile':
        return (
          <AdminProfile
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            userEmail={user?.email || ''}
          />
        );

      case 'analytics':
        return <AdminAnalytics />;

      case 'database':
        return <DatabaseViewer />;

      case 'registrations':
        return <PendingRegistrations />;

      case 'users':
        return (
          <div>
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>
                  Manage all registered users - Currently showing {filteredUsers.length} of {allUsers.length} users
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Role Filter */}
                <div className="mb-6 flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700">Filter by Role:</label>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        All Roles ({userStats.total})
                      </SelectItem>
                      <SelectItem value="farmer">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('farmer')}>Farmer</Badge>
                          <span>({userStats.farmers})</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="driver">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('driver')}>Driver</Badge>
                          <span>({userStats.drivers})</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="technician">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('technician')}>Technician</Badge>
                          <span>({userStats.technicians})</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="warehouse_manager">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('warehouse_manager')}>Warehouse Manager</Badge>
                          <span>({userStats.warehouseManagers})</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="warehouse">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('warehouse')}>Warehouse</Badge>
                          <span>({userStats.warehouses})</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor('admin')}>Admin</Badge>
                          <span>({userStats.admins})</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                  </div>
                ) : allUsers.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>No users found</p>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>No users found with selected role filter</p>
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
                          <TableHead>Registered</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell>{u.fullName}</TableCell>
                            <TableCell>{u.email}</TableCell>
                            <TableCell>{u.phoneNumber}</TableCell>
                            <TableCell>
                              <Select
                                value={u.role}
                                onValueChange={(value) => handleUpdateUserRole(u.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="farmer">
                                    <Badge className={getRoleBadgeColor('farmer')}>Farmer</Badge>
                                  </SelectItem>
                                  <SelectItem value="driver">
                                    <Badge className={getRoleBadgeColor('driver')}>Driver</Badge>
                                  </SelectItem>
                                  <SelectItem value="technician">
                                    <Badge className={getRoleBadgeColor('technician')}>
                                      Technician
                                    </Badge>
                                  </SelectItem>
                                  <SelectItem value="warehouse_manager">
                                    <Badge className={getRoleBadgeColor('warehouse_manager')}>
                                      Warehouse Manager
                                    </Badge>
                                  </SelectItem>
                                  <SelectItem value="warehouse">
                                    <Badge className={getRoleBadgeColor('warehouse')}>
                                      Warehouse
                                    </Badge>
                                  </SelectItem>
                                  <SelectItem value="admin">
                                    <Badge className={getRoleBadgeColor('admin')}>Admin</Badge>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={u.status}
                                onValueChange={(value) => handleUpdateUserStatus(u.id, value)}
                              >
                                <SelectTrigger className="w-28">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">
                                    <Badge className={getStatusBadgeColor('active')}>Active</Badge>
                                  </SelectItem>
                                  <SelectItem value="inactive">
                                    <Badge className={getStatusBadgeColor('inactive')}>
                                      Inactive
                                    </Badge>
                                  </SelectItem>
                                  <SelectItem value="suspended">
                                    <Badge className={getStatusBadgeColor('suspended')}>
                                      Suspended
                                    </Badge>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {new Date(u.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleViewDetails(u.id)}
                              >
                                View Details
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
          </div>
        );

      case 'documents':
        return <FarmerDocumentsAdmin />;

      case 'messages':
        return <Messaging />;

      case 'procurement':
        return trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="admin"
          />
        ) : (
          <ProcurementSystem
            userRole="admin"
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        );

      case 'utilities':
        return (
          <div className="space-y-6">
            <QuickWarehouseDelete />
            <EmergencyWarehouseClear />
            <UserFixUtility />
            <WarehouseCleanupUtility />
          </div>
        );

      case 'data':
        return <DataManagement />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center gap-3 px-4 border-b">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900 text-sm">CropTrace360</h1>
            <Badge className="bg-red-500 text-xs">Admin Portal</Badge>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === item.id
                  ? "bg-red-50 text-red-600 border-r-4 border-red-600"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 lg:px-8">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-gray-900 text-sm">{user?.fullName}</p>
              <p className="text-xs text-gray-600">{user?.email}</p>
            </div>
            <NotificationCenter />
            <Button variant="outline" onClick={handleLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {renderContent()}
        </main>
      </div>

      {/* User Details Dialog */}
      <UserDetailsDialog
        userId={selectedUserId}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
      />
    </div>
  );
}
