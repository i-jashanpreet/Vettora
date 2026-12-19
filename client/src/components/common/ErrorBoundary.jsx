import { Component } from 'react';
import { Button } from '../ui/Button.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected UI error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-vettora-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-xl border border-vettora-border p-6 text-center shadow-card">
            <h1 className="text-base font-bold text-vettora-navy">
              Something went wrong
            </h1>
            <p className="mt-2 text-xs text-vettora-slate">
              {this.state.message}
            </p>
            <div className="mt-5">
              <Button
                size="sm"
                onClick={() => window.location.assign('/dashboard')}
              >
                Return to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
