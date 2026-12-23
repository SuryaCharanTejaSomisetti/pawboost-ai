const HASH_STORE_KEY = 'pawboost_seen_dhashes_v1';
const MAX_STORED_HASHES = 60;

/**
 * Computes a real 64-bit difference hash (dHash) on a 9x8 grayscale Canvas.
 * Detects exact duplicates and minor crops/re-compressions with zero server cost.
 */
export function computeDHashFromCanvas(img: HTMLImageElement): string {
  const w = 9;
  const h = 8;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '0'.repeat(16);

  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const gray: number[] = [];
  for (let i = 0; i < w * h; i++) {
    const idx = i * 4;
    gray.push(0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]);
  }

  let bits = '';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w - 1; x++) {
      bits += gray[y * w + x] > gray[y * w + x + 1] ? '1' : '0';
    }
  }

  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export function hammingDistanceHex(a: string, b: string): number {
  if (a.length !== b.length) return 64;
  let dist = 0;
  for (let i = 0; i < a.length; i++) {
    const xor = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    dist += ((xor >> 3) & 1) + ((xor >> 2) & 1) + ((xor >> 1) & 1) + (xor & 1);
  }
  return dist;
}

export function getSeenHashes(): string[] {
  try {
    const raw = localStorage.getItem(HASH_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordHash(hash: string): void {
  try {
    const existing = getSeenHashes().filter((h) => h !== hash);
    existing.unshift(hash);
    localStorage.setItem(HASH_STORE_KEY, JSON.stringify(existing.slice(0, MAX_STORED_HASHES)));
  } catch {
    // Gracefully ignore storage quota issues in private browsing
  }
}

export function clearSeenHashes(): void {
  try {
    localStorage.removeItem(HASH_STORE_KEY);
  } catch {
    // Ignore
  }
}

export function findClosestHash(hash: string): { closest: string | null; distance: number | null } {
  const seen = getSeenHashes();
  if (seen.length === 0) return { closest: null, distance: null };
  let best = seen[0];
  let bestDist = hammingDistanceHex(hash, best);
  for (let i = 1; i < seen.length; i++) {
    const d = hammingDistanceHex(hash, seen[i]);
    if (d < bestDist) {
      bestDist = d;
      best = seen[i];
    }
  }
  return { closest: best, distance: bestDist };
}
