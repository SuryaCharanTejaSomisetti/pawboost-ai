import { useCallback, useEffect, useMemo, useState } from 'react';
import { AbuseDemoPanel } from './components/AbuseDemoPanel';
import { AnalyzerStudio } from './components/AnalyzerStudio';
import { DemoLedger } from './components/DemoLedger';
import { EconomicsDashboard } from './components/EconomicsDashboard';
import { LandingHero } from './components/LandingHero';
import { Navbar } from './components/Navbar';
import { ShareCardModal } from './components/ShareCardModal';
import { SAMPLE_PET_PRESETS } from './data/samplePets';
import {
  appendSimulatedReceipt,
  loadLedger,
  resetLedger,
  summarizeLedger,
} from './lib/ledger';
import {
  extractParityFeaturesFromImage,
  fileToDataUrl,
  loadImageElement,
  validateImageFile,
} from './lib/ml/imageFeatures';
import { loadManifestOnly, runPawBoostAnalysis } from './lib/ml/inference';
import { runPetGate } from './lib/ml/petGate';
import { evaluateAbuseSafeguards } from './lib/security/abuseGuard';
import { clearSeenHashes, recordHash } from './lib/security/perceptualHash';
import { recordActionTimestamp, resetRateLimiter } from './lib/security/rateLimiter';
import type {
  AnalysisResult,
  DonationReceipt,
  ImageFeatureVector,
  ModelManifest,
  PetGateResult,
  PetProfile,
  SamplePetPreset,
} from './types';

const DEFAULT_PET_GATE: PetGateResult = {
  status: 'no_image',
  confidence: 0,
  detectedSpeciesHint: null,
  topPredictions: [],
  message: 'Upload a dog or cat photo for live quality & MobileNetV2 verification.',
  usedMobileNet: false,
  latencyMs: 0,
};

