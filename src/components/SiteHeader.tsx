import {ThemeToggle} from './ThemeToggle';

/**
 * Header for the standalone pages (Guide). Same look as the playground TopBar
 * and the landing page: logo -> landing page, links, theme switch, primary action.
 */
export function SiteHeader({active}: {active?: 'guide'}) {
  const link =
    'whitespace-nowrap shrink-0 transition-colors hover:text-ctp-text';
  const current = 'text-ctp-text underline decoration-ctp-blue decoration-2 underline-offset-8';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-ctp-surface0 bg-ctp-base/95 px-6 py-3.5 backdrop-blur-sm">
      <a
        href="./"
        className="font-display text-lg font-bold tracking-tight text-ctp-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
      >
        CipherFlow
      </a>

      <nav className="flex items-center gap-6 text-sm font-medium text-ctp-subtext0">
        <a href="guide.html" className={`${link} ${active === 'guide' ? current : ''}`}>
          Guide
        </a>
        <a href="app.html" className={link}>
          Workbench
        </a>
      </nav>

      <div className="flex items-center gap-3 shrink-0">
        <ThemeToggle />
        <a
          href="app.html"
          className="inline-flex items-center gap-2 rounded-lg bg-ctp-blue px-4 py-2 text-xs font-semibold text-ctp-base transition-colors hover:bg-ctp-lavender whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
        >
          Open the app
        </a>
      </div>
    </header>
  );
}
