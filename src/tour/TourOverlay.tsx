import {Fragment, useCallback, useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {ArrowLeft, ArrowRight, Check, LayoutList, X} from 'lucide-react';
import type {TourDefinition} from './tours';

const SPOT_PADDING = 8;
const SPOT_EDGE = 4; // minimum distance between the spotlight and the screen edge
const POPOVER_GAP = 14;
const VIEWPORT_MARGIN = 12;
const TOPBAR_OFFSET = 72; // sticky top bar (56px) + breathing room
const MOBILE_BREAKPOINT = 640;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Layout {
  spot: Box | null;
  pop: {top: number; left: number; width: number};
}

type Side = 'top' | 'bottom' | 'left' | 'right';

function renderRich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-ctp-text">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function findTarget(selectors: string[]): HTMLElement | null {
  for (const selector of selectors) {
    const el = document.querySelector<HTMLElement>(selector);
    if (el && el.getClientRects().length > 0) return el;
  }
  return null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, Math.max(min, max)));
}

function sameLayout(a: Layout | null, b: Layout): boolean {
  if (!a) return false;
  const sa = a.spot;
  const sb = b.spot;
  const spotEqual =
    (sa === null && sb === null) ||
    (sa !== null &&
      sb !== null &&
      sa.top === sb.top &&
      sa.left === sb.left &&
      sa.width === sb.width &&
      sa.height === sb.height);
  return spotEqual && a.pop.top === b.pop.top && a.pop.left === b.pop.left && a.pop.width === b.pop.width;
}

/** Picks the first side of the target where the popover fits; overlays at the bottom as a last resort. */
function placePopover(spot: Box | null, popW: number, popH: number, vw: number, vh: number, preferred?: Side) {
  const width = Math.min(popW, vw - VIEWPORT_MARGIN * 2);

  if (!spot) {
    return {top: Math.round((vh - popH) / 2), left: Math.round((vw - width) / 2), width};
  }

  // Phones: dock the card to the bottom edge so it never fights for horizontal room.
  if (vw < MOBILE_BREAKPOINT) {
    return {top: Math.round(vh - popH - VIEWPORT_MARGIN), left: Math.round((vw - width) / 2), width};
  }

  const order: Side[] = [preferred ?? 'bottom', 'bottom', 'top', 'right', 'left'].filter(
    (side, i, all) => all.indexOf(side) === i,
  ) as Side[];

  for (const side of order) {
    let top = 0;
    let left = 0;
    let fits = false;

    if (side === 'bottom') {
      top = spot.top + spot.height + POPOVER_GAP;
      left = clamp(spot.left + spot.width / 2 - width / 2, VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN);
      fits = top + popH <= vh - VIEWPORT_MARGIN;
    } else if (side === 'top') {
      top = spot.top - POPOVER_GAP - popH;
      left = clamp(spot.left + spot.width / 2 - width / 2, VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN);
      fits = top >= VIEWPORT_MARGIN;
    } else if (side === 'right') {
      left = spot.left + spot.width + POPOVER_GAP;
      top = clamp(spot.top + spot.height / 2 - popH / 2, VIEWPORT_MARGIN, vh - popH - VIEWPORT_MARGIN);
      fits = left + width <= vw - VIEWPORT_MARGIN;
    } else {
      left = spot.left - POPOVER_GAP - width;
      top = clamp(spot.top + spot.height / 2 - popH / 2, VIEWPORT_MARGIN, vh - popH - VIEWPORT_MARGIN);
      fits = left >= VIEWPORT_MARGIN;
    }

    if (fits) return {top: Math.round(top), left: Math.round(left), width};
  }

  // The target is too large for any side: float the card over its lower part.
  return {
    top: Math.round(vh - popH - VIEWPORT_MARGIN * 2),
    left: Math.round(clamp(spot.left + spot.width / 2 - width / 2, VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN)),
    width,
  };
}

interface TourOverlayProps {
  tour: TourDefinition;
  onClose: () => void;
  /** Lets the person go back to the topic list. */
  onOpenMenu: () => void;
}

