import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;

// Only log in development (when running on localhost)
const isDev = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

if (isDev) {
  console.log('[API Config] Project ID:', projectId);
  console.log('[API Config] Anon Key:', publicAnonKey ? `${publicAnonKey.substring(0, 30)}...` : 'MISSING');
  console.log('[API Config] API Base:', API_BASE);
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: 'farmer' | 'driver' | 'technician' | 'admin' | 'warehouse_manager';
  status: 'active' | 'inactive' | 'suspended';
  approvedBy?: string;
  approvedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PendingRegistration {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
  status: string;
  createdAt: string;
}

// Get auth token from localStorage
function getAuthToken(): string | null {
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.log('[API] No auth token in localStorage');
    console.log('[API] Available localStorage keys:', Object.keys(localStorage));
  }
  return token;
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  const token = getAuthToken();
  const user = getCurrentUser();
  return !!token && !!user;
}

// Set auth token in localStorage
export function setAuthToken(token: string) {
  localStorage.setItem('authToken', token);
}

// Remove auth token from localStorage
export function removeAuthToken() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
}

// Get current user from localStorage
export function getCurrentUser(): User | null {
  const userStr = localStorage.getItem('currentUser');
  return userStr ? JSON.parse(userStr) : null;
}

// Set current user in localStorage
export function setCurrentUser(user: User) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

// API call helper
export async function apiCall(endpoint: string, options: RequestInit = {}, useSessionAuth: boolean = false) {
  const token = getAuthToken();
  
  console.log(`[API] Calling endpoint: ${endpoint}`);
  console.log(`[API] Auth check - useSessionAuth: ${useSessionAuth}, token present: ${!!token}`);
  
  // If this is an authenticated endpoint and no token is present, throw immediately
  if (useSessionAuth && !token) {
    console.error('[API] WARNING: Authenticated endpoint called but no session token found in localStorage');
    console.error('[API] LocalStorage keys:', Object.keys(localStorage));
    throw new Error('Not authenticated. Please log in to continue.');
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Always use the anon key for Supabase Edge Function authorization
  headers['Authorization'] = `Bearer ${publicAnonKey}`;
  
  // For authenticated endpoints, pass session token in custom header
  if (useSessionAuth && token) {
    headers['X-Session-Token'] = token;
    console.log(`[API] Session token added to X-Session-Token header (length: ${token.length})`);
  }

  try {
    console.log(`[API] Making request to: ${API_BASE}${endpoint}`);
    console.log(`[API] Using auth: ${useSessionAuth ? 'Session Token' : 'Anon Key'}`);
    console.log(`[API] Headers:`, {
      'Authorization': headers['Authorization'] ? 'Bearer [present]' : 'missing',
      'X-Session-Token': headers['X-Session-Token'] ? '[present]' : 'missing',
      'Content-Type': headers['Content-Type']
    });
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    console.log(`[API] Response status: ${response.status} ${response.statusText}`);

    // Get response text first
    const responseText = await response.text();
    console.log(`[API] Response body length: ${responseText.length} bytes`);

    // Try to parse response as JSON
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
      console.log(`[API] Parsed response:`, data);
    } catch (jsonError) {
      console.error('[API] Failed to parse JSON response');
      console.error('[API] Response text:', responseText);
      console.error('[API] Parse error:', jsonError);
      throw new Error(`Invalid server response: ${responseText.substring(0, 100)}`);
    }

    if (!response.ok) {
      console.error('[API] Request failed with status:', response.status);
      console.error('[API] Error data:', data);
      console.error('[API] Full response:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      // Handle 401 Unauthorized - session expired
      if (response.status === 401 && useSessionAuth) {
        console.error('[API] 401 Unauthorized - Session expired or invalid');
        console.log('[API] Clearing session data...');
        
        // Clear session data
        removeAuthToken();
        
        // Create a clear error message
        const errorMessage = data.error || 'Your session has expired. Please login again.';
        
        // Dispatch a custom event that components can listen to
        window.dispatchEvent(new CustomEvent('session-expired', { 
          detail: { message: errorMessage }
        }));
        
        throw new Error(errorMessage);
      }
      
      // Create detailed error message
      let errorMessage = data.error || data.message || 'API request failed';
      
      // Include additional details if available
      if (data.details) {
        errorMessage += ` (${data.details})`;
      }
      
      if (data.missingFields) {
        errorMessage += ` Missing: ${data.missingFields.join(', ')}`;
      }
      
      throw new Error(errorMessage);
    }

    console.log('[API] Request successful');
    return data;
  } catch (error: any) {
    console.error('[API] Request exception:', error);
    
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      const networkError = new Error('Network error: Unable to connect to server. Please check:\n1. Backend server is running\n2. Internet connection is active\n3. No CORS or firewall issues');
      console.error('[API] Network error detected');
      throw networkError;
    }
    
    // Re-throw the error with context
    console.error('[API] Throwing error:', error.message);
    throw error;
  }
}

