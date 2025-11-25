/**
 * Authentication Routes - Forgot Password Flow with OTP
 * 
 * This module handles:
 * 1. Generating OTP and returning it in the response (NO EMAIL SENDING)
 * 2. Verifying OTP
 * 3. Resetting password
 * 
 * NOTE: This implementation does NOT send emails. The OTP is returned
 * in the API response for development/testing purposes.
 */

import { Hono } from 'npm:hono';
import bcrypt from 'npm:bcryptjs';
import * as kv from './kv_store.tsx';

const auth = new Hono();

/**
 * Generate a random 6-digit OTP
 */
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generate email HTML template
 * This is provided for reference if you want to implement email sending later
 */
function generateEmailTemplate(otp: string, email: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
        }
        .container { 
          max-width: 600px; 
          margin: 20px auto; 
          background-color: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header { 
          background-color: #16a34a; 
          color: white; 
          padding: 30px 20px; 
          text-align: center; 
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
        }
        .content { 
          padding: 30px; 
        }
        .content h2 {
          color: #16a34a;
          margin-top: 0;
        }
        .otp-box { 
          background-color: #f9fafb; 
          border: 2px dashed #16a34a; 
          padding: 25px; 
          text-align: center; 
          font-size: 36px; 
          font-weight: bold; 
          letter-spacing: 10px; 
          margin: 25px 0; 
          border-radius: 8px;
          color: #16a34a;
        }
        .warning {
          background-color: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer { 
          text-align: center; 
          padding: 20px;
          background-color: #f9fafb;
          font-size: 12px; 
          color: #666; 
        }
        .info {
          background-color: #e0f2fe;
          border-left: 4px solid #0ea5e9;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌿 CropTrace360</h1>
        </div>
        <div class="content">
          <h2>Password Reset Request</h2>
          <p>Hello,</p>
          <p>You requested to reset your password. Use the One-Time Password (OTP) below to verify your identity:</p>
          
          <div class="otp-box">${otp}</div>
          
          <div class="warning">
            <strong>⏰ Important:</strong> This OTP will expire in <strong>5 minutes</strong>.
          </div>

          <div class="info">
            <strong>🔒 Security Tips:</strong>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Do not share this OTP with anyone</li>
              <li>Our staff will never ask for your OTP</li>
              <li>If you didn't request this, please ignore this email</li>
            </ul>
          </div>

          <p>If you did not request this password reset, please ignore this email or contact support if you have concerns about your account security.</p>
          
          <p style="margin-top: 30px;">
            Best regards,<br>
            <strong>CropTrace360 Team</strong>
          </p>
        </div>
        <div class="footer">
          <p>© 2025 CropTrace360 - Tobacco Tracing & Management System</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * POST /auth/send-otp
 * 
 * Generates a 6-digit OTP and saves it to the database with 5-minute expiry.
 * Returns the OTP in the response (NO EMAIL SENDING).
 * 
 * Request body: { email: string }
 * Response: { success: boolean, message: string, otp: string, emailTemplate: string }
 */
auth.post('/send-otp', async (c) => {
  try {
    const { email } = await c.req.json();

    // Validate email
    if (!email || !email.includes('@')) {
      return c.json(
        { success: false, message: 'Invalid email address' },
        400
      );
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    console.log(`[send-otp] Processing request for email: ${normalizedEmail}`);

    // Check if user exists in KV store (using existing user system)
    const userId = await kv.get(`user_email:${normalizedEmail}`);
    
    if (!userId) {
      // Don't reveal if user exists or not for security
      // But still return success to prevent email enumeration
      console.log(`[send-otp] User not found for email: ${normalizedEmail}`);
      return c.json(
        { 
          success: true, 
          message: 'If this email is registered, you will receive an OTP.',
          // Don't send OTP if user doesn't exist
        },
        200
      );
    }

    console.log(`[send-otp] User found: ${userId}`);

    // User exists, generate OTP
    const otp = generateOTP();
    
    // Set expiry time (5 minutes from now)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    // Store OTP in KV store with email as key
    const otpKey = `otp:${normalizedEmail}`;
    await kv.set(otpKey, {
      otp,
      email: normalizedEmail,
      expiresAt,
      createdAt: new Date().toISOString(),
    });

    console.log(`[send-otp] OTP generated for ${normalizedEmail}: ${otp}`);
    console.log(`[send-otp] OTP expires at: ${expiresAt}`);

    // Generate email template (for reference)
    const emailTemplate = generateEmailTemplate(otp, normalizedEmail);

    // Return OTP in response (for development/testing)
    return c.json({
      success: true,
      message: 'OTP has been generated successfully.',
      // Return OTP directly in response (NO EMAIL SENDING)
      otp: otp,
      email: normalizedEmail,
      expiresAt: expiresAt,
      expiresIn: '5 minutes',
      // Optional: Include email template for reference
      emailTemplate: emailTemplate,
      // Instructions for production
      note: 'In development mode, OTP is returned in the response. In production, implement email sending to deliver OTP securely.'
    });

  } catch (error) {
    console.error('[send-otp] Error:', error);
    return c.json(
      { 
        success: false, 
        message: 'Failed to generate OTP. Please try again later.',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      500
    );
  }
});

/**
 * POST /auth/verify-otp
 * 
 * Verifies the OTP entered by the user.
 * Checks if OTP matches and hasn't expired.
 * 
 * Request body: { email: string, otp: string }
 * Response: { success: boolean, message: string, token?: string }
 */
auth.post('/verify-otp', async (c) => {
  try {
    const { email, otp } = await c.req.json();

    console.log(`[verify-otp] Verifying OTP for email: ${email}`);

    // Validate input
    if (!email || !otp) {
      return c.json(
        { success: false, message: 'Email and OTP are required' },
        400
      );
    }

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      return c.json(
        { success: false, message: 'OTP must be a 6-digit number' },
        400
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Retrieve OTP from KV store
    const otpKey = `otp:${normalizedEmail}`;
    const otpData = await kv.get(otpKey);

    if (!otpData) {
      console.log(`[verify-otp] OTP not found for email: ${normalizedEmail}`);
      return c.json(
        { success: false, message: 'Invalid or expired OTP. Please request a new one.' },
        400
      );
    }

    console.log(`[verify-otp] OTP data found:`, {
      storedOTP: otpData.otp,
      providedOTP: otp,
      expiresAt: otpData.expiresAt
    });

    // Check if OTP has expired
    const expiresAt = new Date(otpData.expiresAt);
    const now = new Date();

    if (now > expiresAt) {
      console.log(`[verify-otp] OTP expired for ${normalizedEmail}`);
      // Delete expired OTP
      await kv.del(otpKey);
      return c.json(
        { success: false, message: 'OTP has expired. Please request a new one.' },
        400
      );
    }

    // Verify OTP matches
    if (otpData.otp !== otp) {
      console.log(`[verify-otp] OTP mismatch for ${normalizedEmail}`);
      return c.json(
        { success: false, message: 'Invalid OTP. Please try again.' },
        400
      );
    }

    // OTP is valid - generate a temporary token for password reset
    // This token allows the user to reset their password
    const resetToken = `reset_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    
    // Store reset token (valid for 10 minutes)
    const resetTokenKey = `reset-token:${normalizedEmail}`;
    await kv.set(resetTokenKey, {
      token: resetToken,
      email: normalizedEmail,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      verified: true,
      createdAt: new Date().toISOString(),
    });

    // Delete used OTP (can only be used once)
    await kv.del(otpKey);

    console.log(`[verify-otp] OTP verified successfully for ${normalizedEmail}`);
    console.log(`[verify-otp] Reset token generated: ${resetToken}`);

    return c.json({
      success: true,
      message: 'OTP verified successfully. You can now reset your password.',
      token: resetToken,
      expiresIn: '10 minutes'
    });

  } catch (error) {
    console.error('[verify-otp] Error:', error);
    return c.json(
      { 
        success: false, 
        message: 'Failed to verify OTP. Please try again.',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      500
    );
  }
});

/**
 * POST /auth/reset-password
 * 
 * Resets the user's password after OTP verification.
 * Validates the reset token, hashes the new password, and updates it in the database.
 * 
 * Request body: { email: string, token: string, newPassword: string }
 * Response: { success: boolean, message: string }
 */
auth.post('/reset-password', async (c) => {
  try {
    const { email, token, newPassword } = await c.req.json();

    console.log(`[reset-password] Processing password reset for email: ${email}`);

    // Validate input
    if (!email || !token || !newPassword) {
      return c.json(
        { success: false, message: 'Email, token, and new password are required' },
        400
      );
    }

    // Validate password strength (minimum 8 characters)
    if (newPassword.length < 8) {
      return c.json(
        { success: false, message: 'Password must be at least 8 characters long' },
        400
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Retrieve reset token from KV store
    const resetTokenKey = `reset-token:${normalizedEmail}`;
    const tokenData = await kv.get(resetTokenKey);

    if (!tokenData) {
      console.log(`[reset-password] Reset token not found for email: ${normalizedEmail}`);
      return c.json(
        { success: false, message: 'Invalid or expired reset token. Please start the process again.' },
        400
      );
    }

    console.log(`[reset-password] Token data found:`, {
      storedToken: tokenData.token.substring(0, 20) + '...',
      providedToken: token.substring(0, 20) + '...',
      expiresAt: tokenData.expiresAt
    });

    // Check if token has expired
    const expiresAt = new Date(tokenData.expiresAt);
    const now = new Date();

    if (now > expiresAt) {
      console.log(`[reset-password] Token expired for ${normalizedEmail}`);
      // Delete expired token
      await kv.del(resetTokenKey);
      return c.json(
        { success: false, message: 'Reset token has expired. Please start the password reset process again.' },
        400
      );
    }

    // Verify token matches
    if (tokenData.token !== token || !tokenData.verified) {
      console.log(`[reset-password] Token mismatch for ${normalizedEmail}`);
      return c.json(
        { success: false, message: 'Invalid reset token' },
        400
      );
    }

    // Get user ID from email
    const userId = await kv.get(`user_email:${normalizedEmail}`);
    
    if (!userId) {
      console.log(`[reset-password] User not found for email: ${normalizedEmail}`);
      return c.json(
        { success: false, message: 'User not found' },
        404
      );
    }

    // Get user data
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      console.log(`[reset-password] User data not found for userId: ${userId}`);
      return c.json(
        { success: false, message: 'User not found' },
        404
      );
    }

    // Hash new password using bcryptjs (same as registration)
    console.log('[reset-password] Hashing new password...');
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);
    console.log('[reset-password] Password hashed successfully');

    // Update user's password in KV store
    user.passwordHash = passwordHash;
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);

    // Delete reset token after successful password update (can only be used once)
    await kv.del(resetTokenKey);

    console.log(`[reset-password] Password reset successfully for ${normalizedEmail}`);

    return c.json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.',
    });

  } catch (error) {
    console.error('[reset-password] Error:', error);
    return c.json(
      { 
        success: false, 
        message: 'Failed to reset password. Please try again.',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      500
    );
  }
});

/**
 * GET /auth/debug-otp/:email (Development Only)
 * 
 * Retrieves the current OTP for an email (for testing purposes).
 * DO NOT USE IN PRODUCTION!
 */
auth.get('/debug-otp/:email', async (c) => {
  try {
    const email = c.req.param('email');
    const normalizedEmail = email.toLowerCase().trim();
    
    const otpKey = `otp:${normalizedEmail}`;
    const otpData = await kv.get(otpKey);
    
    if (!otpData) {
      return c.json({
        success: false,
        message: 'No OTP found for this email'
      });
    }
    
    return c.json({
      success: true,
      email: normalizedEmail,
      otp: otpData.otp,
      expiresAt: otpData.expiresAt,
      createdAt: otpData.createdAt,
      timeRemaining: Math.max(0, Math.floor((new Date(otpData.expiresAt).getTime() - Date.now()) / 1000)) + ' seconds'
    });
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

export default auth;
