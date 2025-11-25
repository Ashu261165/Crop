import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Package, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { createStockRequest, getWarehouseManagers, type WarehouseManager } from '../utils/stockRequestApi';
import { isFullyAuthenticated } from '../utils/authCheck';

interface StockRequestFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function StockRequestForm({ open, onClose, onSuccess }: StockRequestFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [warehouseManagers, setWarehouseManagers] = useState<WarehouseManager[]>([]);
  const [formData, setFormData] = useState({
    quantity: '',
    grade: '',
    warehouseManagerId: '',
    tobaccoType: '',
    varietyType: '',
    moistureContent: '',
    cureType: '',
    urgencyLevel: 'normal',
    notes: '',
  });

  // Load warehouse managers when dialog opens
  useEffect(() => {
    if (open) {
      loadWarehouseManagers();
    }
  }, [open]);

  const loadWarehouseManagers = async () => {
    // Check authentication before making API call
    if (!isFullyAuthenticated()) {
      console.error('[StockRequestForm] Not authenticated, skipping API call');
      toast.error('Session expired. Please log in again.', {
        duration: 5000,
      });
      onClose();
      return;
    }

    setLoadingManagers(true);
    try {
      const managers = await getWarehouseManagers();
      setWarehouseManagers(managers);
      
      if (managers.length === 0) {
        toast.error('No warehouse managers available');
      }
    } catch (error: any) {
      console.error('Error loading warehouse managers:', error);
      toast.error(error.message || 'Failed to load warehouse managers');
      
      // If authentication error, suggest re-login
      if (error.message?.includes('Not authenticated') || error.message?.includes('Unauthorized')) {
        toast.error('Please log in again to continue', {
          duration: 5000,
        });
      }
    } finally {
      setLoadingManagers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.quantity || !formData.grade || !formData.warehouseManagerId) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (Number(formData.quantity) <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }

    setIsLoading(true);

    try {
      const selectedManager = warehouseManagers.find(wm => wm.id === formData.warehouseManagerId);
      
      if (!selectedManager) {
        toast.error('Selected warehouse manager not found');
        return;
      }

      await createStockRequest({
        quantity: Number(formData.quantity),
        grade: formData.grade,
        warehouseManagerId: selectedManager.id,
        warehouseManagerName: selectedManager.fullName,
        warehouseManagerEmail: selectedManager.email,
        tobaccoType: formData.tobaccoType,
        varietyType: formData.varietyType,
        moistureContent: formData.moistureContent,
        cureType: formData.cureType,
        urgencyLevel: formData.urgencyLevel,
        notes: formData.notes,
      });

      toast.success('Stock request sent to warehouse manager successfully');
      
      // Reset form
      setFormData({
        quantity: '',
        grade: '',
        warehouseManagerId: '',
        tobaccoType: '',
        varietyType: '',
        moistureContent: '',
        cureType: '',
        urgencyLevel: 'normal',
        notes: '',
      });
      
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error creating stock request:', error);
      toast.error(error.message || 'Failed to create stock request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600" />
            Create Stock Request
          </DialogTitle>
          <DialogDescription>
            Request tobacco stock from warehouse. Fill in the details below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Required Fields Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              Fields marked with <span className="text-red-600">*</span> are required
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">
                Quantity (kg) <span className="text-red-600">*</span>
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                step="0.1"
                placeholder="e.g., 50"
                value={formData.quantity}
                onChange={(e) => handleChange('quantity', e.target.value)}
                required
              />
            </div>

            {/* Grade */}
            <div className="space-y-2">
              <Label htmlFor="grade">
                Grade <span className="text-red-600">*</span>
              </Label>
              <Select value={formData.grade} onValueChange={(value) => handleChange('grade', value)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A - Premium</SelectItem>
                  <SelectItem value="B">B - High Quality</SelectItem>
                  <SelectItem value="C">C - Standard</SelectItem>
                  <SelectItem value="D">D - Low Grade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Warehouse Manager */}
            <div className="space-y-2">
              <Label htmlFor="warehouseManagerId">
                Warehouse Manager <span className="text-red-600">*</span>
              </Label>
              <Select value={formData.warehouseManagerId} onValueChange={(value) => handleChange('warehouseManagerId', value)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  {loadingManagers ? (
                    <SelectItem value="loading" disabled>
                      <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                      Loading...
                    </SelectItem>
                  ) : (
                    warehouseManagers.map(manager => (
                      <SelectItem key={manager.id} value={manager.id}>
                        {manager.fullName} ({manager.email})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Tobacco Type */}
            <div className="space-y-2">
              <Label htmlFor="tobaccoType">Tobacco Type</Label>
              <Select value={formData.tobaccoType} onValueChange={(value) => handleChange('tobaccoType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Virginia">Virginia</SelectItem>
                  <SelectItem value="Burley">Burley</SelectItem>
                  <SelectItem value="Oriental">Oriental</SelectItem>
                  <SelectItem value="Dark">Dark</SelectItem>
                  <SelectItem value="Flue-cured">Flue-cured</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Variety Type */}
            <div className="space-y-2">
              <Label htmlFor="varietyType">Variety Type</Label>
              <Input
                id="varietyType"
                type="text"
                placeholder="e.g., K326, NC95 (optional)"
                value={formData.varietyType}
                onChange={(e) => handleChange('varietyType', e.target.value)}
              />
            </div>

            {/* Moisture Content */}
            <div className="space-y-2">
              <Label htmlFor="moistureContent">Moisture Content</Label>
              <Select value={formData.moistureContent} onValueChange={(value) => handleChange('moistureContent', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select moisture (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10-12%">10-12%</SelectItem>
                  <SelectItem value="12-14%">12-14%</SelectItem>
                  <SelectItem value="14-16%">14-16%</SelectItem>
                  <SelectItem value="16-18%">16-18%</SelectItem>
                  <SelectItem value="18-20%">18-20%</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Cure Type */}
            <div className="space-y-2">
              <Label htmlFor="cureType">Cure Type</Label>
              <Select value={formData.cureType} onValueChange={(value) => handleChange('cureType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select cure type (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Air-cured">Air-cured</SelectItem>
                  <SelectItem value="Flue-cured">Flue-cured</SelectItem>
                  <SelectItem value="Fire-cured">Fire-cured</SelectItem>
                  <SelectItem value="Sun-cured">Sun-cured</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Urgency Level */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="urgencyLevel">Urgency Level</Label>
              <Select value={formData.urgencyLevel} onValueChange={(value) => handleChange('urgencyLevel', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low - Can wait</SelectItem>
                  <SelectItem value="normal">Normal - Standard delivery</SelectItem>
                  <SelectItem value="high">High - Priority</SelectItem>
                  <SelectItem value="urgent">Urgent - Immediate need</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any special requirements or additional information..."
                rows={3}
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700"
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'Create Request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}