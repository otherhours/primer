import { useEffect, useRef, useState } from 'react';
import './learn.css';

export interface CopyButtonProps {
  text: string;
  label?: string;
  ariaLabel?: string;
}

function fallbackCopy(value: string): boolean {
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.insetBlockStart = '0';
  area.style.insetInlineStart = '-9999px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  previous?.focus({ preventScroll: true });
  return ok;
}

export function CopyButton({ text, label = 'Copy', ariaLabel }: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = fallbackCopy(text);
      }
    } else {
      copied = fallbackCopy(text);
    }

    setStatus(copied ? 'copied' : 'error');
    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus('idle'), 1800);
  }

  const visibleLabel = status === 'copied' ? 'Copied' : status === 'error' ? 'Failed' : label;
  const announced = status === 'copied' ? 'Copied to clipboard' : status === 'error' ? 'Copy failed' : '';

  return (
    <>
      <button
        type="button"
        className="copy-chip"
        aria-label={ariaLabel}
        onClick={handleCopy}
      >
        {status === 'copied' ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
        <span>{visibleLabel}</span>
      </button>
      <span className="primer-sr-only" role="status" aria-live="polite">
        {announced}
      </span>
    </>
  );
}
