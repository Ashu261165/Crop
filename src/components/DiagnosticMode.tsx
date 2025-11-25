import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, Database, Users, ChevronDown, ChevronUp, Key, TestTube } from 'lucide-react';
import { checkBackendHealth, checkAdminExists, getCurrentUser } from '../utils/api';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { PasswordReset } from './PasswordReset';
import { TestLogin } from './TestLogin';

interface DiagnosticData {
  users?: {
    total: number;
    admins: number;
    farmers: number;
    drivers: number;
    technicians: number;
    warehouseManagers: number;
    active: number;
    list: Array<{
      id: string;
      email: string;
      role: string;
      status: string;
      hasPasswordHash: boolean;
      passwordHashValid: boolean;
    }>;
  };
  pendingRegistrations?: {
    total: number;
    list: Array<{
      email: string;
      status: string;
    }>;
  };
}

export function DiagnosticMode({ onClose }: { onClose: () => void }) {
  const [diagnostics, setDiagnostics] = useState({
    browser: { status: 'checking', message: '' },
    network: { status: 'checking', message: '' },
    backend: { status: 'checking', message: '' },
    storage: { status: 'checking', message: '' },
    config: { status: 'checking', message: '' },
  });
  const [detailedData, setDetailedData] = useState<DiagnosticData | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<{
    id: string;
    email: string;
    name: string;
  } | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [testEmail, setTestEmail] = useState('');

  const runDiagnostics = async () => {
    // Check browser
    const browserCheck = {
      status: 'success' as const,
      message: `${navigator.userAgent.split(' ').slice(-2).join(' ')}`
    };
    setDiagnostics(prev => ({ ...prev, browser: browserCheck }));

    // Check network
    const networkCheck = {
      status: navigator.onLine ? 'success' as const : 'error' as const,
      message: navigator.onLine ? 'Connected' : 'No internet connection'
    };
    setDiagnostics(prev => ({ ...prev, network: networkCheck }));

    // Check localStorage
    try {
      localStorage.setItem('test', 'test');
      localStorage.removeItem('test');
      const storageCheck = {
        status: 'success' as const,
        message: 'LocalStorage available'
      };
      setDiagnostics(prev => ({ ...prev, storage: storageCheck }));
    } catch (error) {
      const storageCheck = {
        status: 'error' as const,
        message: 'LocalStorage not available - try disabling private/incognito mode'
      };
      setDiagnostics(prev => ({ ...prev, storage: storageCheck }));
    }

    // Check config
    const configCheck = {
      status: (projectId && publicAnonKey) ? 'success' as const : 'error' as const,
      message: projectId ? `Project ID: ${projectId}` : 'Missing configuration'
    };
    setDiagnostics(prev => ({ ...prev, config: configCheck }));

    // Check backend
    try {
      const healthy = await checkBackendHealth();
      const backendCheck = {
        status: healthy ? 'success' as const : 'error' as const,
        message: healthy ? 'Backend is responding' : 'Backend not responding'
      };
      setDiagnostics(prev => ({ ...prev, backend: backendCheck }));

      // If backend is healthy, check admin setup and fetch detailed data
      if (healthy) {
        try {
          const { adminExists } = await checkAdminExists();
          const adminMessage = adminExists 
            ? 'Admin account configured' 
            : 'No admin account - click "Setup Admin" on login';
          setDiagnostics(prev => ({
            ...prev,
            backend: {
              status: 'success' as const,
              message: `${backendCheck.message} - ${adminMessage}`
            }
          }));

          // Fetch detailed diagnostic data
          setIsLoadingDetails(true);
          const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;
          const response = await fetch(`${API_BASE}/diagnostic`, {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            setDetailedData(data);
          }
          setIsLoadingDetails(false);
        } catch (error) {
          setIsLoadingDetails(false);
          console.error('Failed to fetch detailed diagnostics:', error);
        }
      }
    } catch (error: any) {
      const backendCheck = {
        status: 'error' as const,
        message: `Cannot connect to backend: ${error.message}`
      };
      setDiagnostics(prev => ({ ...prev, backend: backendCheck }));
    }
  };

  useEffect(() => {
    runDiagnostics();
    // Check if current user is admin
    const currentUser = getCurrentUser();
    setCurrentUserRole(currentUser?.role || null);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-red-500',
      farmer: 'bg-green-500',
      driver: 'bg-blue-500',
      technician: 'bg-orange-500',
      warehouse_manager: 'bg-purple-500',
    };
    return <Badge className={colors[role] || 'bg-gray-500'}>{role}</Badge>;
  };

  return (
    <>
      {resetPasswordUser && (
        <PasswordReset
          userId={resetPasswordUser.id}
          userEmail={resetPasswordUser.email}
          userName={resetPasswordUser.name}
          isOpen={!!resetPasswordUser}
          onClose={() => {
            setResetPasswordUser(null);
            runDiagnostics(); // Refresh data after password reset
          }}
        />
      )}
      
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-gray-900">System Diagnostics</h2>
          <p className="text-sm text-gray-600 mt-1">Troubleshoot login and system issues</p>
        </div>

        <div className="p-6 space-y-4">
          {Object.entries(diagnostics).map(([key, value]) => (
            <div key={key} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              {getStatusIcon(value.status)}
              <div className="flex-1">
                <div className="text-gray-900 capitalize">{key}</div>
                <div className="text-sm text-gray-600">{value.message}</div>
              </div>
            </div>
          ))}

          {/* Database Details Section */}
          {detailedData && (
            <div className="border-t pt-4">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full flex items-center justify-between p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-900">Database Contents</span>
                </div>
                {showDetails ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>

              {showDetails && (
                <div className="mt-4 space-y-4">
                  {/* Users Summary */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-5 h-5 text-gray-700" />
                      <h3 className="text-gray-900">User Accounts</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl text-gray-900">{detailedData.users?.total || 0}</div>
                        <div className="text-sm text-gray-600">Total Users</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl text-green-600">{detailedData.users?.active || 0}</div>
                        <div className="text-sm text-gray-600">Active</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl text-red-600">{detailedData.users?.admins || 0}</div>
                        <div className="text-sm text-gray-600">Admins</div>
                      </div>
                    </div>

                    {/* User List */}
                    {detailedData.users && detailedData.users.list.length > 0 ? (
                      <div className="space-y-2">
                        <h4 className="text-sm text-gray-600 mb-2">Registered Users:</h4>
                        {detailedData.users.list.map((user) => (
                          <div key={user.id} className="flex items-center justify-between p-3 bg-white rounded border">
                            <div className="flex-1">
                              <div className="text-sm text-gray-900">{user.email}</div>
                              <div className="flex items-center gap-2 mt-1">
                                {getRoleBadge(user.role)}
                                <Badge className={user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                  {user.status}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="text-right mr-2">
                                <div className="text-xs text-gray-500">
                                  Password: {user.hasPasswordHash ? (
                                    user.passwordHashValid ? (
                                      <span className="text-green-600">✓ Valid</span>
                                    ) : (
                                      <span className="text-red-600">✗ Invalid</span>
                                    )
                                  ) : (
                                    <span className="text-red-600">Missing</span>
                                  )}
                                </div>
                              </div>
                              {currentUserRole === 'admin' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setResetPasswordUser({
                                    id: user.id,
                                    email: user.email,
                                    name: user.email.split('@')[0]
                                  })}
                                  className="text-xs"
                                >
                                  <Key className="w-3 h-3 mr-1" />
                                  Reset
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        No users found. Please create an admin account first.
                      </div>
                    )}
                  </div>

                  {/* Pending Registrations */}
                  {detailedData.pendingRegistrations && detailedData.pendingRegistrations.total > 0 && (
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h3 className="text-gray-900 mb-3">Pending Registrations ({detailedData.pendingRegistrations.total})</h3>
                      <div className="space-y-2">
                        {detailedData.pendingRegistrations.list.map((reg, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white rounded border">
                            <div className="text-sm text-gray-900">{reg.email}</div>
                            <Badge className="bg-yellow-500">Pending</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isLoadingDetails && (
            <div className="flex items-center justify-center py-4">
              <RefreshCw className="w-5 h-5 animate-spin text-gray-400 mr-2" />
              <span className="text-sm text-gray-600">Loading database details...</span>
            </div>
          )}

          {/* Test Login Tool */}
          <div className="border-t pt-4">
            <TestLogin email={testEmail} onEmailChange={setTestEmail} />
          </div>
        </div>

        <div className="p-6 border-t space-y-3">
          {detailedData && detailedData.users && detailedData.users.total === 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>No users found!</strong> You need to create an admin account first. Click "Setup Admin Account Now" on the login page.
              </p>
            </div>
          )}
          
          <div className="flex gap-3">
            <button
              onClick={runDiagnostics}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Refresh Diagnostics
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}