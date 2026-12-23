import React, { ErrorInfo, ReactNode } from "react";
import { resetFittGenzData } from "../lib/safeStorage";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  private static globalErrorHandler: ((event: ErrorEvent) => void) | null = null;
  private static globalPromiseHandler: ((event: PromiseRejectionEvent) => void) | null = null;

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught React Error inside FittGenZ App:", error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  public componentDidMount() {
    // Catch global unhandled runtime exceptions in WebViews / browsers
    ErrorBoundary.globalErrorHandler = (event: ErrorEvent) => {
      console.error("Global window error caught:", event.error || event.message);
      this.setState({
        hasError: true,
        error: event.error || new Error(event.message || "Unknown window error"),
      });
    };

    ErrorBoundary.globalPromiseHandler = (event: PromiseRejectionEvent) => {
      console.warn("Global promise rejection caught:", event.reason);
      // If dynamic import failed, also display error boundary instead of blank screen
      if (
        event.reason &&
        typeof event.reason.message === "string" &&
        (event.reason.message.includes("dynamically imported module") ||
          event.reason.message.includes("ChunkLoadError") ||
          event.reason.message.includes("Failed to fetch"))
      ) {
        this.setState({
          hasError: true,
          error: event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        });
      }
    };

    window.addEventListener("error", ErrorBoundary.globalErrorHandler);
    window.addEventListener("unhandledrejection", ErrorBoundary.globalPromiseHandler);
  }

  public componentWillUnmount() {
    if (ErrorBoundary.globalErrorHandler) {
      window.removeEventListener("error", ErrorBoundary.globalErrorHandler);
    }
    if (ErrorBoundary.globalPromiseHandler) {
      window.removeEventListener("unhandledrejection", ErrorBoundary.globalPromiseHandler);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAppData = () => {
    resetFittGenzData();
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const errorMessage =
        this.state.error?.message ||
        (typeof this.state.error === "string" ? this.state.error : "Unknown runtime error");

      return (
        <div
          id="error-boundary-root"
          className="min-h-screen bg-[#0A0C10] text-white flex items-center justify-center p-4 selection:bg-emerald-500 font-sans"
        >
          {/* Dark card: Kuch ghalat ho gaya */}
          <div className="bg-[#141820] border border-white/10 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">FittGenZ</span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">v1.2</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-white tracking-tight not-italic">
                Kuch ghalat ho gaya
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed not-italic">
                FittGenZ ko chalane mein aik ghair mutawaqqa masla pesh aaya. App ko reload karein ya app data reset karein.
              </p>
            </div>

            {/* Error text box */}
            <div className="bg-[#0A0C10] border border-white/10 rounded-xl p-3.5 space-y-1">
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                Error details
              </div>
              <p className="font-mono text-xs text-red-300 break-words whitespace-pre-wrap max-h-32 overflow-y-auto">
                {errorMessage}
              </p>
            </div>

            {/* Two Action Buttons: Reload and Reset app data */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                id="btn-error-reload"
                onClick={this.handleReload}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-black font-bold text-sm py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer text-center not-italic"
              >
                Reload
              </button>
              <button
                type="button"
                id="btn-error-reset"
                onClick={this.handleResetAppData}
                className="flex-1 bg-white/5 hover:bg-red-500/20 hover:text-red-300 border border-white/10 hover:border-red-500/40 text-slate-300 font-bold text-sm py-3.5 px-4 rounded-xl transition-all active:scale-95 cursor-pointer text-center not-italic"
              >
                Reset app data
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