// Export a generic API request function for new features
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  return apiCall(endpoint, options, true); // Use session auth by default
}

// Public registration
export async function register(data: {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  address: string;
}) {
  return apiCall('/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }, false); // Public endpoint - use anon key
}

// Login
export async function login(email: string, password: string, rememberMe: boolean = false) {
  console.log('[Login] Attempting login for:', email);
  const response = await apiCall('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, rememberMe }),
  }, false); // Public endpoint - use anon key

  if (response.success && response.token && response.user) {
    console.log('[Login] Login successful, saving session...');
    setAuthToken(response.token);
    setCurrentUser(response.user);
    
    // Verify the token was saved
    const savedToken = getAuthToken();
    const savedUser = getCurrentUser();
    console.log('[Login] Session saved - Token:', savedToken ? 'present' : 'MISSING', 'User:', savedUser ? savedUser.email : 'MISSING');
    
    if (!savedToken || !savedUser) {
      console.error('[Login] ERROR: Failed to save session to localStorage!');
      throw new Error('Failed to save session. Please try again.');
    }
  } else {
    console.error('[Login] Login response missing required fields:', {
      success: response.success,
      hasToken: !!response.token,
      hasUser: !!response.user
    });
  }

  return response;
}

// Logout
export async function logout() {
  try {
    // Only call backend if we have a token
    const token = getAuthToken();
    if (token) {
      await apiCall('/logout', { method: 'POST' }, true);
    }
  } catch (error: any) {
    // Silently ignore session expiry errors during logout
    // These are expected when the session has already expired
    if (error?.message?.includes('Invalid or expired session') || 
        error?.message?.includes('Unauthorized')) {
      console.log('[Logout] Session already expired, clearing local data');
    } else {
      console.error('[Logout] Unexpected error:', error);
    }
  } finally {
    // Always clear local auth data regardless of backend response
    removeAuthToken();
  }
}

// Get current user from server
export async function fetchCurrentUser() {
  const response = await apiCall('/me', {}, true);
  if (response.user) {
    setCurrentUser(response.user);
  }
  return response.user;
}

// Verify session is still valid
export async function verifySession(): Promise<boolean> {
  try {
    const token = getAuthToken();
    if (!token) {
      console.log('[Session Verify] No token found');
      return false;
    }
    
    console.log('[Session Verify] Checking session validity...');
    await fetchCurrentUser();
    console.log('[Session Verify] Session is valid');
    return true;
  } catch (error: any) {
    console.error('[Session Verify] Session invalid:', error.message);
    
    // If session is invalid, clear local data
    if (error.message?.includes('Unauthorized') || error.message?.includes('expired')) {
      console.log('[Session Verify] Clearing invalid session data');
      removeAuthToken();
    }
    
    return false;
  }
}

// Refresh session to extend expiry
export async function refreshSession(): Promise<boolean> {
  try {
    const token = getAuthToken();
    if (!token) {
      console.log('[Session Refresh] No token found');
      return false;
    }
    
    console.log('[Session Refresh] Refreshing session...');
    const response = await apiCall('/refresh-session', { method: 'POST' }, true);
    
    if (response.success) {
      console.log('[Session Refresh] Session refreshed, expires at:', response.expiresAt);
      return true;
    }
    
    return false;
  } catch (error: any) {
    console.error('[Session Refresh] Failed to refresh session:', error.message);
    
    // If refresh fails with 401, session is expired
    if (error.message?.includes('Unauthorized') || error.message?.includes('expired')) {
      console.log('[Session Refresh] Session expired, clearing local data');
      removeAuthToken();
    }
    
    return false;
  }
}

