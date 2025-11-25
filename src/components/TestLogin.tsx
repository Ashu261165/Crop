import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Eye, EyeOff, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface TestLoginProps {
  email: string;
  onEmailChange: (email: string) => void;
}

export function TestLogin({ email, onEmailChange }: TestLoginProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleTest = async () => {
    if (!email || !password) {
      setTestResult({
        success: false,
        message: 'Please enter both email and password',
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, rememberMe: false }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setTestResult({
          success: true,
          message: `✓ Login successful! You can log in as ${data.user.role}.`,
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || data.error || 'Login failed',
        });
      }
    } catch (error: any) {
      setTestResult({
        success: false,
        message: `Network error: ${error.message}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
        <h4 className="text-gray-900">Test Login Credentials</h4>
      </div>
      
      <p className="text-sm text-gray-600">
        Use this tool to test if your login credentials work without affecting your current session.
      </p>

      <div className="space-y-3">
        <div>
          <Label htmlFor="testEmail" className="text-xs">Email</Label>
          <Input
            id="testEmail"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="user@example.com"
            className="h-9"
          />
        </div>

        <div>
          <Label htmlFor="testPassword" className="text-xs">Password</Label>
          <div className="relative">
            <Input
              id="testPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password to test"
              className="h-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          onClick={handleTest}
          disabled={isTesting || !email || !password}
          className="w-full h-9"
          size="sm"
        >
          {isTesting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing...
            </>
          ) : (
            'Test Login'
          )}
        </Button>

        {testResult && (
          <div
            className={`p-3 rounded-lg border ${
              testResult.success
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-start gap-2">
              {testResult.success ? (
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              )}
              <div className="text-sm">
                <p className={testResult.success ? 'text-green-800' : 'text-red-800'}>
                  {testResult.message}
                </p>
                {!testResult.success && (
                  <div className="mt-2 text-xs text-gray-600">
                    <p className="mb-1">Common issues:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Wrong password or email</li>
                      <li>Account not yet approved by admin</li>
                      <li>Account is inactive</li>
                      <li>Password needs to be reset</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}