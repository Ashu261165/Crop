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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { GraduationCap, Plus, Calendar, Clock, Award, BookOpen, Eye } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface TrainingRecord {
  id: string;
  title: string;
  provider: string;
  category: string;
  date: string;
  duration: string;
  status: 'completed' | 'in_progress' | 'planned';
  certificateUrl?: string;
  notes?: string;
  createdAt: string;
}

export function TrainingRecords() {
  const [trainings, setTrainings] = useState<TrainingRecord[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    provider: '',
    category: '',
    date: '',
    duration: '',
    status: 'completed' as 'completed' | 'in_progress' | 'planned',
    notes: '',
  });

  useEffect(() => {
    loadTrainings();
  }, []);

  const loadTrainings = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/training', {});
      setTrainings(response.trainings || []);
    } catch (error: any) {
      console.error('Error loading training records:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTraining = async () => {
    try {
      if (!formData.title || !formData.provider || !formData.date) {
        toast.error('Please fill in all required fields');
        return;
      }

      let certificateData = null;
      if (uploadedFile) {
        const reader = new FileReader();
        certificateData = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(uploadedFile);
        });
      }

      await apiRequest('/farmer/training', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          certificate: certificateData,
          fileName: uploadedFile?.name,
        }),
      });

      toast.success('Training record added successfully');
      setDialogOpen(false);
      resetForm();
      loadTrainings();
    } catch (error: any) {
      console.error('Error saving training:', error);
      toast.error(error.message || 'Failed to save training record');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      provider: '',
      category: '',
      date: '',
      duration: '',
      status: 'completed',
      notes: '',
    });
    setUploadedFile(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-600">Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-600">In Progress</Badge>;
      case 'planned':
        return <Badge className="bg-gray-600">Planned</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical':
        return <BookOpen className="w-4 h-4" />;
      case 'safety':
        return <Award className="w-4 h-4" />;
      case 'sustainability':
        return <GraduationCap className="w-4 h-4" />;
      default:
        return <GraduationCap className="w-4 h-4" />;
    }
  };

  const stats = {
    total: trainings.length,
    completed: trainings.filter((t) => t.status === 'completed').length,
    inProgress: trainings.filter((t) => t.status === 'in_progress').length,
    totalHours: trainings.reduce((sum, t) => {
      const hours = parseInt(t.duration) || 0;
      return sum + hours;
    }, 0),
  };

  const categories = [
    { value: 'technical', label: 'Technical Skills' },
    { value: 'safety', label: 'Safety & Health' },
    { value: 'sustainability', label: 'Sustainability' },
    { value: 'business', label: 'Business Management' },
    { value: 'quality', label: 'Quality Control' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Trainings</p>
                <p className="text-2xl text-gray-900">{stats.total}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl text-green-900">{stats.completed}</p>
              </div>
              <Award className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl text-blue-900">{stats.inProgress}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Hours</p>
                <p className="text-2xl text-purple-900">{stats.totalHours}</p>
              </div>
              <Clock className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Training Records List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Training Records</CardTitle>
              <CardDescription>
                Track your agricultural training and skill development
              </CardDescription>
            </div>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Training
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {trainings.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <GraduationCap className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No training records added yet</p>
              <p className="text-sm mt-2">Click "Add Training" to record your first training</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Training Title</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Certificate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainings.map((training) => (
                  <TableRow key={training.id}>
                    <TableCell className="text-gray-900">{training.title}</TableCell>
                    <TableCell className="text-sm">{training.provider}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(training.category)}
                        <span className="text-sm capitalize">{training.category}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(training.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm">{training.duration} hrs</TableCell>
                    <TableCell>{getStatusBadge(training.status)}</TableCell>
                    <TableCell>
                      {training.certificateUrl ? (
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                        </Button>
                      ) : (
                        <span className="text-sm text-gray-400">N/A</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Training Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Training Record</DialogTitle>
            <DialogDescription>Record your completed or planned training</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Training Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Sustainable Tobacco Farming"
              />
            </div>

            <div>
              <Label>Training Provider *</Label>
              <Input
                value={formData.provider}
                onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                placeholder="e.g., Agricultural Extension Service"
              />
            </div>

            <div>
              <Label>Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Training Date *</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div>
                <Label>Duration (hours)</Label>
                <Input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="8"
                />
              </div>
            </div>

            <div>
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                </SelectContent>
              </Select>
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
            <Button onClick={handleSaveTraining}>Save Training</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
