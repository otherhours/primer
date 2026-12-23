import { useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import '../component-pages.css';

type Tone = 'neutral' | 'accent' | 'critical';

const TONE_SAMPLES: Record<Tone, { label: string; context: string }> = {
  neutral: { label: 'Draft', context: 'Ordinary status with no extra emphasis.' },
  accent: { label: 'Ready', context: 'Highlighted status that benefits from scanning.' },
  critical: { label: 'Overdue', context: 'Urgent state named directly in text.' },
};

export function BadgeDemo() {
  const [tone, setTone] = useState<Tone>('accent');
  const [grayscale, setGrayscale] = useState(false);
  const [liveMessage, setLiveMessage] = useState('Status badge is passive text with zero Tab stops.');

  function switchTone(next: Tone) {
    setTone(next);
    setLiveMessage(`App live region announced: Status changed to ${TONE_SAMPLES[next].label}.`);
  }

  return (
    <div className="cmp-demo-stack">
      <div className="cmp-demo-row">
        <div className="cmp-chip-row" role="group" aria-label="Badge tone">
          {(['neutral', 'accent', 'critical'] as Tone[]).map(option => (
            <button
              key={option}
              type="button"
              className="cmp-chip"
              aria-pressed={tone === option}
              onClick={() => switchTone(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          size="small"
          aria-pressed={grayscale}
          onClick={() => setGrayscale(prev => !prev)}
        >
          {grayscale ? 'Color restored' : 'Simulate grayscale'}
        </Button>
      </div>

      <div
        className={`cmp-badge-row${grayscale ? ' is-grayscale' : ''}`}
        aria-label="Badge tone preview"
      >
        <span className={`cmp-badge cmp-badge-${tone}`}>
          {TONE_SAMPLES[tone].label}
        </span>
        <span className="cmp-badge cmp-badge-neutral">Draft</span>
        <span className="cmp-badge cmp-badge-accent">Ready</span>
        <span className="cmp-badge cmp-badge-critical">Overdue</span>
      </div>

      <p className="cmp-demo-note">
        {TONE_SAMPLES[tone].context}
        {grayscale ? ' Grayscale active: labels remain readable without hue.' : ''}
      </p>

      <p className="cmp-demo-status" role="status" aria-live="polite">
        {liveMessage}
      </p>
    </div>
  );
}
