import {ThemeToggle} from './ThemeToggle';

/**
 * Minimal header for standalone pages (Guide): brand wordmark + theme switch.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-ctp-surface0 bg-ctp-base/95 px-6 backdrop-blur-md">
      <a
        href="./"
        className="font-display text-lg font-bold tracking-tight text-ctp-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
      >
        CipherFlow
      </a>

      <ThemeToggle />
    </header>
  );
}