// Get pending registrations (admin only)
export async function getPendingRegistrations(): Promise<PendingRegistration[]> {
  const response = await apiCall('/pending-registrations', {}, true);
  return response.pendingRegistrations;
}

// Get pending warehouse registrations (admin only)
export async function getPendingWarehouses(): Promise<any[]> {
  const response = await apiCall('/pending-registrations', {}, true);
  return response.pendingWarehouses || [];
}

// Approve user (admin only)
export async function approveUser(email: string, role: string) {
  return apiCall('/approve-user', {
    method: 'POST',
    body: JSON.stringify({ email, role }),
  }, true);
}

// Reject user (admin only)
export async function rejectUser(email: string) {
  return apiCall('/reject-user', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }, true);
}

// Approve warehouse (admin only)
export async function approveWarehouse(email: string) {
  return apiCall('/approve-warehouse', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }, true);
}

// Reject warehouse (admin only)
export async function rejectWarehouse(email: string) {
  return apiCall('/reject-warehouse', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }, true);
}

// Get all users (admin only)
export async function getAllUsers(): Promise<User[]> {
  const response = await apiCall('/users', {}, true);
  return response.users;
}

// Update user (admin only)
export async function updateUser(userId: string, data: { role?: string; status?: string }) {
  return apiCall(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }, true);
}

// Delete user (admin only)
export async function deleteUser(userId: string) {
  return apiCall(`/users/${userId}`, {
    method: 'DELETE',
  }, true);
}

// Reset user password (admin only)
export async function resetUserPassword(userId: string, newPassword: string) {
  return apiCall(`/users/${userId}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  }, true);
}

// Update user details (admin only) - Full update
export async function updateUserDetails(userId: string, data: {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  role?: string;
  status?: string;
}) {
  return apiCall(`/database/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, true);
}

// Database Management Functions (Admin only)

export interface Session {
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
  userName?: string;
  userEmail?: string;
  userRole?: string;
}

export interface DatabaseSummary {
  users: number;
  sessions: number;
  pendingRegistrations: number;
  emailLookups: number;
}

// Get all sessions
export async function getAllSessions(): Promise<Session[]> {
  const response = await apiCall('/database/sessions', {}, true);
  return response.sessions;
}

// Delete session
export async function deleteSession(token: string) {
  return apiCall(`/database/sessions/${token}`, {
    method: 'DELETE',
  }, true);
}

// Delete pending registration
export async function deletePendingRegistration(email: string) {
  return apiCall(`/database/registrations/${email}`, {
    method: 'DELETE',
  }, true);
}

// Get all database data
export async function getAllDatabaseData(): Promise<{
  summary: DatabaseSummary;
  data: {
    users: User[];
    sessions: Session[];
    pendingRegistrations: PendingRegistration[];
    emailLookups: any[];
  };
}> {
  return apiCall('/database/all', {}, true);
}

// Get user details with login history
export interface LoginRecord {
  timestamp: string;
  success: boolean;
  ipAddress: string;
  userAgent: string;
  rememberMe: boolean;
}

