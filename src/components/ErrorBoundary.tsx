import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5EFE5] text-[#202B4C] flex items-center justify-center p-6">
          <div className="max-w-md border border-[#DAD2C5] bg-[#FAF6EE] p-8 text-center">
            <h2 className="font-display text-3xl font-bold uppercase">
              Something went wrong
            </h2>
            <p className="mt-3 text-sm text-[#505975]">
              Please refresh the page to reload the portfolio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#202B4C] text-[#F5EFE5] cursor-pointer"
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
