import { useState, useEffect } from 'react';
import {
  getCurrentUser,
  logout,
  getFarmerBatches,
  createCropBatch,
  updateCropBatch,
  deleteCropBatch,
  CropBatch,
  submitFarmerDocuments,
  getMyFarmerSubmissions,
  getFarmerDocumentUrl,
  deleteFarmerSubmission,
  FarmerVerificationSubmission,
  verifySession,
} from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  LogOut,
  Sprout,
  Package,
  User,
  Plus,
  FileText,
  Edit,
  Trash2,
  Loader2,
  MapPin,
  Ruler,
  Upload,
  Eye,
  X,
  Shield,
  Mail,
  Award,
  GraduationCap,
  BarChart3,
  Leaf,
  Bell,
  Menu,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import Messaging from './Messaging';
import { ProcurementSystem } from './ProcurementSystem';
import { BatchTracking } from './BatchTracking';
import { NotificationCenter } from './NotificationCenter';
import { FarmerProfile } from './FarmerProfile';
import { FarmLocationMap } from './FarmLocationMap';
import { CertificationTracking } from './CertificationTracking';
import { TrainingRecords } from './TrainingRecords';
import { PerformanceAnalytics } from './PerformanceAnalytics';
import { ESGScoring } from './ESGScoring';
import { cn } from './ui/utils';

