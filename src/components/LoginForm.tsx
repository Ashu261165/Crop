import { useState, useEffect } from 'react';
import { login, checkAdminExists } from '../utils/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

interface LoginFormProps {
  onSuccess: () => void;
  onRegister: () => void;
  onAdminSetup: () => void;
}

export function LoginForm({ onSuccess, onRegister, onAdminSetup }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminExists, setAdminExists] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if admin exists when component mounts
    const checkAdmin = async () => {
      const result = await checkAdminExists();
      setAdminExists(result.adminExists);
      
      if (!result.adminExists && result.totalUsers === 0) {
        console.log('No admin account found. System needs initial setup.');
      }
    };
    
    checkAdmin();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    // If no admin exists, guide user to admin setup
    if (adminExists === false) {
      toast.error('No admin account exists. Please create an admin account first.', {
        duration: 5000,
        action: {
          label: 'Setup Admin',
          onClick: () => onAdminSetup(),
        },
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email, password, rememberMe);
      toast.success('Login successful!');
      onSuccess();
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Provide more specific error messages
      let errorMessage = error.message || 'Login failed';
      
      // Check if backend is not accessible
      if (errorMessage.includes('Network error') || errorMessage.includes('Failed to fetch')) {
        toast.error('⚠️ Backend server is not deployed!', {
          duration: 15000,
          description: 'Please deploy the Supabase Edge Function first. Run: supabase functions deploy make-server-86ad68cb',
        });
      } else if (errorMessage.includes('Invalid credentials') || errorMessage.includes('Invalid email or password')) {
        errorMessage = 'Invalid email or password. Please check your credentials and try again.';
        
        toast.error(errorMessage, {
          duration: 10000,
          description: 'Default admin: admin@croptrace360.com / Admin123!',
          action: {
            label: 'Reset Password',
            onClick: () => {
              window.location.href = '?reset-password=true';
            },
          },
        });
      } else if (errorMessage.includes('Account inactive')) {
        toast.error('Your account is not active. Please contact an administrator.', {
          duration: 6000,
        });
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-4">
        {/* Login Form */}
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 relative">
          
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4">
              <span className="text-3xl text-white">🌿</span>
            </div>
            <h1 className="text-green-800 mb-2">CropTrace360</h1>
            <p className="text-gray-600">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox
                id="rememberMe"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <Label htmlFor="rememberMe" className="cursor-pointer">
                Remember me
              </Label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
          </form>

          <div className="mt-4 text-center">
            <a 
              href="?reset-password=true"
              className="text-sm text-purple-600 hover:text-purple-700 underline"
            >
              Forgot your password?
            </a>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={onRegister}
                className="text-green-600 hover:text-green-700"
              >
                Register here
              </button>
            </p>
          </div>

          {adminExists === null && (
            <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="flex items-center gap-2 text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Checking system status...</span>
              </div>
            </div>
          )}

          {adminExists === false && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="mb-2">
                    <strong>Setup Required:</strong> No admin account exists. You must create the first admin account before logging in.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onAdminSetup}
                    className="w-full border-red-600 text-red-800 hover:bg-red-100"
                  >
                    Setup Admin Account Now
                  </Button>
                </div>
              </div>
            </div>
          )}

          {adminExists === true && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2">
                <div className="text-green-600 mt-0.5">✅</div>
                <div className="text-sm text-green-800">
                  <p>
                    <strong>System Ready:</strong> Admin account exists. You can log in or register a new user account.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}