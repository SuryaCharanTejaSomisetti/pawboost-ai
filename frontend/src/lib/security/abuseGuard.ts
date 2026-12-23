import type { AbuseCheckResult, AbuseSignal, AbuseVerdict, PetGateResult } from '../../types';
import { findClosestHash } from './perceptualHash';
import { inspectVelocity } from './rateLimiter';

export interface AbuseCheckInput {
  honeypotValue: string;
  dHash: string | null;
  petGate: PetGateResult;
  forceSimulateDuplicate?: boolean;
  forceSimulateBotBurst?: boolean;
}

export function evaluateAbuseSafeguards(input: AbuseCheckInput): AbuseCheckResult {
  const signals: AbuseSignal[] = [];
  let riskScore = 0;

  // 1. Hidden Honeypot Field Check
  const honeypotTriggered = input.honeypotValue.trim().length > 0;
  signals.push({
    name: 'Honeypot Trap Field',
    passed: !honeypotTriggered,
    severity: honeypotTriggered ? 'block' : 'ok',
    detail: honeypotTriggered
      ? 'Hidden field was autofilled — signature of automated form bots.'
      : 'Clean (left empty as expected for human users).',
  });
  if (honeypotTriggered) riskScore += 70;

  // 2. Perceptual Image Hash (dHash) Duplicate Check
  let closestHashDistance: number | null = null;
  if (input.forceSimulateDuplicate) {
    closestHashDistance = 0;
    signals.push({
      name: 'Perceptual Image Hash (dHash)',
      passed: false,
      severity: 'block',
      detail: 'Simulated duplicate photo match (Hamming distance 0/64). Blocked to stop double-dipping sponsor matches.',
    });
    riskScore += 55;
  } else if (input.dHash) {
    const { distance } = findClosestHash(input.dHash);
    closestHashDistance = distance;
    if (distance !== null && distance <= 2) {
      signals.push({
        name: 'Perceptual Image Hash (dHash)',
        passed: false,
        severity: 'warn',
        detail: `Very similar image already submitted earlier (dHash distance ${distance}/64). Sponsor match held for review.`,
      });
      riskScore += 35;
    } else if (distance !== null && distance <= 7) {
      signals.push({
        name: 'Perceptual Image Hash (dHash)',
        passed: false,
        severity: 'warn',
        detail: `Near-duplicate crop/compression detected (distance ${distance}/64).`,
      });
      riskScore += 18;
    } else {
      signals.push({
        name: 'Perceptual Image Hash (dHash)',
        passed: true,
        severity: 'ok',
        detail:
          distance === null
            ? `First unique photo fingerprint (${input.dHash.slice(0, 8)}…).`
            : `Unique photo verified (closest distance ${distance}/64).`,
      });
    }
  } else {
    signals.push({
      name: 'Perceptual Image Hash (dHash)',
      passed: true,
      severity: 'ok',
      detail: 'No photo uploaded — text-only analysis (sponsor match requires photo verification).',
    });
  }

  // 3. Sliding-Window Rate Limiter & Velocity Anomaly Flag
  const velocity = inspectVelocity();
  const isBurst = Boolean(input.forceSimulateBotBurst || velocity.isRateBlocked);
  if (isBurst) {
    signals.push({
      name: 'Velocity & Rate Limit (60s window)',
      passed: false,
      severity: 'block',
      detail: input.forceSimulateBotBurst
        ? 'Simulated spam burst: 14 share clicks in 6s (avg 420ms interval). Cooldown triggered.'
        : `Rate limit exceeded (${velocity.countInWindow} actions in last 60s). Please pause briefly.`,
    });
    riskScore += 55;
  } else if (velocity.isBurstWarning) {
    signals.push({
      name: 'Velocity & Rate Limit (60s window)',
      passed: false,
      severity: 'warn',
      detail: `Elevated activity (${velocity.countInWindow} actions/60s${velocity.avgIntervalMs ? `, avg ${velocity.avgIntervalMs}ms` : ''}). Added soft friction.`,
    });
    riskScore += 22;
  } else {
    signals.push({
      name: 'Velocity & Rate Limit (60s window)',
      passed: true,
      severity: 'ok',
      detail: `Normal human cadence (${velocity.countInWindow}/8 actions in last 60s).`,
    });
  }

  // 4. MobileNetV2 Pet Gate Check
  if (input.petGate.status === 'non_pet_warning') {
    signals.push({
      name: 'AI Pet Content Gate',
      passed: false,
      severity: 'warn',
      detail: 'Image does not look like a dog or cat — excluded from automatic sponsor matching.',
    });
    riskScore += 30;
  } else if (input.petGate.status === 'pet_detected') {
    signals.push({
      name: 'AI Pet Content Gate',
      passed: true,
      severity: 'ok',
      detail: `Verified pet image (${Math.round(input.petGate.confidence * 100)}% confidence).`,
    });
  } else {
    signals.push({
      name: 'AI Pet Content Gate',
      passed: true,
      severity: 'ok',
      detail: input.petGate.message,
    });
  }

  riskScore = Math.min(100, riskScore);
  const hasBlock = signals.some((s) => s.severity === 'block');
  const hasWarn = signals.some((s) => s.severity === 'warn');

  const verdict: AbuseVerdict = hasBlock || riskScore >= 60 ? 'BLOCKED' : hasWarn ? 'FLAGGED' : 'VERIFIED';

  return {
    verdict,
    riskScore,
    signals,
    dHash: input.dHash,
    closestHashDistance,
    recentActionsInWindow: input.forceSimulateBotBurst ? 14 : velocity.countInWindow,
  };
}
