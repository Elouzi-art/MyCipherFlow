import {toggleTheme, getTheme} from './theme';

// The landing page is static HTML (no React), so the theme switch is wired here.
const button = document.getElementById('theme-toggle');

function syncLabel(): void {
  if (!button) return;
  const isDark = getTheme() === 'dark';
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  button.setAttribute('title', isDark ? 'Light mode (Latte)' : 'Dark mode (Mocha)');
}

button?.addEventListener('click', () => {
  toggleTheme();
  syncLabel();
});
syncLabel();
