import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Cpu,
  Heart,
  ImagePlus,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { SAMPLE_PET_PRESETS } from '../data/samplePets';
import type {
  AbuseCheckResult,
  AnalysisResult,
  PetGateResult,
  PetProfile,
  SamplePetPreset,
} from '../types';
import { SponsorMatchCard } from './SponsorMatchCard';

interface AnalyzerStudioProps {
  profile: PetProfile;
  onChangeProfile: (next: PetProfile) => void;
  imageDataUrl: string | null;
  imageWarnings: string[];
  uploadError: string | null;
  petGate: PetGateResult;
  analysis: AnalysisResult | null;
  analyzing: boolean;
  abuseResult: AbuseCheckResult;
  offlineGateOnly: boolean;
  onToggleOfflineGate: (v: boolean) => void;
  onSelectImageFile: (file: File) => void;
  onClearImage: () => void;
  onLoadPreset: (preset: SamplePetPreset) => void;
  onOpenShareCard: () => void;
  onTriggerSponsorMatch: () => void;
}

export function AnalyzerStudio({
  profile,
  onChangeProfile,
  imageDataUrl,
  imageWarnings,
  uploadError,
  petGate,
  analysis,
  analyzing,
  abuseResult,
  offlineGateOnly,
  onToggleOfflineGate,
  onSelectImageFile,
  onClearImage,
  onLoadPreset,
  onOpenShareCard,
  onTriggerSponsorMatch,
}: AnalyzerStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function update<K extends keyof PetProfile>(key: K, value: PetProfile[K]) {
    onChangeProfile({ ...profile, [key]: value });
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onSelectImageFile(f);
  }

  const verdictBadgeClass =
    abuseResult.verdict === 'VERIFIED'
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
      : abuseResult.verdict === 'FLAGGED'
        ? 'bg-amber-50 text-amber-800 ring-amber-300'
        : 'bg-rose-50 text-rose-800 ring-rose-300';

  return (
    <section id="studio" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Interactive AI Analyzer &amp; Fundraising Studio
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Upload any fresh pet photo — score &amp; fundraise in real time
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Photos never leave your browser. All scoring runs via the exact exported JSON models
            from <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">ml_notebook/notebook.py</code>.
          </p>
        </div>

        {/* One-click synthetic sample presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Try sample:</span>
          {SAMPLE_PET_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onLoadPreset(p)}
              className="rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-teal-600 hover:bg-teal-50 hover:text-teal-800"
            >
              {p.profile.name} ({p.badge.split('·')[0].trim()})
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Upload + Profile Form */}
        <div className="space-y-5 lg:col-span-6">
          <div className="card-surface p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Camera className="h-4 w-4 text-teal-700" />
                1. Pet Photo (Client-Side Only)
              </div>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <input
                  type="checkbox"
                  checked={offlineGateOnly}
                  onChange={(e) => onToggleOfflineGate(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                />
                Fast offline mode (skip TF.js download)
              </label>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition ${
                dragging
                  ? 'border-teal-600 bg-teal-50/70'
                  : imageDataUrl
                    ? 'border-amber-200 bg-slate-50'
                    : 'border-amber-300 bg-cream-100/60 hover:border-teal-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onSelectImageFile(f);
                  e.target.value = '';
                }}
                className="sr-only"
              />

              {imageDataUrl ? (
                <div className="relative">
                  <img
                    src={imageDataUrl}
                    alt="Uploaded pet preview"
                    className="h-64 w-full object-cover"
                  />
                  <div className="absolute right-3 top-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm hover:bg-white"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={onClearImage}
                      className="rounded-lg bg-rose-600/95 p-1.5 text-white shadow-sm hover:bg-rose-700"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-52 w-full flex-col items-center justify-center p-6 text-center"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700/10 text-teal-700">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    Drop a dog or cat photo here, or click to upload
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG, WebP up to 12 MB · Processed locally in your browser
                  </p>
                </button>
              )}
            </div>

            {uploadError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {imageDataUrl && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  petGate.status === 'non_pet_warning'
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : petGate.status === 'pet_detected'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {analyzing ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-teal-700" />
                ) : petGate.status === 'non_pet_warning' ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                )}
                <div className="flex-1">
                  <div className="font-bold">
                    {analyzing
                      ? 'Running local photo & MobileNetV2 check…'
                      : petGate.usedMobileNet
                        ? `MobileNetV2 Pet Gate (${petGate.latencyMs}ms)`
                        : 'Canvas Photo Check'}
                  </div>
                  <p className="mt-0.5">{petGate.message}</p>
                  {imageWarnings.map((w) => (
                    <p key={w} className="mt-1 font-medium text-amber-800">
                      • {w}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pet Profile Form */}
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Heart className="h-4 w-4 text-coral-500" />
              2. Pet Details &amp; Story
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Pet Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => update('name', e.target.value)}
                  maxLength={32}
                  placeholder="e.g., Milo"
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Species</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['dog', 'cat'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => update('species', sp)}
                      className={`rounded-xl border py-2 text-xs font-bold capitalize transition ${
                        profile.species === sp
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-amber-200 bg-white text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Age (months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={profile.ageMonths}
                  onChange={(e) => update('ageMonths', Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Size / Build
                </label>
                <select
                  value={profile.size}
                  onChange={(e) => update('size', e.target.value as PetProfile['size'])}
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="xlarge">Extra Large</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Health Status
                </label>
                <select
                  value={profile.healthStatus}
                  onChange={(e) =>
                    update('healthStatus', e.target.value as PetProfile['healthStatus'])
                  }
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                >
                  <option value="healthy">Healthy</option>
                  <option value="minor_injury">Minor Injury</option>
                  <option value="serious_injury">Serious / Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Listing Photo Count
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={profile.photoCount}
                  onChange={(e) =>
                    update('photoCount', Math.min(10, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Breed / Color Notes
                </label>
                <input
                  type="text"
                  value={profile.breedHint}
                  onChange={(e) => update('breedHint', e.target.value)}
                  maxLength={40}
                  placeholder="e.g., Kampung Mix / Tabby"
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Shelter / Rescuer Name
                </label>
                <input
                  type="text"
                  value={profile.shelterName}
                  onChange={(e) => update('shelterName', e.target.value)}
                  maxLength={48}
                  placeholder="e.g., Klang Valley Paws"
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            {/* Medical Checkboxes */}
            <div className="mt-4 flex flex-wrap gap-3">
              {[
                { key: 'vaccinated', label: 'Vaccinated' },
                { key: 'dewormed', label: 'Dewormed' },
                { key: 'sterilized', label: 'Sterilized' },
                { key: 'isMixedBreed', label: 'Mixed Breed' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-200 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(profile[item.key as keyof PetProfile])}
                    onChange={(e) =>
                      update(item.key as keyof PetProfile, e.target.checked as never)
                    }
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                  />
                  {item.label}
                </label>
              ))}
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Description / Temperament
              </label>
              <textarea
                rows={3}
                value={profile.description}
                onChange={(e) => update('description', e.target.value)}
                maxLength={600}
                placeholder="Share personality, rescue context, and any care needs…"
                className="w-full resize-none rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Hidden Honeypot Anti-Bot Field (never visible to real humans) */}
            <div aria-hidden="true" className="hidden">
              <label htmlFor="website_trap">Leave this field empty</label>
              <input
                id="website_trap"
                name="website_trap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={profile.websiteTrap}
                onChange={(e) => update('websiteTrap', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Live ML Results, Tips & Fundraising Actions */}
        <div className="space-y-5 lg:col-span-6">
          <div className="card-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Cpu className="h-4 w-4 text-teal-700" />
                Live Browser-Side ML Insights
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${verdictBadgeClass}`}
              >
                {abuseResult.verdict === 'VERIFIED' ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                {abuseResult.verdict}
              </span>
            </div>

            {!analysis ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading exported model weights…
              </div>
            ) : (
              <>
                {/* Score Gauges */}
                <div className="mt-4 grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-teal-800">
                      Adoption Readiness
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-bold text-teal-900">
                        {analysis.adoptionReadinessScore}
                      </span>
                      <span className="text-sm font-semibold text-teal-700">/ 100</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-teal-700 transition-all duration-300"
                        style={{ width: `${analysis.adoptionReadinessScore}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-teal-800/80">
                      Est. fast-adoption probability (≤30d)
                    </p>
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-amber-900">
                      Pawpularity Boost
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-bold text-slate-900">
                        {analysis.pawpularityScore}
                      </span>
                      <span className="text-sm font-semibold text-amber-700">/ 100</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-coral-500 transition-all duration-300"
                        style={{ width: `${analysis.pawpularityScore}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-amber-900/80">
                      Photo quality: <strong>{analysis.imageQualitySummary}</strong>
                    </p>
                  </div>
                </div>

                {/* Runtime meta */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Inference time: {analysis.inferenceTimeMs}ms (pure client-side JS)</span>
                  <span>Model v{analysis.modelVersion} · No LLM API used</span>
                </div>

                {/* Top Feature Attributions */}
                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                    <TrendingUp className="h-3.5 w-3.5 text-teal-700" />
                    Top Model Drivers (Adoption Log-Odds)
                  </div>
                  <div className="space-y-1.5">
                    {analysis.adoptionContributions.slice(0, 4).map((c) => (
                      <div key={c.feature} className="flex items-center justify-between text-xs">
                        <span className="text-slate-700">{c.label}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                            c.impact >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {c.impact >= 0 ? '+' : ''}
                          {c.impact.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Plain-English Actionable Tips */}
                <div className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Actionable Boost Tips
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {analysis.tips.map((tip) => (
                      <li
                        key={tip.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-amber-100 bg-cream-50 px-3 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-800">{tip.title}</div>
                          <p className="mt-0.5 text-slate-600">{tip.explanation}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                          +{tip.estimatedGainPts} pts
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>

          {/* Suggested Story, Smart Micro-Goal & Fundraising Actions */}
          {analysis && (
            <div className="card-surface space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coral-600">
                  <Sparkles className="h-4 w-4" />
                  Smart Micro-Goal &amp; Story
                </span>
                <span className="simulated-pill">Simulated Demo Flow</span>
              </div>

              <div className="rounded-2xl border border-coral-400/40 bg-orange-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-coral-600">
                    Recommended Tier · {analysis.suggestedMicroGoal.urgencyLevel.toUpperCase()}
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-extrabold text-slate-900 shadow-sm">
                    ${analysis.suggestedMicroGoal.amountUsd}{' '}
                    <span className="text-[11px] font-medium text-slate-500">
                      (≈RM {analysis.suggestedMicroGoal.myrApprox})
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">
                  {analysis.suggestedMicroGoal.label}
                </div>
                <p className="mt-1 text-xs text-slate-700">
                  {analysis.suggestedMicroGoal.impactStatement}
                </p>
                <p className="mt-1 text-[11px] italic text-slate-500">
                  Why this tier: {analysis.suggestedMicroGoal.rationale}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                <div className="mb-1 text-[11px] font-bold text-slate-500">
                  Auto-Drafted Share Story (deterministic · $0 LLM cost)
                </div>
                <p>{analysis.suggestedStory}</p>
              </div>

              <button
                type="button"
                onClick={onOpenShareCard}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-teal-800"
              >
                <Sparkles className="h-4 w-4" />
                Unlock “Furever Share Card” ($1–$5 Simulated)
              </button>

              <SponsorMatchCard
                petName={profile.name}
                abuseResult={abuseResult}
                onTriggerMatch={onTriggerSponsorMatch}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
