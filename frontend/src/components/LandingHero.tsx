import { ArrowDown, CheckCircle2, Cpu, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import type { ModelManifest } from '../types';

interface LandingHeroProps {
  totalGrossUsd: number;
  totalShelterUsd: number;
  receiptCount: number;
  manifest: ModelManifest | null;
}

export function LandingHero({
  totalGrossUsd,
  totalShelterUsd,
  receiptCount,
  manifest,
}: LandingHeroProps) {
  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
              <Sparkles className="h-3.5 w-3.5" />
              PetFinder.my · AI Fur Good Hackathon
            </span>
            <span className="simulated-pill">All Payments Simulated for Demo</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
            Turn every pet photo into{' '}
            <span className="text-teal-700">verified micro-donations</span>.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Upload any dog or cat photo — our tiny browser-side ML model predicts{' '}
            <strong className="font-semibold text-slate-800">Adoption Readiness</strong> and{' '}
            <strong className="font-semibold text-slate-800">Pawpularity</strong> in milliseconds,
            writes a smart micro-goal, and unlocks a downloadable{' '}
            <strong className="font-semibold text-slate-800">Furever Share Card</strong> — with{' '}
            <strong className="font-semibold text-teal-800">$0 server inference cost</strong>.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#studio"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-teal-800"
            >
              Launch AI Analyzer Studio
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="#economics"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-amber-50"
            >
              See $0.00–$1/1k Cost Math
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-teal-700" />
              Pure JSON models (&lt;6 KB) + lazy MobileNetV2 gate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              dHash duplicate + bot-burst safeguards
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-700" />
              Zero live PetFinder.my scraping
            </span>
          </div>
        </div>

        {/* Live Simulated Fundraising & Transparency Card */}
        <div className="lg:col-span-5">
          <div className="card-surface p-5 sm:p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
                <Wallet className="h-4 w-4" />
                Live Ledger (Simulated)
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                {receiptCount} receipts
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-slate-900">
                ${totalGrossUsd.toFixed(2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                USD raised · ≈ RM {(totalGrossUsd * 4.4).toFixed(0)}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-emerald-700">
              ${totalShelterUsd.toFixed(2)} earmarked directly for shelters &amp; rescuers (92%)
            </p>

            {/* Money Split Bar */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>Transparent Split per Gift</span>
                <span>100% digital · no merch</span>
              </div>
              <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-teal-600" style={{ width: '92%' }} title="92% Shelter & Rescuer" />
                <div className="bg-amber-400" style={{ width: '5%' }} title="5% Platform & Hosting" />
                <div className="bg-coral-500" style={{ width: '3%' }} title="3% Payment Gateway" />
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-lg bg-teal-50 px-2 py-1.5">
                  <div className="font-extrabold text-teal-800">92%</div>
                  <div className="text-slate-600">Shelter / Vet</div>
                </div>
                <div className="rounded-lg bg-amber-50 px-2 py-1.5">
                  <div className="font-extrabold text-amber-800">5%</div>
                  <div className="text-slate-600">Hosting / Ops</div>
                </div>
                <div className="rounded-lg bg-rose-50 px-2 py-1.5">
                  <div className="font-extrabold text-coral-600">3%</div>
                  <div className="text-slate-600">Gateway Fee</div>
                </div>
              </div>
            </div>

            {/* Model Manifest Transparency Box */}
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 text-[11px] text-slate-600">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Active Exported ML Bundle</span>
                <span className="font-mono text-teal-700">
                  v{manifest?.version ?? '1.0.0'}
                </span>
              </div>
              {manifest ? (
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-slate-500">Adoption LogReg</div>
                    <div className="font-semibold text-slate-800">
                      AUC {manifest.artifacts.adoption_model.val_roc_auc.toFixed(3)}{' '}
                      <span className="text-slate-400">
                        (vs {manifest.artifacts.adoption_model.baseline_roc_auc.toFixed(2)})
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Pawpularity Ridge</div>
                    <div className="font-semibold text-slate-800">
                      RMSE {manifest.artifacts.pawpularity_model.val_rmse.toFixed(2)}{' '}
                      <span className="text-slate-400">
                        (vs {manifest.artifacts.pawpularity_model.baseline_rmse.toFixed(2)})
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-slate-500">Loading manifest…</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
