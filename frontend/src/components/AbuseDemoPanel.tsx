import { AlertTriangle, CheckCircle2, RotateCcw, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { AbuseCheckResult } from '../types';

interface AbuseDemoPanelProps {
  abuseResult: AbuseCheckResult;
  simDuplicate: boolean;
  simBotBurst: boolean;
  simHoneypot: boolean;
  onToggleDuplicate: (v: boolean) => void;
  onToggleBotBurst: (v: boolean) => void;
  onToggleHoneypot: (v: boolean) => void;
  onResetAllSafeguards: () => void;
}

export function AbuseDemoPanel({
  abuseResult,
  simDuplicate,
  simBotBurst,
  simHoneypot,
  onToggleDuplicate,
  onToggleBotBurst,
  onToggleHoneypot,
  onResetAllSafeguards,
}: AbuseDemoPanelProps) {
  const verdictStyles =
    abuseResult.verdict === 'VERIFIED'
      ? {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
        }
      : abuseResult.verdict === 'FLAGGED'
        ? {
            bg: 'bg-amber-50 border-amber-300 text-amber-900',
            icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
          }
        : {
            bg: 'bg-rose-50 border-rose-300 text-rose-900',
            icon: <ShieldAlert className="h-6 w-6 text-rose-600" />,
          };

  return (
    <section id="safeguards" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
            <Shield className="h-3.5 w-3.5" />
            Bot &amp; Abuse Safeguard Sandbox
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
            See how spam &amp; duplicate claims are blocked
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Toggle any attack scenario below to watch PawBoost AI score risk live and automatically
            pause Sponsor-Matched Micro-Donations in the Studio above.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAllSafeguards}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-amber-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Hash History &amp; Reset
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface space-y-3 p-5 lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Judge Simulation Toggles</h3>

          {[
            {
              checked: simDuplicate,
              onChange: onToggleDuplicate,
              title: 'Simulate Duplicate Photo (dHash Match)',
              desc: 'Replays a Hamming distance 0/64 perceptual fingerprint to block double-dipping.',
            },
            {
              checked: simBotBurst,
              onChange: onToggleBotBurst,
              title: 'Simulate Bot Share-Spam Burst',
              desc: 'Triggers velocity anomaly (14 clicks in 6s, avg 420ms interval) & 60s cooldown.',
            },
            {
              checked: simHoneypot,
              onChange: onToggleHoneypot,
              title: 'Simulate Honeypot Autofill',
              desc: 'Populates the hidden trap input that automated scrapers/bots blindly fill.',
            },
          ].map((item) => (
            <label
              key={item.title}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                item.checked
                  ? 'border-rose-300 bg-rose-50/80'
                  : 'border-amber-200 bg-cream-50 hover:bg-amber-50/50'
              }`}
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.onChange(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <p className="mt-0.5 text-[11px] text-slate-600">{item.desc}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="card-surface p-5 lg:col-span-7">
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${verdictStyles.bg}`}>
            <div className="flex items-center gap-3">
              {verdictStyles.icon}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                  Current Integrity Verdict
                </div>
                <div className="font-display text-2xl font-bold">{abuseResult.verdict}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold uppercase opacity-75">Risk Score</div>
              <div className="font-mono text-2xl font-extrabold">{abuseResult.riskScore}/100</div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {abuseResult.signals.map((sig) => (
              <div
                key={sig.name}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  {sig.severity === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : sig.severity === 'warn' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div>
                    <div className="font-bold text-slate-800">{sig.name}</div>
                    <p className="mt-0.5 text-slate-600">{sig.detail}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    sig.severity === 'ok'
                      ? 'bg-emerald-100 text-emerald-800'
                      : sig.severity === 'warn'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {sig.severity === 'ok' ? 'Pass' : sig.severity === 'warn' ? 'Warn' : 'Block'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
