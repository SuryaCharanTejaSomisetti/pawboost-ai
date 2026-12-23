import type {
  AnalysisResult,
  FeatureContribution,
  ImageFeatureVector,
  ModelManifest,
  PetProfile,
} from '../../types';
import { buildMicroGoalTiers, buildStoryAndHeadline, buildTips } from './storyEngine';

interface AdoptionModelJson {
  model_name: string;
  version: string;
  data_source: string;
  features: string[];
  positive_keywords: string[];
  urgency_keywords: string[];
  scaler_mean: number[];
  scaler_scale: number[];
  coef: number[];
  intercept: number;
}

interface PawpularityModelJson {
  model_name: string;
  version: string;
  data_source: string;
  features: string[];
  ideal_ranges: Record<string, [number, number]>;
  scaler_mean: number[];
  scaler_scale: number[];
  coef: number[];
  intercept: number;
}

let cachedAdoption: AdoptionModelJson | null = null;
let cachedPawpularity: PawpularityModelJson | null = null;
let cachedManifest: ModelManifest | null = null;

export async function loadModels(): Promise<{
  adoption: AdoptionModelJson;
  pawpularity: PawpularityModelJson;
  manifest: ModelManifest;
}> {
  if (!cachedAdoption || !cachedPawpularity || !cachedManifest) {
    const [adoptRes, pawRes, manRes] = await Promise.all([
      fetch('./models/adoption_model.json'),
      fetch('./models/pawpularity_model.json'),
      fetch('./models/model_manifest.json'),
    ]);
    if (!adoptRes.ok || !pawRes.ok || !manRes.ok) {
      throw new Error('Failed to load exported model JSON artifacts from ./models/.');
    }
    cachedAdoption = (await adoptRes.json()) as AdoptionModelJson;
    cachedPawpularity = (await pawRes.json()) as PawpularityModelJson;
    cachedManifest = (await manRes.json()) as ModelManifest;
  }
  return {
    adoption: cachedAdoption,
    pawpularity: cachedPawpularity,
    manifest: cachedManifest,
  };
}

