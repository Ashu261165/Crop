import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import bcrypt from "npm:bcryptjs";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";
import auth from "./auth.tsx";

// CropTrace360 Backend Server - Tobacco Tracing Platform
console.log("🚀 CropTrace360 Server initializing...");
console.log("📅 Server startup time:", new Date().toISOString());
console.log("🔧 Environment:", Deno.env.get("DENO_DEPLOYMENT_ID") ? "Production" : "Development");

const app = new Hono();

// Global error handler middleware - catches all unhandled errors
app.onError((err, c) => {
  console.error("❌ Unhandled error in request:", err);
  console.error("Error name:", err?.name);
  console.error("Error message:", err?.message);
  console.error("Error stack:", err?.stack);
  
  return c.json({ 
    error: 'Internal server error', 
    message: err?.message || 'An unexpected error occurred',
    timestamp: new Date().toISOString()
  }, 500);
});

// Enable request logging
app.use('*', logger(console.log));
console.log("✅ Logger enabled");

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "X-Session-Token"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Utility function to generate unique ID
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Utility function to generate session token
function generateToken() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 16)}_${Math.random().toString(36).substr(2, 16)}`;
}

// Middleware to verify authentication
async function authMiddleware(c: any, next: any) {
  // Get session token from custom header (not Authorization header)
  const token = c.req.header('X-Session-Token');
  
  console.log('[Auth Middleware] Checking authentication...');
  console.log('[Auth Middleware] X-Session-Token header present:', !!token);
  
  if (!token) {
    console.log('[Auth Middleware] FAILED: No token provided');
    return c.json({ error: 'Unauthorized - No session token provided' }, 401);
  }
  
  console.log('[Auth Middleware] Token length:', token.length);
  console.log('[Auth Middleware] Looking up session:', `session:${token.substring(0, 20)}...`);

  const session = await kv.get(`session:${token}`);
  
  console.log('[Auth Middleware] Session found:', !!session);
  
  if (!session) {
    console.log('[Auth Middleware] FAILED: Session not found in database');
    console.log('[Auth Middleware] Token was:', token.substring(0, 30) + '...');
    return c.json({ error: 'Unauthorized - Invalid or expired session' }, 401);
  }

  // Check if session expired
  console.log('[Auth Middleware] Session expiry:', session.expiresAt);
  console.log('[Auth Middleware] Current time:', new Date().toISOString());
  
  if (new Date(session.expiresAt) < new Date()) {
    console.log('[Auth Middleware] FAILED: Session has expired');
    await kv.del(`session:${token}`);
    return c.json({ error: 'Unauthorized - Session expired' }, 401);
  }

  // Auto-extend session if it's going to expire soon (within 1 hour)
  const expiryTime = new Date(session.expiresAt).getTime();
  const currentTime = new Date().getTime();
  const oneHour = 60 * 60 * 1000;
  
  if (expiryTime - currentTime < oneHour) {
    console.log('[Auth Middleware] Session expiring soon, extending...');
    const newExpiresAt = new Date();
    newExpiresAt.setHours(newExpiresAt.getHours() + 24); // Extend by 24 hours
    session.expiresAt = newExpiresAt.toISOString();
    await kv.set(`session:${token}`, session);
    console.log('[Auth Middleware] Session extended to:', session.expiresAt);
  }

  // Fetch user data
  console.log('[Auth Middleware] Fetching user:', session.userId);
  const user = await kv.get(`user:${session.userId}`);
  
  console.log('[Auth Middleware] User found:', !!user);
  
  if (!user) {
    console.log('[Auth Middleware] FAILED: User not found for ID:', session.userId);
    return c.json({ error: 'Unauthorized - User not found' }, 401);
  }

  console.log('[Auth Middleware] SUCCESS: User authenticated:', user.email, 'Role:', user.role);
  
  // Attach user to context
  c.set('userId', session.userId);
  c.set('user', user);
  c.set('token', token);
  
  await next();
}

// Middleware to verify admin role
async function adminMiddleware(c: any, next: any) {
  const user = c.get('user');
  
  if (!user || user.role !== 'admin') {
    return c.json({ error: 'Forbidden - Admin access required' }, 403);
  }
  
  await next();
}

// Middleware to verify farmer role
async function farmerMiddleware(c: any, next: any) {
  const user = c.get('user');
  
  if (!user || user.role !== 'farmer') {
    return c.json({ error: 'Forbidden - Farmer access required' }, 403);
  }
  
  await next();
}

// Middleware to verify driver role
async function driverMiddleware(c: any, next: any) {
  const user = c.get('user');
  
  if (!user || user.role !== 'driver') {
    return c.json({ error: 'Forbidden - Driver access required' }, 403);
  }
  
  await next();
}

// Middleware to verify technician role
async function technicianMiddleware(c: any, next: any) {
  const user = c.get('user');
  
  if (!user || user.role !== 'technician') {
    return c.json({ error: 'Forbidden - Technician access required' }, 403);
  }
  
  await next();
}

// Middleware to verify warehouse manager role
async function warehouseManagerMiddleware(c: any, next: any) {
  const user = c.get('user');
  
  if (!user || user.role !== 'warehouse_manager') {
    return c.json({ error: 'Forbidden - Warehouse Manager access required' }, 403);
  }
  
  await next();
}

// Health check endpoint with diagnostic information
app.get("/make-server-86ad68cb/health", (c) => {
  try {
    const health = {
      status: "ok",
      timestamp: new Date().toISOString(),
      server: "CropTrace360",
      version: "2.0.0",
      environment: Deno.env.get("DENO_DEPLOYMENT_ID") ? "production" : "development",
      uptime: "healthy"
    };
    
    console.log("[Health Check] Server health check passed ✅");
    return c.json(health);
  } catch (error: any) {
    console.error("[Health Check] ERROR:", error);
    return c.json({ 
      status: "error", 
      message: error?.message || "Unknown error",
      timestamp: new Date().toISOString()
    }, 500);
  }
});

// Check if admin exists (public endpoint)
app.get("/make-server-86ad68cb/check-admin", async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const actualUsers = allUsers.filter(user => user && user.id && user.email);
    const adminExists = actualUsers.some(user => user.role === 'admin');
    
    return c.json({ 
      adminExists,
      totalUsers: actualUsers.length 
    });
  } catch (error) {
    console.error('Error checking for admin:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Diagnostic endpoint to help troubleshoot login issues (public, returns sanitized data)
app.get("/make-server-86ad68cb/diagnostic", async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const actualUsers = allUsers.filter(user => user && user.id && user.email);
    const pendingRegs = await kv.getByPrefix('pending_reg:');
    const allSessions = await kv.getByPrefix('session:');
    
    // Sanitize user data (remove passwords)
    const sanitizedUsers = actualUsers.map(user => ({
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      hasPasswordHash: !!user.passwordHash,
      passwordHashLength: user.passwordHash?.length || 0,
      passwordHashValid: user.passwordHash?.startsWith('$2') || false,
      createdAt: user.createdAt
    }));

    const sanitizedPending = pendingRegs.map(reg => ({
      email: reg.email,
      status: reg.status,
      hasPasswordHash: !!reg.passwordHash,
      createdAt: reg.createdAt
    }));
    
    // Sanitize session data
    const sanitizedSessions = allSessions.map(s => ({
      userId: s.userId,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isExpired: new Date(s.expiresAt) < new Date(),
      tokenPrefix: s.token?.substring(0, 10) + '...'
    }));
    
    return c.json({
      users: {
        total: actualUsers.length,
        admins: actualUsers.filter(u => u.role === 'admin').length,
        farmers: actualUsers.filter(u => u.role === 'farmer').length,
        drivers: actualUsers.filter(u => u.role === 'driver').length,
        technicians: actualUsers.filter(u => u.role === 'technician').length,
        warehouseManagers: actualUsers.filter(u => u.role === 'warehouse_manager').length,
        warehouses: actualUsers.filter(u => u.role === 'warehouse').length,
        active: actualUsers.filter(u => u.status === 'active').length,
        inactive: actualUsers.filter(u => u.status === 'inactive').length,
        list: sanitizedUsers
      },
      pendingRegistrations: {
        total: pendingRegs.length,
        list: sanitizedPending
      },
      sessions: {
        total: allSessions.length,
        active: allSessions.filter(s => new Date(s.expiresAt) > new Date()).length,
        expired: allSessions.filter(s => new Date(s.expiresAt) < new Date()).length,
        list: sanitizedSessions
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error in diagnostic endpoint:', error);
    return c.json({ 
      error: 'Diagnostic failed', 
      message: String(error) 
    }, 500);
  }
});

// Session check endpoint - verify if current token is valid
app.get("/make-server-86ad68cb/check-session", async (c) => {
  const token = c.req.header('X-Session-Token');
  
  console.log('[Session Check] Checking session validity');
  console.log('[Session Check] Token present:', !!token);
  
  if (!token) {
    return c.json({ 
      valid: false, 
      error: 'No session token provided' 
    });
  }
  
  try {
    const session = await kv.get(`session:${token}`);
    
    console.log('[Session Check] Session found in DB:', !!session);
    
    if (!session) {
      return c.json({ 
        valid: false, 
        error: 'Session not found in database',
        tokenPrefix: token.substring(0, 20) + '...'
      });
    }
    
    const isExpired = new Date(session.expiresAt) < new Date();
    console.log('[Session Check] Session expired:', isExpired);
    console.log('[Session Check] Expiry date:', session.expiresAt);
    console.log('[Session Check] Current date:', new Date().toISOString());
    
    if (isExpired) {
      return c.json({ 
        valid: false, 
        error: 'Session has expired',
        expiresAt: session.expiresAt,
        currentTime: new Date().toISOString()
      });
    }
    
    const user = await kv.get(`user:${session.userId}`);
    console.log('[Session Check] User found:', !!user);
    
    if (!user) {
      return c.json({ 
        valid: false, 
        error: 'User not found',
        userId: session.userId
      });
    }
    
    return c.json({ 
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status
      },
      session: {
        createdAt: session.createdAt,
        expiresAt: session.expiresAt
      }
    });
  } catch (error) {
    console.error('[Session Check] Error:', error);
    return c.json({ 
      valid: false, 
      error: 'Internal error checking session',
      message: String(error)
    }, 500);
  }
});

// SETUP ADMIN ENDPOINT (public, but only works if no admin exists)
app.post("/make-server-86ad68cb/setup-admin", async (c) => {
  console.log('=== ADMIN SETUP REQUEST STARTED ===');
  
  try {
    // Parse request body
    console.log('Parsing request body...');
    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ 
        error: 'Invalid request format',
        message: 'Expected JSON body'
      }, 400);
    }

    const { fullName, email, phoneNumber, password, address } = body;

    // Validate required fields
    console.log('Validating required fields...');
    const missingFields = [];
    if (!fullName) missingFields.push('fullName');
    if (!email) missingFields.push('email');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!password) missingFields.push('password');
    if (!address) missingFields.push('address');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('Invalid email format:', email);
      return c.json({ 
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      }, 400);
    }

    // Validate password length
    if (password.length < 8) {
      console.error('Password too short');
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if any admin already exists
    console.log('Checking for existing admin...');
    const allUsers = await kv.getByPrefix('user:');
    const actualUsers = allUsers.filter(user => user && user.id && user.email);
    const adminExists = actualUsers.some(user => user.role === 'admin');

    if (adminExists) {
      console.warn('Admin already exists, cannot create another via setup');
      return c.json({ 
        error: 'Admin already exists',
        message: 'An admin account already exists. Please use the login page.'
      }, 400);
    }

    // Check if email already exists
    console.log('Checking for existing email...');
    const existingUser = await kv.get(`user_email:${normalizedEmail}`);
    if (existingUser) {
      console.warn('Email already registered:', normalizedEmail);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email address is already registered.'
      }, 400);
    }

    // Hash password
    console.log('Hashing password...');
    let passwordHash;
    try {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(password, salt);
      console.log('Password hashed successfully');
      console.log('Hash length:', passwordHash.length);
      console.log('Hash starts with $2:', passwordHash.startsWith('$2'));
    } catch (hashError) {
      console.error('Password hashing failed:', hashError);
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Unable to securely encrypt password. Please try again.',
        details: String(hashError)
      }, 500);
    }

    // Create admin user
    console.log('Creating admin user...');
    const userId = generateId();
    const user = {
      id: userId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      passwordHash,
      role: 'admin',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Saving admin user...');
    console.log('User object has passwordHash:', !!user.passwordHash);
    console.log('PasswordHash length:', user.passwordHash?.length);

    try {
      await kv.set(`user:${userId}`, user);
      await kv.set(`user_email:${normalizedEmail}`, userId);
      console.log('Admin user saved successfully');
      console.log('User ID:', userId);
      console.log('Email lookup created for:', normalizedEmail);
    } catch (dbError) {
      console.error('Failed to save admin user:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Failed to create admin account. Please try again.',
        details: String(dbError)
      }, 500);
    }

    console.log(`Admin account created: ${normalizedEmail}`);
    console.log('=== ADMIN SETUP COMPLETED SUCCESSFULLY ===');

    return c.json({ 
      success: true, 
      message: 'Admin account created successfully! You can now log in.',
      userId 
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN ADMIN SETUP ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred during admin setup. Please try again.',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// PUBLIC REGISTRATION ENDPOINT
app.post("/make-server-86ad68cb/register", async (c) => {
  console.log('=== REGISTRATION REQUEST STARTED ===');
  
  try {
    // Parse request body
    console.log('Parsing request body...');
    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ 
        error: 'Invalid request format. Expected JSON body.',
        details: String(parseError)
      }, 400);
    }

    const { fullName, email, phoneNumber, password, address } = body;

    // Validate required fields
    console.log('Validating required fields...');
    const missingFields = [];
    if (!fullName) missingFields.push('fullName');
    if (!email) missingFields.push('email');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!password) missingFields.push('password');
    if (!address) missingFields.push('address');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('Invalid email format:', email);
      return c.json({ 
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      }, 400);
    }

    // Validate password length
    if (password.length < 8) {
      console.error('Password too short');
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already exists in pending or active users
    console.log('Checking for existing registrations...');
    let existingPending, existingUser;
    
    try {
      existingPending = await kv.get(`pending_reg:${normalizedEmail}`);
      existingUser = await kv.get(`user_email:${normalizedEmail}`);
    } catch (dbError) {
      console.error('Database error while checking existing records:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Unable to verify email availability',
        details: String(dbError)
      }, 500);
    }
    
    if (existingPending) {
      console.warn('Email already has pending registration:', normalizedEmail);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email already has a pending registration awaiting admin approval. Please wait for approval before attempting to register again.',
        suggestion: 'Contact an administrator if you need assistance.'
      }, 400);
    }

    if (existingUser) {
      console.warn('Email already registered:', normalizedEmail);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email address is already registered. Please use the login page to access your account.',
        suggestion: 'If you forgot your password, use the "Forgot Password?" link on the login page.'
      }, 400);
    }

    // Hash password
    console.log('Hashing password...');
    let passwordHash;
    try {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(password, salt);
      console.log('Password hashed successfully');
    } catch (hashError) {
      console.error('Password hashing failed:', hashError);
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Unable to securely encrypt password. Please try again.',
        details: String(hashError)
      }, 500);
    }

    // Create pending registration
    console.log('Creating pending registration...');
    const pendingReg = {
      id: generateId(),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      passwordHash,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await kv.set(`pending_reg:${normalizedEmail}`, pendingReg);
      console.log('Pending registration saved successfully');
    } catch (dbError) {
      console.error('Failed to save pending registration:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Failed to save registration. Please try again.',
        details: String(dbError)
      }, 500);
    }
    
    console.log(`Registration request created for ${normalizedEmail}`);
    console.log('=== REGISTRATION REQUEST COMPLETED SUCCESSFULLY ===');

    return c.json({ 
      success: true, 
      message: 'Registration submitted successfully! Please wait for admin approval.' 
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN REGISTRATION ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred during registration. Please try again.',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// WAREHOUSE REGISTRATION ENDPOINT
app.post("/make-server-86ad68cb/register-warehouse", async (c) => {
  console.log('=== WAREHOUSE REGISTRATION REQUEST STARTED ===');
  
  try {
    // Parse request body
    console.log('Parsing request body...');
    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ 
        error: 'Invalid request format. Expected JSON body.',
        details: String(parseError)
      }, 400);
    }

    const { 
      warehouseName, 
      managerName, 
      email, 
      phoneNumber, 
      password, 
      address,
      city,
      state,
      zipCode,
      capacity,
      warehouseType,
      facilities,
      certifications
    } = body;

    // Validate required fields
    console.log('Validating required fields...');
    const missingFields = [];
    if (!warehouseName) missingFields.push('warehouseName');
    if (!managerName) missingFields.push('managerName');
    if (!email) missingFields.push('email');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!password) missingFields.push('password');
    if (!address) missingFields.push('address');
    if (!city) missingFields.push('city');
    if (!state) missingFields.push('state');
    if (!zipCode) missingFields.push('zipCode');
    if (!capacity) missingFields.push('capacity');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('Invalid email format:', email);
      return c.json({ 
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      }, 400);
    }

    // Validate password length
    if (password.length < 8) {
      console.error('Password too short');
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    // Validate capacity
    if (isNaN(Number(capacity)) || Number(capacity) <= 0) {
      console.error('Invalid capacity:', capacity);
      return c.json({ 
        error: 'Invalid capacity',
        message: 'Please provide a valid storage capacity'
      }, 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already exists in pending or active users
    console.log('Checking for existing registrations...');
    let existingPending, existingUser, existingWarehouse;
    
    try {
      existingPending = await kv.get(`pending_warehouse:${normalizedEmail}`);
      existingUser = await kv.get(`user_email:${normalizedEmail}`);
      // Check if warehouse name is already registered
      const allWarehouses = await kv.getByPrefix('warehouse:');
      existingWarehouse = allWarehouses.find(wh => 
        wh.name.toLowerCase() === warehouseName.toLowerCase().trim()
      );
    } catch (dbError) {
      console.error('Database error while checking existing records:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Unable to verify availability',
        details: String(dbError)
      }, 500);
    }
    
    if (existingPending) {
      console.warn('Email already has pending warehouse registration:', normalizedEmail);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email already has a pending warehouse registration awaiting admin approval'
      }, 400);
    }

    if (existingUser) {
      console.warn('Email already registered:', normalizedEmail);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email address is already registered. Please use the login page.'
      }, 400);
    }

    if (existingWarehouse) {
      console.warn('Warehouse name already exists:', warehouseName);
      return c.json({ 
        error: 'Warehouse name already exists',
        message: 'A warehouse with this name is already registered. Please use a different name.'
      }, 400);
    }

    // Hash password
    console.log('Hashing password...');
    let passwordHash;
    try {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(password, salt);
      console.log('Password hashed successfully');
    } catch (hashError) {
      console.error('Password hashing failed:', hashError);
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Unable to securely encrypt password. Please try again.',
        details: String(hashError)
      }, 500);
    }

    // Create pending warehouse registration
    console.log('Creating pending warehouse registration...');
    const warehouseId = generateId();
    const pendingWarehouse = {
      id: warehouseId,
      warehouseName: warehouseName.trim(),
      managerName: managerName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      passwordHash,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      capacity: Number(capacity),
      warehouseType: warehouseType || 'storage',
      facilities: facilities?.trim() || '',
      certifications: certifications?.trim() || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await kv.set(`pending_warehouse:${normalizedEmail}`, pendingWarehouse);
      console.log('Pending warehouse registration saved successfully');
    } catch (dbError) {
      console.error('Failed to save pending warehouse registration:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Failed to save registration. Please try again.',
        details: String(dbError)
      }, 500);
    }
    
    console.log(`Warehouse registration request created for ${normalizedEmail}`);
    console.log('=== WAREHOUSE REGISTRATION REQUEST COMPLETED SUCCESSFULLY ===');

    return c.json({ 
      success: true, 
      message: 'Warehouse registration submitted successfully! Please wait for admin approval.' 
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN WAREHOUSE REGISTRATION ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred during warehouse registration. Please try again.',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// LOGIN ENDPOINT
app.post("/make-server-86ad68cb/login", async (c) => {
  console.log('=== LOGIN REQUEST STARTED ===');
  
  try {
    // Parse request body
    console.log('Parsing request body...');
    let body;
    try {
      body = await c.req.json();
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ 
        error: 'Invalid request format',
        message: 'Expected JSON body'
      }, 400);
    }

    const { email, password, rememberMe } = body;

    // Validate required fields
    if (!email || !password) {
      console.error('Missing credentials');
      return c.json({ 
        error: 'Missing credentials',
        message: 'Email and password are required' 
      }, 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    console.log('[LOGIN] Attempting login for:', normalizedEmail);
    console.log('[LOGIN] Password provided:', password ? 'YES (length: ' + password.length + ')' : 'NO');

    // Get user by email
    console.log('[LOGIN] Looking up user by email...');
    let userId;
    try {
      userId = await kv.get(`user_email:${normalizedEmail}`);
      console.log('[LOGIN] User lookup result - userId:', userId);
    } catch (dbError) {
      console.error('[LOGIN] Database error while looking up email:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Unable to process login request',
        details: String(dbError)
      }, 500);
    }

    if (!userId) {
      console.warn('[LOGIN] ❌ User not found for email:', normalizedEmail);
      
      // DEBUG: List all user emails in database
      console.log('[LOGIN DEBUG] Checking all emails in database...');
      try {
        const allUsers = await kv.getByPrefix('user:');
        console.log('[LOGIN DEBUG] Total users in database:', allUsers.length);
        const emails = allUsers.map(u => u.email).filter(Boolean);
        console.log('[LOGIN DEBUG] All registered emails:', emails);
        console.log('[LOGIN DEBUG] Looking for:', normalizedEmail);
      } catch (e) {
        console.error('[LOGIN DEBUG] Error listing users:', e);
      }
      
      return c.json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password',
        debug: {
          attemptedEmail: normalizedEmail,
          suggestion: 'Email not found in database. Please check spelling or register first.'
        }
      }, 401);
    }

    console.log('[LOGIN] ✓ Found user ID:', userId);

    // Get user details
    let user;
    try {
      user = await kv.get(`user:${userId}`);
      console.log('[LOGIN] User data retrieved:', {
        id: user?.id,
        email: user?.email,
        role: user?.role,
        status: user?.status,
        hasPasswordHash: !!user?.passwordHash
      });
    } catch (dbError) {
      console.error('[LOGIN] Database error while fetching user:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Unable to retrieve user data',
        details: String(dbError)
      }, 500);
    }

    if (!user) {
      console.error('[LOGIN] ❌ User data not found for ID:', userId);
      return c.json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password' 
      }, 401);
    }

    // Check if user is active
    if (user.status !== 'active') {
      console.warn('[LOGIN] ❌ Login attempt for inactive account:', normalizedEmail, 'Status:', user.status);
      return c.json({ 
        error: 'Account inactive',
        message: `Account is ${user.status}. Please contact an administrator.`,
        debug: {
          email: normalizedEmail,
          status: user.status,
          suggestion: user.status === 'pending' ? 'Your account is pending admin approval.' : 'Your account is not active.'
        }
      }, 403);
    }

    // Verify password
    console.log('[LOGIN] Verifying password...');
    console.log('[LOGIN] User has passwordHash:', !!user.passwordHash);
    console.log('[LOGIN] PasswordHash length:', user.passwordHash?.length);
    console.log('[LOGIN] PasswordHash starts with $2:', user.passwordHash?.startsWith('$2'));
    console.log('[LOGIN] Provided password length:', password?.length);
    
    let passwordValid;
    try {
      passwordValid = bcrypt.compareSync(password, user.passwordHash);
      console.log('[LOGIN] Password comparison result:', passwordValid);
    } catch (verifyError) {
      console.error('[LOGIN] ❌ Password verification error:', verifyError);
      console.error('[LOGIN] PasswordHash value:', user.passwordHash);
      return c.json({ 
        error: 'Authentication error',
        message: 'Unable to verify password',
        details: String(verifyError),
        debug: {
          hasPasswordHash: !!user.passwordHash,
          hashLength: user.passwordHash?.length,
          suggestion: 'Password hash may be corrupted. Contact administrator.'
        }
      }, 500);
    }

    if (!passwordValid) {
      console.warn('[LOGIN] ❌ Invalid password for email:', normalizedEmail);
      console.warn('[LOGIN] Password hash from DB:', user.passwordHash?.substring(0, 20) + '...');
      console.warn('[LOGIN] Password provided:', password.substring(0, 3) + '***');
      return c.json({ 
        error: 'Invalid credentials',
        message: 'Invalid email or password',
        debug: {
          email: normalizedEmail,
          suggestion: 'Password does not match. Please verify your password.'
        }
      }, 401);
    }

    console.log('[LOGIN] ✓ Password verified successfully');

    // Create session
    console.log('Creating session...');
    const token = generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + (rememberMe ? 720 : 24)); // 30 days or 24 hours

    const session = {
      userId: user.id,
      token,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString()
    };

    try {
      await kv.set(`session:${token}`, session);
      console.log('Session created successfully');
    } catch (dbError) {
      console.error('Failed to create session:', dbError);
      return c.json({ 
        error: 'Session creation failed',
        message: 'Unable to create login session',
        details: String(dbError)
      }, 500);
    }

    // Log login history
    try {
      const loginRecord = {
        timestamp: new Date().toISOString(),
        success: true,
        ipAddress: c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown',
        userAgent: c.req.header('user-agent') || 'unknown',
        rememberMe: rememberMe || false
      };

      // Get existing login history
      let loginHistory = await kv.get(`login_history:${user.id}`);
      if (!loginHistory) {
        loginHistory = [];
      }

      // Add new record and keep last 50 logins
      loginHistory.unshift(loginRecord);
      if (loginHistory.length > 50) {
        loginHistory = loginHistory.slice(0, 50);
      }

      await kv.set(`login_history:${user.id}`, loginHistory);
      console.log('Login history updated');
    } catch (historyError) {
      console.error('Failed to update login history:', historyError);
      // Don't fail the login if history update fails
    }

    // Return user data without password
    const { passwordHash, ...userWithoutPassword } = user;

    console.log(`User ${normalizedEmail} logged in successfully as ${user.role}`);
    console.log('=== LOGIN REQUEST COMPLETED SUCCESSFULLY ===');

    return c.json({
      success: true,
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN LOGIN ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred during login',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// LOGOUT ENDPOINT
app.post("/make-server-86ad68cb/logout", authMiddleware, async (c) => {
  try {
    const token = c.get('token');
    await kv.del(`session:${token}`);
    
    console.log('User logged out successfully');
    
    return c.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Error in logout endpoint:', error);
    return c.json({ error: 'Internal server error during logout' }, 500);
  }
});

// SESSION REFRESH ENDPOINT - Extend session expiry
app.post("/make-server-86ad68cb/refresh-session", authMiddleware, async (c) => {
  try {
    const token = c.get('token');
    const user = c.get('user');
    
    console.log('[Refresh Session] Refreshing session for user:', user.email);
    
    // Get current session
    const session = await kv.get(`session:${token}`);
    
    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }
    
    // Extend session by 24 hours
    const newExpiresAt = new Date();
    newExpiresAt.setHours(newExpiresAt.getHours() + 24);
    session.expiresAt = newExpiresAt.toISOString();
    
    await kv.set(`session:${token}`, session);
    
    console.log('[Refresh Session] Session extended to:', session.expiresAt);
    
    return c.json({ 
      success: true, 
      expiresAt: session.expiresAt,
      message: 'Session refreshed successfully' 
    });
  } catch (error) {
    console.error('[Refresh Session] Error:', error);
    return c.json({ error: 'Failed to refresh session' }, 500);
  }
});

// FORGOT PASSWORD - SEND OTP
app.post("/make-server-86ad68cb/forgot-password", async (c) => {
  console.log('=== FORGOT PASSWORD REQUEST STARTED ===');
  
  try {
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    console.log('[FORGOT PASSWORD] Looking up user:', normalizedEmail);
    
    // Check if user exists
    const userId = await kv.get(`user_email:${normalizedEmail}`);
    
    if (!userId) {
      // For security, don't reveal if email exists or not
      console.log('[FORGOT PASSWORD] User not found, but returning success for security');
      return c.json({ 
        success: true, 
        message: 'If this email is registered, an OTP has been sent.',
        otp: '000000' // For testing
      });
    }
    
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ 
        success: true, 
        message: 'If this email is registered, an OTP has been sent.',
        otp: '000000'
      });
    }
    
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('[FORGOT PASSWORD] Generated OTP:', otp);
    
    // Store OTP with 10 minute expiry
    const otpData = {
      email: normalizedEmail,
      userId: user.id,
      otp,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 minutes
    };
    
    await kv.set(`otp:${normalizedEmail}`, otpData);
    
    console.log('[FORGOT PASSWORD] OTP stored successfully');
    console.log('[FORGOT PASSWORD] In production, this OTP would be sent via email');
    
    return c.json({ 
      success: true, 
      message: 'An OTP has been sent to your email',
      otp // For testing - remove in production
    });
  } catch (error) {
    console.error('[FORGOT PASSWORD] Error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// VERIFY OTP
app.post("/make-server-86ad68cb/verify-otp", async (c) => {
  console.log('=== VERIFY OTP REQUEST STARTED ===');
  
  try {
    const { email, otp } = await c.req.json();
    
    if (!email || !otp) {
      return c.json({ error: 'Email and OTP are required' }, 400);
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    console.log('[VERIFY OTP] Verifying OTP for:', normalizedEmail);
    
    // Get stored OTP
    const otpData = await kv.get(`otp:${normalizedEmail}`);
    
    if (!otpData) {
      console.log('[VERIFY OTP] No OTP found for email');
      return c.json({ error: 'Invalid or expired OTP' }, 400);
    }
    
    // Check if OTP expired
    if (new Date(otpData.expiresAt) < new Date()) {
      console.log('[VERIFY OTP] OTP has expired');
      await kv.del(`otp:${normalizedEmail}`);
      return c.json({ error: 'OTP has expired. Please request a new one.' }, 400);
    }
    
    // Verify OTP
    if (otpData.otp !== otp) {
      console.log('[VERIFY OTP] Invalid OTP provided');
      return c.json({ error: 'Invalid OTP' }, 400);
    }
    
    // Generate a temporary token for password reset
    const resetToken = generateToken();
    const resetData = {
      email: normalizedEmail,
      userId: otpData.userId,
      token: resetToken,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 minutes
    };
    
    await kv.set(`reset:${resetToken}`, resetData);
    
    // Delete the OTP as it's been used
    await kv.del(`otp:${normalizedEmail}`);
    
    console.log('[VERIFY OTP] OTP verified successfully');
    
    return c.json({ 
      success: true, 
      message: 'OTP verified successfully',
      token: resetToken
    });
  } catch (error) {
    console.error('[VERIFY OTP] Error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// RESET PASSWORD WITH OTP TOKEN
app.post("/make-server-86ad68cb/reset-password-with-otp", async (c) => {
  console.log('=== RESET PASSWORD WITH OTP REQUEST STARTED ===');
  
  try {
    const { email, token, newPassword } = await c.req.json();
    
    if (!email || !token || !newPassword) {
      return c.json({ error: 'Email, token, and new password are required' }, 400);
    }
    
    if (newPassword.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters long' }, 400);
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    console.log('[RESET PASSWORD] Resetting password for:', normalizedEmail);
    
    // Verify reset token
    const resetData = await kv.get(`reset:${token}`);
    
    if (!resetData) {
      console.log('[RESET PASSWORD] Invalid reset token');
      return c.json({ error: 'Invalid or expired reset token' }, 400);
    }
    
    // Check if token expired
    if (new Date(resetData.expiresAt) < new Date()) {
      console.log('[RESET PASSWORD] Reset token has expired');
      await kv.del(`reset:${token}`);
      return c.json({ error: 'Reset token has expired. Please start the process again.' }, 400);
    }
    
    // Verify email matches
    if (resetData.email !== normalizedEmail) {
      console.log('[RESET PASSWORD] Email mismatch');
      return c.json({ error: 'Invalid reset request' }, 400);
    }
    
    // Get user
    const user = await kv.get(`user:${resetData.userId}`);
    
    if (!user) {
      console.log('[RESET PASSWORD] User not found');
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Hash new password
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    
    // Update user password
    user.passwordHash = hashedPassword;
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${user.id}`, user);
    
    // Invalidate all existing sessions for this user
    const allSessions = await kv.getByPrefix('session:');
    for (const session of allSessions) {
      if (session.userId === user.id) {
        await kv.del(`session:${session.token}`);
      }
    }
    
    // Delete the reset token
    await kv.del(`reset:${token}`);
    
    console.log('[RESET PASSWORD] Password reset successfully for:', normalizedEmail);
    
    return c.json({ 
      success: true, 
      message: 'Password has been reset successfully'
    });
  } catch (error) {
    console.error('[RESET PASSWORD] Error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET CURRENT USER
app.get("/make-server-86ad68cb/me", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return c.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Error in get current user endpoint:', error);
    return c.json({ error: 'Internal server error fetching user' }, 500);
  }
});

// LOGIN DEBUG ENDPOINT - Check what users exist (no auth required for debugging)
app.get("/make-server-86ad68cb/login-debug", async (c) => {
  try {
    console.log('[LOGIN DEBUG] Getting all users...');
    const allUsers = await kv.getByPrefix('user:');
    
    const userList = allUsers
      .filter(u => u.id && u.email) // Only include valid users
      .map(u => ({
        email: u.email,
        role: u.role,
        status: u.status,
        fullName: u.fullName,
        hasPasswordHash: !!u.passwordHash,
        passwordHashLength: u.passwordHash?.length,
        passwordHashPrefix: u.passwordHash?.substring(0, 7) // Show bcrypt prefix
      }));
    
    console.log('[LOGIN DEBUG] Found', userList.length, 'users');
    
    return c.json({
      totalUsers: userList.length,
      users: userList,
      adminCount: userList.filter(u => u.role === 'admin').length,
      activeCount: userList.filter(u => u.status === 'active').length,
      pendingCount: userList.filter(u => u.status === 'pending').length,
      hint: 'Use these emails to login. If password hash is missing or corrupted, user cannot login.'
    });
  } catch (error) {
    console.error('[LOGIN DEBUG] Error:', error);
    return c.json({ error: 'Failed to fetch users', details: String(error) }, 500);
  }
});

