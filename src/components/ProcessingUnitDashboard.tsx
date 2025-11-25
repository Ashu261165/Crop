import { useState } from 'react';
import { getCurrentUser, logout } from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { LogOut, Factory, Package, ClipboardCheck, FileText, User, TrendingUp, AlertCircle, CheckCircle, Menu } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { UserProfile } from './UserProfile';
import { ProcessingUnitProfile } from './ProcessingUnitProfile';
import { ProcessingUnitStockRequests } from './ProcessingUnitStockRequests';
import { cn } from './ui/utils';
import { isFullyAuthenticated } from '../utils/authCheck';

interface ProcessingUnitDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function ProcessingUnitDashboard({ onLogout }: ProcessingUnitDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Safety check - if no user or missing token, redirect to login
  if (!user || !isFullyAuthenticated()) {
    console.error('[ProcessingUnitDashboard] Not fully authenticated, redirecting to login');
    
    // Show a helpful toast message
    toast.error('Session expired. Please log in again.', {
      duration: 3000,
    });
    
    // Clear any partial session data
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    
    // Redirect to login
    setTimeout(() => {
      onLogout();
    }, 500);
    
    return null;
  }

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Factory className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'processing', label: 'Processing Batches', icon: <Package className="w-5 h-5" /> },
    { id: 'quality', label: 'Quality Control', icon: <ClipboardCheck className="w-5 h-5" /> },
    { id: 'inventory', label: 'Inventory', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
    { id: 'stockrequests', label: 'Stock Requests', icon: <Package className="w-5 h-5" /> },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      onLogout();
    } catch (error: any) {
      console.log('[Logout] Completing logout despite error:', error?.message || error);
      toast.success('Logged out successfully');
      onLogout();
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
              <h2 className="mb-2">Welcome back, {user.fullName}!</h2>
              <p className="text-indigo-100">
                Processing Unit Dashboard - Monitor and manage tobacco processing operations
              </p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Active Batches</CardTitle>
                  <Package className="w-4 h-4 text-indigo-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-gray-900">0</div>
                  <p className="text-xs text-gray-600 mt-1">Currently processing</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Pending Quality Check</CardTitle>
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-gray-900">0</div>
                  <p className="text-xs text-gray-600 mt-1">Awaiting inspection</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Completed Today</CardTitle>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-gray-900">0</div>
                  <p className="text-xs text-gray-600 mt-1">Batches processed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Processing Efficiency</CardTitle>
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-gray-900">0%</div>
                  <p className="text-xs text-gray-600 mt-1">Average efficiency</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common processing tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-indigo-600 hover:bg-indigo-700">
                  <Package className="w-4 h-4 mr-2" />
                  Start New Processing Batch
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  Quality Inspection
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Processing Report
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Processing Activity</CardTitle>
                <CardDescription>Latest processing operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-600">
                  <Factory className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p>No recent processing activity</p>
                  <p className="text-sm mt-2">Start a new batch to begin processing</p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'profile':
        return (
          <ProcessingUnitProfile
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            userEmail={user?.email || ''}
          />
        );

      case 'processing':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Processing Batches</CardTitle>
              <CardDescription>Manage tobacco processing batches</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-600">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-gray-900 mb-2">No Processing Batches</h3>
                <p className="mb-4">Start processing tobacco batches from received inventory</p>
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Package className="w-4 h-4 mr-2" />
                  Start New Batch
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'quality':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Quality Control</CardTitle>
              <CardDescription>Monitor and record quality metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-600">
                <ClipboardCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-gray-900 mb-2">No Quality Records</h3>
                <p className="mb-4">Perform quality inspections on processed batches</p>
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  New Quality Check
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'inventory':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Processing Inventory</CardTitle>
              <CardDescription>Track raw materials and finished products</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800 mb-1">Raw Material Stock</p>
                    <p className="text-gray-900">0 kg</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-800 mb-1">Finished Products</p>
                    <p className="text-gray-900">0 kg</p>
                  </div>
                </div>
                <div className="text-center py-8 text-gray-600">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p>No inventory data available</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'reports':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Processing Reports</CardTitle>
              <CardDescription>View and generate processing reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-600">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-gray-900 mb-2">No Reports Available</h3>
                <p className="mb-4">Generate reports once processing activities begin</p>
                <Button variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'stockrequests':
        return (
          <ProcessingUnitStockRequests />
        );

      default:
        return <div>Unknown tab</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900">CropTrace360</h2>
                <Badge className="mt-1 bg-indigo-600">Processing Unit</Badge>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  console.log('[ProcessingUnit] Navigating to:', item.id);
                  setActiveTab(item.id);
                  setSidebarOpen(false); // Close sidebar on mobile after clicking
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer',
                  activeTab === item.id
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-gray-200">
            <div className="mb-3 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-900">{user.fullName}</p>
              <p className="text-xs text-gray-600">{user.email}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <Badge className="bg-indigo-600">Processing Unit</Badge>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}