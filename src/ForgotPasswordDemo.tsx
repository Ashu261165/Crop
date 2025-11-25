/**
 * Forgot Password Flow - Demo Page
 * 
 * This demonstrates the complete forgot password flow
 * You can integrate this into your existing login page
 */

import { useState } from 'react';
import { ForgotPasswordFlow } from './components/ForgotPasswordFlow';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { KeyRound, ArrowRight, CheckCircle } from 'lucide-react';

type View = 'demo-info' | 'forgot-password-flow';

export default function ForgotPasswordDemo() {
  const [currentView, setCurrentView] = useState<View>('demo-info');

  // Demo information view
  if (currentView === 'demo-info') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <Card className="border-green-600">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="rounded-full bg-green-600 p-4">
                  <KeyRound className="h-12 w-12 text-white" />
                </div>
              </div>
              <CardTitle className="text-3xl">Forgot Password with OTP</CardTitle>
              <CardDescription className="text-lg">
                Complete password reset flow for CropTrace360
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Features */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>✅ No Email Service Required</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• OTP returned directly in API response</li>
                  <li>• No Gmail SMTP or SendGrid needed</li>
                  <li>• Zero API keys or configuration</li>
                  <li>• Perfect for development and testing</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🔒 Secure Implementation</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• bcrypt password hashing (10 rounds)</li>
                  <li>• OTP expires in 5 minutes</li>
                  <li>• Reset token expires in 10 minutes</li>
                  <li>• One-time use for OTP and tokens</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🎨 Beautiful UI</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Modern shadcn/ui components</li>
                  <li>• Responsive design (mobile-friendly)</li>
                  <li>• Real-time validation feedback</li>
                  <li>• Password strength indicator</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>⚡ Complete Flow</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Step 1: Enter email → Get OTP</li>
                  <li>• Step 2: Enter 6-digit OTP → Verify</li>
                  <li>• Step 3: Enter new password → Reset</li>
                  <li>• Auto-navigation between steps</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Flow Diagram */}
          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                {/* Step 1 */}
                <div className="flex-1 text-center">
                  <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 shadow-md">
                    <span className="text-2xl">📧</span>
                  </div>
                  <h3 className="font-medium mb-1">Enter Email</h3>
                  <p className="text-sm text-gray-600">User provides their registered email</p>
                </div>

                <ArrowRight className="hidden md:block h-6 w-6 text-green-600" />

                {/* Step 2 */}
                <div className="flex-1 text-center">
                  <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 shadow-md">
                    <span className="text-2xl">🔢</span>
                  </div>
                  <h3 className="font-medium mb-1">Get OTP</h3>
                  <p className="text-sm text-gray-600">6-digit code generated (5 min validity)</p>
                </div>

                <ArrowRight className="hidden md:block h-6 w-6 text-green-600" />

                {/* Step 3 */}
                <div className="flex-1 text-center">
                  <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 shadow-md">
                    <span className="text-2xl">✅</span>
                  </div>
                  <h3 className="font-medium mb-1">Verify OTP</h3>
                  <p className="text-sm text-gray-600">Enter code to verify identity</p>
                </div>

                <ArrowRight className="hidden md:block h-6 w-6 text-green-600" />

                {/* Step 4 */}
                <div className="flex-1 text-center">
                  <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 shadow-md">
                    <span className="text-2xl">🔐</span>
                  </div>
                  <h3 className="font-medium mb-1">New Password</h3>
                  <p className="text-sm text-gray-600">Set new password securely</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Technical Details */}
          <Card>
            <CardHeader>
              <CardTitle>Technical Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3 text-green-700">Backend</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• Deno Runtime</li>
                    <li>• Hono Web Framework</li>
                    <li>• Supabase KV Store (Database)</li>
                    <li>• bcryptjs (Password Hashing)</li>
                    <li>• 3 REST API Endpoints</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-3 text-blue-700">Frontend</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• React + TypeScript</li>
                    <li>• shadcn/ui Components</li>
                    <li>• Tailwind CSS v4</li>
                    <li>• lucide-react Icons</li>
                    <li>• Responsive Design</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* API Endpoints */}
          <Card>
            <CardHeader>
              <CardTitle>API Endpoints</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-gray-50 rounded border">
                  <code className="text-sm text-green-700">POST /auth/send-otp</code>
                  <p className="text-xs text-gray-600 mt-1">Generate and return 6-digit OTP</p>
                </div>
                <div className="p-3 bg-gray-50 rounded border">
                  <code className="text-sm text-blue-700">POST /auth/verify-otp</code>
                  <p className="text-xs text-gray-600 mt-1">Verify OTP and return reset token</p>
                </div>
                <div className="p-3 bg-gray-50 rounded border">
                  <code className="text-sm text-purple-700">POST /auth/reset-password</code>
                  <p className="text-xs text-gray-600 mt-1">Update password with new value</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <Card className="border-green-600 bg-gradient-to-br from-green-50 to-white">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
                <h3 className="text-2xl">Ready to Try It Out?</h3>
                <p className="text-gray-600">
                  Experience the complete forgot password flow with OTP verification
                </p>
                <Button
                  size="lg"
                  onClick={() => setCurrentView('forgot-password-flow')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Start Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <p className="text-xs text-gray-500">
                  Note: Make sure you have a registered user account to test with
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Documentation */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <h4 className="font-medium text-blue-900">📚 Complete Documentation Available</h4>
                <p className="text-sm text-blue-800">
                  Check <code className="bg-white px-2 py-1 rounded">/FORGOT_PASSWORD_SETUP.md</code> for:
                </p>
                <ul className="text-sm text-blue-700 inline-block text-left">
                  <li>• Setup instructions</li>
                  <li>• API documentation</li>
                  <li>• Integration examples</li>
                  <li>• Troubleshooting guide</li>
                  <li>• Security best practices</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Forgot password flow view
  return (
    <ForgotPasswordFlow 
      onNavigateToLogin={() => setCurrentView('demo-info')} 
    />
  );
}
