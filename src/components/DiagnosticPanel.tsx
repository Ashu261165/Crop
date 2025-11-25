import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, RefreshCw, Server, Database, Zap } from 'lucide-react';
import { checkDeployment, type DeploymentStatus } from '../utils/deployment-check';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';

export function DiagnosticPanel() {
  const [status, setStatus] = useState<DeploymentStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastCheck, setLastCheck] = useState<string | null>(null);

  const runDiagnostic = async () => {
    setLoading(true);
    try {
      const result = await checkDeployment();
      setStatus(result);
      setLastCheck(new Date().toISOString());
    } catch (error) {
      console.error('Diagnostic failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnostic();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-6 h-6" />
              Backend Deployment Diagnostics
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Check the health and status of the CropTrace360 backend server
            </p>
          </div>
          <Button
            onClick={runDiagnostic}
            disabled={loading}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Checking...' : 'Run Check'}
          </Button>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Overall Status */}
          {status && (
            <div className={`p-4 rounded-lg border-2 ${
              status.healthy 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                {status.healthy ? (
                  <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    status.healthy ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {status.healthy ? 'Backend is Healthy ✅' : 'Backend Issues Detected ❌'}
                  </h3>
                  <p className={`text-sm mt-1 ${
                    status.healthy ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {status.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Checks */}
          {status && (
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Database className="w-5 h-5" />
                Detailed Status
              </h4>
              
              <div className="grid gap-3">
                {/* Server Reachability */}
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    <span>Server Reachability</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {status.details.canReachServer ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-green-700">Connected</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-600" />
                        <span className="text-sm text-red-700">Not Reachable</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Health Check */}
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4" />
                    <span>Health Check Endpoint</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {status.details.healthCheckPassed ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-green-700">Passed</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-600" />
                        <span className="text-sm text-red-700">Failed</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Response Time */}
                {status.details.responseTime !== null && (
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>Response Time</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${
                        status.details.responseTime < 1000 ? 'text-green-700' :
                        status.details.responseTime < 3000 ? 'text-yellow-700' :
                        'text-red-700'
                      }`}>
                        {status.details.responseTime}ms
                      </span>
                    </div>
                  </div>
                )}

                {/* Server Version */}
                {status.details.serverVersion && (
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4" />
                      <span>Server Version</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {status.details.serverVersion}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Errors */}
          {status && status.errors.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-red-900">Errors</h4>
              <div className="space-y-2">
                {status.errors.map((error, index) => (
                  <div key={index} className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                    {error}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Troubleshooting Tips */}
          {status && !status.healthy && (
            <div className="space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-900">Troubleshooting Tips</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                <li>Wait 20-30 seconds for the backend deployment to complete</li>
                <li>Check if you have an active internet connection</li>
                <li>Try refreshing the page</li>
                <li>Check the browser console for detailed error messages</li>
                <li>Contact support if the issue persists after 2 minutes</li>
              </ul>
            </div>
          )}

          {/* Last Check Time */}
          {lastCheck && (
            <div className="text-xs text-muted-foreground text-center">
              Last checked: {new Date(lastCheck).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
