import { CheckCircle2, Download, Loader2, Receipt, Share2, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeSplit } from '../lib/ledger';
import { renderShareCardDataUrl } from '../lib/shareCard';
import type { AnalysisResult, DonationReceipt, PetProfile } from '../types';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  profile: PetProfile;
  analysis: AnalysisResult;
  imageDataUrl: string | null;
  onCompleteSimulatedPayment: (grossUsd: number) => DonationReceipt;
}

const AMOUNT_OPTIONS = [1, 2, 3, 5];

export function ShareCardModal({
  open,
  onClose,
  profile,
  analysis,
  imageDataUrl,
  onCompleteSimulatedPayment,
}: ShareCardModalProps) {
  const [selectedUsd, setSelectedUsd] = useState(2);
  const [donorName, setDonorName] = useState('');
  const [receipt, setReceipt] = useState<DonationReceipt | null>(null);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReceipt(null);
    setCardUrl(null);
    setCopied(false);
  }, [open, profile.name]);

  if (!open) return null;

  const split = computeSplit(selectedUsd);

  async function handleUnlock() {
    setRendering(true);
    try {
      const created = onCompleteSimulatedPayment(selectedUsd);
      setReceipt(created);
      const dataUrl = await renderShareCardDataUrl({
        profile,
        analysis,
        imageDataUrl,
        donationUsd: selectedUsd,
        shareCode: created.shareCode,
        donorName,
      });
      setCardUrl(dataUrl);
    } finally {
      setRendering(false);
    }
  }

  function handleDownload() {
    if (!cardUrl) return;
    const link = document.createElement('a');
    const safeName = (profile.name.trim() || profile.species).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `pawboost-${safeName}-share-card.png`;
    link.href = cardUrl;
    link.click();
  }

  async function handleCopyShareLink() {
    if (!receipt) return;
    const text = `Help boost ${profile.name.trim() || 'this pet'} on PawBoost AI! Micro-goal: ${analysis.suggestedMicroGoal.impactStatement} [Demo Share Code: ${receipt.shareCode}]`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-200 bg-cream-50 p-5 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Sparkles className="h-3.5 w-3.5" />
            Digital Furever Share Card
          </span>
          <span className="simulated-pill">Simulated for Demo</span>
        </div>

        <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
          {receipt ? 'Share Card Unlocked!' : 'Unlock Downloadable Rescue Poster'}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {receipt
            ? 'No real charge was made. Download your 1080×1350 PNG poster or copy the share caption below.'
            : 'Choose a $1–$5 micro-gift to simulate unlocking the high-resolution PNG card. No physical shipping or logistics.'}
        </p>

        {!receipt ? (
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Select Simulated Micro-Donation (USD)
              </label>
              <div className="grid grid-cols-4 gap-2.5">
                {AMOUNT_OPTIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedUsd(amt)}
                    className={`rounded-xl border py-3 text-center transition ${
                      selectedUsd === amt
                        ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                        : 'border-amber-200 bg-white text-slate-800 hover:bg-amber-50'
                    }`}
                  >
                    <div className="text-lg font-extrabold">${amt}</div>
                    <div
                      className={`text-[10px] font-semibold ${
                        selectedUsd === amt ? 'text-teal-100' : 'text-slate-500'
                      }`}
                    >
                      ≈ RM {Math.round(amt * 4.4)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Optional Supporter Name (printed on card)
              </label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                maxLength={40}
                placeholder="e.g., Amina from PJ"
                className="w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Interactive Exact Split Breakdown */}
            <div className="rounded-2xl border border-teal-200 bg-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800">
                <Receipt className="h-4 w-4" />
                Exact Fund Split Preview
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">To Shelter / Rescuer (92%)</span>
                  <span className="font-bold text-teal-800">${split.shelterUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Platform &amp; Hosting Reserve (5%)</span>
                  <span className="font-semibold text-slate-700">${split.platformUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Est. Payment Gateway Fee (3%)</span>
                  <span className="font-semibold text-slate-700">${split.gatewayUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-900">
                  <span>Total (Simulated — $0 charged)</span>
                  <span>${split.grossUsd.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleUnlock}
              disabled={rendering}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-coral-500 px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-coral-600 disabled:opacity-60"
            >
              {rendering ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Rendering 1080×1350 Canvas Poster…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Simulate ${selectedUsd}.00 Payment &amp; Generate Card
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
              {cardUrl ? (
                <img
                  src={cardUrl}
                  alt="Generated Furever Share Card"
                  className="h-auto w-full object-contain"
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                  Rendering poster…
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Simulated Receipt #{receipt.id}
                </div>
                <div className="mt-2.5 space-y-1.5 text-slate-700">
                  <div className="flex justify-between">
                    <span>Shelter share (92%)</span>
                    <span className="font-bold text-emerald-800">${receipt.shelterUsd.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hosting/Ops (5%)</span>
                    <span>${receipt.platformUsd.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gateway est. (3%)</span>
                    <span>${receipt.gatewayUsd.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-1.5 font-bold">
                    <span>Share Code</span>
                    <span className="font-mono">{receipt.shareCode}</span>
                  </div>
                  <div className="pt-1 text-[10px] font-semibold text-amber-800">
                    SIMULATED FOR DEMO · Logged in LocalStorage only
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!cardUrl}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Download PNG Poster
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-amber-50"
                >
                  <Share2 className="h-4 w-4" />
                  {copied ? 'Copied Share Caption!' : 'Copy Social Share Text'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
