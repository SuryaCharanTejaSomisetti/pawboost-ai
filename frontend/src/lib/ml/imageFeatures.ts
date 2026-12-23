import type { ImageExtractionOutput, ImageFeatureVector, Species } from '../../types';
import { computeDHashFromCanvas } from '../security/perceptualHash';

const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
const MIN_DIMENSION = 64;
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME.has(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Please upload a JPG, PNG, or WebP photo.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return `File is too large (${mb} MB). Please choose a photo under 12 MB.`;
  }
  if (file.size < 512) {
    return 'File appears empty or corrupted. Please try another pet photo.';
  }
  return null;
}

export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image. It may be corrupted or an unsupported format.'));
    img.src = src;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Computes the EXACT 14 image descriptors mirrored in `ml_notebook/notebook.py`
 * on a 128x128 bilinear-resized Canvas RGB buffer.
 */
export function extractParityFeaturesFromImage(
  img: HTMLImageElement,
  species: Species,
  previewDataUrl: string,
): ImageExtractionOutput {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  if (origW < MIN_DIMENSION || origH < MIN_DIMENSION) {
    throw new Error(`Image is too small (${origW}x${origH}px). Please upload at least 64x64px.`);
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size).data;
  const total = size * size;

  const rArr = new Float32Array(total);
  const gArr = new Float32Array(total);
  const bArr = new Float32Array(total);
  const luma = new Float32Array(total);

  let lumaSum = 0;
  let satSum = 0;
  let warmthSum = 0;
  let clipCount = 0;

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const r = imgData[idx] / 255;
    const g = imgData[idx + 1] / 255;
    const b = imgData[idx + 2] / 255;
    rArr[i] = r;
    gArr[i] = g;
    bArr[i] = b;

    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luma[i] = l;
    lumaSum += l;
    if (l < 0.03 || l > 0.97) clipCount++;

    const cmax = Math.max(r, g, b);
    const cmin = Math.min(r, g, b);
    const sat = cmax > 1e-6 ? (cmax - cmin) / cmax : 0;
    satSum += sat;

    warmthSum += r - b;
  }

  const brightnessMean = lumaSum / total;
  let lumaVarSum = 0;
  for (let i = 0; i < total; i++) {
    const d = luma[i] - brightnessMean;
    lumaVarSum += d * d;
  }
  const brightnessStd = Math.sqrt(lumaVarSum / total);

  // Discrete 4-neighbor Laplacian variance (interior pixels 1..126)
  const interiorCount = (size - 2) * (size - 2);
  let lapSum = 0;
  const lapVals = new Float32Array(interiorCount);
  let li = 0;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const c = y * size + x;
      const val =
        -4 * luma[c] +
        luma[c - size] +
        luma[c + size] +
        luma[c - 1] +
        luma[c + 1];
      lapVals[li++] = val;
      lapSum += val;
    }
  }
  const lapMean = lapSum / interiorCount;
  let lapVarSum = 0;
  for (let i = 0; i < interiorCount; i++) {
    const d = lapVals[i] - lapMean;
    lapVarSum += d * d;
  }
  const lapVar = (lapVarSum / interiorCount) * (255 * 255);
  const sharpnessNorm = Math.log1p(lapVar);

  // Simple forward-difference gradient magnitude for edge density
  let edgeCount = 0;
  let centerEdgeCount = 0;
  let borderEdgeCount = 0;
  let centerEdgeTotal = 0;
  let borderEdgeTotal = 0;
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = y * size + x;
      const gx = Math.abs(luma[c + 1] - luma[c]);
      const gy = Math.abs(luma[c + size] - luma[c]);
      const isEdge = Math.sqrt(gx * gx + gy * gy) > 0.12 ? 1 : 0;
      edgeCount += isEdge;
      const inCenter = y >= 32 && y < 95 && x >= 32 && x < 95;
      if (inCenter) {
        centerEdgeCount += isEdge;
        centerEdgeTotal++;
      } else {
        borderEdgeCount += isEdge;
        borderEdgeTotal++;
      }
    }
  }
  const edgeTotal = (size - 1) * (size - 1);
  const edgeDensity = edgeCount / edgeTotal;
  const gCenter = centerEdgeCount / Math.max(centerEdgeTotal, 1);
  const gBorder = borderEdgeCount / Math.max(borderEdgeTotal, 1);
  const isCloseup = gCenter > 1.2 * Math.max(gBorder, 0.02) ? 1 : 0;

  // Center 50% (32..96) vs outer border luminance stats
  let cSum = 0;
  let cCount = 0;
  let bSum = 0;
  let bCount = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = luma[y * size + x];
      if (y >= 32 && y < 96 && x >= 32 && x < 96) {
        cSum += l;
        cCount++;
      } else {
        bSum += l;
        bCount++;
      }
    }
  }
  const cMean = cSum / cCount;
  const bMean = bSum / bCount;
  let cVar = 0;
  let bVar = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = luma[y * size + x];
      if (y >= 32 && y < 96 && x >= 32 && x < 96) {
        const d = l - cMean;
        cVar += d * d;
      } else {
        const d = l - bMean;
        bVar += d * d;
      }
    }
  }
  const cStd = Math.sqrt(cVar / cCount);
  const bStd = Math.sqrt(bVar / bCount);
  const centerContrastRatio = Math.min(4.0, Math.max(0.2, cStd / Math.max(bStd, 0.02)));

  const aspectRaw = origW / Math.max(origH, 1);
  const aspectClamped = Math.min(2.5, Math.max(0.4, aspectRaw));
  const resolutionMp = Math.min(3.0, Math.max(0.0, Math.log1p((origW * origH) / 1_000_000)));
  const isSquareFriendly = aspectClamped >= 0.75 && aspectClamped <= 1.35 ? 1 : 0;

  const warnings: string[] = [];
  if (brightnessStd < 0.035) {
    warnings.push('Image looks nearly flat or blank — please upload a clearer pet photo.');
  }
  if (origW < 300 || origH < 300) {
    warnings.push(`Low resolution (${origW}×${origH}px). Higher-res photos convert better on adoption feeds.`);
  }
  if (brightnessMean < 0.2) {
    warnings.push('Photo is quite dark — try natural daylight or facing a window.');
  }

  const dHash = computeDHashFromCanvas(img);

  const features: ImageFeatureVector = {
    brightness_mean: brightnessMean,
    brightness_std: brightnessStd,
    sharpness_norm: sharpnessNorm,
    saturation_mean: satSum / total,
    edge_density: edgeDensity,
    center_contrast_ratio: centerContrastRatio,
    warmth_balance: warmthSum / total,
    aspect_ratio_clamped: aspectClamped,
    resolution_mp: resolutionMp,
    center_bright_diff: cMean - bMean,
    exposure_clip_frac: clipCount / total,
    is_dog: species === 'dog' ? 1 : 0,
    is_closeup: isCloseup,
    is_square_friendly: isSquareFriendly,
  };

  return { features, width: origW, height: origH, dHash, previewDataUrl, warnings };
}
