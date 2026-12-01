import { Component, Suspense, lazy } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

const LazyProjectsApp = lazy(() =>
  import('./ProjectsApp').then((module) => ({ default: module.ProjectsApp })),
);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ProjectsErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ProjectsApp error boundary caught:', error, errorInfo);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: 16,
            color: '#a00',
            textAlign: 'center',
            fontFamily: 'Tahoma, Geneva, sans-serif',
          }}
        >
          <p>
            <strong>Failed to load the Projects Application.</strong>
          </p>
          <p style={{ fontSize: 11, color: '#555' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: undefined })}
            style={{
              marginTop: 8,
              padding: '3px 12px',
              fontFamily: 'inherit',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ProjectsContainer() {
  return (
    <ProjectsErrorBoundary>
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
              fontFamily: 'Tahoma, Geneva, sans-serif',
              color: '#444',
              backgroundColor: '#ece9d8',
            }}
          >
            Loading Projects Explorer...
          </div>
        }
      >
        <LazyProjectsApp />
      </Suspense>
    </ProjectsErrorBoundary>
  );
}
