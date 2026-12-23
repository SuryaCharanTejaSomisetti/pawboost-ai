import type { PetGatePrediction, PetGateResult, Species } from '../../types';

// Lazy-loaded singleton MobileNetV2 handle so initial page load stays tiny and free.
interface MobileNetModel {
  classify(img: HTMLImageElement, topk?: number): Promise<PetGatePrediction[]>;
}

let modelPromise: Promise<MobileNetModel> | null = null;

const DOG_KEYWORDS = [
  'dog', 'terrier', 'retriever', 'shepherd', 'poodle', 'bulldog', 'beagle', 'corgi',
  'husky', 'malamute', 'spitz', 'spaniel', 'hound', 'setter', 'pointer', 'collie',
  'boxer', 'pug', 'chihuahua', 'dalmatian', 'doberman', 'rottweiler', 'mastiff',
  'schnauzer', 'shih-tzu', 'papillon', 'pomeranian', 'dachshund', 'whippet', 'greyhound',
  'akita', 'samoyed', 'chow', 'dingo', 'puppy', 'kelpie', 'basenji', 'malinois',
];

const CAT_KEYWORDS = [
  'cat', 'tabby', 'siamese', 'persian', 'egyptian cat', 'tiger cat', 'lynx',
  'kitten', 'cougar', 'leopard',
];

const OTHER_PET_KEYWORDS = [
  'rabbit', 'hare', 'hamster', 'guinea pig', 'squirrel', 'bird', 'parrot', 'cockatoo',
  'turtle', 'tortoise', 'goldfish', 'hedgehog', 'ferret', 'chinchilla', 'mouse',
];

function matchSpecies(label: string): Species | 'other' | null {
  const lower = label.toLowerCase();
  if (DOG_KEYWORDS.some((kw) => lower.includes(kw))) return 'dog';
  if (CAT_KEYWORDS.some((kw) => lower.includes(kw))) return 'cat';
  if (OTHER_PET_KEYWORDS.some((kw) => lower.includes(kw))) return 'other';
  return null;
}

async function getMobileNet(): Promise<MobileNetModel> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      const mobilenet = await import('@tensorflow-models/mobilenet');
      await tf.ready();
      return mobilenet.load({ version: 2, alpha: 0.5 });
    })();
  }
  return modelPromise;
}

export async function runPetGate(
  img: HTMLImageElement,
  skipModelLoad = false,
): Promise<PetGateResult> {
  const t0 = performance.now();
  if (skipModelLoad) {
    return {
      status: 'fallback_offline',
      confidence: 0,
      detectedSpeciesHint: null,
      topPredictions: [],
      message: 'Lightweight offline check active (skipped MobileNetV2 download).',
      usedMobileNet: false,
      latencyMs: Math.round(performance.now() - t0),
    };
  }

  try {
    // Hard timeout so slow/offline environments degrade gracefully without hanging UX
    const model = await Promise.race<MobileNetModel>([
      getMobileNet(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('MobileNet load timeout')), 12000),
      ),
    ]);

    const preds = await model.classify(img, 5);
    let petProb = 0;
    let bestHint: Species | 'other' | null = null;
    let bestHintProb = 0;

    for (const p of preds) {
      const speciesMatch = matchSpecies(p.className);
      if (speciesMatch) {
        petProb += p.probability;
        if (p.probability > bestHintProb) {
          bestHintProb = p.probability;
          bestHint = speciesMatch;
        }
      }
    }

    const latencyMs = Math.round(performance.now() - t0);

    if (petProb >= 0.25 && bestHint) {
      const prettyTop = preds[0]?.className.split(',')[0] ?? 'pet';
      return {
        status: 'pet_detected',
        confidence: Math.min(0.99, petProb),
        detectedSpeciesHint: bestHint,
        topPredictions: preds,
        message: `Pet verified (${prettyTop}, ${Math.round(petProb * 100)}% combined pet confidence).`,
        usedMobileNet: true,
        latencyMs,
      };
    }

    if (petProb >= 0.08 && bestHint) {
      return {
        status: 'uncertain',
        confidence: petProb,
        detectedSpeciesHint: bestHint,
        topPredictions: preds,
        message: `Possible pet detected, though photo angle/lighting is unclear (${Math.round(petProb * 100)}%).`,
        usedMobileNet: true,
        latencyMs,
      };
    }

    const topLabel = preds[0]?.className.split(',')[0] ?? 'unknown object';
    return {
      status: 'non_pet_warning',
      confidence: preds[0]?.probability ?? 0,
      detectedSpeciesHint: null,
      topPredictions: preds,
      message: `Non-pet detected: looks closer to "${topLabel}" (${Math.round((preds[0]?.probability ?? 0) * 100)}%). Please upload a clear dog or cat photo for accurate scoring.`,
      usedMobileNet: true,
      latencyMs,
    };
  } catch {
    return {
      status: 'fallback_offline',
      confidence: 0,
      detectedSpeciesHint: null,
      topPredictions: [],
      message: 'MobileNetV2 pet gate could not load offline — running deterministic Canvas quality analysis instead.',
      usedMobileNet: false,
      latencyMs: Math.round(performance.now() - t0),
    };
  }
}
