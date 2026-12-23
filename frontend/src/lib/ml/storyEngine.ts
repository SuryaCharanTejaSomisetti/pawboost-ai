import type {
  FeatureContribution,
  ImageFeatureVector,
  ImprovementTip,
  MicroGoalTier,
  PetProfile,
} from '../../types';

interface BuildTipsParams {
  profile: PetProfile;
  imageFeatures: ImageFeatureVector | null;
  idealRanges: Record<string, [number, number]>;
  pawpularityContributions: FeatureContribution[];
}

export function buildTips({
  profile,
  imageFeatures,
  idealRanges,
}: BuildTipsParams): ImprovementTip[] {
  const tips: ImprovementTip[] = [];

  if (!imageFeatures) {
    tips.push({
      id: 'add-photo',
      source: 'photo',
      title: 'Upload a well-lit close-up photo',
      explanation:
        'Listings with sharp, eye-level photos earn noticeably higher Pawpularity and faster clicks. Even one daylight shot boosts trust.',
      estimatedGainPts: 9,
      priority: 'high',
    });
  } else {
    const [bMin, bMax] = idealRanges.brightness_mean ?? [0.42, 0.72];
    if (imageFeatures.brightness_mean < bMin) {
      tips.push({
        id: 'photo-dark',
        source: 'photo',
        title: 'Brighten the photo with natural daylight',
        explanation:
          'Current luminance is dim. Retake near a window or outdoors in open shade so eye detail shines.',
        estimatedGainPts: 6,
        priority: 'high',
      });
    } else if (imageFeatures.brightness_mean > bMax || imageFeatures.exposure_clip_frac > 0.08) {
      tips.push({
        id: 'photo-overexposed',
        source: 'photo',
        title: 'Reduce harsh glare or overexposure',
        explanation:
          'Bright highlights are clipping fur detail. Step out of direct midday sun and tap to meter on your pet.',
        estimatedGainPts: 5,
        priority: 'medium',
      });
    }

    const [sMin] = idealRanges.sharpness_norm ?? [1.8, 4.8];
    if (imageFeatures.sharpness_norm < sMin) {
      tips.push({
        id: 'photo-blur',
        source: 'photo',
        title: 'Retake a sharper, steady shot',
        explanation:
          'Measured Laplacian sharpness is soft. Hold a treat near the lens for a crisp, motion-free frame.',
        estimatedGainPts: 7,
        priority: 'high',
      });
    }

    if (imageFeatures.is_square_friendly === 0) {
      tips.push({
        id: 'photo-crop',
        source: 'photo',
        title: 'Crop closer to a 4:5 or 1:1 square',
        explanation:
          'Wide or ultra-tall frames get trimmed in social feeds. A square-friendly crop keeps ears and paws centered.',
        estimatedGainPts: 4,
        priority: 'medium',
      });
    }

    if (imageFeatures.is_closeup === 0) {
      tips.push({
        id: 'photo-closeup',
        source: 'photo',
        title: 'Fill more of the frame with the face',
        explanation:
          'Center subject detail is low relative to the background. Move 1–2 steps closer for an engaging portrait.',
        estimatedGainPts: 5,
        priority: 'medium',
      });
    }

    if (imageFeatures.saturation_mean < 0.2) {
      tips.push({
        id: 'photo-color',
        source: 'photo',
        title: 'Add subtle warmth or a colorful backdrop',
        explanation:
          'Color vibrancy is muted. A soft towel, grass lawn, or bandana helps the pet pop in crowded feeds.',
        estimatedGainPts: 3,
        priority: 'low',
      });
    }
  }

  // Profile-level tips grounded directly in Adoption model positive weights
  if (!profile.name.trim()) {
    tips.push({
      id: 'profile-name',
      source: 'profile',
      title: 'Give the pet a warm, memorable name',
      explanation: 'Named pets consistently convert better than unnamed listings.',
      estimatedGainPts: 5,
      priority: 'high',
    });
  }
  if (!profile.vaccinated || !profile.dewormed) {
    tips.push({
      id: 'profile-medical',
      source: 'profile',
      title: 'List vaccination & deworming status clearly',
      explanation:
        'Adopters respond strongly to medical clarity — or turn unmet shots directly into a $15 micro-goal!',
      estimatedGainPts: 7,
      priority: 'high',
    });
  }
  if (profile.photoCount < 3) {
    tips.push({
      id: 'profile-photos',
      source: 'profile',
      title: 'Include at least 3–5 angles on the listing',
      explanation:
        'Adding face, full-body, and playful shots increases adoption confidence over single-photo posts.',
      estimatedGainPts: 6,
      priority: 'medium',
    });
  }
  if (profile.description.trim().length < 90) {
    tips.push({
      id: 'profile-story',
      source: 'profile',
      title: 'Expand the bio with temperament cues',
      explanation:
        'Short bios leave questions unanswered. Mention energy level, friendliness with kids/pets, and favorite habit.',
      estimatedGainPts: 5,
      priority: 'medium',
    });
  }

  tips.sort((a, b) => b.estimatedGainPts - a.estimatedGainPts);
  return tips.slice(0, 5);
}

