import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/Common/ui/button';

/**
 * ErrorBoundary — catches render errors and shows a fallback UI
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-muted text-sm mb-6 max-w-md">
            An unexpected error occurred. Please try refreshing or return to the dashboard.
          </p>
          <Button onClick={this.handleReset}>Go to Dashboard</Button>
        </div>
      );
    }

    return this.props.children;
  }
}
