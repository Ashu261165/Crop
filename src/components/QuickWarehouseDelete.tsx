import { useState } from 'react';
import { Trash2, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

/**
 * QUICK WAREHOUSE DELETE - STANDALONE UTILITY
 * 
 * Use this to immediately delete ALL 9 warehouse records from database.
 * No confirmations, just one click.
 */
export function QuickWarehouseDelete() {
  const [status, setStatus] = useState<'idle' | 'deleting' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<any>(null);

  const handleDelete = async () => {
    console.log('🚀 STARTING WAREHOUSE DELETE...');
    setStatus('deleting');
    setResult(null);

    try {
      console.log('📞 Calling POST /admin/warehouses/delete-all');
      
      const response = await apiRequest('/admin/warehouses/delete-all', {
        method: 'POST'
      });

      console.log('✅ DELETE SUCCESS:', response);
      
      setStatus('success');
      setResult(response);
      
      toast.success(
        `🎉 Deleted ${response.summary.totalDeleted} warehouse records!`,
        { duration: 10000 }
      );
      
      // Auto-reload page after 3 seconds to show updated data
      setTimeout(() => {
        console.log('🔄 Reloading page to show clean database...');
        window.location.reload();
      }, 3000);
      
    } catch (error: any) {
      console.error('❌ DELETE ERROR:', error);
      setStatus('error');
      setResult({ error: error.message });
      toast.error(`Failed: ${error.message}`);
    }
  };

  return (
    <Card className="border-4 border-red-500 shadow-2xl">
      <CardHeader className="bg-red-50">
        <CardTitle className="text-2xl flex items-center gap-3">
          <Trash2 className="h-8 w-8 text-red-600" />
          Quick Warehouse Delete
        </CardTitle>
        <CardDescription className="text-lg">
          Click the button below to delete ALL 9 warehouse records immediately
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-6 space-y-6">
        {/* Status Display */}
        {status === 'idle' && (
          <div className="bg-yellow-50 border-2 border-yellow-500 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-yellow-600 mt-1" />
              <div>
                <p className="font-bold text-yellow-900 text-lg mb-2">
                  Ready to Delete
                </p>
                <p className="text-yellow-800 mb-3">
                  This will delete all 9 warehouse records from your database:
                </p>
                <ul className="list-disc list-inside text-yellow-800 space-y-1 text-sm mb-4">
                  <li>warehouse1 (Inactive)</li>
                  <li>warehouse's Warehouse (Inactive)</li>
                  <li>warehouse2 (Inactive)</li>
                  <li>Umadevi (Inactive)</li>
                  <li>All other unnamed warehouses</li>
                </ul>
                <p className="font-bold text-yellow-900">
                  ⚠️ These will be permanently removed and won't appear in Technician Portal dropdown.
                </p>
              </div>
            </div>
          </div>
        )}

        {status === 'deleting' && (
          <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
              <div>
                <p className="font-bold text-blue-900 text-lg">
                  Deleting warehouses...
                </p>
                <p className="text-blue-700">
                  Please wait while we remove all warehouse records from the database.
                </p>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && result && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-green-600 mt-1" />
              <div className="flex-1">
                <p className="font-bold text-green-900 text-lg mb-3">
                  ✅ Successfully Deleted All Warehouses!
                </p>
                
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-white rounded-lg p-4 border-2 border-green-500 text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {result.summary.warehousesDeleted}
                    </div>
                    <div className="text-sm text-gray-600">Warehouses</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-2 border-blue-500 text-center">
                    <div className="text-3xl font-bold text-blue-600">
                      {result.summary.pendingDeleted}
                    </div>
                    <div className="text-sm text-gray-600">Pending</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-2 border-purple-500 text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {result.summary.totalDeleted}
                    </div>
                    <div className="text-sm text-gray-600">Total</div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border">
                  <p className="text-sm text-gray-700">
                    <strong>✅ Database cleaned:</strong> All warehouse records removed
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>✅ Technician Portal:</strong> Dropdown will be empty
                  </p>
                  <p className="text-sm text-gray-700 mt-2 font-bold text-green-700">
                    🔄 Page will reload in 3 seconds to show clean database...
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {status === 'error' && result && (
          <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-red-600 mt-1" />
              <div>
                <p className="font-bold text-red-900 text-lg mb-2">
                  Error Deleting Warehouses
                </p>
                <p className="text-red-700 font-mono text-sm">
                  {result.error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Delete Button */}
        <div className="pt-4 border-t-2">
          <Button
            onClick={handleDelete}
            disabled={status === 'deleting' || status === 'success'}
            size="lg"
            variant="destructive"
            className="w-full text-xl py-8 bg-red-600 hover:bg-red-700 disabled:opacity-50"
          >
            {status === 'deleting' ? (
              <>
                <Loader2 className="h-6 w-6 mr-3 animate-spin" />
                Deleting All Warehouses...
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle2 className="h-6 w-6 mr-3" />
                Deleted Successfully!
              </>
            ) : (
              <>
                <Trash2 className="h-6 w-6 mr-3" />
                DELETE ALL 9 WAREHOUSES NOW
              </>
            )}
          </Button>

          {status === 'idle' && (
            <p className="text-center text-sm text-gray-500 mt-3">
              One click = All warehouses deleted forever
            </p>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-gray-50 rounded-lg p-4 border text-sm text-gray-700">
          <p className="font-bold mb-2">What happens when you click:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Calls DELETE API endpoint</li>
            <li>Deletes all warehouse:* records from database</li>
            <li>Deletes all pending_warehouse:* records</li>
            <li>Shows success message with count</li>
            <li>Auto-reloads page to show clean database</li>
            <li>Technician Portal dropdown becomes empty</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
