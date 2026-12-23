import { useEffect, useRef, useState } from 'react';

interface CopyValueButtonProps {
  text: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
  onCopied?: (message: string) => void;
}

export function CopyValueButton({
  text,
  label = 'Copy',
  ariaLabel,
  className = '',
  onCopied,
}: CopyValueButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const timerRef = useRef<number | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (state === 'fallback' && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [state]);

  async function handleCopy() {
    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      onCopied?.(`Copied ${ariaLabel ?? label}`);
      timerRef.current = window.setTimeout(() => setState('idle'), 1800);
    } catch {
      setState('fallback');
      onCopied?.('Select and copy the value manually.');
    }
  }

  const visible = state === 'copied' ? 'Copied' : label;
  const accessible = ariaLabel
    ? (ariaLabel.toLowerCase().includes(visible.toLowerCase()) ? ariaLabel : `${visible} — ${ariaLabel}`)
    : `${visible}: ${text}`;

  return (
    <span className="fnd-copy-wrap">
      <button
        type="button"
        className={`copy-chip ${className}`.trim()}
        aria-label={accessible}
        onClick={handleCopy}
      >
        {state === 'copied' ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
        <span>{visible}</span>
      </button>
      {state === 'fallback' && (
        <input
          ref={inputRef}
          type="text"
          readOnly
          value={text}
          aria-label="Manual copy value"
          className="primer-input fnd-copy-fallback"
          onBlur={() => setState('idle')}
        />
      )}
    </span>
  );
}
