import { HeartHandshake, ShieldCheck, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  totalRaisedUsd: number;
}

export function Navbar({ totalRaisedUsd }: NavbarProps) {
  const [open, setOpen] = useState(false);

  const links = [
    { href: '#studio', label: 'AI Studio' },
    { href: '#economics', label: 'Cost Math' },
    { href: '#safeguards', label: 'Anti-Abuse' },
    { href: '#ledger', label: 'Ledger' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/70 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm transition group-hover:bg-teal-800">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-bold text-slate-900">PawBoost AI</span>
              <span className="hidden rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-800 ring-1 ring-teal-200 sm:inline-flex">
                $0 Inference
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">PetFinder.my · AI Fur Good</p>
          </div>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-slate-600 transition hover:text-teal-700"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Demo Raised: ${totalRaisedUsd.toFixed(2)}
          </span>
          <a
            href="#studio"
            className="rounded-xl bg-coral-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-coral-600"
          >
            Analyze a Pet
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-white text-slate-700 md:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-amber-200/70 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 hover:bg-amber-50"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-2">
              <span className="text-xs font-semibold text-emerald-800">
                Simulated Raised: ${totalRaisedUsd.toFixed(2)}
              </span>
              <a
                href="#studio"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-coral-500 px-3 py-1.5 text-xs font-bold text-white"
              >
                Start Free
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