export interface UserDetails {
  user: User;
  loginHistory: LoginRecord[];
  statistics: {
    totalLogins: number;
    successfulLogins: number;
    failedLogins: number;
    lastLogin: string | null;
    activeSessions: number;
  };
  sessions: Session[];
  registrationData: PendingRegistration | null;
  approverInfo: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

export async function getUserDetails(userId: string): Promise<UserDetails> {
  return apiCall(`/users/${userId}/details`, {}, true);
}

// ==================== FARMER DATA FUNCTIONS ====================

export interface CropBatch {
  id: string;
  userId: string;
  cropType: string;
  variety: string;
  plantingDate: string;
  expectedHarvestDate: string;
  actualHarvestDate: string | null;
  fieldLocation: string;
  areaSize: string;
  notes: string;
  status: 'planted' | 'growing' | 'ready' | 'harvested' | 'delivered';
  quality: string | null;
  quantity: string | null;
  createdAt: string;
  updatedAt: string;
}

// Get farmer's crop batches
export async function getFarmerBatches(): Promise<CropBatch[]> {
  const response = await apiCall('/farmer/batches', {}, true);
  return response.batches;
}

// Create new crop batch
export async function createCropBatch(data: {
  cropType: string;
  variety?: string;
  plantingDate: string;
  expectedHarvestDate?: string;
  fieldLocation: string;
  areaSize: string;
  notes?: string;
}): Promise<CropBatch> {
  const response = await apiCall('/farmer/batches', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
  return response.batch;
}

// Update crop batch
export async function updateCropBatch(batchId: string, data: Partial<CropBatch>): Promise<CropBatch> {
  const response = await apiCall(`/farmer/batches/${batchId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, true);
  return response.batch;
}

// Delete crop batch
export async function deleteCropBatch(batchId: string) {
  return apiCall(`/farmer/batches/${batchId}`, {
    method: 'DELETE',
  }, true);
}

// ==================== DRIVER DATA FUNCTIONS ====================

export interface Delivery {
  id: string;
  userId: string;
  batchId: string;
  pickupLocation: string;
  deliveryLocation: string;
  scheduledDate: string;
  actualPickupDate: string | null;
  actualDeliveryDate: string | null;
  vehicleNumber: string;
  distance: string | null;
  notes: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  currentLocation: string | null;
  proofOfDelivery: string | null;
  createdAt: string;
  updatedAt: string;
}

// Get driver's deliveries
export async function getDriverDeliveries(): Promise<Delivery[]> {
  const response = await apiCall('/driver/deliveries', {}, true);
  return response.deliveries;
}

// Create new delivery
export async function createDelivery(data: {
  batchId?: string;
  pickupLocation: string;
  deliveryLocation: string;
  scheduledDate: string;
  vehicleNumber?: string;
  notes?: string;
}): Promise<Delivery> {
  const response = await apiCall('/driver/deliveries', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
  return response.delivery;
}

// Update delivery
export async function updateDelivery(deliveryId: string, data: Partial<Delivery>): Promise<Delivery> {
  const response = await apiCall(`/driver/deliveries/${deliveryId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, true);
  return response.delivery;
}

// Delete delivery
export async function deleteDelivery(deliveryId: string) {
  return apiCall(`/driver/deliveries/${deliveryId}`, {
    method: 'DELETE',
  }, true);
}

// ==================== FARMER DOCUMENT SUBMISSION FUNCTIONS ====================

export interface FarmerDocument {
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  signedUrl?: string;
}

export interface FarmerVerificationSubmission {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  farmerName: string;
  aadharNumber: string;
  farmSizeAcres: string;
  biometricData: string | null;
  documents: FarmerDocument[];
  status: 'pending_verification' | 'verified' | 'not_verified';
  submittedAt: string;
  verifiedAt: string | null;
  verifiedBy: string | null;
  verifiedByName?: string | null;
  verificationMessage: string | null;
}

// Submit farmer verification documents
export async function submitFarmerDocuments(data: {
  farmerName: string;
  aadharNumber: string;
  farmSizeAcres: string;
  biometricData?: string;
  documents: Array<{
    fileName: string;
    fileData: string; // base64 encoded
    fileType: string;
  }>;
}): Promise<FarmerVerificationSubmission> {
  const response = await apiCall('/farmer/documents/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
  return response.submission;
}

// Get farmer's own verification submissions
export async function getMyFarmerSubmissions(): Promise<FarmerVerificationSubmission[]> {
  const response = await apiCall('/farmer/documents/my-submissions', {}, true);
  return response.submissions;
}

// Get document signed URL for viewing (farmer)
export async function getFarmerDocumentUrl(submissionId: string, fileName: string): Promise<string> {
  const response = await apiCall(`/farmer/documents/view/${submissionId}/${fileName}`, {}, true);
  return response.signedUrl;
}

// Delete farmer's own submission
export async function deleteFarmerSubmission(submissionId: string) {
  return apiCall(`/farmer/documents/submission/${submissionId}`, {
    method: 'DELETE',
  }, true);
}

// ==================== ADMIN FUNCTIONS FOR FARMER DOCUMENTS ====================

// Get all farmer verification submissions (Admin only)
export async function getAllFarmerSubmissions(): Promise<FarmerVerificationSubmission[]> {
  const response = await apiCall('/admin/farmer-documents/all', {}, true);
  return response.submissions;
}

// Get specific farmer's submissions (Admin only)
export async function getFarmerSubmissionsByUserId(userId: string): Promise<FarmerVerificationSubmission[]> {
  const response = await apiCall(`/admin/farmer-documents/user/${userId}`, {}, true);
  return response.submissions;
}

// Get document signed URL for viewing (admin)
export async function getAdminFarmerDocumentUrl(userId: string, submissionId: string, fileName: string): Promise<string> {
  const response = await apiCall(`/admin/farmer-documents/view/${userId}/${submissionId}/${fileName}`, {}, true);
  return response.signedUrl;
}

// Update farmer document submission status (Admin only)
export async function updateFarmerSubmissionStatus(
  userId: string,
  submissionId: string,
  status: 'approved' | 'rejected' | 'pending',
  reviewNotes?: string
): Promise<FarmerVerificationSubmission> {
  const response = await apiCall(`/admin/farmer-documents/${userId}/${submissionId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, reviewNotes }),
  }, true);
  return response.submission;
}

// ==================== TECHNICIAN VERIFICATION FUNCTIONS ====================

// Get all pending farmer verifications (technician only)
export async function getPendingVerifications(): Promise<FarmerVerificationSubmission[]> {
  const response = await apiCall('/technician/verifications/pending', {}, true);
  return response.submissions;
}

// Get all verified farmer submissions (technician only)
export async function getVerifiedSubmissions(): Promise<FarmerVerificationSubmission[]> {
  const response = await apiCall('/technician/verifications/verified', {}, true);
  return response.submissions;
}

// Get document signed URL for viewing (technician)
export async function getTechnicianDocumentUrl(userId: string, submissionId: string, fileName: string): Promise<string> {
  const response = await apiCall(`/technician/verifications/${userId}/${submissionId}/document/${fileName}`, {}, true);
  return response.signedUrl;
}

// Verify farmer submission (technician only)
export async function verifyFarmerSubmission(userId: string, submissionId: string): Promise<FarmerVerificationSubmission> {
  const response = await apiCall(`/technician/verifications/${userId}/${submissionId}/verify`, {
    method: 'POST',
  }, true);
  return response.submission;
}

// Reject/Not verify farmer submission (technician only)
export async function rejectFarmerSubmission(userId: string, submissionId: string, message?: string): Promise<FarmerVerificationSubmission> {
  const response = await apiCall(`/technician/verifications/${userId}/${submissionId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ message: message || 'Please check your details and documents' }),
  }, true);
  return response.submission;
}

// ==================== OTHER FUNCTIONS ====================

// Setup initial admin (first-time only)
export async function setupAdmin(data: {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  address: string;
}) {
  console.log('=== FRONTEND: Setting up admin ===');
  console.log('Data to send:', { 
    email: data.email, 
    fullName: data.fullName, 
    phoneNumber: data.phoneNumber,
    address: data.address ? 'provided' : 'missing',
    password: data.password ? 'provided' : 'missing'
  });
  
  try {
    const response = await apiCall('/setup-admin', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false); // Public endpoint - use anon key
    
    console.log('=== FRONTEND: Admin setup successful ===');
    return response;
  } catch (error: any) {
    console.error('=== FRONTEND: Admin setup failed ===');
    console.error('Error:', error);
    throw error;
  }
}

// Health check
export async function checkBackendHealth(): Promise<boolean> {
  console.log('[Health Check] Starting backend health check...');
  
  try {
    console.log('[Health Check] Endpoint:', `${API_BASE}/health`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 5000); // Reduced to 5 second timeout
    
    const response = await fetch(`${API_BASE}/health`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      mode: 'cors',
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error('[Health Check] Server returned error status:', response.status);
      return false;
    }
    
    const data = await response.json();
    const isHealthy = data.status === 'ok';
    console.log('[Health Check] Backend is', isHealthy ? 'HEALTHY ✅' : 'UNHEALTHY ❌');
    
    return isHealthy;
  } catch (error: any) {
    // Silently log the error without alarming details
    if (error.name === 'AbortError') {
      console.warn('[Health Check] ⚠️  Backend timeout - Server may not be deployed');
    } else if (error.message?.includes('Failed to fetch')) {
      console.warn('[Health Check] ⚠️  Backend unreachable - Server may not be deployed');
    } else {
      console.warn('[Health Check] ⚠️  Backend check failed:', error.name);
    }
    
    return false;
  }
}

// Check if admin exists (public endpoint)
export async function checkAdminExists(): Promise<{ adminExists: boolean; totalUsers: number }> {
  console.log('[Admin Check] Checking if admin exists...');
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log('[Admin Check] Request timed out after 15 seconds');
      controller.abort();
    }, 15000); // 15 second timeout
    
