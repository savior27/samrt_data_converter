import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-red-100 border border-red-400 text-red-700 rounded h-full flex flex-col justify-center items-center">
          <h2 className="text-2xl font-bold mb-4">Something went wrong.</h2>
          <details className="whitespace-pre-wrap text-sm text-left bg-white p-4 rounded shadow-inner w-full max-w-4xl overflow-auto max-h-[60vh]">
            <summary className="font-semibold cursor-pointer mb-2">Error Details</summary>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo?.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
