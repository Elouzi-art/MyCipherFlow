import {getTheme, toggleTheme} from './theme';

// 1. Theme toggle wiring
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

// 2. Notion-style side TOC active state on scroll
const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
const sectionIds = tocLinks.map((el) => el.dataset.tocLink!).filter(Boolean);

function setActiveToc(activeId: string): void {
  for (const link of tocLinks) {
    const isActive = link.dataset.tocLink === activeId;
    const bar = link.querySelector<HTMLElement>('.toc-bar');
    link.classList.toggle('text-ctp-blue', isActive);
    link.classList.toggle('text-ctp-overlay1', !isActive);
    if (bar) {
      bar.classList.toggle('w-5', isActive);
      bar.classList.toggle('bg-ctp-blue', isActive);
      bar.classList.toggle('w-3', !isActive);
      bar.classList.toggle('bg-ctp-surface2', !isActive);
    }
  }
}

if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) {
        setActiveToc(visible[0].target.id);
      }
    },
    {rootMargin: '-25% 0px -55% 0px', threshold: 0},
  );

  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  }
}

// 3. Subtle Matrix-like falling cipher/hex background
const canvas = document.getElementById('matrix-bg') as HTMLCanvasElement | null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const glyphs = '0123456789ABCDEF⊕→';
    const fontSize = 14;
    const colWidth = 24;
    let columns = 0;
    let drops: number[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      columns = Math.ceil(window.innerWidth / colWidth);
      drops = Array.from({length: columns}, () => Math.random() * -40);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTick = 0;
    const stepMs = 75;

    const render = (now: number) => {
      requestAnimationFrame(render);
      if (now - lastTick < stepMs) return;
      lastTick = now;

      const isDark = getTheme() === 'dark';
      // Gently fade previous characters using the mantle background color
      ctx.fillStyle = isDark ? 'rgba(24, 24, 37, 0.14)' : 'rgba(230, 233, 239, 0.18)';
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = isDark ? 'rgba(137, 180, 250, 0.14)' : 'rgba(30, 102, 245, 0.11)';

      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * fontSize;
        if (y > 0) {
          const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
          ctx.fillText(ch, i * colWidth, y);
        }
        if (y > window.innerHeight && Math.random() > 0.965) {
          drops[i] = 0;
        } else {
          drops[i] += 1;
        }
      }
    };

    requestAnimationFrame(render);
  }
}
