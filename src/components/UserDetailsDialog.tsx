import { useState, useEffect } from 'react';
import { getUserDetails, UserDetails } from '../utils/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Shield,
  Activity,
  Key,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
  Monitor,
  Globe,
  LogIn,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface UserDetailsDialogProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailsDialog({ userId, open, onOpenChange }: UserDetailsDialogProps) {
  const [details, setDetails] = useState<UserDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && userId) {
      loadUserDetails();
    }
  }, [open, userId]);

  const loadUserDetails = async () => {
    if (!userId) return;

    // Check if we have a valid session before trying to load
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      console.error('[UserDetailsDialog] No auth token found in localStorage');
      console.error('[UserDetailsDialog] Available keys:', Object.keys(localStorage));
      toast.error('Session expired. Please log in again.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await getUserDetails(userId);
      setDetails(data);
    } catch (error: any) {
      console.error('Error loading user details:', error);
      
      // If unauthorized, suggest re-login
      if (error.message?.includes('Unauthorized') || error.message?.includes('expired')) {
        toast.error('Your session has expired. Please log in again.');
      } else {
        toast.error(error.message || 'Failed to load user details');
      }
    } finally {
      setIsLoading(false);
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDeviceInfo = (userAgent: string) => {
    if (userAgent.includes('Mobile')) return 'Mobile';
    if (userAgent.includes('Tablet')) return 'Tablet';
    return 'Desktop';
  };

  const getBrowserInfo = (userAgent: string) => {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            User Details
          </DialogTitle>
          <DialogDescription>
            Complete information and activity history
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : details ? (
          <ScrollArea className="max-h-[calc(90vh-120px)]">
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="sessions">Sessions</TabsTrigger>
                <TabsTrigger value="registration">Registration</TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User className="w-4 h-4" />
                          <span>Full Name</span>
                        </div>
                        <p className="text-gray-900">{details.user.fullName}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4" />
                          <span>Email</span>
                        </div>
                        <p className="text-gray-900">{details.user.email}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>Phone Number</span>
                        </div>
                        <p className="text-gray-900">{details.user.phoneNumber}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Shield className="w-4 h-4" />
                          <span>Role</span>
                        </div>
                        <Badge className={getRoleBadgeColor(details.user.role)}>
                          {details.user.role}
                        </Badge>
                      </div>

                      <div className="space-y-2 col-span-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>Address</span>
                        </div>
                        <p className="text-gray-900">{details.user.address}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Account Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Activity className="w-4 h-4" />
                          <span>Status</span>
                        </div>
                        <Badge className={getStatusBadgeColor(details.user.status)}>
                          {details.user.status}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>Created</span>
                        </div>
                        <p className="text-sm">{formatDate(details.user.createdAt)}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>Last Updated</span>
                        </div>
                        <p className="text-sm">{formatDate(details.user.updatedAt)}</p>
                      </div>

                      {details.approverInfo && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <UserCheck className="w-4 h-4" />
                            <span>Approved By</span>
                          </div>
                          <p className="text-sm">
                            {details.approverInfo.fullName}
                            <br />
                            <span className="text-gray-500">{details.approverInfo.email}</span>
                          </p>
                        </div>
                      )}

                      {details.user.approvedAt && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>Approved On</span>
                          </div>
                          <p className="text-sm">{formatDate(details.user.approvedAt)}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <LogIn className="w-6 h-6 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-600">Total Logins</p>
                        <p className="text-gray-900">{details.statistics.totalLogins}</p>
                      </div>

                      <div className="p-4 bg-green-50 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
                        <p className="text-sm text-gray-600">Successful</p>
                        <p className="text-gray-900">{details.statistics.successfulLogins}</p>
                      </div>

                      <div className="p-4 bg-red-50 rounded-lg">
                        <XCircle className="w-6 h-6 text-red-600 mb-2" />
                        <p className="text-sm text-gray-600">Failed</p>
                        <p className="text-gray-900">{details.statistics.failedLogins}</p>
                      </div>

                      <div className="p-4 bg-purple-50 rounded-lg">
                        <Key className="w-6 h-6 text-purple-600 mb-2" />
                        <p className="text-sm text-gray-600">Active Sessions</p>
                        <p className="text-gray-900">{details.statistics.activeSessions}</p>
                      </div>
                    </div>

                    {details.statistics.lastLogin && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Last Login</p>
                        <p className="text-gray-900">{formatDate(details.statistics.lastLogin)}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Activity Tab */}
              <TabsContent value="activity" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Login History</CardTitle>
                    <CardDescription>Last 20 login attempts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {details.loginHistory.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Activity className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>No login history available</p>
                      </div>
                    ) : (
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Timestamp</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>IP Address</TableHead>
                              <TableHead>Device</TableHead>
                              <TableHead>Browser</TableHead>
                              <TableHead>Remember Me</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {details.loginHistory.map((record, index) => (
                              <TableRow key={index}>
                                <TableCell className="text-sm">
                                  {formatDate(record.timestamp)}
                                </TableCell>
                                <TableCell>
                                  {record.success ? (
                                    <Badge className="bg-green-500">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Success
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-red-500">
                                      <XCircle className="w-3 h-3 mr-1" />
                                      Failed
                                    </Badge>
                                  )}
                                </TableCell>
                                <TableCell className="text-sm">
                                  <div className="flex items-center gap-1">
                                    <Globe className="w-3 h-3 text-gray-400" />
                                    {record.ipAddress}
                                  </div>
                                </TableCell>
                                <TableCell className="text-sm">
                                  <div className="flex items-center gap-1">
                                    <Monitor className="w-3 h-3 text-gray-400" />
                                    {getDeviceInfo(record.userAgent)}
                                  </div>
                                </TableCell>
                                <TableCell className="text-sm">
                                  {getBrowserInfo(record.userAgent)}
                                </TableCell>
                                <TableCell>
                                  {record.rememberMe ? (
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-gray-300" />
                                  )}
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
                    <CardTitle>Active Sessions</CardTitle>
                    <CardDescription>
                      Currently active login sessions for this user
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {details.sessions.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Key className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>No active sessions</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {details.sessions.map((session) => (
                          <div
                            key={session.token}
                            className="p-4 border rounded-lg space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Key className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-900">Session Token</span>
                              </div>
                              <Badge className="bg-green-500">Active</Badge>
                            </div>

                            <div className="text-sm text-gray-500 font-mono break-all">
                              {session.token}
                            </div>

                            <Separator className="my-2" />

                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">Created</p>
                                <p className="text-gray-900">
                                  {formatDate(session.createdAt)}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">Expires</p>
                                <p className="text-gray-900">
                                  {formatDate(session.expiresAt)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Registration Tab */}
              <TabsContent value="registration" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Registration Information</CardTitle>
                    <CardDescription>
                      Original registration request details
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {details.registrationData ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <FileText className="w-4 h-4" />
                              <span>Registration ID</span>
                            </div>
                            <p className="text-sm text-gray-900">
                              {details.registrationData.id}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>Submitted On</span>
                            </div>
                            <p className="text-sm">
                              {formatDate(details.registrationData.createdAt)}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <User className="w-4 h-4" />
                              <span>Full Name</span>
                            </div>
                            <p className="text-gray-900">
                              {details.registrationData.fullName}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Mail className="w-4 h-4" />
                              <span>Email</span>
                            </div>
                            <p className="text-gray-900">{details.registrationData.email}</p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone className="w-4 h-4" />
                              <span>Phone Number</span>
                            </div>
                            <p className="text-gray-900">
                              {details.registrationData.phoneNumber}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Activity className="w-4 h-4" />
                              <span>Status</span>
                            </div>
                            <Badge className="bg-blue-500">
                              {details.registrationData.status}
                            </Badge>
                          </div>

                          <div className="space-y-2 col-span-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>Address</span>
                            </div>
                            <p className="text-gray-900">
                              {details.registrationData.address}
                            </p>
                          </div>
                        </div>

                        {details.approverInfo && (
                          <>
                            <Separator />
                            <div className="p-4 bg-green-50 rounded-lg">
                              <p className="text-sm text-gray-600 mb-2">Approval Details</p>
                              <p className="text-gray-900">
                                Approved by <strong>{details.approverInfo.fullName}</strong>
                              </p>
                              <p className="text-sm text-gray-600">
                                {details.approverInfo.email}
                              </p>
                              {details.user.approvedAt && (
                                <p className="text-sm text-gray-600 mt-2">
                                  on {formatDate(details.user.approvedAt)}
                                </p>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>No registration data available</p>
                        <p className="text-sm mt-2">
                          Registration data may have been deleted after approval
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </ScrollArea>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No user details available</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