export async function loadManifestOnly(): Promise<ModelManifest | null> {
  try {
    const { manifest } = await loadModels();
    return manifest;
  } catch {
    return null;
  }
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countKeywords(text: string, keywords: string[]): number {
  const lower = (text || '').toLowerCase();
  let total = 0;
  for (const kw of keywords) {
    if (kw.includes(' ')) {
      if (lower.includes(kw)) total++;
    } else if (new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i').test(lower)) {
      total++;
    }
  }
  return total;
}

const ADOPTION_LABELS: Record<string, string> = {
  is_dog: 'Species (dog vs. cat)',
  age_log: 'Age factor',
  is_puppy_kitten: 'Puppy/kitten appeal',
  is_senior: 'Senior pet urgency',
  is_mixed_breed: 'Mixed breed status',
  gender_male: 'Gender',
  size_num: 'Adult size',
  fur_length_num: 'Coat length',
  is_vaccinated: 'Vaccinated',
  is_dewormed: 'Dewormed',
  is_sterilized: 'Sterilized / spayed',
  health_score: 'Medical / injury flag',
  color_count: 'Coat color variety',
  photo_count_capped: 'Number of photos',
  fee_is_zero: 'Zero adoption fee',
  fee_log: 'Adoption fee level',
  desc_len_log: 'Story length',
  has_name: 'Pet has a name',
  kw_positive_count: 'Warm temperament words',
  kw_urgency_count: 'Urgent care keywords',
};

const PAWPULARITY_LABELS: Record<string, string> = {
  brightness_mean: 'Overall brightness',
  brightness_std: 'Dynamic contrast',
  sharpness_norm: 'Focus sharpness',
  saturation_mean: 'Color vibrancy',
  edge_density: 'Subject detail',
  center_contrast_ratio: 'Center subject focus',
  warmth_balance: 'Warm lighting balance',
  aspect_ratio_clamped: 'Framing aspect ratio',
  resolution_mp: 'Photo resolution',
  center_bright_diff: 'Subject vs. background light',
  exposure_clip_frac: 'Over/under exposure',
  is_dog: 'Species visual baseline',
  is_closeup: 'Close-up framing',
  is_square_friendly: 'Social-feed square crop',
};

export function buildAdoptionVector(
  profile: PetProfile,
  model: AdoptionModelJson,
): Record<string, number> {
  const age = Math.min(240, Math.max(0, Number(profile.ageMonths) || 0));
  const sizeMap = { small: 1, medium: 2, large: 3, xlarge: 4 } as const;
  const furMap = { short: 1, medium: 2, long: 3 } as const;
  const healthMap = { healthy: 0, minor_injury: 1, serious_injury: 2 } as const;
  const fee = Math.max(0, Number(profile.adoptionFeeMyr) || 0);
  const desc = (profile.description || '').trim();

  return {
    is_dog: profile.species === 'dog' ? 1 : 0,
    age_log: Math.log1p(age),
    is_puppy_kitten: age <= 6 ? 1 : 0,
    is_senior: age >= 84 ? 1 : 0,
    is_mixed_breed: profile.isMixedBreed ? 1 : 0,
    gender_male: profile.gender === 'male' ? 1 : profile.gender === 'female' ? 0 : 0.5,
    size_num: sizeMap[profile.size],
    fur_length_num: furMap[profile.furLength],
    is_vaccinated: profile.vaccinated ? 1 : 0,
    is_dewormed: profile.dewormed ? 1 : 0,
    is_sterilized: profile.sterilized ? 1 : 0,
    health_score: healthMap[profile.healthStatus],
    color_count: Math.min(3, Math.max(1, Number(profile.colorCount) || 1)),
    photo_count_capped: Math.min(10, Math.max(0, Number(profile.photoCount) || 0)),
    fee_is_zero: fee === 0 ? 1 : 0,
    fee_log: Math.log1p(fee),
    desc_len_log: Math.log1p(desc.length),
    has_name: profile.name.trim().length > 0 ? 1 : 0,
    kw_positive_count: countKeywords(desc, model.positive_keywords),
    kw_urgency_count: countKeywords(desc, model.urgency_keywords),
  };
}

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

export async function runPawBoostAnalysis(
  profile: PetProfile,
  imageFeatures: ImageFeatureVector | null,
): Promise<AnalysisResult> {
  const t0 = performance.now();
  const { adoption, pawpularity, manifest } = await loadModels();

  // 1. Adoption Readiness (exact scaled LogisticRegression from notebook)
  const aVec = buildAdoptionVector(profile, adoption);
  let logit = adoption.intercept;
  const adoptionContributions: FeatureContribution[] = [];

  for (let i = 0; i < adoption.features.length; i++) {
    const name = adoption.features[i];
    const raw = aVec[name] ?? 0;
    const scale = adoption.scaler_scale[i] || 1;
    const z = (raw - adoption.scaler_mean[i]) / scale;
    const impact = z * adoption.coef[i];
    logit += impact;

    adoptionContributions.push({
      feature: name,
      label: ADOPTION_LABELS[name] ?? name,
      impact: Number(impact.toFixed(3)),
      direction: impact > 0.05 ? 'positive' : impact < -0.05 ? 'negative' : 'neutral',
      detail: `value ${raw.toFixed(name.includes('log') ? 2 : 0)}`,
    });
  }

  adoptionContributions.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  const adoptionProbability = sigmoid(logit);
  const adoptionReadinessScore = Math.round(Math.min(99, Math.max(4, adoptionProbability * 100)));

  // 2. Pawpularity Score (exact scaled Ridge regression from notebook)
  const hasUploadedImage = imageFeatures !== null;
  let pawRaw = pawpularity.intercept;
  const pawpularityContributions: FeatureContribution[] = [];

  for (let i = 0; i < pawpularity.features.length; i++) {
    const name = pawpularity.features[i] as keyof ImageFeatureVector;
    // When no photo is supplied, honestly impute at training mean (0 z-score contribution)
    const raw = hasUploadedImage
      ? imageFeatures[name]
      : name === 'is_dog'
        ? profile.species === 'dog'
          ? 1
          : 0
        : pawpularity.scaler_mean[i];
    const scale = pawpularity.scaler_scale[i] || 1;
    const z = (raw - pawpularity.scaler_mean[i]) / scale;
    const impact = z * pawpularity.coef[i];
    pawRaw += impact;

    pawpularityContributions.push({
      feature: name,
      label: PAWPULARITY_LABELS[name] ?? name,
      impact: Number(impact.toFixed(2)),
      direction: impact > 0.5 ? 'positive' : impact < -0.5 ? 'negative' : 'neutral',
      detail: hasUploadedImage ? raw.toFixed(2) : 'training mean',
    });
  }

  pawpularityContributions.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  const pawpularityScore = Math.round(Math.min(98, Math.max(8, pawRaw)));

  const imageQualitySummary: AnalysisResult['imageQualitySummary'] = !hasUploadedImage
    ? 'No Photo'
    : pawpularityScore >= 56
      ? 'Excellent'
      : pawpularityScore >= 40
        ? 'Good'
        : 'Needs Boost';

  const tips = buildTips({
    profile,
    imageFeatures,
    idealRanges: pawpularity.ideal_ranges,
    pawpularityContributions,
  });

  const { primary, alternates } = buildMicroGoalTiers(profile, adoptionReadinessScore);
  const { headline, story } = buildStoryAndHeadline(profile, primary, adoptionReadinessScore);

  return {
    adoptionReadinessScore,
    adoptionProbability,
    pawpularityScore,
    hasUploadedImage,
    imageQualitySummary,
    adoptionContributions: adoptionContributions.slice(0, 6),
    pawpularityContributions: pawpularityContributions.slice(0, 6),
    tips,
    suggestedHeadline: headline,
    suggestedStory: story,
    suggestedMicroGoal: primary,
    alternateTiers: alternates,
    inferenceTimeMs: Math.max(1, Math.round(performance.now() - t0)),
    modelVersion: manifest.version,
    adoptionDataSource: adoption.data_source,
    pawpularityDataSource: pawpularity.data_source,
  };
}
