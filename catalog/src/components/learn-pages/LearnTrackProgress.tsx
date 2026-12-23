import { useEffect, useState } from 'react';
import { readProgress, resetProgress, restoreProgress } from '../../lib/progress';
import { CheckIcon, RotateIcon } from './icons';
import './learn-pages.css';

interface LessonMeta {
  href: string;
  title: string;
  summary: string;
  minutes: string;
  taskIds: string[];
}

const LESSONS: LessonMeta[] = [
  {
    href: 'learn/quick-start/',
    title: 'Quick start',
    summary: 'Pick Plain CSS, React, or Web Components and edit your first Button live.',
    minutes: '3 min',
    taskIds: ['qs-edit-button'],
  },
  {
    href: 'learn/thinking-in-primer/',
    title: 'Thinking in Primer',
    summary: 'Trace component part → semantic role → light/dark primitive hex.',
    minutes: '4 min',
    taskIds: ['tip-trace-role'],
  },
  {
    href: 'learn/surfaces-and-layout/',
    title: 'Surfaces & layout',
    summary: 'Flip themes, open-canvas mode, and viewport breakpoints on a live shell.',
    minutes: '4 min',
    taskIds: ['sal-collapse-shell'],
  },
  {
    href: 'learn/keyboard-and-focus/',
    title: 'Keyboard & focus',
    summary: 'Probe Tab order, aria-disabled loading, Popover, Menu, and Dialog focus.',
    minutes: '5 min',
    taskIds: ['kaf-probe-focus'],
  },
  {
    href: 'learn/patterns/',
    title: 'App patterns',
    summary: 'Poke eight real-world expense scenarios from rollbacks to tenant themes.',
    minutes: '8 min',
    taskIds: ['pat-rollback', 'pat-conflict', 'pat-tenants', 'pat-role'],
  },
  {
    href: 'learn/owning-your-registry/',
    title: 'Owning your registry',
    summary: 'Break and repair an organization registry manifest before pinning a release.',
    minutes: '4 min',
    taskIds: ['oyr-fix-manifest'],
  },
];

const ALL_TASK_IDS = LESSONS.flatMap(lesson => lesson.taskIds);

export function LearnTrackProgress({ base }: { base: string }) {
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [lastCleared, setLastCleared] = useState<Record<string, boolean> | null>(null);

  useEffect(() => {
    setProgress(readProgress());
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<Record<string, boolean>>).detail;
      setProgress(detail ?? readProgress());
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'primer:learn-progress') setProgress(readProgress());
    };
    window.addEventListener('primer:progresschange', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('primer:progresschange', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const doneCount = ALL_TASK_IDS.filter(id => Boolean(progress[id])).length;
  const pct = ALL_TASK_IDS.length ? Math.round((doneCount / ALL_TASK_IDS.length) * 100) : 0;

  return (
    <section aria-label="Learn track lessons" style={{ marginBlock: 'var(--primer-space-base) var(--primer-space-large-100)' }}>
      <div className="lt-head">
        <p className="lt-summary" role="status" aria-live="polite">
          {doneCount} of {ALL_TASK_IDS.length} hands-on checks completed ({pct}%) · about 28 min total
        </p>
        {lastCleared && doneCount === 0 ? (
          <button
            type="button"
            className="primer-button primer-button-outline primer-button-small"
            onClick={() => {
              restoreProgress(lastCleared);
              setLastCleared(null);
            }}
          >
            <RotateIcon />
            <span>Undo reset</span>
          </button>
        ) : (
          <button
            type="button"
            className="primer-button primer-button-ghost primer-button-small"
            onClick={() => {
              setLastCleared({ ...progress });
              resetProgress();
            }}
            disabled={doneCount === 0}
          >
            <RotateIcon />
            <span>Reset progress</span>
          </button>
        )}
      </div>

      <div className="lt-meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson completion">
        <div className="lt-meter-fill" style={{ width: `${pct}%` }} />
      </div>

      <ul className="lt-list">
        {LESSONS.map(lesson => {
          const lessonDone = lesson.taskIds.filter(id => Boolean(progress[id])).length;
          const complete = lessonDone === lesson.taskIds.length;
          return (
            <li key={lesson.href}>
              <a className="lt-row" href={base + lesson.href}>
                <span className={`lt-status-dot${complete ? ' is-done' : ''}`} aria-hidden="true">
                  <CheckIcon size={14} />
                </span>
                <span className="lt-row-copy">
                  <span className="lt-row-title">{lesson.title}</span>
                  <span className="lt-row-summary">{lesson.summary}</span>
                </span>
                <span className="lt-row-time">{lesson.minutes}</span>
                <span className={`lt-row-badge lp-tabular${complete ? ' is-done' : ''}`}>
                  {complete ? 'Done' : `${lessonDone}/${lesson.taskIds.length}`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