export function App() {
  const [manifest, setManifest] = useState<ModelManifest | null>(null);
  const [receipts, setReceipts] = useState<DonationReceipt[]>(() => loadLedger());

  // Studio state seeded with the first synthetic demo preset
  const [profile, setProfile] = useState<PetProfile>(SAMPLE_PET_PRESETS[0].profile);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(
    SAMPLE_PET_PRESETS[0].imageDataUrl,
  );
  const [imageFeatures, setImageFeatures] = useState<ImageFeatureVector | null>(null);
  const [imageDHash, setImageDHash] = useState<string | null>(null);
  const [imageWarnings, setImageWarnings] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [petGate, setPetGate] = useState<PetGateResult>(DEFAULT_PET_GATE);
  const [offlineGateOnly, setOfflineGateOnly] = useState(false);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Judge-friendly anti-abuse demo toggles
  const [simDuplicate, setSimDuplicate] = useState(false);
  const [simBotBurst, setSimBotBurst] = useState(false);
  const [simHoneypot, setSimHoneypot] = useState(false);

  const ledgerSummary = useMemo(() => summarizeLedger(receipts), [receipts]);

  useEffect(() => {
    loadManifestOnly().then(setManifest);
  }, []);

  // Re-run pure-JSON inference whenever profile or extracted image features change
  useEffect(() => {
    let cancelled = false;
    runPawBoostAnalysis(profile, imageFeatures)
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {
        // Keep UI graceful if model JSON ever fails to fetch
      });
    return () => {
      cancelled = true;
    };
  }, [profile, imageFeatures]);

  // Process any data URL (fresh upload or preset SVG) through Canvas extractor + optional MobileNetV2
  const processImageSource = useCallback(
    async (dataUrl: string, species: PetProfile['species'], isPresetSvg: boolean) => {
      setAnalyzing(true);
      setUploadError(null);
      try {
        const img = await loadImageElement(dataUrl);
        const extracted = extractParityFeaturesFromImage(img, species, dataUrl);
        setImageDataUrl(dataUrl);
        setImageFeatures(extracted.features);
        setImageDHash(extracted.dHash);
        setImageWarnings(isPresetSvg ? [] : extracted.warnings);

        if (isPresetSvg) {
          setPetGate({
            status: 'fallback_offline',
            confidence: 0,
            detectedSpeciesHint: species,
            topPredictions: [],
            message: 'Synthetic demo illustration loaded — upload a real photo to run MobileNetV2.',
            usedMobileNet: false,
            latencyMs: 0,
          });
        } else {
          const gate = await runPetGate(img, offlineGateOnly);
          setPetGate(gate);
        }
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Unable to process this image.');
        setImageFeatures(null);
        setImageDHash(null);
        setPetGate(DEFAULT_PET_GATE);
      } finally {
        setAnalyzing(false);
      }
    },
    [offlineGateOnly],
  );

  // Extract baseline features for initial synthetic preset on first mount
  useEffect(() => {
    processImageSource(SAMPLE_PET_PRESETS[0].imageDataUrl, SAMPLE_PET_PRESETS[0].profile.species, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSelectImageFile(file: File) {
    const err = validateImageFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      recordActionTimestamp();
      await processImageSource(dataUrl, profile.species, false);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Could not read image.');
    }
  }

  function handleClearImage() {
    setImageDataUrl(null);
    setImageFeatures(null);
    setImageDHash(null);
    setImageWarnings([]);
    setUploadError(null);
    setPetGate(DEFAULT_PET_GATE);
  }

  function handleLoadPreset(preset: SamplePetPreset) {
    setProfile(preset.profile);
    processImageSource(preset.imageDataUrl, preset.profile.species, true);
  }

  const abuseResult = useMemo(
    () =>
      evaluateAbuseSafeguards({
        honeypotValue: simHoneypot ? 'http://spam-bot.example' : profile.websiteTrap,
        dHash: imageDHash,
        petGate,
        forceSimulateDuplicate: simDuplicate,
        forceSimulateBotBurst: simBotBurst,
      }),
    [simHoneypot, profile.websiteTrap, imageDHash, petGate, simDuplicate, simBotBurst, receipts.length],
  );

  function handleCompleteShareCardPayment(grossUsd: number): DonationReceipt {
    recordActionTimestamp();
    if (imageDHash) recordHash(imageDHash);
    const created = appendSimulatedReceipt({
      petName: profile.name,
      species: profile.species,
      shelterName: profile.shelterName,
      type: 'share_card_unlock',
      grossUsd,
      goalLabel: analysis?.suggestedMicroGoal.label ?? 'Digital Share Card Boost',
      verificationBadge: abuseResult.verdict,
    });
    setReceipts(loadLedger());
    return created;
  }

  function handleTriggerSponsorMatch() {
    recordActionTimestamp();
    if (imageDHash) recordHash(imageDHash);
    appendSimulatedReceipt({
      petName: profile.name,
      species: profile.species,
      shelterName: profile.shelterName,
      type: 'sponsor_match',
      grossUsd: 1.0,
      goalLabel: `Verified Share Match · ${analysis?.suggestedMicroGoal.label ?? 'Care Fund'}`,
      sponsorName: 'KindPets Demo Pool',
      verificationBadge: abuseResult.verdict,
    });
    setReceipts(loadLedger());
  }

  function handleResetAllSafeguards() {
    clearSeenHashes();
    resetRateLimiter();
    setSimDuplicate(false);
    setSimBotBurst(false);
    setSimHoneypot(false);
    setProfile((prev) => ({ ...prev, websiteTrap: '' }));
  }

  return (
    <div className="min-h-screen">
      <Navbar totalRaisedUsd={ledgerSummary.totalGross} />

      <main>
        <LandingHero
          totalGrossUsd={ledgerSummary.totalGross}
          totalShelterUsd={ledgerSummary.totalShelter}
          receiptCount={ledgerSummary.count}
          manifest={manifest}
        />

        <AnalyzerStudio
          profile={profile}
          onChangeProfile={setProfile}
          imageDataUrl={imageDataUrl}
          imageWarnings={imageWarnings}
          uploadError={uploadError}
          petGate={petGate}
          analysis={analysis}
          analyzing={analyzing}
          abuseResult={abuseResult}
          offlineGateOnly={offlineGateOnly}
          onToggleOfflineGate={setOfflineGateOnly}
          onSelectImageFile={handleSelectImageFile}
          onClearImage={handleClearImage}
          onLoadPreset={handleLoadPreset}
          onOpenShareCard={() => setShareModalOpen(true)}
          onTriggerSponsorMatch={handleTriggerSponsorMatch}
        />

        <EconomicsDashboard />

        <AbuseDemoPanel
          abuseResult={abuseResult}
          simDuplicate={simDuplicate}
          simBotBurst={simBotBurst}
          simHoneypot={simHoneypot}
          onToggleDuplicate={setSimDuplicate}
          onToggleBotBurst={setSimBotBurst}
          onToggleHoneypot={setSimHoneypot}
          onResetAllSafeguards={handleResetAllSafeguards}
        />

        <DemoLedger
          receipts={receipts}
          onResetLedger={() => setReceipts(resetLedger())}
        />
      </main>

      <footer className="border-t border-amber-200/80 bg-white/80 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          <p className="font-semibold text-slate-700">
            PawBoost AI · Built for PetFinder.my – AI Fur Good Hackathon
          </p>
          <p className="mt-1">
            Zero live scraping · Browser-side ML inference · All payments &amp; sponsor hooks are{' '}
            <strong>SIMULATED FOR DEMO</strong> · No personal data or uploaded images leave your device.
          </p>
        </div>
      </footer>

      {analysis && (
        <ShareCardModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          profile={profile}
          analysis={analysis}
          imageDataUrl={imageDataUrl}
          onCompleteSimulatedPayment={handleCompleteShareCardPayment}
        />
      )}
    </div>
  );
}

export default App;
