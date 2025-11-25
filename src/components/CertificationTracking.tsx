import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Award, Plus, Calendar, CheckCircle, Clock, AlertCircle, Download, Eye } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface Certification {
  id: string;
  name: string;
  issuingBody: string;
  certificationNumber: string;
  issueDate: string;
  expiryDate: string;
  status: 'active' | 'expiring_soon' | 'expired';
  documentUrl?: string;
  notes?: string;
  createdAt: string;
}

export function CertificationTracking() {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    issuingBody: '',
    certificationNumber: '',
    issueDate: '',
    expiryDate: '',
    notes: '',
  });

  useEffect(() => {
    loadCertifications();
  }, []);

  const loadCertifications = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/certifications', {});
      setCertifications(response.certifications || []);
    } catch (error: any) {
      console.error('Error loading certifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCertification = async () => {
    try {
      if (!formData.name || !formData.issuingBody || !formData.issueDate) {
        toast.error('Please fill in all required fields');
        return;
      }

      let documentData = null;
      if (uploadedFile) {
        const reader = new FileReader();
        documentData = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(uploadedFile);
        });
      }

      await apiRequest('/farmer/certifications', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          document: documentData,
          fileName: uploadedFile?.name,
        }),
      });

      toast.success('Certification added successfully');
      setDialogOpen(false);
      resetForm();
      loadCertifications();
    } catch (error: any) {
      console.error('Error saving certification:', error);
      toast.error(error.message || 'Failed to save certification');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      issuingBody: '',
      certificationNumber: '',
      issueDate: '',
      expiryDate: '',
      notes: '',
    });
    setUploadedFile(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-600"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'expiring_soon':
        return <Badge className="bg-yellow-600"><Clock className="w-3 h-3 mr-1" />Expiring Soon</Badge>;
      case 'expired':
        return <Badge className="bg-red-600"><AlertCircle className="w-3 h-3 mr-1" />Expired</Badge>;
      default:
        return <Badge className="bg-gray-600">{status}</Badge>;
    }
  };

  const calculateStatus = (expiryDate: string): 'active' | 'expiring_soon' | 'expired' => {
    if (!expiryDate) return 'active';
    
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) return 'expired';
    if (daysUntilExpiry <= 90) return 'expiring_soon';
    return 'active';
  };

  const stats = {
    total: certifications.length,
    active: certifications.filter((c) => calculateStatus(c.expiryDate) === 'active').length,
    expiringSoon: certifications.filter((c) => calculateStatus(c.expiryDate) === 'expiring_soon')
      .length,
    expired: certifications.filter((c) => calculateStatus(c.expiryDate) === 'expired').length,
  };

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Certifications</p>
                <p className="text-2xl text-gray-900">{stats.total}</p>
              </div>
              <Award className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl text-green-900">{stats.active}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expiring Soon</p>
                <p className="text-2xl text-yellow-900">{stats.expiringSoon}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expired</p>
                <p className="text-2xl text-red-900">{stats.expired}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certifications List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Certifications</CardTitle>
              <CardDescription>
                Track and manage your farming certifications
              </CardDescription>
            </div>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Certification
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {certifications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Award className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No certifications added yet</p>
              <p className="text-sm mt-2">Click "Add Certification" to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certification</TableHead>
                  <TableHead>Issuing Body</TableHead>
                  <TableHead>Number</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certifications.map((cert) => {
                  const status = calculateStatus(cert.expiryDate);
                  return (
                    <TableRow key={cert.id}>
                      <TableCell className="text-gray-900">{cert.name}</TableCell>
                      <TableCell className="text-sm">{cert.issuingBody}</TableCell>
                      <TableCell className="text-sm">{cert.certificationNumber}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(cert.issueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {cert.expiryDate
                          ? new Date(cert.expiryDate).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{getStatusBadge(status)}</TableCell>
                      <TableCell>
                        {cert.documentUrl && (
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Certification Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Certification</DialogTitle>
            <DialogDescription>Add a new farming certification</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Certification Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Organic Farming Certificate"
              />
            </div>

            <div>
              <Label>Issuing Body *</Label>
              <Input
                value={formData.issuingBody}
                onChange={(e) => setFormData({ ...formData, issuingBody: e.target.value })}
                placeholder="e.g., USDA, EU Organic"
              />
            </div>

            <div>
              <Label>Certification Number</Label>
              <Input
                value={formData.certificationNumber}
                onChange={(e) =>
                  setFormData({ ...formData, certificationNumber: e.target.value })
                }
                placeholder="e.g., CERT-2024-001"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Issue Date *</Label>
                <Input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                />
              </div>
              <div>
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Upload Certificate</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <Label>Notes</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCertification}>Save Certification</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
