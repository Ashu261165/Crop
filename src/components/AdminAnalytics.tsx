import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  Users, Warehouse, BoxIcon, Package, TrendingUp, ArrowUpCircle, 
  ArrowDownCircle, Clock, Activity, Database, Truck, Loader2 
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AnalyticsData {
  userStats: any;
  warehouseStats: any;
  procurementStats: any;
  stockStats: any;
  assignmentStats: any;
  systemHealth: any;
  recentActivities: any[];
}

export function AdminAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;
      
      console.log('[Session Check] Testing session validity...');
      
      const response = await fetch(`${API_BASE}/check-session`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'X-Session-Token': authToken || '',
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      console.log('[Session Check] Result:', data);
      
      if (data.valid) {
        toast.success(`Session is valid! User: ${data.user.email}, Role: ${data.user.role}`);
      } else {
        toast.error(`Session is invalid: ${data.error}`, {
          description: JSON.stringify(data, null, 2),
          duration: 10000
        });
      }
    } catch (error: any) {
      console.error('[Session Check] Error:', error);
      toast.error('Failed to check session: ' + error.message);
    }
  };

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const authToken = localStorage.getItem('authToken');
      console.log('[AdminAnalytics] Auth token present:', !!authToken);
      console.log('[AdminAnalytics] Token length:', authToken?.length);
      
      if (!authToken) {
        console.error('[AdminAnalytics] No auth token found in localStorage');
        toast.error('Session expired. Please log in again.');
        return;
      }

      const API_BASE = `https://${projectId}.supabase.co/functions/v1/server/make-server-86ad68cb`;
      console.log('[AdminAnalytics] Calling:', `${API_BASE}/admin/analytics`);
      console.log('[AdminAnalytics] Headers:', {
        'X-Session-Token': authToken ? `present (${authToken.length} chars)` : 'missing',
        'Content-Type': 'application/json'
      });
      
      const response = await fetch(
        `${API_BASE}/admin/analytics`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'X-Session-Token': authToken,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('[AdminAnalytics] Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('[AdminAnalytics] API error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        
        // Provide more specific error message for 401
        if (response.status === 401) {
          const errorMsg = errorData.error || 'Session expired or invalid';
          console.error('[AdminAnalytics] Authentication failed:', errorMsg);
          console.error('[AdminAnalytics] Stored token:', authToken?.substring(0, 30) + '...');
          console.error('[AdminAnalytics] This usually means:');
          console.error('  1. The session expired');
          console.error('  2. The session was not properly created during login');
          console.error('  3. The session was deleted/cleared');
          toast.error(`Authentication failed: ${errorMsg}. Please log out and log in again.`, {
            duration: 8000
          });
        } else {
          toast.error(errorData.error || `Server returned ${response.status}: ${response.statusText}`);
        }
        
        throw new Error(errorData.error || `Server returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('[AdminAnalytics] Analytics data received successfully');
      console.log('[AdminAnalytics] Data sections:', Object.keys(data));
      setAnalytics(data.analytics);
      toast.success('Analytics loaded successfully');
    } catch (error: any) {
      console.error('[AdminAnalytics] Error loading analytics:', error);
      toast.error(error.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // First check if session is valid, then load analytics
    const initializeAnalytics = async () => {
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken) {
        console.error('[AdminAnalytics] No auth token found on mount');
        toast.error('Not authenticated. Please log in.', {
          duration: 5000
        });
        setLoading(false);
        return;
      }
      
      console.log('[AdminAnalytics] Component mounted, checking session...');
      
      // Quick session check before loading analytics
      try {
        const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb`;
        const sessionCheck = await fetch(`${API_BASE}/check-session`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'X-Session-Token': authToken,
            'Content-Type': 'application/json'
          }
        });
        
        const sessionResult = await sessionCheck.json();
        
        if (!sessionResult.valid) {
          console.error('[AdminAnalytics] Session is invalid:', sessionResult.error);
          toast.error(`Session invalid: ${sessionResult.error}. Please log out and log back in.`, {
            duration: 8000
          });
          setLoading(false);
          return;
        }
        
        console.log('[AdminAnalytics] Session is valid, loading analytics...');
        await loadAnalytics();
      } catch (error) {
        console.error('[AdminAnalytics] Session check failed:', error);
        // Try loading analytics anyway in case check-session endpoint had an issue
        await loadAnalytics();
      }
    };
    
    initializeAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
        <p className="ml-3 text-gray-600">Loading analytics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No analytics data available</p>
        <div className="flex gap-3 justify-center mt-4">
          <Button onClick={loadAnalytics}>
            Load Analytics
          </Button>
          <Button onClick={checkSession} variant="outline">
            Test Session
          </Button>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          If loading fails, use "Test Session" to diagnose authentication issues
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Level Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {analytics.userStats?.total || 0}
                </p>
                <p className="text-sm text-green-600 mt-1">
                  {analytics.userStats?.active || 0} active
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Warehouses</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {analytics.warehouseStats?.total || 0}
                </p>
                <p className="text-sm text-green-600 mt-1">
                  {analytics.warehouseStats?.active || 0} active
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Warehouse className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Stock</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {(analytics.warehouseStats?.totalCurrentStockKg || 0).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600 mt-1">kg</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <BoxIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Batches</p>
                <p className="text-3xl font-semibold text-gray-900 mt-1">
                  {analytics.procurementStats?.totalBatches || 0}
                </p>
                <p className="text-sm text-orange-600 mt-1">
                  {analytics.assignmentStats?.activeAssignments || 0} in transit
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Users by Role</CardTitle>
            <CardDescription>Currently active users in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className="bg-green-600">Farmers</Badge>
                  <span className="text-sm text-gray-600">Tobacco producers</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{analytics.userStats?.byRole?.activeFarmers || 0}</p>
                  <p className="text-xs text-gray-600">of {analytics.userStats?.byRole?.farmers || 0}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className="bg-blue-600">Drivers</Badge>
                  <span className="text-sm text-gray-600">Transport fleet</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{analytics.userStats?.byRole?.activeDrivers || 0}</p>
                  <p className="text-xs text-gray-600">of {analytics.userStats?.byRole?.drivers || 0}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className="bg-orange-600">Technicians</Badge>
                  <span className="text-sm text-gray-600">Quality inspectors</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{analytics.userStats?.byRole?.activeTechnicians || 0}</p>
                  <p className="text-xs text-gray-600">of {analytics.userStats?.byRole?.technicians || 0}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className="bg-purple-600">Warehouse Mgrs</Badge>
                  <span className="text-sm text-gray-600">Storage managers</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{analytics.userStats?.byRole?.activeWarehouseManagers || 0}</p>
                  <p className="text-xs text-gray-600">of {analytics.userStats?.byRole?.warehouseManagers || 0}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Warehouse Capacity</CardTitle>
            <CardDescription>Storage utilization across all warehouses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total Capacity</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {(analytics.warehouseStats?.totalCapacityKg || 0).toLocaleString()} kg
                  </p>
                </div>
                <Warehouse className="w-8 h-8 text-blue-600" />
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Current Stock</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    {(analytics.warehouseStats?.totalCurrentStockKg || 0).toLocaleString()} kg
                  </p>
                </div>
                <BoxIcon className="w-8 h-8 text-green-600" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Utilization</span>
                  <span className="font-semibold text-gray-900">
                    {analytics.warehouseStats?.utilizationPercent || 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-600 h-3 rounded-full transition-all"
                    style={{ width: `${Math.min(analytics.warehouseStats?.utilizationPercent || 0, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock by Quality Grade */}
      <Card>
        <CardHeader>
          <CardTitle>Stock by Quality Grade</CardTitle>
          <CardDescription>Total tobacco inventory segregated by quality across all warehouses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-6 border-2 border-green-200">
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-green-600">Grade A</Badge>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-semibold text-green-900 mb-1">
                {(analytics.warehouseStats?.totalGradeAStockKg || 0).toLocaleString()} kg
              </p>
              <p className="text-sm text-green-600">Premium Quality</p>
              <p className="text-xs text-gray-600 mt-2">
                {(analytics.warehouseStats?.totalCurrentStockKg || 0) > 0 
                  ? (((analytics.warehouseStats?.totalGradeAStockKg || 0) / (analytics.warehouseStats?.totalCurrentStockKg || 1)) * 100).toFixed(1)
                  : 0}% of total
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-blue-600">Grade B</Badge>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-semibold text-blue-900 mb-1">
                {(analytics.warehouseStats?.totalGradeBStockKg || 0).toLocaleString()} kg
              </p>
              <p className="text-sm text-blue-600">Standard Quality</p>
              <p className="text-xs text-gray-600 mt-2">
                {(analytics.warehouseStats?.totalCurrentStockKg || 0) > 0 
                  ? (((analytics.warehouseStats?.totalGradeBStockKg || 0) / (analytics.warehouseStats?.totalCurrentStockKg || 1)) * 100).toFixed(1)
                  : 0}% of total
              </p>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 border-2 border-orange-200">
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-orange-600">Grade C</Badge>
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-3xl font-semibold text-orange-900 mb-1">
                {(analytics.warehouseStats?.totalGradeCStockKg || 0).toLocaleString()} kg
              </p>
              <p className="text-sm text-orange-600">Economy Quality</p>
              <p className="text-xs text-gray-600 mt-2">
                {(analytics.warehouseStats?.totalCurrentStockKg || 0) > 0 
                  ? (((analytics.warehouseStats?.totalGradeCStockKg || 0) / (analytics.warehouseStats?.totalCurrentStockKg || 1)) * 100).toFixed(1)
                  : 0}% of total
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Warehouses & Procurement Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Warehouses</CardTitle>
            <CardDescription>Warehouses with highest stock levels</CardDescription>
          </CardHeader>
          <CardContent>
            {(analytics.warehouseStats?.topWarehouses || []).length > 0 ? (
              <div className="space-y-3">
                {(analytics.warehouseStats?.topWarehouses || []).map((wh: any, index: number) => (
                  <div key={wh.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-purple-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{wh.name}</p>
                        <p className="text-xs text-gray-600">{wh.location}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{(wh.currentStockKg || 0).toLocaleString()} kg</p>
                      <p className="text-xs text-gray-600">{wh.utilizationPercent || 0}% full</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No warehouses yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Procurement Overview</CardTitle>
            <CardDescription>Batch and request statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Total Requests</p>
                  <p className="text-2xl font-semibold text-gray-900">{analytics.procurementStats?.totalRequests || 0}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-600">Approved</p>
                  <p className="text-2xl font-semibold text-green-900">{analytics.procurementStats?.approved || 0}</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <p className="text-xs text-yellow-600">Pending</p>
                  <p className="text-2xl font-semibold text-yellow-900">{analytics.procurementStats?.pending || 0}</p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-600">Rejected</p>
                  <p className="text-2xl font-semibold text-red-900">{analytics.procurementStats?.rejected || 0}</p>
                </div>
              </div>

              <div className="border-t pt-3">
                <p className="text-sm text-gray-600 mb-2">Batch Status</p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">In Transit</span>
                    <Badge className="bg-purple-600">
                      {analytics.procurementStats?.batchesByStatus?.in_transit || 0}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Delivered</span>
                    <Badge className="bg-green-600">
                      {analytics.procurementStats?.batchesByStatus?.delivered_to_warehouse || 0}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="border-t pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Weight</span>
                  <span className="font-semibold text-gray-900">
                    {(analytics.procurementStats?.totalWeightKg || 0).toLocaleString()} kg
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-gray-600">Total Value</span>
                  <span className="font-semibold text-gray-900">
                    ${(analytics.procurementStats?.totalValue || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Movements */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Movement Activity</CardTitle>
          <CardDescription>Recent stock in/out operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3 mb-2">
                <ArrowUpCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-green-600">Stock In</span>
              </div>
              <p className="text-2xl font-semibold text-green-900">
                {(analytics.stockStats?.totalStockIn || 0).toLocaleString()} kg
              </p>
            </div>

            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3 mb-2">
                <ArrowDownCircle className="w-5 h-5 text-red-600" />
                <span className="text-sm text-red-600">Stock Out</span>
              </div>
              <p className="text-2xl font-semibold text-red-900">
                {(analytics.stockStats?.totalStockOut || 0).toLocaleString()} kg
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-blue-600">Today</span>
              </div>
              <p className="text-2xl font-semibold text-blue-900">
                {analytics.stockStats?.movementsToday || 0}
              </p>
              <p className="text-xs text-gray-600 mt-1">movements</p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-purple-600" />
                <span className="text-sm text-purple-600">Last 7 Days</span>
              </div>
              <p className="text-2xl font-semibold text-purple-900">
                {analytics.stockStats?.movementsLast7Days || 0}
              </p>
              <p className="text-xs text-gray-600 mt-1">movements</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle>System Health</CardTitle>
          <CardDescription>Overall system status and performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">System Status</p>
                <p className="font-semibold text-gray-900 mt-1">Operational</p>
              </div>
              <Badge className="bg-green-600">Online</Badge>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Total Entities</p>
                <p className="font-semibold text-gray-900 mt-1">
                  {(analytics.systemHealth?.totalEntities || 0).toLocaleString()}
                </p>
              </div>
              <Database className="w-8 h-8 text-blue-600" />
            </div>

            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Active Deliveries</p>
                <p className="font-semibold text-gray-900 mt-1">
                  {analytics.assignmentStats?.activeAssignments || 0}
                </p>
              </div>
              <Truck className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}