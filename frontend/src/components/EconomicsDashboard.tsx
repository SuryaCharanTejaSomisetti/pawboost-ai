import { Calculator, PiggyBank, Server, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { calculateUnitEconomics } from '../lib/unitEconomics';

export function EconomicsDashboard() {
  const [mau, setMau] = useState(1000);
  const [conversionPct, setConversionPct] = useState(4.5);
  const [avgDonationUsd, setAvgDonationUsd] = useState(2.5);
  const [sponsorMatchPct, setSponsorMatchPct] = useState(8);
  const [analysesPerUser, setAnalysesPerUser] = useState(2.5);

  const report = calculateUnitEconomics({
    monthlyActiveUsers: mau,
    conversionRatePct: conversionPct,
    avgDonationUsd,
    sponsorMatchRatePct: sponsorMatchPct,
    avgAnalysesPerUser: analysesPerUser,
    usePaidStorageTier: false,
  });

  const maxCost = Math.max(report.typicalLlmAppCostUsd, report.pawBoostTotalCostUsd, 10);
  const pawWidthPct = Math.max(3, (report.pawBoostTotalCostUsd / maxCost) * 100);
  const llmWidthPct = Math.max(6, (report.typicalLlmAppCostUsd / maxCost) * 100);

  return (
    <section id="economics" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
          <Calculator className="h-3.5 w-3.5" />
          Shelter Transparency &amp; Unit Economics
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
          Near-zero operating cost per 1,000 active users
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Because inference runs directly in the browser (two JSON models totaling &lt;6 KB + lazy
          MobileNetV2), hosting stays on static free tiers instead of paying per-token LLM or GPU
          inference fees.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="card-surface space-y-4 p-5 lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Adjust Monthly Scale Assumptions</h3>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Monthly Active Users (MAU)</span>
              <span className="font-bold text-teal-800">{mau.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={mau}
              onChange={(e) => setMau(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Share Card Unlock Conversion</span>
              <span className="font-bold text-teal-800">{conversionPct.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={15}
              step={0.5}
              value={conversionPct}
              onChange={(e) => setConversionPct(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Avg. Micro-Donation</span>
              <span className="font-bold text-teal-800">${avgDonationUsd.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={avgDonationUsd}
              onChange={(e) => setAvgDonationUsd(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Verified Sponsor-Match Rate</span>
              <span className="font-bold text-teal-800">{sponsorMatchPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={sponsorMatchPct}
              onChange={(e) => setSponsorMatchPct(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-slate-600">AI Analyses per User / mo</span>
              <span className="font-bold text-teal-800">{analysesPerUser.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={analysesPerUser}
              onChange={(e) => setAnalysesPerUser(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>
        </div>

        {/* Outputs */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card-surface border-teal-200 bg-teal-50/60 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-teal-800">
                <Server className="h-3.5 w-3.5" />
                Cost / 1,000 MAU
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-teal-900">
                ${report.costPer1000MauUsd.toFixed(2)}
              </div>
              <p className="mt-1 text-[11px] text-teal-800/80">
                ${report.pawBoostTotalCostUsd.toFixed(2)}/mo total infra
              </p>
            </div>

            <div className="card-surface p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                <PiggyBank className="h-3.5 w-3.5 text-coral-500" />
                Shelter Delivered
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-900">
                ${Math.round(report.shelterDeliveredUsd).toLocaleString()}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                92% gifts + ${Math.round(report.sponsorMatchUsd)} matches
              </p>
            </div>

            <div className="card-surface p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                Platform Net Margin
              </div>
              <div
                className={`mt-1 font-display text-3xl font-bold ${
                  report.platformNetMarginUsd >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {report.platformNetMarginUsd >= 0 ? '+' : '-'}$
                {Math.abs(report.platformNetMarginUsd).toFixed(2)}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                5% fee − infra cost (projected)
              </p>
            </div>
          </div>

          {/* Cost Comparison Bar */}
          <div className="card-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">
                Monthly Infra + Inference Cost Comparison
              </h4>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                {report.savingsVsLlmPct.toFixed(1)}% cheaper than LLM API stack
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-teal-800">PawBoost AI (Browser JSON + Static Free Tier)</span>
                  <span className="font-bold text-teal-900">
                    ${report.pawBoostTotalCostUsd.toFixed(2)}/mo (${report.costPer1000MauUsd.toFixed(2)} / 1k MAU)
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-300"
                    style={{ width: `${pawWidthPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Typical Chained Vision-LLM + Cloud VM</span>
                  <span className="font-bold text-slate-700">
                    ${report.typicalLlmAppCostUsd.toFixed(2)}/mo (${report.typicalLlmCostPer1000Usd.toFixed(2)} / 1k MAU)
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-rose-400 transition-all duration-300"
                    style={{ width: `${llmWidthPct}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              Assumptions: Static CDN hosting (Vercel/Netlify/GitHub Pages free tier up to ~50k
              MAU) + amortized custom domain (~$1/mo) vs. benchmark VM ($18/mo) + Vision/LLM API
              ($0.012 per multi-step analysis). All fundraising totals are projected simulations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
