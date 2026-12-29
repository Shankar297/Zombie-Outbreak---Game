import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-screen h-screen flex flex-col items-center justify-center bg-red-50 p-8">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Something went wrong!</h1>
          <p className="text-lg text-red-800 font-mono mb-4 text-center">
            {this.state.error?.message || 'Unknown Error'}
          </p>
          <pre className="text-xs text-red-900 bg-red-100 p-4 rounded max-w-full overflow-auto text-left">
            {this.state.error?.stack}
          </pre>
          <button
            className="mt-6 px-4 py-2 bg-red-600 text-white rounded-lg font-bold"
            onClick={() => window.location.href = '/'}
          >
            Go Home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
