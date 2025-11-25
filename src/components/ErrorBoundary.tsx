import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null,
      showDetails: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    this.setState({ errorInfo });
    
    // Log to help debug in production
    console.log('[ErrorBoundary] Error details:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo?.componentStack,
      url: window.location.href,
      userAgent: navigator.userAgent
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-red-50 p-4">
          <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <h2 className="text-red-800 mb-4">Something went wrong</h2>
              <p className="text-gray-600 mb-6">
                The application encountered an unexpected error. Please try one of the options below.
              </p>
              
              {this.state.error && (
                <div className="p-4 bg-gray-100 rounded-lg mb-6 text-left">
                  <p className="text-sm text-gray-800 font-mono break-all">
                    <strong>Error:</strong> {this.state.error.message}
                  </p>
                </div>
              )}
              
              <div className="space-y-3 mb-6">
                <button
                  onClick={() => window.location.reload()}
                  className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  🔄 Refresh Page
                </button>
                
                <button
                  onClick={() => {
                    localStorage.clear();
                    window.location.reload();
                  }}
                  className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  🗑️ Clear Cache & Refresh
                </button>
                
                <button
                  onClick={() => this.setState({ showDetails: !this.state.showDetails })}
                  className="w-full px-4 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  {this.state.showDetails ? '▲ Hide' : '▼ Show'} Technical Details
                </button>
              </div>
              
              {this.state.showDetails && (
                <div className="p-4 bg-gray-50 rounded-lg text-left space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">URL:</p>
                    <p className="text-xs text-gray-800 font-mono break-all">{window.location.href}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Browser:</p>
                    <p className="text-xs text-gray-800 font-mono break-all">{navigator.userAgent}</p>
                  </div>
                  {this.state.error?.stack && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Stack Trace:</p>
                      <pre className="text-xs text-gray-800 font-mono overflow-x-auto whitespace-pre-wrap">
                        {this.state.error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