    const response = await fetch(`${API_BASE}/check-admin`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      mode: 'cors',
    }).catch((fetchError) => {
      console.error('[Admin Check] Fetch error:', fetchError);
      throw fetchError;
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error('[Admin Check] Server returned error status:', response.status);
      return { adminExists: false, totalUsers: 0 };
    }
    
    const data = await response.json();
    console.log('[Admin Check] Response:', data);
    
    return {
      adminExists: data.adminExists || false,
      totalUsers: data.totalUsers || 0,
    };
  } catch (error: any) {
    console.error('[Admin Check] Failed:', error.name, error.message);
    
    if (error.name === 'AbortError') {
      console.error('[Admin Check] Request timed out after 15 seconds');
    } else if (error.message?.includes('Failed to fetch')) {
      console.error('[Admin Check] Failed: TypeError: Failed to fetch');
    }
    
    return { adminExists: false, totalUsers: 0 };
  }
}

// ==================== MESSAGING FUNCTIONS ====================

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  senderRole: string;
  recipientId: string;
  recipientName: string;
  recipientEmail: string;
  recipientRole: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  readAt?: string;
}

export interface MessageUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

// Send a message
export async function sendMessage(recipientId: string, subject: string, message: string): Promise<{ success: boolean; messageId: string }> {
  return apiCall('/messages/send', {
    method: 'POST',
    body: JSON.stringify({ recipientId, subject, message }),
  }, true);
}