interface FarmerDashboardProps {
  onLogout: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function FarmerDashboard({ onLogout }: FarmerDashboardProps) {
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [batches, setBatches] = useState<CropBatch[]>([]);
  const [trackingBatchId, setTrackingBatchId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Document submission state
  const [submissions, setSubmissions] = useState<FarmerVerificationSubmission[]>([]);
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [documentFormData, setDocumentFormData] = useState({
    farmerName: '',
    aadharNumber: '',
    farmSizeAcres: '',
    biometricData: '',
  });
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<CropBatch | null>(null);
  const [deleteSubmissionDialogOpen, setDeleteSubmissionDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<FarmerVerificationSubmission | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    cropType: '',
    variety: '',
    plantingDate: '',
    expectedHarvestDate: '',
    actualHarvestDate: '',
    fieldLocation: '',
    areaSize: '',
    notes: '',
    status: 'planted' as const,
    quality: '',
    quantity: '',
  });

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Sprout className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'batches', label: 'Batches', icon: <Package className="w-5 h-5" /> },
    { id: 'procurement', label: 'Procurement', icon: <Package className="w-5 h-5" /> },
    { id: 'farm-map', label: 'Farm Map', icon: <MapPin className="w-5 h-5" /> },
    { id: 'certifications', label: 'Certifications', icon: <Award className="w-5 h-5" /> },
    { id: 'training', label: 'Training', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'esg', label: 'ESG Score', icon: <Leaf className="w-5 h-5" /> },
    { id: 'documents', label: 'Verification', icon: <Shield className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <Mail className="w-5 h-5" /> },
  ];

  // Verify session on mount
  useEffect(() => {
    const checkSession = async () => {
      const isValid = await verifySession();
      if (!isValid) {
        toast.error('Your session has expired. Please log in again.');
        handleLogout();
      } else {
        loadBatches();
        loadSubmissions();
      }
    };
    
    checkSession();
  }, []);

  const loadBatches = async () => {
    setIsLoading(true);
    try {
      const data = await getFarmerBatches();
      setBatches(data);
    } catch (error: any) {
      console.error('Error loading batches:', error);
      toast.error(error.message || 'Failed to load crop batches');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSubmissions = async () => {
    try {
      const data = await getMyFarmerSubmissions();
      setSubmissions(data);
    } catch (error: any) {
      console.error('Error loading submissions:', error);
    }
  };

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

  const resetForm = () => {
    setFormData({
      cropType: '',
      variety: '',
      plantingDate: '',
      expectedHarvestDate: '',
      actualHarvestDate: '',
      fieldLocation: '',
      areaSize: '',
      notes: '',
      status: 'planted',
      quality: '',
      quantity: '',
    });
  };

  const handleCreateBatch = async () => {
    try {
      await createCropBatch({
        cropType: formData.cropType,
        variety: formData.variety,
        plantingDate: formData.plantingDate,
        expectedHarvestDate: formData.expectedHarvestDate,
        fieldLocation: formData.fieldLocation,
        areaSize: formData.areaSize,
        notes: formData.notes,
      });
      toast.success('Crop batch created successfully');
      setCreateDialogOpen(false);
      resetForm();
      loadBatches();
    } catch (error: any) {
      console.error('Error creating batch:', error);
      toast.error(error.message || 'Failed to create crop batch');
    }
  };

  const handleEditBatch = (batch: CropBatch) => {
    setSelectedBatch(batch);
    setFormData({
      cropType: batch.cropType,
      variety: batch.variety,
      plantingDate: batch.plantingDate,
      expectedHarvestDate: batch.expectedHarvestDate,
      actualHarvestDate: batch.actualHarvestDate || '',
      fieldLocation: batch.fieldLocation,
      areaSize: batch.areaSize,
      notes: batch.notes,
      status: batch.status,
      quality: batch.quality || '',
      quantity: batch.quantity || '',
    });
    setEditDialogOpen(true);
  };

  const handleUpdateBatch = async () => {
    if (!selectedBatch) return;

    try {
      await updateCropBatch(selectedBatch.id, formData);
      toast.success('Crop batch updated successfully');
      setEditDialogOpen(false);
      resetForm();
      loadBatches();
    } catch (error: any) {
      console.error('Error updating batch:', error);
      toast.error(error.message || 'Failed to update crop batch');
    }
  };

  const handleDeleteClick = (batch: CropBatch) => {
    setSelectedBatch(batch);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedBatch) return;

    try {
      await deleteCropBatch(selectedBatch.id);
      toast.success('Crop batch deleted successfully');
      setDeleteDialogOpen(false);
      setSelectedBatch(null);
      loadBatches();
    } catch (error: any) {
      console.error('Error deleting batch:', error);
      toast.error(error.message || 'Failed to delete crop batch');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      planted: 'bg-blue-500',
      growing: 'bg-green-500',
      ready: 'bg-yellow-500',
      harvested: 'bg-orange-500',
      delivered: 'bg-purple-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const getVerificationStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500',
      approved: 'bg-green-500',
      rejected: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setUploadedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const resetDocumentForm = () => {
    setDocumentFormData({
      farmerName: '',
      aadharNumber: '',
      farmSizeAcres: '',
      biometricData: '',
    });
    setUploadedFiles([]);
  };

  const handleSubmitDocuments = async () => {
    try {
      setIsLoading(true);

      const documentsData = await Promise.all(
        uploadedFiles.map(async (file) => {
          return new Promise<{ fileName: string; fileData: string; fileType: string }>(
            (resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                resolve({
                  fileName: file.name,
                  fileData: reader.result as string,
                  fileType: file.type,
                });
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            }
          );
        })
      );

      await submitFarmerDocuments({
        ...documentFormData,
        documents: documentsData,
      });

      toast.success('Documents submitted successfully');
      setDocumentDialogOpen(false);
      resetDocumentForm();
      loadSubmissions();
    } catch (error: any) {
      console.error('Error submitting documents:', error);
      toast.error(error.message || 'Failed to submit documents');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDocument = async (submissionId: string, fileName: string) => {
    try {
      const url = await getFarmerDocumentUrl(submissionId, fileName);
      window.open(url, '_blank');
    } catch (error: any) {
      console.error('Error viewing document:', error);
      toast.error(error.message || 'Failed to view document');
    }
  };

  const handleDeleteSubmissionClick = (submission: FarmerVerificationSubmission) => {
    setSelectedSubmission(submission);
    setDeleteSubmissionDialogOpen(true);
  };

  const handleDeleteSubmissionConfirm = async () => {
    if (!selectedSubmission) return;

    try {
      setIsLoading(true);
      await deleteFarmerSubmission(selectedSubmission.id);
      toast.success('Verification submission deleted successfully');
      setDeleteSubmissionDialogOpen(false);
      setSelectedSubmission(null);
      loadSubmissions();
    } catch (error: any) {
      console.error('Error deleting submission:', error);
      toast.error(error.message || 'Failed to delete submission');
    } finally {
      setIsLoading(false);
    }
  };

  const statistics = {
    total: batches.length,
    planted: batches.filter((b) => b.status === 'planted').length,
    growing: batches.filter((b) => b.status === 'growing').length,
    ready: batches.filter((b) => b.status === 'ready').length,
    harvested: batches.filter((b) => b.status === 'harvested').length,
    delivered: batches.filter((b) => b.status === 'delivered').length,
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Total Batches</CardTitle>
                  <CardDescription>All crop batches</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.total}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Growing</CardTitle>
                  <CardDescription>Currently growing</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.growing}</p>
                  <Badge className="bg-green-500 mt-2">Active</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ready to Harvest</CardTitle>
                  <CardDescription>Ready for harvest</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.ready}</p>
                  <Badge className="bg-yellow-500 mt-2">Ready</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Harvested</CardTitle>
                  <CardDescription>Recently harvested</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.harvested}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Delivered</CardTitle>
                  <CardDescription>Completed deliveries</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{statistics.delivered}</p>
                  <Badge className="bg-purple-500 mt-2">Complete</Badge>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks for tobacco tracing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full justify-start bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    resetForm();
                    setCreateDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Register New Crop Batch
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => setActiveTab('batches')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View All Batches
                </Button>
              </CardContent>
            </Card>

            {batches.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Batches</CardTitle>
                  <CardDescription>Latest crop batches</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {batches.slice(0, 3).map((batch) => (
                      <div
                        key={batch.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Sprout className="w-4 h-4 text-green-600" />
                            <p className="text-gray-900">{batch.cropType}</p>
                            {batch.variety && (
                              <span className="text-sm text-gray-500">
                                ({batch.variety})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {batch.fieldLocation}
                            </span>
                            <span className="flex items-center gap-1">
                              <Ruler className="w-3 h-3" />
                              {batch.areaSize}
                            </span>
                            <Badge className={getStatusBadge(batch.status)}>
                              {batch.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 'batches':
        return (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Crop Batches</CardTitle>
                  <CardDescription>Manage your tobacco crop batches</CardDescription>
                </div>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    resetForm();
                    setCreateDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Batch
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : batches.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No crop batches registered yet</p>
                  <p className="text-sm mt-2">Click "New Batch" to register your first crop</p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Crop Type</TableHead>
                        <TableHead>Variety</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Area Size</TableHead>
                        <TableHead>Planting Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {batches.map((batch) => (
                        <TableRow key={batch.id}>
                          <TableCell className="text-gray-900">
                            {batch.cropType}
                          </TableCell>
                          <TableCell className="text-sm">
                            {batch.variety || '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {batch.fieldLocation}
                          </TableCell>
                          <TableCell className="text-sm">{batch.areaSize}</TableCell>
                          <TableCell className="text-sm">
                            {new Date(batch.plantingDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(batch.status)}>
                              {batch.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditBatch(batch)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteClick(batch)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'documents':
        return (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Farmer Verification Documents</CardTitle>
                  <CardDescription>
                    Submit your documents for verification
                  </CardDescription>
                </div>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    resetDocumentForm();
                    setDocumentDialogOpen(true);
                  }}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Submit Documents
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No verification submissions yet</p>
                  <p className="text-sm mt-2">
                    Click "Submit Documents" to upload your verification documents
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="border rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-gray-900">{submission.farmerName}</h3>
                            <Badge className={getVerificationStatusBadge(submission.status)}>
                              {submission.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Aadhar Number</p>
                          <p className="text-gray-900">{submission.aadharNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Farm Size</p>
                          <p className="text-gray-900">{submission.farmSizeAcres} acres</p>
                        </div>
                      </div>

                      {submission.documents && submission.documents.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-2">Documents</p>
                          <div className="flex flex-wrap gap-2">
                            {submission.documents.map((doc, idx) => (
                              <Button
                                key={idx}
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewDocument(submission.id, doc.fileName)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                {doc.fileName}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end pt-2 border-t">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteSubmissionClick(submission)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Clear
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'messages':
        return <Messaging />;

      case 'procurement':
        return trackingBatchId ? (
          <BatchTracking
            batchId={trackingBatchId}
            onClose={() => setTrackingBatchId(null)}
            userRole="farmer"
          />
        ) : (
          <ProcurementSystem
            userRole="farmer"
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            onTrackBatch={(batchId) => setTrackingBatchId(batchId)}
          />
        );

      case 'profile':
        return (
          <FarmerProfile
            userId={user?.id || ''}
            userName={user?.fullName || ''}
            userEmail={user?.email || ''}
          />
        );

      case 'farm-map':
        return <FarmLocationMap />;

      case 'certifications':
        return <CertificationTracking />;

      case 'training':
        return <TrainingRecords />;

      case 'analytics':
        return <PerformanceAnalytics />;

      case 'esg':
        return <ESGScoring />;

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
          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
            <span className="text-xl">🌿</span>
          </div>
          <div>
            <h1 className="text-gray-900 text-sm">CropTrace360</h1>
            <Badge className="bg-green-500 text-xs">Farmer Portal</Badge>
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
                  ? "bg-green-50 text-green-600 border-r-4 border-green-600"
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

      {/* Create Batch Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Register New Crop Batch</DialogTitle>
            <DialogDescription>
              Enter the details for your new tobacco crop batch
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="cropType">
                Crop Type <span className="text-red-500">*</span>
              </Label>
              <Input
                id="cropType"
                placeholder="e.g., Virginia Tobacco"
                value={formData.cropType}
                onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="variety">Variety</Label>
              <Input
                id="variety"
                placeholder="e.g., Flue-Cured"
                value={formData.variety}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plantingDate">
                Planting Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="plantingDate"
                type="date"
                value={formData.plantingDate}
                onChange={(e) =>
                  setFormData({ ...formData, plantingDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expectedHarvestDate">Expected Harvest Date</Label>
              <Input
                id="expectedHarvestDate"
                type="date"
                value={formData.expectedHarvestDate}
                onChange={(e) =>
                  setFormData({ ...formData, expectedHarvestDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldLocation">
                Field Location <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fieldLocation"
                placeholder="e.g., North Field A"
                value={formData.fieldLocation}
                onChange={(e) =>
                  setFormData({ ...formData, fieldLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="areaSize">
                Area Size <span className="text-red-500">*</span>
              </Label>
              <Input
                id="areaSize"
                placeholder="e.g., 5 acres"
                value={formData.areaSize}
                onChange={(e) => setFormData({ ...formData, areaSize: e.target.value })}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional information about this batch..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateBatch}
              className="bg-green-600 hover:bg-green-700"
              disabled={
                !formData.cropType ||
                !formData.plantingDate ||
                !formData.fieldLocation ||
                !formData.areaSize
              }
            >
              Create Batch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Batch Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Crop Batch</DialogTitle>
            <DialogDescription>Update the details for this crop batch</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-cropType">Crop Type</Label>
              <Input
                id="edit-cropType"
                value={formData.cropType}
                onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-variety">Variety</Label>
              <Input
                id="edit-variety"
                value={formData.variety}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-plantingDate">Planting Date</Label>
              <Input
                id="edit-plantingDate"
                type="date"
                value={formData.plantingDate}
                onChange={(e) =>
                  setFormData({ ...formData, plantingDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-expectedHarvestDate">Expected Harvest Date</Label>
              <Input
                id="edit-expectedHarvestDate"
                type="date"
                value={formData.expectedHarvestDate}
                onChange={(e) =>
                  setFormData({ ...formData, expectedHarvestDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-actualHarvestDate">Actual Harvest Date</Label>
              <Input
                id="edit-actualHarvestDate"
                type="date"
                value={formData.actualHarvestDate}
                onChange={(e) =>
                  setFormData({ ...formData, actualHarvestDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planted">Planted</SelectItem>
                  <SelectItem value="growing">Growing</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="harvested">Harvested</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-fieldLocation">Field Location</Label>
              <Input
                id="edit-fieldLocation"
                value={formData.fieldLocation}
                onChange={(e) =>
                  setFormData({ ...formData, fieldLocation: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-areaSize">Area Size</Label>
              <Input
                id="edit-areaSize"
                value={formData.areaSize}
                onChange={(e) => setFormData({ ...formData, areaSize: e.target.value })}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateBatch} className="bg-green-600 hover:bg-green-700">
              Update Batch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Batch Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Crop Batch?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this crop batch? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Document Submission Dialog */}
      <Dialog open={documentDialogOpen} onOpenChange={setDocumentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submit Verification Documents</DialogTitle>
            <DialogDescription>
              Upload your documents for farmer verification
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="farmerName">
                Farmer Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="farmerName"
                value={documentFormData.farmerName}
                onChange={(e) =>
                  setDocumentFormData({ ...documentFormData, farmerName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aadharNumber">
                Aadhar Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="aadharNumber"
                value={documentFormData.aadharNumber}
                onChange={(e) =>
                  setDocumentFormData({ ...documentFormData, aadharNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="farmSizeAcres">
                Farm Size (acres) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="farmSizeAcres"
                type="number"
                value={documentFormData.farmSizeAcres}
                onChange={(e) =>
                  setDocumentFormData({ ...documentFormData, farmSizeAcres: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="biometricData">Biometric Data (Optional)</Label>
              <Input
                id="biometricData"
                value={documentFormData.biometricData}
                onChange={(e) =>
                  setDocumentFormData({ ...documentFormData, biometricData: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="documents">
                Upload Documents <span className="text-red-500">*</span>
              </Label>
              <Input
                id="documents"
                type="file"
                multiple
                onChange={handleFileSelect}
                accept="image/*,application/pdf"
              />
              {uploadedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <span className="text-sm">{file.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFile(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDocumentDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitDocuments}
              className="bg-green-600 hover:bg-green-700"
              disabled={
                !documentFormData.farmerName ||
                !documentFormData.aadharNumber ||
                !documentFormData.farmSizeAcres ||
                uploadedFiles.length === 0 ||
                isLoading
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Submit Documents
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Submission Confirmation */}
      <AlertDialog open={deleteSubmissionDialogOpen} onOpenChange={setDeleteSubmissionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Verification Submission?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this verification submission? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSubmissionConfirm} className="bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
