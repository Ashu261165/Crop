import { useState, useEffect } from 'react';
import { setupAdmin, checkBackendHealth } from '../utils/api';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { Eye, EyeOff, Loader2, Shield, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface AdminSetupProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function AdminSetup({ onSuccess, onCancel }: AdminSetupProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    address: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Check backend connectivity on mount
  useEffect(() => {
    const checkBackend = async () => {
      const isOnline = await checkBackendHealth();
      setBackendStatus(isOnline ? 'online' : 'offline');
      
      if (!isOnline) {
        toast.error('⚠️ Backend server is not deployed. Please deploy the Supabase Edge Function first.', {
          duration: 10000,
          description: 'Run: supabase functions deploy make-server-86ad68cb'
        });
      }
    };
    
    checkBackend();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('=== FORM SUBMISSION STARTED ===');

    // Trim all fields
    const trimmedData = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phoneNumber: formData.phoneNumber.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      address: formData.address.trim(),
    };

    // Validate all fields
    if (!trimmedData.fullName || !trimmedData.email || !trimmedData.phoneNumber || 
        !trimmedData.password || !trimmedData.address) {
      toast.error('All fields are required');
      console.error('Validation failed: Missing fields');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedData.email)) {
      toast.error('Please enter a valid email address');
      console.error('Validation failed: Invalid email format');
      return;
    }

    // Validate name
    if (trimmedData.fullName.length < 2) {
      toast.error('Full name must be at least 2 characters');
      console.error('Validation failed: Name too short');
      return;
    }

    // Validate password
    if (trimmedData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      console.error('Validation failed: Password too short');
      return;
    }

    if (trimmedData.password !== trimmedData.confirmPassword) {
      toast.error('Passwords do not match');
      console.error('Validation failed: Passwords do not match');
      return;
    }

    // Validate phone number (basic check)
    if (trimmedData.phoneNumber.length < 10) {
      toast.error('Please enter a valid phone number');
      console.error('Validation failed: Phone number too short');
      return;
    }

    // Validate address
    if (trimmedData.address.length < 10) {
      toast.error('Please enter a complete address');
      console.error('Validation failed: Address too short');
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('Validation passed. Calling setupAdmin API...');
      console.log('Data being sent:', {
        fullName: trimmedData.fullName,
        email: trimmedData.email,
        phoneNumber: trimmedData.phoneNumber,
        address: trimmedData.address,
        password: '***hidden***'
      });

      const response = await setupAdmin({
        fullName: trimmedData.fullName,
        email: trimmedData.email,
        phoneNumber: trimmedData.phoneNumber,
        password: trimmedData.password,
        address: trimmedData.address,
      });

      console.log('Setup admin response:', response);
      
      if (response.success) {
        toast.success(response.message || 'Admin account created successfully! You can now log in.', {
          duration: 5000,
        });
        console.log('=== ADMIN SETUP SUCCESSFUL ===');
        
        // Wait a moment before redirecting so user can see the success message
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        toast.error(response.error || 'Failed to create admin account');
        console.error('Setup failed:', response);
      }
    } catch (error: any) {
      console.error('=== ADMIN SETUP ERROR ===');
      console.error('Error object:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      
      // Display user-friendly error message
      let errorMessage = 'Failed to create admin account. Please try again.';
      
      if (error?.message) {
        // Clean up error message for better user experience
        errorMessage = error.message;
        
        // Make specific error messages more user-friendly
        if (errorMessage.includes('Network error')) {
          errorMessage = 'Cannot connect to server. Please check your internet connection and try again.';
        } else if (errorMessage.includes('Admin already exists')) {
          errorMessage = 'An admin account already exists. Please use the login page.';
        }
      }
      
      toast.error(errorMessage, {
        duration: 6000,
      });
    } finally {
      setIsSubmitting(false);
      console.log('=== FORM SUBMISSION ENDED ===');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-full mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-red-800 mb-2">Admin Setup</h1>
          <p className="text-gray-600">Create the first administrator account</p>
        </div>

        {backendStatus === 'offline' && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Backend Connection Error</AlertTitle>
            <AlertDescription>
              Unable to connect to the backend server. Please check the browser console for details.
            </AlertDescription>
          </Alert>
        )}

        {backendStatus === 'checking' && (
          <Alert className="mb-6">
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertTitle>Checking Backend Connection</AlertTitle>
            <AlertDescription>
              Verifying server connectivity...
            </AlertDescription>
          </Alert>
        )}

        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="text-red-600 mt-0.5">🔐</div>
            <div className="text-sm text-red-800">
              <p className="mb-1">
                <strong>Important:</strong> This is a one-time setup for the system administrator.
              </p>
              <p>The admin will have full access to approve users, manage roles, and oversee the system.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="fullName">Full Name *</Label>
            <Input
              id="fullName"
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Admin Name"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@croptrace360.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="phoneNumber">Phone Number *</Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                placeholder="+1234567890"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="password">Password *</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Min. 8 characters"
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

          <div>
            <Label htmlFor="confirmPassword">Confirm Password *</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              required
            />
          </div>

          <div>
            <Label htmlFor="address">Address *</Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Complete address"
              rows={3}
              required
            />
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isSubmitting || backendStatus !== 'online'}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : backendStatus === 'checking' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : backendStatus === 'offline' ? (
                'Backend Offline'
              ) : (
                'Create Admin Account'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}