import React from "react";
import FFTAProgressionGuide from "./fftaprogression_guide";
import { Github, Coffee } from "lucide-react";
import { GranGrimoireIcon } from "./components/ui/GameIcons";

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
        <main id="guide-content" className="mx-auto w-full max-w-6xl px-3 py-8 sm:px-6 lg:px-8">
          <div role="alert" data-tone="red" className="catalog-panel p-6 text-center">
            <h1 className="text-lg font-bold text-ink">Could not load this section</h1>
            <p className="mt-2 text-base text-ink-soft">
              Part of this guide could not load (this can happen right after an update or while offline).
            </p>
            <button
              type="button"
              data-tone="blue"
              onClick={() => window.location.reload()}
              className="clan-btn mt-4"
            >
              Reload guide
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a
        href="#guide-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[4px] focus:border-2 focus:border-[#fbbf24] focus:bg-[#102556] focus:px-4 focus:py-2.5 focus:font-display focus:text-sm focus:font-bold focus:text-[#fffbf0] focus:shadow-lg"
      >
        Skip to guide content
      </a>

      <GuideErrorBoundary>
        <FFTAProgressionGuide />
      </GuideErrorBoundary>

      <footer className="mt-auto border-t border-brass/50 bg-folio-alt/80 px-4 py-6 text-sm text-ink-soft">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink">
              <GranGrimoireIcon className="h-4 w-4 shrink-0 text-cobalt dark:text-gold" />
              <span>St. Ivalice Grimoire</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Final Fantasy Tactics Advance — 100% Progression &amp; Completion Guide</span>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="inline-flex min-h-11 items-center rounded-[4px] border border-brass/60 bg-folio px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-ink transition-colors hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold"
            >
              ← All Guides
            </a>
            <a
              href="https://github.com/Appl3Tree/FFTA-Guide/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Repository"
              title="GitHub Repository"
              className="inline-flex size-11 items-center justify-center rounded-[4px] border border-transparent text-ink-soft transition-colors hover:border-brass/60 hover:bg-folio hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold"
            >
              <Github size={18} aria-hidden="true" />
            </a>
            <a
              href="https://ko-fi.com/appl3tree"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Support on Ko-fi"
              title="Support on Ko-fi"
              className="inline-flex size-11 items-center justify-center rounded-[4px] border border-transparent text-ink-soft transition-colors hover:border-brass/60 hover:bg-folio hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-gold"
            >
              <Coffee size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
