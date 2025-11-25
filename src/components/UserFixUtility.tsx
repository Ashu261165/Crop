import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { 
  Wrench, 
  Search, 
  RefreshCw, 
  Key, 
  Users, 
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { apiCall } from '../utils/api';

interface UserInfo {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  hasPasswordHash: boolean;
  passwordHashValid: boolean;
  createdAt: string;
}

export function UserFixUtility() {
  const [isLoading, setIsLoading] = useState(false);
  const [allUsers, setAllUsers] = useState<UserInfo[]>([]);
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fixRoleEmail, setFixRoleEmail] = useState('');
  const [newRole, setNewRole] = useState('');

  const handleFixAllRoles = async () => {
    setIsLoading(true);
    try {
      const response = await apiCall('/admin/fix-users', {
        method: 'POST',
        body: JSON.stringify({ action: 'fix_roles' })
      }, true);

      if (response.results.fixed.length > 0) {
        toast.success(response.results.summary);
        console.log('Fixed users:', response.results.fixed);
      } else {
        toast.info('No users found with incorrect roles');
      }
    } catch (error: any) {
      console.error('Error fixing roles:', error);
      toast.error(error.message || 'Failed to fix roles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleListAllUsers = async () => {
    setIsLoading(true);
    try {
      const response = await apiCall('/admin/fix-users', {
        method: 'POST',
        body: JSON.stringify({ action: 'list_users' })
      }, true);

      setAllUsers(response.users);
      toast.success(`Loaded ${response.total} users`);
    } catch (error: any) {
      console.error('Error listing users:', error);
      toast.error(error.message || 'Failed to list users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLookupUser = async () => {
    if (!lookupEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiCall(`/admin/user-lookup/${encodeURIComponent(lookupEmail)}`, {}, true);
      setLookupResult(response);
      
      if (response.found) {
        toast.success('User found');
      } else {
        toast.warning('User not found');
      }
    } catch (error: any) {
      console.error('Error looking up user:', error);
      toast.error(error.message || 'Failed to lookup user');
      setLookupResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetEmail.trim() || !newPassword.trim()) {
      toast.error('Please enter email and new password');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiCall('/admin/fix-users', {
        method: 'POST',
        body: JSON.stringify({ 
          action: 'reset_password',
          email: resetEmail,
          newPassword 
        })
      }, true);

      toast.success(response.results.summary);
      setResetEmail('');
      setNewPassword('');
    } catch (error: any) {
      console.error('Error resetting password:', error);
      toast.error(error.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFixUserRole = async () => {
    if (!fixRoleEmail.trim() || !newRole.trim()) {
      toast.error('Please enter email and new role');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiCall('/admin/fix-users', {
        method: 'POST',
        body: JSON.stringify({ 
          action: 'fix_user_role',
          email: fixRoleEmail,
          newRole 
        })
      }, true);

      toast.success(response.results.summary);
      setFixRoleEmail('');
      setNewRole('');
      
      // Refresh user list if it's visible
      if (allUsers.length > 0) {
        handleListAllUsers();
      }
    } catch (error: any) {
      console.error('Error fixing role:', error);
      toast.error(error.message || 'Failed to fix role');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-500';
      case 'farmer': return 'bg-green-500';
      case 'technician': return 'bg-orange-500';
      case 'driver': return 'bg-blue-500';
      case 'warehouse_manager': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-2">User Fix Utility</h2>
        <p className="text-gray-600">
          Diagnostic and repair tools for user accounts and authentication issues
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Use these tools to fix common user account issues including incorrect roles, 
          password problems, and authentication errors.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="quick-fix" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="quick-fix">Quick Fix</TabsTrigger>
          <TabsTrigger value="lookup">User Lookup</TabsTrigger>
          <TabsTrigger value="password">Reset Password</TabsTrigger>
          <TabsTrigger value="users">All Users</TabsTrigger>
        </TabsList>

        {/* Quick Fix Tab */}
        <TabsContent value="quick-fix" className="space-y-4">
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="text-gray-900 mb-2">Fix All Incorrect Roles</h3>
              <p className="text-gray-600 text-sm mb-4">
                Automatically fix all users with role 'warehouse_management' to 'warehouse_manager'
              </p>
              <Button 
                onClick={handleFixAllRoles} 
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Fixing...
                  </>
                ) : (
                  <>
                    <Wrench className="w-4 h-4 mr-2" />
                    Fix All Roles
                  </>
                )}
              </Button>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-gray-900 mb-2">Fix Specific User Role</h3>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="fixRoleEmail">User Email</Label>
                  <Input
                    id="fixRoleEmail"
                    type="email"
                    placeholder="user@example.com"
                    value={fixRoleEmail}
                    onChange={(e) => setFixRoleEmail(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="newRole">New Role</Label>
                  <select
                    id="newRole"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                  >
                    <option value="">Select role...</option>
                    <option value="farmer">Farmer</option>
                    <option value="driver">Driver</option>
                    <option value="technician">Technician</option>
                    <option value="warehouse_manager">Warehouse Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <Button 
                  onClick={handleFixUserRole} 
                  disabled={isLoading || !fixRoleEmail || !newRole}
                >
                  <Wrench className="w-4 h-4 mr-2" />
                  Update Role
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* User Lookup Tab */}
        <TabsContent value="lookup" className="space-y-4">
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="lookupEmail">Email Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="lookupEmail"
                    type="email"
                    placeholder="user@example.com"
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleLookupUser()}
                  />
                  <Button onClick={handleLookupUser} disabled={isLoading}>
                    <Search className="w-4 h-4 mr-2" />
                    Lookup
                  </Button>
                </div>
              </div>

              {lookupResult && (
                <div className="border rounded-lg p-4 space-y-3">
                  {lookupResult.found ? (
                    <>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-green-700">User Found</span>
                        <Badge className={`ml-auto ${lookupResult.status === 'pending' ? 'bg-yellow-500' : 'bg-green-500'}`}>
                          {lookupResult.status}
                        </Badge>
                      </div>

                      {lookupResult.status === 'active' && lookupResult.user && (
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-600">Email:</span>
                            <p className="text-gray-900">{lookupResult.user.email}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Full Name:</span>
                            <p className="text-gray-900">{lookupResult.user.fullName}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Role:</span>
                            <p>
                              <Badge className={getRoleBadgeColor(lookupResult.user.role)}>
                                {lookupResult.user.role}
                              </Badge>
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Status:</span>
                            <p className="text-gray-900">{lookupResult.user.status}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Password Hash:</span>
                            <p className={lookupResult.user.passwordHashValid ? 'text-green-600' : 'text-red-600'}>
                              {lookupResult.user.passwordHashValid ? '✓ Valid' : '✗ Invalid'}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Hash Length:</span>
                            <p className="text-gray-900">{lookupResult.user.passwordHashLength}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="text-gray-600">Active Sessions:</span>
                            <p className="text-gray-900">
                              {lookupResult.sessions.active} / {lookupResult.sessions.total} total
                            </p>
                          </div>
                        </div>
                      )}

                      {lookupResult.status === 'pending' && lookupResult.data && (
                        <div className="text-sm">
                          <p className="text-yellow-700">This user has a pending registration awaiting admin approval</p>
                          <div className="mt-2 space-y-1">
                            <p><span className="text-gray-600">Name:</span> {lookupResult.data.fullName}</p>
                            <p><span className="text-gray-600">Email:</span> {lookupResult.data.email}</p>
                            <p><span className="text-gray-600">Phone:</span> {lookupResult.data.phoneNumber}</p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle className="w-5 h-5" />
                      <span>{lookupResult.message}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Password Reset Tab */}
        <TabsContent value="password" className="space-y-4">
          <Card className="p-6">
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Use this to reset a user's password if they're unable to log in. 
                The new password should be at least 8 characters long.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div>
                <Label htmlFor="resetEmail">User Email</Label>
                <Input
                  id="resetEmail"
                  type="email"
                  placeholder="user@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password (min 8 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                {newPassword && newPassword.length < 8 && (
                  <p className="text-red-600 text-sm mt-1">Password must be at least 8 characters</p>
                )}
              </div>
              <Button 
                onClick={handleResetPassword} 
                disabled={isLoading || !resetEmail || newPassword.length < 8}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Key className="w-4 h-4 mr-2" />
                Reset Password
              </Button>
            </div>
          </Card>
        </TabsContent>

        {/* All Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              {allUsers.length > 0 ? `Showing ${allUsers.length} users` : 'Click "Load Users" to view all users'}
            </p>
            <Button onClick={handleListAllUsers} disabled={isLoading} variant="outline">
              <Users className="w-4 h-4 mr-2" />
              {isLoading ? 'Loading...' : 'Load Users'}
            </Button>
          </div>

          {allUsers.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Password</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono text-sm">{user.email}</TableCell>
                      <TableCell>{user.fullName}</TableCell>
                      <TableCell>
                        <Badge className={getRoleBadgeColor(user.role)}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={user.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.passwordHashValid ? (
                          <span className="text-green-600 text-sm">✓ Valid</span>
                        ) : (
                          <span className="text-red-600 text-sm">✗ Invalid</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