// Get inbox messages
export async function getInboxMessages(): Promise<Message[]> {
  const response = await apiCall('/messages/inbox', {}, true);
  return response.messages;
}

// Get sent messages
export async function getSentMessages(): Promise<Message[]> {
  const response = await apiCall('/messages/sent', {}, true);
  return response.messages;
}

// Mark message as read
export async function markMessageAsRead(messageId: string) {
  return apiCall(`/messages/${messageId}/read`, {
    method: 'POST',
  }, true);
}

// Get unread message count
export async function getUnreadCount(): Promise<number> {
  const response = await apiCall('/messages/unread-count', {}, true);
  return response.unreadCount;
}

// Delete message
export async function deleteMessage(messageId: string) {
  return apiCall(`/messages/${messageId}`, {
    method: 'DELETE',
  }, true);
}

// Get all messages (admin only)
export async function getAllMessages(): Promise<Message[]> {
  const response = await apiCall('/messages/admin/all', {}, true);
  return response.messages;
}

// Get list of users to message
export async function getMessageUsers(): Promise<MessageUser[]> {
  const response = await apiCall('/messages/users', {}, true);
  return response.users;
}

// ==================== ACTIVITY FEED FUNCTIONS ====================

export interface Activity {
  id: string;
  type: string;
  userId: string;
  userName: string;
  userRole: string;
  description: string;
  metadata: any;
  timestamp: string;
  createdAt: string;
}

export interface UserProfile {
  user: User;
  activities: Activity[];
  statistics: {
    totalLogins: number;
    lastLogin: string | null;
    activeSessions: number;
    totalActivities: number;
    documentsSubmitted: number;
    verificationsCompleted: number;
  };
  loginHistory: LoginRecord[];
  sessions: Session[];
  documents: FarmerVerificationSubmission[];
  verificationTasks: FarmerVerificationSubmission[];
  approverInfo: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

// Get all activities (admin only)
export async function getAllActivities(): Promise<Activity[]> {
  const response = await apiCall('/activities', {}, true);
  return response.activities;
}

// Get user activities
export async function getUserActivities(userId: string): Promise<Activity[]> {
  const response = await apiCall(`/users/${userId}/activities`, {}, true);
  return response.activities;
}

// Get user profile
export async function getUserProfile(userId: string): Promise<UserProfile> {
  return apiCall(`/users/${userId}/profile`, {}, true);
}

// Search users (admin only)
export async function searchUsers(query: string): Promise<User[]> {
  const response = await apiCall(`/search/users?q=${encodeURIComponent(query)}`, {}, true);
  return response.users;
}