import {Compass, Languages, Pause, Play} from 'lucide-react';
import {useI18n} from '../i18n';
import {ThemeToggle} from './ThemeToggle';

interface TopBarProps {
  isPlaying: boolean;
  canPlay: boolean;
  onTogglePlay: () => void;
  /** Opens the interactive guide topic list. */
  onOpenGuide: () => void;
}

export function TopBar({isPlaying, canPlay, onTogglePlay, onOpenGuide}: TopBarProps) {
  const {lang, setLang, t} = useI18n();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-ctp-surface0 bg-ctp-base/95 px-6 backdrop-blur-md">
      {/* Brand wordmark -> back to the landing page (index.html) */}
      <a
        href="./"
        className="font-display text-lg font-bold tracking-tight text-ctp-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
      >
        CipherFlow
      </a>

      {/* Theme switch + global play control */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenGuide}
          title={t('top.openGuide')}
          aria-label={t('top.openGuide')}
          className="inline-flex items-center gap-2 rounded-lg border border-ctp-surface1 bg-ctp-base px-2.5 py-2 sm:px-3 text-xs font-semibold text-ctp-subtext1 transition-colors hover:border-ctp-blue hover:text-ctp-blue whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t('top.guide')}</span>
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
          title={t('lang.switchAria')}
          aria-label={t('lang.switchAria')}
          lang={lang === 'fr' ? 'en' : 'fr'}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-ctp-surface0 px-2.5 text-xs font-semibold text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
        >
          <Languages className="h-4 w-4" />
          <span className="hidden sm:inline">{t('lang.switch')}</span>
        </button>
        <ThemeToggle />
        <button
          type="button"
          data-tour="play"
          disabled={!canPlay}
          onClick={onTogglePlay}
          className="inline-flex items-center gap-2 rounded-lg bg-ctp-blue px-4 py-2 text-xs font-semibold text-ctp-base transition-colors hover:bg-ctp-lavender disabled:cursor-not-allowed disabled:bg-ctp-surface1 disabled:text-ctp-overlay1 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? t('top.pause') : t('top.start')}</span>
        </button>
      </div>
    </header>
  );
}
