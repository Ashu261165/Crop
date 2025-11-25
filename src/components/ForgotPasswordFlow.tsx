/**
 * Forgot Password Flow - Main Component
 * 
 * This component manages the navigation between the three steps:
 * 1. ForgotPassword - Enter email
 * 2. VerifyOTP - Enter 6-digit code
 * 3. ResetPassword - Enter new password
 */

import { useState } from 'react';
import { ForgotPassword } from './ForgotPassword';
import { VerifyOTP } from './VerifyOTP';
import { ResetPassword } from './ResetPassword';

type Step = 'forgot-password' | 'verify-otp' | 'reset-password';

interface ForgotPasswordFlowProps {
  onNavigateToLogin: () => void;
}

export function ForgotPasswordFlow({ onNavigateToLogin }: ForgotPasswordFlowProps) {
  const [currentStep, setCurrentStep] = useState<Step>('forgot-password');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');

  /**
   * Navigate from step 1 to step 2 (OTP verification)
   */
  const handleNavigateToVerifyOTP = (userEmail: string) => {
    setEmail(userEmail);
    setCurrentStep('verify-otp');
  };

  /**
   * Navigate from step 2 to step 3 (Reset password)
   */
  const handleNavigateToResetPassword = (userEmail: string, token: string) => {
    setEmail(userEmail);
    setResetToken(token);
    setCurrentStep('reset-password');
  };

  /**
   * Navigate back to step 1 (Forgot password)
   */
  const handleNavigateToForgotPassword = () => {
    setCurrentStep('forgot-password');
    setEmail('');
    setResetToken('');
  };

  return (
    <>
      {currentStep === 'forgot-password' && (
        <ForgotPassword
          onNavigateToLogin={onNavigateToLogin}
          onNavigateToVerifyOTP={handleNavigateToVerifyOTP}
        />
      )}

      {currentStep === 'verify-otp' && (
        <VerifyOTP
          email={email}
          onNavigateToForgotPassword={handleNavigateToForgotPassword}
          onNavigateToResetPassword={handleNavigateToResetPassword}
        />
      )}

      {currentStep === 'reset-password' && (
        <ResetPassword
          email={email}
          token={resetToken}
          onNavigateToLogin={onNavigateToLogin}
        />
      )}
    </>
  );
}
