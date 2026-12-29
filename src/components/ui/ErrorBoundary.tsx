import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level React error boundary preventing blank screens on unexpected runtime errors.
 * Keeps messaging calm and user-friendly without leaking internal stack traces.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error captured by boundary fallback UI without exposing internals to users.
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false });
    window.location.assign(import.meta.env.BASE_URL);
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-rutin-bg px-4 py-12 text-rutin-text">
        <div className="w-full max-w-md rounded-2xl border border-rutin-border bg-rutin-surface p-6 sm:p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rutin-danger-soft text-rutin-danger">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-rutin-text">
            Terjadi kendala tak terduga
          </h1>
          <p className="mt-2 text-sm text-rutin-muted leading-relaxed">
            Tenang, data lokal Anda tetap tersimpan dengan aman. Muat ulang halaman untuk
            melanjutkan aktivitas Anda.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full sm:w-auto inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-rutin-primary px-4 py-2 text-sm font-semibold text-rutin-on-primary hover:bg-rutin-primary-dark transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Muat ulang</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="w-full sm:w-auto inline-flex min-h-[42px] items-center justify-center rounded-lg border border-rutin-border bg-rutin-surface px-4 py-2 text-sm font-medium text-rutin-text hover:bg-rutin-hover transition-colors cursor-pointer"
            >
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }
}
