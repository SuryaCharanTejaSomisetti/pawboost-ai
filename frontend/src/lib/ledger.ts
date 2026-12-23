import type { AbuseVerdict, DonationReceipt, DonationType, Species } from '../types';

const LEDGER_KEY = 'pawboost_demo_ledger_v1';

export const SPLIT_CONFIG = {
  shelterPct: 92,
  platformPct: 5,
  gatewayPct: 3,
} as const;

const SEEDED_RECEIPTS: DonationReceipt[] = [
  {
    id: 'DEMO-8841',
    timestampIso: '2026-12-22T09:15:00.000Z',
    petName: 'Milo',
    species: 'dog',
    shelterName: 'KL Paws Rescue (Synthetic)',
    type: 'share_card_unlock',
    grossUsd: 3.0,
    shelterUsd: 2.76,
    platformUsd: 0.15,
    gatewayUsd: 0.09,
    shelterSharePct: 92,
    platformSharePct: 5,
    gatewaySharePct: 3,
    goalLabel: '2 Days of Meals',
    verificationBadge: 'VERIFIED',
    isSimulated: true,
    shareCode: 'PAW-MILO-3',
  },
  {
    id: 'DEMO-8842',
    timestampIso: '2026-12-22T14:40:00.000Z',
    petName: 'Kopi',
    species: 'cat',
    shelterName: 'Penang Whiskers Haven (Synthetic)',
    type: 'sponsor_match',
    grossUsd: 5.0,
    shelterUsd: 4.6,
    platformUsd: 0.25,
    gatewayUsd: 0.15,
    shelterSharePct: 92,
    platformSharePct: 5,
    gatewaySharePct: 3,
    goalLabel: 'Deworming & Checkup',
    sponsorName: 'KindPets Demo Fund',
    verificationBadge: 'VERIFIED',
    isSimulated: true,
    shareCode: 'PAW-KOPI-5',
  },
  {
    id: 'DEMO-8843',
    timestampIso: '2026-12-23T02:10:00.000Z',
    petName: 'Nori',
    species: 'dog',
    shelterName: 'PJ Street Tails (Synthetic)',
    type: 'direct_micro_tip',
    grossUsd: 2.0,
    shelterUsd: 1.84,
    platformUsd: 0.1,
    gatewayUsd: 0.06,
    shelterSharePct: 92,
    platformSharePct: 5,
    gatewaySharePct: 3,
    goalLabel: 'Starter Vaccination Pack',
    verificationBadge: 'VERIFIED',
    isSimulated: true,
    shareCode: 'PAW-NORI-2',
  },
];

export function computeSplit(grossUsd: number) {
  const safeGross = Math.max(0.5, Number(grossUsd) || 0);
  const platformUsd = Number((safeGross * (SPLIT_CONFIG.platformPct / 100)).toFixed(2));
  const gatewayUsd = Number((safeGross * (SPLIT_CONFIG.gatewayPct / 100)).toFixed(2));
  const shelterUsd = Number((safeGross - platformUsd - gatewayUsd).toFixed(2));
  return { grossUsd: Number(safeGross.toFixed(2)), shelterUsd, platformUsd, gatewayUsd };
}

export function loadLedger(): DonationReceipt[] {
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    if (!raw) return [...SEEDED_RECEIPTS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEEDED_RECEIPTS];
  } catch {
    return [...SEEDED_RECEIPTS];
  }
}

export function appendSimulatedReceipt(params: {
  petName: string;
  species: Species;
  shelterName: string;
  type: DonationType;
  grossUsd: number;
  goalLabel: string;
  sponsorName?: string;
  verificationBadge: AbuseVerdict;
}): DonationReceipt {
  const split = computeSplit(params.grossUsd);
  const rand = Math.floor(1000 + Math.random() * 9000);
  const cleanName = (params.petName.trim() || params.species).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

  const receipt: DonationReceipt = {
    id: `DEMO-${rand}`,
    timestampIso: new Date().toISOString(),
    petName: params.petName.trim() || (params.species === 'dog' ? 'Good Boy/Girl' : 'Sweet Kitty'),
    species: params.species,
    shelterName: params.shelterName.trim() || 'Local Rescuer (Demo)',
    type: params.type,
    grossUsd: split.grossUsd,
    shelterUsd: split.shelterUsd,
    platformUsd: split.platformUsd,
    gatewayUsd: split.gatewayUsd,
    shelterSharePct: SPLIT_CONFIG.shelterPct,
    platformSharePct: SPLIT_CONFIG.platformPct,
    gatewaySharePct: SPLIT_CONFIG.gatewayPct,
    goalLabel: params.goalLabel,
    sponsorName: params.sponsorName,
    verificationBadge: params.verificationBadge,
    isSimulated: true,
    shareCode: `PAW-${cleanName}-${Math.round(split.grossUsd)}`,
  };

  const next = [receipt, ...loadLedger()].slice(0, 40);
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota issues
  }
  return receipt;
}

export function resetLedger(): DonationReceipt[] {
  try {
    localStorage.removeItem(LEDGER_KEY);
  } catch {
    // Ignore
  }
  return [...SEEDED_RECEIPTS];
}

export function summarizeLedger(receipts: DonationReceipt[]) {
  return receipts.reduce(
    (acc, r) => {
      acc.totalGross += r.grossUsd;
      acc.totalShelter += r.shelterUsd;
      acc.totalPlatform += r.platformUsd;
      acc.totalGateway += r.gatewayUsd;
      acc.count += 1;
      return acc;
    },
    { totalGross: 0, totalShelter: 0, totalPlatform: 0, totalGateway: 0, count: 0 },
  );
}
