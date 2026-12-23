import { AlertTriangle, CheckCircle2, HandHeart, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { AbuseCheckResult } from '../types';

interface SponsorMatchCardProps {
  petName: string;
  abuseResult: AbuseCheckResult;
  onTriggerMatch: () => void;
}

export function SponsorMatchCard({
  petName,
  abuseResult,
  onTriggerMatch,
}: SponsorMatchCardProps) {
  const [matched, setMatched] = useState(false);

  const isBlocked = abuseResult.verdict === 'BLOCKED';
  const isFlagged = abuseResult.verdict === 'FLAGGED';

  function handleClick() {
    if (isBlocked) return;
    onTriggerMatch();
    setMatched(true);
    setTimeout(() => setMatched(false), 3000);
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
          <HandHeart className="h-4 w-4" />
          Sponsor-Matched Micro-Donation
        </div>
        <span className="simulated-pill">Simulated Hook</span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        When a listing passes anti-abuse checks (unique dHash + human velocity + pet gate), a
        sponsor demo pool unlocks a <strong className="text-slate-800">$1.00 bonus match</strong>{' '}
        for {petName || 'this pet'} upon a verified share.
      </p>

      {isBlocked ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Sponsor Match Paused (Risk {abuseResult.riskScore}/100):</strong> Anti-abuse
            safeguard blocked this submission so demo sponsor funds aren’t drained by spam or
            duplicates. Adjust toggles in the Anti-Abuse section below to re-enable.
          </div>
        </div>
      ) : isFlagged ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Soft Flag (Risk {abuseResult.riskScore}/100):</strong> Check warning signals
            below. Demo match allowed with manual-review tag.
          </div>
        </div>
      ) : null}

      <button
        type="button"
        disabled={isBlocked}
        onClick={handleClick}
        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
          isBlocked
            ? 'cursor-not-allowed bg-slate-200 text-slate-500'
            : matched
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-900 text-white hover:bg-slate-800'
        }`}
      >
        {matched ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            +$1.00 Simulated Sponsor Match Logged!
          </>
        ) : (
          <>
            <HandHeart className="h-4 w-4" />
            Verify Share &amp; Trigger $1.00 Sponsor Match
          </>
        )}
      </button>
    </div>
  );
}
