import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { toast } from 'sonner@2.0.3';
import { 
  FileCheck, 
  FileX, 
  Loader2, 
  Search, 
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  AlertCircle
} from 'lucide-react';
import { 
  getPendingVerifications,
  getVerifiedSubmissions,
  getTechnicianDocumentUrl,
  verifyFarmerSubmission,
  rejectFarmerSubmission,
  FarmerVerificationSubmission 
} from '../utils/api';

export function TechnicianVerification() {
  const [pendingSubmissions, setPendingSubmissions] = useState<FarmerVerificationSubmission[]>([]);
  const [verifiedSubmissions, setVerifiedSubmissions] = useState<FarmerVerificationSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'verified' | 'all'>('pending');
  const [selectedSubmission, setSelectedSubmission] = useState<FarmerVerificationSubmission | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectMessage, setRejectMessage] = useState('Please check your details and documents');
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      setIsLoading(true);
      const [pending, verified] = await Promise.all([
        getPendingVerifications(),
        getVerifiedSubmissions()
      ]);
      setPendingSubmissions(pending);
      setVerifiedSubmissions(verified);
    } catch (error: any) {
      console.error('Error loading submissions:', error);
      toast.error('Failed to load verification requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewSubmission = (submission: FarmerVerificationSubmission) => {
    setSelectedSubmission(submission);
    setReviewDialogOpen(true);
  };

  const handleVerify = async () => {
    if (!selectedSubmission) return;

    try {
      setIsProcessing(true);
      await verifyFarmerSubmission(selectedSubmission.userId, selectedSubmission.id);
      toast.success('Documents verified successfully!');
      setReviewDialogOpen(false);
      setSelectedSubmission(null);
      await loadSubmissions();
    } catch (error: any) {
      console.error('Error verifying submission:', error);
      toast.error(error.message || 'Failed to verify submission');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedSubmission) return;

    try {
      setIsProcessing(true);
      await rejectFarmerSubmission(selectedSubmission.userId, selectedSubmission.id, rejectMessage);
      toast.success('Submission marked as not verified. Farmer will be notified.');
      setShowRejectDialog(false);
      setReviewDialogOpen(false);
      setSelectedSubmission(null);
      setRejectMessage('Please check your details and documents');
      await loadSubmissions();
    } catch (error: any) {
      console.error('Error rejecting submission:', error);
      toast.error(error.message || 'Failed to reject submission');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleViewDocument = async (fileName: string) => {
    if (!selectedSubmission) return;

    try {
      const url = await getTechnicianDocumentUrl(
        selectedSubmission.userId,
        selectedSubmission.id,
        fileName
      );
      window.open(url, '_blank');
    } catch (error: any) {
      console.error('Error viewing document:', error);
      toast.error('Failed to load document');
    }
  };

  const getDisplaySubmissions = () => {
    let submissions: FarmerVerificationSubmission[] = [];
    
    if (statusFilter === 'pending') {
      submissions = pendingSubmissions;
    } else if (statusFilter === 'verified') {
      submissions = verifiedSubmissions;
    } else {
      submissions = [...pendingSubmissions, ...verifiedSubmissions];
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      submissions = submissions.filter(
        sub =>
          sub.farmerName.toLowerCase().includes(query) ||
          sub.userEmail.toLowerCase().includes(query) ||
          sub.aadharNumber.includes(query)
      );
    }

    return submissions;
  };

  const displaySubmissions = getDisplaySubmissions();

  const stats = {
    pending: pendingSubmissions.length,
    verified: verifiedSubmissions.length,
    total: pendingSubmissions.length + verifiedSubmissions.length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_verification':
        return (
          <Badge className="bg-yellow-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </Badge>
        );
      case 'verified':
        return (
          <Badge className="bg-green-500 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Verified
          </Badge>
        );
      case 'not_verified':
        return (
          <Badge className="bg-red-500 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Not Verified
          </Badge>
        );
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              Pending Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{stats.pending}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Verified
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{stats.verified}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-blue-500" />
              Total Submissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900">{stats.total}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <CardTitle>Farmer Document Verification</CardTitle>
          <CardDescription>
            Review and verify farmer submitted documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name, email, or Aadhar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending Only</SelectItem>
                <SelectItem value="verified">Verified Only</SelectItem>
                <SelectItem value="all">All Submissions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Submissions Table */}
          {displaySubmissions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileCheck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No submissions found</p>
              {searchQuery && (
                <p className="text-sm mt-2">Try adjusting your search criteria</p>
              )}
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Farmer Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Aadhar Number</TableHead>
                    <TableHead>Farm Size</TableHead>
                    <TableHead>Documents</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displaySubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.farmerName}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {submission.userEmail}
                      </TableCell>
                      <TableCell>{submission.aadharNumber}</TableCell>
                      <TableCell>{submission.farmSizeAcres} acres</TableCell>
                      <TableCell>{submission.documents.length} files</TableCell>
                      <TableCell>{getStatusBadge(submission.status)}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(submission.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewSubmission(submission)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Farmer Verification</DialogTitle>
            <DialogDescription>
              Review farmer details and documents before verification
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Current Status</p>
                  <div className="mt-1">{getStatusBadge(selectedSubmission.status)}</div>
                </div>
                {selectedSubmission.verifiedByName && (
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Verified By</p>
                    <p className="text-gray-900">{selectedSubmission.verifiedByName}</p>
                  </div>
                )}
              </div>

              {/* Farmer Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Farmer Name</p>
                  <p className="text-gray-900">{selectedSubmission.farmerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-gray-900">{selectedSubmission.userEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Aadhar Number</p>
                  <p className="text-gray-900">{selectedSubmission.aadharNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Farm Size</p>
                  <p className="text-gray-900">{selectedSubmission.farmSizeAcres} acres</p>
                </div>
                {selectedSubmission.biometricData && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Biometric Data</p>
                    <p className="text-gray-900">{selectedSubmission.biometricData}</p>
                  </div>
                )}
              </div>

              {/* Documents */}
              <div>
                <h4 className="mb-3">Uploaded Documents</h4>
                <div className="space-y-2">
                  {selectedSubmission.documents.map((doc, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <FileCheck className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-gray-900">{doc.fileName}</p>
                          <p className="text-sm text-gray-600">
                            {(doc.fileSize / 1024).toFixed(2)} KB • {doc.fileType}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDocument(doc.fileName)}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Message */}
              {selectedSubmission.verificationMessage && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <p className="text-gray-900">Verification Message</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {selectedSubmission.verificationMessage}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {selectedSubmission.status === 'pending_verification' && (
                <DialogFooter className="gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setReviewDialogOpen(false)}
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setShowRejectDialog(true)}
                    disabled={isProcessing}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Not Verified
                  </Button>
                  <Button
                    onClick={handleVerify}
                    disabled={isProcessing}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Verified
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Message Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Not Verified</DialogTitle>
            <DialogDescription>
              This message will be sent to the farmer. They can resubmit after reviewing.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 mb-2 block">Message to Farmer</label>
              <Textarea
                value={rejectMessage}
                onChange={(e) => setRejectMessage(e.target.value)}
                rows={4}
                placeholder="Enter the reason for rejection..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Send & Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
