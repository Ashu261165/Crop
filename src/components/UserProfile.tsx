import { useState, useEffect } from 'react';
import { getUserProfile, UserProfile as UserProfileData } from '../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Button } from './ui/button';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Activity,
  FileCheck,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface UserProfileProps {
  userId: string;
  onBack: () => void;
}

export function UserProfile({ userId, onBack }: UserProfileProps) {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const data = await getUserProfile(userId);
      setProfile(data);
    } catch (error: any) {
      console.error('Error loading profile:', error);
      toast.error(error.message || 'Failed to load user profile');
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

  const getVerificationBadgeColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-500';
      case 'pending_verification':
        return 'bg-yellow-500';
      case 'not_verified':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">User not found</p>
        <Button onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const { user, activities, statistics, loginHistory, documents, verificationTasks, approverInfo } = profile;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h2 className="text-gray-900">User Profile</h2>
      </div>

      {/* Profile Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl">
              {user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-gray-900">{user.fullName}</h3>
                <Badge className={getRoleBadgeColor(user.role)}>
                  {user.role}
                </Badge>
                <Badge className={getStatusBadgeColor(user.status)}>
                  {user.status}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{user.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{user.phoneNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{user.address}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {approverInfo && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Approved by: <span className="font-medium">{approverInfo.fullName}</span> ({approverInfo.email})
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Logins</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{statistics.totalLogins}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Active Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{statistics.activeSessions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{statistics.totalActivities}</p>
          </CardContent>
        </Card>
        {user.role === 'farmer' && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Documents Submitted</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-900">{statistics.documentsSubmitted}</p>
            </CardContent>
          </Card>
        )}
        {user.role === 'technician' && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Verifications Done</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-900">{statistics.verificationsCompleted}</p>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Last Login</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">{formatTimestamp(statistics.lastLogin)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="activities">
        <TabsList>
          <TabsTrigger value="activities">
            <Activity className="w-4 h-4 mr-2" />
            Activities ({activities.length})
          </TabsTrigger>
          <TabsTrigger value="login-history">
            <Clock className="w-4 h-4 mr-2" />
            Login History
          </TabsTrigger>
          {user.role === 'farmer' && documents.length > 0 && (
            <TabsTrigger value="documents">
              <FileCheck className="w-4 h-4 mr-2" />
              Documents ({documents.length})
            </TabsTrigger>
          )}
          {user.role === 'technician' && verificationTasks.length > 0 && (
            <TabsTrigger value="verifications">
              <CheckCircle className="w-4 h-4 mr-2" />
              Verifications ({verificationTasks.length})
            </TabsTrigger>
          )}
        </TabsList>

        {/* Activities Tab */}
        <TabsContent value="activities">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>All activities performed by this user</CardDescription>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No activities yet</p>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {activities.map((activity) => (
                      <div key={activity.id} className="p-3 border rounded-lg">
                        <p className="text-gray-700 text-sm mb-1">{activity.description}</p>
                        <p className="text-xs text-gray-500">{formatTimestamp(activity.timestamp)}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Login History Tab */}
        <TabsContent value="login-history">
          <Card>
            <CardHeader>
              <CardTitle>Login History</CardTitle>
              <CardDescription>Recent login attempts and sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {loginHistory.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No login history</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Remember Me</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loginHistory.map((login, index) => (
                        <TableRow key={index}>
                          <TableCell className="text-sm">{formatTimestamp(login.timestamp)}</TableCell>
                          <TableCell>
                            {login.success ? (
                              <Badge className="bg-green-500">Success</Badge>
                            ) : (
                              <Badge className="bg-red-500">Failed</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">{login.ipAddress}</TableCell>
                          <TableCell>
                            {login.rememberMe ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-gray-400" />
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

        {/* Documents Tab (Farmer only) */}
        {user.role === 'farmer' && (
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Submitted Documents</CardTitle>
                <CardDescription>Farmer verification documents</CardDescription>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No documents submitted</p>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Farmer Name</TableHead>
                          <TableHead>Aadhar Number</TableHead>
                          <TableHead>Farm Size</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Submitted</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {documents.map((doc) => (
                          <TableRow key={doc.id}>
                            <TableCell>{doc.farmerName}</TableCell>
                            <TableCell className="text-sm">{doc.aadharNumber}</TableCell>
                            <TableCell className="text-sm">{doc.farmSizeAcres} acres</TableCell>
                            <TableCell>
                              <Badge className={getVerificationBadgeColor(doc.status)}>
                                {doc.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {formatTimestamp(doc.submittedAt)}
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
        )}

        {/* Verifications Tab (Technician only) */}
        {user.role === 'technician' && (
          <TabsContent value="verifications">
            <Card>
              <CardHeader>
                <CardTitle>Verification Tasks</CardTitle>
                <CardDescription>Documents verified by this technician</CardDescription>
              </CardHeader>
              <CardContent>
                {verificationTasks.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No verification tasks</p>
                ) : (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Farmer Name</TableHead>
                          <TableHead>Aadhar Number</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Verified At</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {verificationTasks.map((doc) => (
                          <TableRow key={doc.id}>
                            <TableCell>{doc.farmerName}</TableCell>
                            <TableCell className="text-sm">{doc.aadharNumber}</TableCell>
                            <TableCell>
                              <Badge className={getVerificationBadgeColor(doc.status)}>
                                {doc.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {formatTimestamp(doc.verifiedAt)}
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
        )}
      </Tabs>
    </div>
  );
}