// GET ALL PENDING REGISTRATIONS (Admin only)
app.get("/make-server-86ad68cb/pending-registrations", authMiddleware, adminMiddleware, async (c) => {
  try {
    const pendingRegs = await kv.getByPrefix('pending_reg:');
    const pendingWarehouses = await kv.getByPrefix('pending_warehouse:');
    
    // Sort user registrations by creation date (newest first)
    const sortedUsers = pendingRegs
      .filter(reg => reg.status === 'pending')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Sort warehouse registrations by creation date (newest first)
    const sortedWarehouses = pendingWarehouses
      .filter(reg => reg.status === 'pending')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Remove password hashes before sending
    const sanitizedUsers = sortedUsers.map(({ passwordHash, ...rest }) => ({ 
      ...rest, 
      registrationType: 'user' 
    }));
    
    const sanitizedWarehouses = sortedWarehouses.map(({ passwordHash, ...rest }) => ({ 
      ...rest, 
      registrationType: 'warehouse' 
    }));
    
    return c.json({ 
      pendingRegistrations: sanitizedUsers,
      pendingWarehouses: sanitizedWarehouses
    });
  } catch (error) {
    console.error('Error fetching pending registrations:', error);
    return c.json({ error: 'Internal server error fetching pending registrations' }, 500);
  }
});

// APPROVE USER REGISTRATION (Admin only)
app.post("/make-server-86ad68cb/approve-user", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { email, role } = body;
    const adminUser = c.get('user');

    if (!email || !role) {
      return c.json({ error: 'Email and role are required' }, 400);
    }

    // Normalize email (IMPORTANT: must match registration normalization)
    const normalizedEmail = email.toLowerCase().trim();
    console.log('Approving user with email:', email, '-> normalized:', normalizedEmail);

    // Validate role
    const validRoles = ['farmer', 'driver', 'technician', 'admin', 'warehouse_manager', 'warehouse', 'processing_unit'];
    if (!validRoles.includes(role)) {
      return c.json({ error: 'Invalid role' }, 400);
    }

    // Get pending registration (using normalized email)
    const pendingReg = await kv.get(`pending_reg:${normalizedEmail}`);
    if (!pendingReg) {
      return c.json({ error: 'Pending registration not found' }, 404);
    }

    console.log('Approving user - Pending reg found for:', normalizedEmail);
    console.log('Pending reg has passwordHash:', !!pendingReg.passwordHash);
    console.log('PasswordHash length:', pendingReg.passwordHash?.length);

    // Create user
    const userId = generateId();
    let warehouseId = null;
    
    // If approving as warehouse_manager, create a warehouse
    if (role === 'warehouse_manager') {
      warehouseId = generateId();
    }
    
    const user = {
      id: userId,
      fullName: pendingReg.fullName,
      email: pendingReg.email,  // Use email from pending reg (already normalized)
      phoneNumber: pendingReg.phoneNumber,
      address: pendingReg.address,
      passwordHash: pendingReg.passwordHash,
      role,
      warehouseId: warehouseId,  // Only set for warehouse managers
      status: 'active',
      approvedBy: adminUser.id,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Created user object with passwordHash:', !!user.passwordHash);

    // Save user (using normalized email for lookup key)
    await kv.set(`user:${userId}`, user);
    await kv.set(`user_email:${normalizedEmail}`, userId);

    console.log('User saved to database with ID:', userId);
    console.log('Email lookup created for:', normalizedEmail);

    // If warehouse_manager, create the warehouse entity
    if (role === 'warehouse_manager' && warehouseId) {
      // Extract location from address (basic parsing)
      const addressParts = pendingReg.address.split(',').map((s: string) => s.trim());
      const city = addressParts.length > 1 ? addressParts[addressParts.length - 2] : 'Not Specified';
      const state = addressParts.length > 0 ? addressParts[addressParts.length - 1] : 'Not Specified';
      
      const warehouse = {
        id: warehouseId,
        name: `${pendingReg.fullName}'s Warehouse`,
        warehouseName: `${pendingReg.fullName}'s Warehouse`,
        managerId: userId,
        managerName: pendingReg.fullName,
        email: pendingReg.email,
        phoneNumber: pendingReg.phoneNumber,
        address: pendingReg.address,
        city: city,
        state: state,
        zipCode: 'Not Specified',
        fullAddress: pendingReg.address,
        maxCapacityKg: 50000,  // Default capacity in kg
        currentStockKg: 0,
        gradeAStockKg: 0,
        gradeBStockKg: 0,
        gradeCStockKg: 0,
        // Legacy fields for backward compatibility
        capacity: 50000,
        currentStock: 0,
        warehouseType: 'storage',  // Default type
        facilities: 'Basic storage facilities',
        certifications: 'Pending certification',
        status: 'active',
        approvedBy: adminUser.id,
        approvedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await kv.set(`warehouse:${warehouseId}`, warehouse);
      console.log(`Warehouse created with ID: ${warehouseId} for manager: ${pendingReg.fullName}`);
      
      // Create warehouse activity
      await createActivity(
        'warehouse_registered',
        userId,
        warehouse.name,
        'warehouse_manager',
        `${warehouse.name} was automatically created and assigned to ${pendingReg.fullName}`,
        {
          warehouseId,
          managerName: user.fullName,
          capacity: warehouse.capacity,
          approvedBy: adminUser.fullName
        }
      );
    }

    // Delete pending registration (using normalized email)
    await kv.del(`pending_reg:${normalizedEmail}`);

    console.log(`User ${email} approved as ${role} by admin ${adminUser.email}`);

    // Create user activity feed entry
    await createActivity(
      'user_registered',
      userId,
      user.fullName,
      role,
      `${user.fullName} was approved and registered as ${role}`,
      {
        email: user.email,
        approvedBy: adminUser.fullName,
        role,
        warehouseId: warehouseId
      }
    );

    return c.json({ 
      success: true, 
      message: `User approved successfully as ${role}${warehouseId ? ' with warehouse created' : ''}`,
      userId,
      warehouseId
    });
  } catch (error) {
    console.error('Error approving user:', error);
    return c.json({ error: 'Internal server error approving user' }, 500);
  }
});

// REJECT USER REGISTRATION (Admin only)
app.post("/make-server-86ad68cb/reject-user", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    // Normalize email (must match registration normalization)
    const normalizedEmail = email.toLowerCase().trim();

    // Get pending registration
    const pendingReg = await kv.get(`pending_reg:${normalizedEmail}`);
    if (!pendingReg) {
      return c.json({ error: 'Pending registration not found' }, 404);
    }

    // Delete pending registration
    await kv.del(`pending_reg:${normalizedEmail}`);

    console.log(`Registration for ${normalizedEmail} rejected`);

    return c.json({ 
      success: true, 
      message: 'Registration rejected successfully' 
    });
  } catch (error) {
    console.error('Error rejecting user:', error);
    return c.json({ error: 'Internal server error rejecting user' }, 500);
  }
});

// APPROVE WAREHOUSE REGISTRATION (Admin only)
app.post("/make-server-86ad68cb/approve-warehouse", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;
    const adminUser = c.get('user');

    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    // Normalize email (IMPORTANT: must match registration normalization)
    const normalizedEmail = email.toLowerCase().trim();
    console.log('Approving warehouse with email:', email, '-> normalized:', normalizedEmail);

    // Get pending warehouse registration (using normalized email)
    const pendingWarehouse = await kv.get(`pending_warehouse:${normalizedEmail}`);
    if (!pendingWarehouse) {
      return c.json({ error: 'Pending warehouse registration not found' }, 404);
    }

    console.log('Approving warehouse - Pending registration found for:', normalizedEmail);
    console.log('Pending warehouse has passwordHash:', !!pendingWarehouse.passwordHash);

    // Create warehouse manager user
    const userId = generateId();
    const warehouseId = pendingWarehouse.id;
    
    const user = {
      id: userId,
      fullName: pendingWarehouse.managerName,
      email: pendingWarehouse.email,  // Use email from pending reg (already normalized)
      phoneNumber: pendingWarehouse.phoneNumber,
      address: `${pendingWarehouse.address}, ${pendingWarehouse.city}, ${pendingWarehouse.state} ${pendingWarehouse.zipCode}`,
      passwordHash: pendingWarehouse.passwordHash,
      role: 'warehouse_manager',
      warehouseId: warehouseId,
      status: 'active',
      approvedBy: adminUser.id,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Create warehouse record
    const warehouse = {
      id: warehouseId,
      name: pendingWarehouse.warehouseName,
      warehouseName: pendingWarehouse.warehouseName, // Add this for consistency
      managerId: userId,
      managerName: pendingWarehouse.managerName,
      email: pendingWarehouse.email,
      phoneNumber: pendingWarehouse.phoneNumber,
      address: pendingWarehouse.address,
      city: pendingWarehouse.city,
      state: pendingWarehouse.state,
      zipCode: pendingWarehouse.zipCode,
      fullAddress: `${pendingWarehouse.address}, ${pendingWarehouse.city}, ${pendingWarehouse.state} ${pendingWarehouse.zipCode}`,
      maxCapacityKg: pendingWarehouse.capacity,
      currentStockKg: 0,
      gradeAStockKg: 0,
      gradeBStockKg: 0,
      gradeCStockKg: 0,
      // Legacy fields for backward compatibility
      capacity: pendingWarehouse.capacity,
      currentStock: 0,
      warehouseType: pendingWarehouse.warehouseType,
      facilities: pendingWarehouse.facilities,
      certifications: pendingWarehouse.certifications,
      status: 'active',
      approvedBy: adminUser.id,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Created warehouse manager user and warehouse objects');

    // Save user and warehouse (using normalized email for lookup key)
    await kv.set(`user:${userId}`, user);
    await kv.set(`user_email:${normalizedEmail}`, userId);
    await kv.set(`warehouse:${warehouseId}`, warehouse);

    console.log('Warehouse and user saved to database');
    console.log('Warehouse ID:', warehouseId);
    console.log('Manager ID:', userId);

    // Delete pending warehouse registration (using normalized email)
    await kv.del(`pending_warehouse:${normalizedEmail}`);

    console.log(`Warehouse ${pendingWarehouse.warehouseName} approved by admin ${adminUser.email}`);

    // Create activity feed entry
    await createActivity(
      'warehouse_registered',
      userId,
      warehouse.name,
      'warehouse_manager',
      `${warehouse.name} warehouse was approved and registered`,
      {
        warehouseId,
        managerName: user.fullName,
        capacity: warehouse.capacity,
        approvedBy: adminUser.fullName
      }
    );

    return c.json({ 
      success: true, 
      message: `Warehouse approved successfully`,
      userId,
      warehouseId
    });
  } catch (error) {
    console.error('Error approving warehouse:', error);
    return c.json({ error: 'Internal server error approving warehouse' }, 500);
  }
});

// REJECT WAREHOUSE REGISTRATION (Admin only)
app.post("/make-server-86ad68cb/reject-warehouse", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;

    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    // Normalize email (must match registration normalization)
    const normalizedEmail = email.toLowerCase().trim();

    // Get pending warehouse registration
    const pendingWarehouse = await kv.get(`pending_warehouse:${normalizedEmail}`);
    if (!pendingWarehouse) {
      return c.json({ error: 'Pending warehouse registration not found' }, 404);
    }

    // Delete pending warehouse registration
    await kv.del(`pending_warehouse:${normalizedEmail}`);

    console.log(`Warehouse registration for ${normalizedEmail} rejected`);

    return c.json({ 
      success: true, 
      message: 'Warehouse registration rejected successfully' 
    });
  } catch (error) {
    console.error('Error rejecting warehouse:', error);
    return c.json({ error: 'Internal server error rejecting warehouse' }, 500);
  }
});

// GET ALL USERS (Admin only)
app.get("/make-server-86ad68cb/users", authMiddleware, adminMiddleware, async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    
    // Filter out email lookup keys and sort
    const actualUsers = users
      .filter(user => user.id && user.email)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Remove password hashes
    const sanitized = actualUsers.map(({ passwordHash, ...rest }) => rest);
    
    return c.json({ users: sanitized });
  } catch (error) {
    console.error('Error fetching users:', error);
    return c.json({ error: 'Internal server error fetching users' }, 500);
  }
});

// UPDATE USER (Admin only)
app.patch("/make-server-86ad68cb/users/:id", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');
    const body = await c.req.json();
    const { role, status } = body;

    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Update fields
    if (role) {
      const validRoles = ['farmer', 'driver', 'technician', 'admin', 'warehouse_manager', 'warehouse'];
      if (!validRoles.includes(role)) {
        return c.json({ error: 'Invalid role' }, 400);
      }
      user.role = role;
    }

    if (status) {
      const validStatuses = ['active', 'inactive', 'suspended'];
      if (!validStatuses.includes(status)) {
        return c.json({ error: 'Invalid status' }, 400);
      }
      user.status = status;
    }

    user.updatedAt = new Date().toISOString();

    await kv.set(`user:${userId}`, user);

    console.log(`User ${user.email} updated by admin`);

    const { passwordHash, ...userWithoutPassword } = user;
    return c.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Error updating user:', error);
    return c.json({ error: 'Internal server error updating user' }, 500);
  }
});

// DELETE USER (Admin only)
app.delete("/make-server-86ad68cb/users/:id", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');
    const currentAdmin = c.get('user');

    console.log(`[DELETE USER] Admin ${currentAdmin.email} attempting to delete user ${userId}`);

    // Prevent deleting yourself
    if (userId === currentAdmin.id) {
      return c.json({ error: 'Cannot delete your own account' }, 400);
    }

    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    console.log(`[DELETE USER] Found user: ${user.email} (${user.role})`);

    // Prevent deleting the last admin
    if (user.role === 'admin') {
      const allUsers = await kv.getByPrefix('user:');
      const actualUsers = allUsers.filter(u => u.id && u.email);
      const adminCount = actualUsers.filter(u => u.role === 'admin').length;
      
      if (adminCount <= 1) {
        return c.json({ error: 'Cannot delete the last admin account' }, 400);
      }
    }

    let deletedWarehouses = 0;
    let deletedWarehouseUsers = 0;

    // If deleting a warehouse manager, cascade delete all child warehouses
    if (user.role === 'warehouse_manager') {
      console.log(`[DELETE USER] Warehouse manager detected - checking for child warehouses`);
      
      // Find all warehouse users created by this manager
      const allUsers = await kv.getByPrefix('user:');
      const childWarehouseUsers = allUsers.filter(u => 
        u.role === 'warehouse' && u.parentManagerId === userId
      );
      
      console.log(`[DELETE USER] Found ${childWarehouseUsers.length} child warehouse users`);
      
      // Delete each child warehouse user and their associated warehouse record
      for (const warehouseUser of childWarehouseUsers) {
        console.log(`[DELETE USER] Deleting child warehouse user: ${warehouseUser.email}`);
        
        // Delete warehouse user sessions
        const allSessions = await kv.getByPrefix('session:');
        const warehouseSessions = allSessions.filter(s => s.userId === warehouseUser.id);
        for (const session of warehouseSessions) {
          await kv.del(`session:${session.token}`);
        }
        
        // Delete warehouse user
        await kv.del(`user:${warehouseUser.id}`);
        await kv.del(`user_email:${warehouseUser.email}`);
        deletedWarehouseUsers++;
        
        // Delete associated warehouse record
        if (warehouseUser.warehouseId) {
          await kv.del(`warehouse:${warehouseUser.warehouseId}`);
          deletedWarehouses++;
          console.log(`[DELETE USER] Deleted warehouse record: ${warehouseUser.warehouseId}`);
        }
      }
      
      // Also find and delete warehouse records created by this manager
      const allWarehouses = await kv.getByPrefix('warehouse:');
      const childWarehouses = allWarehouses.filter(wh => 
        wh.parentManagerId === userId
      );
      
      for (const warehouse of childWarehouses) {
        if (!childWarehouseUsers.find(wu => wu.warehouseId === warehouse.id)) {
          // Delete warehouse record if not already deleted
          await kv.del(`warehouse:${warehouse.id}`);
          deletedWarehouses++;
          console.log(`[DELETE USER] Deleted orphaned warehouse record: ${warehouse.id}`);
        }
      }
      
      // Delete the warehouse manager's own warehouse if exists
      if (user.warehouseId) {
        await kv.del(`warehouse:${user.warehouseId}`);
        console.log(`[DELETE USER] Deleted warehouse manager's own warehouse: ${user.warehouseId}`);
      }
    }

    // If deleting a warehouse user, delete the associated warehouse record
    if (user.role === 'warehouse' && user.warehouseId) {
      console.log(`[DELETE USER] Deleting warehouse record: ${user.warehouseId}`);
      await kv.del(`warehouse:${user.warehouseId}`);
      deletedWarehouses++;
    }

    // Delete all user sessions
    const allSessions = await kv.getByPrefix('session:');
    const userSessions = allSessions.filter(s => s.userId === userId);
    for (const session of userSessions) {
      await kv.del(`session:${session.token}`);
    }

    // Delete user data
    await kv.del(`user:${userId}`);
    await kv.del(`user_email:${user.email}`);

    const deletionSummary = user.role === 'warehouse_manager' 
      ? `User ${user.email} and ${deletedWarehouseUsers} child warehouse users (${deletedWarehouses} warehouse records) deleted by admin ${currentAdmin.email}`
      : user.role === 'warehouse'
      ? `Warehouse user ${user.email} and associated warehouse record deleted by admin ${currentAdmin.email}`
      : `User ${user.email} deleted by admin ${currentAdmin.email}`;
    
    console.log(`[DELETE USER] ${deletionSummary}`);

    return c.json({ 
      success: true, 
      message: 'User deleted successfully',
      deletedWarehouses,
      deletedWarehouseUsers
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ error: 'Internal server error deleting user' }, 500);
  }
});

// RESET USER PASSWORD (Admin only)
app.post("/make-server-86ad68cb/users/:id/reset-password", authMiddleware, adminMiddleware, async (c) => {
  console.log('=== PASSWORD RESET REQUEST STARTED ===');
  
  try {
    const userId = c.req.param('id');
    const body = await c.req.json();
    const { newPassword } = body;
    const adminUser = c.get('user');

    // Validate new password
    if (!newPassword) {
      return c.json({ 
        error: 'New password is required',
        message: 'Please provide a new password'
      }, 400);
    }

    if (newPassword.length < 8) {
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    // Get user
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    console.log('Resetting password for user:', user.email);

    // Hash new password
    console.log('Hashing new password...');
    let passwordHash;
    try {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(newPassword, salt);
      console.log('New password hashed successfully');
      console.log('Hash length:', passwordHash.length);
      console.log('Hash starts with $2:', passwordHash.startsWith('$2'));
    } catch (hashError) {
      console.error('Password hashing failed:', hashError);
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Unable to securely encrypt password. Please try again.',
        details: String(hashError)
      }, 500);
    }

    // Update user's password
    user.passwordHash = passwordHash;
    user.updatedAt = new Date().toISOString();

    await kv.set(`user:${userId}`, user);

    console.log(`Password reset for ${user.email} by admin ${adminUser.email}`);
    console.log('=== PASSWORD RESET COMPLETED SUCCESSFULLY ===');

    // Invalidate all existing sessions for this user
    const allSessions = await kv.getByPrefix('session:');
    const userSessions = allSessions.filter(s => s.userId === userId);
    for (const session of userSessions) {
      await kv.del(`session:${session.token}`);
    }
    console.log(`Invalidated ${userSessions.length} existing sessions`);

    return c.json({ 
      success: true, 
      message: `Password reset successfully for ${user.email}. All existing sessions have been invalidated.`
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN PASSWORD RESET ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred during password reset',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// GET ALL SESSIONS (Admin only)
app.get("/make-server-86ad68cb/database/sessions", authMiddleware, adminMiddleware, async (c) => {
  try {
    const sessions = await kv.getByPrefix('session:');
    
    // Enrich with user info
    const enrichedSessions = await Promise.all(
      sessions.map(async (session) => {
        const user = await kv.get(`user:${session.userId}`);
        return {
          ...session,
          userName: user?.fullName || 'Unknown',
          userEmail: user?.email || 'Unknown',
          userRole: user?.role || 'Unknown'
        };
      })
    );

    // Sort by creation date (newest first)
    enrichedSessions.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ sessions: enrichedSessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return c.json({ error: 'Internal server error fetching sessions' }, 500);
  }
});

// DELETE SESSION (Admin only)
app.delete("/make-server-86ad68cb/database/sessions/:token", authMiddleware, adminMiddleware, async (c) => {
  try {
    const token = c.req.param('token');
    
    const session = await kv.get(`session:${token}`);
    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    await kv.del(`session:${token}`);

    console.log(`Session ${token} deleted by admin`);

    return c.json({ 
      success: true, 
      message: 'Session deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting session:', error);
    return c.json({ error: 'Internal server error deleting session' }, 500);
  }
});

// UPDATE USER DETAILS (Admin only) - Extended version
app.put("/make-server-86ad68cb/database/users/:id", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');
    const body = await c.req.json();
    const { fullName, email, phoneNumber, address, role, status } = body;

    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    const oldEmail = user.email;

    // Update fields
    if (fullName) user.fullName = fullName.trim();
    if (phoneNumber) user.phoneNumber = phoneNumber.trim();
    if (address) user.address = address.trim();

    if (email && email !== oldEmail) {
      // Check if new email already exists
      const existingUser = await kv.get(`user_email:${email}`);
      if (existingUser && existingUser !== userId) {
        return c.json({ error: 'Email already in use' }, 400);
      }
      user.email = email.toLowerCase().trim();
    }

    if (role) {
      const validRoles = ['farmer', 'driver', 'technician', 'admin', 'warehouse_manager', 'warehouse'];
      if (!validRoles.includes(role)) {
        return c.json({ error: 'Invalid role' }, 400);
      }
      user.role = role;
    }

    if (status) {
      const validStatuses = ['active', 'inactive', 'suspended'];
      if (!validStatuses.includes(status)) {
        return c.json({ error: 'Invalid status' }, 400);
      }
      user.status = status;
    }

    user.updatedAt = new Date().toISOString();

    // Save updated user
    await kv.set(`user:${userId}`, user);

    // Update email lookup if email changed
    if (email && email !== oldEmail) {
      await kv.del(`user_email:${oldEmail}`);
      await kv.set(`user_email:${user.email}`, userId);
    }

    console.log(`User ${user.email} updated by admin`);

    const { passwordHash, ...userWithoutPassword } = user;
    return c.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Error updating user:', error);
    return c.json({ error: 'Internal server error updating user' }, 500);
  }
});

// DELETE PENDING REGISTRATION (Admin only)
app.delete("/make-server-86ad68cb/database/registrations/:email", authMiddleware, adminMiddleware, async (c) => {
  try {
    const email = c.req.param('email');
    
    const pendingReg = await kv.get(`pending_reg:${email}`);
    if (!pendingReg) {
      return c.json({ error: 'Pending registration not found' }, 404);
    }

    await kv.del(`pending_reg:${email}`);

    console.log(`Pending registration for ${email} deleted by admin`);

    return c.json({ 
      success: true, 
      message: 'Pending registration deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting pending registration:', error);
    return c.json({ error: 'Internal server error deleting registration' }, 500);
  }
});

// GET ALL DATABASE DATA (Admin only) - For advanced debugging
app.get("/make-server-86ad68cb/database/all", authMiddleware, adminMiddleware, async (c) => {
  try {
    // Get all data from different prefixes
    const users = await kv.getByPrefix('user:');
    const sessions = await kv.getByPrefix('session:');
    const pendingRegs = await kv.getByPrefix('pending_reg:');
    const emailLookups = await kv.getByPrefix('user_email:');

    return c.json({
      summary: {
        users: users.filter(u => u.id && u.email).length,
        sessions: sessions.length,
        pendingRegistrations: pendingRegs.length,
        emailLookups: emailLookups.length
      },
      data: {
        users: users.filter(u => u.id && u.email).map(({ passwordHash, ...rest }) => rest),
        sessions,
        pendingRegistrations: pendingRegs.map(({ passwordHash, ...rest }) => rest),
        emailLookups
      }
    });
  } catch (error) {
    console.error('Error fetching all database data:', error);
    return c.json({ error: 'Internal server error fetching database data' }, 500);
  }
});

// GET USER DETAILS (Admin only) - Complete user information
app.get("/make-server-86ad68cb/users/:id/details", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');

    // Get user data
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Get login history
    let loginHistory = await kv.get(`login_history:${userId}`);
    if (!loginHistory) {
      loginHistory = [];
    }

    // Get user's active sessions
    const allSessions = await kv.getByPrefix('session:');
    const userSessions = allSessions.filter(s => s.userId === userId);

    // Get pending registration if it was saved
    let registrationData = null;
    try {
      const pendingReg = await kv.get(`pending_reg:${user.email}`);
      if (pendingReg) {
        const { passwordHash, ...regWithoutPassword } = pendingReg;
        registrationData = regWithoutPassword;
      }
    } catch (e) {
      // Pending registration might not exist
    }

    // Get approver info if exists
    let approverInfo = null;
    if (user.approvedBy) {
      const approver = await kv.get(`user:${user.approvedBy}`);
      if (approver) {
        approverInfo = {
          id: approver.id,
          fullName: approver.fullName,
          email: approver.email
        };
      }
    }

    // Remove password hash from user data
    const { passwordHash, ...userWithoutPassword } = user;

    // Calculate statistics
    const totalLogins = loginHistory.length;
    const successfulLogins = loginHistory.filter((l: any) => l.success).length;
    const failedLogins = loginHistory.filter((l: any) => !l.success).length;
    const lastLogin = loginHistory.length > 0 ? loginHistory[0].timestamp : null;
    const activeSessions = userSessions.length;

    return c.json({
      user: userWithoutPassword,
      loginHistory: loginHistory.slice(0, 20), // Return last 20 logins
      statistics: {
        totalLogins,
        successfulLogins,
        failedLogins,
        lastLogin,
        activeSessions
      },
      sessions: userSessions,
      registrationData,
      approverInfo
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    return c.json({ error: 'Internal server error fetching user details' }, 500);
  }
});

// CREATE INITIAL ADMIN (First-time setup only - should be protected in production)
app.post("/make-server-86ad68cb/setup-admin", async (c) => {
  console.log('=== ADMIN SETUP REQUEST STARTED ===');
  
  try {
    // Step 1: Parse and validate request body
    console.log('Step 1: Parsing request body...');
    let body;
    try {
      body = await c.req.json();
      console.log('Request body parsed successfully');
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return c.json({ 
        error: 'Invalid request format. Expected JSON body.',
        details: String(parseError)
      }, 400);
    }

    const { email, password, fullName, phoneNumber, address } = body;
    console.log('Extracted fields:', { email, fullName, phoneNumber, address: address ? 'provided' : 'missing' });

    // Step 2: Validate all required fields
    console.log('Step 2: Validating required fields...');
    const missingFields = [];
    if (!email) missingFields.push('email');
    if (!password) missingFields.push('password');
    if (!fullName) missingFields.push('fullName');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!address) missingFields.push('address');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    // Step 3: Validate field formats
    console.log('Step 3: Validating field formats...');
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('Invalid email format:', email);
      return c.json({ 
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      }, 400);
    }

    // Validate password length
    if (password.length < 8) {
      console.error('Password too short');
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    // Validate name length
    if (fullName.trim().length < 2) {
      console.error('Full name too short');
      return c.json({ 
        error: 'Invalid name',
        message: 'Full name must be at least 2 characters long'
      }, 400);
    }

    // Step 4: Check if admin already exists
    console.log('Step 4: Checking for existing admin...');
    let allUsers;
    try {
      allUsers = await kv.getByPrefix('user:');
      console.log(`Found ${allUsers.length} total entries with 'user:' prefix`);
    } catch (dbError) {
      console.error('Database error while fetching users:', dbError);
      return c.json({ 
        error: 'Database connection error',
        message: 'Unable to verify existing users. Please try again.',
        details: String(dbError)
      }, 500);
    }
    
    // Filter to actual user objects (not email lookup keys)
    const actualUsers = allUsers.filter(user => user && user.id && user.email);
    console.log(`Found ${actualUsers.length} actual user objects`);
    
    const adminExists = actualUsers.some(user => user.role === 'admin');
    
    if (adminExists) {
      console.warn('Admin setup attempted but admin already exists');
      return c.json({ 
        error: 'Admin already exists',
        message: 'An administrator account has already been created. Please use the login page.'
      }, 400);
    }
    
    console.log('No admin exists, proceeding with creation...');

    // Step 5: Check if email already in use
    console.log('Step 5: Checking if email already registered...');
    let existingEmailUser;
    try {
      existingEmailUser = await kv.get(`user_email:${email}`);
    } catch (dbError) {
      console.error('Database error while checking email:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Unable to verify email availability',
        details: String(dbError)
      }, 500);
    }
    
    if (existingEmailUser) {
      console.warn('Email already registered:', email);
      return c.json({ 
        error: 'Email already registered',
        message: 'This email address is already registered in the system'
      }, 400);
    }

    // Step 6: Hash password
    console.log('Step 6: Hashing password...');
    let passwordHash;
    try {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(password, salt);
      console.log('Password hashed successfully');
    } catch (hashError) {
      console.error('Password hashing failed:', hashError);
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Unable to securely encrypt password. Please try again.',
        details: String(hashError)
      }, 500);
    }

    if (!passwordHash) {
      console.error('Password hash is empty');
      return c.json({ 
        error: 'Password encryption failed',
        message: 'Password encryption produced invalid result'
      }, 500);
    }

    // Step 7: Create admin user object
    console.log('Step 7: Creating admin user object...');
    const userId = generateId();
    console.log('Generated user ID:', userId);

    const user = {
      id: userId,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      passwordHash,
      role: 'admin',
      status: 'active',
      approvedBy: null,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Admin user object created:', { 
      id: user.id, 
      email: user.email, 
      role: user.role, 
      status: user.status 
    });

    // Step 8: Save user to database
    console.log('Step 8: Saving user to database...');
    try {
      await kv.set(`user:${userId}`, user);
      console.log('User saved successfully with key:', `user:${userId}`);
    } catch (dbError) {
      console.error('Failed to save user:', dbError);
      return c.json({ 
        error: 'Database error',
        message: 'Failed to save admin account to database',
        details: String(dbError)
      }, 500);
    }

    // Step 9: Create email lookup
    console.log('Step 9: Creating email lookup...');
    try {
      await kv.set(`user_email:${user.email}`, userId);
      console.log('Email lookup created:', `user_email:${user.email}`);
    } catch (dbError) {
      console.error('Failed to create email lookup:', dbError);
      // Try to rollback user creation
      try {
        await kv.del(`user:${userId}`);
        console.log('Rolled back user creation due to email lookup failure');
      } catch (rollbackError) {
        console.error('Rollback failed:', rollbackError);
      }
      return c.json({ 
        error: 'Database error',
        message: 'Failed to create email index. Account creation rolled back.',
        details: String(dbError)
      }, 500);
    }

    // Step 10: Verify creation
    console.log('Step 10: Verifying admin creation...');
    let verifyUser;
    try {
      verifyUser = await kv.get(`user:${userId}`);
    } catch (verifyError) {
      console.error('Failed to verify user creation:', verifyError);
    }

    if (!verifyUser) {
      console.error('User verification failed - user not found after creation');
      return c.json({ 
        error: 'Creation verification failed',
        message: 'Admin account may not have been saved correctly. Please try again.'
      }, 500);
    }

    console.log('Admin created and verified successfully:', user.email);
    console.log('=== ADMIN SETUP REQUEST COMPLETED SUCCESSFULLY ===');

    return c.json({ 
      success: true, 
      message: 'Admin account created successfully. You can now log in.',
      adminEmail: user.email
    });
  } catch (error) {
    console.error('=== UNEXPECTED ERROR IN ADMIN SETUP ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    console.error('Full error object:', error);
    
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred while creating the admin account. Please check the server logs.',
      errorType: error?.constructor?.name || 'Unknown',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// ==================== FARMER DATA ENDPOINTS ====================

// Get farmer's crop batches
app.get("/make-server-86ad68cb/farmer/batches", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const batches = await kv.getByPrefix(`farmer_batch:${userId}:`);
    
    // Sort by creation date (newest first)
    batches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ batches });
  } catch (error) {
    console.error('Error fetching farmer batches:', error);
    return c.json({ error: 'Internal server error fetching batches' }, 500);
  }
});

// Create new crop batch
app.post("/make-server-86ad68cb/farmer/batches", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { cropType, variety, plantingDate, expectedHarvestDate, fieldLocation, areaSize, notes } = body;

    if (!cropType || !plantingDate || !fieldLocation || !areaSize) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const batchId = generateId();
    const batch = {
      id: batchId,
      userId,
      cropType,
      variety: variety || '',
      plantingDate,
      expectedHarvestDate: expectedHarvestDate || '',
      actualHarvestDate: null,
      fieldLocation,
      areaSize,
      notes: notes || '',
      status: 'planted', // planted, growing, ready, harvested, delivered
      quality: null,
      quantity: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`farmer_batch:${userId}:${batchId}`, batch);
    
    // Log activity for new batch creation
    await createActivity(
      'batch_created',
      userId,
      user.fullName,
      user.role,
      `Created new ${cropType} batch at ${fieldLocation} (${areaSize} hectares)`,
      {
        batchId: batch.id,
        cropType: batch.cropType,
        variety: batch.variety,
        fieldLocation: batch.fieldLocation,
        areaSize: batch.areaSize,
        plantingDate: batch.plantingDate
      }
    );
    
    return c.json({ success: true, batch });
  } catch (error) {
    console.error('Error creating batch:', error);
    return c.json({ error: 'Internal server error creating batch' }, 500);
  }
});

