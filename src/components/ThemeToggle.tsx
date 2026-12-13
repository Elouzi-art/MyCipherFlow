import {Moon, Sun} from 'lucide-react';
import {useState} from 'react';
import {useI18n} from '../i18n';
import {getTheme, toggleTheme, type Theme} from '../theme';

export function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme>(() => getTheme());
  const isDark = theme === 'dark';
  const {t} = useI18n();

  return (
    <button
      type="button"
      onClick={() => setThemeState(toggleTheme())}
      aria-label={isDark ? t('theme.toLight') : t('theme.toDark')}
      title={isDark ? t('theme.lightTitle') : t('theme.darkTitle')}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ctp-surface0 text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
