import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { RefreshCw, User, CheckCircle, XCircle, AlertCircle, Key } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

export function LoginDebugger() {
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  const loadDebugInfo = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest('/login-debug');
      setDebugInfo(response);
      toast.success(`Found ${response.totalUsers} users in database`);
    } catch (error: any) {
      console.error('Failed to load debug info:', error);
      toast.error('Failed to load user information');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Login Debugger
            </CardTitle>
            <CardDescription>
              See all registered users and their login status
            </CardDescription>
          </div>
          <Button 
            onClick={loadDebugInfo} 
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Load Users
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!debugInfo && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Click "Load Users" to see all registered users and check why login might be failing.
            </AlertDescription>
          </Alert>
        )}

        {debugInfo && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-blue-50 rounded border border-blue-200">
                <p className="text-xs text-blue-600 font-medium">Total Users</p>
                <p className="text-2xl font-bold text-blue-700">{debugInfo.totalUsers}</p>
              </div>
              <div className="p-3 bg-green-50 rounded border border-green-200">
                <p className="text-xs text-green-600 font-medium">Active</p>
                <p className="text-2xl font-bold text-green-700">{debugInfo.activeCount}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded border border-orange-200">
                <p className="text-xs text-orange-600 font-medium">Pending</p>
                <p className="text-2xl font-bold text-orange-700">{debugInfo.pendingCount}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded border border-purple-200">
                <p className="text-xs text-purple-600 font-medium">Admins</p>
                <p className="text-2xl font-bold text-purple-700">{debugInfo.adminCount}</p>
              </div>
            </div>

            {/* Hint */}
            {debugInfo.hint && (
              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  {debugInfo.hint}
                </AlertDescription>
              </Alert>
            )}

            {/* User List */}
            <div className="space-y-2">
              <h4 className="font-medium">All Registered Users:</h4>
              
              {debugInfo.users.length === 0 ? (
                <Alert className="bg-yellow-50 border-yellow-200">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <strong>No users found in database!</strong>
                    <br />
                    You need to create an admin account first before you can login.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {debugInfo.users.map((user: any, index: number) => (
                    <div 
                      key={index}
                      className={`p-3 rounded border ${
                        user.status === 'active' 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-orange-50 border-orange-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-sm break-all">{user.email}</p>
                            <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                              {user.status}
                            </Badge>
                            <Badge variant="outline">
                              {user.role}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{user.fullName}</p>
                          
                          <div className="flex items-center gap-4 mt-2">
                            {/* Password Hash Status */}
                            <div className="flex items-center gap-1">
                              {user.hasPasswordHash ? (
                                <>
                                  <CheckCircle className="h-3 w-3 text-green-600" />
                                  <span className="text-xs text-green-700">
                                    Password: ✓ ({user.passwordHashLength} chars)
                                  </span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 text-red-600" />
                                  <span className="text-xs text-red-700">
                                    Password: ✗ MISSING
                                  </span>
                                </>
                              )}
                            </div>
                            
                            {/* Hash Prefix (shows bcrypt format) */}
                            {user.passwordHashPrefix && (
                              <div className="flex items-center gap-1">
                                <Key className="h-3 w-3 text-gray-500" />
                                <span className="text-xs text-gray-600 font-mono">
                                  {user.passwordHashPrefix}...
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {user.status === 'active' && user.hasPasswordHash ? (
                            <div className="flex items-center gap-1">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <span className="text-xs text-green-700 font-medium">Can Login</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <XCircle className="h-5 w-5 text-red-600" />
                              <span className="text-xs text-red-700 font-medium">
                                {!user.hasPasswordHash ? 'No Password' : 'Inactive'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Warnings */}
                      {!user.hasPasswordHash && (
                        <Alert className="mt-2 bg-red-50 border-red-200">
                          <XCircle className="h-3 w-3 text-red-600" />
                          <AlertDescription className="text-xs text-red-800">
                            ⚠️ This user has no password hash! They cannot login. The account may be corrupted.
                          </AlertDescription>
                        </Alert>
                      )}
                      
                      {user.status !== 'active' && (
                        <Alert className="mt-2 bg-orange-50 border-orange-200">
                          <AlertCircle className="h-3 w-3 text-orange-600" />
                          <AlertDescription className="text-xs text-orange-800">
                            ℹ️ Account is {user.status}. {user.status === 'pending' ? 'Needs admin approval.' : 'Contact administrator.'}
                          </AlertDescription>
                        </Alert>
                      )}
                      
                      {user.passwordHashPrefix && !user.passwordHashPrefix.startsWith('$2') && (
                        <Alert className="mt-2 bg-yellow-50 border-yellow-200">
                          <AlertCircle className="h-3 w-3 text-yellow-600" />
                          <AlertDescription className="text-xs text-yellow-800">
                            ⚠️ Password hash format looks incorrect (should start with $2). Login may fail.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instructions */}
            <Alert className="bg-gray-50 border-gray-200">
              <AlertCircle className="h-4 w-4 text-gray-600" />
              <AlertDescription className="text-gray-700">
                <strong>How to use this debugger:</strong>
                <ul className="list-disc ml-4 mt-2 space-y-1 text-sm">
                  <li>Check if your email appears in the list above</li>
                  <li>Verify your account status is "active" (green badge)</li>
                  <li>Ensure "Can Login" shows with a green checkmark</li>
                  <li>If status is "pending", wait for admin approval</li>
                  <li>If "No Password" shows, the account is corrupted - contact admin</li>
                  <li>Email must match exactly (case-insensitive)</li>
                </ul>
              </AlertDescription>
            </Alert>
          </>
        )}
      </CardContent>
    </Card>
  );
}
