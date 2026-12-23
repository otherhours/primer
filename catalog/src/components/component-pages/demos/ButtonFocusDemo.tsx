import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import '../component-pages.css';

function PinIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={active ? 'cmp-star-filled' : undefined}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5 15 9l7 .8-5.2 4.9 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.8 9 9Z" />
    </svg>
  );
}

export function ButtonFocusDemo() {
  const [loading, setLoading] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] = useState('Tab across controls to compare focus behavior.');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  function runSave() {
    if (loading) return;
    setLoading(true);
    setStatus('Saving changes… focus stays on Save view via aria-disabled.');
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      setStatus('View saved. Button is ready again.');
    }, 1500);
  }

  return (
    <div className="cmp-demo-stack">
      <div className="cmp-demo-row">
        <Button variant="outline" disabled>
          Disabled (skipped)
        </Button>

        <Button loading={loading} onClick={runSave}>
          Save view
        </Button>

        <Button
          variant="secondary"
          aria-pressed={pinned}
          onClick={() => {
            setPinned(prev => {
              const next = !prev;
              setStatus(next ? 'View pinned (aria-pressed="true").' : 'View unpinned (aria-pressed="false").');
              return next;
            });
          }}
        >
          <PinIcon active={pinned} />
          Pin view
        </Button>
      </div>
      <p className="cmp-demo-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
