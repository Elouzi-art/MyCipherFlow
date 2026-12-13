import {Check, Download, Link2, Share2, Upload} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {useI18n} from '../i18n';

interface ShareMenuProps {
  /** False when the recipe is empty: only Import is available. */
  canShare: boolean;
  /** Returns the full share URL. */
  getShareUrl: () => string;
  onExport: () => void;
  /** Returns an error message, or null on success. */
  onImport: (text: string) => string | null;
}

export function ShareMenu({canShare, getShareUrl, onExport, onImport}: ShareMenuProps) {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<{kind: 'ok' | 'error'; text: string} | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function handleCopyLink() {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setStatus({kind: 'ok', text: t('share.linkCopied')});
    } catch {
      // Clipboard unavailable (e.g. plain HTTP): show the link so it can be copied by hand.
      window.prompt(t('share.copyPrompt'), url);
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const error = onImport(await file.text());
    setStatus(error ? {kind: 'error', text: error} : {kind: 'ok', text: t('share.imported', {name: file.name})});
    if (!error) setOpen(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  const itemClass =
    'flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-xs font-medium text-ctp-subtext1 hover:bg-ctp-mantle hover:text-ctp-text disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setStatus(null);
        }}
        className="inline-flex items-center gap-1.5 rounded-md border border-ctp-surface0 bg-ctp-base px-2.5 py-1.5 text-xs font-medium text-ctp-subtext1 transition-colors hover:bg-ctp-mantle whitespace-nowrap"
      >
        <Share2 className="h-3.5 w-3.5 text-ctp-subtext0" />
        <span>{t('share.button')}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1.5 w-60 rounded-lg border border-ctp-surface0 bg-ctp-base p-1 shadow-lg"
        >
          <button type="button" role="menuitem" disabled={!canShare} onClick={handleCopyLink} className={itemClass}>
            <Link2 className="h-3.5 w-3.5" />
            {t('share.copyLink')}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!canShare}
            onClick={() => {
              onExport();
              setStatus({kind: 'ok', text: t('share.exported')});
            }}
            className={itemClass}
          >
            <Download className="h-3.5 w-3.5" />
            {t('share.export')}
          </button>
          <button type="button" role="menuitem" onClick={() => fileRef.current?.click()} className={itemClass}>
            <Upload className="h-3.5 w-3.5" />
            {t('share.import')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          {status && (
            <p
              role="status"
              className={`mt-1 flex items-start gap-1.5 border-t border-ctp-surface0 px-2.5 pt-1.5 pb-1 text-[11px] ${
                status.kind === 'ok' ? 'text-ctp-green' : 'text-ctp-red'
              }`}
            >
              {status.kind === 'ok' && <Check className="mt-px h-3 w-3 shrink-0" />}
              {status.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