export function buildMicroGoalTiers(
  profile: PetProfile,
  readinessScore: number,
): { primary: MicroGoalTier; alternates: MicroGoalTier[] } {
  const petName = profile.name.trim() || `this ${profile.species}`;
  const isUrgent = profile.healthStatus !== 'healthy' || profile.ageMonths >= 84;
  const needsMeds = !profile.vaccinated || !profile.dewormed;

  const allTiers: MicroGoalTier[] = [
    {
      id: 'feed-2-days',
      amountUsd: 3,
      myrApprox: 13,
      label: '2 Days of Meals',
      impactStatement: `$3 feeds ${petName} for 2 days with nutritious shelter meals.`,
      urgencyLevel: 'low',
      rationale: 'Low-friction entry tier ideal for quick social-share unlockers.',
    },
    {
      id: 'deworm-care',
      amountUsd: 15,
      myrApprox: 66,
      label: 'Deworming & Checkup',
      impactStatement: `$15 covers deworming and a basic intake health check for ${petName}.`,
      urgencyLevel: 'moderate',
      rationale: 'Targets the single fastest medical trust-builder before adoption.',
    },
    {
      id: 'starter-vax',
      amountUsd: 25,
      myrApprox: 110,
      label: 'Starter Vaccination Pack',
      impactStatement: `$25 funds core starter vaccinations that boost ${petName}'s adoption readiness.`,
      urgencyLevel: 'moderate',
      rationale: 'Ideal when vaccination status is pending or unknown.',
    },
    {
      id: 'urgent-medical',
      amountUsd: 40,
      myrApprox: 176,
      label: 'Urgent Vet & Recovery Fund',
      impactStatement: `$40 jumpstarts urgent medical care and comfort meds for ${petName}.`,
      urgencyLevel: 'high',
      rationale: 'Selected for senior pets, injuries, or lower predicted adoption speed.',
    },
  ];

  let primaryId = 'feed-2-days';
  if (isUrgent || readinessScore < 42) {
    primaryId = 'urgent-medical';
  } else if (!profile.dewormed) {
    primaryId = 'deworm-care';
  } else if (needsMeds || readinessScore < 65) {
    primaryId = 'starter-vax';
  }

  const primary = allTiers.find((t) => t.id === primaryId) ?? allTiers[0];
  const alternates = allTiers.filter((t) => t.id !== primary.id);
  return { primary, alternates };
}

export function buildStoryAndHeadline(
  profile: PetProfile,
  goal: MicroGoalTier,
  readinessScore: number,
): { headline: string; story: string } {
  const name = profile.name.trim() || `This sweet ${profile.species}`;
  const ageText =
    profile.ageMonths < 12
      ? `${profile.ageMonths} month${profile.ageMonths === 1 ? '' : 's'} old`
      : `${(profile.ageMonths / 12).toFixed(profile.ageMonths % 12 === 0 ? 0 : 1)}-year-old`;

  const breedText = profile.isMixedBreed
    ? `mixed-breed ${profile.species}`
    : `${profile.breedHint.trim() || profile.species}`;

  const headline =
    goal.urgencyLevel === 'high'
      ? `Help ${name} recover & get seen — $${goal.amountUsd} ${goal.label}`
      : `Boost ${name}'s chance at a forever home — $${goal.amountUsd} ${goal.label}`;

  const readinessNote =
    readinessScore >= 70
      ? `strong adoption momentum (${readinessScore}/100 readiness)`
      : `extra need for community visibility (${readinessScore}/100 readiness)`;

  const healthSnippet =
    profile.healthStatus === 'healthy'
      ? 'currently healthy and ready to thrive'
      : profile.healthStatus === 'minor_injury'
        ? 'healing from a minor injury with shelter care'
        : 'needs urgent recovery support';

  const medicalChecklist = [
    profile.vaccinated ? 'vaccinated' : null,
    profile.dewormed ? 'dewormed' : null,
    profile.sterilized ? 'sterilized' : null,
  ].filter(Boolean);

  const medLine =
    medicalChecklist.length > 0
      ? `Already ${medicalChecklist.join(', ')}.`
      : 'Upcoming medical care will give adopters full confidence.';

  const userSnippet = profile.description.trim();
  const story =
    `${name} is a ${ageText} ${breedText} cared for by ${profile.shelterName || 'a local rescuer'}, ${healthSnippet}. ` +
    `${medLine} ` +
    `Our model flags ${readinessNote}. ${goal.impactStatement}` +
    (userSnippet ? ` "${userSnippet.slice(0, 140)}${userSnippet.length > 140 ? '…' : ''}"` : '');

  return { headline, story };
}
