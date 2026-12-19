import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Layers } from 'lucide-react';
import { loadAppState, saveAppState } from '../lib/storage';
import {
  getDemoProjects,
  getDemoRoadmap,
  getDemoSkillAnalysis,
} from '../data/demoPlans';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected display error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[PathForge AI] Caught UI error:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleRestoreDemoKeepProgress = () => {
    try {
      const current = loadAppState();
      saveAppState({
        ...current,
        skillAnalysis: getDemoSkillAnalysis(current.profile),
        roadmap: getDemoRoadmap(current.profile),
        projects: getDemoProjects(current.profile),
      });
    } catch {
      // Fall through to reload even if storage is restricted.
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070B16] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full p-8 rounded-2xl border border-slate-800 bg-[#0F1629] space-y-5 text-center">
            <h1 className="text-2xl font-bold text-white font-display">
              Something went wrong on this screen
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your saved learning progress has not been erased. Try reloading the page, or restore the sample Offline Demo plan while keeping your progress.
            </p>
            {this.state.errorMessage && (
              <p className="text-xs text-slate-400 font-mono bg-[#090F1E] border border-slate-800 rounded-lg px-3 py-2 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload app</span>
              </button>
              <button
                type="button"
                onClick={this.handleRestoreDemoKeepProgress}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 border border-slate-700 bg-[#0A1020] hover:bg-slate-800 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-amber-300" />
                <span>Restore Demo Mode</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
