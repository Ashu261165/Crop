// Deployment Check Utility
// This file helps diagnose backend deployment issues

import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;

export interface DeploymentStatus {
  healthy: boolean;
  message: string;
  details: {
    canReachServer: boolean;
    healthCheckPassed: boolean;
    responseTime: number | null;
    serverVersion: string | null;
    lastChecked: string;
  };
  errors: string[];
}

/**
 * Comprehensive deployment check
 * Returns detailed information about backend health
 */
export async function checkDeployment(): Promise<DeploymentStatus> {
  const status: DeploymentStatus = {
    healthy: false,
    message: '',
    details: {
      canReachServer: false,
      healthCheckPassed: false,
      responseTime: null,
      serverVersion: null,
      lastChecked: new Date().toISOString()
    },
    errors: []
  };

  console.log('🔍 Starting comprehensive deployment check...');
  console.log('🌐 API Base:', API_BASE);
  console.log('🔑 Project ID:', projectId);

  // Check 1: Can we reach the server at all?
  try {
    console.log('📡 Step 1: Testing network connectivity...');
    
    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    const responseTime = Date.now() - startTime;
    status.details.responseTime = responseTime;
    status.details.canReachServer = true;
    
    console.log(`✅ Server reachable (${responseTime}ms)`);
    
    // Check 2: Is the health check returning success?
    if (response.ok) {
      console.log('📡 Step 2: Parsing health check response...');
      
      const data = await response.json();
      console.log('📊 Health data:', data);
      
      if (data.status === 'ok') {
        status.details.healthCheckPassed = true;
        status.details.serverVersion = data.version || 'unknown';
        status.healthy = true;
        status.message = 'Backend is healthy and operational';
        
        console.log('✅ Health check passed');
        console.log('📦 Server version:', data.version);
        console.log('🎉 Backend is fully operational!');
      } else {
        status.errors.push('Health check returned non-OK status');
        status.message = 'Server responded but health check failed';
        console.warn('⚠️  Health check returned:', data.status);
      }
    } else {
      status.errors.push(`Server returned HTTP ${response.status}: ${response.statusText}`);
      status.message = `Server error: ${response.status}`;
      console.error(`❌ Server returned error: ${response.status} ${response.statusText}`);
      
      // Try to get error details
      try {
        const errorText = await response.text();
        console.error('Error response:', errorText.substring(0, 500));
        status.errors.push(errorText.substring(0, 200));
      } catch (e) {
        // Ignore
      }
    }
  } catch (error: any) {
    console.error('❌ Deployment check failed:', error);
    
    if (error.name === 'AbortError') {
      status.errors.push('Request timeout - server may not be deployed or is taking too long to respond');
      status.message = 'Server timeout - deployment may be in progress';
      console.error('⏱️  Request timed out after 10 seconds');
    } else if (error.message?.includes('Failed to fetch')) {
      status.errors.push('Network error - cannot reach server (CORS, DNS, or deployment issue)');
      status.message = 'Cannot reach server - check deployment status';
      console.error('🌐 Network error - server may not be deployed');
    } else {
      status.errors.push(error.message || String(error));
      status.message = 'Unexpected error during deployment check';
      console.error('💥 Unexpected error:', error.message);
    }
  }

  // Final summary
  console.log('\n📋 DEPLOYMENT CHECK SUMMARY');
  console.log('═══════════════════════════════════');
  console.log('Status:', status.healthy ? '✅ HEALTHY' : '❌ UNHEALTHY');
  console.log('Message:', status.message);
  console.log('Can Reach Server:', status.details.canReachServer ? 'Yes ✅' : 'No ❌');
  console.log('Health Check Passed:', status.details.healthCheckPassed ? 'Yes ✅' : 'No ❌');
  console.log('Response Time:', status.details.responseTime ? `${status.details.responseTime}ms` : 'N/A');
  console.log('Server Version:', status.details.serverVersion || 'Unknown');
  
  if (status.errors.length > 0) {
    console.log('\n❌ ERRORS:');
    status.errors.forEach((err, i) => console.log(`  ${i + 1}. ${err}`));
  }
  
  console.log('═══════════════════════════════════\n');

  return status;
}

/**
 * Quick health check (used by ConnectionStatus component)
 * Returns true if backend is healthy
 */
export async function quickHealthCheck(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${API_BASE}/health`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) return false;
    
    const data = await response.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}

/**
 * Wait for deployment to complete
 * Polls the health endpoint until it responds or timeout is reached
 */
export async function waitForDeployment(
  timeoutMs: number = 60000,
  pollIntervalMs: number = 3000
): Promise<boolean> {
  console.log(`⏳ Waiting for deployment (timeout: ${timeoutMs / 1000}s)...`);
  
  const startTime = Date.now();
  let attemptCount = 0;
  
  while (Date.now() - startTime < timeoutMs) {
    attemptCount++;
    console.log(`🔄 Attempt ${attemptCount}...`);
    
    const isHealthy = await quickHealthCheck();
    
    if (isHealthy) {
      const elapsedTime = Math.round((Date.now() - startTime) / 1000);
      console.log(`✅ Deployment successful after ${elapsedTime}s (${attemptCount} attempts)`);
      return true;
    }
    
    // Wait before next attempt
    await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
  }
  
  console.error('❌ Deployment wait timeout reached');
  return false;
}