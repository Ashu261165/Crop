/**
 * Diagnostic Dashboard for CropTrace360
 * 
 * This component helps diagnose and fix common login and authentication issues
 */

import { useState } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Alert, AlertDescription } from './components/ui/alert';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Key,
  Server,
  Database,
  User
} from 'lucide-react';

interface TestResult {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  details?: any;
}

export default function DiagnosticDashboard() {
  const [email, setEmail] = useState('admin@croptrace360.com');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (result: TestResult) => {
    setResults(prev => [...prev, result]);
  };

  const clearResults = () => {
    setResults([]);
  };

  /**
   * Test 1: Server Health Check
   */
  const testServerHealth = async () => {
    setLoading(true);
    clearResults();

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/health`;
      
      addResult({});
    } catch (error: any) {
      addResult({
        type: 'error',
        title: '❌ Connection Failed',
        message: `Cannot reach server: ${error.message}`,
        details: error.stack
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Test 2: Login Test
   */
  const testLogin = async () => {
    if (!email || !password) {
      addResult({
        type: 'warning',
        title: 'Missing Credentials',
        message: 'Please enter both email and password',
      });
      return;
    }

    setLoading(true);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-86ad68cb/login`;
      
      addResult({
        type: 'info',
        title: 'Testing Login',
        message: `Attempting login for: ${email}`,
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password, rememberMe: false })
      });

      const data = await response.json();

      if (response.ok) {
        addResult({
          type: 'success',
          title: '✅ Login Successful!',
          message: `Logged in as ${data.user?.firstName} ${data.user?.lastName} (${data.user?.role})`,
          details: {
            userId: data.user?.id,
            email: data.user?.email,
            role: data.user?.role,
            status: data.user?.status,
            token: data.token?.substring(0, 30) + '...'
          }
        });
      } else {
        addResult({
          type: 'error',
          title: '❌ Login Failed',
          message: data.message || 'Invalid credentials',
          details: data
        });
      }
    } catch (error: any) {
      addResult({
        type: 'error',
        title: '❌ Login Error',
        message: error.message,
        details: error.stack
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Test 3: Reset Password
   */
  const resetPassword = async () => {
    if (!email || !newPassword) {
      addResult({
        type: 'warning',
        title: 'Missing Information',
        message: 'Please enter both email and new password',
      });
      return;
    }

    if (newPassword.length < 8) {
      addResult({
        type: 'warning',
        title: 'Password Too Short',
        message: 'Password must be at least 8 characters long',
      });
      return;
    }

    setLoading(true);

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/fix-users`;
      
      addResult({
        type: 'info',
        title: 'Resetting Password',
        message: `Updating password for: ${email}`,
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ 
          action: 'reset_password',
          email: email,
          newPassword: newPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        addResult({
          type: 'success',
          title: '✅ Password Reset Successful!',
          message: `Password updated for ${email}. You can now login with the new password.`,
          details: data
        });
        
        // Auto-test the new password
        setTimeout(() => {
          setPassword(newPassword);
          addResult({
            type: 'info',
            title: 'Auto-Testing New Password',
            message: 'Testing login with new password...',
          });
          testLogin();
        }, 1000);
      } else {
        addResult({
          type: 'error',
          title: '❌ Password Reset Failed',
          message: data.error || data.message || 'Unknown error',
          details: data
        });
      }
    } catch (error: any) {
      addResult({
        type: 'error',
        title: '❌ Reset Error',
        message: error.message,
        details: error.stack
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Run All Tests
   */
  const runAllTests = async () => {
    clearResults();
    await testServerHealth();
    await new Promise(resolve => setTimeout(resolve, 500));
    if (email && password) {
      await testLogin();
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Server className="h-5 w-5 text-blue-600" />;
    }
  };

  const getResultClass = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-900';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-900';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-900';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-900';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-green-600">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-3 rounded-lg">
                <Database className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl">Diagnostic Dashboard</CardTitle>
                <CardDescription className="text-lg">
                  Test and fix authentication issues for CropTrace360
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Configuration Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Server Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <strong>Project ID:</strong>
                <code className="ml-2 bg-gray-100 px-2 py-1 rounded">
                  {projectId}
                </code>
              </div>
              <div>
                <strong>API Key:</strong>
                <code className="ml-2 bg-gray-100 px-2 py-1 rounded">
                  {publicAnonKey?.substring(0, 20)}...
                </code>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column - Tests */}
          <div className="space-y-6">
            {/* Test Login */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Test Login Credentials
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@croptrace360.com"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password to test"
                  />
                </div>
                <Button
                  onClick={testLogin}
                  disabled={loading || !email || !password}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? 'Testing...' : 'Test Login'}
                </Button>
              </CardContent>
            </Card>

            {/* Reset Password */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Reset Password
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertDescription>
                    This will reset the password for the email address above.
                  </AlertDescription>
                </Alert>
                <div>
                  <Label htmlFor="newPassword">New Password (min 8 chars)</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                </div>
                <Button
                  onClick={resetPassword}
                  disabled={loading || !email || !newPassword}
                  className="w-full bg-orange-600 hover:bg-orange-700"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={testServerHealth}
                  disabled={loading}
                  className="w-full"
                  variant="outline"
                >
                  <Server className="h-4 w-4 mr-2" />
                  Check Server Health
                </Button>
                <Button
                  onClick={runAllTests}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Run All Tests
                </Button>
                <Button
                  onClick={clearResults}
                  disabled={loading}
                  className="w-full"
                  variant="outline"
                >
                  Clear Results
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Results */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Test Results</CardTitle>
                <CardDescription>
                  {results.length === 0 
                    ? 'No tests run yet. Click a test button to begin.'
                    : `${results.length} result(s)`
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {results.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Server className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p>Run a test to see results here</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {results.map((result, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border-2 ${getResultClass(result.type)}`}
                      >
                        <div className="flex items-start gap-3">
                          {getResultIcon(result.type)}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium mb-1">{result.title}</h4>
                            <p className="text-sm opacity-90 mb-2">{result.message}</p>
                            {result.details && (
                              <details className="text-xs">
                                <summary className="cursor-pointer font-medium mb-1">
                                  View Details
                                </summary>
                                <pre className="bg-black/10 p-2 rounded overflow-x-auto">
                                  {JSON.stringify(result.details, null, 2)}
                                </pre>
                              </details>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Common Issues */}
        <Card>
          <CardHeader>
            <CardTitle>Common Issues & Solutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-medium">❌ "Invalid credentials" error</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>Check email spelling (case-insensitive)</li>
                  <li>Verify password is correct</li>
                  <li>Use "Reset Password" feature to set a new password</li>
                  <li>Ensure user account exists and is active</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">❌ "Failed to fetch" error</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>Check if Edge Functions are deployed</li>
                  <li>Verify project ID and API key are correct</li>
                  <li>Check browser console for CORS errors</li>
                  <li>Ensure Supabase project is active</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">❌ "Account inactive" error</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>Admin needs to approve your account</li>
                  <li>Check account status in admin dashboard</li>
                  <li>Contact administrator for activation</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">✅ Quick Fix Steps</h4>
                <ol className="list-decimal list-inside space-y-1 text-gray-700">
                  <li>Run "Check Server Health" test</li>
                  <li>Reset password using form above</li>
                  <li>Test login with new password</li>
                  <li>Check results panel for details</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}