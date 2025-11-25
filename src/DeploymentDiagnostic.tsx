import { useState } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Alert, AlertDescription } from './components/ui/alert';
import { CheckCircle, XCircle, AlertTriangle, Server } from 'lucide-react';
import { projectId, publicAnonKey } from './utils/supabase/info';

interface TestResult {
  url: string;
  status: 'pending' | 'success' | 'error';
  statusCode?: number;
  response?: any;
  error?: string;
  time?: number;
}

export default function DeploymentDiagnostic() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [testing, setTesting] = useState(false);

  const testEndpoint = async (url: string): Promise<TestResult> => {
    const startTime = performance.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        },
        signal: controller.signal
      });

      clearTimeout(timeout);
      const endTime = performance.now();
      
      let responseData;
      try {
        responseData = await response.json();
      } catch {
        responseData = await response.text();
      }

      return {
        url,
        status: response.ok ? 'success' : 'error',
        statusCode: response.status,
        response: responseData,
        time: Math.round(endTime - startTime)
      };
    } catch (error: any) {
      const endTime = performance.now();
      return {
        url,
        status: 'error',
        error: error.message || String(error),
        time: Math.round(endTime - startTime)
      };
    }
  };

  const runDiagnostics = async () => {
    setTesting(true);
    setResults([]);

    const testUrls = [
      // Test 1: Current URL structure (with /server/)
      `https://${projectId}.supabase.co/functions/v1/server/make-server-86ad68cb/health`,
      
      // Test 2: Without /server/ prefix
      `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/health`,
      
      // Test 3: Minimal version without route prefix
      `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/health`,
      
      // Test 4: Just the function name
      `https://${projectId}.supabase.co/functions/v1/server`,
      
      // Test 5: Direct health check without prefix
      `https://${projectId}.supabase.co/functions/v1/server/health`,
    ];

    const testResults: TestResult[] = [];

    for (const url of testUrls) {
      console.log(`Testing: ${url}`);
      const result = await testEndpoint(url);
      testResults.push(result);
      setResults([...testResults]); // Update UI progressively
    }

    setTesting(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-blue-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <Card className="border-blue-600">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Server className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl">Deployment Diagnostic</CardTitle>
                <CardDescription className="text-lg">
                  Test which URL structure your backend is actually deployed at
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>
                <strong>Project ID:</strong>
                <code className="ml-2 bg-gray-100 px-2 py-1 rounded">{projectId}</code>
              </div>
              <div>
                <strong>API Key:</strong>
                <code className="ml-2 bg-gray-100 px-2 py-1 rounded">
                  {publicAnonKey?.substring(0, 20)}...
                </code>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Run Diagnostics</CardTitle>
            <CardDescription>
              This will test multiple URL patterns to find where your backend is actually deployed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={runDiagnostics}
              disabled={testing}
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              {testing ? 'Testing...' : 'Run All Tests'}
            </Button>
          </CardContent>
        </Card>

        {results.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
              <CardDescription>
                {results.filter(r => r.status === 'success').length} of {results.length} tests passed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 ${getStatusColor(result.status)}`}
                  >
                    <div className="flex items-start gap-3">
                      {getStatusIcon(result.status)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">Test #{index + 1}</span>
                          {result.time && (
                            <span className="text-xs text-gray-600">
                              ({result.time}ms)
                            </span>
                          )}
                          {result.statusCode && (
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              result.statusCode === 200 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              HTTP {result.statusCode}
                            </span>
                          )}
                        </div>
                        
                        <code className="text-xs bg-black/10 px-2 py-1 rounded block overflow-x-auto mb-2">
                          {result.url}
                        </code>

                        {result.error && (
                          <Alert className="mt-2">
                            <AlertDescription className="text-sm">
                              <strong>Error:</strong> {result.error}
                            </AlertDescription>
                          </Alert>
                        )}

                        {result.response && (
                          <details className="mt-2">
                            <summary className="cursor-pointer text-sm font-medium">
                              View Response
                            </summary>
                            <pre className="mt-2 text-xs bg-black/10 p-3 rounded overflow-x-auto max-h-60">
                              {JSON.stringify(result.response, null, 2)}
                            </pre>
                          </details>
                        )}

                        {result.status === 'success' && (
                          <Alert className="mt-2 bg-green-50 border-green-300">
                            <AlertDescription className="text-sm text-green-800">
                              ✅ <strong>This URL works!</strong> Use this URL structure in your API calls.
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {results.length > 0 && results.some(r => r.status === 'success') && (
          <Card className="border-green-500 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-900">✅ Solution Found!</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-green-900">
                <p>
                  <strong>Working URL(s):</strong>
                </p>
                <div className="space-y-2">
                  {results
                    .filter(r => r.status === 'success')
                    .map((result, index) => (
                      <code
                        key={index}
                        className="block bg-white px-3 py-2 rounded border border-green-200 overflow-x-auto"
                      >
                        {result.url}
                      </code>
                    ))}
                </div>
                <p className="mt-4">
                  <strong>Next Steps:</strong>
                </p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Copy the working URL structure above</li>
                  <li>Update your /utils/api.tsx API_BASE constant to match this structure</li>
                  <li>Update all other API calls to use the same URL pattern</li>
                  <li>Refresh your application</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        )}

        {results.length > 0 && !results.some(r => r.status === 'success') && (
          <Card className="border-red-500 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-900">❌ No Working URLs Found</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-red-900">
                <p>
                  <strong>Possible Issues:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Edge Function may not be deployed to Supabase</li>
                  <li>Project ID or API key may be incorrect</li>
                  <li>Function name in Supabase may be different than expected</li>
                  <li>CORS configuration may be blocking requests</li>
                  <li>Supabase project may be paused or inactive</li>
                </ul>
                <p className="mt-4">
                  <strong>Recommended Actions:</strong>
                </p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Check Supabase Dashboard → Edge Functions to see what's deployed</li>
                  <li>Verify project ID matches your Supabase project</li>
                  <li>Check Edge Function logs for errors</li>
                  <li>Try deploying the Edge Function manually</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