// Update crop batch
app.put("/make-server-86ad68cb/farmer/batches/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const batchId = c.req.param('id');
    const body = await c.req.json();

    const batch = await kv.get(`farmer_batch:${userId}:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    const oldStatus = batch.status;

    // Update allowed fields
    const updatableFields = ['cropType', 'variety', 'plantingDate', 'expectedHarvestDate', 
                             'actualHarvestDate', 'fieldLocation', 'areaSize', 'notes', 
                             'status', 'quality', 'quantity'];
    
    updatableFields.forEach(field => {
      if (body[field] !== undefined) {
        batch[field] = body[field];
      }
    });

    batch.updatedAt = new Date().toISOString();
    await kv.set(`farmer_batch:${userId}:${batchId}`, batch);

    // Log activity for significant status changes
    if (body.status && body.status !== oldStatus) {
      let activityDescription = '';
      let activityType = 'batch_updated';
      const metadata: any = {
        batchId: batch.id,
        cropType: batch.cropType,
        fieldLocation: batch.fieldLocation,
        oldStatus,
        newStatus: body.status
      };

      switch (body.status) {
        case 'growing':
          activityType = 'batch_growing';
          activityDescription = `${batch.cropType} crop at ${batch.fieldLocation} is now growing`;
          break;
        case 'ready':
          activityType = 'batch_ready';
          activityDescription = `${batch.cropType} crop at ${batch.fieldLocation} is ready for harvest`;
          break;
        case 'harvested':
          activityType = 'batch_harvested';
          activityDescription = `Harvested ${batch.cropType} crop from ${batch.fieldLocation}`;
          if (batch.quantity) {
            activityDescription += ` (${batch.quantity} kg)`;
            metadata.quantity = batch.quantity;
          }
          if (batch.actualHarvestDate) {
            metadata.harvestDate = batch.actualHarvestDate;
          }
          break;
        case 'delivered':
          activityType = 'batch_delivered';
          activityDescription = `Delivered ${batch.cropType} crop from ${batch.fieldLocation}`;
          if (batch.quantity) {
            activityDescription += ` (${batch.quantity} kg)`;
            metadata.quantity = batch.quantity;
          }
          break;
        default:
          activityDescription = `Updated ${batch.cropType} batch at ${batch.fieldLocation}`;
      }

      await createActivity(
        activityType,
        userId,
        user.fullName,
        user.role,
        activityDescription,
        metadata
      );
    }

    return c.json({ success: true, batch });
  } catch (error) {
    console.error('Error updating batch:', error);
    return c.json({ error: 'Internal server error updating batch' }, 500);
  }
});

// Delete crop batch
app.delete("/make-server-86ad68cb/farmer/batches/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const batchId = c.req.param('id');

    const batch = await kv.get(`farmer_batch:${userId}:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    await kv.del(`farmer_batch:${userId}:${batchId}`);
    
    return c.json({ success: true, message: 'Batch deleted successfully' });
  } catch (error) {
    console.error('Error deleting batch:', error);
    return c.json({ error: 'Internal server error deleting batch' }, 500);
  }
});

// ==================== DRIVER DATA ENDPOINTS ====================

// Get driver's deliveries
app.get("/make-server-86ad68cb/driver/deliveries", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    console.log(`[GET DELIVERIES] Fetching deliveries for user ${userId}`);
    
    const deliveries = await kv.getByPrefix(`driver_delivery:${userId}:`);
    console.log(`[GET DELIVERIES] Found ${deliveries.length} deliveries`);
    
    // Sort by creation date (newest first)
    deliveries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ deliveries });
  } catch (error) {
    console.error('[GET DELIVERIES] Error:', error);
    return c.json({ error: 'Internal server error fetching deliveries' }, 500);
  }
});

// Create new delivery
app.post("/make-server-86ad68cb/driver/deliveries", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { batchId, pickupLocation, deliveryLocation, scheduledDate, vehicleNumber, notes } = body;

    if (!pickupLocation || !deliveryLocation || !scheduledDate) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const deliveryId = generateId();
    const delivery = {
      id: deliveryId,
      userId,
      batchId: batchId || '',
      pickupLocation,
      deliveryLocation,
      scheduledDate,
      actualPickupDate: null,
      actualDeliveryDate: null,
      vehicleNumber: vehicleNumber || '',
      distance: null,
      notes: notes || '',
      status: 'pending', // pending, picked_up, in_transit, delivered, cancelled
      currentLocation: null,
      proofOfDelivery: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`driver_delivery:${userId}:${deliveryId}`, delivery);
    
    // Log activity for new delivery creation
    await createActivity(
      'delivery_scheduled',
      userId,
      user.fullName,
      user.role,
      `Scheduled delivery from ${pickupLocation} to ${deliveryLocation}`,
      {
        deliveryId: delivery.id,
        batchId: delivery.batchId,
        pickupLocation: delivery.pickupLocation,
        deliveryLocation: delivery.deliveryLocation,
        scheduledDate: delivery.scheduledDate,
        vehicleNumber: delivery.vehicleNumber
      }
    );
    
    return c.json({ success: true, delivery });
  } catch (error) {
    console.error('Error creating delivery:', error);
    return c.json({ error: 'Internal server error creating delivery' }, 500);
  }
});

// Update delivery
app.put("/make-server-86ad68cb/driver/deliveries/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const deliveryId = c.req.param('id');
    const body = await c.req.json();

    const delivery = await kv.get(`driver_delivery:${userId}:${deliveryId}`);
    if (!delivery) {
      return c.json({ error: 'Delivery not found' }, 404);
    }

    const oldStatus = delivery.status;

    // Update allowed fields
    const updatableFields = ['batchId', 'pickupLocation', 'deliveryLocation', 'scheduledDate',
                             'actualPickupDate', 'actualDeliveryDate', 'vehicleNumber', 'distance',
                             'notes', 'status', 'currentLocation', 'proofOfDelivery'];
    
    updatableFields.forEach(field => {
      if (body[field] !== undefined) {
        delivery[field] = body[field];
      }
    });

    delivery.updatedAt = new Date().toISOString();
    await kv.set(`driver_delivery:${userId}:${deliveryId}`, delivery);

    // Log activity based on status changes
    if (body.status && body.status !== oldStatus) {
      let activityDescription = '';
      let activityType = 'delivery_updated';
      const metadata: any = {
        deliveryId: delivery.id,
        batchId: delivery.batchId,
        pickupLocation: delivery.pickupLocation,
        deliveryLocation: delivery.deliveryLocation,
        vehicleNumber: delivery.vehicleNumber
      };

      switch (body.status) {
        case 'picked_up':
          activityType = 'delivery_picked_up';
          activityDescription = `Picked up batch ${delivery.batchId || 'N/A'} from ${delivery.pickupLocation} for delivery to ${delivery.deliveryLocation}`;
          metadata.pickupTime = delivery.actualPickupDate || new Date().toISOString();
          break;
        case 'in_transit':
          activityType = 'delivery_in_transit';
          activityDescription = `In transit from ${delivery.pickupLocation} to ${delivery.deliveryLocation}`;
          if (delivery.currentLocation) {
            activityDescription += ` - Currently at ${delivery.currentLocation}`;
            metadata.currentLocation = delivery.currentLocation;
          }
          break;
        case 'delivered':
          activityType = 'delivery_completed';
          const deliveryTime = delivery.actualDeliveryDate || new Date().toISOString();
          metadata.deliveryTime = deliveryTime;
          
          // Calculate time taken if we have both pickup and delivery times
          if (delivery.actualPickupDate && delivery.actualDeliveryDate) {
            const pickupDate = new Date(delivery.actualPickupDate);
            const deliveryDate = new Date(delivery.actualDeliveryDate);
            const timeTakenMs = deliveryDate.getTime() - pickupDate.getTime();
            const hours = Math.floor(timeTakenMs / (1000 * 60 * 60));
            const minutes = Math.floor((timeTakenMs % (1000 * 60 * 60)) / (1000 * 60));
            
            metadata.timeTaken = `${hours}h ${minutes}m`;
            metadata.timeTakenMinutes = Math.floor(timeTakenMs / (1000 * 60));
            
            activityDescription = `Delivered batch ${delivery.batchId || 'N/A'} from ${delivery.pickupLocation} to ${delivery.deliveryLocation} in ${hours}h ${minutes}m`;
          } else {
            activityDescription = `Delivered batch ${delivery.batchId || 'N/A'} from ${delivery.pickupLocation} to ${delivery.deliveryLocation}`;
          }
          
          if (delivery.distance) {
            activityDescription += ` (${delivery.distance} km)`;
            metadata.distance = delivery.distance;
          }
          break;
        case 'cancelled':
          activityType = 'delivery_cancelled';
          activityDescription = `Cancelled delivery from ${delivery.pickupLocation} to ${delivery.deliveryLocation}`;
          break;
        default:
          activityDescription = `Updated delivery from ${delivery.pickupLocation} to ${delivery.deliveryLocation}`;
      }

      await createActivity(
        activityType,
        userId,
        user.fullName,
        user.role,
        activityDescription,
        metadata
      );
    }

    return c.json({ success: true, delivery });
  } catch (error) {
    console.error('Error updating delivery:', error);
    return c.json({ error: 'Internal server error updating delivery' }, 500);
  }
});

// Delete delivery
app.delete("/make-server-86ad68cb/driver/deliveries/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const deliveryId = c.req.param('id');

    console.log(`[DELETE DELIVERY] User ${userId} attempting to delete delivery ${deliveryId}`);

    const delivery = await kv.get(`driver_delivery:${userId}:${deliveryId}`);
    if (!delivery) {
      console.log(`[DELETE DELIVERY] Delivery not found: driver_delivery:${userId}:${deliveryId}`);
      return c.json({ error: 'Delivery not found' }, 404);
    }

    console.log(`[DELETE DELIVERY] Found delivery, deleting:`, delivery);
    await kv.del(`driver_delivery:${userId}:${deliveryId}`);
    
    // Log activity
    const user = await kv.get(`user:${userId}`);
    if (user) {
      await createActivity(
        'delivery_deleted',
        userId,
        user.fullName,
        user.role,
        `${user.fullName} deleted delivery from ${delivery.pickupLocation} to ${delivery.deliveryLocation}`,
        {
          deliveryId,
          pickupLocation: delivery.pickupLocation,
          deliveryLocation: delivery.deliveryLocation,
          status: delivery.status
        }
      );
    }
    
    console.log(`[DELETE DELIVERY] Delivery deleted successfully`);
    return c.json({ success: true, message: 'Delivery deleted successfully' });
  } catch (error) {
    console.error('[DELETE DELIVERY] Error:', error);
    return c.json({ error: 'Internal server error deleting delivery' }, 500);
  }
});

