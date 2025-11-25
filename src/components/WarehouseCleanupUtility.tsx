import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { AlertCircle, Trash2, RefreshCw, CheckCircle, XCircle, Database, Shield } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

export function WarehouseCleanupUtility() {
  const [isLoading, setIsLoading] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<any>(null);
  const [warehouseDebugInfo, setWarehouseDebugInfo] = useState<any>(null);
  const [isLoadingDebug, setIsLoadingDebug] = useState(false);
  const [selectedWarehouseIds, setSelectedWarehouseIds] = useState<string[]>([]);

  const loadWarehouseDebugInfo = async () => {
    setIsLoadingDebug(true);
    try {
      const response = await apiRequest('/admin/warehouses-debug');
      setWarehouseDebugInfo(response);
    } catch (error: any) {
      console.error('Failed to load warehouse debug info:', error);
      toast.error('Failed to load warehouse information');
    } finally {
      setIsLoadingDebug(false);
    }
  };

  useEffect(() => {
    loadWarehouseDebugInfo();
  }, []);

  const runCleanup = async () => {
    if (!confirm('This will permanently delete all inactive/deleted warehouse records. Continue?')) {
      return;
    }

    setIsLoading(true);
    setCleanupResult(null);

    try {
      const response = await apiRequest('/admin/cleanup-warehouses', {
        method: 'POST'
      });

      setCleanupResult(response);
      
      if (response.deletedCount > 0) {
        toast.success(`Cleanup complete! Deleted ${response.deletedCount} inactive warehouse records.`);
        // Reload debug info
        await loadWarehouseDebugInfo();
      } else {
        toast.info('No inactive warehouses found to delete.');
      }
    } catch (error: any) {
      console.error('Cleanup error:', error);
      toast.error(error.message || 'Cleanup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSpecificWarehouse = async (warehouseId: string, warehouseName: string) => {
    if (!confirm(`Permanently delete warehouse "${warehouseName}"?`)) {
      return;
    }

    try {
      await apiRequest(`/admin/delete-warehouse/${warehouseId}`, {
        method: 'POST'
      });
      toast.success(`Deleted warehouse: ${warehouseName}`);
      await loadWarehouseDebugInfo();
      setCleanupResult(null);
      setSelectedWarehouseIds([]);
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.message || 'Failed to delete warehouse');
    }
  };

  const deleteAllExceptSelected = async () => {
    if (selectedWarehouseIds.length === 0) {
      toast.error('Please select at least one warehouse to keep');
      return;
    }

    const warehousesToKeep = warehouseDebugInfo.warehouses
      .filter((wh: any) => selectedWarehouseIds.includes(wh.id))
      .map((wh: any) => wh.name)
      .join(', ');

    const warehousesToDelete = warehouseDebugInfo.warehouses.filter(
      (wh: any) => !selectedWarehouseIds.includes(wh.id)
    );

    if (warehousesToDelete.length === 0) {
      toast.error('All warehouses are selected. Nothing to delete.');
      return;
    }

    const confirmMessage = `⚠️ PERMANENT DELETION WARNING ⚠️

This will DELETE ${warehousesToDelete.length} warehouse(s):
${warehousesToDelete.map((wh: any) => '  • ' + wh.name).join('\n')}

And KEEP ONLY:
${warehousesToKeep}

These warehouses will be:
✅ Removed from database permanently
✅ Removed from all dropdowns
✅ Cannot be recovered

Type "DELETE" in the next prompt to confirm.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    const finalConfirm = prompt('Type DELETE to confirm permanent deletion:');
    if (finalConfirm !== 'DELETE') {
      toast.error('Deletion cancelled');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('/admin/cleanup-warehouses-except', {
        method: 'POST',
        body: JSON.stringify({ keepWarehouseIds: selectedWarehouseIds })
      });

      setCleanupResult(response);
      toast.success(`✅ Deleted ${response.deletedCount} warehouses. Kept ${response.remainingCount}.`);
      await loadWarehouseDebugInfo();
      setSelectedWarehouseIds([]);
    } catch (error: any) {
      console.error('Cleanup error:', error);
      toast.error(error.message || 'Cleanup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleWarehouseSelection = (warehouseId: string) => {
    setSelectedWarehouseIds(prev =>
      prev.includes(warehouseId)
        ? prev.filter(id => id !== warehouseId)
        : [...prev, warehouseId]
    );
  };

  const selectAllWarehouses = () => {
    if (!warehouseDebugInfo) return;
    const allIds = warehouseDebugInfo.warehouses.map((wh: any) => wh.id);
    setSelectedWarehouseIds(allIds);
    toast.success('All warehouses selected');
  };

  const clearSelection = () => {
    setSelectedWarehouseIds([]);
    toast.success('Selection cleared');
  };

  const deleteAllWarehouses = async () => {
    if (!warehouseDebugInfo || warehouseDebugInfo.total === 0) {
      toast.error('No warehouses to delete');
      return;
    }

    const confirmMessage = `⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️

This will PERMANENTLY DELETE ALL ${warehouseDebugInfo.total} WAREHOUSE RECORDS from the database!

This includes:
✗ ALL active warehouses (${warehouseDebugInfo.active})
✗ ALL inactive warehouses (${warehouseDebugInfo.inactive})
✗ ALL pending warehouse registrations
✗ Complete database cleanup

⚠️ THIS CANNOT BE UNDONE ⚠️

Are you absolutely sure you want to delete EVERYTHING?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    const finalConfirm = prompt(
      'Type "DELETE ALL WAREHOUSES" (in capital letters) to confirm permanent deletion of ALL warehouse records:'
    );
    if (finalConfirm !== 'DELETE ALL WAREHOUSES') {
      toast.error('Deletion cancelled - confirmation text did not match');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('/admin/warehouses/delete-all', {
        method: 'POST'
      });

      setCleanupResult(response);
      toast.success(
        `✅ Database cleared! Deleted ${response.summary.warehousesDeleted} warehouses and ${response.summary.pendingDeleted} pending registrations.`
      );
      await loadWarehouseDebugInfo();
      setSelectedWarehouseIds([]);
    } catch (error: any) {
      console.error('Delete all error:', error);
      toast.error(error.message || 'Failed to delete all warehouses');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Warning Alert */}
      {warehouseDebugInfo && warehouseDebugInfo.total > 1 && (
        <Alert className="border-orange-500 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>Multiple warehouses detected!</strong> You have <strong>{warehouseDebugInfo.total} warehouses</strong> in the database.
            If you only want to keep 1 warehouse, <strong>check the box next to it below</strong>, then click <strong>"Keep Only Selected"</strong> to delete all others.
          </AlertDescription>
        </Alert>
      )}

      {/* Debug Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Warehouse Database Status
              </CardTitle>
              <CardDescription>
                Select warehouses to keep, then delete all others
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={loadWarehouseDebugInfo} 
                disabled={isLoadingDebug}
                variant="outline"
                size="sm"
              >
                {isLoadingDebug ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </>
                )}
              </Button>
              {selectedWarehouseIds.length > 0 && (
                <Button 
                  onClick={deleteAllExceptSelected}
                  disabled={isLoading}
                  variant="destructive"
                  size="sm"
                >
                  {isLoading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Shield className="h-4 w-4 mr-2" />
                  )}
                  Keep Only Selected ({selectedWarehouseIds.length})
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {warehouseDebugInfo && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">{warehouseDebugInfo.total}</p>
                      <p className="text-sm text-gray-600">Total Records</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{warehouseDebugInfo.active}</p>
                      <p className="text-sm text-gray-600">Active</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{warehouseDebugInfo.inactive}</p>
                      <p className="text-sm text-gray-600">Inactive/Deleted</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Warehouse List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">All Warehouses:</h4>
                  {warehouseDebugInfo.warehouses.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={clearSelection}
                        disabled={selectedWarehouseIds.length === 0}
                      >
                        Clear Selection
                      </Button>
                      <p className="text-sm text-gray-600 flex items-center">
                        Select warehouses to KEEP (others will be deleted)
                      </p>
                    </div>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {warehouseDebugInfo.warehouses.map((wh: any) => {
                    const isSelected = selectedWarehouseIds.includes(wh.id);
                    return (
                      <div 
                        key={wh.id} 
                        className={`flex items-center gap-3 p-3 rounded border transition-all ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 shadow-sm'
                            : wh.status === 'active' || wh.status === 'no status'
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleWarehouseSelection(wh.id)}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{wh.name}</p>
                            <Badge variant={wh.status === 'active' || wh.status === 'no status' ? 'default' : 'destructive'}>
                              {wh.status}
                            </Badge>
                            {isSelected && (
                              <Badge variant="outline" className="bg-blue-100 border-blue-300 text-blue-700">
                                WILL KEEP
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 mt-1">ID: {wh.id}</p>
                          <p className="text-xs text-gray-600">Manager: {wh.managerName || 'None'}</p>
                          <p className="text-xs text-gray-600">Stock: {wh.currentStock} / {wh.maxCapacity} kg</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {isSelected ? (
                            <Shield className="h-5 w-5 text-blue-600" />
                          ) : wh.status === 'active' || wh.status === 'no status' ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteSpecificWarehouse(wh.id, wh.name)}
                            title="Delete this warehouse only"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cleanup Utility Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Warehouse Cleanup Utility
              </CardTitle>
              <CardDescription>
                Remove inactive/deleted warehouse records from the database
              </CardDescription>
            </div>
            <Button 
              onClick={runCleanup} 
              disabled={isLoading || (warehouseDebugInfo?.inactive === 0)}
              variant="destructive"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Cleaning...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clean Up Inactive ({warehouseDebugInfo?.inactive || 0})
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>What this does:</strong> This utility removes all warehouse records that are marked as 
              inactive, deleted, or have a non-active status. Only active warehouses will remain in the database.
            </AlertDescription>
          </Alert>

          {cleanupResult && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{cleanupResult.deletedCount}</p>
                      <p className="text-sm text-gray-600">Deleted</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{cleanupResult.remainingCount}</p>
                      <p className="text-sm text-gray-600">Remaining Active</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {cleanupResult.deleted && cleanupResult.deleted.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 text-red-600">Deleted Warehouses:</h4>
                  <div className="space-y-2">
                    {cleanupResult.deleted.map((wh: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded border border-red-200">
                        <div>
                          <p className="font-medium text-sm">{wh.name}</p>
                          <p className="text-xs text-gray-600">Status: {wh.status}</p>
                        </div>
                        <XCircle className="h-5 w-5 text-red-600" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cleanupResult.remainingWarehouses && cleanupResult.remainingWarehouses.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 text-green-600">Remaining Active Warehouses:</h4>
                  <div className="space-y-2">
                    {cleanupResult.remainingWarehouses.map((wh: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                        <div>
                          <p className="font-medium text-sm">{wh.name}</p>
                          <p className="text-xs text-gray-600">Status: {wh.status}</p>
                        </div>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* DANGER ZONE - Delete ALL Warehouses */}
      <Card className="border-red-500 bg-red-50/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertCircle className="h-5 w-5" />
                DANGER ZONE: Delete ALL Warehouses
              </CardTitle>
              <CardDescription className="text-red-600">
                Permanently delete ALL warehouse records from the database - including active, inactive, and pending registrations
              </CardDescription>
            </div>
            <Button 
              onClick={deleteAllWarehouses} 
              disabled={isLoading || !warehouseDebugInfo || warehouseDebugInfo.total === 0}
              variant="destructive"
              className="bg-red-700 hover:bg-red-800"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Delete ALL ({warehouseDebugInfo?.total || 0})
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Alert className="border-red-500 bg-white">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">
              <strong className="block mb-2">⚠️ CRITICAL WARNING ⚠️</strong>
              <p className="mb-2">
                This operation will <strong>PERMANENTLY DELETE ALL WAREHOUSE DATA</strong> from your database:
              </p>
              <ul className="list-disc list-inside space-y-1 mb-2">
                <li>All {warehouseDebugInfo?.active || 0} active warehouse records</li>
                <li>All {warehouseDebugInfo?.inactive || 0} inactive/deleted warehouse records</li>
                <li>All pending warehouse registrations</li>
                <li>Complete database cleanup - no warehouses will remain</li>
              </ul>
              <p className="font-bold">
                THIS CANNOT BE UNDONE. You will need to re-register all warehouses from scratch.
              </p>
            </AlertDescription>
          </Alert>

          {cleanupResult && cleanupResult.summary && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card className="border-red-200">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{cleanupResult.summary.warehousesDeleted}</p>
                      <p className="text-sm text-gray-600">Warehouses Deleted</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-red-200">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-600">{cleanupResult.summary.pendingDeleted}</p>
                      <p className="text-sm text-gray-600">Pending Deleted</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-green-200">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{cleanupResult.summary.totalDeleted}</p>
                      <p className="text-sm text-gray-600">Total Deleted</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
              {cleanupResult.summary.errors > 0 && (
                <Alert className="border-orange-500 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800">
                    <strong>{cleanupResult.summary.errors} errors occurred during deletion.</strong> Check the console for details.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
