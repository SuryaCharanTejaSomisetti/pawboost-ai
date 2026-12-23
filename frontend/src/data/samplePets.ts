import type { SamplePetPreset } from '../types';

function makePetIllustrationSvg(opts: {
  bg1: string;
  bg2: string;
  fur: string;
  accent: string;
  earStyle: 'floppy' | 'pointy';
  label: string;
}): string {
  const ears =
    opts.earStyle === 'floppy'
      ? `<ellipse cx="145" cy="185" rx="34" ry="70" transform="rotate(20 145 185)" fill="${opts.accent}"/>
         <ellipse cx="335" cy="185" rx="34" ry="70" transform="rotate(-20 335 185)" fill="${opts.accent}"/>`
      : `<polygon points="150,175 130,85 205,135" fill="${opts.accent}"/>
         <polygon points="330,175 350,85 275,135" fill="${opts.accent}"/>
         <polygon points="158,158 148,108 190,136" fill="#FDE68A" opacity="0.7"/>
         <polygon points="322,158 332,108 290,136" fill="#FDE68A" opacity="0.7"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 380">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${opts.bg1}"/>
        <stop offset="100%" stop-color="${opts.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="380" fill="url(#g)"/>
    <circle cx="95" cy="72" r="44" fill="#FFFFFF" opacity="0.22"/>
    <circle cx="405" cy="300" r="64" fill="#FFFFFF" opacity="0.18"/>
    <ellipse cx="240" cy="340" rx="115" ry="75" fill="${opts.fur}"/>
    ${ears}
    <circle cx="240" cy="200" r="96" fill="${opts.fur}"/>
    <ellipse cx="240" cy="230" rx="48" ry="36" fill="#FFF7ED"/>
    <circle cx="204" cy="192" r="11" fill="#1E293B"/>
    <circle cx="276" cy="192" r="11" fill="#1E293B"/>
    <circle cx="208" cy="188" r="3.5" fill="#FFFFFF"/>
    <circle cx="280" cy="188" r="3.5" fill="#FFFFFF"/>
    <ellipse cx="240" cy="218" rx="13" ry="9" fill="#1E293B"/>
    <path d="M225 234 Q240 248 255 234" stroke="#1E293B" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="172" y="295" width="136" height="22" rx="11" fill="#EF5B3A"/>
    <circle cx="240" cy="318" r="11" fill="#FBBF24"/>
    <text x="24" y="356" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#0F172A" opacity="0.6">${opts.label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Synthetic, static demo presets — zero live PetFinder.my scraping.
export const SAMPLE_PET_PRESETS: SamplePetPreset[] = [
  {
    id: 'kuih',
    badge: 'Puppy · High Boost',
    imageDataUrl: makePetIllustrationSvg({
      bg1: '#FEF3C7',
      bg2: '#FDE68A',
      fur: '#D99B52',
      accent: '#B47634',
      earStyle: 'floppy',
      label: 'SYNTHETIC DEMO PRESET',
    }),
    profile: {
      name: 'Kuih',
      species: 'dog',
      ageMonths: 4,
      isMixedBreed: true,
      breedHint: 'Malaysian Kampung Mix',
      gender: 'female',
      size: 'medium',
      furLength: 'short',
      colorCount: 2,
      vaccinated: true,
      dewormed: true,
      sterilized: false,
      healthStatus: 'healthy',
      photoCount: 4,
      adoptionFeeMyr: 0,
      description:
        'Friendly, playful puppy rescued near a bakery. Loves gentle tummy rubs, curious about toys, and quick to learn basic commands.',
      shelterName: 'Klang Valley Paws (Demo)',
      websiteTrap: '',
    },
  },
  {
    id: 'pandan',
    badge: 'Senior Cat · Urgent Tier',
    imageDataUrl: makePetIllustrationSvg({
      bg1: '#E0F2FE',
      bg2: '#CCFBF1',
      fur: '#94A3B8',
      accent: '#475569',
      earStyle: 'pointy',
      label: 'SYNTHETIC DEMO PRESET',
    }),
    profile: {
      name: 'Pandan',
      species: 'cat',
      ageMonths: 108,
      isMixedBreed: true,
      breedHint: 'Domestic Short Hair',
      gender: 'male',
      size: 'small',
      furLength: 'short',
      colorCount: 2,
      vaccinated: false,
      dewormed: false,
      sterilized: true,
      healthStatus: 'minor_injury',
      photoCount: 1,
      adoptionFeeMyr: 0,
      description:
        'Calm senior stray cat found with a healed ear notch. Sweet, quiet, and needs urgent deworming and a warm indoor corner.',
      shelterName: 'Penang Purr Haven (Demo)',
      websiteTrap: '',
    },
  },
  {
    id: 'boba',
    badge: 'Young Cat · Deworm Goal',
    imageDataUrl: makePetIllustrationSvg({
      bg1: '#FCE7F3',
      bg2: '#FED7AA',
      fur: '#F59E0B',
      accent: '#B45309',
      earStyle: 'pointy',
      label: 'SYNTHETIC DEMO PRESET',
    }),
    profile: {
      name: 'Boba',
      species: 'cat',
      ageMonths: 9,
      isMixedBreed: true,
      breedHint: 'Orange Tabby Mix',
      gender: 'male',
      size: 'small',
      furLength: 'medium',
      colorCount: 2,
      vaccinated: true,
      dewormed: false,
      sterilized: false,
      healthStatus: 'healthy',
      photoCount: 2,
      adoptionFeeMyr: 50,
      description: 'Affectionate ginger boy who purrs loudly and loves sunny windowsills.',
      shelterName: 'PJ Whiskers Rescue (Demo)',
      websiteTrap: '',
    },
  },
];

export const EMPTY_PET_PROFILE = {
  name: '',
  species: 'dog' as const,
  ageMonths: 12,
  isMixedBreed: true,
  breedHint: '',
  gender: 'unknown' as const,
  size: 'medium' as const,
  furLength: 'short' as const,
  colorCount: 2,
  vaccinated: false,
  dewormed: false,
  sterilized: false,
  healthStatus: 'healthy' as const,
  photoCount: 1,
  adoptionFeeMyr: 0,
  description: '',
  shelterName: '',
  websiteTrap: '',
};