export function TourOverlay({tour, onClose, onOpenMenu}: TourOverlayProps) {
  const reducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [settling, setSettling] = useState(true);

  const popRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const layoutRef = useRef<Layout | null>(null);

  const step = tour.steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === tour.steps.length - 1;

  const goNext = useCallback(() => {
    if (isLast) onClose();
    else setStepIndex((i) => i + 1);
  }, [isLast, onClose]);

  const goBack = useCallback(() => setStepIndex((i) => Math.max(0, i - 1)), []);

  // Bring the target into view whenever the step changes.
  useEffect(() => {
    setSettling(true);
    const settleTimer = window.setTimeout(() => setSettling(false), 500);

    const el = findTarget(step.targets);
    if (el) {
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
      // Scroll inner containers first (e.g. the sidebar list), then the page.
      el.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'auto'});
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      const desiredTop = isMobile ? TOPBAR_OFFSET : Math.max(TOPBAR_OFFSET, (vh - rect.height) / 2);
      const delta = rect.top - desiredTop;
      if (Math.abs(delta) > 4) window.scrollBy({top: delta, behavior});
    }

    nextRef.current?.focus({preventScroll: true});
    return () => window.clearTimeout(settleTimer);
  }, [step, reducedMotion]);

  // Follow the target every frame (scrolling, resizing, layout shifts) and only re-render on change.
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      const el = findTarget(step.targets);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pop = popRef.current;
      const popW = pop ? pop.offsetWidth : 340;
      const popH = pop ? pop.offsetHeight : 200;

      let spot: Box | null = null;
      if (el) {
        const r = el.getBoundingClientRect();
        // Pad the target, but never let the spotlight spill past the screen edges.
        const top = Math.max(SPOT_EDGE, r.top - SPOT_PADDING);
        const left = Math.max(SPOT_EDGE, r.left - SPOT_PADDING);
        const right = Math.min(vw - SPOT_EDGE, r.right + SPOT_PADDING);
        const bottom = Math.min(vh - SPOT_EDGE, r.bottom + SPOT_PADDING);
        spot = {
          top: Math.round(top),
          left: Math.round(left),
          width: Math.round(Math.max(0, right - left)),
          height: Math.round(Math.max(0, bottom - top)),
        };
      }

      const next: Layout = {spot, pop: placePopover(spot, popW, popH, vw, vh, step.placement)};
      if (!sameLayout(layoutRef.current, next)) {
        layoutRef.current = next;
        setLayout(next);
      }
      frame = window.requestAnimationFrame(measure);
    };

    frame = window.requestAnimationFrame(measure);
    return () => window.cancelAnimationFrame(frame);
  }, [step]);

  // Keyboard: ← → to navigate, Esc to leave.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goBack, onClose]);

  const spot = layout?.spot ?? null;
  const transition =
    settling && !reducedMotion ? 'top .3s ease, left .3s ease, width .3s ease, height .3s ease' : 'none';

  return (
    <div className="fixed inset-0 z-[70]" aria-live="polite">
      {/* Click shield: keeps the Workbench untouched while the tour is running. */}
      <div className={`absolute inset-0 ${spot ? '' : 'bg-black/55'}`} />

      {/* Spotlight: a transparent hole whose giant shadow dims everything else. */}
      {spot && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-xl ring-2 ring-ctp-blue"
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
            transition,
          }}
        />
      )}

      {layout && (
        <motion.div
          key={step.id}
          ref={popRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-step-title"
          aria-describedby="tour-step-body"
          initial={reducedMotion ? false : {opacity: 0, scale: 0.97}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 0.18}}
          className="absolute rounded-xl border border-ctp-surface1 bg-ctp-base p-4 shadow-2xl"
          style={{top: layout.pop.top, left: layout.pop.left, width: layout.pop.width}}
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ctp-blue">
              {tour.title} · {stepIndex + 1}/{tour.steps.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide"
              title="Close (Esc)"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <h3 id="tour-step-title" className="font-display text-sm font-semibold text-ctp-text">
            {step.title}
          </h3>
          <p id="tour-step-body" className="mt-1.5 text-xs leading-relaxed text-ctp-subtext0">
            {renderRich(step.body)}
          </p>

          <div className="mt-3.5 flex items-center gap-1" aria-hidden="true">
            {tour.steps.map((s, i) => (
              <span
                key={s.id + i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i < stepIndex ? 'bg-ctp-blue/60' : i === stepIndex ? 'bg-ctp-blue' : 'bg-ctp-surface1'
                }`}
              />
            ))}
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium text-ctp-subtext0 transition-colors hover:bg-ctp-surface0/60 hover:text-ctp-text"
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span>Topics</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goBack}
                disabled={isFirst}
                className="inline-flex items-center gap-1 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs font-medium text-ctp-subtext1 transition-colors hover:bg-ctp-mantle disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
              <button
                ref={nextRef}
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-md bg-ctp-blue px-3 py-1.5 text-xs font-semibold text-ctp-base transition-colors hover:bg-ctp-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ctp-blue"
              >
                <span>{isLast ? 'Done' : 'Next'}</span>
                {isLast ? <Check className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
