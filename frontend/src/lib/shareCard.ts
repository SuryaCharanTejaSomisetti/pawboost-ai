import type { AnalysisResult, PetProfile } from '../types';
import { loadImageElement } from './ml/imageFeatures';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const rest = words.slice(i).join(' ');
        const trimmed = rest.length > 52 ? `${rest.slice(0, 50)}…` : rest;
        ctx.fillText(trimmed, x, currentY);
        return currentY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export interface ShareCardOptions {
  profile: PetProfile;
  analysis: AnalysisResult;
  imageDataUrl: string | null;
  donationUsd: number;
  shareCode: string;
  donorName?: string;
}

/**
 * Generates a crisp 1080x1350 downloadable PNG "Furever Share Card" purely in browser Canvas.
 */
export async function renderShareCardDataUrl(opts: ShareCardOptions): Promise<string> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize Share Card canvas.');

  // Warm cream editorial background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(0.6, '#FFF5E1');
  bg.addColorStop(1, '#E6F4F1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative circles
  ctx.fillStyle = 'rgba(15, 118, 110, 0.08)';
  ctx.beginPath();
  ctx.arc(980, 120, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(239, 91, 58, 0.08)';
  ctx.beginPath();
  ctx.arc(80, 1260, 190, 0, Math.PI * 2);
  ctx.fill();

  // Outer frame card
  ctx.save();
  ctx.shadowColor = 'rgba(7, 53, 50, 0.14)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Top banner strip
  ctx.save();
  drawRoundedRect(ctx, 56, 56, width - 112, 92, 40);
  ctx.fillStyle = '#0F766E';
  ctx.fill();
  ctx.fillRect(56, 108, width - 112, 40);
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PAWBOOST AI  ·  FUREVER SHARE CARD', 100, 114);

  // Simulated demo badge in header
  drawRoundedRect(ctx, width - 356, 82, 260, 42, 21);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.fillStyle = '#92400E';
  ctx.font = 'bold 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SIMULATED FOR DEMO', width - 226, 110);
  ctx.textAlign = 'left';

  // Hero Photo Area (cover-fit crop)
  const photoX = 100;
  const photoY = 188;
  const photoW = width - 200;
  const photoH = 540;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.clip();

  if (opts.imageDataUrl) {
    try {
      const img = await loadImageElement(opts.imageDataUrl);
      const scale = Math.max(photoW / img.width, photoH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = photoX + (photoW - drawW) / 2;
      const dy = photoY + (photoH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } catch {
      ctx.fillStyle = '#E6F4F1';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
  } else {
    ctx.fillStyle = '#E6F4F1';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(opts.profile.species === 'dog' ? 'Friendly Pup' : 'Sweet Kitty', width / 2, photoY + photoH / 2);
    ctx.textAlign = 'left';
  }

  // Bottom vignette inside photo for legible floating badge
  const grad = ctx.createLinearGradient(0, photoY + photoH - 150, 0, photoY + photoH);
  grad.addColorStop(0, 'rgba(7, 53, 50, 0)');
  grad.addColorStop(1, 'rgba(7, 53, 50, 0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(photoX, photoY + photoH - 150, photoW, 150);

  // Floating Pawpularity & Readiness pills
  drawRoundedRect(ctx, photoX + 28, photoY + photoH - 82, 240, 56, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Pawpularity ${opts.analysis.pawpularityScore}`, photoX + 52, photoY + photoH - 46);

  drawRoundedRect(ctx, photoX + 284, photoY + photoH - 82, 250, 56, 28);
  ctx.fillStyle = 'rgba(239, 91, 58, 0.96)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`Readiness ${opts.analysis.adoptionReadinessScore}%`, photoX + 308, photoY + photoH - 46);
  ctx.restore();

  // Pet Name & Meta
  const displayName = opts.profile.name.trim() || `Meet This ${opts.profile.species === 'dog' ? 'Pup' : 'Kitty'}`;
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText(displayName, 100, 810);

  const ageLabel =
    opts.profile.ageMonths < 12
      ? `${opts.profile.ageMonths} mo`
      : `${(opts.profile.ageMonths / 12).toFixed(opts.profile.ageMonths % 12 === 0 ? 0 : 1)} yr`;
  ctx.fillStyle = '#0F766E';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${opts.profile.species.toUpperCase()}  ·  ${ageLabel}  ·  ${opts.profile.isMixedBreed ? 'Mixed Breed' : opts.profile.breedHint || 'Local Breed'}  ·  ${opts.profile.shelterName || 'Local Rescuer'}`,
    100,
    856,
  );

  // Story copy
  ctx.fillStyle = '#334155';
  ctx.font = '400 27px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, opts.analysis.suggestedStory, 100, 918, width - 200, 39, 4);

  // Micro-Goal Box
  const goalBoxY = 1096;
  drawRoundedRect(ctx, 100, goalBoxY, width - 200, 128, 22);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.strokeStyle = '#FDBA74';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#9A3412';
  ctx.font = 'bold 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MICRO-GOAL CHAMPIONED', 132, goalBoxY + 40);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 31px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `$${opts.analysis.suggestedMicroGoal.amountUsd} · ${opts.analysis.suggestedMicroGoal.label}`,
    132,
    goalBoxY + 84,
  );

  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `Supporter Gift: $${opts.donationUsd.toFixed(2)} (92% Shelter)`,
    width - 132,
    goalBoxY + 66,
  );
  ctx.textAlign = 'left';

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  const donorBit = opts.donorName?.trim() ? `Boosted by ${opts.donorName.trim()}  ·  ` : '';
  ctx.fillText(`${donorBit}Share Code: ${opts.shareCode}  ·  AI Fur Good Hackathon`, 100, 1266);

  return canvas.toDataURL('image/png');
}
