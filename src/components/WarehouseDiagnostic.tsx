import { useState } from 'react';
import { apiRequest } from '../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Loader2, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

export function WarehouseDiagnostic() {
  const [email, setEmail] = useState('umawarehouse@gmail.com');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const runDiagnostic = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await apiRequest(`/diagnose-warehouse/${encodeURIComponent(email)}`, 'GET');
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'Failed to run diagnostic');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Warehouse Stock Diagnostic Tool</CardTitle>
          <CardDescription>
            Diagnose warehouse stock tracking issues
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              type="email"
              placeholder="Warehouse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button onClick={runDiagnostic} disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Run Diagnostic
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <>
          {/* Warehouse Info */}
          <Card>
            <CardHeader>
              <CardTitle>Warehouse Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">ID</p>
                  <p className="font-mono text-sm">{result.warehouse.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{result.warehouse.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">{result.warehouse.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Current Stock</p>
                  <p className="text-2xl font-bold">{result.warehouse.currentStock} kg</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Current Stock Kg</p>
                  <p className="text-2xl font-bold">{result.warehouse.currentStockKg} kg</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Capacity</p>
                  <p className="text-2xl font-bold">{result.warehouse.capacity || result.warehouse.maxCapacityKg} kg</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Grade A</p>
                  <p className="font-medium">{result.warehouse.gradeAStock} kg</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Grade B</p>
                  <p className="font-medium">{result.warehouse.gradeBStock} kg</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Grade C</p>
                  <p className="font-medium">{result.warehouse.gradeCStock} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analysis */}
          <Card className={result.analysis.stockMismatch ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.analysis.stockMismatch ? (
                  <>
                    <XCircle className="w-6 h-6 text-red-600" />
                    <span className="text-red-900">Stock Mismatch Detected</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <span className="text-green-900">Stock Matches Expected</span>
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Expected Stock</p>
                  <p className="text-2xl font-bold">{result.analysis.expectedStock} kg</p>
                  <p className="text-xs text-gray-500">From delivered batches</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Actual Stock</p>
                  <p className="text-2xl font-bold">{result.analysis.actualStock} kg</p>
                  <p className="text-xs text-gray-500">In warehouse record</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Difference</p>
                  <p className={`text-2xl font-bold ${result.analysis.difference !== 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {result.analysis.difference > 0 ? '+' : ''}{result.analysis.difference} kg
                  </p>
                  <p className="text-xs text-gray-500">Expected - Actual</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Movements Match</p>
                  <Badge className={result.analysis.movementsMatch ? 'bg-green-600' : 'bg-red-600'}>
                    {result.analysis.movementsMatch ? 'Yes' : 'No'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Batches */}
          <Card>
            <CardHeader>
              <CardTitle>Delivered Batches</CardTitle>
              <CardDescription>
                {result.batches.delivered} delivered batch(es) totaling {result.batches.expectedStockFromBatches} kg
              </CardDescription>
            </CardHeader>
            <CardContent>
              {result.batches.deliveredBatches.length === 0 ? (
                <p className="text-gray-600">No delivered batches found</p>
              ) : (
                <div className="space-y-3">
                  {result.batches.deliveredBatches.map((batch: any) => (
                    <div key={batch.batchId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono font-medium">{batch.batchId}</span>
                        <Badge className="bg-green-600">{batch.status}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Weight:</span>
                          <span className="ml-2 font-medium">{batch.weight} kg</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Grade:</span>
                          <span className="ml-2 font-medium">{batch.grade || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Destination:</span>
                          <span className="ml-2 font-medium">{batch.destination}</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        <span>Warehouse ID: </span>
                        <span className="font-mono">{batch.warehouseId || 'Not set'}</span>
                        {batch.deliveredAt && (
                          <span className="ml-4">
                            Delivered: {new Date(batch.deliveredAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stock Movements */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Movements</CardTitle>
              <CardDescription>
                {result.movements.inbound} inbound, {result.movements.outbound} outbound
                (Net: {result.movements.stockFromMovements} kg)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {result.movements.movements.length === 0 ? (
                <p className="text-gray-600">No stock movements found</p>
              ) : (
                <div className="space-y-2">
                  {result.movements.movements.map((movement: any) => (
                    <div key={movement.id} className="flex items-center justify-between border rounded p-3">
                      <div className="flex items-center gap-3">
                        <Badge className={movement.type === 'in' ? 'bg-green-600' : 'bg-red-600'}>
                          {movement.type.toUpperCase()}
                        </Badge>
                        <span className="font-medium">{movement.weight} kg</span>
                        {movement.batchId && (
                          <span className="text-sm text-gray-600 font-mono">{movement.batchId}</span>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Balance After</p>
                        <p className="font-medium">{movement.balanceAfter} kg</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recommendations */}
          {result.analysis.stockMismatch && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="text-yellow-900">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-yellow-900">
                  <li>• Check server logs for delivery completion errors</li>
                  <li>• Verify that batch.warehouseId matches the warehouse user ID: {result.warehouse.id}</li>
                  <li>• Ensure deliveries are being marked as "delivered" status</li>
                  <li>• Check if stock movements are being created on delivery</li>
                  {result.analysis.difference > 0 && (
                    <li className="font-medium">
                      • Missing {result.analysis.difference} kg in warehouse stock - 
                      deliveries completed but stock not updated
                    </li>
                  )}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
