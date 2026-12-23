import { useEffect, useState } from 'react';
import { readProgress, setTaskDone } from '../../lib/progress';

export interface TryItButtonProps {
  id: string;
  label?: string;
  doneLabel?: string;
}

export function TryItButton({
  id,
  label = 'Mark done',
  doneLabel = 'Done',
}: TryItButtonProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(Boolean(readProgress()[id]));

    const onProgress = (event: Event) => {
      const detail = (event as CustomEvent<Record<string, boolean>>).detail;
      if (detail && typeof detail === 'object') {
        setDone(Boolean(detail[id]));
      } else {
        setDone(Boolean(readProgress()[id]));
      }
    };

    const onStorage = () => {
      setDone(Boolean(readProgress()[id]));
    };

    window.addEventListener('primer:progresschange', onProgress);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('primer:progresschange', onProgress);
      window.removeEventListener('storage', onStorage);
    };
  }, [id]);

  function toggle() {
    const next = !done;
    setDone(next);
    setTaskDone(id, next);
  }

  return (
    <button
      type="button"
      className="try-it-check"
      aria-pressed={done}
      onClick={toggle}
    >
      {done ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
        </svg>
      )}
      <span>{done ? doneLabel : label}</span>
    </button>
  );
}
