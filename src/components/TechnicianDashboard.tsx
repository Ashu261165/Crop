import { useState } from 'react';
import { getCurrentUser, logout } from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { LogOut, ClipboardCheck, FileText, TestTube, User, Plus, Search, FileCheck, Package, Menu } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { TechnicianVerification } from './TechnicianVerification';
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { NotificationCenter } from './NotificationCenter';
import { TechnicianProfile } from './TechnicianProfile';
import { cn } from './ui/utils';

interface TechnicianDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function TechnicianDashboard({ onLogout }: TechnicianDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);

  // Safety check - if no user, redirect to login
  if (!user) {
    console.error('[TechnicianDashboard] No user found, redirecting to login');
    onLogout();
    return null;
  }

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <ClipboardCheck className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'verification', label: 'Farmer Verification', icon: <FileCheck className="w-5 h-5" /> },
    { id: 'procurement', label: 'Procurement', icon: <Package className="w-5 h-5" /> },
    { id: 'inspections', label: 'Inspections', icon: <Search className="w-5 h-5" /> },
    { id: 'testing', label: 'Testing', icon: <TestTube className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pending Inspections</CardTitle>
                  <CardDescription>Awaiting inspection</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">0</p>
                  <p className="text-sm text-gray-600">No pending inspections</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tests in Progress</CardTitle>
                  <CardDescription>Currently testing</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">0</p>
                  <p className="text-sm text-gray-600">No active tests</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Completed Today</CardTitle>
                  <CardDescription>Inspections completed</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">0</p>
                  <p className="text-sm text-gray-600">No completed inspections</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common quality control tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-orange-600 hover:bg-orange-700">
                  <Plus className="w-4 h-4 mr-2" />
                  New Quality Inspection
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <TestTube className="w-4 h-4 mr-2" />
                  Record Test Results
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Inspection Report
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case 'profile':
        return (
          <TechnicianProfile
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            userEmail={user?.email || ''}
          />
        );

      case 'verification':
        return <TechnicianVerification />;

      case 'procurement':
        return trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="technician"
          />
        ) : (
          <ProcurementSystem
            userRole="technician"
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        );

      case 'inspections':
        return (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Quality Inspections</CardTitle>
                  <CardDescription>Batch verification and quality control</CardDescription>
                </div>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  <Plus className="w-4 h-4 mr-2" />
                  New Inspection
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <ClipboardCheck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No inspections recorded</p>
                <p className="text-sm mt-2">Start a new inspection to begin quality control</p>
              </div>
            </CardContent>
          </Card>
        );

      case 'testing':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Testing & Analysis</CardTitle>
              <CardDescription>Laboratory test results and analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <TestTube className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No test results available</p>
                <p className="text-sm mt-2">Test results will appear here</p>
              </div>
            </CardContent>
          </Card>
        );

      case 'reports':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Inspection Reports</CardTitle>
              <CardDescription>Generated quality control reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No reports generated</p>
                <p className="text-sm mt-2">Complete inspections to generate reports</p>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center gap-3 px-4 border-b">
          <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-gray-900 text-sm">CropTrace360</h1>
            <Badge className="bg-orange-500 text-xs">Technician Portal</Badge>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === item.id
                  ? "bg-orange-50 text-orange-600 border-r-4 border-orange-600"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 lg:px-8">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-gray-900 text-sm">{user?.fullName}</p>
              <p className="text-xs text-gray-600">{user?.email}</p>
            </div>
            <NotificationCenter />
            <Button variant="outline" onClick={handleLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
