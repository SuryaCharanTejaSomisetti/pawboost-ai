const RATE_STORE_KEY = 'pawboost_action_timestamps_v1';
const WINDOW_MS = 60_000; // 60 seconds sliding window
const WARN_THRESHOLD = 5;
const BLOCK_THRESHOLD = 8;

function loadTimestamps(): number[] {
  try {
    const raw = localStorage.getItem(RATE_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : [];
  } catch {
    return [];
  }
}

function saveTimestamps(list: number[]): void {
  try {
    localStorage.setItem(RATE_STORE_KEY, JSON.stringify(list.slice(-40)));
  } catch {
    // Ignore storage errors
  }
}

export function recordActionTimestamp(now = Date.now()): number[] {
  const recent = loadTimestamps().filter((ts) => now - ts < WINDOW_MS);
  recent.push(now);
  saveTimestamps(recent);
  return recent;
}

export function inspectVelocity(now = Date.now()): {
  countInWindow: number;
  isBurstWarning: boolean;
  isRateBlocked: boolean;
  avgIntervalMs: number | null;
} {
  const recent = loadTimestamps().filter((ts) => now - ts < WINDOW_MS);
  let avgIntervalMs: number | null = null;
  if (recent.length >= 2) {
    let sum = 0;
    for (let i = 1; i < recent.length; i++) sum += recent[i] - recent[i - 1];
    avgIntervalMs = Math.round(sum / (recent.length - 1));
  }
  const tooFast = avgIntervalMs !== null && recent.length >= 4 && avgIntervalMs < 1800;
  return {
    countInWindow: recent.length,
    isBurstWarning: recent.length >= WARN_THRESHOLD || tooFast,
    isRateBlocked: recent.length >= BLOCK_THRESHOLD,
    avgIntervalMs,
  };
}

export function resetRateLimiter(): void {
  try {
    localStorage.removeItem(RATE_STORE_KEY);
  } catch {
    // Ignore
  }
}
