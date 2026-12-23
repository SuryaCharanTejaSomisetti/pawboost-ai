export type Species = 'dog' | 'cat';
export type Gender = 'male' | 'female' | 'unknown';
export type PetSize = 'small' | 'medium' | 'large' | 'xlarge';
export type FurLength = 'short' | 'medium' | 'long';
export type HealthStatus = 'healthy' | 'minor_injury' | 'serious_injury';

export interface PetProfile {
  name: string;
  species: Species;
  ageMonths: number;
  isMixedBreed: boolean;
  breedHint: string;
  gender: Gender;
  size: PetSize;
  furLength: FurLength;
  colorCount: number;
  vaccinated: boolean;
  dewormed: boolean;
  sterilized: boolean;
  healthStatus: HealthStatus;
  photoCount: number;
  adoptionFeeMyr: number;
  description: string;
  shelterName: string;
  /** Hidden honeypot field — humans leave empty; bots often autofill it. */
  websiteTrap: string;
}

export interface ImageFeatureVector {
  brightness_mean: number;
  brightness_std: number;
  sharpness_norm: number;
  saturation_mean: number;
  edge_density: number;
  center_contrast_ratio: number;
  warmth_balance: number;
  aspect_ratio_clamped: number;
  resolution_mp: number;
  center_bright_diff: number;
  exposure_clip_frac: number;
  is_dog: number;
  is_closeup: number;
  is_square_friendly: number;
}

export interface ImageExtractionOutput {
  features: ImageFeatureVector;
  width: number;
  height: number;
  dHash: string;
  previewDataUrl: string;
  warnings: string[];
}

export interface PetGatePrediction {
  className: string;
  probability: number;
}

export interface PetGateResult {
  status: 'pet_detected' | 'non_pet_warning' | 'uncertain' | 'fallback_offline' | 'no_image';
  confidence: number;
  detectedSpeciesHint: Species | 'other' | null;
  topPredictions: PetGatePrediction[];
  message: string;
  usedMobileNet: boolean;
  latencyMs: number;
}

export interface FeatureContribution {
  feature: string;
  label: string;
  impact: number; // log-odds (adoption) or score points (pawpularity)
  direction: 'positive' | 'negative' | 'neutral';
  detail: string;
}

export interface ImprovementTip {
  id: string;
  source: 'photo' | 'profile';
  title: string;
  explanation: string;
  estimatedGainPts: number;
  priority: 'high' | 'medium' | 'low';
}

export interface MicroGoalTier {
  id: string;
  amountUsd: number;
  myrApprox: number;
  label: string;
  impactStatement: string;
  urgencyLevel: 'low' | 'moderate' | 'high';
  rationale: string;
}

export interface AnalysisResult {
  adoptionReadinessScore: number; // 0-100 calibrated fast-adopt probability %
  adoptionProbability: number;    // 0-1
  pawpularityScore: number;       // 1-100
  hasUploadedImage: boolean;
  imageQualitySummary: 'Excellent' | 'Good' | 'Needs Boost' | 'No Photo';
  adoptionContributions: FeatureContribution[];
  pawpularityContributions: FeatureContribution[];
  tips: ImprovementTip[];
  suggestedHeadline: string;
  suggestedStory: string;
  suggestedMicroGoal: MicroGoalTier;
  alternateTiers: MicroGoalTier[];
  inferenceTimeMs: number;
  modelVersion: string;
  adoptionDataSource: string;
  pawpularityDataSource: string;
}

export type AbuseVerdict = 'VERIFIED' | 'FLAGGED' | 'BLOCKED';

export interface AbuseSignal {
  name: string;
  passed: boolean;
  severity: 'ok' | 'warn' | 'block';
  detail: string;
}

export interface AbuseCheckResult {
  verdict: AbuseVerdict;
  riskScore: number; // 0-100
  signals: AbuseSignal[];
  dHash: string | null;
  closestHashDistance: number | null;
  recentActionsInWindow: number;
}

export type DonationType = 'share_card_unlock' | 'sponsor_match' | 'direct_micro_tip';

export interface DonationReceipt {
  id: string;
  timestampIso: string;
  petName: string;
  species: Species;
  shelterName: string;
  type: DonationType;
  grossUsd: number;
  shelterUsd: number;
  platformUsd: number;
  gatewayUsd: number;
  shelterSharePct: number;
  platformSharePct: number;
  gatewaySharePct: number;
  goalLabel: string;
  sponsorName?: string;
  verificationBadge: AbuseVerdict;
  isSimulated: true;
  shareCode: string;
}

export interface ModelManifest {
  bundle: string;
  version: string;
  exported_at_utc: string;
  inference_runtime: string;
  zero_scraping: boolean;
  artifacts: {
    adoption_model: {
      file: string;
      bytes: number;
      sha256: string;
      data_source: string;
      val_roc_auc: number;
      baseline_roc_auc: number;
    };
    pawpularity_model: {
      file: string;
      bytes: number;
      sha256: string;
      data_source: string;
      val_rmse: number;
      baseline_rmse: number;
    };
  };
}

export interface SamplePetPreset {
  id: string;
  badge: string;
  imageDataUrl: string;
  profile: PetProfile;
}
