import { Component, Suspense, lazy } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

const LazyPinballApp = lazy(() =>
  import('./pinball/PinballApp').then((module) => ({ default: module.PinballApp })),
);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class PinballErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('PinballApp error boundary caught:', error, errorInfo);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 16, color: '#a00', textAlign: 'center' }}>
          <p>
            <strong>Failed to load Windows XP Pinball.</strong>
          </p>
          <p style={{ fontSize: 11, color: '#555' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: undefined })}
            style={{ marginTop: 8 }}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function PinballContainer() {
  return (
    <PinballErrorBoundary>
      <Suspense
        fallback={
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: 200,
              fontSize: 12,
              color: '#dbeafe',
              background: '#0f172a',
            }}
          >
            Loading Windows XP Pinball...
          </div>
        }
      >
        <LazyPinballApp />
      </Suspense>
    </PinballErrorBoundary>
  );
}
