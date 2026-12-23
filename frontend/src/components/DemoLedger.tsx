import { Receipt, RotateCcw } from 'lucide-react';
import type { DonationReceipt } from '../types';

interface DemoLedgerProps {
  receipts: DonationReceipt[];
  onResetLedger: () => void;
}

const TYPE_LABEL = {
  share_card_unlock: 'Share Card Unlock',
  sponsor_match: 'Sponsor Match',
  direct_micro_tip: 'Micro Tip',
} as const;

export function DemoLedger({ receipts, onResetLedger }: DemoLedgerProps) {
  return (
    <section id="ledger" className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Receipt className="h-3.5 w-3.5" />
            Public Transparency Ledger
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Simulated micro-donation receipts
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Stored strictly in your browser’s <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">localStorage</code>.
            Every entry shows the exact 92% / 5% / 3% split.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetLedger}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-amber-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Ledger
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-amber-200 bg-cream-100/80 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Pet &amp; Shelter</th>
                <th className="px-4 py-3">Flow</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Shelter (92%)</th>
                <th className="px-4 py-3 text-right">Ops / Fee</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {receipts.map((r) => (
                <tr key={r.id} className="hover:bg-amber-50/40">
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-800">{r.id}</div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(r.timestampIso).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{r.petName}</div>
                    <div className="text-[11px] text-slate-500">{r.shelterName}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-700">{TYPE_LABEL[r.type]}</div>
                    <div className="text-[11px] text-slate-500">{r.goalLabel}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    ${r.grossUsd.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-teal-800">
                    ${r.shelterUsd.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    ${(r.platformUsd + r.gatewayUsd).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          r.verificationBadge === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.verificationBadge}
                      </span>
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 ring-1 ring-amber-200">
                        SIM
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
