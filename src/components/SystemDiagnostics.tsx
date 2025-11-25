import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2,
  RefreshCw,
  Database,
  Users,
  Server,
  Info
} from 'lucide-react';
import { checkBackendHealth, checkAdminExists } from '../utils/api';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SystemDiagnosticsProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DiagnosticResult {
  name: string;
  status: 'checking' | 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export function SystemDiagnostics({ isOpen, onClose }: SystemDiagnosticsProps) {
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runDiagnostics = async () => {
    setIsRunning(true);
    const results: DiagnosticResult[] = [];

    // Check 1: Environment Configuration
    results.push({
      name: 'Environment Configuration',
      status: 'checking',
      message: 'Checking configuration...',
    });
    setDiagnostics([...results]);

    await new Promise(resolve => setTimeout(resolve, 300));

    if (projectId && publicAnonKey) {
      results[results.length - 1] = {
        name: 'Environment Configuration',
        status: 'success',
        message: 'Environment variables configured',
        details: `Project ID: ${projectId.substring(0, 20)}...\nAnon Key: ${publicAnonKey.substring(0, 30)}...`
      };
    } else {
      results[results.length - 1] = {
        name: 'Environment Configuration',
        status: 'error',
        message: 'Missing environment variables',
        details: `Project ID: ${projectId ? '✓' : '✗'}\nAnon Key: ${publicAnonKey ? '✓' : '✗'}`
      };
    }
    setDiagnostics([...results]);

    // Check 2: Backend Health
    results.push({
      name: 'Backend Server',
      status: 'checking',
      message: 'Connecting to backend...',
    });
    setDiagnostics([...results]);

    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const isHealthy = await checkBackendHealth();
      results[results.length - 1] = {
        name: 'Backend Server',
        status: isHealthy ? 'success' : 'error',
        message: isHealthy ? 'Backend server is running' : 'Backend server is not responding',
        details: isHealthy ? 'Server health check passed' : 'Cannot connect to server. Check if Edge Functions are deployed.'
      };
    } catch (error: any) {
      results[results.length - 1] = {
        name: 'Backend Server',
        status: 'error',
        message: 'Failed to connect to backend',
        details: error.message
      };
    }
    setDiagnostics([...results]);

    // Check 3: Admin Status
    results.push({
      name: 'Admin Account',
      status: 'checking',
      message: 'Checking admin status...',
    });
    setDiagnostics([...results]);

    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const { adminExists, totalUsers } = await checkAdminExists();
      results[results.length - 1] = {
        name: 'Admin Account',
        status: adminExists ? 'success' : 'warning',
        message: adminExists ? 'Admin account exists' : 'No admin account found',
        details: `Total users: ${totalUsers}\n${!adminExists ? 'You need to create an admin account to get started.' : 'Admin account is configured.'}`
      };
    } catch (error: any) {
      results[results.length - 1] = {
        name: 'Admin Account',
        status: 'error',
        message: 'Failed to check admin status',
        details: error.message
      };
    }
    setDiagnostics([...results]);

    // Check 4: Local Storage
    results.push({
      name: 'Local Storage',
      status: 'checking',
      message: 'Checking browser storage...',
    });
    setDiagnostics([...results]);

    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const token = localStorage.getItem('authToken');
      const user = localStorage.getItem('currentUser');
      
      if (token && user) {
        const userData = JSON.parse(user);
        results[results.length - 1] = {
          name: 'Local Storage',
          status: 'success',
          message: 'User session found',
          details: `Logged in as: ${userData.email}\nRole: ${userData.role}\nStatus: ${userData.status}`
        };
      } else {
        results[results.length - 1] = {
          name: 'Local Storage',
          status: 'warning',
          message: 'No active session',
          details: 'Not logged in. Please login to continue.'
        };
      }
    } catch (error: any) {
      results[results.length - 1] = {
        name: 'Local Storage',
        status: 'error',
        message: 'Local storage error',
        details: error.message
      };
    }
    setDiagnostics([...results]);

    // Check 5: Network Connectivity
    results.push({
      name: 'Network Connectivity',
      status: 'checking',
      message: 'Testing network...',
    });
    setDiagnostics([...results]);

    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const online = navigator.onLine;
      results[results.length - 1] = {
        name: 'Network Connectivity',
        status: online ? 'success' : 'error',
        message: online ? 'Network connection active' : 'No network connection',
        details: online ? 'Internet connection is available' : 'Check your internet connection'
      };
    } catch (error: any) {
      results[results.length - 1] = {
        name: 'Network Connectivity',
        status: 'warning',
        message: 'Cannot determine network status',
        details: error.message
      };
    }
    setDiagnostics([...results]);

    setIsRunning(false);
  };

  useEffect(() => {
    if (isOpen && diagnostics.length === 0) {
      runDiagnostics();
    }
  }, [isOpen]);

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'checking':
        return <Loader2 className="w-5 h-5 animate-spin text-blue-600" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'checking':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
    }
  };

  const allPassed = diagnostics.length > 0 && 
    diagnostics.every(d => d.status === 'success' || d.status === 'warning');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Server className="w-5 h-5" />
            System Diagnostics
          </DialogTitle>
          <DialogDescription>
            Check the health and configuration of your CropTrace360 system
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Summary */}
          {diagnostics.length > 0 && !isRunning && (
            <Card className={`p-4 border-2 ${allPassed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-start gap-3">
                {allPassed ? (
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <h3 className={`font-semibold mb-1 ${allPassed ? 'text-green-900' : 'text-red-900'}`}>
                    {allPassed ? 'System Check Passed' : 'Issues Detected'}
                  </h3>
                  <p className={`text-sm ${allPassed ? 'text-green-700' : 'text-red-700'}`}>
                    {allPassed 
                      ? 'All system checks passed. Your application is configured correctly.'
                      : 'Some issues were detected. Please review the details below.'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Diagnostic Results */}
          <div className="space-y-3">
            {diagnostics.map((diagnostic, index) => (
              <Card key={index} className={`p-4 border ${getStatusColor(diagnostic.status)}`}>
                <div className="flex items-start gap-3">
                  {getStatusIcon(diagnostic.status)}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 mb-1">
                      {diagnostic.name}
                    </h4>
                    <p className="text-sm text-gray-700 mb-1">
                      {diagnostic.message}
                    </p>
                    {diagnostic.details && (
                      <p className="text-xs text-gray-600 mt-2 whitespace-pre-line font-mono bg-white/50 p-2 rounded">
                        {diagnostic.details}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Common Issues Help */}
          <Card className="p-4 border border-blue-200 bg-blue-50">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <h4 className="font-semibold mb-2">Common Issues:</h4>
                <ul className="space-y-1 list-disc list-inside">
                  <li>If <strong>Backend Server</strong> fails: Check if Edge Functions are deployed</li>
                  <li>If <strong>No Admin Account</strong>: Click "Setup Admin" to create one</li>
                  <li>If <strong>Login Fails</strong>: Verify user is approved and status is "active"</li>
                  <li>If <strong>No Active Session</strong>: Login with your credentials</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-4">
            <Button
              variant="outline"
              onClick={runDiagnostics}
              disabled={isRunning}
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Run Again
                </>
              )}
            </Button>
            <Button onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
