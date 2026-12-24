import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F0] text-[#0F2418] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5DBCA] p-8 text-center">
            <h1 className="font-serif text-3xl text-[#0F2418] mb-3">
              Prasarika Resort
            </h1>
            <p className="text-sm text-[#3B4C41] mb-6 leading-relaxed">
              Something interrupted the view. Please refresh the page to return to the retreat.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#0F2418] text-[#FAF7F0] text-sm font-medium tracking-wide hover:bg-[#1E442E] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
