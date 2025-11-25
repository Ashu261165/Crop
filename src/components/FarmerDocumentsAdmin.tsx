import { useState, useEffect } from 'react';
import {
  getAllFarmerSubmissions,
  getAdminFarmerDocumentUrl,
  updateFarmerSubmissionStatus,
  FarmerVerificationSubmission,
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
  Eye,
  Loader2,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  User,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function FarmerDocumentsAdmin() {
  const [submissions, setSubmissions] = useState<FarmerVerificationSubmission[]>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<FarmerVerificationSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<FarmerVerificationSubmission | null>(
    null
  );
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected' | 'pending'>('pending');
  const [reviewNotes, setReviewNotes] = useState('');

  useEffect(() => {
    loadSubmissions();
  }, []);

  useEffect(() => {
    filterSubmissions();
  }, [searchQuery, statusFilter, submissions]);

  const loadSubmissions = async () => {
    setIsLoading(true);
    try {
      const data = await getAllFarmerSubmissions();
      setSubmissions(data);
    } catch (error: any) {
      console.error('Error loading submissions:', error);
      toast.error(error.message || 'Failed to load farmer submissions');
    } finally {
      setIsLoading(false);
    }
  };

  const filterSubmissions = () => {
    let filtered = [...submissions];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (sub) =>
          sub.farmerName.toLowerCase().includes(query) ||
          sub.aadharNumber.includes(query) ||
          sub.userEmail.toLowerCase().includes(query)
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((sub) => sub.status === statusFilter);
    }

    setFilteredSubmissions(filtered);
  };

  const handleReview = (submission: FarmerVerificationSubmission) => {
    setSelectedSubmission(submission);
    setReviewStatus(submission.status);
    setReviewNotes(submission.reviewNotes || '');
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedSubmission) return;

    try {
      await updateFarmerSubmissionStatus(
        selectedSubmission.userId,
        selectedSubmission.id,
        reviewStatus,
        reviewNotes
      );
      toast.success('Submission status updated successfully');
      setReviewDialogOpen(false);
      loadSubmissions();
    } catch (error: any) {
      console.error('Error updating submission:', error);
      toast.error(error.message || 'Failed to update submission status');
    }
  };

  const handleViewDocument = async (userId: string, submissionId: string, fileName: string) => {
    try {
      const url = await getAdminFarmerDocumentUrl(userId, submissionId, fileName);
      window.open(url, '_blank');
    } catch (error: any) {
      console.error('Error viewing document:', error);
      toast.error(error.message || 'Failed to view document');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500',
      approved: 'bg-green-500',
      rejected: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const statistics = {
    total: submissions.length,
    pending: submissions.filter((s) => s.status === 'pending').length,
    approved: submissions.filter((s) => s.status === 'approved').length,
    rejected: submissions.filter((s) => s.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-gray-900">{statistics.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl text-gray-900">{statistics.pending}</p>
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl text-gray-900">{statistics.approved}</p>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl text-gray-900">{statistics.rejected}</p>
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Farmer Verification Submissions</CardTitle>
          <CardDescription>Review and manage farmer verification documents</CardDescription>

          {/* Filters */}
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <Input
                placeholder="Search by farmer name, email, or Aadhar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No farmer submissions found</p>
              {searchQuery || statusFilter !== 'all' ? (
                <p className="text-sm mt-2">Try adjusting your filters</p>
              ) : (
                <p className="text-sm mt-2">Farmers will appear here after submitting documents</p>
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
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="text-gray-900">{submission.farmerName}</TableCell>
                      <TableCell className="text-sm">{submission.userEmail}</TableCell>
                      <TableCell className="text-sm">{submission.aadharNumber}</TableCell>
                      <TableCell className="text-sm">{submission.farmSizeAcres} acres</TableCell>
                      <TableCell className="text-sm">
                        {submission.documents?.length || 0} files
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(submission.status)}>
                          {submission.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(submission.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => handleReview(submission)}>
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
              Review farmer details and documents, then approve or reject
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-6 py-4">
              {/* Farmer Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-600">Farmer Name</Label>
                  <p className="text-gray-900">{selectedSubmission.farmerName}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Email</Label>
                  <p className="text-gray-900">{selectedSubmission.userEmail}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Aadhar Number</Label>
                  <p className="text-gray-900">{selectedSubmission.aadharNumber}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Farm Size</Label>
                  <p className="text-gray-900">{selectedSubmission.farmSizeAcres} acres</p>
                </div>
                {selectedSubmission.biometricData && (
                  <div className="col-span-2">
                    <Label className="text-gray-600">Biometric Data</Label>
                    <p className="text-gray-900">{selectedSubmission.biometricData}</p>
                  </div>
                )}
              </div>

              {/* Documents */}
              {selectedSubmission.documents && selectedSubmission.documents.length > 0 && (
                <div>
                  <Label className="text-gray-600 mb-2 block">Uploaded Documents</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedSubmission.documents.map((doc, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        className="justify-start"
                        onClick={() =>
                          handleViewDocument(
                            selectedSubmission.userId,
                            selectedSubmission.id,
                            doc.fileName
                          )
                        }
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        <span className="truncate">{doc.fileName}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Review Status */}
              <div className="space-y-2">
                <Label htmlFor="review-status">Review Status</Label>
                <Select
                  value={reviewStatus}
                  onValueChange={(value: any) => setReviewStatus(value)}
                >
                  <SelectTrigger id="review-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Review Notes */}
              <div className="space-y-2">
                <Label htmlFor="review-notes">Review Notes</Label>
                <Textarea
                  id="review-notes"
                  placeholder="Add notes about this verification..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Previous Review Info */}
              {selectedSubmission.reviewedAt && (
                <div className="p-4 bg-gray-50 rounded">
                  <p className="text-sm text-gray-600">
                    Last reviewed on{' '}
                    {new Date(selectedSubmission.reviewedAt).toLocaleString()}
                  </p>
                  {selectedSubmission.reviewNotes && (
                    <p className="text-sm text-gray-900 mt-1">
                      Previous notes: {selectedSubmission.reviewNotes}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview} className="bg-blue-600 hover:bg-blue-700">
              Save Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
