export const PROGRESS_KEY = 'primer:learn-progress';

export function readProgress(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function setTaskDone(id: string, done: boolean): void {
  const next = { ...readProgress(), [id]: done };
  if (!done) delete next[id];
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch { /* ignore storage errors */ }
  window.dispatchEvent(new CustomEvent('primer:progresschange', { detail: next }));
}

export function resetProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch { /* ignore storage errors */ }
  window.dispatchEvent(new CustomEvent('primer:progresschange', { detail: {} }));
}

export function restoreProgress(snapshot: Record<string, boolean>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(snapshot));
  } catch { /* ignore storage errors */ }
  window.dispatchEvent(new CustomEvent('primer:progresschange', { detail: snapshot }));
}
