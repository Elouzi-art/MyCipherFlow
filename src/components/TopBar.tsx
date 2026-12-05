import {Pause, Play} from 'lucide-react';
import {ThemeToggle} from './ThemeToggle';

interface TopBarProps {
  activeView: 'workbench' | 'presets' | 'guide';
  onSelectView: (view: 'workbench' | 'presets' | 'guide') => void;
  isPlaying: boolean;
  canPlay: boolean;
  onTogglePlay: () => void;
}

export function TopBar({
  activeView,
  onSelectView,
  isPlaying,
  canPlay,
  onTogglePlay,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-ctp-surface0 bg-ctp-base/95 px-6 py-3.5 backdrop-blur-sm">
      {/* Zone 1: Brand wordmark -> back to the landing page (index.html) */}
      <a
        href="./"
        className="font-display text-lg font-bold tracking-tight text-ctp-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
      >
        CipherFlow
      </a>

      {/* Zone 2: Navigation */}
      <nav className="flex items-center gap-6 text-sm font-medium text-ctp-subtext0">
        <a
          href="./"
          className="whitespace-nowrap shrink-0 transition-colors hover:text-ctp-text"
        >
          Home
        </a>
        <button
          type="button"
          onClick={() => onSelectView('workbench')}
          className={`whitespace-nowrap shrink-0 transition-colors hover:text-ctp-text ${
            activeView === 'workbench' ? 'text-ctp-text underline decoration-ctp-blue decoration-2 underline-offset-8' : ''
          }`}
        >
          Workbench
        </button>
        <button
          type="button"
          onClick={() => onSelectView('guide')}
          className={`whitespace-nowrap shrink-0 transition-colors hover:text-ctp-text ${
            activeView === 'guide' ? 'text-ctp-text underline decoration-ctp-blue decoration-2 underline-offset-8' : ''
          }`}
        >
          Guide
        </button>
        <button
          type="button"
          onClick={() => onSelectView('presets')}
          className={`whitespace-nowrap shrink-0 transition-colors hover:text-ctp-text ${
            activeView === 'presets' ? 'text-ctp-text underline decoration-ctp-blue decoration-2 underline-offset-8' : ''
          }`}
        >
          Recipes
        </button>
      </nav>

      {/* Zone 3: Theme switch + primary action (Workbench only) */}
      <div className="flex items-center gap-3 shrink-0">
        <ThemeToggle />
        {activeView === 'workbench' && (
          <button
            type="button"
            disabled={!canPlay}
            onClick={onTogglePlay}
            className="inline-flex items-center gap-2 rounded-lg bg-ctp-blue px-4 py-2 text-xs font-semibold text-ctp-base transition-colors hover:bg-ctp-lavender disabled:cursor-not-allowed disabled:bg-ctp-surface1 disabled:text-ctp-overlay1 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Start Recipe'}</span>
          </button>
        )}
      </div>
    </header>
  );
}