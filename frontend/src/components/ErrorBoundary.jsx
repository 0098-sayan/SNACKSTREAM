import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const isChunkError = /Loading chunk|dynamically imported module/i.test(this.state.error?.message || "");
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink px-6 text-center text-white">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="max-w-sm text-sm text-white/60">
          {isChunkError
            ? "A new version of SnackStream is available. Reload to continue."
            : "An unexpected error occurred. Reloading the page usually fixes it."}
        </p>
        <button className="btn-primary" onClick={() => window.location.assign("/")}>
          Reload
        </button>
      </div>
    );
  }
}