// DEBUG ENDPOINT - Check user creation
app.get("/make-server-86ad68cb/debug/user/:email", async (c) => {
  try {
    const email = c.req.param('email');
    const normalizedEmail = email.toLowerCase().trim();
    
    console.log('=== DEBUG USER CHECK ===');
    console.log('Looking up email:', normalizedEmail);
    
    const userId = await kv.get(`user_email:${normalizedEmail}`);
    console.log('Found userId:', userId);
    
    if (!userId) {
      return c.json({ 
        found: false,
        message: 'No user_email lookup found',
        email: normalizedEmail 
      });
    }
    
    const user = await kv.get(`user:${userId}`);
    console.log('Found user:', !!user);
    
    if (!user) {
      return c.json({ 
        found: false,
        userId,
        message: 'userId found but no user object',
        email: normalizedEmail 
      });
    }
    
    return c.json({
      found: true,
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      hasPasswordHash: !!user.passwordHash,
      passwordHashLength: user.passwordHash?.length,
      passwordHashPrefix: user.passwordHash?.substring(0, 10),
      createdAt: user.createdAt,
      approvedAt: user.approvedAt,
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ==================== FARMER DOCUMENT SUBMISSION ENDPOINTS ====================

// Initialize Supabase Storage
let supabase: any = null;
try {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  
  if (supabaseUrl && supabaseServiceKey) {
    supabase = createClient(supabaseUrl, supabaseServiceKey);
    console.log('Supabase client initialized successfully');
  } else {
    console.warn('Supabase credentials not found, storage features will be disabled');
  }
} catch (error) {
  console.error('Error initializing Supabase client:', error);
}

// Initialize storage bucket for farmer documents
async function initializeFarmerDocumentsBucket() {
  if (!supabase) {
    console.log('Skipping bucket initialization - Supabase client not available');
    return;
  }
  
  const bucketName = 'make-86ad68cb-farmer-documents';
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 10485760, // 10MB limit per file
      });
      if (error) {
        // Ignore "already exists" error (409) - bucket was created by another instance
        if (error.statusCode === '409' || error.message?.includes('already exists')) {
          console.log('Farmer documents bucket already exists (concurrent creation)');
        } else {
          console.error('Error creating farmer documents bucket:', error);
        }
      } else {
        console.log('Farmer documents bucket created successfully');
      }
    } else {
      console.log('Farmer documents bucket already exists');
    }
  } catch (error) {
    console.error('Error initializing farmer documents bucket:', error);
  }
}

// Initialize bucket on startup (async but don't block server start)
setTimeout(() => {
  initializeFarmerDocumentsBucket().catch(err => {
    console.error('Failed to initialize farmer documents bucket:', err);
  });
}, 1000);

// Submit farmer verification documents
app.post("/make-server-86ad68cb/farmer/documents/submit", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    
    if (!user || user.role !== 'farmer') {
      return c.json({ error: 'Only farmers can submit documents' }, 403);
    }
    
    if (!supabase) {
      return c.json({ error: 'Storage service not available' }, 503);
    }

    const body = await c.req.json();
    const { farmerName, aadharNumber, farmSizeAcres, biometricData, documents } = body;

    if (!farmerName || !aadharNumber || !farmSizeAcres) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Generate submission ID
    const submissionId = generateId();
    
    // Store uploaded document metadata
    const documentMetadata: any[] = [];
    
    if (documents && Array.isArray(documents)) {
      for (const doc of documents) {
        // Each document should have: fileName, fileData (base64), fileType
        if (doc.fileName && doc.fileData && doc.fileType) {
          try {
            // Decode base64 file data
            const base64Data = doc.fileData.split(',')[1] || doc.fileData;
            const fileBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
            
            // Upload to Supabase Storage
            const filePath = `${userId}/${submissionId}/${doc.fileName}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
              .from('make-86ad68cb-farmer-documents')
              .upload(filePath, fileBuffer, {
                contentType: doc.fileType,
                upsert: false,
              });

            if (uploadError) {
              console.error('Error uploading file:', uploadError);
              continue;
            }

            // Create signed URL valid for 1 year
            const { data: signedUrlData } = await supabase.storage
              .from('make-86ad68cb-farmer-documents')
              .createSignedUrl(filePath, 31536000); // 1 year

            documentMetadata.push({
              fileName: doc.fileName,
              fileType: doc.fileType,
              filePath: filePath,
              fileSize: fileBuffer.length,
              signedUrl: signedUrlData?.signedUrl,
              uploadedAt: new Date().toISOString(),
            });
          } catch (error) {
            console.error('Error processing document:', error);
          }
        }
      }
    }

    // Create farmer verification submission record
    const submission = {
      id: submissionId,
      userId,
      userEmail: user.email,
      userName: user.fullName,
      farmerName,
      aadharNumber,
      farmSizeAcres,
      biometricData: biometricData || null,
      documents: documentMetadata,
      status: 'pending_verification', // pending_verification, verified, not_verified
      submittedAt: new Date().toISOString(),
      verifiedAt: null,
      verifiedBy: null,
      verificationMessage: null,
    };

    // Store submission in KV store
    await kv.set(`farmer_verification:${userId}:${submissionId}`, submission);
    
    // Also create a lookup by userId for easy retrieval
    await kv.set(`farmer_verification_latest:${userId}`, submissionId);

    // Create activity feed entry
    await createActivity(
      'document_submitted',
      userId,
      user.fullName,
      user.role,
      `${user.fullName} submitted verification documents for ${farmerName}`,
      {
        submissionId,
        farmerName,
        aadharNumber,
        farmSizeAcres,
        documentCount: documentMetadata.length
      }
    );

    return c.json({ 
      success: true, 
      submission: {
        ...submission,
        documents: submission.documents.map(d => ({
          fileName: d.fileName,
          fileType: d.fileType,
          fileSize: d.fileSize,
          uploadedAt: d.uploadedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Error submitting farmer documents:', error);
    return c.json({ error: 'Internal server error submitting documents' }, 500);
  }
});

// Get farmer's own verification submissions
app.get("/make-server-86ad68cb/farmer/documents/my-submissions", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const submissions = await kv.getByPrefix(`farmer_verification:${userId}:`);
    
    // Sort by submission date (newest first)
    submissions.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    
    // Remove signed URLs from response (they'll be fetched separately when needed)
    const sanitizedSubmissions = submissions.map(sub => ({
      ...sub,
      documents: sub.documents?.map((d: any) => ({
        fileName: d.fileName,
        fileType: d.fileType,
        fileSize: d.fileSize,
        uploadedAt: d.uploadedAt,
      })) || [],
    }));
    
    return c.json({ submissions: sanitizedSubmissions });
  } catch (error) {
    console.error('Error fetching farmer submissions:', error);
    return c.json({ error: 'Internal server error fetching submissions' }, 500);
  }
});

// Get document signed URL (farmer can view their own documents)
app.get("/make-server-86ad68cb/farmer/documents/view/:submissionId/:fileName", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const submissionId = c.req.param('submissionId');
    const fileName = c.req.param('fileName');

    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    const filePath = `${userId}/${submissionId}/${fileName}`;
    
    // Create a new signed URL valid for 1 hour
    const { data: signedUrlData, error } = await supabase.storage
      .from('make-86ad68cb-farmer-documents')
      .createSignedUrl(filePath, 3600); // 1 hour

    if (error) {
      console.error('Error creating signed URL:', error);
      return c.json({ error: 'Error generating file URL' }, 500);
    }

    return c.json({ signedUrl: signedUrlData.signedUrl });
  } catch (error) {
    console.error('Error fetching document URL:', error);
    return c.json({ error: 'Internal server error fetching document' }, 500);
  }
});

// Delete farmer's own submission
app.delete("/make-server-86ad68cb/farmer/documents/submission/:submissionId", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const submissionId = c.req.param('submissionId');
    
    if (!user || user.role !== 'farmer') {
      return c.json({ error: 'Only farmers can delete submissions' }, 403);
    }

    // Check if submission exists and belongs to the user
    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    // Delete files from Supabase Storage
    if (submission.documents && Array.isArray(submission.documents)) {
      for (const doc of submission.documents) {
        try {
          const filePath = `${userId}/${submissionId}/${doc.fileName}`;
          await supabase.storage
            .from('make-86ad68cb-farmer-documents')
            .remove([filePath]);
        } catch (error) {
          console.error('Error deleting file from storage:', error);
          // Continue even if file deletion fails
        }
      }
    }

    // Delete submission from KV store
    await kv.del(`farmer_verification:${userId}:${submissionId}`);

    return c.json({ 
      success: true, 
      message: 'Submission deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting farmer submission:', error);
    return c.json({ error: 'Internal server error deleting submission' }, 500);
  }
});

// ==================== ADMIN WAREHOUSE MANAGEMENT ENDPOINTS ====================

// GET - List all warehouses with full details (Admin only)
app.get("/make-server-86ad68cb/admin/warehouses/all", authMiddleware, adminMiddleware, async (c) => {
  try {
    const warehouseRecords = await kv.getByPrefix('warehouse:');
    
    const warehouses = warehouseRecords.map(wh => ({
      id: wh.id,
      warehouseName: wh.name || wh.warehouseName || 'Unnamed Warehouse',
      warehouseCode: wh.warehouseCode || wh.code || '',
      address: wh.fullAddress || wh.address || '',
      city: wh.city || '',
      state: wh.state || '',
      maxCapacityKg: wh.capacity || wh.maxCapacityKg || 0,
      currentStockKg: wh.currentStock || wh.currentStockKg || 0,
      managerId: wh.managerId || '',
      managerName: wh.managerName || '',
      managerEmail: wh.managerEmail || '',
      status: wh.status || 'active',
      createdAt: wh.createdAt,
      updatedAt: wh.updatedAt || wh.createdAt,
    }));
    
    // Sort by creation date (newest first)
    warehouses.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    console.log(`[Admin] Found ${warehouses.length} total warehouses in database`);
    return c.json({ warehouses, count: warehouses.length });
  } catch (error) {
    console.error('Error fetching all warehouses:', error);
    return c.json({ error: 'Internal server error fetching warehouses' }, 500);
  }
});

// DELETE - Bulk delete warehouses (Admin only)
app.post("/make-server-86ad68cb/admin/warehouses/bulk-delete", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { warehouseIds } = body;

    if (!warehouseIds || !Array.isArray(warehouseIds) || warehouseIds.length === 0) {
      return c.json({ 
        error: 'Invalid request',
        message: 'warehouseIds must be a non-empty array'
      }, 400);
    }

    console.log(`[Admin] Bulk deleting ${warehouseIds.length} warehouses`);

    const deletedIds = [];
    const errors = [];

    for (const warehouseId of warehouseIds) {
      try {
        const warehouse = await kv.get(`warehouse:${warehouseId}`);
        if (warehouse) {
          await kv.del(`warehouse:${warehouseId}`);
          deletedIds.push(warehouseId);
          console.log(`[Admin] Deleted warehouse: ${warehouseId} (${warehouse.name || warehouse.warehouseName})`);
        } else {
          errors.push({ id: warehouseId, error: 'Not found' });
        }
      } catch (error: any) {
        console.error(`[Admin] Error deleting warehouse ${warehouseId}:`, error);
        errors.push({ id: warehouseId, error: error.message });
      }
    }

    return c.json({ 
      success: true,
      message: `Deleted ${deletedIds.length} warehouses`,
      deleted: deletedIds,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Error bulk deleting warehouses:', error);
    return c.json({ error: 'Internal server error bulk deleting warehouses' }, 500);
  }
});

// DELETE ALL WAREHOUSES (Admin only - DESTRUCTIVE OPERATION)
app.post("/make-server-86ad68cb/admin/warehouses/delete-all", authMiddleware, adminMiddleware, async (c) => {
  try {
    console.log('=== DELETE ALL WAREHOUSES REQUEST STARTED ===');
    
    // Get all warehouse records
    const warehouseRecords = await kv.getByPrefix('warehouse:');
    console.log(`[Admin] Found ${warehouseRecords.length} warehouse records to delete`);
    
    // Get all pending warehouse registrations
    const pendingWarehouses = await kv.getByPrefix('pending_warehouse:');
    console.log(`[Admin] Found ${pendingWarehouses.length} pending warehouse registrations to delete`);
    
    let deletedWarehouses = 0;
    let deletedPending = 0;
    const errors = [];
    
    // Delete all warehouse records
    for (const warehouse of warehouseRecords) {
      try {
        const warehouseKey = `warehouse:${warehouse.id}`;
        await kv.del(warehouseKey);
        deletedWarehouses++;
        console.log(`[Admin] Deleted warehouse: ${warehouse.id} (${warehouse.name || warehouse.warehouseName || 'Unknown'})`);
      } catch (error: any) {
        console.error(`[Admin] Error deleting warehouse ${warehouse.id}:`, error);
        errors.push({ id: warehouse.id, error: error.message, type: 'warehouse' });
      }
    }
    
    // Delete all pending warehouse registrations
    for (const pending of pendingWarehouses) {
      try {
        const pendingKey = `pending_warehouse:${pending.email}`;
        await kv.del(pendingKey);
        deletedPending++;
        console.log(`[Admin] Deleted pending warehouse: ${pending.email} (${pending.warehouseName || 'Unknown'})`);
      } catch (error: any) {
        console.error(`[Admin] Error deleting pending warehouse ${pending.email}:`, error);
        errors.push({ email: pending.email, error: error.message, type: 'pending' });
      }
    }
    
    console.log('=== DELETE ALL WAREHOUSES COMPLETED ===');
    console.log(`Total deleted: ${deletedWarehouses} warehouses, ${deletedPending} pending registrations`);
    
    return c.json({ 
      success: true,
      message: `Successfully deleted all warehouse records`,
      summary: {
        warehousesDeleted: deletedWarehouses,
        pendingDeleted: deletedPending,
        totalDeleted: deletedWarehouses + deletedPending,
        errors: errors.length
      },
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('=== ERROR DELETING ALL WAREHOUSES ===');
    console.error('Error:', error);
    return c.json({ 
      error: 'Internal server error deleting all warehouses',
      message: String(error)
    }, 500);
  }
});

// ==================== ADMIN ENDPOINTS FOR FARMER DOCUMENTS ====================

// Get all farmer verification submissions (Admin only - only verified ones)
app.get("/make-server-86ad68cb/admin/farmer-documents/all", authMiddleware, adminMiddleware, async (c) => {
  try {
    const submissions = await kv.getByPrefix('farmer_verification:');
    
    // Filter only verified submissions (must be actual submission objects)
    const verifiedSubmissions = submissions.filter(sub => {
      return sub && 
             typeof sub === 'object' && 
             sub.id && 
             sub.userId && 
             sub.status === 'verified' &&
             sub.documents &&
             Array.isArray(sub.documents);
    });
    
    // Sort by verification date (newest first)
    verifiedSubmissions.sort((a, b) => new Date(b.verifiedAt || b.submittedAt).getTime() - new Date(a.verifiedAt || a.submittedAt).getTime());
    
    // Sanitize document URLs
    const sanitizedSubmissions = verifiedSubmissions.map(sub => ({
      ...sub,
      documents: (sub.documents || []).map((d: any) => ({
        fileName: d.fileName,
        fileType: d.fileType,
        fileSize: d.fileSize,
        uploadedAt: d.uploadedAt,
      })),
    }));
    
    return c.json({ submissions: sanitizedSubmissions });
  } catch (error) {
    console.error('Error fetching verified farmer submissions:', error);
    return c.json({ error: 'Internal server error fetching submissions' }, 500);
  }
});

// Get specific farmer's verification submissions (Admin only - only verified ones)
app.get("/make-server-86ad68cb/admin/farmer-documents/user/:userId", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const submissions = await kv.getByPrefix(`farmer_verification:${userId}:`);
    
    // Filter only verified submissions (must be actual submission objects)
    const verifiedSubmissions = submissions.filter(sub => {
      return sub && 
             typeof sub === 'object' && 
             sub.id && 
             sub.userId && 
             sub.status === 'verified' &&
             sub.documents &&
             Array.isArray(sub.documents);
    });
    
    // Sort by verification date (newest first)
    verifiedSubmissions.sort((a, b) => new Date(b.verifiedAt || b.submittedAt).getTime() - new Date(a.verifiedAt || a.submittedAt).getTime());
    
    return c.json({ submissions: verifiedSubmissions });
  } catch (error) {
    console.error('Error fetching verified farmer submissions:', error);
    return c.json({ error: 'Internal server error fetching submissions' }, 500);
  }
});

// View farmer document (Admin only)
app.get("/make-server-86ad68cb/admin/farmer-documents/view/:userId/:submissionId/:fileName", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const submissionId = c.req.param('submissionId');
    const fileName = c.req.param('fileName');

    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    const filePath = `${userId}/${submissionId}/${fileName}`;
    
    // Create a new signed URL valid for 1 hour
    const { data: signedUrlData, error } = await supabase.storage
      .from('make-86ad68cb-farmer-documents')
      .createSignedUrl(filePath, 3600); // 1 hour

    if (error) {
      console.error('Error creating signed URL:', error);
      return c.json({ error: 'Error generating file URL' }, 500);
    }

    return c.json({ signedUrl: signedUrlData.signedUrl });
  } catch (error) {
    console.error('Error fetching document URL:', error);
    return c.json({ error: 'Internal server error fetching document' }, 500);
  }
});

// ==================== TECHNICIAN VERIFICATION ENDPOINTS ====================

// Get all pending farmer verifications (Technician only)
app.get("/make-server-86ad68cb/technician/verifications/pending", authMiddleware, technicianMiddleware, async (c) => {
  try {
    console.log('Fetching pending verifications for technician...');
    
    // Get all farmer verification submissions
    const allSubmissions = await kv.getByPrefix('farmer_verification:');
    console.log(`Found ${allSubmissions.length} total entries with farmer_verification: prefix`);
    
    // Filter only valid pending verifications (exclude lookup entries)
    const pendingSubmissions = allSubmissions
      .filter(sub => {
        // Must be an actual submission object with proper structure
        return sub && 
               typeof sub === 'object' && 
               sub.id && 
               sub.userId && 
               sub.status === 'pending_verification' &&
               sub.documents &&
               Array.isArray(sub.documents);
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    
    console.log(`Filtered to ${pendingSubmissions.length} pending submissions`);
    
    // Remove signed URLs from response
    const sanitized = pendingSubmissions.map(sub => ({
      ...sub,
      documents: (sub.documents || []).map((d: any) => ({
        fileName: d.fileName,
        fileType: d.fileType,
        fileSize: d.fileSize,
        uploadedAt: d.uploadedAt,
      })),
    }));
    
    return c.json({ submissions: sanitized });
  } catch (error) {
    console.error('Error fetching pending verifications:', error);
    return c.json({ error: 'Internal server error fetching verifications' }, 500);
  }
});

// Get all verified farmer submissions (Technician only)
app.get("/make-server-86ad68cb/technician/verifications/verified", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const technicianId = c.get('userId');
    console.log('Fetching verified submissions for technician...');
    
    // Get all farmer verification submissions
    const allSubmissions = await kv.getByPrefix('farmer_verification:');
    console.log(`Found ${allSubmissions.length} total entries with farmer_verification: prefix`);
    
    // Filter verified submissions (must be valid submission objects)
    const verifiedSubmissions = allSubmissions
      .filter(sub => {
        // Must be an actual submission object with proper structure
        return sub && 
               typeof sub === 'object' && 
               sub.id && 
               sub.userId && 
               sub.status === 'verified' &&
               sub.documents &&
               Array.isArray(sub.documents);
      })
      .sort((a, b) => new Date(b.verifiedAt || b.submittedAt).getTime() - new Date(a.verifiedAt || a.submittedAt).getTime());
    
    console.log(`Filtered to ${verifiedSubmissions.length} verified submissions`);
    
    // Remove signed URLs from response
    const sanitized = verifiedSubmissions.map(sub => ({
      ...sub,
      documents: (sub.documents || []).map((d: any) => ({
        fileName: d.fileName,
        fileType: d.fileType,
        fileSize: d.fileSize,
        uploadedAt: d.uploadedAt,
      })),
    }));
    
    return c.json({ submissions: sanitized });
  } catch (error) {
    console.error('Error fetching verified submissions:', error);
    return c.json({ error: 'Internal server error fetching verifications' }, 500);
  }
});

// View farmer document (Technician only)
app.get("/make-server-86ad68cb/technician/verifications/:userId/:submissionId/document/:fileName", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const submissionId = c.req.param('submissionId');
    const fileName = c.req.param('fileName');

    // Get submission to verify it exists
    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    // Find the document
    const document = submission.documents.find((d: any) => d.fileName === fileName);
    if (!document) {
      return c.json({ error: 'Document not found' }, 404);
    }

    // Generate a fresh signed URL (valid for 1 hour)
    const { data: signedUrlData, error } = await supabase.storage
      .from('make-86ad68cb-farmer-documents')
      .createSignedUrl(document.filePath, 3600);

    if (error) {
      console.error('Error creating signed URL:', error);
      return c.json({ error: 'Error generating document URL' }, 500);
    }

    return c.json({ 
      fileName: document.fileName,
      fileType: document.fileType,
      signedUrl: signedUrlData.signedUrl,
    });
  } catch (error) {
    console.error('Error fetching document URL:', error);
    return c.json({ error: 'Internal server error fetching document' }, 500);
  }
});

// Verify farmer submission (Technician only)
app.post("/make-server-86ad68cb/technician/verifications/:userId/:submissionId/verify", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const technicianId = c.get('userId');
    const technician = c.get('user');
    const userId = c.req.param('userId');
    const submissionId = c.req.param('submissionId');

    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    if (submission.status !== 'pending_verification') {
      return c.json({ error: 'Submission is not pending verification' }, 400);
    }

    // Update submission to verified
    submission.status = 'verified';
    submission.verifiedAt = new Date().toISOString();
    submission.verifiedBy = technicianId;
    submission.verifiedByName = technician.fullName;
    submission.verificationMessage = 'Documents verified successfully';

    await kv.set(`farmer_verification:${userId}:${submissionId}`, submission);

    // Create activity feed entry
    await createActivity(
      'document_verified',
      technicianId,
      technician.fullName,
      technician.role,
      `${technician.fullName} verified documents for ${submission.farmerName}`,
      {
        submissionId,
        farmerId: userId,
        farmerName: submission.farmerName
      }
    );

    console.log(`Submission ${submissionId} verified by technician ${technician.email}`);

    return c.json({ 
      success: true, 
      message: 'Submission verified successfully',
      submission: {
        ...submission,
        documents: submission.documents.map((d: any) => ({
          fileName: d.fileName,
          fileType: d.fileType,
          fileSize: d.fileSize,
          uploadedAt: d.uploadedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Error verifying submission:', error);
    return c.json({ error: 'Internal server error verifying submission' }, 500);
  }
});

// Reject/Not verify farmer submission (Technician only)
app.post("/make-server-86ad68cb/technician/verifications/:userId/:submissionId/reject", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const technicianId = c.get('userId');
    const technician = c.get('user');
    const userId = c.req.param('userId');
    const submissionId = c.req.param('submissionId');
    const body = await c.req.json();
    const { message } = body;

    const submission = await kv.get(`farmer_verification:${userId}:${submissionId}`);
    if (!submission) {
      return c.json({ error: 'Submission not found' }, 404);
    }

    if (submission.status !== 'pending_verification') {
      return c.json({ error: 'Submission is not pending verification' }, 400);
    }

    // Update submission to not verified
    submission.status = 'not_verified';
    submission.verifiedAt = new Date().toISOString();
    submission.verifiedBy = technicianId;
    submission.verifiedByName = technician.fullName;
    submission.verificationMessage = message || 'Please check your details and documents';

    await kv.set(`farmer_verification:${userId}:${submissionId}`, submission);

    // Create activity feed entry
    await createActivity(
      'document_rejected',
      technicianId,
      technician.fullName,
      technician.role,
      `${technician.fullName} rejected documents for ${submission.farmerName}`,
      {
        submissionId,
        farmerId: userId,
        farmerName: submission.farmerName,
        rejectionMessage: message
      }
    );

    console.log(`Submission ${submissionId} rejected by technician ${technician.email}`);

    return c.json({ 
      success: true, 
      message: 'Submission marked as not verified',
      submission: {
        ...submission,
        documents: submission.documents.map((d: any) => ({
          fileName: d.fileName,
          fileType: d.fileType,
          fileSize: d.fileSize,
          uploadedAt: d.uploadedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Error rejecting submission:', error);
    return c.json({ error: 'Internal server error rejecting submission' }, 500);
  }
});

// ==================== ADMIN FARMER DOCUMENT ENDPOINTS ====================

// Get verified farmer documents (Admin only - admins can only see verified documents)
app.get("/make-server-86ad68cb/admin/farmer-documents/verified", authMiddleware, adminMiddleware, async (c) => {
  try {
    // Get all farmer verification submissions
    const allSubmissions = await kv.getByPrefix('farmer_verification:');
    
    // Filter only verified submissions (must be actual submission objects)
    const verifiedSubmissions = allSubmissions
      .filter(sub => {
        return sub && 
               typeof sub === 'object' && 
               sub.id && 
               sub.userId && 
               sub.status === 'verified' &&
               sub.documents &&
               Array.isArray(sub.documents);
      })
      .sort((a, b) => new Date(b.verifiedAt || b.submittedAt).getTime() - new Date(a.verifiedAt || a.submittedAt).getTime());
    
    // Remove signed URLs from response
    const sanitized = verifiedSubmissions.map(sub => ({
      ...sub,
      documents: (sub.documents || []).map((d: any) => ({
        fileName: d.fileName,
        fileType: d.fileType,
        fileSize: d.fileSize,
        uploadedAt: d.uploadedAt,
      })),
    }));
    
    return c.json({ submissions: sanitized });
  } catch (error) {
    console.error('Error fetching verified submissions:', error);
    return c.json({ error: 'Internal server error fetching submissions' }, 500);
  }
});

// ==================== MESSAGING ROUTES ====================

console.log('Initializing messaging routes...');

// Send message
app.post("/make-server-86ad68cb/messages/send", authMiddleware, async (c) => {
  try {
    const senderId = c.get('userId');
    const sender = c.get('user');
    const body = await c.req.json();
    
    const { recipientId, subject, message } = body;
    
    if (!recipientId || !subject || !message) {
      return c.json({ error: 'Missing required fields: recipientId, subject, message' }, 400);
    }
    
    const recipient = await kv.get(`user:${recipientId}`);
    if (!recipient) {
      return c.json({ error: 'Recipient not found' }, 404);
    }
    
    const messageId = generateId();
    const timestamp = new Date().toISOString();
    
    const messageData = {
      id: messageId,
      senderId,
      senderName: sender.fullName,
      senderEmail: sender.email,
      senderRole: sender.role,
      recipientId,
      recipientName: recipient.fullName,
      recipientEmail: recipient.email,
      recipientRole: recipient.role,
      subject: subject.trim(),
      message: message.trim(),
      read: false,
      createdAt: timestamp,
    };
    
    await kv.set(`message:${messageId}`, messageData);
    await kv.set(`message_sent:${senderId}:${messageId}`, messageId);
    await kv.set(`message_inbox:${recipientId}:${messageId}`, messageId);
    
    console.log(`Message ${messageId} sent from ${sender.email} to ${recipient.email}`);
    
    return c.json({ success: true, message: 'Message sent successfully', messageId });
  } catch (error) {
    console.error('Error sending message:', error);
    return c.json({ error: 'Internal server error sending message' }, 500);
  }
});

// Get inbox messages
app.get("/make-server-86ad68cb/messages/inbox", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    const inboxKeys = await kv.getByPrefix(`message_inbox:${userId}:`);
    const messageIds = inboxKeys.map((key: any) => key);
    
    const messages = [];
    for (const messageId of messageIds) {
      const message = await kv.get(`message:${messageId}`);
      if (message) {
        messages.push(message);
      }
    }
    
    messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ messages });
  } catch (error) {
    console.error('Error fetching inbox:', error);
    return c.json({ error: 'Internal server error fetching inbox' }, 500);
  }
});

// Get sent messages
app.get("/make-server-86ad68cb/messages/sent", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    const sentKeys = await kv.getByPrefix(`message_sent:${userId}:`);
    const messageIds = sentKeys.map((key: any) => key);
    
    const messages = [];
    for (const messageId of messageIds) {
      const message = await kv.get(`message:${messageId}`);
      if (message) {
        messages.push(message);
      }
    }
    
    messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ messages });
  } catch (error) {
    console.error('Error fetching sent messages:', error);
    return c.json({ error: 'Internal server error fetching sent messages' }, 500);
  }
});

// Mark message as read
app.post("/make-server-86ad68cb/messages/:messageId/read", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const messageId = c.req.param('messageId');
    
    const message = await kv.get(`message:${messageId}`);
    
    if (!message) {
      return c.json({ error: 'Message not found' }, 404);
    }
    
    if (message.recipientId !== userId) {
      return c.json({ error: 'Unauthorized - not your message' }, 403);
    }
    
    message.read = true;
    message.readAt = new Date().toISOString();
    
    await kv.set(`message:${messageId}`, message);
    
    return c.json({ success: true, message: 'Message marked as read' });
  } catch (error) {
    console.error('Error marking message as read:', error);
    return c.json({ error: 'Internal server error marking message as read' }, 500);
  }
});

// Get unread count
app.get("/make-server-86ad68cb/messages/unread-count", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    const inboxKeys = await kv.getByPrefix(`message_inbox:${userId}:`);
    const messageIds = inboxKeys.map((key: any) => key);
    
    let unreadCount = 0;
    for (const messageId of messageIds) {
      const message = await kv.get(`message:${messageId}`);
      if (message && !message.read) {
        unreadCount++;
      }
    }
    
    return c.json({ unreadCount });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return c.json({ error: 'Internal server error fetching unread count' }, 500);
  }
});

// Delete message
app.delete("/make-server-86ad68cb/messages/:messageId", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const messageId = c.req.param('messageId');
    
    const message = await kv.get(`message:${messageId}`);
    
    if (!message) {
      return c.json({ error: 'Message not found' }, 404);
    }
    
    if (user.role !== 'admin' && message.senderId !== userId && message.recipientId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }
    
    await kv.del(`message:${messageId}`);
    await kv.del(`message_sent:${message.senderId}:${messageId}`);
    await kv.del(`message_inbox:${message.recipientId}:${messageId}`);
    
    return c.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Error deleting message:', error);
    return c.json({ error: 'Internal server error deleting message' }, 500);
  }
});

// Get all messages (admin only)
app.get("/make-server-86ad68cb/messages/admin/all", authMiddleware, adminMiddleware, async (c) => {
  try {
    const allMessages = await kv.getByPrefix('message:');
    
    const messages = allMessages.filter((msg: any) => msg && msg.id && msg.senderId && msg.recipientId);
    
    messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ messages });
  } catch (error) {
    console.error('Error fetching all messages:', error);
    return c.json({ error: 'Internal server error fetching messages' }, 500);
  }
});

// Get list of users to message
app.get("/make-server-86ad68cb/messages/users", authMiddleware, async (c) => {
  try {
    const currentUserId = c.get('userId');
    
    const allUsers = await kv.getByPrefix('user:');
    const activeUsers = allUsers
      .filter((user: any) => user && user.id && user.email && user.status === 'active' && user.id !== currentUserId)
      .map((user: any) => ({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      }))
      .sort((a: any, b: any) => a.fullName.localeCompare(b.fullName));
    
    return c.json({ users: activeUsers });
  } catch (error) {
    console.error('Error fetching users list:', error);
    return c.json({ error: 'Internal server error fetching users list' }, 500);
  }
});

console.log('Messaging routes initialized successfully');

// ============================================
// ACTIVITY FEED SYSTEM
// ============================================

// Helper function to create activity
async function createActivity(
  activityType: string,
  userId: string,
  userName: string,
  userRole: string,
  description: string,
  metadata: any = {}
) {
  try {
    const activityId = generateId();
    const activity = {
      id: activityId,
      type: activityType,
      userId,
      userName,
      userRole,
      description,
      metadata,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`activity:${activityId}`, activity);
    console.log(`Activity created: ${activityType} by ${userName}`);
    return activity;
  } catch (error) {
    console.error('Error creating activity:', error);
  }
}

// GET ALL ACTIVITIES (Admin only)
app.get("/make-server-86ad68cb/activities", authMiddleware, adminMiddleware, async (c) => {
  try {
    const activities = await kv.getByPrefix('activity:');
    
    // Sort by timestamp (newest first)
    const sorted = activities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    // Return last 100 activities
    return c.json({ activities: sorted.slice(0, 100) });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return c.json({ error: 'Internal server error fetching activities' }, 500);
  }
});

// GET USER ACTIVITIES
app.get("/make-server-86ad68cb/users/:id/activities", authMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');
    const currentUser = c.get('user');
    
    // Only allow admins or the user themselves to view activities
    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }
    
    const allActivities = await kv.getByPrefix('activity:');
    const userActivities = allActivities
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return c.json({ activities: userActivities });
  } catch (error) {
    console.error('Error fetching user activities:', error);
    return c.json({ error: 'Internal server error fetching activities' }, 500);
  }
});

// GET USER PROFILE (Admin only or own profile)
app.get("/make-server-86ad68cb/users/:id/profile", authMiddleware, async (c) => {
  try {
    const userId = c.req.param('id');
    const currentUser = c.get('user');
    
    // Only allow admins or the user themselves to view profile
    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }
    
    // Get user data
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get user activities
    const allActivities = await kv.getByPrefix('activity:');
    const userActivities = allActivities
      .filter(a => a.userId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 50);
    
    // Get login history
    let loginHistory = await kv.get(`login_history:${userId}`) || [];
    
    // Get user's active sessions
    const allSessions = await kv.getByPrefix('session:');
    const userSessions = allSessions.filter(s => s.userId === userId);
    
    // Get user documents if farmer
    let documents = [];
    if (user.role === 'farmer') {
      const allDocs = await kv.getByPrefix('farmer_doc:');
      documents = allDocs
        .filter(doc => doc.farmerId === userId)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }
    
    // Get verification tasks if technician
    let verificationTasks = [];
    if (user.role === 'technician') {
      const allDocs = await kv.getByPrefix('farmer_doc:');
      verificationTasks = allDocs
        .filter(doc => doc.status === 'pending' || doc.verifiedBy === userId)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }
    
    // Get approver info if exists
    let approverInfo = null;
    if (user.approvedBy) {
      const approver = await kv.get(`user:${user.approvedBy}`);
      if (approver) {
        approverInfo = {
          id: approver.id,
          fullName: approver.fullName,
          email: approver.email
        };
      }
    }
    
    // Remove password hash
    const { passwordHash, ...userWithoutPassword } = user;
    
    // Calculate statistics
    const stats = {
      totalLogins: loginHistory.length,
      lastLogin: loginHistory.length > 0 ? loginHistory[0].timestamp : null,
      activeSessions: userSessions.length,
      totalActivities: userActivities.length,
      documentsSubmitted: documents.length,
      verificationsCompleted: verificationTasks.filter((t: any) => t.status === 'verified' && t.verifiedBy === userId).length
    };
    
    return c.json({
      user: userWithoutPassword,
      activities: userActivities,
      statistics: stats,
      loginHistory: loginHistory.slice(0, 20),
      sessions: userSessions,
      documents,
      verificationTasks,
      approverInfo
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Internal server error fetching profile' }, 500);
  }
});

// SEARCH USERS (Admin only)
app.get("/make-server-86ad68cb/search/users", authMiddleware, adminMiddleware, async (c) => {
  try {
    const query = c.req.query('q');
    
    if (!query || query.trim().length < 2) {
      return c.json({ users: [] });
    }
    
    const searchTerm = query.toLowerCase().trim();
    const allUsers = await kv.getByPrefix('user:');
    
    const matchingUsers = allUsers
      .filter(user => user && user.id && user.email)
      .filter(user => {
        const nameMatch = user.fullName.toLowerCase().includes(searchTerm);
        const emailMatch = user.email.toLowerCase().includes(searchTerm);
        const phoneMatch = user.phoneNumber.includes(searchTerm);
        const roleMatch = user.role.toLowerCase().includes(searchTerm);
        
        return nameMatch || emailMatch || phoneMatch || roleMatch;
      })
      .map(({ passwordHash, ...rest }) => rest)
      .slice(0, 20); // Limit to 20 results
    
    return c.json({ users: matchingUsers });
  } catch (error) {
    console.error('Error searching users:', error);
    return c.json({ error: 'Internal server error searching users' }, 500);
  }
});

// ===================================
// VEHICLE TRACKING ENDPOINTS
// ===================================

// START TRACKING SESSION
app.post("/make-server-86ad68cb/tracking/start", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { driverId, driverName, vehicleNumber, initialLocation, deliveryId } = await c.req.json();
    
    // Verify driver authorization
    if (user.role !== 'driver' && user.role !== 'admin') {
      return c.json({ error: 'Only drivers can start tracking sessions' }, 403);
    }
    
    if (user.role === 'driver' && user.id !== driverId) {
      return c.json({ error: 'You can only track your own vehicle' }, 403);
    }
    
    const sessionId = generateId();
    const session = {
      id: sessionId,
      driverId,
      driverName,
      vehicleNumber: vehicleNumber || 'N/A',
      deliveryId: deliveryId || null,
      startTime: new Date().toISOString(),
      status: 'active',
      route: [initialLocation],
      totalDistance: 0,
      currentLocation: initialLocation,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`tracking:${sessionId}`, session);
    
    // If linked to a delivery, also store a reference
    if (deliveryId) {
      await kv.set(`delivery:tracking:${deliveryId}`, sessionId);
    }
    
    // Create activity feed entry
    const activityDescription = deliveryId 
      ? `Started live tracking for delivery (${vehicleNumber || 'vehicle'})`
      : `Started live tracking for ${vehicleNumber || 'vehicle'}`;
    
    await createActivity(
      'tracking_started',
      driverId,
      driverName,
      'driver',
      activityDescription,
      {
        sessionId,
        vehicleNumber,
        deliveryId: deliveryId || null,
        startLocation: {
          lat: initialLocation.lat,
          lng: initialLocation.lng
        }
      }
    );
    
    console.log(`Tracking session started: ${sessionId} by ${driverName}${deliveryId ? ` for delivery ${deliveryId}` : ''}`);
    return c.json({ session });
  } catch (error) {
    console.error('Error starting tracking session:', error);
    return c.json({ error: 'Internal server error starting tracking session' }, 500);
  }
});

// UPDATE TRACKING SESSION
app.post("/make-server-86ad68cb/tracking/update", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { sessionId, currentLocation, totalDistance } = await c.req.json();
    
    const session = await kv.get(`tracking:${sessionId}`);
    if (!session) {
      return c.json({ error: 'Tracking session not found' }, 404);
    }
    
    // Verify authorization
    if (user.role !== 'admin' && user.id !== session.driverId) {
      return c.json({ error: 'You can only update your own tracking session' }, 403);
    }
    
    // Update session
    const updatedSession = {
      ...session,
      currentLocation,
      totalDistance,
      route: [...session.route, currentLocation],
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`tracking:${sessionId}`, updatedSession);
    
    console.log(`Tracking session updated: ${sessionId}`);
    return c.json({ session: updatedSession });
  } catch (error) {
    console.error('Error updating tracking session:', error);
    return c.json({ error: 'Internal server error updating tracking session' }, 500);
  }
});

// STOP TRACKING SESSION
app.post("/make-server-86ad68cb/tracking/stop", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { sessionId, finalLocation, route, totalDistance } = await c.req.json();
    
    const session = await kv.get(`tracking:${sessionId}`);
    if (!session) {
      return c.json({ error: 'Tracking session not found' }, 404);
    }
    
    // Verify authorization
    if (user.role !== 'admin' && user.id !== session.driverId) {
      return c.json({ error: 'You can only stop your own tracking session' }, 403);
    }
    
    // Calculate duration
    const startTime = new Date(session.startTime);
    const endTime = new Date();
    const durationMs = endTime.getTime() - startTime.getTime();
    const durationMinutes = Math.floor(durationMs / (1000 * 60));
    
    // Update session
    const completedSession = {
      ...session,
      endTime: endTime.toISOString(),
      status: 'completed',
      finalLocation,
      route,
      totalDistance,
      duration: durationMinutes,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`tracking:${sessionId}`, completedSession);
    
    // Create activity feed entry
    await createActivity(
      'tracking_completed',
      session.driverId,
      session.driverName,
      'driver',
      `Completed tracking session for ${session.vehicleNumber} - ${totalDistance.toFixed(2)}km in ${durationMinutes} minutes`,
      {
        sessionId,
        vehicleNumber: session.vehicleNumber,
        totalDistance,
        duration: durationMinutes,
        startLocation: session.route[0],
        endLocation: finalLocation
      }
    );
    
    console.log(`Tracking session completed: ${sessionId}`);
    return c.json({ session: completedSession });
  } catch (error) {
    console.error('Error stopping tracking session:', error);
    return c.json({ error: 'Internal server error stopping tracking session' }, 500);
  }
});

// GET TRACKING SESSIONS (for a driver)
app.get("/make-server-86ad68cb/tracking/sessions", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    const allSessions = await kv.getByPrefix('tracking:');
    
    // Filter by driver if not admin
    let sessions = allSessions;
    if (user.role !== 'admin') {
      sessions = allSessions.filter(s => s.driverId === user.id);
    }
    
    // Sort by start time (newest first)
    sessions.sort((a, b) => 
      new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
    
    return c.json({ sessions });
  } catch (error) {
    console.error('Error fetching tracking sessions:', error);
    return c.json({ error: 'Internal server error fetching tracking sessions' }, 500);
  }
});

// GET ACTIVE TRACKING SESSION
app.get("/make-server-86ad68cb/tracking/active", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    const allSessions = await kv.getByPrefix('tracking:');
    const activeSessions = allSessions.filter(s => 
      s.status === 'active' && (user.role === 'admin' || s.driverId === user.id)
    );
    
    return c.json({ sessions: activeSessions });
  } catch (error) {
    console.error('Error fetching active tracking sessions:', error);
    return c.json({ error: 'Internal server error fetching active sessions' }, 500);
  }
});

// ============================================
// PROCUREMENT AND SHIPMENT TRACKING ROUTES
// ============================================

// Helper function to create notification
async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
  metadata: any = {}
) {
  try {
    const notificationId = generateId();
    const notification = {
      id: notificationId,
      userId,
      type,
      title,
      message,
      metadata,
      read: false,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`notification:${userId}:${notificationId}`, notification);
    console.log(`Notification created for user ${userId}: ${title}`);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

// Helper function to notify technicians and admin
async function notifyTechniciansAndAdmin(
  type: string,
  title: string,
  message: string,
  metadata: any = {}
) {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const techniciansAndAdmins = allUsers.filter(u => 
      u.id && u.email && (u.role === 'technician' || u.role === 'admin')
    );
    
    for (const user of techniciansAndAdmins) {
      await createNotification(user.id, type, title, message, metadata);
    }
  } catch (error) {
    console.error('Error notifying technicians and admin:', error);
  }
}

// Helper function to notify available drivers
async function notifyAvailableDrivers(
  type: string,
  title: string,
  message: string,
  metadata: any = {}
) {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const drivers = allUsers.filter(u => 
      u.id && u.email && u.role === 'driver' && u.status === 'active'
    );
    
    for (const driver of drivers) {
      await createNotification(driver.id, type, title, message, metadata);
    }
  } catch (error) {
    console.error('Error notifying drivers:', error);
  }
}

// POST - Create Procurement Request (Farmer)
app.post("/make-server-86ad68cb/procurement-request", authMiddleware, farmerMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { location, tobaccoType, estimatedWeight, description } = body;

    if (!location || !tobaccoType || !estimatedWeight) {
      return c.json({ 
        error: 'Missing required fields',
        message: 'Location, tobacco type, and estimated weight are required'
      }, 400);
    }

    const requestId = generateId();
    const procurementRequest = {
      id: requestId,
      farmerId: userId,
      farmerName: user.fullName,
      farmerPhone: user.phoneNumber,
      location: location.trim(),
      tobaccoType: tobaccoType.trim(),
      estimatedWeight: parseFloat(estimatedWeight),
      description: description?.trim() || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`procurement_request:${requestId}`, procurementRequest);

    // Notify technicians and admin
    await notifyTechniciansAndAdmin(
      'procurement_request',
      'New Procurement Request',
      `${user.fullName} has requested tobacco procurement at ${location}`,
      {
        requestId,
        farmerId: userId,
        farmerName: user.fullName,
        location,
        tobaccoType,
        estimatedWeight
      }
    );

    // Create activity
    await createActivity(
      'procurement_requested',
      userId,
      user.fullName,
      user.role,
      `Requested tobacco procurement at ${location} (${estimatedWeight}kg estimated)`,
      { requestId, location, tobaccoType, estimatedWeight }
    );

    console.log(`Procurement request created: ${requestId} by farmer ${user.fullName}`);
    return c.json({ success: true, request: procurementRequest });
  } catch (error) {
    console.error('Error creating procurement request:', error);
    return c.json({ error: 'Internal server error creating procurement request' }, 500);
  }
});

// GET - Get Procurement Requests (All roles with filtering)
app.get("/make-server-86ad68cb/procurement-requests", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');

    const allRequests = await kv.getByPrefix('procurement_request:');
    
    let requests = allRequests;
    
    // Filter based on role
    if (user.role === 'farmer') {
      requests = allRequests.filter(r => r.farmerId === userId);
    }
    // Technician and Admin see all requests
    
    // Sort by creation date (newest first)
    requests.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ requests });
  } catch (error) {
    console.error('Error fetching procurement requests:', error);
    return c.json({ error: 'Internal server error fetching procurement requests' }, 500);
  }
});

// POST - Procure Batch (Technician creates batch from request)
app.post("/make-server-86ad68cb/procure-batch", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { 
      requestId, 
      weight, 
      pricePerKg, 
      gradeQuality, 
      moistureContent, 
      destination,
      warehouseId,
      notes 
    } = body;

    if (!requestId || !weight || !pricePerKg || !destination) {
      return c.json({ 
        error: 'Missing required fields',
        message: 'Request ID, weight, price per kg, and destination are required'
      }, 400);
    }

    // Validate warehouse if provided
    let warehouse = null;
    if (warehouseId) {
      // Try warehouse record first
      warehouse = await kv.get(`warehouse:${warehouseId}`);
      
      // If not found, try warehouse user or warehouse_manager user
      if (!warehouse) {
        warehouse = await kv.get(`user:${warehouseId}`);
        if (warehouse && warehouse.role !== 'warehouse' && warehouse.role !== 'warehouse_manager') {
          return c.json({ error: 'Invalid warehouse ID - must be a warehouse or warehouse_manager user' }, 400);
        }
      }
      
      if (!warehouse) {
        return c.json({ error: 'Warehouse not found' }, 404);
      }
      if (warehouse.status !== 'active') {
        return c.json({ error: 'Warehouse is not active' }, 400);
      }
    }

    // Get the procurement request
    const request = await kv.get(`procurement_request:${requestId}`);
    if (!request) {
      return c.json({ error: 'Procurement request not found' }, 404);
    }

    if (request.status !== 'pending') {
      return c.json({ 
        error: 'Invalid request status',
        message: 'This request has already been processed'
      }, 400);
    }

    // Generate unique batch ID
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const batchId = `BATCH-${timestamp}-${randomStr}`;
    
    const weightNum = parseFloat(weight);
    const priceNum = parseFloat(pricePerKg);
    const totalAmount = weightNum * priceNum;

    const batch = {
      id: generateId(),
      batchId,
      procurementRequestId: requestId,
      technicianId: userId,
      technicianName: user.fullName,
      farmerId: request.farmerId,
      farmerName: request.farmerName,
      farmerPhone: request.farmerPhone,
      tobaccoType: request.tobaccoType,
      weight: weightNum,
      pricePerKg: priceNum,
      totalAmount,
      gradeQuality: gradeQuality?.trim() || 'Not specified',
      moistureContent: moistureContent || null,
      pickupLocation: request.location,
      destination: destination.trim(),
      warehouseId: warehouseId || null,
      warehouseName: warehouse ? (warehouse.warehouseName || warehouse.name || warehouse.fullName) : null,
      notes: notes?.trim() || '',
      status: 'ready_for_shipment',
      createdAt: new Date().toISOString(),
      procuredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log(`[Procure Batch] Created batch ${batchId} with warehouseId: ${batch.warehouseId}, warehouseName: ${batch.warehouseName}`);
    
    await kv.set(`batch:${batch.id}`, batch);
    
    // Update procurement request status
    request.status = 'procured';
    request.batchId = batch.id;
    request.technicianId = userId;
    request.procuredAt = new Date().toISOString();
    request.updatedAt = new Date().toISOString();
    await kv.set(`procurement_request:${requestId}`, request);

    // Notify farmer
    await createNotification(
      request.farmerId,
      'batch_created',
      'Tobacco Procured Successfully',
      `Your tobacco has been procured by ${user.fullName}. Batch ID: ${batchId}. Total amount: ₹${totalAmount.toFixed(2)}`,
      {
        batchId: batch.id,
        batchNumber: batchId,
        weight: weightNum,
        totalAmount
      }
    );

    // Notify all available drivers
    await notifyAvailableDrivers(
      'delivery_available',
      'New Delivery Available',
      `Batch ${batchId} ready for pickup at ${request.location} - ${weightNum}kg to ${destination}`,
      {
        batchId: batch.id,
        batchNumber: batchId,
        pickupLocation: request.location,
        destination,
        weight: weightNum
      }
    );

    // Create activity
    await createActivity(
      'batch_procured',
      userId,
      user.fullName,
      user.role,
      `Procured tobacco batch ${batchId} - ${weightNum}kg at ₹${priceNum}/kg (Total: ₹${totalAmount})`,
      { 
        batchId: batch.id,
        batchNumber: batchId, 
        requestId, 
        weight: weightNum, 
        totalAmount,
        farmerId: request.farmerId,
        farmerName: request.farmerName
      }
    );

    console.log(`Batch created: ${batchId} by technician ${user.fullName}`);
    return c.json({ success: true, batch });
  } catch (error) {
    console.error('Error procuring batch:', error);
    return c.json({ error: 'Internal server error procuring batch' }, 500);
  }
});

// GET - Get Batches (Role-based filtering)
app.get("/make-server-86ad68cb/batches", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');

    const allBatches = await kv.getByPrefix('batch:');
    
    let batches = allBatches;
    
    // Filter based on role
    if (user.role === 'farmer') {
      batches = allBatches.filter(b => b.farmerId === userId);
    } else if (user.role === 'technician') {
      batches = allBatches.filter(b => b.technicianId === userId);
    } else if (user.role === 'driver') {
      // Driver sees batches they're assigned to or available for pickup
      const assignments = await kv.getByPrefix('batch_assignment:');
      const assignedBatchIds = assignments
        .filter(a => a.driverId === userId)
        .map(a => a.batchId);
      
      batches = allBatches.filter(b => 
        assignedBatchIds.includes(b.id) || b.status === 'ready_for_shipment'
      );
    }
    // Admin sees all batches
    
    // Enrich with assignment data if exists
    const enrichedBatches = await Promise.all(
      batches.map(async (batch) => {
        const assignment = await kv.get(`batch_assignment:${batch.id}`);
        return {
          ...batch,
          assignment: assignment || null
        };
      })
    );

    // Sort by creation date (newest first)
    enrichedBatches.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ batches: enrichedBatches });
  } catch (error) {
    console.error('Error fetching batches:', error);
    return c.json({ error: 'Internal server error fetching batches' }, 500);
  }
});

// POST - Assign Driver to Batch (Driver accepts delivery)
app.post("/make-server-86ad68cb/batches/:batchId/assign", authMiddleware, driverMiddleware, async (c) => {
  try {
    const batchId = c.req.param('batchId');
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { scheduledPickupTime, vehicleNumber } = body;

    if (!scheduledPickupTime) {
      return c.json({ 
        error: 'Missing required fields',
        message: 'Scheduled pickup time is required'
      }, 400);
    }

    const batch = await kv.get(`batch:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    if (batch.status !== 'ready_for_shipment') {
      return c.json({ 
        error: 'Invalid batch status',
        message: 'This batch is not available for assignment'
      }, 400);
    }

    // Check if already assigned
    const existingAssignment = await kv.get(`batch_assignment:${batchId}`);
    if (existingAssignment && existingAssignment.status !== 'cancelled') {
      return c.json({ 
        error: 'Batch already assigned',
        message: 'This batch is already assigned to another driver'
      }, 400);
    }

    const assignment = {
      batchId,
      batchNumber: batch.batchId,
      driverId: userId,
      driverName: user.fullName,
      driverPhone: user.phoneNumber,
      vehicleNumber: vehicleNumber?.trim() || 'Not specified',
      scheduledPickupTime,
      status: 'assigned',
      assignedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`batch_assignment:${batchId}`, assignment);

    // Update batch status
    batch.status = 'assigned';
    batch.updatedAt = new Date().toISOString();
    await kv.set(`batch:${batchId}`, batch);

    // Notify farmer
    await createNotification(
      batch.farmerId,
      'driver_assigned',
      'Driver Assigned to Your Batch',
      `${user.fullName} will pick up batch ${batch.batchId} on ${new Date(scheduledPickupTime).toLocaleString()}`,
      {
        batchId,
        batchNumber: batch.batchId,
        driverId: userId,
        driverName: user.fullName,
        driverPhone: user.phoneNumber,
        scheduledPickupTime
      }
    );

    // Notify technician
    await createNotification(
      batch.technicianId,
      'driver_assigned',
      'Driver Assigned',
      `${user.fullName} will pick up batch ${batch.batchId} on ${new Date(scheduledPickupTime).toLocaleString()}`,
      {
        batchId,
        batchNumber: batch.batchId,
        driverId: userId,
        driverName: user.fullName,
        scheduledPickupTime
      }
    );

    // Create activity
    await createActivity(
      'delivery_assigned',
      userId,
      user.fullName,
      user.role,
      `Accepted delivery for batch ${batch.batchId} - Scheduled pickup: ${new Date(scheduledPickupTime).toLocaleString()}`,
      { 
        batchId,
        batchNumber: batch.batchId,
        scheduledPickupTime,
        farmerId: batch.farmerId,
        farmerName: batch.farmerName
      }
    );

    console.log(`Batch ${batch.batchId} assigned to driver ${user.fullName}`);
    return c.json({ success: true, assignment });
  } catch (error) {
    console.error('Error assigning driver to batch:', error);
    return c.json({ error: 'Internal server error assigning driver' }, 500);
  }
});

// POST - Confirm Pickup (Driver)
app.post("/make-server-86ad68cb/batches/:batchId/pickup", authMiddleware, driverMiddleware, async (c) => {
  try {
    const batchId = c.req.param('batchId');
    const userId = c.get('userId');
    const user = c.get('user');

    const batch = await kv.get(`batch:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    const assignment = await kv.get(`batch_assignment:${batchId}`);
    if (!assignment || assignment.driverId !== userId) {
      return c.json({ 
        error: 'Unauthorized',
        message: 'You are not assigned to this batch'
      }, 403);
    }

    if (assignment.status !== 'assigned') {
      return c.json({ 
        error: 'Invalid assignment status',
        message: 'This batch has already been picked up or cancelled'
      }, 400);
    }

    // Update assignment
    assignment.status = 'picked_up';
    assignment.pickedUpAt = new Date().toISOString();
    assignment.updatedAt = new Date().toISOString();
    await kv.set(`batch_assignment:${batchId}`, assignment);

    // Update batch status
    batch.status = 'in_transit';
    batch.pickedUpAt = new Date().toISOString();
    batch.updatedAt = new Date().toISOString();
    await kv.set(`batch:${batchId}`, batch);

    // Notify farmer
    await createNotification(
      batch.farmerId,
      'batch_picked_up',
      'Batch Picked Up',
      `${user.fullName} has picked up batch ${batch.batchId} and is on the way to ${batch.destination}`,
      {
        batchId,
        batchNumber: batch.batchId,
        driverId: userId,
        driverName: user.fullName
      }
    );

    // Notify technician
    await createNotification(
      batch.technicianId,
      'batch_picked_up',
      'Batch Picked Up',
      `${user.fullName} has picked up batch ${batch.batchId}`,
      {
        batchId,
        batchNumber: batch.batchId,
        driverId: userId,
        driverName: user.fullName
      }
    );

    // Notify admin
    const allUsers = await kv.getByPrefix('user:');
    const admins = allUsers.filter(u => u.id && u.role === 'admin');
    for (const admin of admins) {
      await createNotification(
        admin.id,
        'batch_picked_up',
        'Batch Picked Up',
        `${user.fullName} picked up batch ${batch.batchId}`,
        {
          batchId,
          batchNumber: batch.batchId,
          driverId: userId,
          driverName: user.fullName
        }
      );
    }

    // Create activity
    await createActivity(
      'batch_picked_up',
      userId,
      user.fullName,
      user.role,
      `Picked up batch ${batch.batchId} from ${batch.pickupLocation}`,
      { 
        batchId,
        batchNumber: batch.batchId,
        pickupLocation: batch.pickupLocation,
        destination: batch.destination
      }
    );

    console.log(`Batch ${batch.batchId} picked up by driver ${user.fullName}`);
    return c.json({ success: true, batch, assignment });
  } catch (error) {
    console.error('Error confirming pickup:', error);
    return c.json({ error: 'Internal server error confirming pickup' }, 500);
  }
});

// POST - Complete Delivery (Driver)
app.post("/make-server-86ad68cb/batches/:batchId/deliver", authMiddleware, driverMiddleware, async (c) => {
  try {
    const batchId = c.req.param('batchId');
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { deliveryNotes, receiverName } = body;

    const batch = await kv.get(`batch:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    const assignment = await kv.get(`batch_assignment:${batchId}`);
    if (!assignment || assignment.driverId !== userId) {
      return c.json({ 
        error: 'Unauthorized',
        message: 'You are not assigned to this batch'
      }, 403);
    }

    if (assignment.status !== 'picked_up') {
      return c.json({ 
        error: 'Invalid assignment status',
        message: 'This batch must be picked up before delivery'
      }, 400);
    }

    // Update assignment
    assignment.status = 'delivered';
    assignment.deliveredAt = new Date().toISOString();
    assignment.deliveryNotes = deliveryNotes?.trim() || '';
    assignment.receiverName = receiverName?.trim() || 'Not specified';
    assignment.updatedAt = new Date().toISOString();
    await kv.set(`batch_assignment:${batchId}`, assignment);

    // Update batch status
    batch.status = 'delivered';
    batch.deliveredAt = new Date().toISOString();
    batch.deliveryNotes = deliveryNotes?.trim() || '';
    batch.receiverName = receiverName?.trim() || 'Not specified';
    batch.updatedAt = new Date().toISOString();
    await kv.set(`batch:${batchId}`, batch);

    // If batch is linked to a warehouse, automatically add stock
    console.log(`[Delivery] Checking for warehouse link...`);
    console.log(`[Delivery] Batch warehouseId: ${batch.warehouseId}, warehouseName: ${batch.warehouseName}, destination: ${batch.destination}`);
    
    if (batch.warehouseId || batch.warehouseName || batch.destination) {
      console.log(`[Delivery] Batch ${batch.batchId} has warehouse destination`);
      try {
        // Try multiple methods to find the warehouse
        let warehouse = null;
        let isWarehouseUser = false;
        let actualWarehouseId = batch.warehouseId;
        
        // Method 1: Try warehouse record by ID
        if (batch.warehouseId) {
          warehouse = await kv.get(`warehouse:${batch.warehouseId}`);
          console.log(`[Delivery] Method 1 - Warehouse record by ID: ${warehouse ? 'Found' : 'Not found'}`);
        }
        
        // Method 2: Try warehouse user by ID
        if (!warehouse && batch.warehouseId) {
          warehouse = await kv.get(`user:${batch.warehouseId}`);
          console.log(`[Delivery] Method 2 - User record by ID: ${warehouse ? 'Found' : 'Not found'}`);
          if (warehouse && (warehouse.role === 'warehouse' || warehouse.role === 'warehouse_manager')) {
            isWarehouseUser = true;
            console.log(`[Delivery] Method 2 - Confirmed ${warehouse.role} user: ${warehouse.warehouseName || warehouse.fullName}`);
          } else if (warehouse) {
            console.log(`[Delivery] Method 2 - User found but wrong role: ${warehouse.role}`);
            warehouse = null; // Reset if wrong role
          }
        }
        
        // Method 3: Search all warehouse users by name
        if (!warehouse && (batch.warehouseName || batch.destination)) {
          const searchName = (batch.warehouseName || batch.destination).toLowerCase();
          console.log(`[Delivery] Method 3 - Searching all users for warehouse name: ${searchName}`);
          const allUsers = await kv.getByPrefix('user:');
          warehouse = allUsers.find(u => 
            u.role === 'warehouse' && 
            u.status === 'active' &&
            (u.warehouseName?.toLowerCase() === searchName || 
             u.fullName?.toLowerCase() === searchName)
          );
          if (warehouse) {
            isWarehouseUser = true;
            actualWarehouseId = warehouse.id;
            console.log(`[Delivery] Method 3 - Found warehouse user by name: ${warehouse.warehouseName || warehouse.fullName} (ID: ${warehouse.id})`);
          } else {
            console.log(`[Delivery] Method 3 - No warehouse user found with name: ${searchName}`);
          }
        }
        
        // Method 4: Search all warehouse records by name
        if (!warehouse && (batch.warehouseName || batch.destination)) {
          const searchName = (batch.warehouseName || batch.destination).toLowerCase();
          console.log(`[Delivery] Method 4 - Searching all warehouse records for name: ${searchName}`);
          const allWarehouses = await kv.getByPrefix('warehouse:');
          warehouse = allWarehouses.find(w => 
            w.status === 'active' &&
            (w.warehouseName?.toLowerCase() === searchName || 
             w.name?.toLowerCase() === searchName)
          );
          if (warehouse) {
            actualWarehouseId = warehouse.id;
            console.log(`[Delivery] Method 4 - Found warehouse record by name: ${warehouse.warehouseName} (ID: ${warehouse.id})`);
          } else {
            console.log(`[Delivery] Method 4 - No warehouse record found with name: ${searchName}`);
          }
        }
        
        if (!warehouse) {
          console.log(`[Delivery] ERROR: Could not find warehouse after trying all 4 methods`);
          console.log(`[Delivery] Batch details - ID: ${batch.warehouseId}, Name: ${batch.warehouseName}, Destination: ${batch.destination}`);
        }
        
        if (warehouse && warehouse.status === 'active') {
          console.log(`[Delivery] Processing stock update for warehouse: ${warehouse.warehouseName || warehouse.fullName}`);
          // Initialize grade stocks if they don't exist (use both naming conventions)
          if (warehouse.gradeAStockKg === undefined) warehouse.gradeAStockKg = 0;
          if (warehouse.gradeBStockKg === undefined) warehouse.gradeBStockKg = 0;
          if (warehouse.gradeCStockKg === undefined) warehouse.gradeCStockKg = 0;
          if (warehouse.gradeAStock === undefined) warehouse.gradeAStock = 0;
          if (warehouse.gradeBStock === undefined) warehouse.gradeBStock = 0;
          if (warehouse.gradeCStock === undefined) warehouse.gradeCStock = 0;
          
          // Get current stock level (handle both field naming conventions)
          const currentStockValue = warehouse.currentStockKg || warehouse.currentStock || 0;
          const newStock = currentStockValue + batch.weight;
          
          // Update with both field names for consistency across the system
          warehouse.currentStockKg = newStock;
          warehouse.currentStock = newStock;
          
          // Update grade-specific stock based on batch quality grade
          const batchGrade = batch.gradeQuality?.toUpperCase() || '';
          if (batchGrade === 'A' || batchGrade === 'GRADE A') {
            warehouse.gradeAStockKg = (warehouse.gradeAStockKg || 0) + batch.weight;
            warehouse.gradeAStock = warehouse.gradeAStockKg;
          } else if (batchGrade === 'B' || batchGrade === 'GRADE B') {
            warehouse.gradeBStockKg = (warehouse.gradeBStockKg || 0) + batch.weight;
            warehouse.gradeBStock = warehouse.gradeBStockKg;
          } else if (batchGrade === 'C' || batchGrade === 'GRADE C') {
            warehouse.gradeCStockKg = (warehouse.gradeCStockKg || 0) + batch.weight;
            warehouse.gradeCStock = warehouse.gradeCStockKg;
          } else {
            // Default to Grade B if no grade specified
            warehouse.gradeBStockKg = (warehouse.gradeBStockKg || 0) + batch.weight;
            warehouse.gradeBStock = warehouse.gradeBStockKg;
          }
          
          warehouse.updatedAt = new Date().toISOString();
          
          // Save to appropriate location
          if (isWarehouseUser) {
            await kv.set(`user:${actualWarehouseId}`, warehouse);
            console.log(`[Delivery] Saved to user:${actualWarehouseId}`);
          } else {
            await kv.set(`warehouse:${actualWarehouseId}`, warehouse);
            console.log(`[Delivery] Saved to warehouse:${actualWarehouseId}`);
          }

          console.log(`[Delivery] Warehouse stock updated: +${batch.weight}kg (Grade: ${batchGrade}), New total: ${newStock}kg`);
          console.log(`[Delivery] Previous stock: ${currentStockValue}kg`);
          console.log(`[Delivery] Grade stocks - A: ${warehouse.gradeAStockKg}kg, B: ${warehouse.gradeBStockKg}kg, C: ${warehouse.gradeCStockKg}kg`);

          // Create stock movement record
          const movementId = generateId();
          const stockMovement = {
            id: movementId,
            warehouseId: actualWarehouseId,
            warehouseUserId: isWarehouseUser ? actualWarehouseId : null, // Track warehouse user separately
            warehouseName: warehouse.warehouseName || warehouse.name || warehouse.fullName,
            type: 'in',
            weightKg: batch.weight,
            qualityGrade: batch.gradeQuality || 'Not specified',
            batchId: batch.batchId,
            notes: `Automatic stock in from batch delivery ${batch.batchId} - Grade: ${batch.gradeQuality || 'Unspecified'}`,
            recordedBy: userId,
            recordedByName: user.fullName,
            timestamp: new Date().toISOString(),
            balanceAfter: newStock
          };
          await kv.set(`stock_movement:${actualWarehouseId}:${movementId}`, stockMovement);
          console.log(`[Delivery] Stock movement created: ${movementId} for warehouse ${actualWarehouseId}`);

          // Get warehouse name (handle both warehouse records and warehouse users)
          const warehouseName = warehouse.warehouseName || warehouse.name || warehouse.fullName || 'Warehouse';
          
          // Notify warehouse managers
          const allUsers = await kv.getByPrefix('user:');
          const warehouseManagers = allUsers.filter(u => 
            u.id && u.role === 'warehouse_manager' && u.status === 'active'
          );
          
          for (const manager of warehouseManagers) {
            await createNotification(
              manager.id,
              'stock_received',
              'Stock Received at Warehouse',
              `${batch.weight}kg (${batch.gradeQuality || 'Ungraded'}) from batch ${batch.batchId} delivered to ${warehouseName}`,
              {
                batchId: batch.id,
                batchNumber: batch.batchId,
                warehouseId: batch.warehouseId,
                warehouseName: warehouseName,
                weight: batch.weight,
                grade: batch.gradeQuality,
                newStock
              }
            );
          }
          
          // If warehouse is a user (role: warehouse), notify them directly
          if (isWarehouseUser) {
            await createNotification(
              actualWarehouseId,
              'stock_received',
              'Stock Received',
              `${batch.weight}kg (${batch.gradeQuality || 'Ungraded'}) from batch ${batch.batchId} has been delivered`,
              {
                batchId: batch.id,
                batchNumber: batch.batchId,
                weight: batch.weight,
                grade: batch.gradeQuality,
                newStock
              }
            );
          }
          
          // Update batch with correct warehouse ID if it was found by name
          if (actualWarehouseId !== batch.warehouseId) {
            console.log(`[Delivery] Updating batch warehouseId from ${batch.warehouseId} to ${actualWarehouseId}`);
            batch.warehouseId = actualWarehouseId;
            await kv.set(`batch:${batch.id}`, batch);
          }

          console.log(`Stock automatically added to warehouse ${warehouseName}: ${batch.weight}kg (Grade: ${batch.gradeQuality || 'Unspecified'})`);
        }
      } catch (warehouseError) {
        console.error('Error updating warehouse stock:', warehouseError);
        // Don't fail the delivery if warehouse update fails, just log it
      }
    }

    // Notify farmer
    await createNotification(
      batch.farmerId,
      'batch_delivered',
      'Batch Delivered',
      `Batch ${batch.batchId} has been delivered to ${batch.destination} by ${user.fullName}`,
      {
        batchId,
        batchNumber: batch.batchId,
        destination: batch.destination,
        receiverName: assignment.receiverName
      }
    );

    // Notify technician
    await createNotification(
      batch.technicianId,
      'batch_delivered',
      'Batch Delivered',
      `Batch ${batch.batchId} delivered to ${batch.destination}`,
      {
        batchId,
        batchNumber: batch.batchId,
        destination: batch.destination,
        receiverName: assignment.receiverName
      }
    );

    // Notify admin
    const allUsers = await kv.getByPrefix('user:');
    const admins = allUsers.filter(u => u.id && u.role === 'admin');
    for (const admin of admins) {
      await createNotification(
        admin.id,
        'batch_delivered',
        'Batch Delivered',
        `Batch ${batch.batchId} delivered by ${user.fullName}`,
        {
          batchId,
          batchNumber: batch.batchId,
          driverId: userId,
          driverName: user.fullName
        }
      );
    }

    // Create activity
    await createActivity(
      'batch_delivered',
      userId,
      user.fullName,
      user.role,
      `Delivered batch ${batch.batchId} to ${batch.destination}`,
      { 
        batchId,
        batchNumber: batch.batchId,
        destination: batch.destination,
        receiverName: assignment.receiverName
      }
    );

    console.log(`Batch ${batch.batchId} delivered by driver ${user.fullName}`);
    return c.json({ success: true, batch, assignment });
  } catch (error) {
    console.error('Error completing delivery:', error);
    return c.json({ error: 'Internal server error completing delivery' }, 500);
  }
});

// GET - Get User Notifications
app.get("/make-server-86ad68cb/notifications", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');

    // Get all notification IDs for this user
    const notificationLookups = await kv.getByPrefix(`notification_by_user:${userId}:`);
    
    // Fetch the actual notification objects
    const notifications = [];
    for (const lookup of notificationLookups) {
      const notificationId = lookup; // The value is the notification ID
      const notification = await kv.get(`notification:${notificationId}`);
      if (notification) {
        notifications.push(notification);
      }
    }
    
    // Sort by creation date (newest first)
    notifications.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    console.log(`[Notifications] Found ${notifications.length} notifications for user ${userId}`);

    return c.json({ notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return c.json({ error: 'Internal server error fetching notifications' }, 500);
  }
});

// POST - Mark Notification as Read
app.post("/make-server-86ad68cb/notifications/:notificationId/read", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const notificationId = c.req.param('notificationId');

    const notification = await kv.get(`notification:${notificationId}`);
    if (!notification) {
      return c.json({ error: 'Notification not found' }, 404);
    }

    // Verify this notification belongs to the requesting user
    if (notification.userId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    notification.isRead = true;
    notification.readAt = new Date().toISOString();
    await kv.set(`notification:${notificationId}`, notification);

    console.log(`[Notifications] Marked notification ${notificationId} as read for user ${userId}`);

    return c.json({ success: true, notification });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return c.json({ error: 'Internal server error marking notification as read' }, 500);
  }
});

// POST - Check for Overdue Pickups and Auto-reassign
app.post("/make-server-86ad68cb/check-overdue-pickups", authMiddleware, async (c) => {
  try {
    const allAssignments = await kv.getByPrefix('batch_assignment:');
    const now = new Date();
    const overdueAssignments = [];

    for (const assignment of allAssignments) {
      if (assignment.status === 'assigned') {
        const scheduledTime = new Date(assignment.scheduledPickupTime);
        const overdueThreshold = new Date(scheduledTime.getTime() + 30 * 60 * 1000); // 30 minutes grace period
        
        if (now > overdueThreshold) {
          overdueAssignments.push(assignment);
          
          // Cancel current assignment
          assignment.status = 'cancelled';
          assignment.cancelledAt = new Date().toISOString();
          assignment.cancelReason = 'Overdue pickup - Auto-reassigned';
          assignment.updatedAt = new Date().toISOString();
          await kv.set(`batch_assignment:${assignment.batchId}`, assignment);
          
          // Update batch status back to ready_for_shipment
          const batch = await kv.get(`batch:${assignment.batchId}`);
          if (batch) {
            batch.status = 'ready_for_shipment';
            batch.updatedAt = new Date().toISOString();
            await kv.set(`batch:${assignment.batchId}`, batch);
            
            // Notify all available drivers again
            await notifyAvailableDrivers(
              'delivery_available',
              'Delivery Re-available',
              `Batch ${batch.batchId} is now available for pickup at ${batch.pickupLocation} - ${batch.weight}kg to ${batch.destination}`,
              {
                batchId: batch.id,
                batchNumber: batch.batchId,
                pickupLocation: batch.pickupLocation,
                destination: batch.destination,
                weight: batch.weight,
                reassigned: true
              }
            );
            
            // Notify original driver
            await createNotification(
              assignment.driverId,
              'assignment_cancelled',
              'Assignment Cancelled',
              `Your assignment for batch ${batch.batchId} was cancelled due to overdue pickup`,
              {
                batchId: batch.id,
                batchNumber: batch.batchId,
                reason: 'Overdue pickup'
              }
            );
            
            // Create activity
            await createActivity(
              'assignment_auto_cancelled',
              'system',
              'System',
              'system',
              `Auto-cancelled overdue assignment for batch ${batch.batchId} - Re-notified available drivers`,
              { 
                batchId: batch.id,
                batchNumber: batch.batchId,
                originalDriverId: assignment.driverId,
                originalDriverName: assignment.driverName
              }
            );
          }
        }
      }
    }

    console.log(`Checked overdue pickups: ${overdueAssignments.length} assignments auto-reassigned`);
    return c.json({ 
      success: true, 
      overdueCount: overdueAssignments.length,
      overdueAssignments 
    });
  } catch (error) {
    console.error('Error checking overdue pickups:', error);
    return c.json({ error: 'Internal server error checking overdue pickups' }, 500);
  }
});

// POST - Cancel Batch Assignment (Admin or Driver)
app.post("/make-server-86ad68cb/batches/:batchId/cancel-assignment", authMiddleware, async (c) => {
  try {
    const batchId = c.req.param('batchId');
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { reason } = body;

    const batch = await kv.get(`batch:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    const assignment = await kv.get(`batch_assignment:${batchId}`);
    if (!assignment) {
      return c.json({ error: 'No assignment found for this batch' }, 404);
    }

    // Check authorization
    if (user.role !== 'admin' && assignment.driverId !== userId) {
      return c.json({ 
        error: 'Unauthorized',
        message: 'Only the assigned driver or admin can cancel this assignment'
      }, 403);
    }

    if (assignment.status === 'picked_up' || assignment.status === 'delivered') {
      return c.json({ 
        error: 'Cannot cancel',
        message: 'Cannot cancel an assignment that is already picked up or delivered'
      }, 400);
    }

    // Cancel assignment
    assignment.status = 'cancelled';
    assignment.cancelledAt = new Date().toISOString();
    assignment.cancelledBy = userId;
    assignment.cancelReason = reason?.trim() || 'No reason provided';
    assignment.updatedAt = new Date().toISOString();
    await kv.set(`batch_assignment:${batchId}`, assignment);

    // Update batch status
    batch.status = 'ready_for_shipment';
    batch.updatedAt = new Date().toISOString();
    await kv.set(`batch:${batchId}`, batch);

    // Notify all available drivers
    await notifyAvailableDrivers(
      'delivery_available',
      'Delivery Available',
      `Batch ${batch.batchId} is now available for pickup at ${batch.pickupLocation} - ${batch.weight}kg to ${batch.destination}`,
      {
        batchId: batch.id,
        batchNumber: batch.batchId,
        pickupLocation: batch.pickupLocation,
        destination: batch.destination,
        weight: batch.weight,
        reassigned: true
      }
    );

    // Create activity
    await createActivity(
      'assignment_cancelled',
      userId,
      user.fullName,
      user.role,
      `Cancelled assignment for batch ${batch.batchId} - Reason: ${assignment.cancelReason}`,
      { 
        batchId,
        batchNumber: batch.batchId,
        originalDriverId: assignment.driverId,
        originalDriverName: assignment.driverName,
        reason: assignment.cancelReason
      }
    );

    console.log(`Assignment cancelled for batch ${batch.batchId} by ${user.fullName}`);
    return c.json({ success: true, assignment, batch });
  } catch (error) {
    console.error('Error cancelling assignment:', error);
    return c.json({ error: 'Internal server error cancelling assignment' }, 500);
  }
});

// GET - Get Single Batch Details
app.get("/make-server-86ad68cb/batches/:batchId", authMiddleware, async (c) => {
  try {
    const batchId = c.req.param('batchId');
    const userId = c.get('userId');
    const user = c.get('user');

    const batch = await kv.get(`batch:${batchId}`);
    if (!batch) {
      return c.json({ error: 'Batch not found' }, 404);
    }

    // Check authorization
    if (user.role === 'farmer' && batch.farmerId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }
    if (user.role === 'technician' && batch.technicianId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    // Get assignment if exists
    const assignment = await kv.get(`batch_assignment:${batchId}`);
    
    // Get procurement request
    const procurementRequest = await kv.get(`procurement_request:${batch.procurementRequestId}`);

    return c.json({ 
      batch: {
        ...batch,
        assignment: assignment || null,
        procurementRequest: procurementRequest || null
      }
    });
  } catch (error) {
    console.error('Error fetching batch details:', error);
    return c.json({ error: 'Internal server error fetching batch details' }, 500);
  }
});

// ==================== WAREHOUSE MANAGEMENT ENDPOINTS ====================

// POST - Create Warehouse (Warehouse Manager only)
app.post("/make-server-86ad68cb/warehouses", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { warehouseName, address, city, district, state, country, maxCapacityKg } = body;

    // Validate required fields
    const missingFields = [];
    if (!warehouseName) missingFields.push('warehouseName');
    if (!address) missingFields.push('address');
    if (!city) missingFields.push('city');
    if (!district) missingFields.push('district');
    if (!state) missingFields.push('state');
    if (!country) missingFields.push('country');
    if (!maxCapacityKg) missingFields.push('maxCapacityKg');

    if (missingFields.length > 0) {
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    const warehouseId = generateId();
    const warehouse = {
      id: warehouseId,
      warehouseName: warehouseName.trim(),
      address: address.trim(),
      city: city.trim(),
      district: district.trim(),
      state: state.trim(),
      country: country.trim(),
      maxCapacityKg: parseFloat(maxCapacityKg),
      currentStockKg: 0,
      // Quality grade segregation
      gradeAStockKg: 0,
      gradeBStockKg: 0,
      gradeCStockKg: 0,
      createdBy: userId,
      createdByName: user.fullName,
      status: 'active', // active, inactive
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`warehouse:${warehouseId}`, warehouse);
    
    // Create activity
    await createActivity(
      'warehouse_created',
      userId,
      user.fullName,
      user.role,
      `Created warehouse: ${warehouseName} in ${city}, ${state}`,
      {
        warehouseId,
        warehouseName,
        location: `${city}, ${state}`,
        maxCapacityKg
      }
    );

    console.log(`Warehouse created: ${warehouseId} by ${user.fullName}`);
    return c.json({ success: true, warehouse });
  } catch (error) {
    console.error('Error creating warehouse:', error);
    return c.json({ error: 'Internal server error creating warehouse' }, 500);
  }
});

// GET - Get All Warehouses (Only warehouse records created by warehouse managers)
app.get("/make-server-86ad68cb/warehouses", authMiddleware, async (c) => {
  try {
    // Fetch ONLY warehouse records created by warehouse managers
    // DO NOT include legacy user accounts with role "warehouse"
    const warehouseRecords = await kv.getByPrefix('warehouse:');
    
    console.log(`[Warehouses] Total warehouse records in DB: ${warehouseRecords.length}`);
    console.log(`[Warehouses] Raw warehouse data:`, warehouseRecords.map(wh => ({
      id: wh.id,
      name: wh.name || wh.warehouseName,
      status: wh.status,
      city: wh.city
    })));
    
    // Filter to only include active warehouses (status === 'active' or status is undefined/null)
    const activeWarehouses = warehouseRecords.filter(wh => {
      // Include if status is 'active' OR if status field doesn't exist (for backwards compatibility)
      const isActive = wh.status === 'active' || !wh.status;
      if (!isActive) {
        console.log(`[Warehouses] Filtering out warehouse ${wh.id} with status: ${wh.status}`);
      }
      return isActive;
    });
    console.log(`[Warehouses] Active warehouses: ${activeWarehouses.length}`);
    
    const warehouses = activeWarehouses.map(wh => ({
      id: wh.id,
      warehouseId: wh.id,
      warehouseName: wh.name || wh.warehouseName || 'Unnamed Warehouse',
      warehouseCode: wh.warehouseCode || wh.code || '',
      address: wh.address || wh.fullAddress || '',
      fullAddress: wh.fullAddress || wh.address || '',
      city: wh.city || '',
      district: wh.district || '',
      state: wh.state || '',
      country: wh.country || '',
      maxCapacityKg: wh.capacity || wh.maxCapacityKg || 0,
      currentStockKg: wh.currentStock || wh.currentStockKg || 0,
      gradeAStockKg: wh.gradeAStockKg || 0,
      gradeBStockKg: wh.gradeBStockKg || 0,
      gradeCStockKg: wh.gradeCStockKg || 0,
      managerId: wh.managerId || '',
      managerName: wh.managerName || '',
      managerEmail: wh.managerEmail || '',
      status: wh.status || 'active',
      createdAt: wh.createdAt,
      updatedAt: wh.updatedAt || wh.createdAt,
      source: 'warehouse_record'
    }));
    
    // Sort by creation date (newest first)
    warehouses.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    console.log(`[Warehouses] Returning ${warehouses.length} active warehouses to client`);
    console.log(`[Warehouses] Warehouse names:`, warehouses.map(w => w.warehouseName));
    return c.json({ warehouses });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    return c.json({ error: 'Internal server error fetching warehouses' }, 500);
  }
});

// GET - Get Single Warehouse Details
app.get("/make-server-86ad68cb/warehouses/:id", authMiddleware, async (c) => {
  try {
    const warehouseId = c.req.param('id');
    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    // Get stock movements for this warehouse
    const stockMovements = await kv.getByPrefix(`stock_movement:${warehouseId}:`);
    stockMovements.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return c.json({ 
      warehouse,
      stockMovements: stockMovements.slice(0, 50) // Latest 50 movements
    });
  } catch (error) {
    console.error('Error fetching warehouse details:', error);
    return c.json({ error: 'Internal server error fetching warehouse details' }, 500);
  }
});

// PUT - Update Warehouse (Warehouse Manager only)
app.put("/make-server-86ad68cb/warehouses/:id", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const warehouseId = c.req.param('id');
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { warehouseName, address, city, district, state, country, maxCapacityKg, status } = body;

    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    // Update fields
    if (warehouseName) warehouse.warehouseName = warehouseName.trim();
    if (address) warehouse.address = address.trim();
    if (city) warehouse.city = city.trim();
    if (district) warehouse.district = district.trim();
    if (state) warehouse.state = state.trim();
    if (country) warehouse.country = country.trim();
    if (maxCapacityKg) warehouse.maxCapacityKg = parseFloat(maxCapacityKg);
    if (status) warehouse.status = status;

    warehouse.updatedAt = new Date().toISOString();

    await kv.set(`warehouse:${warehouseId}`, warehouse);

    // Create activity
    await createActivity(
      'warehouse_updated',
      userId,
      user.fullName,
      user.role,
      `Updated warehouse: ${warehouse.warehouseName}`,
      { warehouseId, warehouseName: warehouse.warehouseName }
    );

    console.log(`Warehouse ${warehouseId} updated by ${user.fullName}`);
    return c.json({ success: true, warehouse });
  } catch (error) {
    console.error('Error updating warehouse:', error);
    return c.json({ error: 'Internal server error updating warehouse' }, 500);
  }
});

// DELETE - Delete Warehouse (Warehouse Manager only)
app.delete("/make-server-86ad68cb/warehouses/:id", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const warehouseId = c.req.param('id');
    const userId = c.get('userId');
    const user = c.get('user');

    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    // Check if warehouse has stock
    if (warehouse.currentStockKg > 0) {
      return c.json({ 
        error: 'Cannot delete warehouse with stock',
        message: `This warehouse has ${warehouse.currentStockKg}kg of stock. Please clear stock before deleting.`
      }, 400);
    }

    await kv.del(`warehouse:${warehouseId}`);

    // Create activity
    await createActivity(
      'warehouse_deleted',
      userId,
      user.fullName,
      user.role,
      `Deleted warehouse: ${warehouse.warehouseName}`,
      { warehouseId, warehouseName: warehouse.warehouseName }
    );

    console.log(`Warehouse ${warehouseId} deleted by ${user.fullName}`);
    return c.json({ success: true, message: 'Warehouse deleted successfully' });
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    return c.json({ error: 'Internal server error deleting warehouse' }, 500);
  }
});

// POST - Record Stock In (when batch is delivered to warehouse)
app.post("/make-server-86ad68cb/stock/in", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { warehouseId, batchId, weightKg, notes, qualityGrade } = body;

    if (!warehouseId || !weightKg) {
      return c.json({ 
        error: 'Missing required fields',
        message: 'Warehouse ID and weight are required'
      }, 400);
    }

    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    const weight = parseFloat(weightKg);
    const newStock = warehouse.currentStockKg + weight;

    // Check capacity
    if (newStock > warehouse.maxCapacityKg) {
      return c.json({ 
        error: 'Warehouse capacity exceeded',
        message: `Adding ${weight}kg would exceed warehouse capacity of ${warehouse.maxCapacityKg}kg`
      }, 400);
    }

    // Determine quality grade from batch if not provided
    let grade = qualityGrade;
    if (batchId && !grade) {
      const batch = await kv.get(`batch:${batchId}`);
      if (batch && batch.gradeQuality) {
        grade = batch.gradeQuality;
      }
    }

    // Update warehouse stock (total and by grade)
    warehouse.currentStockKg = newStock;
    if (grade === 'A') {
      warehouse.gradeAStockKg = (warehouse.gradeAStockKg || 0) + weight;
    } else if (grade === 'B') {
      warehouse.gradeBStockKg = (warehouse.gradeBStockKg || 0) + weight;
    } else if (grade === 'C') {
      warehouse.gradeCStockKg = (warehouse.gradeCStockKg || 0) + weight;
    }
    warehouse.updatedAt = new Date().toISOString();
    await kv.set(`warehouse:${warehouseId}`, warehouse);

    // Record stock movement
    const movementId = generateId();
    const stockMovement = {
      id: movementId,
      warehouseId,
      warehouseName: warehouse.warehouseName,
      type: 'in',
      weightKg: weight,
      qualityGrade: grade || 'Not specified',
      batchId: batchId || null,
      notes: notes?.trim() || '',
      recordedBy: userId,
      recordedByName: user.fullName,
      timestamp: new Date().toISOString(),
      balanceAfter: newStock
    };

    await kv.set(`stock_movement:${warehouseId}:${movementId}`, stockMovement);

    // If linked to batch, update batch status
    if (batchId) {
      const batch = await kv.get(`batch:${batchId}`);
      if (batch) {
        batch.status = 'delivered_to_warehouse';
        batch.warehouseId = warehouseId;
        batch.warehouseName = warehouse.warehouseName;
        batch.deliveredAt = new Date().toISOString();
        batch.updatedAt = new Date().toISOString();
        await kv.set(`batch:${batchId}`, batch);
      }
    }

    // Create activity
    await createActivity(
      'stock_in',
      userId,
      user.fullName,
      user.role,
      `Stock in: ${weight}kg added to ${warehouse.warehouseName}`,
      {
        warehouseId,
        warehouseName: warehouse.warehouseName,
        weightKg: weight,
        batchId,
        newBalance: newStock
      }
    );

    console.log(`Stock in: ${weight}kg to warehouse ${warehouseId} by ${user.fullName}`);
    return c.json({ success: true, stockMovement, warehouse });
  } catch (error) {
    console.error('Error recording stock in:', error);
    return c.json({ error: 'Internal server error recording stock in' }, 500);
  }
});

// POST - Record Stock Out
app.post("/make-server-86ad68cb/stock/out", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();
    const { warehouseId, weightKg, destination, notes, qualityGrade } = body;

    if (!warehouseId || !weightKg || !destination) {
      return c.json({ 
        error: 'Missing required fields',
        message: 'Warehouse ID, weight, and destination are required'
      }, 400);
    }

    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    const weight = parseFloat(weightKg);

    // Check if enough stock (overall)
    if (warehouse.currentStockKg < weight) {
      return c.json({ 
        error: 'Insufficient stock',
        message: `Warehouse only has ${warehouse.currentStockKg}kg in stock`
      }, 400);
    }

    // If quality grade specified, check grade-specific stock
    if (qualityGrade) {
      const gradeKey = `grade${qualityGrade}StockKg`;
      const gradeStock = warehouse[gradeKey] || 0;
      if (gradeStock < weight) {
        return c.json({ 
          error: 'Insufficient grade stock',
          message: `Warehouse only has ${gradeStock}kg of Grade ${qualityGrade} in stock`
        }, 400);
      }
      // Deduct from specific grade
      warehouse[gradeKey] = gradeStock - weight;
    }

    // Update warehouse stock
    warehouse.currentStockKg -= weight;
    warehouse.updatedAt = new Date().toISOString();
    await kv.set(`warehouse:${warehouseId}`, warehouse);

    // Record stock movement
    const movementId = generateId();
    const stockMovement = {
      id: movementId,
      warehouseId,
      warehouseName: warehouse.warehouseName,
      type: 'out',
      weightKg: weight,
      qualityGrade: qualityGrade || 'Not specified',
      destination: destination.trim(),
      notes: notes?.trim() || '',
      recordedBy: userId,
      recordedByName: user.fullName,
      timestamp: new Date().toISOString(),
      balanceAfter: warehouse.currentStockKg
    };

    await kv.set(`stock_movement:${warehouseId}:${movementId}`, stockMovement);

    // Create activity
    await createActivity(
      'stock_out',
      userId,
      user.fullName,
      user.role,
      `Stock out: ${weight}kg removed from ${warehouse.warehouseName} to ${destination}`,
      {
        warehouseId,
        warehouseName: warehouse.warehouseName,
        weightKg: weight,
        destination,
        newBalance: warehouse.currentStockKg
      }
    );

    console.log(`Stock out: ${weight}kg from warehouse ${warehouseId} by ${user.fullName}`);
    return c.json({ success: true, stockMovement, warehouse });
  } catch (error) {
    console.error('Error recording stock out:', error);
    return c.json({ error: 'Internal server error recording stock out' }, 500);
  }
});

// GET - Get All Stock Movements
app.get("/make-server-86ad68cb/stock/movements", authMiddleware, async (c) => {
  try {
    const allMovements = await kv.getByPrefix('stock_movement:');
    
    // Sort by timestamp (newest first)
    allMovements.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return c.json({ movements: allMovements });
  } catch (error) {
    console.error('Error fetching stock movements:', error);
    return c.json({ error: 'Internal server error fetching stock movements' }, 500);
  }
});

// GET - Get Warehouse Stock Report
app.get("/make-server-86ad68cb/warehouses/:id/stock-report", authMiddleware, async (c) => {
  try {
    const warehouseId = c.req.param('id');
    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    // Get all stock movements
    const movements = await kv.getByPrefix(`stock_movement:${warehouseId}:`);
    
    // Calculate statistics
    const totalIn = movements
      .filter(m => m.type === 'in')
      .reduce((sum, m) => sum + m.weightKg, 0);
    
    const totalOut = movements
      .filter(m => m.type === 'out')
      .reduce((sum, m) => sum + m.weightKg, 0);

    const utilizationPercent = (warehouse.currentStockKg / warehouse.maxCapacityKg) * 100;

    const report = {
      warehouse: {
        id: warehouse.id,
        name: warehouse.warehouseName,
        location: `${warehouse.city}, ${warehouse.state}`,
        currentStockKg: warehouse.currentStockKg,
        maxCapacityKg: warehouse.maxCapacityKg,
        availableCapacityKg: warehouse.maxCapacityKg - warehouse.currentStockKg,
        utilizationPercent: utilizationPercent.toFixed(2),
        status: warehouse.status,
        gradeAStockKg: warehouse.gradeAStockKg || 0,
        gradeBStockKg: warehouse.gradeBStockKg || 0,
        gradeCStockKg: warehouse.gradeCStockKg || 0
      },
      statistics: {
        totalStockIn: totalIn,
        totalStockOut: totalOut,
        totalMovements: movements.length,
        stockInMovements: movements.filter(m => m.type === 'in').length,
        stockOutMovements: movements.filter(m => m.type === 'out').length
      },
      recentMovements: movements.slice(0, 20) // Latest 20
    };

    return c.json({ report });
  } catch (error) {
    console.error('Error generating stock report:', error);
    return c.json({ error: 'Internal server error generating report' }, 500);
  }
});

// GET - Get All Deliveries (for Warehouse Manager dashboard)
app.get("/make-server-86ad68cb/deliveries/all", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    // Only warehouse managers and admins can view all deliveries
    if (user.role !== 'warehouse_manager' && user.role !== 'admin') {
      return c.json({ error: 'Forbidden - Warehouse Manager or Admin access required' }, 403);
    }

    // Get all batches (which represent deliveries)
    const allBatches = await kv.getByPrefix('batch:');
    
    // Get assignments for each batch
    const enrichedBatches = await Promise.all(
      allBatches.map(async (batch) => {
        const assignment = await kv.get(`batch_assignment:${batch.id}`);
        return {
          ...batch,
          assignment: assignment || null
        };
      })
    );

    // Sort by creation date (newest first)
    enrichedBatches.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ deliveries: enrichedBatches });
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    return c.json({ error: 'Internal server error fetching deliveries' }, 500);
  }
});

// GET - Get Warehouse Dashboard Summary
app.get("/make-server-86ad68cb/warehouse/dashboard", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const warehouses = await kv.getByPrefix('warehouse:');
    const allMovements = await kv.getByPrefix('stock_movement:');
    const allBatches = await kv.getByPrefix('batch:');

    // Calculate totals
    const totalWarehouses = warehouses.length;
    const totalCapacity = warehouses.reduce((sum, w) => sum + w.maxCapacityKg, 0);
    const totalCurrentStock = warehouses.reduce((sum, w) => sum + w.currentStockKg, 0);
    const totalAvailableCapacity = totalCapacity - totalCurrentStock;

    // Calculate total stock by quality grade
    const totalGradeA = warehouses.reduce((sum, w) => sum + (w.gradeAStockKg || 0), 0);
    const totalGradeB = warehouses.reduce((sum, w) => sum + (w.gradeBStockKg || 0), 0);
    const totalGradeC = warehouses.reduce((sum, w) => sum + (w.gradeCStockKg || 0), 0);

    // Pending deliveries (batches in transit)
    const pendingDeliveries = allBatches.filter(b => 
      b.status === 'in_transit' || b.status === 'picked_up'
    ).length;

    // Recent movements
    const recentMovements = allMovements
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    const summary = {
      totalWarehouses,
      activeWarehouses: warehouses.filter(w => w.status === 'active').length,
      totalCapacityKg: totalCapacity,
      totalCurrentStockKg: totalCurrentStock,
      totalAvailableCapacityKg: totalAvailableCapacity,
      utilizationPercent: totalCapacity > 0 ? ((totalCurrentStock / totalCapacity) * 100).toFixed(2) : 0,
      totalGradeAStockKg: totalGradeA,
      totalGradeBStockKg: totalGradeB,
      totalGradeCStockKg: totalGradeC,
      pendingDeliveries,
      totalMovementsToday: allMovements.filter(m => {
        const today = new Date().toDateString();
        const movementDate = new Date(m.timestamp).toDateString();
        return today === movementDate;
      }).length,
      recentMovements,
      warehouses: warehouses.map(w => ({
        id: w.id,
        name: w.warehouseName,
        location: `${w.city}, ${w.state}`,
        currentStockKg: w.currentStockKg,
        maxCapacityKg: w.maxCapacityKg,
        utilizationPercent: ((w.currentStockKg / w.maxCapacityKg) * 100).toFixed(2),
        status: w.status,
        gradeAStockKg: w.gradeAStockKg || 0,
        gradeBStockKg: w.gradeBStockKg || 0,
        gradeCStockKg: w.gradeCStockKg || 0
      }))
    };

    return c.json({ summary });
  } catch (error) {
    console.error('Error fetching warehouse dashboard:', error);
    return c.json({ error: 'Internal server error fetching dashboard data' }, 500);
  }
});

// ==================== SINGLE WAREHOUSE MANAGER ENDPOINTS ====================

// GET - Get My Warehouse Details (for logged-in warehouse manager)
app.get("/make-server-86ad68cb/warehouse/my-warehouse", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    // For warehouse managers, their userId is their warehouseId
    // They register as warehouses and become users with warehouse details
    
    // Get current stock (use Kg version first, fallback to regular)
    const currentStock = user.currentStockKg || user.currentStock || 0;
    const gradeAStock = user.gradeAStockKg || user.gradeAStock || 0;
    const gradeBStock = user.gradeBStockKg || user.gradeBStock || 0;
    const gradeCStock = user.gradeCStockKg || user.gradeCStock || 0;
    
    console.log(`[My Warehouse] ${user.warehouseName || user.name}: Stock=${currentStock}kg, A=${gradeAStock}kg, B=${gradeBStock}kg, C=${gradeCStock}kg`);
    
    const warehouse = {
      id: user.id,
      warehouseName: user.warehouseName || user.name,
      managerName: user.managerName || user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      zipCode: user.zipCode || '',
      capacity: user.capacity || 0,
      currentStock: currentStock,
      currentStockKg: currentStock,
      gradeAStock: gradeAStock,
      gradeBStock: gradeBStock,
      gradeCStock: gradeCStock,
      gradeAStockKg: gradeAStock,
      gradeBStockKg: gradeBStock,
      gradeCStockKg: gradeCStock,
      warehouseType: user.warehouseType || 'storage',
      facilities: user.facilities || '',
      certifications: user.certifications || '',
      status: user.status || 'active',
      createdAt: user.createdAt
    };

    return c.json({ warehouse });
  } catch (error) {
    console.error('Error fetching warehouse details:', error);
    return c.json({ error: 'Internal server error fetching warehouse details' }, 500);
  }
});

// GET - Get My Warehouse Statistics
app.get("/make-server-86ad68cb/warehouse/my-stats", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const warehouseId = user.id;

    // Get all stock movements for this warehouse
    const allMovements = await kv.getByPrefix('stock_movement:');
    const myMovements = allMovements.filter(m => m.warehouseId === warehouseId);

    // Get all deliveries to this warehouse
    const allBatches = await kv.getByPrefix('batch:');
    const myDeliveries = allBatches.filter(b => 
      b.destination === user.warehouseName || 
      b.status === 'delivered_to_warehouse' && b.warehouseId === warehouseId
    );

    const pendingDeliveries = allBatches.filter(b => 
      (b.destination === user.warehouseName || b.warehouseId === warehouseId) &&
      (b.status === 'in_transit' || b.status === 'picked_up')
    ).length;

    // Calculate totals
    const totalStockIn = myMovements
      .filter(m => m.type === 'in')
      .reduce((sum, m) => sum + m.weightKg, 0);

    const totalStockOut = myMovements
      .filter(m => m.type === 'out')
      .reduce((sum, m) => sum + m.weightKg, 0);

    // Calculate today's movements
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const movementsToday = myMovements.filter(m => 
      new Date(m.timestamp) >= today
    ).length;

    // Calculate average daily movement (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentMovements = myMovements.filter(m => 
      new Date(m.timestamp) >= thirtyDaysAgo
    );
    const averageDailyMovement = Math.round(recentMovements.length / 30);

    const stats = {
      totalDeliveriesReceived: myDeliveries.filter(d => d.status === 'delivered_to_warehouse').length,
      totalStockIn,
      totalStockOut,
      currentUtilization: user.capacity > 0 ? ((user.currentStock / user.capacity) * 100) : 0,
      movementsToday,
      pendingDeliveries,
      averageDailyMovement
    };

    return c.json({ stats });
  } catch (error) {
    console.error('Error fetching warehouse stats:', error);
    return c.json({ error: 'Internal server error fetching warehouse statistics' }, 500);
  }
});

// GET - Get My Warehouse Stock Movements
app.get("/make-server-86ad68cb/warehouse/my-movements", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const warehouseId = user.id;

    const allMovements = await kv.getByPrefix('stock_movement:');
    const myMovements = allMovements
      .filter(m => m.warehouseId === warehouseId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return c.json({ movements: myMovements });
  } catch (error) {
    console.error('Error fetching warehouse movements:', error);
    return c.json({ error: 'Internal server error fetching stock movements' }, 500);
  }
});

// GET - Get My Warehouse Incoming Deliveries
app.get("/make-server-86ad68cb/warehouse/my-deliveries", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const warehouseId = user.id;

    const allBatches = await kv.getByPrefix('batch:');
    const allAssignments = await kv.getByPrefix('assignment:');
    
    // Get deliveries destined for this warehouse
    const myDeliveries = allBatches
      .filter(b => 
        b.destination === user.warehouseName || 
        b.warehouseId === warehouseId
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(batch => {
        const assignment = allAssignments.find(a => a.batchId === batch.id);
        return {
          id: batch.id,
          batchId: batch.id,
          farmerId: batch.farmerId,
          farmerName: batch.farmerName,
          technicianId: batch.technicianId,
          technicianName: batch.technicianName,
          weight: batch.weight,
          status: batch.status,
          pickupLocation: batch.pickupLocation,
          destination: batch.destination,
          procurementRequestId: batch.procurementRequestId,
          assignment,
          createdAt: batch.createdAt
        };
      });

    return c.json({ deliveries: myDeliveries });
  } catch (error) {
    console.error('Error fetching warehouse deliveries:', error);
    return c.json({ error: 'Internal server error fetching deliveries' }, 500);
  }
});

// PUT - Update My Warehouse Details
app.put("/make-server-86ad68cb/warehouse/update-warehouse", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    
    // Get the warehouse using the warehouseId from user
    const warehouseId = user.warehouseId;
    if (!warehouseId) {
      return c.json({ error: 'No warehouse associated with this account' }, 404);
    }

    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }

    // Validate and update allowed fields
    const allowedUpdates = [
      'name',
      'capacity',
      'warehouseType',
      'facilities',
      'certifications',
      'address',
      'city',
      'state',
      'zipCode'
    ];

    const updates: any = {};
    for (const field of allowedUpdates) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    // Validate capacity if provided
    if (updates.capacity !== undefined) {
      const capacity = Number(updates.capacity);
      if (isNaN(capacity) || capacity <= 0) {
        return c.json({ error: 'Invalid capacity value' }, 400);
      }
      
      // Check if new capacity is less than current stock
      const currentStock = warehouse.currentStock || 0;
      if (capacity < currentStock) {
        return c.json({ 
          error: `Capacity cannot be less than current stock (${currentStock} kg)` 
        }, 400);
      }
      updates.capacity = capacity;
    }

    // Update warehouse
    const updatedWarehouse = {
      ...warehouse,
      ...updates,
      fullAddress: updates.address && updates.city && updates.state ? 
        `${updates.address}, ${updates.city}, ${updates.state} ${updates.zipCode || ''}`.trim() :
        warehouse.fullAddress,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`warehouse:${warehouseId}`, updatedWarehouse);

    console.log(`Warehouse ${warehouseId} updated by ${user.email}`);

    return c.json({ 
      success: true,
      message: 'Warehouse details updated successfully',
      warehouse: updatedWarehouse
    });
  } catch (error) {
    console.error('Error updating warehouse:', error);
    return c.json({ error: 'Internal server error updating warehouse' }, 500);
  }
});

// POST - Record Stock In (for warehouse manager)
app.post("/make-server-86ad68cb/warehouse/stock-in", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const warehouseId = user.id;
    const body = await c.req.json();
    const { batchId, weightKg, qualityGrade, notes } = body;

    if (!weightKg || weightKg <= 0) {
      return c.json({ error: 'Invalid weight' }, 400);
    }

    const weight = Number(weightKg);

    // Check if warehouse has capacity
    const availableCapacity = user.capacity - (user.currentStock || 0);
    if (weight > availableCapacity) {
      return c.json({ 
        error: 'Insufficient capacity',
        message: `Only ${availableCapacity} kg available. Requested: ${weight} kg`
      }, 400);
    }

    // Update warehouse stock
    const updatedStock = (user.currentStock || 0) + weight;
    
    // Update grade-specific stock
    let gradeAStock = user.gradeAStock || 0;
    let gradeBStock = user.gradeBStock || 0;
    let gradeCStock = user.gradeCStock || 0;

    if (qualityGrade === 'A') {
      gradeAStock += weight;
    } else if (qualityGrade === 'B') {
      gradeBStock += weight;
    } else if (qualityGrade === 'C') {
      gradeCStock += weight;
    }

    user.currentStock = updatedStock;
    user.gradeAStock = gradeAStock;
    user.gradeBStock = gradeBStock;
    user.gradeCStock = gradeCStock;

    await kv.set(`user:${warehouseId}`, user);

    // Record stock movement
    const movementId = generateId();
    const movement = {
      id: movementId,
      warehouseId,
      warehouseName: user.warehouseName || user.name,
      type: 'in',
      weightKg: weight,
      batchId: batchId || '',
      qualityGrade: qualityGrade || 'Not specified',
      notes: notes || '',
      recordedBy: user.id,
      recordedByName: user.name,
      timestamp: new Date().toISOString(),
      balanceAfter: updatedStock
    };

    await kv.set(`stock_movement:${movementId}`, movement);

    return c.json({ 
      success: true, 
      message: 'Stock received successfully',
      currentStock: updatedStock
    });
  } catch (error) {
    console.error('Error recording stock in:', error);
    return c.json({ error: 'Internal server error recording stock in' }, 500);
  }
});

// POST - Record Stock Out (for warehouse manager)
app.post("/make-server-86ad68cb/warehouse/stock-out", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const warehouseId = user.id;
    const body = await c.req.json();
    const { weightKg, qualityGrade, destination, notes } = body;

    if (!weightKg || weightKg <= 0) {
      return c.json({ error: 'Invalid weight' }, 400);
    }

    if (!destination) {
      return c.json({ error: 'Destination is required' }, 400);
    }

    const weight = Number(weightKg);

    // Check if warehouse has enough stock
    if (weight > (user.currentStock || 0)) {
      return c.json({ 
        error: 'Insufficient stock',
        message: `Only ${user.currentStock || 0} kg available. Requested: ${weight} kg`
      }, 400);
    }

    // Check if enough stock of the specified grade
    let gradeAStock = user.gradeAStock || 0;
    let gradeBStock = user.gradeBStock || 0;
    let gradeCStock = user.gradeCStock || 0;

    if (qualityGrade === 'A' && weight > gradeAStock) {
      return c.json({ 
        error: 'Insufficient Grade A stock',
        message: `Only ${gradeAStock} kg of Grade A available`
      }, 400);
    } else if (qualityGrade === 'B' && weight > gradeBStock) {
      return c.json({ 
        error: 'Insufficient Grade B stock',
        message: `Only ${gradeBStock} kg of Grade B available`
      }, 400);
    } else if (qualityGrade === 'C' && weight > gradeCStock) {
      return c.json({ 
        error: 'Insufficient Grade C stock',
        message: `Only ${gradeCStock} kg of Grade C available`
      }, 400);
    }

    // Update warehouse stock
    const updatedStock = (user.currentStock || 0) - weight;
    
    // Update grade-specific stock
    if (qualityGrade === 'A') {
      gradeAStock -= weight;
    } else if (qualityGrade === 'B') {
      gradeBStock -= weight;
    } else if (qualityGrade === 'C') {
      gradeCStock -= weight;
    }

    user.currentStock = updatedStock;
    user.gradeAStock = gradeAStock;
    user.gradeBStock = gradeBStock;
    user.gradeCStock = gradeCStock;

    await kv.set(`user:${warehouseId}`, user);

    // Record stock movement
    const movementId = generateId();
    const movement = {
      id: movementId,
      warehouseId,
      warehouseName: user.warehouseName || user.name,
      type: 'out',
      weightKg: weight,
      qualityGrade: qualityGrade || 'Not specified',
      destination: destination,
      notes: notes || '',
      recordedBy: user.id,
      recordedByName: user.name,
      timestamp: new Date().toISOString(),
      balanceAfter: updatedStock
    };

    await kv.set(`stock_movement:${movementId}`, movement);

    return c.json({ 
      success: true, 
      message: 'Stock dispatched successfully',
      currentStock: updatedStock
    });
  } catch (error) {
    console.error('Error recording stock out:', error);
    return c.json({ error: 'Internal server error recording stock out' }, 500);
  }
});

// ==================== WAREHOUSE MANAGER - WAREHOUSE CREATION ====================

// GET - Get warehouses managed by this warehouse manager
app.get("/make-server-86ad68cb/warehouse-manager/warehouses", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const managerId = user.id;

    console.log(`[Warehouse Manager] Fetching warehouses for manager: ${user.email}`);

    // Get all users with role 'warehouse' that have this manager as their parent
    const allUsers = await kv.getByPrefix('user:');
    const managedWarehouses = allUsers.filter(u => 
      u.role === 'warehouse' && u.parentManagerId === managerId
    );

    console.log(`[Warehouse Manager] Found ${managedWarehouses.length} warehouses`);

    const warehouses = managedWarehouses.map(wh => ({
      id: wh.id,
      warehouseName: wh.warehouseName || wh.name,
      email: wh.email,
      phoneNumber: wh.phoneNumber || '',
      address: wh.address || '',
      city: wh.city || '',
      state: wh.state || '',
      zipCode: wh.zipCode || '',
      capacity: wh.capacity || 0,
      currentStock: wh.currentStock || 0,
      warehouseType: wh.warehouseType || 'storage',
      status: wh.status || 'active',
      createdAt: wh.createdAt
    }));

    return c.json({ warehouses });
  } catch (error) {
    console.error('Error fetching managed warehouses:', error);
    return c.json({ error: 'Internal server error fetching managed warehouses' }, 500);
  }
});

// GET - Get aggregated data from all managed warehouses
app.get("/make-server-86ad68cb/warehouse-manager/aggregated-data", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const managerId = user.id;

    console.log(`[Warehouse Manager] Fetching aggregated data for manager: ${user.email}`);

    // Get all warehouses managed by this warehouse manager
    const allUsers = await kv.getByPrefix('user:');
    const managedWarehouses = allUsers.filter(u => 
      u.role === 'warehouse' && u.parentManagerId === managerId
    );

    console.log(`[Warehouse Manager] Found ${managedWarehouses.length} warehouses to aggregate`);

    // Aggregate stock data
    let totalStock = 0;
    let totalCapacity = 0;
    let gradeAStock = 0;
    let gradeBStock = 0;
    let gradeCStock = 0;

    managedWarehouses.forEach(wh => {
      totalStock += wh.currentStock || wh.currentStockKg || 0;
      totalCapacity += wh.capacity || wh.maxCapacityKg || 0;
      gradeAStock += wh.gradeAStock || wh.gradeAStockKg || 0;
      gradeBStock += wh.gradeBStock || wh.gradeBStockKg || 0;
      gradeCStock += wh.gradeCStock || wh.gradeCStockKg || 0;
    });

    // Get all stock movements from all managed warehouses
    const allMovements = await kv.getByPrefix('stock_movement:');
    const managedWarehouseIds = managedWarehouses.map(wh => wh.id);
    const movements = allMovements.filter(m => 
      managedWarehouseIds.includes(m.warehouseId) || 
      managedWarehouseIds.includes(m.warehouseUserId)
    );

    // Calculate stock in/out totals
    const totalStockIn = movements
      .filter(m => m.type === 'in')
      .reduce((sum, m) => sum + (m.weightKg || 0), 0);
    
    const totalStockOut = movements
      .filter(m => m.type === 'out')
      .reduce((sum, m) => sum + (m.weightKg || 0), 0);

    // Calculate average daily movement (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentMovements = movements.filter(m => 
      new Date(m.timestamp) >= thirtyDaysAgo
    );
    
    const totalRecentWeight = recentMovements.reduce((sum, m) => sum + (m.weightKg || 0), 0);
    const averageDailyMovement = totalRecentWeight / 30;

    // Get all deliveries to managed warehouses
    const allBatches = await kv.getByPrefix('batch:');
    const deliveries = allBatches.filter(batch => 
      managedWarehouseIds.includes(batch.warehouseId) ||
      managedWarehouseIds.includes(batch.warehouseUserId) ||
      managedWarehouses.some(wh => 
        batch.destination?.toLowerCase() === (wh.warehouseName || wh.fullName)?.toLowerCase() ||
        batch.warehouseName?.toLowerCase() === (wh.warehouseName || wh.fullName)?.toLowerCase()
      )
    );

    // Format deliveries
    const formattedDeliveries = deliveries.map(batch => ({
      id: batch.id,
      batchId: batch.batchId,
      farmerId: batch.farmerId,
      farmerName: batch.farmerName,
      technicianId: batch.technicianId,
      technicianName: batch.technicianName,
      weight: batch.weight,
      status: batch.status,
      gradeQuality: batch.gradeQuality,
      pickupLocation: batch.pickupLocation,
      destination: batch.destination || batch.warehouseName,
      warehouseId: batch.warehouseId,
      warehouseName: batch.warehouseName,
      procurementRequestId: batch.procurementRequestId,
      createdAt: batch.createdAt,
      deliveredAt: batch.deliveredAt
    }));

    const aggregatedData = {
      totalStock,
      totalCapacity,
      availableSpace: totalCapacity - totalStock,
      gradeAStock,
      gradeBStock,
      gradeCStock,
      stats: {
        totalStockIn,
        totalStockOut,
        averageDailyMovement,
        warehouseCount: managedWarehouses.length,
        utilizationPercent: totalCapacity > 0 ? (totalStock / totalCapacity) * 100 : 0
      },
      movements: movements
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 50) // Last 50 movements
        .map(m => ({
          id: m.id,
          warehouseId: m.warehouseId,
          warehouseName: m.warehouseName,
          type: m.type,
          weightKg: m.weightKg,
          batchId: m.batchId,
          qualityGrade: m.qualityGrade,
          destination: m.destination,
          notes: m.notes,
          recordedBy: m.recordedBy,
          recordedByName: m.recordedByName,
          timestamp: m.timestamp,
          balanceAfter: m.balanceAfter
        })),
      deliveries: formattedDeliveries.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    };

    console.log(`[Warehouse Manager] Aggregated data: ${totalStock}kg total across ${managedWarehouses.length} warehouses`);

    return c.json(aggregatedData);
  } catch (error) {
    console.error('Error fetching aggregated warehouse data:', error);
    return c.json({ error: 'Internal server error fetching aggregated data' }, 500);
  }
});

// POST - Create a new warehouse under this warehouse manager
app.post("/make-server-86ad68cb/warehouse-manager/create-warehouse", authMiddleware, warehouseManagerMiddleware, async (c) => {
  console.log('=== WAREHOUSE MANAGER - CREATE WAREHOUSE REQUEST STARTED ===');
  
  try {
    const user = c.get('user');
    const managerId = user.id;
    const managerName = user.fullName || user.name;
    
    console.log(`[Create Warehouse] Manager: ${user.email} (${managerName})`);

    const body = await c.req.json();
    const { 
      warehouseName, 
      email, 
      phoneNumber, 
      password, 
      address,
      city,
      state,
      zipCode,
      capacity,
      warehouseType,
      facilities,
      certifications
    } = body;

    // Validate required fields
    const missingFields = [];
    if (!warehouseName) missingFields.push('warehouseName');
    if (!email) missingFields.push('email');
    if (!phoneNumber) missingFields.push('phoneNumber');
    if (!password) missingFields.push('password');
    if (!address) missingFields.push('address');
    if (!city) missingFields.push('city');
    if (!state) missingFields.push('state');
    if (!zipCode) missingFields.push('zipCode');
    if (!capacity) missingFields.push('capacity');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return c.json({ 
        error: 'Missing required fields',
        missingFields,
        message: `Please provide: ${missingFields.join(', ')}`
      }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ 
        error: 'Invalid email format',
        message: 'Please provide a valid email address'
      }, 400);
    }

    // Validate password length
    if (password.length < 8) {
      return c.json({ 
        error: 'Invalid password',
        message: 'Password must be at least 8 characters long'
      }, 400);
    }

    // Validate capacity
    if (isNaN(Number(capacity)) || Number(capacity) <= 0) {
      return c.json({ 
        error: 'Invalid capacity',
        message: 'Please provide a valid storage capacity'
      }, 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already exists
    const existingUser = await kv.get(`user_email:${normalizedEmail}`);
    if (existingUser) {
      return c.json({ 
        error: 'Email already registered',
        message: 'This email address is already registered. Please use a different email.'
      }, 400);
    }

    // Check if warehouse name already exists for this manager
    const allUsers = await kv.getByPrefix('user:');
    const existingWarehouse = allUsers.find(wh => 
      wh.role === 'warehouse' && 
      wh.parentManagerId === managerId &&
      wh.warehouseName?.toLowerCase() === warehouseName.toLowerCase().trim()
    );

    if (existingWarehouse) {
      return c.json({ 
        error: 'Warehouse name already exists',
        message: 'You already have a warehouse with this name. Please use a different name.'
      }, 400);
    }

    // Hash password
    console.log('Hashing password...');
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    // Create warehouse user (auto-approved since created by warehouse manager)
    const warehouseUserId = generateId();
    const warehouseId = generateId();
    
    const warehouseUser = {
      id: warehouseUserId,
      fullName: warehouseName.trim(),
      name: warehouseName.trim(),
      warehouseName: warehouseName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      address: `${address.trim()}, ${city.trim()}, ${state.trim()} ${zipCode.trim()}`,
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      passwordHash,
      role: 'warehouse',
      warehouseId: warehouseId,
      parentManagerId: managerId,  // Link to parent warehouse manager
      parentManagerName: managerName,
      capacity: Number(capacity),
      currentStock: 0,
      currentStockKg: 0,
      gradeAStock: 0,
      gradeBStock: 0,
      gradeCStock: 0,
      gradeAStockKg: 0,
      gradeBStockKg: 0,
      gradeCStockKg: 0,
      warehouseType: warehouseType || 'storage',
      facilities: facilities?.trim() || '',
      certifications: certifications?.trim() || '',
      status: 'active',
      createdBy: managerId,
      createdByName: managerName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Create warehouse record
    const warehouse = {
      id: warehouseId,
      name: warehouseName.trim(),
      warehouseName: warehouseName.trim(),
      managerId: warehouseUserId,
      managerName: warehouseName.trim(),
      parentManagerId: managerId, // Link to parent warehouse manager
      parentManagerName: managerName,
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      fullAddress: `${address.trim()}, ${city.trim()}, ${state.trim()} ${zipCode.trim()}`,
      maxCapacityKg: Number(capacity),
      currentStockKg: 0,
      gradeAStockKg: 0,
      gradeBStockKg: 0,
      gradeCStockKg: 0,
      capacity: Number(capacity),
      currentStock: 0,
      warehouseType: warehouseType || 'storage',
      facilities: facilities?.trim() || '',
      certifications: certifications?.trim() || '',
      status: 'active',
      createdBy: managerId,
      createdByName: managerName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save warehouse user and warehouse
    await kv.set(`user:${warehouseUserId}`, warehouseUser);
    await kv.set(`user_email:${normalizedEmail}`, warehouseUserId);
    await kv.set(`warehouse:${warehouseId}`, warehouse);

    console.log(`Warehouse ${warehouseName} created successfully by ${user.email}`);
    console.log('Warehouse User ID:', warehouseUserId);
    console.log('Warehouse ID:', warehouseId);
    console.log('Parent Manager ID:', managerId);

    // Create activity feed entry
    await createActivity(
      'warehouse_created',
      managerId,
      managerName,
      'warehouse_manager',
      `Created new warehouse: ${warehouseName}`,
      {
        warehouseId,
        warehouseName: warehouseName.trim(),
        capacity: Number(capacity),
        location: `${city.trim()}, ${state.trim()}`
      }
    );

    return c.json({ 
      success: true, 
      message: 'Warehouse created successfully',
      warehouseId,
      warehouseUserId
    });
  } catch (error) {
    console.error('=== ERROR IN CREATE WAREHOUSE ===');
    console.error('Error:', error);
    return c.json({ 
      error: 'Unexpected server error',
      message: 'An unexpected error occurred while creating warehouse. Please try again.',
      errorMessage: String(error?.message || error)
    }, 500);
  }
});

// ==================== WAREHOUSE DASHBOARD DATA ====================

// GET - Get data for a specific warehouse (for warehouse role users)
app.get("/make-server-86ad68cb/warehouse-data", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    // Only warehouse role users can access this endpoint
    if (user.role !== 'warehouse') {
      console.log('[Warehouse Data] FORBIDDEN: User is not warehouse role');
      return c.json({ error: 'Forbidden - Warehouse access only' }, 403);
    }

    console.log(`[Warehouse Data] Fetching data for warehouse: ${user.email}`);

    // The user object itself contains the warehouse data
    // Handle both field naming conventions for consistency
    const currentStock = user.currentStockKg || user.currentStock || 0;
    const capacity = user.capacity || user.maxCapacityKg || 0;
    const gradeAStock = user.gradeAStockKg || user.gradeAStock || 0;
    const gradeBStock = user.gradeBStockKg || user.gradeBStock || 0;
    const gradeCStock = user.gradeCStockKg || user.gradeCStock || 0;
    
    const warehouseData = {
      id: user.id,
      warehouseName: user.warehouseName || user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      zipCode: user.zipCode || '',
      capacity: capacity,
      currentStock: currentStock,
      gradeAStock: gradeAStock,
      gradeBStock: gradeBStock,
      gradeCStock: gradeCStock,
      warehouseType: user.warehouseType || 'General',
      facilities: user.facilities || 'Standard facilities',
      certifications: user.certifications || 'None',
      status: user.status,
      parentManagerId: user.parentManagerId,
      parentManagerName: user.parentManagerName
    };
    
    console.log(`[Warehouse Data] Capacity: ${capacity}kg, Current Stock: ${currentStock}kg, Available: ${capacity - currentStock}kg`);

    // Get deliveries to this warehouse
    const allBatches = await kv.getByPrefix('batch:');
    const warehouseDeliveries = allBatches.filter(batch => 
      batch.warehouseId === user.warehouseId || 
      batch.destination === user.warehouseName ||
      batch.warehouseUserId === user.id
    );

    // Format deliveries
    const deliveries = warehouseDeliveries.map(batch => ({
      id: batch.id,
      batchId: batch.batchId,
      farmerId: batch.farmerId,
      farmerName: batch.farmerName,
      technicianId: batch.technicianId,
      technicianName: batch.technicianName,
      driverId: batch.driverId || '',
      driverName: batch.driverName || '',
      weight: batch.weight || 0,
      qualityGrade: batch.qualityGrade || batch.gradeQuality || '',
      status: batch.status,
      pickupLocation: batch.pickupLocation,
      destination: batch.destination,
      expectedArrival: batch.expectedArrival || '',
      actualArrival: batch.actualArrival || '',
      deliveredAt: batch.deliveredAt || '',
      createdAt: batch.createdAt
    }));

    // Get stock movements for this warehouse - check multiple possible ID fields
    const allMovements = await kv.getByPrefix('stock_movement:');
    const warehouseMovements = allMovements.filter(movement => {
      // Check if movement belongs to this warehouse by any identifier
      if (movement.warehouseUserId === user.id) return true;
      if (movement.warehouseId === user.warehouseId) return true;
      if (movement.warehouseId === user.id) return true;
      if (movement.warehouseName === user.warehouseName) return true;
      return false;
    });

    // Enrich stock movements with batch and user details
    const enrichedMovements = await Promise.all(
      warehouseMovements.map(async (movement) => {
        let batchDetails = null;
        let farmerName = '';
        let driverName = '';
        
        // Try to find associated batch
        if (movement.batchId) {
          const batch = allBatches.find(b => b.batchId === movement.batchId || b.id === movement.batchId);
          if (batch) {
            batchDetails = {
              batchId: batch.batchId,
              farmerName: batch.farmerName,
              driverName: batch.driverName,
              pickupLocation: batch.pickupLocation
            };
            farmerName = batch.farmerName || '';
            driverName = batch.driverName || '';
          }
        }
        
        return {
          ...movement,
          farmerName,
          driverName,
          batchDetails
        };
      })
    );

    // Sort by timestamp (newest first)
    enrichedMovements.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    console.log(`[Warehouse Data] Found ${deliveries.length} deliveries and ${enrichedMovements.length} stock movements`);
    console.log(`[Warehouse Data] User IDs being checked: user.id=${user.id}, user.warehouseId=${user.warehouseId}, user.warehouseName=${user.warehouseName}`);

    return c.json({
      warehouse: warehouseData,
      deliveries,
      stockMovements: enrichedMovements
    });
  } catch (error) {
    console.error('[Warehouse Data] Error:', error);
    return c.json({ 
      error: 'Internal server error',
      message: 'Failed to load warehouse data'
    }, 500);
  }
});

// GET - Admin Analytics Dashboard
app.get("/make-server-86ad68cb/admin/analytics", authMiddleware, async (c) => {
  console.log('=== ADMIN ANALYTICS REQUEST STARTED ===');
  try {
    const user = c.get('user');
    console.log('[Analytics] User authenticated:', user?.email, 'Role:', user?.role);
    
    // Only admins can access analytics
    if (user.role !== 'admin') {
      console.log('[Analytics] FORBIDDEN: User is not admin');
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }
    
    console.log('[Analytics] Fetching data from database...');

    // Get all users
    const allUsers = await kv.getByPrefix('user:');
    
    // Get all warehouses
    const allWarehouses = await kv.getByPrefix('warehouse:');
    
    // Get all batches
    const allBatches = await kv.getByPrefix('batch:');
    
    // Get all stock movements
    const allMovements = await kv.getByPrefix('stock_movement:');
    
    // Get all procurement requests
    const allRequests = await kv.getByPrefix('procurement_request:');
    
    // Get all assignments
    const allAssignments = await kv.getByPrefix('assignment:');

    // User Statistics
    const userStats = {
      total: allUsers.length,
      active: allUsers.filter(u => u.status === 'active').length,
      inactive: allUsers.filter(u => u.status === 'inactive').length,
      pending: allUsers.filter(u => u.status === 'pending').length,
      byRole: {
        farmers: allUsers.filter(u => u.role === 'farmer').length,
        activeFarmers: allUsers.filter(u => u.role === 'farmer' && u.status === 'active').length,
        drivers: allUsers.filter(u => u.role === 'driver').length,
        activeDrivers: allUsers.filter(u => u.role === 'driver' && u.status === 'active').length,
        technicians: allUsers.filter(u => u.role === 'technician').length,
        activeTechnicians: allUsers.filter(u => u.role === 'technician' && u.status === 'active').length,
        warehouseManagers: allUsers.filter(u => u.role === 'warehouse_manager').length,
        activeWarehouseManagers: allUsers.filter(u => u.role === 'warehouse_manager' && u.status === 'active').length,
        warehouses: allUsers.filter(u => u.role === 'warehouse').length,
        activeWarehouses: allUsers.filter(u => u.role === 'warehouse' && u.status === 'active').length,
        admins: allUsers.filter(u => u.role === 'admin').length
      }
    };

    // Warehouse Statistics
    const warehouseStats = {
      total: allWarehouses.length,
      active: allWarehouses.filter(w => w.status === 'active').length,
      inactive: allWarehouses.filter(w => w.status === 'inactive').length,
      totalCapacityKg: allWarehouses.reduce((sum, w) => sum + w.maxCapacityKg, 0),
      totalCurrentStockKg: allWarehouses.reduce((sum, w) => sum + w.currentStockKg, 0),
      totalGradeAStockKg: allWarehouses.reduce((sum, w) => sum + (w.gradeAStockKg || 0), 0),
      totalGradeBStockKg: allWarehouses.reduce((sum, w) => sum + (w.gradeBStockKg || 0), 0),
      totalGradeCStockKg: allWarehouses.reduce((sum, w) => sum + (w.gradeCStockKg || 0), 0),
      utilizationPercent: 0,
      topWarehouses: allWarehouses
        .sort((a, b) => b.currentStockKg - a.currentStockKg)
        .slice(0, 5)
        .map(w => ({
          id: w.id,
          name: w.warehouseName,
          location: `${w.city}, ${w.state}`,
          currentStockKg: w.currentStockKg,
          maxCapacityKg: w.maxCapacityKg,
          utilizationPercent: ((w.currentStockKg / w.maxCapacityKg) * 100).toFixed(2),
          gradeAStockKg: w.gradeAStockKg || 0,
          gradeBStockKg: w.gradeBStockKg || 0,
          gradeCStockKg: w.gradeCStockKg || 0
        }))
    };
    
    warehouseStats.utilizationPercent = warehouseStats.totalCapacityKg > 0 
      ? Number(((warehouseStats.totalCurrentStockKg / warehouseStats.totalCapacityKg) * 100).toFixed(2))
      : 0;

    // Procurement Statistics
    const procurementStats = {
      totalRequests: allRequests.length,
      pending: allRequests.filter(r => r.status === 'pending').length,
      approved: allRequests.filter(r => r.status === 'approved').length,
      rejected: allRequests.filter(r => r.status === 'rejected').length,
      totalBatches: allBatches.length,
      batchesByStatus: {
        created: allBatches.filter(b => b.status === 'created').length,
        assigned: allBatches.filter(b => b.status === 'assigned').length,
        in_transit: allBatches.filter(b => b.status === 'in_transit').length,
        picked_up: allBatches.filter(b => b.status === 'picked_up').length,
        delivered: allBatches.filter(b => b.status === 'delivered').length,
        delivered_to_warehouse: allBatches.filter(b => b.status === 'delivered_to_warehouse').length
      },
      totalWeightKg: allBatches.reduce((sum, b) => sum + b.weight, 0),
      totalValue: allBatches.reduce((sum, b) => sum + (b.weight * b.pricePerKg), 0),
      byGrade: {
        gradeA: allBatches.filter(b => b.gradeQuality === 'A').length,
        gradeB: allBatches.filter(b => b.gradeQuality === 'B').length,
        gradeC: allBatches.filter(b => b.gradeQuality === 'C').length
      }
    };

    // Stock Movement Statistics
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stockStats = {
      totalMovements: allMovements.length,
      totalStockIn: allMovements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.weightKg, 0),
      totalStockOut: allMovements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.weightKg, 0),
      movementsToday: allMovements.filter(m => new Date(m.timestamp) >= today).length,
      movementsLast7Days: allMovements.filter(m => new Date(m.timestamp) >= last7Days).length,
      movementsLast30Days: allMovements.filter(m => new Date(m.timestamp) >= last30Days).length
    };

    // Driver & Assignment Statistics
    const assignmentStats = {
      totalAssignments: allAssignments.length,
      activeAssignments: allAssignments.filter(a => a.status === 'in_transit' || a.status === 'picked_up').length,
      completedAssignments: allAssignments.filter(a => a.status === 'delivered').length,
      averageDeliveryTime: 0 // Can be calculated if we track timestamps
    };

    // Recent Activities (Last 10)
    const recentActivities = await kv.getByPrefix('activity:');
    const sortedActivities = recentActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    // System Health
    const systemHealth = {
      totalEntities: allUsers.length + allWarehouses.length + allBatches.length + allMovements.length,
      lastActivity: sortedActivities.length > 0 ? sortedActivities[0].timestamp : null,
      systemStatus: 'operational'
    };

    const analytics = {
      userStats,
      warehouseStats,
      procurementStats,
      stockStats,
      assignmentStats,
      systemHealth,
      recentActivities: sortedActivities
    };

    console.log('[Analytics] Data compiled successfully');
    console.log('[Analytics] Returning analytics with', Object.keys(analytics).length, 'sections');
    console.log('=== ADMIN ANALYTICS REQUEST COMPLETED SUCCESSFULLY ===');
    
    return c.json({ analytics });
  } catch (error) {
    console.error('=== ADMIN ANALYTICS REQUEST FAILED ===');
    console.error('[Analytics] Error type:', error?.constructor?.name);
    console.error('[Analytics] Error message:', error?.message);
    console.error('[Analytics] Error stack:', error?.stack);
    console.error('Error fetching admin analytics:', error);
    return c.json({ error: 'Internal server error fetching analytics' }, 500);
  }
});

// ==================== FARMER PROFILE & ENHANCED FEATURES ====================

// GET - Farmer Profile
app.get("/make-server-86ad68cb/farmer/profile", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const profile = await kv.get(`farmer_profile:${userId}`);
    
    // Calculate statistics
    const batches = await kv.getByPrefix(`batch:`);
    const userBatches = batches.filter(b => b.farmerId === userId);
    
    const statistics = {
      totalBatches: userBatches.length,
      totalProduction: userBatches.reduce((sum, b) => sum + (b.weight || 0), 0),
      averageQuality: userBatches.length > 0 ? 'B' : 'N/A',
      verificationStatus: 'Verified'
    };
    
    return c.json({ 
      profile: profile || {
        id: generateId(),
        userId,
        bio: '',
        specialization: '',
        yearsOfExperience: 0,
        totalFarmArea: 0,
        certifications: [],
        achievements: [],
        social: {},
        statistics,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching farmer profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Farmer Profile
app.put("/make-server-86ad68cb/farmer/profile", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    
    let profile = await kv.get(`farmer_profile:${userId}`);
    
    if (!profile) {
      profile = {
        id: generateId(),
        userId,
        profilePhoto: null,
        coverPhoto: null,
        certifications: [],
        achievements: [],
        createdAt: new Date().toISOString()
      };
    }
    
    profile = {
      ...profile,
      bio: body.bio || profile.bio || '',
      specialization: body.specialization || profile.specialization || '',
      yearsOfExperience: body.yearsOfExperience || profile.yearsOfExperience || 0,
      totalFarmArea: body.totalFarmArea || profile.totalFarmArea || 0,
      social: body.social || profile.social || {},
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`farmer_profile:${userId}`, profile);
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error updating farmer profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Upload Profile/Cover Photo
app.post("/make-server-86ad68cb/farmer/profile/photo", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    
    let profile = await kv.get(`farmer_profile:${userId}`) || {
      id: generateId(),
      userId,
      bio: '',
      certifications: [],
      achievements: [],
      social: {},
      createdAt: new Date().toISOString()
    };
    
    if (body.type === 'profile') {
      profile.profilePhoto = body.photo;
    } else if (body.type === 'cover') {
      profile.coverPhoto = body.photo;
    }
    
    profile.updatedAt = new Date().toISOString();
    
    await kv.set(`farmer_profile:${userId}`, profile);
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error uploading photo:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Farm Locations
app.get("/make-server-86ad68cb/farmer/locations", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const locations = await kv.getByPrefix(`farm_location:${userId}:`);
    return c.json({ locations: locations || [] });
  } catch (error) {
    console.error('Error fetching locations:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Add Farm Location
app.post("/make-server-86ad68cb/farmer/locations", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    
    const location = {
      id: generateId(),
      userId,
      name: body.name,
      latitude: body.latitude,
      longitude: body.longitude,
      area: body.area,
      cropType: body.cropType,
      soilType: body.soilType || '',
      notes: body.notes || '',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`farm_location:${userId}:${location.id}`, location);
    
    return c.json({ location });
  } catch (error) {
    console.error('Error adding location:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// DELETE - Farm Location
app.delete("/make-server-86ad68cb/farmer/locations/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const locationId = c.req.param('id');
    
    await kv.del(`farm_location:${userId}:${locationId}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting location:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Certifications
app.get("/make-server-86ad68cb/farmer/certifications", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const certifications = await kv.getByPrefix(`certification:${userId}:`);
    return c.json({ certifications: certifications || [] });
  } catch (error) {
    console.error('Error fetching certifications:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Add Certification
app.post("/make-server-86ad68cb/farmer/certifications", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    
    const certification = {
      id: generateId(),
      userId,
      name: body.name,
      issuingBody: body.issuingBody,
      certificationNumber: body.certificationNumber || '',
      issueDate: body.issueDate,
      expiryDate: body.expiryDate || '',
      documentUrl: body.document || null,
      notes: body.notes || '',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`certification:${userId}:${certification.id}`, certification);
    
    return c.json({ certification });
  } catch (error) {
    console.error('Error adding certification:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Training Records
app.get("/make-server-86ad68cb/farmer/training", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const trainings = await kv.getByPrefix(`training:${userId}:`);
    return c.json({ trainings: trainings || [] });
  } catch (error) {
    console.error('Error fetching training records:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Add Training Record
app.post("/make-server-86ad68cb/farmer/training", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    
    const training = {
      id: generateId(),
      userId,
      title: body.title,
      provider: body.provider,
      category: body.category,
      date: body.date,
      duration: body.duration,
      status: body.status || 'completed',
      certificateUrl: body.certificate || null,
      notes: body.notes || '',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`training:${userId}:${training.id}`, training);
    
    return c.json({ training });
  } catch (error) {
    console.error('Error adding training record:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Performance Analytics
app.get("/make-server-86ad68cb/farmer/analytics", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    // Get all farmer's data
    const batches = await kv.getByPrefix(`batch:`);
    const userBatches = batches.filter(b => b.farmerId === userId);
    const requests = await kv.getByPrefix(`procurement_request:${userId}:`);
    
    const analytics = {
      production: {
        totalBatches: userBatches.length,
        totalWeight: userBatches.reduce((sum, b) => sum + (b.weight || 0), 0),
        totalValue: userBatches.reduce((sum, b) => sum + (b.weight * b.pricePerKg || 0), 0),
        avgPricePerKg: userBatches.length > 0 
          ? userBatches.reduce((sum, b) => sum + b.pricePerKg, 0) / userBatches.length 
          : 0
      },
      quality: {
        gradeA: userBatches.filter(b => b.gradeQuality === 'A').length,
        gradeB: userBatches.filter(b => b.gradeQuality === 'B').length,
        gradeC: userBatches.filter(b => b.gradeQuality === 'C').length,
        avgGrade: 'B'
      },
      requests: {
        total: requests.length,
        approved: requests.filter(r => r.status === 'approved').length,
        pending: requests.filter(r => r.status === 'pending').length,
        rejected: requests.filter(r => r.status === 'rejected').length
      },
      timeline: userBatches.map(b => ({
        date: b.createdAt,
        weight: b.weight,
        value: b.weight * b.pricePerKg,
        grade: b.gradeQuality
      }))
    };
    
    return c.json({ analytics });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - ESG Score
app.get("/make-server-86ad68cb/farmer/esg-score", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    let esgData = await kv.get(`esg_score:${userId}`);
    
    if (!esgData) {
      // Calculate initial ESG score
      const certifications = await kv.getByPrefix(`certification:${userId}:`);
      const trainings = await kv.getByPrefix(`training:${userId}:`);
      const batches = await kv.getByPrefix(`batch:`);
      const userBatches = batches.filter(b => b.farmerId === userId);
      
      const environmental = Math.min(100, 50 + (certifications.length * 10));
      const social = Math.min(100, 60 + (trainings.length * 5));
      const governance = Math.min(100, 70 + (userBatches.length * 2));
      const overall = Math.round((environmental + social + governance) / 3);
      
      esgData = {
        userId,
        overall,
        environmental,
        social,
        governance,
        details: {
          environmental: [
            { metric: 'Organic Certifications', score: certifications.length * 10, max: 30 },
            { metric: 'Sustainable Practices', score: 20, max: 40 },
            { metric: 'Carbon Footprint', score: 30, max: 30 }
          ],
          social: [
            { metric: 'Training Completed', score: trainings.length * 5, max: 30 },
            { metric: 'Fair Labor Practices', score: 30, max: 40 },
            { metric: 'Community Engagement', score: 30, max: 30 }
          ],
          governance: [
            { metric: 'Documentation Quality', score: 35, max: 50 },
            { metric: 'Compliance', score: 25, max: 30 },
            { metric: 'Transparency', score: userBatches.length * 2, max: 20 }
          ]
        },
        lastUpdated: new Date().toISOString()
      };
      
      await kv.set(`esg_score:${userId}`, esgData);
    }
    
    return c.json({ esgScore: esgData });
  } catch (error) {
    console.error('Error fetching ESG score:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ADMIN UTILITY - Fix incorrect roles and reset passwords
app.post("/make-server-86ad68cb/admin/fix-users", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { action, email } = body;
    
    if (!action) {
      return c.json({ error: 'Action is required' }, 400);
    }
    
    const results = {
      fixed: [],
      errors: [],
      summary: ''
    };
    
    // Action 1: Fix all users with wrong role names
    if (action === 'fix_roles') {
      console.log('Fixing incorrect role names...');
      const allUsers = await kv.getByPrefix('user:');
      const actualUsers = allUsers.filter(u => u && u.id && u.email);
      
      for (const user of actualUsers) {
        // Fix 'warehouse_management' to 'warehouse_manager'
        if (user.role === 'warehouse_management') {
          user.role = 'warehouse_manager';
          user.updatedAt = new Date().toISOString();
          await kv.set(`user:${user.id}`, user);
          results.fixed.push({
            email: user.email,
            oldRole: 'warehouse_management',
            newRole: 'warehouse_manager'
          });
          console.log(`Fixed role for ${user.email}: warehouse_management -> warehouse_manager`);
        }
      }
      
      results.summary = `Fixed ${results.fixed.length} user(s) with incorrect roles`;
    }
    
    // Action 2: Reset password for a specific user
    else if (action === 'reset_password') {
      if (!email || !body.newPassword) {
        return c.json({ error: 'Email and newPassword are required' }, 400);
      }
      
      const normalizedEmail = email.toLowerCase().trim();
      const userId = await kv.get(`user_email:${normalizedEmail}`);
      
      if (!userId) {
        return c.json({ error: 'User not found' }, 404);
      }
      
      const user = await kv.get(`user:${userId}`);
      if (!user) {
        return c.json({ error: 'User data not found' }, 404);
      }
      
      // Hash new password
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(body.newPassword, salt);
      
      user.passwordHash = passwordHash;
      user.updatedAt = new Date().toISOString();
      await kv.set(`user:${userId}`, user);
      
      results.fixed.push({
        email: user.email,
        action: 'Password reset successful'
      });
      results.summary = `Password reset successful for ${user.email}`;
      
      console.log(`Password reset for ${user.email}`);
    }
    
    // Action 3: List all users with their roles
    else if (action === 'list_users') {
      const allUsers = await kv.getByPrefix('user:');
      const actualUsers = allUsers.filter(u => u && u.id && u.email);
      
      const userList = actualUsers.map(u => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        status: u.status,
        hasPasswordHash: !!u.passwordHash,
        passwordHashValid: u.passwordHash?.startsWith('$2') || false,
        createdAt: u.createdAt
      }));
      
      return c.json({ users: userList, total: userList.length });
    }
    
    // Action 4: Fix a specific user's role
    else if (action === 'fix_user_role') {
      if (!email || !body.newRole) {
        return c.json({ error: 'Email and newRole are required' }, 400);
      }
      
      const validRoles = ['farmer', 'driver', 'technician', 'admin', 'warehouse_manager'];
      if (!validRoles.includes(body.newRole)) {
        return c.json({ error: 'Invalid role. Valid roles: ' + validRoles.join(', ') }, 400);
      }
      
      const normalizedEmail = email.toLowerCase().trim();
      const userId = await kv.get(`user_email:${normalizedEmail}`);
      
      if (!userId) {
        return c.json({ error: 'User not found' }, 404);
      }
      
      const user = await kv.get(`user:${userId}`);
      if (!user) {
        return c.json({ error: 'User data not found' }, 404);
      }
      
      const oldRole = user.role;
      user.role = body.newRole;
      user.updatedAt = new Date().toISOString();
      await kv.set(`user:${userId}`, user);
      
      results.fixed.push({
        email: user.email,
        oldRole,
        newRole: body.newRole
      });
      results.summary = `Role updated for ${user.email}: ${oldRole} -> ${body.newRole}`;
      
      console.log(`Role updated for ${user.email}: ${oldRole} -> ${body.newRole}`);
    }
    
    else {
      return c.json({ 
        error: 'Invalid action', 
        validActions: ['fix_roles', 'reset_password', 'list_users', 'fix_user_role']
      }, 400);
    }
    
    return c.json({ success: true, results });
  } catch (error) {
    console.error('Error in fix-users endpoint:', error);
    return c.json({ error: 'Internal server error', message: String(error) }, 500);
  }
});

// ADMIN UTILITY - Detailed user lookup for debugging login issues
app.get("/make-server-86ad68cb/admin/user-lookup/:email", authMiddleware, adminMiddleware, async (c) => {
  try {
    const email = c.req.param('email');
    const normalizedEmail = email.toLowerCase().trim();
    
    console.log('Looking up user:', normalizedEmail);
    
    // Check email lookup
    const userId = await kv.get(`user_email:${normalizedEmail}`);
    
    if (!userId) {
      // Check if pending
      const pendingReg = await kv.get(`pending_reg:${normalizedEmail}`);
      
      if (pendingReg) {
        return c.json({
          found: true,
          status: 'pending',
          data: {
            email: pendingReg.email,
            fullName: pendingReg.fullName,
            phoneNumber: pendingReg.phoneNumber,
            address: pendingReg.address,
            createdAt: pendingReg.createdAt,
            hasPasswordHash: !!pendingReg.passwordHash,
            passwordHashValid: pendingReg.passwordHash?.startsWith('$2') || false
          }
        });
      }
      
      return c.json({
        found: false,
        message: 'Email not found in system (not in users or pending registrations)'
      });
    }
    
    // Get user data
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({
        found: false,
        message: 'User ID found but user data missing (data corruption)',
        userId
      });
    }
    
    // Get sessions
    const allSessions = await kv.getByPrefix('session:');
    const userSessions = allSessions.filter(s => s.userId === userId);
    
    return c.json({
      found: true,
      status: 'active',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        address: user.address,
        role: user.role,
        status: user.status,
        hasPasswordHash: !!user.passwordHash,
        passwordHashLength: user.passwordHash?.length || 0,
        passwordHashValid: user.passwordHash?.startsWith('$2') || false,
        passwordHashPrefix: user.passwordHash?.substring(0, 10) || 'none',
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      sessions: {
        total: userSessions.length,
        active: userSessions.filter(s => new Date(s.expiresAt) > new Date()).length,
        list: userSessions.map(s => ({
          createdAt: s.createdAt,
          expiresAt: s.expiresAt,
          isExpired: new Date(s.expiresAt) < new Date()
        }))
      }
    });
  } catch (error) {
    console.error('Error in user lookup:', error);
    return c.json({ error: 'Internal server error', message: String(error) }, 500);
  }
});

// ==================== ROLE PROFILE ENDPOINTS ====================

// GET - Admin Profile
app.get("/make-server-86ad68cb/admin/profile/:userId", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get all users for statistics
    const allUsers = await kv.getByPrefix('user:');
    const actualUsers = allUsers.filter(u => u && u.id && u.email);
    
    // Get pending registrations
    const pendingRegs = await kv.getByPrefix('pending_reg:');
    
    // Get all sessions
    const allSessions = await kv.getByPrefix('session:');
    const activeSessions = allSessions.filter(s => new Date(s.expiresAt) > new Date());
    
    // Get login history to count system actions
    const loginHistory = await kv.get(`login_history:${userId}`) || [];
    
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phoneNumber,
      role: user.role,
      status: user.status,
      department: 'Administration',
      position: 'System Administrator',
      location: user.address,
      bio: user.bio || '',
      permissions: ['manage_users', 'view_analytics', 'system_settings', 'approve_registrations'],
      createdAt: user.createdAt,
      lastLogin: loginHistory[0]?.timestamp || user.createdAt,
      stats: {
        totalUsers: actualUsers.length,
        pendingApprovals: pendingRegs.filter(r => r.status === 'pending').length,
        systemActions: loginHistory.length,
        activeSessions: activeSessions.length
      }
    };
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Admin Profile
app.put("/make-server-86ad68cb/admin/profile/:userId", authMiddleware, adminMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update allowed fields
    if (body.fullName) user.fullName = body.fullName;
    if (body.phoneNumber) user.phoneNumber = body.phoneNumber;
    if (body.address) user.address = body.address;
    if (body.bio !== undefined) user.bio = body.bio;
    
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating admin profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Technician Profile
app.get("/make-server-86ad68cb/technician/profile/:userId", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get all verification submissions
    const allSubmissions = await kv.getByPrefix('farmer_verification:');
    const userVerifications = allSubmissions.filter(s => s.verifiedBy === userId);
    
    // Get login history
    const loginHistory = await kv.get(`login_history:${userId}`) || [];
    
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phoneNumber,
      role: user.role,
      status: user.status,
      specialization: 'Quality Control',
      certifications: [],
      location: user.address,
      bio: user.bio || '',
      createdAt: user.createdAt,
      lastLogin: loginHistory[0]?.timestamp || user.createdAt,
      stats: {
        totalVerifications: userVerifications.length,
        pendingVerifications: allSubmissions.filter(s => s.status === 'pending').length,
        approvedVerifications: userVerifications.filter(s => s.status === 'approved').length,
        rejectedVerifications: userVerifications.filter(s => s.status === 'rejected').length
      }
    };
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching technician profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Technician Profile
app.put("/make-server-86ad68cb/technician/profile/:userId", authMiddleware, technicianMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update allowed fields
    if (body.fullName) user.fullName = body.fullName;
    if (body.phoneNumber) user.phoneNumber = body.phoneNumber;
    if (body.address) user.address = body.address;
    if (body.bio !== undefined) user.bio = body.bio;
    
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating technician profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Driver Profile
app.get("/make-server-86ad68cb/driver/profile/:userId", authMiddleware, driverMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get all batch assignments for this driver
    const allAssignments = await kv.getByPrefix('batch_assignment:');
    const userAssignments = allAssignments.filter(a => a.driverId === userId);
    
    // Get login history
    const loginHistory = await kv.get(`login_history:${userId}`) || [];
    
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phoneNumber,
      role: user.role,
      status: user.status,
      vehicleNumber: 'Not Assigned',
      licenseNumber: 'Not Provided',
      location: user.address,
      bio: user.bio || '',
      createdAt: user.createdAt,
      lastLogin: loginHistory[0]?.timestamp || user.createdAt,
      stats: {
        totalDeliveries: userAssignments.length,
        completedDeliveries: userAssignments.filter(a => a.status === 'delivered').length,
        inProgressDeliveries: userAssignments.filter(a => a.status === 'in_transit').length,
        pendingDeliveries: userAssignments.filter(a => a.status === 'assigned').length
      }
    };
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching driver profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Driver Profile
app.put("/make-server-86ad68cb/driver/profile/:userId", authMiddleware, driverMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update allowed fields
    if (body.fullName) user.fullName = body.fullName;
    if (body.phoneNumber) user.phoneNumber = body.phoneNumber;
    if (body.address) user.address = body.address;
    if (body.bio !== undefined) user.bio = body.bio;
    
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating driver profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ==================== WAREHOUSE PROFILE ROUTES ====================

// GET - Warehouse Profile
app.get("/make-server-86ad68cb/warehouse/profile/:userId", authMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get warehouse statistics from batches delivered to this warehouse
    const allBatches = await kv.getByPrefix('batch:');
    const deliveredBatches = allBatches.filter(b => 
      b.warehouseId === userId && b.status === 'delivered'
    );
    
    // Get all stock movements for this warehouse
    const allMovements = await kv.getByPrefix('stock_movement:');
    const warehouseMovements = allMovements.filter(m => m.warehouseId === userId);
    
    // Calculate stock in (deliveries received)
    const totalStockIn = warehouseMovements
      .filter(m => m.type === 'in')
      .reduce((sum, m) => sum + m.weightKg, 0);
    
    // Calculate stock out (dispatches)
    const totalStockOut = warehouseMovements
      .filter(m => m.type === 'out')
      .reduce((sum, m) => sum + m.weightKg, 0);
    
    // Get current stock from user record (updated by delivery endpoint)
    const currentStock = user.currentStockKg || user.currentStock || 0;
    
    // Grade-specific stocks
    const gradeAStock = user.gradeAStockKg || 0;
    const gradeBStock = user.gradeBStockKg || 0;
    const gradeCStock = user.gradeCStockKg || 0;
    
    console.log(`[Warehouse Profile] User: ${user.fullName}, Stock: ${currentStock}kg, Grade A: ${gradeAStock}kg, B: ${gradeBStock}kg, C: ${gradeCStock}kg`);
    console.log(`[Warehouse Profile] Total In: ${totalStockIn}kg, Total Out: ${totalStockOut}kg, Deliveries: ${deliveredBatches.length}`);
    
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phoneNumber,
      role: user.role,
      status: user.status,
      warehouseName: user.warehouseName || '',
      warehouseCode: user.warehouseCode || '',
      location: user.location || '',
      address: user.address || '',
      capacity: user.capacity || 0,
      currentStock: currentStock,
      currentStockKg: currentStock,
      gradeAStockKg: gradeAStock,
      gradeBStockKg: gradeBStock,
      gradeCStockKg: gradeCStock,
      bio: user.bio || '',
      profilePhoto: user.profilePhoto || null,
      coverPhoto: user.coverPhoto || null,
      certifications: user.certifications || [],
      achievements: user.achievements || [],
      social: user.social || {},
      facilities: user.facilities || [],
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      stats: {
        totalCapacity: user.capacity || 0,
        currentStock: currentStock,
        totalStockIn: totalStockIn,
        totalStockOut: totalStockOut,
        totalReceived: deliveredBatches.length,
        totalDispatched: warehouseMovements.filter(m => m.type === 'out').length,
        gradeAStock: gradeAStock,
        gradeBStock: gradeBStock,
        gradeCStock: gradeCStock
      }
    };
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching warehouse profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Warehouse Profile
app.put("/make-server-86ad68cb/warehouse/profile/:userId", authMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update allowed fields
    if (body.fullName) user.fullName = body.fullName;
    if (body.phone) user.phoneNumber = body.phone;
    if (body.warehouseName) user.warehouseName = body.warehouseName;
    if (body.warehouseCode) user.warehouseCode = body.warehouseCode;
    if (body.location) user.location = body.location;
    if (body.address) user.address = body.address;
    if (body.capacity) user.capacity = body.capacity;
    if (body.bio !== undefined) user.bio = body.bio;
    if (body.certifications) user.certifications = body.certifications;
    if (body.achievements) user.achievements = body.achievements;
    if (body.social) user.social = body.social;
    if (body.facilities) user.facilities = body.facilities;
    
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, message: 'Profile updated successfully', profile: user });
  } catch (error) {
    console.error('Error updating warehouse profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Upload Warehouse Profile Photo
app.post("/make-server-86ad68cb/warehouse/profile/photo", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const body = await c.req.json();
    const { type, photo, fileName } = body;
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // In a real app, you would upload to storage here
    // For now, we'll store the base64 data directly
    if (type === 'profile') {
      user.profilePhoto = photo;
    } else if (type === 'cover') {
      user.coverPhoto = photo;
    }
    
    user.updatedAt = new Date().toISOString();
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, profile: user });
  } catch (error) {
    console.error('Error uploading warehouse photo:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ==================== WAREHOUSE MANAGER PROFILE ROUTES ====================

// GET - Warehouse Manager Profile
app.get("/make-server-86ad68cb/warehouse-manager/profile/:userId", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Get all warehouses
    const allWarehouses = await kv.getByPrefix('warehouse:');
    
    // Get all stock movements
    const allMovements = await kv.getByPrefix('stock_movement:');
    
    // Get login history
    const loginHistory = await kv.get(`login_history:${userId}`) || [];
    
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phoneNumber,
      role: user.role,
      status: user.status,
      warehouseName: 'Multiple Locations',
      department: 'Warehouse Operations',
      location: user.address,
      bio: user.bio || '',
      createdAt: user.createdAt,
      lastLogin: loginHistory[0]?.timestamp || user.createdAt,
      stats: {
        totalWarehouses: allWarehouses.length,
        activeWarehouses: allWarehouses.filter(w => w.status === 'active').length,
        totalStockMovements: allMovements.length,
        totalStockKg: allWarehouses.reduce((sum, w) => sum + (w.currentStockKg || 0), 0)
      }
    };
    
    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching warehouse manager profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// PUT - Update Warehouse Manager Profile
app.put("/make-server-86ad68cb/warehouse-manager/profile/:userId", authMiddleware, warehouseManagerMiddleware, async (c) => {
  try {
    const userId = c.req.param('userId');
    const body = await c.req.json();
    
    const user = await kv.get(`user:${userId}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update allowed fields
    if (body.fullName) user.fullName = body.fullName;
    if (body.phoneNumber) user.phoneNumber = body.phoneNumber;
    if (body.address) user.address = body.address;
    if (body.bio !== undefined) user.bio = body.bio;
    
    user.updatedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, user);
    
    return c.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating warehouse manager profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ==================== CHAT / MESSENGER ROUTES ====================

// GET - Get all conversations for current user
app.get("/make-server-86ad68cb/chat/conversations", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    // Get all chat messages where user is sender or recipient
    const allMessages = await kv.getByPrefix('chat_message:');
    
    // Group messages by conversation partner
    const conversationMap = new Map();
    
    for (const msg of allMessages) {
      if (!msg || !msg.id) continue;
      
      let partnerId = '';
      if (msg.senderId === userId) {
        partnerId = msg.recipientId;
      } else if (msg.recipientId === userId) {
        partnerId = msg.senderId;
      } else {
        continue; // Message doesn't involve current user
      }
      
      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          messages: [],
          unreadCount: 0
        });
      }
      
      conversationMap.get(partnerId).messages.push(msg);
      
      // Count unread messages sent to current user
      if (msg.recipientId === userId && !msg.read) {
        conversationMap.get(partnerId).unreadCount++;
      }
    }
    
    // Build conversations array
    const conversations = [];
    for (const [partnerId, data] of conversationMap.entries()) {
      const partner = await kv.get(`user:${partnerId}`);
      if (!partner) continue;
      
      // Get last message
      const sortedMessages = data.messages.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      const lastMessage = sortedMessages[0];
      
      conversations.push({
        id: `conv_${userId}_${partnerId}`,
        userId: partnerId,
        userName: partner.fullName,
        userRole: partner.role,
        userEmail: partner.email,
        lastMessage: lastMessage.message,
        lastMessageTime: lastMessage.createdAt,
        unreadCount: data.unreadCount
      });
    }
    
    // Sort by last message time
    conversations.sort((a, b) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );
    
    return c.json({ conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Get messages in a conversation
app.get("/make-server-86ad68cb/chat/messages/:conversationId", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const conversationId = c.req.param('conversationId');
    
    // Extract partner ID from conversation ID (format: conv_userId1_userId2)
    const parts = conversationId.split('_');
    const partnerId = parts[1] === userId ? parts[2] : parts[1];
    
    // Get all messages between these two users
    const allMessages = await kv.getByPrefix('chat_message:');
    const conversationMessages = allMessages.filter(msg => 
      msg && msg.id &&
      ((msg.senderId === userId && msg.recipientId === partnerId) ||
       (msg.senderId === partnerId && msg.recipientId === userId))
    );
    
    // Sort by creation time
    conversationMessages.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    return c.json({ messages: conversationMessages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Send a chat message
app.post("/make-server-86ad68cb/chat/send", authMiddleware, async (c) => {
  try {
    const senderId = c.get('userId');
    const sender = c.get('user');
    const body = await c.req.json();
    
    const { recipientId, message } = body;
    
    if (!recipientId || !message || !message.trim()) {
      return c.json({ error: 'Missing required fields: recipientId, message' }, 400);
    }
    
    // Verify recipient exists
    const recipient = await kv.get(`user:${recipientId}`);
    if (!recipient) {
      return c.json({ error: 'Recipient not found' }, 404);
    }
    
    const messageId = generateId();
    const timestamp = new Date().toISOString();
    
    const chatMessage = {
      id: messageId,
      conversationId: `conv_${senderId}_${recipientId}`,
      senderId,
      senderName: sender.fullName,
      senderRole: sender.role,
      recipientId,
      recipientName: recipient.fullName,
      recipientRole: recipient.role,
      message: message.trim(),
      read: false,
      createdAt: timestamp,
    };
    
    // Store message
    await kv.set(`chat_message:${messageId}`, chatMessage);
    
    console.log(`Chat message ${messageId} sent from ${sender.email} to ${recipient.email}`);
    
    return c.json({ success: true, messageId, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Error sending chat message:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// POST - Mark conversation as read
app.post("/make-server-86ad68cb/chat/conversations/:conversationId/read", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    const conversationId = c.req.param('conversationId');
    
    // Extract partner ID from conversation ID
    const parts = conversationId.split('_');
    const partnerId = parts[1] === userId ? parts[2] : parts[1];
    
    // Get all messages from partner to current user
    const allMessages = await kv.getByPrefix('chat_message:');
    const unreadMessages = allMessages.filter(msg => 
      msg && msg.id &&
      msg.senderId === partnerId &&
      msg.recipientId === userId &&
      !msg.read
    );
    
    // Mark all as read
    for (const msg of unreadMessages) {
      msg.read = true;
      msg.readAt = new Date().toISOString();
      await kv.set(`chat_message:${msg.id}`, msg);
    }
    
    return c.json({ success: true, markedAsRead: unreadMessages.length });
  } catch (error) {
    console.error('Error marking conversation as read:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET - Get total unread message count
app.get("/make-server-86ad68cb/chat/unread-count", authMiddleware, async (c) => {
  try {
    const userId = c.get('userId');
    
    const allMessages = await kv.getByPrefix('chat_message:');
    const unreadCount = allMessages.filter(msg => 
      msg && msg.id &&
      msg.recipientId === userId &&
      !msg.read
    ).length;
    
    return c.json({ unreadCount });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

console.log('Chat/Messenger routes initialized successfully');
console.log('Admin analytics routes initialized successfully');
console.log('Warehouse management routes initialized successfully');
console.log('Procurement and shipment tracking routes initialized successfully');
console.log('Vehicle tracking routes initialized successfully');
console.log('Activity feed routes initialized successfully');
console.log('Farmer profile and enhanced features routes initialized successfully');
console.log('Admin utility routes initialized successfully');
console.log('Role profile endpoints initialized successfully');

// ==========================================
// DATABASE VIEWER - Get All Structured Data
// ==========================================

// GET - All Database Data (Structured Tables View)
app.get("/make-server-86ad68cb/database/all-data", authMiddleware, adminMiddleware, async (c) => {
  try {
    console.log('[Database Viewer] Fetching all structured data...');

    // Fetch all data from different prefixes
    const [
      users,
      sessions,
      warehouses,
      batches,
      procurements,
      pendingRegs,
      pendingWarehouses,
      farmerBatches,
      driverDeliveries,
      farmerVerifications,
      activities,
      loginHistoryData
    ] = await Promise.all([
      kv.getByPrefix('user:'),
      kv.getByPrefix('session:'),
      kv.getByPrefix('warehouse:'),
      kv.getByPrefix('batch:'),
      kv.getByPrefix('procurement:'),
      kv.getByPrefix('pending_reg:'),
      kv.getByPrefix('pending_warehouse:'),
      kv.getByPrefix('farmer_batch:'),
      kv.getByPrefix('driver_delivery:'),
      kv.getByPrefix('farmer_verification:'),
      kv.getByPrefix('activity:'),
      kv.getByPrefix('login_history:')
    ]);

    // Filter and clean data
    const cleanUsers = users.filter(u => u && u.id && u.email && !u.id.includes('email')).map(u => {
      const { passwordHash, ...rest } = u;
      return rest;
    });

    const cleanPendingRegs = pendingRegs.map(p => {
      const { passwordHash, ...rest } = p;
      return rest;
    });

    const cleanPendingWarehouses = pendingWarehouses.map(p => {
      const { passwordHash, ...rest } = p;
      return rest;
    });

    // Process login history (it's an array stored per user)
    const allLoginHistory: any[] = [];
    loginHistoryData.forEach((historyArray, userId) => {
      if (Array.isArray(historyArray)) {
        historyArray.forEach((entry: any) => {
          allLoginHistory.push({
            userId,
            ...entry
          });
        });
      }
    });

    console.log(`[Database Viewer] Loaded data: ${cleanUsers.length} users, ${warehouses.length} warehouses, ${batches.length} batches`);

    return c.json({
      users: cleanUsers,
      sessions: sessions,
      warehouses: warehouses,
      batches: batches,
      procurements: procurements,
      pendingRegs: cleanPendingRegs,
      pendingWarehouses: cleanPendingWarehouses,
      farmerBatches: farmerBatches,
      driverDeliveries: driverDeliveries,
      farmerVerifications: farmerVerifications.filter(v => v && v.id),
      activities: activities,
      loginHistory: allLoginHistory,
      summary: {
        totalUsers: cleanUsers.length,
        totalWarehouses: warehouses.length,
        totalBatches: batches.length,
        totalActivities: activities.length,
        totalSessions: sessions.length,
        pendingApprovals: cleanPendingRegs.length + cleanPendingWarehouses.length
      }
    });
  } catch (error) {
    console.error('[Database Viewer] Error fetching all data:', error);
    return c.json({ error: 'Failed to fetch database data' }, 500);
  }
});

// ==================== DATABASE CLEANUP UTILITIES ====================

// POST - Clean up deleted warehouses (Admin only)
app.post("/make-server-86ad68cb/admin/cleanup-warehouses", authMiddleware, adminMiddleware, async (c) => {
  try {
    console.log('[Warehouse Cleanup] Starting warehouse cleanup...');
    
    // Get all warehouses
    const allWarehouses = await kv.getByPrefix('warehouse:');
    console.log(`[Warehouse Cleanup] Found ${allWarehouses.length} total warehouse records`);
    
    // Log each warehouse for debugging
    allWarehouses.forEach(wh => {
      console.log(`[Warehouse Cleanup] - ${wh.warehouseName || wh.name}: status=${wh.status || 'no status'}, id=${wh.id}`);
    });
    
    // Find warehouses to delete (inactive, deleted, or duplicate/old records)
    const warehousesToDelete = allWarehouses.filter(wh => {
      // Delete if status is not active
      if (wh.status && wh.status !== 'active') {
        console.log(`[Warehouse Cleanup] Marking ${wh.warehouseName || wh.name} for deletion (status: ${wh.status})`);
        return true;
      }
      return false;
    });
    
    console.log(`[Warehouse Cleanup] Found ${warehousesToDelete.length} warehouses to delete`);
    
    // Delete marked warehouses
    const deletedWarehouses = [];
    for (const wh of warehousesToDelete) {
      try {
        await kv.del(`warehouse:${wh.id}`);
        deletedWarehouses.push({
          id: wh.id,
          name: wh.warehouseName || wh.name,
          status: wh.status
        });
        console.log(`[Warehouse Cleanup] Deleted warehouse: ${wh.warehouseName || wh.name} (${wh.id})`);
      } catch (error) {
        console.error(`[Warehouse Cleanup] Error deleting warehouse ${wh.id}:`, error);
      }
    }
    
    // Get remaining warehouses
    const remainingWarehouses = await kv.getByPrefix('warehouse:');
    console.log(`[Warehouse Cleanup] Cleanup complete. Remaining warehouses: ${remainingWarehouses.length}`);
    
    return c.json({
      success: true,
      message: 'Warehouse cleanup completed',
      deleted: deletedWarehouses,
      deletedCount: deletedWarehouses.length,
      remainingCount: remainingWarehouses.length,
      remainingWarehouses: remainingWarehouses.map(wh => ({
        id: wh.id,
        name: wh.warehouseName || wh.name,
        status: wh.status || 'active'
      }))
    });
  } catch (error) {
    console.error('[Warehouse Cleanup] Error:', error);
    return c.json({ error: 'Warehouse cleanup failed' }, 500);
  }
});

// POST - Delete ALL warehouses EXCEPT a specific list (Admin only - for cleanup)
app.post("/make-server-86ad68cb/admin/cleanup-warehouses-except", authMiddleware, adminMiddleware, async (c) => {
  try {
    const body = await c.req.json();
    const { keepWarehouseIds } = body; // Array of warehouse IDs to keep
    
    console.log('[Warehouse Cleanup] Starting selective warehouse cleanup...');
    console.log('[Warehouse Cleanup] Warehouses to keep:', keepWarehouseIds);
    
    // Get all warehouses
    const allWarehouses = await kv.getByPrefix('warehouse:');
    console.log(`[Warehouse Cleanup] Found ${allWarehouses.length} total warehouse records`);
    
    // Find warehouses to delete (all except the ones to keep)
    const warehousesToDelete = allWarehouses.filter(wh => 
      !keepWarehouseIds.includes(wh.id)
    );
    
    console.log(`[Warehouse Cleanup] Will delete ${warehousesToDelete.length} warehouses`);
    
    // Delete marked warehouses
    const deletedWarehouses = [];
    for (const wh of warehousesToDelete) {
      try {
        await kv.del(`warehouse:${wh.id}`);
        deletedWarehouses.push({
          id: wh.id,
          name: wh.warehouseName || wh.name
        });
        console.log(`[Warehouse Cleanup] Deleted warehouse: ${wh.warehouseName || wh.name} (${wh.id})`);
      } catch (error) {
        console.error(`[Warehouse Cleanup] Error deleting warehouse ${wh.id}:`, error);
      }
    }
    
    // Get remaining warehouses
    const remainingWarehouses = await kv.getByPrefix('warehouse:');
    console.log(`[Warehouse Cleanup] Cleanup complete. Remaining warehouses: ${remainingWarehouses.length}`);
    
    return c.json({
      success: true,
      message: `Deleted ${deletedWarehouses.length} warehouses, kept ${remainingWarehouses.length}`,
      deleted: deletedWarehouses,
      deletedCount: deletedWarehouses.length,
      remainingCount: remainingWarehouses.length,
      remainingWarehouses: remainingWarehouses.map(wh => ({
        id: wh.id,
        name: wh.warehouseName || wh.name,
        status: wh.status || 'active'
      }))
    });
  } catch (error) {
    console.error('[Warehouse Cleanup] Error:', error);
    return c.json({ error: 'Warehouse cleanup failed' }, 500);
  }
});

// POST - Delete specific warehouse by ID (Admin only)
app.post("/make-server-86ad68cb/admin/delete-warehouse/:id", authMiddleware, adminMiddleware, async (c) => {
  try {
    const warehouseId = c.req.param('id');
    const warehouse = await kv.get(`warehouse:${warehouseId}`);
    
    if (!warehouse) {
      return c.json({ error: 'Warehouse not found' }, 404);
    }
    
    await kv.del(`warehouse:${warehouseId}`);
    
    console.log(`[Delete Warehouse] Deleted warehouse: ${warehouse.warehouseName} (${warehouseId})`);
    
    return c.json({
      success: true,
      message: 'Warehouse deleted successfully',
      deleted: {
        id: warehouseId,
        name: warehouse.warehouseName || warehouse.name
      }
    });
  } catch (error) {
    console.error('[Delete Warehouse] Error:', error);
    return c.json({ error: 'Failed to delete warehouse' }, 500);
  }
});

// GET - List all warehouses with their status (Admin only - for debugging)
app.get("/make-server-86ad68cb/admin/warehouses-debug", authMiddleware, adminMiddleware, async (c) => {
  try {
    const allWarehouses = await kv.getByPrefix('warehouse:');
    
    const warehouseList = allWarehouses.map(wh => ({
      id: wh.id,
      name: wh.warehouseName || wh.name || 'Unnamed',
      status: wh.status || 'no status',
      managerId: wh.managerId,
      managerName: wh.managerName,
      currentStock: wh.currentStockKg || 0,
      maxCapacity: wh.maxCapacityKg || 0,
      createdAt: wh.createdAt
    }));
    
    return c.json({
      total: warehouseList.length,
      active: warehouseList.filter(w => w.status === 'active' || w.status === 'no status').length,
      inactive: warehouseList.filter(w => w.status !== 'active' && w.status !== 'no status').length,
      warehouses: warehouseList
    });
  } catch (error) {
    console.error('[Warehouses Debug] Error:', error);
    return c.json({ error: 'Failed to fetch warehouses' }, 500);
  }
});

console.log('Database viewer routes initialized successfully');
console.log('Warehouse cleanup utilities registered');

// ==================== DIAGNOSTIC ENDPOINT ====================
// GET - Diagnose Warehouse Stock Issue
app.get("/make-server-86ad68cb/diagnose-warehouse/:warehouseEmail", authMiddleware, async (c) => {
  try {
    const warehouseEmail = c.req.param('warehouseEmail');
    console.log(`[Diagnose] Checking warehouse: ${warehouseEmail}`);
    
    // Find warehouse user
    const allUsers = await kv.getByPrefix('user:');
    const warehouseUser = allUsers.find(u => u.email === warehouseEmail && u.role === 'warehouse');
    
    if (!warehouseUser) {
      return c.json({ 
        error: 'Warehouse not found',
        searchedEmail: warehouseEmail,
        totalUsers: allUsers.length
      }, 404);
    }
    
    console.log(`[Diagnose] Found warehouse user: ${warehouseUser.id}`);
    
    // Get all batches
    const allBatches = await kv.getByPrefix('batch:');
    
    // Find batches for this warehouse
    const warehouseBatches = allBatches.filter(b => 
      b.warehouseId === warehouseUser.id ||
      b.warehouseUserId === warehouseUser.id ||
      b.destination?.toLowerCase() === warehouseUser.warehouseName?.toLowerCase() ||
      b.destination?.toLowerCase() === warehouseUser.fullName?.toLowerCase() ||
      b.warehouseName?.toLowerCase() === warehouseUser.warehouseName?.toLowerCase()
    );
    
    // Get delivered batches
    const deliveredBatches = warehouseBatches.filter(b => b.status === 'delivered');
    
    // Get stock movements
    const allMovements = await kv.getByPrefix('stock_movement:');
    const warehouseMovements = allMovements.filter(m => 
      m.warehouseId === warehouseUser.id ||
      m.warehouseUserId === warehouseUser.id
    );
    
    // Calculate expected stock
    const expectedStock = deliveredBatches.reduce((sum, b) => sum + (b.weight || 0), 0);
    const movementStock = warehouseMovements
      .filter(m => m.type === 'in')
      .reduce((sum, m) => sum + (m.weightKg || 0), 0);
    
    const diagnosis = {
      warehouse: {
        id: warehouseUser.id,
        email: warehouseUser.email,
        name: warehouseUser.warehouseName || warehouseUser.fullName,
        currentStock: warehouseUser.currentStock || 0,
        currentStockKg: warehouseUser.currentStockKg || 0,
        capacity: warehouseUser.capacity || 0,
        maxCapacityKg: warehouseUser.maxCapacityKg || 0,
        gradeAStock: warehouseUser.gradeAStock || 0,
        gradeBStock: warehouseUser.gradeBStock || 0,
        gradeCStock: warehouseUser.gradeCStock || 0
      },
      batches: {
        total: warehouseBatches.length,
        delivered: deliveredBatches.length,
        deliveredBatches: deliveredBatches.map(b => ({
          batchId: b.batchId,
          weight: b.weight,
          grade: b.gradeQuality,
          status: b.status,
          warehouseId: b.warehouseId,
          destination: b.destination,
          deliveredAt: b.deliveredAt
        })),
        expectedStockFromBatches: expectedStock
      },
      movements: {
        total: warehouseMovements.length,
        inbound: warehouseMovements.filter(m => m.type === 'in').length,
        outbound: warehouseMovements.filter(m => m.type === 'out').length,
        stockFromMovements: movementStock,
        movements: warehouseMovements.map(m => ({
          id: m.id,
          type: m.type,
          weight: m.weightKg,
          batchId: m.batchId,
          timestamp: m.timestamp,
          balanceAfter: m.balanceAfter
        }))
      },
      analysis: {
        stockMismatch: expectedStock !== (warehouseUser.currentStock || 0),
        expectedStock: expectedStock,
        actualStock: warehouseUser.currentStock || 0,
        difference: expectedStock - (warehouseUser.currentStock || 0),
        movementsMatch: movementStock === (warehouseUser.currentStock || 0)
      }
    };
    
    console.log(`[Diagnose] Analysis complete:`, diagnosis.analysis);
    
    return c.json(diagnosis);
  } catch (error) {
    console.error('[Diagnose] Error:', error);
    return c.json({ error: 'Internal server error', details: String(error) }, 500);
  }
});

console.log('Diagnostic endpoint registered');
console.log('Server starting...');
console.log('All routes registered, serving app...');

// Mount auth routes
app.route("/make-server-86ad68cb/auth", auth);

// ==================== STOCK REQUEST ENDPOINTS ====================

// Get available warehouse managers (for dropdown)
app.get("/make-server-86ad68cb/warehouse-managers/list", authMiddleware, async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    
    // Filter only warehouse managers
    const warehouseManagers = allUsers
      .filter(user => user && user.role === 'warehouse_manager')
      .map(user => ({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      }));
    
    return c.json({ warehouseManagers });
  } catch (error) {
    console.error('Error fetching warehouse managers:', error);
    return c.json({ error: 'Failed to fetch warehouse managers' }, 500);
  }
});

// Processing Unit: Create stock request
app.post("/make-server-86ad68cb/processing-unit/stock-requests", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    // Verify user is processing unit
    if (user.role !== 'processing_unit') {
      return c.json({ error: 'Only processing units can create stock requests' }, 403);
    }
    
    const body = await c.req.json();
    const { quantity, grade, tobaccoType, varietyType, moistureContent, cureType, urgencyLevel, notes, warehouseManagerId, warehouseManagerName, warehouseManagerEmail } = body;
    
    // Validate required fields
    if (!quantity || !grade || !warehouseManagerId) {
      return c.json({ error: 'Quantity, grade, and warehouse manager are required' }, 400);
    }
    
    // Create stock request
    const requestId = generateId();
    const stockRequest = {
      id: requestId,
      processingUnitId: user.id,
      processingUnitName: user.fullName,
      processingUnitEmail: user.email,
      quantity: Number(quantity),
      grade,
      tobaccoType: tobaccoType || '',
      varietyType: varietyType || '',
      moistureContent: moistureContent || '',
      cureType: cureType || '',
      urgencyLevel: urgencyLevel || 'normal',
      notes: notes || '',
      warehouseManagerId: warehouseManagerId,
      warehouseManagerName: warehouseManagerName || '',
      warehouseManagerEmail: warehouseManagerEmail || '',
      status: 'pending_wm_review', // Warehouse Manager review
      assignedWarehouseId: null,
      assignedWarehouseName: null,
      assignedDriverId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      wmReviewedAt: null,
      warehouseAcceptedAt: null,
      driverAssignedAt: null,
      deliveredAt: null,
    };
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    await kv.set(`stock_request_by_processing_unit:${user.id}:${requestId}`, requestId);
    await kv.set(`stock_request_by_wm:${warehouseManagerId}:${requestId}`, requestId);
    
    console.log(`Stock request ${requestId} created by ${user.email}`);
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error creating stock request:', error);
    return c.json({ error: 'Failed to create stock request' }, 500);
  }
});

// Processing Unit: Get own stock requests
app.get("/make-server-86ad68cb/processing-unit/stock-requests", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'processing_unit') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const allRequests = await kv.getByPrefix('stock_request:');
    const myRequests = allRequests.filter(req => req.processingUnitId === user.id);
    
    // Sort by creation date (newest first)
    myRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ requests: myRequests });
  } catch (error) {
    console.error('Error fetching stock requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Warehouse Manager: Get all pending stock requests
app.get("/make-server-86ad68cb/warehouse-manager/stock-requests", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse_manager') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const allRequests = await kv.getByPrefix('stock_request:');
    
    // Filter only requests assigned to this warehouse manager
    const myRequests = allRequests.filter(req => req.warehouseManagerId === user.id);
    
    // Sort by creation date (newest first)
    myRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ requests: myRequests });
  } catch (error) {
    console.error('Error fetching stock requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Warehouse Manager: Get warehouses under their management
app.get("/make-server-86ad68cb/warehouse-manager/warehouses", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse_manager') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    // Get all warehouses managed by this warehouse manager
    const allWarehouses = await kv.getByPrefix('warehouse:');
    
    // Filter warehouses managed by this warehouse manager
    const myWarehouses = allWarehouses
      .filter(warehouse => warehouse && warehouse.managerId === user.id)
      .map(warehouse => ({
        id: warehouse.id,
        name: warehouse.warehouseName,
        capacity: warehouse.capacity || 0,
        currentStock: warehouse.currentStock || 0,
        city: warehouse.city || '',
        state: warehouse.state || '',
        warehouseType: warehouse.warehouseType || 'storage',
        status: warehouse.status || 'active',
      }))
      .filter(warehouse => warehouse.status === 'active'); // Only return active warehouses
    
    return c.json({ warehouses: myWarehouses });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    return c.json({ error: 'Failed to fetch warehouses' }, 500);
  }
});

// Warehouse Manager: Assign stock request to warehouse
app.post("/make-server-86ad68cb/warehouse-manager/stock-requests/:requestId/assign", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse_manager') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { warehouseId, warehouseName } = body;
    
    if (!warehouseId || !warehouseName) {
      return c.json({ error: 'Warehouse ID and name are required' }, 400);
    }
    
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.status !== 'pending_wm_review') {
      return c.json({ error: 'Stock request is not pending review' }, 400);
    }
    
    // Update request
    stockRequest.status = 'pending_warehouse_acceptance';
    stockRequest.assignedWarehouseId = warehouseId;
    stockRequest.assignedWarehouseName = warehouseName;
    stockRequest.assignedWarehouseManagerId = user.id;
    stockRequest.wmReviewedAt = new Date().toISOString();
    stockRequest.updatedAt = new Date().toISOString();
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    await kv.set(`stock_request_by_warehouse:${warehouseId}:${requestId}`, requestId);
    
    console.log(`Stock request ${requestId} assigned to warehouse ${warehouseId} by ${user.email}`);
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error assigning stock request:', error);
    return c.json({ error: 'Failed to assign request' }, 500);
  }
});

// Warehouse: Get assigned stock requests
app.get("/make-server-86ad68cb/warehouse/stock-requests", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const allRequests = await kv.getByPrefix('stock_request:');
    const myRequests = allRequests.filter(req => req.assignedWarehouseId === user.id);
    
    // Sort by creation date (newest first)
    myRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ requests: myRequests });
  } catch (error) {
    console.error('Error fetching stock requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Warehouse: Accept/Reject stock request
app.post("/make-server-86ad68cb/warehouse/stock-requests/:requestId/respond", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { action, rejectionReason } = body; // action: 'accept' or 'reject'
    
    if (!action || !['accept', 'reject'].includes(action)) {
      return c.json({ error: 'Invalid action' }, 400);
    }
    
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.assignedWarehouseId !== user.id) {
      return c.json({ error: 'This request is not assigned to your warehouse' }, 403);
    }
    
    if (stockRequest.status !== 'pending_warehouse_acceptance') {
      return c.json({ error: 'Stock request is not pending acceptance' }, 400);
    }
    
    if (action === 'accept') {
      stockRequest.status = 'pending_driver_assignment';
      stockRequest.warehouseAcceptedAt = new Date().toISOString();
    } else {
      stockRequest.status = 'rejected_by_warehouse';
      stockRequest.rejectionReason = rejectionReason || 'No reason provided';
      stockRequest.rejectedAt = new Date().toISOString();
    }
    
    stockRequest.updatedAt = new Date().toISOString();
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    
    console.log(`Stock request ${requestId} ${action}ed by warehouse ${user.email}`);
    
    // Create notification for all drivers when warehouse accepts request
    if (action === 'accept') {
      try {
        const allUsers = await kv.getByPrefix('user:');
        const drivers = allUsers.filter(u => u.role === 'driver');
        
        // Create notification for each driver
        for (const driver of drivers) {
          const notificationId = crypto.randomUUID();
          const notification = {
            id: notificationId,
            userId: driver.id,
            type: 'shipment_available',
            title: 'New Shipment Available',
            message: `${stockRequest.quantity} kg of ${stockRequest.tobaccoType} (Grade ${stockRequest.grade}) ready for pickup from ${user.warehouseName || 'warehouse'} to ${stockRequest.processingUnitName}`,
            relatedId: requestId,
            relatedType: 'stock_request',
            metadata: {
              requestId: requestId,
              processingUnitName: stockRequest.processingUnitName,
              warehouseName: user.warehouseName || 'Warehouse',
              quantity: stockRequest.quantity,
              tobaccoType: stockRequest.tobaccoType,
              grade: stockRequest.grade,
            },
            isRead: false,
            createdAt: new Date().toISOString(),
          };
          
          await kv.set(`notification:${notificationId}`, notification);
          await kv.set(`notification_by_user:${driver.id}:${notificationId}`, notificationId);
        }
        
        console.log(`Created shipment notifications for ${drivers.length} drivers`);
        
        // Return with driver count
        return c.json({ 
          success: true, 
          request: stockRequest,
          driversNotified: drivers.length 
        });
      } catch (error) {
        console.error('Error creating driver notifications:', error);
        // Don't fail the request if notification creation fails
      }
    }
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error responding to stock request:', error);
    return c.json({ error: 'Failed to respond to request' }, 500);
  }
});

// Driver: Get available stock requests (pending driver assignment)
app.get("/make-server-86ad68cb/driver/stock-requests", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'driver') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const allRequests = await kv.getByPrefix('stock_request:');
    
    // Filter: pending driver assignment OR assigned to this driver
    const availableRequests = allRequests.filter(req => 
      req.status === 'pending_driver_assignment' || 
      (req.assignedDriverId === user.id && ['accepted_by_driver', 'in_transit', 'delivered'].includes(req.status))
    );
    
    // Sort by creation date (newest first)
    availableRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return c.json({ requests: availableRequests });
  } catch (error) {
    console.error('Error fetching stock requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Driver: Accept stock request and start delivery
app.post("/make-server-86ad68cb/driver/stock-requests/:requestId/accept", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'driver') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { vehicleNumber, estimatedDeliveryDate } = body;
    
    if (!vehicleNumber) {
      return c.json({ error: 'Vehicle number is required' }, 400);
    }
    
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.status !== 'pending_driver_assignment') {
      return c.json({ error: 'Stock request is not available for assignment' }, 400);
    }
    
    // Update request - set to accepted_by_driver status (not yet picked up)
    stockRequest.status = 'accepted_by_driver';
    stockRequest.assignedDriverId = user.id;
    stockRequest.assignedDriverName = user.fullName;
    stockRequest.vehicleNumber = vehicleNumber;
    stockRequest.estimatedDeliveryDate = estimatedDeliveryDate || '';
    stockRequest.driverAssignedAt = new Date().toISOString();
    stockRequest.updatedAt = new Date().toISOString();
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    await kv.set(`stock_request_by_driver:${user.id}:${requestId}`, requestId);
    
    console.log(`Stock request ${requestId} accepted by driver ${user.email}`);
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error accepting stock request:', error);
    return c.json({ error: 'Failed to accept request' }, 500);
  }
});

// Driver: Confirm pickup from warehouse
app.post("/make-server-86ad68cb/driver/stock-requests/:requestId/confirm-pickup", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'driver') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { pickupNotes } = body;
    
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.assignedDriverId !== user.id) {
      return c.json({ error: 'This delivery is not assigned to you' }, 403);
    }
    
    if (stockRequest.status !== 'accepted_by_driver') {
      return c.json({ error: 'Stock request must be in accepted status to confirm pickup' }, 400);
    }
    
    // Update request to in_transit after pickup confirmation
    stockRequest.status = 'in_transit';
    stockRequest.pickupNotes = pickupNotes || '';
    stockRequest.pickedUpAt = new Date().toISOString();
    stockRequest.updatedAt = new Date().toISOString();
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    
    console.log(`Stock request ${requestId} pickup confirmed by driver ${user.email}`);
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error confirming pickup:', error);
    return c.json({ error: 'Failed to confirm pickup' }, 500);
  }
});

// Driver: Mark delivery as completed
app.post("/make-server-86ad68cb/driver/stock-requests/:requestId/complete", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'driver') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { deliveryNotes, actualQuantityDelivered } = body;
    
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.assignedDriverId !== user.id) {
      return c.json({ error: 'This delivery is not assigned to you' }, 403);
    }
    
    if (stockRequest.status !== 'in_transit') {
      return c.json({ error: 'Delivery is not in transit' }, 400);
    }
    
    // Update request
    stockRequest.status = 'delivered';
    stockRequest.deliveryNotes = deliveryNotes || '';
    stockRequest.actualQuantityDelivered = actualQuantityDelivered || stockRequest.quantity;
    stockRequest.deliveredAt = new Date().toISOString();
    stockRequest.updatedAt = new Date().toISOString();
    
    await kv.set(`stock_request:${requestId}`, stockRequest);
    
    console.log(`Stock request ${requestId} marked as delivered by driver ${user.email}`);
    
    return c.json({ success: true, request: stockRequest });
  } catch (error) {
    console.error('Error completing delivery:', error);
    return c.json({ error: 'Failed to complete delivery' }, 500);
  }
});

// Warehouse: Get available drivers
app.get("/make-server-86ad68cb/warehouse/available-drivers", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    // Get all users with driver role
    const allDrivers = await kv.getByPrefix('user:');
    const drivers = allDrivers.filter(u => u.role === 'driver');
    
    console.log(`Found ${drivers.length} available drivers for warehouse ${user.email}`);
    
    return c.json({ drivers });
  } catch (error) {
    console.error('Error fetching drivers:', error);
    return c.json({ error: 'Failed to fetch drivers' }, 500);
  }
});

// Warehouse: Create shipment for stock request
app.post("/make-server-86ad68cb/warehouse/stock-requests/:requestId/create-shipment", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'warehouse') {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { driverId, vehicleNumber, estimatedDeliveryDate, shipmentNotes, packingDetails } = body;
    
    console.log('[CreateShipment] Request:', { requestId, driverId, vehicleNumber, estimatedDeliveryDate });
    
    if (!driverId || !vehicleNumber || !estimatedDeliveryDate) {
      return c.json({ error: 'Driver, vehicle number, and estimated delivery date are required' }, 400);
    }
    
    // Validate stock request
    const stockRequest = await kv.get(`stock_request:${requestId}`);
    
    if (!stockRequest) {
      return c.json({ error: 'Stock request not found' }, 404);
    }
    
    if (stockRequest.assignedWarehouseId !== user.id) {
      return c.json({ error: 'This request is not assigned to your warehouse' }, 403);
    }
    
    if (stockRequest.status !== 'pending_driver_assignment') {
      return c.json({ error: 'Stock request is not ready for shipment. Current status: ' + stockRequest.status }, 400);
    }
    
    // Get driver info
    const driver = await kv.get(`user:${driverId}`);
    
    if (!driver || driver.role !== 'driver') {
      return c.json({ error: 'Invalid driver selected' }, 400);
    }
    
    // Update stock request with shipment details
    stockRequest.status = 'in_transit';
    stockRequest.assignedDriverId = driverId;
    stockRequest.assignedDriverName = driver.fullName;
    stockRequest.vehicleNumber = vehicleNumber;
    stockRequest.estimatedDeliveryDate = estimatedDeliveryDate;
    stockRequest.driverAssignedAt = new Date().toISOString();
    stockRequest.updatedAt = new Date().toISOString();
    
    // Optional fields
    if (shipmentNotes) {
      stockRequest.shipmentNotes = shipmentNotes;
    }
    if (packingDetails) {
      stockRequest.packingDetails = packingDetails;
    }
    
    // Save updated request
    await kv.set(`stock_request:${requestId}`, stockRequest);
    await kv.set(`stock_request_by_driver:${driverId}:${requestId}`, requestId);
    
    console.log(`Shipment created for stock request ${requestId} - Driver: ${driver.fullName}, Vehicle: ${vehicleNumber}`);
    
    // Create notification for the assigned driver
    try {
      const notificationId = crypto.randomUUID();
      const notification = {
        id: notificationId,
        userId: driverId,
        type: 'shipment_assigned',
        title: 'Shipment Assigned to You',
        message: `You have been assigned to deliver ${stockRequest.quantity} kg of ${stockRequest.tobaccoType} (Grade ${stockRequest.grade}) from ${user.warehouseName || 'warehouse'} to ${stockRequest.processingUnitName}. Vehicle: ${vehicleNumber}`,
        relatedId: requestId,
        relatedType: 'stock_request',
        metadata: {
          requestId: requestId,
          processingUnitName: stockRequest.processingUnitName,
          warehouseName: user.warehouseName || 'Warehouse',
          quantity: stockRequest.quantity,
          tobaccoType: stockRequest.tobaccoType,
          grade: stockRequest.grade,
          vehicleNumber: vehicleNumber,
          estimatedDeliveryDate: estimatedDeliveryDate,
        },
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      
      await kv.set(`notification:${notificationId}`, notification);
      await kv.set(`notification_by_user:${driverId}:${notificationId}`, notificationId);
      
      console.log(`Created shipment assignment notification for driver ${driver.fullName} (${driverId})`);
    } catch (error) {
      console.error('Error creating driver notification:', error);
      // Don't fail the request if notification creation fails
    }
    
    return c.json({ 
      success: true, 
      request: stockRequest,
      message: 'Shipment created successfully. Driver has been notified.'
    });
  } catch (error: any) {
    console.error('Error creating shipment:', error);
    return c.json({ error: 'Failed to create shipment: ' + (error?.message || String(error)) }, 500);
  }
});

// Start the server
console.log("🌐 Starting Deno server...");

// Wrap Deno.serve in a try-catch to handle any startup errors
try {
  // Test health endpoint before starting
  console.log("✅ All routes registered successfully");
  console.log("📊 Server Statistics:");
  console.log("   - Health check: /make-server-86ad68cb/health");
  console.log("   - Admin setup: /make-server-86ad68cb/setup-admin");
  console.log("   - Total endpoints: 100+");
  
  Deno.serve(app.fetch);
  console.log("✅ Server started successfully and listening for requests");
  console.log("🎉 CropTrace360 Backend is now ONLINE!");
} catch (error: any) {
  console.error("❌ FATAL: Server failed to start");
  console.error("Error type:", error?.constructor?.name);
  console.error("Error message:", error?.message || String(error));
  console.error("Error stack:", error?.stack);
  throw error; // Re-throw to prevent silent failures
}
