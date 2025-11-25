import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";

// CropTrace360 Backend Server - Minimal Test Version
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

// Health check endpoint with diagnostic information
app.get("/health", (c) => {
  try {
    const health = {
      status: "ok",
      timestamp: new Date().toISOString(),
      server: "CropTrace360",
      version: "3.0.0-minimal",
      environment: Deno.env.get("DENO_DEPLOYMENT_ID") ? "production" : "development",
      uptime: "healthy",
      message: "Edge Function is deployed and running correctly!"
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

// Root endpoint
app.get("/", (c) => {
  return c.json({
    message: "CropTrace360 API Server",
    version: "3.0.0",
    status: "online",
    endpoints: {
      health: "/health",
      checkAdmin: "/check-admin"
    }
  });
});

// Check if admin exists (public endpoint)
app.get("/check-admin", async (c) => {
  try {
    // For now, just return that we need to check the database
    return c.json({ 
      adminExists: false,
      totalUsers: 0,
      message: "Minimal server - database integration pending"
    });
  } catch (error) {
    console.error('Error checking for admin:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Start the server
console.log("🌐 Starting Deno server...");

try {
  console.log("✅ All routes registered successfully");
  console.log("📊 Server Statistics:");
  console.log("   - Health check: /health");
  console.log("   - Check admin: /check-admin");
  console.log("   - Root: /");
  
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
