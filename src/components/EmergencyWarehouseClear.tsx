import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { AlertTriangle, Trash2, RefreshCw, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

export function EmergencyWarehouseClear() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<any>(null);

  const clearAllWarehouses = async () => {
    setIsDeleting(true);
    setDeleteResult(null);

    try {
      console.log('🗑️ Clearing all warehouse records...');
      
      const response = await apiRequest('/admin/warehouses/delete-all', {
        method: 'POST'
      });

      console.log('✅ Delete response:', response);
      setDeleteResult(response);
      
      toast.success(
        `✅ Successfully deleted ${response.summary.warehousesDeleted} warehouses and ${response.summary.pendingDeleted} pending registrations!`,
        { duration: 5000 }
      );
    } catch (error: any) {
      console.error('❌ Delete error:', error);
      toast.error(error.message || 'Failed to delete warehouses');
      setDeleteResult({ error: error.message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-red-500 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-5 w-5" />
          Emergency: Clear ALL Warehouse Records
        </CardTitle>
        <CardDescription className="text-red-600">
          One-click solution to delete all warehouse records from database
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-red-500 bg-white">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">
            <strong className="block mb-1">⚠️ This will immediately delete:</strong>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>All active warehouse records</li>
              <li>All inactive warehouse records</li>
              <li>All pending warehouse registrations</li>
            </ul>
            <p className="mt-2 font-medium">
              These warehouses will no longer appear in any dropdowns (including Technician Portal).
            </p>
          </AlertDescription>
        </Alert>

        <div className="flex items-center gap-4">
          <Button
            onClick={clearAllWarehouses}
            disabled={isDeleting}
            variant="destructive"
            size="lg"
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? (
              <>
                <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                Deleting All Warehouses...
              </>
            ) : (
              <>
                <Trash2 className="h-5 w-5 mr-2" />
                DELETE ALL WAREHOUSES NOW
              </>
            )}
          </Button>

          {deleteResult && !deleteResult.error && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">
                Deleted {deleteResult.summary?.totalDeleted || 0} total records
              </span>
            </div>
          )}
        </div>

        {deleteResult && deleteResult.summary && (
          <div className="grid grid-cols-3 gap-3 pt-4 border-t">
            <div className="bg-white p-3 rounded-lg border text-center">
              <p className="text-2xl font-bold text-red-600">
                {deleteResult.summary.warehousesDeleted}
              </p>
              <p className="text-xs text-gray-600">Warehouses</p>
            </div>
            <div className="bg-white p-3 rounded-lg border text-center">
              <p className="text-2xl font-bold text-orange-600">
                {deleteResult.summary.pendingDeleted}
              </p>
              <p className="text-xs text-gray-600">Pending</p>
            </div>
            <div className="bg-white p-3 rounded-lg border text-center">
              <p className="text-2xl font-bold text-green-600">
                {deleteResult.summary.totalDeleted}
              </p>
              <p className="text-xs text-gray-600">Total</p>
            </div>
          </div>
        )}

        {deleteResult && deleteResult.error && (
          <Alert className="border-red-500 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">
              <strong>Error:</strong> {deleteResult.error}
            </AlertDescription>
          </Alert>
        )}

        <div className="text-xs text-gray-600 pt-2 border-t">
          <strong>After deletion:</strong> Warehouses will be removed from database immediately. 
          Refresh any pages (like Technician Portal) to see updated dropdown lists.
        </div>
      </CardContent>
    </Card>
  );
}
