import React, { ErrorInfo, ReactNode } from "react";
import { Logo } from "./Logo";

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
    errorInfo: null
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
      errorInfo
    });
  }

  public componentDidMount() {
    // Also catch global unhandled runtime exceptions in WebViews
    ErrorBoundary.globalErrorHandler = (event: ErrorEvent) => {
      console.error("Global window error caught:", event.error);
      this.setState({
        hasError: true,
        error: event.error || new Error(event.message || "Unknown window error")
      });
    };

    ErrorBoundary.globalPromiseHandler = (event: PromiseRejectionEvent) => {
      console.error("Global unhandled promise rejection caught:", event.reason);
      // Log to console so diagnostics can see it, but do not set hasError: true
      // to avoid crashing the whole UI for background or non-fatal promise failures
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
    // Clear localStorage values if they might be causing a crash loop
    try {
      const savedProfile = localStorage.getItem("fittgenz_profile");
      if (savedProfile) {
        // If profile parsing was the cause, we'll want a safe way to recover
        console.warn("Retrying with temporary state isolation...");
      }
    } catch (e) {
      // Ignored
    }
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      localStorage.removeItem("fittgenz_profile");
      localStorage.removeItem("fittgenz_mock_user");
    } catch (e) {
      // Ignored
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const errorMessage = this.state.error?.message || "Unknown neural-link fault";
      const errorStack = this.state.error?.stack || "";

      return (
        <div id="error-boundary-root" className="min-h-screen bg-[#0d0f12] text-white flex flex-col justify-between p-6 font-mono selection:bg-[#3B82F6]">
          {/* Top Info Header */}
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="text-[10px] uppercase tracking-widest text-red-500 font-bold">SYSTEM_HALT // CRITICAL_EXCEPTION</span>
            </div>
            <span className="text-[9px] opacity-40">REF: FITTGENZ-RELEASE</span>
          </div>

          {/* Main Error Details card */}
          <div className="my-auto max-w-xl mx-auto w-full space-y-6">
            <div className="flex flex-col items-center gap-2 mb-4">
              <Logo size="lg" />
              <div className="text-[10px] tracking-[0.4em] uppercase text-emerald-400 font-bold mt-2">
                RECOVERY_PROTOCOL_v1.0
              </div>
            </div>

            <div className="bg-[#14181f] border-2 border-red-500/30 p-5 rounded-lg space-y-4">
              <h1 className="text-sm font-bold text-red-400 uppercase tracking-wider">
                ► BIOLOGICAL_SYNC_FAILED
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                The application encountered an unexpected runtime fault. To prevent data corruption, FittGenZ has isolated the neural threads.
              </p>

              <div className="border border-white/5 bg-[#0a0c0f] p-3 rounded font-mono text-[11px] text-red-300 overflow-x-auto max-h-[160px] whitespace-pre-wrap">
                <span className="font-bold text-red-500">ERROR_MSG:</span> {errorMessage}
                {errorStack && (
                  <div className="mt-2 pt-2 border-t border-white/5 opacity-50 text-[10px] select-text">
                    {errorStack.substring(0, 300)}...
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                id="btn-error-reload"
                onClick={this.handleReload}
                className="flex-1 bg-[#3B82F6] hover:bg-[#2563EB] text-black font-black uppercase text-xs tracking-wider py-3 px-4 rounded transition-all duration-150 cursor-pointer text-center"
              >
                RE-SYNC SYSTEM (RELOAD)
              </button>
              <button
                id="btn-error-reset"
                onClick={this.handleResetAndReload}
                className="flex-1 border border-white/20 hover:border-red-500 hover:text-red-400 text-slate-300 font-black uppercase text-xs tracking-wider py-3 px-4 rounded transition-all duration-150 cursor-pointer text-center"
              >
                CLEAR CACHE & REBOOT
              </button>
            </div>
          </div>

          {/* Footer branding */}
          <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-[9px] text-slate-500 uppercase tracking-widest">
            <span>© FittGenZ Neural Core</span>
            <span>All systems offline</span>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
