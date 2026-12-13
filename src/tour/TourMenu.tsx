import {useEffect, useRef} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, Bookmark, Compass, Film, Sparkles, Undo2, Workflow, X} from 'lucide-react';
import type {ComponentType} from 'react';
import {TOURS, type TourIconKey} from './tours';

const ICONS: Record<TourIconKey, ComponentType<{className?: string}>> = {
  sparkles: Sparkles,
  workflow: Workflow,
  film: Film,
  bookmark: Bookmark,
  undo: Undo2,
  compass: Compass,
};

interface TourMenuProps {
  open: boolean;
  onClose: () => void;
  onSelect: (tourId: string) => void;
  /** Small hint under the list (e.g. "This opens the Workbench"). */
  footnote?: string;
}

/** "What do you want to do?" — the list of topics the person can choose from. */
export function TourMenu({open, onClose, onSelect, footnote}: TourMenuProps) {
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    firstRef.current?.focus({preventScroll: true});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.({preventScroll: true});
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.15}}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tour-menu-title"
            initial={{opacity: 0, y: 12, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.98}}
            transition={{duration: 0.18}}
            className="flex max-h-[calc(100vh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-ctp-surface1 bg-ctp-base shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-ctp-surface0 px-5 py-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ctp-blue">
                  Interactive guide
                </span>
                <h2 id="tour-menu-title" className="mt-1 font-display text-lg font-semibold text-ctp-text">
                  What do you want to do?
                </h2>
                <p className="mt-0.5 text-xs text-ctp-subtext0">
                  Pick a topic and we’ll show you, directly on the Workbench, where to click.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close interactive guide menu"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="flex-1 space-y-2 overflow-y-auto p-4">
              {TOURS.map((tour, index) => {
                const Icon = ICONS[tour.icon];
                return (
                  <li key={tour.id}>
                    <button
                      ref={index === 0 ? firstRef : undefined}
                      type="button"
                      onClick={() => onSelect(tour.id)}
                      className="group flex w-full items-center gap-3.5 rounded-xl border border-ctp-surface0 bg-ctp-base p-3.5 text-left transition-colors hover:border-ctp-blue hover:bg-ctp-blue/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ctp-blue/10 text-ctp-blue">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ctp-text">
                          I want to {tour.goal.charAt(0).toLowerCase() + tour.goal.slice(1)}
                        </span>
                        <span className="mt-0.5 block text-xs text-ctp-subtext0">{tour.description}</span>
                        <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-wider text-ctp-overlay1">
                          {tour.steps.length} steps · ~{tour.minutes} min
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ctp-overlay1 transition-transform group-hover:translate-x-0.5 group-hover:text-ctp-blue" />
                    </button>
                  </li>
                );
              })}
            </ul>

            {footnote && (
              <p className="border-t border-ctp-surface0 bg-ctp-mantle/60 px-5 py-2.5 text-[11px] text-ctp-subtext0">
                {footnote}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
