import React from "react";
import FFTAProgressionGuide from "./fftaprogression_guide";
import { Github, Coffee } from "lucide-react";

type ErrorBoundaryState = { hasError: boolean };

class GuideErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-950 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-100"
        >
          <h1 className="text-lg font-bold">Could not load this section</h1>
          <p className="mt-2 text-sm">
            A guide module failed to load (this can happen right after an update or while offline).
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Reload guide
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-6 sm:py-10 px-3 sm:px-6 lg:px-8 bg-[#f4efe6] text-stone-900 dark:bg-[#121420] dark:text-slate-100 transition-colors">
      <a
        href="#guide-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-indigo-800 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to guide content
      </a>
      <main id="guide-content" className="w-full max-w-6xl">
        <div className="canvas-card">
          <GuideErrorBoundary>
            <FFTAProgressionGuide />
          </GuideErrorBoundary>
        </div>
      </main>
      <footer className="text-stone-600 dark:text-slate-400 text-xs mt-10 flex items-center gap-2">
        <span>Final Fantasy Tactics Advance — 100% Progression &amp; Completion Guide</span>
        <a
          href="https://github.com/Appl3Tree/FFTA-Guide/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Repository"
          title="GitHub Repository"
          className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-stone-200/70 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-amber-300 transition-colors"
        >
          <Github size={18} aria-hidden="true" />
        </a>
        <a
          href="https://ko-fi.com/appl3tree"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Support on Ko-fi"
          title="Support on Ko-fi"
          className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-stone-200/70 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-amber-300 transition-colors"
        >
          <Coffee size={18} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
