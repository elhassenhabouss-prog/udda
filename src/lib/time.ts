const pad = (n: number) => String(n).padStart(2, "0");

/** Formats milliseconds as H:MM:SS or MM:SS (hours only when needed). */
export function formatClock(ms: number, withCentis = false): string {
  const safe = Math.max(0, ms);
  // Countdowns round up so "00:00" only shows when time is truly over.
  const totalSeconds = withCentis ? Math.floor(safe / 1000) : Math.ceil(safe / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const base = h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  if (!withCentis) return base;
  return `${base}.${pad(Math.floor((safe % 1000) / 10))}`;
}

export function toMs(hours: number, minutes: number, seconds: number): number {
  return ((hours * 60 + minutes) * 60 + seconds) * 1000;
}
