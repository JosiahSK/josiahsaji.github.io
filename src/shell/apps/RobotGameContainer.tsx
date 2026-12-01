import { Component, Suspense, lazy } from "react";
import type { ErrorInfo, ReactNode } from "react";

const LazyRobotGameApp = lazy(() =>
  import("./RobotGameApp").then((module) => ({ default: module.RobotGameApp })),
);

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class RobotGameErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("RobotGameApp error boundary caught:", error, errorInfo);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 16, color: "#a00", textAlign: "center" }}>
          <p><strong>Failed to load the Quadruped Navigation Simulator.</strong></p>
          <p style={{ fontSize: 11, color: "#555" }}>
            {this.state.error?.message || "An unexpected error occurred."}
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

export function RobotGameContainer() {
  return (
    <RobotGameErrorBoundary>
      <Suspense
        fallback={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              minHeight: 200,
              fontSize: 12,
              color: "#555",
            }}
          >
            Loading Quadruped Simulator...
          </div>
        }
      >
        <LazyRobotGameApp />
      </Suspense>
    </RobotGameErrorBoundary>
  );
}
