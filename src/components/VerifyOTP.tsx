/**
 * Verify OTP Component
 * 
 * Step 2: User enters the 6-digit OTP received via email
 */

import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, ShieldCheck, ArrowLeft, RotateCw } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface VerifyOTPProps {
  email: string;
  onNavigateToForgotPassword: () => void;
  onNavigateToResetPassword: (email: string, token: string) => void;
}

export function VerifyOTP({ email, onNavigateToForgotPassword, onNavigateToResetPassword }: VerifyOTPProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  // Refs for OTP input fields
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  /**
   * Countdown timer for OTP expiry
   */
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  /**
   * Format time as MM:SS
   */
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Handle OTP input change
   */
  const handleOTPChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  /**
   * Handle backspace
   */
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  /**
   * Handle paste event - auto-fill all boxes
   */
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    
    // Check if pasted data is 6 digits
    if (/^\d{6}$/.test(pastedData)) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
      setError('');
    }
  };

  /**
   * Handle form submission - verify OTP
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate OTP
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }

    setLoading(true);

    try {
      // Call backend API to verify OTP
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/auth/verify-otp`,
        {
          method: 'POST',
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        // OTP verified, navigate to reset password page
        onNavigateToResetPassword(email, data.token);
      } else {
        setError(data.message || 'Invalid OTP. Please try again.');
        // Clear OTP fields on error
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Resend OTP
   */
  const handleResendOTP = async () => {
    setResending(true);
    setResendSuccess('');
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/server/make-server-86ad68cb/auth/send-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setResendSuccess('New OTP has been sent to your email');
        setTimeLeft(300); // Reset timer to 5 minutes
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      } else {
        setError(data.message || 'Failed to resend OTP');
      }
    } catch (err) {
      console.error('Error resending OTP:', err);
      setError('Network error. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">Verify OTP</CardTitle>
            <ShieldCheck className="h-6 w-6 text-green-600" />
          </div>
          <CardDescription>
            Enter the 6-digit code sent to <strong>{email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error Alert */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Resend Success Alert */}
            {resendSuccess && (
              <Alert className="border-green-600 bg-green-50">
                <AlertDescription className="text-green-800">
                  {resendSuccess}
                </AlertDescription>
              </Alert>
            )}

            {/* Timer */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Code expires in: <span className={`font-mono ${timeLeft < 60 ? 'text-red-600' : 'text-green-600'}`}>{formatTime(timeLeft)}</span>
              </p>
            </div>

            {/* OTP Input Boxes */}
            <div className="flex justify-center gap-2">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOTPChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  disabled={loading || resending}
                  className="w-12 h-12 text-center text-xl font-mono"
                  autoFocus={index === 0}
                />
              ))}
            </div>

            <p className="text-sm text-center text-gray-500">
              Enter the 6-digit code from your email
            </p>

            {/* Verify Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={loading || otp.join('').length !== 6}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Code'
              )}
            </Button>

            {/* Resend OTP */}
            <div className="text-center">
              <Button
                type="button"
                variant="link"
                onClick={handleResendOTP}
                disabled={resending || timeLeft > 240} // Allow resend after 1 minute
                className="text-sm"
              >
                {resending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resending...
                  </>
                ) : (
                  <>
                    <RotateCw className="mr-2 h-4 w-4" />
                    Resend Code
                  </>
                )}
              </Button>
            </div>

            {/* Back Button */}
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={onNavigateToForgotPassword}
              disabled={loading || resending}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}