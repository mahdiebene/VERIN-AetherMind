import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Grid,
  Link2,
  Printer,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { ScoreArcGauge } from './Charts';
import { VerinLogo } from './VerinLogo';

interface SlideMeta {
  number: number;
  title: string;
  rubricTag: string;
  speakerNote: string;
}

const SLIDES_META: SlideMeta[] = [
  {
    number: 1,
    title: 'Executive Summary: VERIN Problem & Solution',
    rubricTag: 'Cover · Problem + Fix',
    speakerNote:
      'Team 3 Idiots presents VERIN (Verified Rin): turning everyday micro-merchant cashflows into formal bank credit lines under Track 2.4 Fintech and UN SDG 8.10.',
  },
  {
    number: 2,
    title: 'The Problem: Why Micro-Merchants Stay Unbanked',
    rubricTag: 'Problem · 30%',
    speakerNote:
      '92.6% of Bangladesh MSMEs are micro-firms, yet only 14% of bank credit reaches them—forcing shopkeepers into 60–120% APR informal dadon.',
  },
  {
    number: 3,
    title: 'Market Size & Competitive Matrix',
    rubricTag: 'Market · 25%',
    speakerNote:
      '45% MFS adoption vs. 28.8% bank accounts creates a 2.4M digitally active merchant wedge underserved by closed wallets and manual banks.',
  },
  {
    number: 4,
    title: 'Solution & Live Prototype Preview',
    rubricTag: 'Solution · 30% + 15%',
    speakerNote:
      'Live Score 809/900 dossier visual + 4-step workflow showing how VERIN cuts approval from weeks to under 5 minutes at >80% lower bank cost.',
  },
  {
    number: 5,
    title: 'Technical Architecture (Non-Wrapper AI)',
    rubricTag: 'Tech · 15%',
    speakerNote:
      '4-stage deterministic pipeline: React PWA -> FastAPI + Postgres -> Benford/MFS Fraud Shield -> LightGBM + TreeSHAP (<50ms). Static UI only pre-Dec 11.',
  },
  {
    number: 6,
    title: 'B2B2C Business Model & Lean Canvas',
    rubricTag: 'Business · 20%',
    speakerNote:
      'Zero lending-license friction: merchants pay ৳0 while banks pay ৳45/dossier + 1.25% origination + ৳35K/mo SaaS (6.4x LTV:CAC).',
  },
  {
    number: 7,
    title: 'UN SDG 8.10 Impact & Rollout Roadmap',
    rubricTag: 'SDG 8.10 · 10%',
    speakerNote:
      'Indicator 8.10.2 & 8.10.1 impact metrics plus 3-phase execution from Dec 11–20 MVP to 75,000 shops nationwide.',
  },
];

const PROBLEM_BARS = [
  { label: 'Micro-Firms Among MSMEs', pct: '92.6%', width: '92.6%', color: 'bg-slate-800', valColor: 'text-slate-900' },
  { label: 'Need Working Capital', pct: '95.0%+', width: '95%', color: 'bg-amber-600', valColor: 'text-amber-700' },
  { label: 'Formal Bank Credit Share', pct: '14.0%', width: '14%', color: 'bg-red-600', valColor: 'text-red-700' },
];

const COMP_MATRIX = [
  { name: 'Traditional Bank', noCollat: false, antiFake: true, explainable: false, openApi: false, note: '2–4 wks · Land deed' },
  { name: 'Informal Dadon', noCollat: true, antiFake: false, explainable: false, openApi: false, note: '60–120% APR trap', bad: true },
  { name: 'bKash–City Nano', noCollat: true, antiFake: true, explainable: false, openApi: false, note: '1 wallet + 1 bank' },
  { name: 'Ledger Apps', noCollat: true, antiFake: false, explainable: false, openApi: false, note: 'Fake-sales risk' },
  { name: 'VERIN Platform', noCollat: true, antiFake: true, explainable: true, openApi: true, note: '৳0 user · Open API', highlight: true },
];

const BEFORE_AFTER = [
  { label: 'Approval Speed', before: '2–4 wks', after: '< 5 min' },
  { label: 'Collateral', before: 'Land Deed', after: '৳0 (Cashflow)' },
  { label: 'Bank File Cost', before: '৳1.8K–৳3.2K', after: '৳45 API' },
  { label: '6-Mo Interest (৳30K)', before: '৳10,800', after: '~৳1,060' },
];

const PIPELINE = [
  { step: '01 CAPTURE', title: 'React PWA', sub: '3-tap EN/বাংলা Halkhata', icon: Smartphone },
  { step: '02 INGEST', title: 'FastAPI + DB', sub: 'OCR + MFS & utility bills', icon: Link2 },
  { step: '03 VERIFY', title: 'Fraud Shield', sub: 'Benford + burst + MFS check', icon: ShieldCheck, accent: true },
  { step: '04 SCORE', title: 'LightGBM + SHAP', sub: 'PD% & 300–900 (<50ms)', icon: Cpu, accent: true },
];

function BoolCell({ ok, highlight }: { ok: boolean; highlight?: boolean }) {
  return ok ? (
    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${highlight ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
      <Check className="w-3.5 h-3.5" />
    </span>
  ) : (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400">
      <X className="w-3.5 h-3.5" />
    </span>
  );
}

function SlideFrame({
  slideNumber,
  sectionLabel,
  children,
}: {
  slideNumber: number;
  sectionLabel: string;
  children: React.ReactNode;
}) {
  return (
    <article
      data-slide-number={slideNumber}
      className="print-slide w-full max-w-[1280px] xl:aspect-[16/9] bg-white border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between px-4 sm:px-8 xl:px-10 py-5 sm:py-6 xl:py-7 xl:overflow-hidden"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 shrink-0">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-0.5 sm:gap-3 min-w-0">
          <span className="inline-flex items-center gap-2 shrink-0">
            <VerinLogo variant="mark" className="w-5 h-5 shrink-0" />
            <span className="font-display text-sm font-bold text-slate-900">VERIN</span>
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
          <span className="text-[11px] sm:text-xs font-bold uppercase text-emerald-800 leading-snug sm:truncate">{sectionLabel}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 font-mono text-xs tabular-nums text-slate-600 shrink-0">
          <span className="font-sans font-semibold text-slate-700">Team 3 Idiots</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>0{slideNumber} / 07</span>
        </div>
      </header>

      <div className="flex-1 py-4 flex flex-col justify-center min-h-0">{children}</div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] sm:text-xs text-slate-500 shrink-0">
        <span>Aethermind 2026 · Team 3 Idiots · Project VERIN · Track 2.4 Fintech</span>
        <span className="font-mono text-slate-600">MIT Open Source · UN SDG Target 8.10 (Indicator 8.10.2)</span>
      </footer>
    </article>
  );
}

function Slide1() {
  return (
    <SlideFrame slideNumber={1} sectionLabel="01 · Executive Summary">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-7 items-center h-full">
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200">
              <VerinLogo variant="full" className="w-10 h-[58px] shrink-0" />
              <div className="border-l border-slate-200 pl-3">
                <p className="font-display text-sm sm:text-base font-bold text-slate-900">
                  VERIN · Verified Rin (ঋণ)
                </p>
                <p className="text-xs font-medium text-emerald-800">
                  Alternative Credit Infrastructure
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200">
              <img src="/3-idiots-logo.svg" alt="Team 3 Idiots Logo" className="w-10 h-10 object-contain" />
              <div>
                <p className="text-[11px] font-mono uppercase text-slate-500">Team</p>
                <p className="font-display text-sm font-bold text-slate-900">3 Idiots</p>
              </div>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl xl:text-[40px] font-bold text-slate-900 leading-[1.12]">
            Turn Daily Shop Cashflows Into Formal Bank Credit.
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-lg border border-red-200 bg-red-50/50 p-3.5">
              <p className="font-mono text-xs font-bold uppercase text-red-800">Problem</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                14% bank share · 60–120% APR dadon trap
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="font-mono text-xs font-bold uppercase text-emerald-900">Solution</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                Free Halkhata + 5-min AI bank scoring
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-200">
            <div>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900">7.2M+</p>
              <p className="text-xs text-slate-600">MSMEs (~34% GDP)</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-emerald-700">$2.8B</p>
              <p className="text-xs text-slate-600">Credit Gap (IFC)</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-red-700">14%</p>
              <p className="text-xs text-slate-600">Formal Micro-Share</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900">300–900</p>
              <p className="text-xs text-slate-600">Verin Score</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 h-60 sm:h-72 lg:h-[400px] xl:h-[490px] rounded-xl overflow-hidden border border-slate-200 relative bg-slate-900">
          <img
            src="/deck/mudi-dokan.jpg"
            alt="Bangladeshi mudi dokan neighborhood shopkeeper"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.88) 100%)' }}
          />
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-slate-900/85 text-[11px] font-mono text-slate-100 border border-white/20">
            AI-Generated Visual · Pollinations.ai
          </span>
          <div className="absolute bottom-4 left-4 right-4 space-y-2 text-white">
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded bg-emerald-700 font-semibold">Track 2.4 Fintech</span>
              <span className="px-2.5 py-1 rounded bg-white/15 border border-white/25">UN SDG 8.10</span>
              <span className="px-2.5 py-1 rounded bg-white/15 border border-white/25">B2B2C</span>
            </div>
            <p className="text-sm font-medium text-slate-100">
              Free EN/বাংলা Digital Halkhata · Bank Underwriting API
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide2() {
  return (
    <SlideFrame slideNumber={2} sectionLabel="02 · The Problem (30% Rubric)">
      <div className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl xl:text-[32px] font-bold leading-tight text-slate-900">
          86% of Bank Credit Skips Small Shopkeepers
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          {/* Left: Visual Photo + Cost Shock Comparison */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="h-52 sm:h-60 xl:h-[260px] rounded-xl overflow-hidden border border-slate-200 relative bg-slate-900">
              <img
                src="/deck/paper-khata.jpg"
                alt="Paper khata ledger and mobile phone on shop counter"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.08) 35%, rgba(15,23,42,0.88) 100%)' }}
              />
              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-slate-900/85 text-[11px] font-mono text-slate-100 border border-white/20">
                AI-Generated Visual · Pollinations.ai
              </span>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="font-mono text-xs text-amber-300 font-bold">STATUS QUO</p>
                <p className="text-base font-bold">Cash &amp; bKash invisible to banks</p>
              </div>
            </div>

            {/* 6-Month Interest Cost Shock Visual */}
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-2.5">
              <div className="flex flex-wrap justify-between items-baseline gap-2">
                <span className="font-mono text-xs font-bold uppercase text-red-900">
                  Cost on ৳30,000 Restock (6 Mo)
                </span>
                <span className="font-mono text-xs font-bold text-emerald-800 whitespace-nowrap">90% Cost Saved</span>
              </div>
              <div className="space-y-2 text-xs font-semibold">
                <div className="space-y-1">
                  <div className="flex justify-between items-baseline gap-3 text-red-900">
                    <span>Informal Dadon (72% APR)</span>
                    <span className="font-mono whitespace-nowrap shrink-0">৳10,800 interest</span>
                  </div>
                  <div className="h-3 bg-red-100 rounded-sm overflow-hidden">
                    <div className="h-full bg-red-600 w-full" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-baseline gap-3 text-emerald-900">
                    <span>Bank Line via VERIN (12% APR)</span>
                    <span className="font-mono whitespace-nowrap shrink-0">৳1,059 interest</span>
                  </div>
                  <div className="h-3 bg-emerald-100 rounded-sm overflow-hidden">
                    <div className="h-full bg-emerald-700 w-[10%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Visual Credit Gap Chart + 3 Short Chips */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Bangladesh MSME Financing Gap ($2.8B · IFC)
                </h3>
                <span className="font-mono text-xs text-slate-500">LightCastle / SME Foundation</span>
              </div>
              {PROBLEM_BARS.map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex justify-between gap-2 text-xs sm:text-sm font-semibold">
                    <span className="text-slate-800">{bar.label}</span>
                    <span className={`font-mono font-bold tabular-nums whitespace-nowrap ${bar.valColor}`}>{bar.pct}</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 rounded-sm overflow-hidden">
                    <div className={`h-full ${bar.color}`} style={{ width: bar.width }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs font-bold text-emerald-800">01 · INVISIBLE</p>
                <p className="mt-1.5 text-base font-bold text-slate-900">Paper Khatas</p>
                <p className="mt-1 text-xs text-slate-700">Cashflow unverified by banks</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs font-bold text-amber-800">02 · EXCLUDED</p>
                <p className="mt-1.5 text-base font-bold text-slate-900">Zero Collateral</p>
                <p className="mt-1 text-xs text-slate-700">No land deeds or CIB file</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs font-bold text-red-800">03 · COSTLY</p>
                <p className="mt-1.5 text-base font-bold text-slate-900">৳1.8K–৳3.2K</p>
                <p className="mt-1 text-xs text-slate-700">Manual field check per file</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide3() {
  return (
    <SlideFrame slideNumber={3} sectionLabel="03 · Market & Competition (25% Rubric)">
      <div className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl xl:text-[32px] font-bold leading-tight text-slate-900">
          45% Mobile Money Penetration Unlocks 2.4M Merchants
        </h2>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          {/* Left: Visual NFIS Bars + TAM/SAM/SOM */}
          <div className="xl:col-span-5 flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <p className="font-mono text-xs font-bold uppercase text-slate-600">
                Bangladesh Bank NFIS · Adult Access Gap
              </p>
              {[
                { label: 'Women MSME Digital Demand', pct: '83.0%', w: '83%', cls: 'bg-emerald-700', txt: 'text-emerald-800' },
                { label: 'MFS Mobile Accounts (8.10.2)', pct: '45.0%', w: '45%', cls: 'bg-emerald-600', txt: 'text-emerald-700' },
                { label: 'Traditional Bank Accounts', pct: '28.8%', w: '28.8%', cls: 'bg-slate-600', txt: 'text-slate-700' },
                { label: 'Women MSMEs Funded Today', pct: '<10%', w: '10%', cls: 'bg-red-600', txt: 'text-red-700' },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs font-semibold">
                    <span className="text-slate-800">{item.label}</span>
                    <span className={`font-mono font-bold whitespace-nowrap ${item.txt}`}>{item.pct}</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-sm overflow-hidden">
                    <div className={`h-full ${item.cls}`} style={{ width: item.w }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              <div className="rounded-lg border border-slate-200 p-2.5 sm:p-3">
                <p className="font-mono text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap">TAM</p>
                <p className="font-mono text-base sm:text-lg font-bold text-slate-900">7.2M+</p>
                <p className="text-[11px] sm:text-xs text-slate-600">All MSMEs</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5 sm:p-3">
                <p className="font-mono text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap">SAM</p>
                <p className="font-mono text-base sm:text-lg font-bold text-slate-900">2.4M</p>
                <p className="text-[11px] sm:text-xs text-slate-600">MFS-Active</p>
              </div>
              <div className="rounded-lg border border-emerald-300 bg-emerald-50/60 p-2.5 sm:p-3">
                <p className="font-mono text-[10px] sm:text-[11px] font-bold text-emerald-800 whitespace-nowrap">SOM (Yr 2)</p>
                <p className="font-mono text-base sm:text-lg font-bold text-emerald-800">75K</p>
                <p className="text-[11px] sm:text-xs text-slate-700">Target Shops</p>
              </div>
            </div>
          </div>

          {/* Right: Clean Icon Checkmark Matrix */}
          <div className="xl:col-span-7 rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-center min-w-0">
            <p className="font-mono text-xs font-bold uppercase text-slate-600 mb-3">
              Competitive Matrix · Why Open Multi-Bank Wins
            </p>

            {/* Mobile Card Stack (Zero Horizontal Scroll) */}
            <div className="md:hidden print:hidden space-y-2.5">
              {COMP_MATRIX.map((r) => (
                <div
                  key={r.name}
                  className={`rounded-lg border p-3 space-y-2 ${
                    r.highlight ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className={`text-sm font-bold ${r.highlight ? 'text-emerald-950' : 'text-slate-900'}`}>
                      {r.name}
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        r.bad ? 'text-red-700' : r.highlight ? 'text-emerald-900' : 'text-slate-600'
                      }`}
                    >
                      {r.note}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-700">
                    {[
                      { lbl: 'Zero Collat.', ok: r.noCollat },
                      { lbl: 'Anti-Fake', ok: r.antiFake },
                      { lbl: 'SHAP Explain', ok: r.explainable },
                      { lbl: 'Open API', ok: r.openApi },
                    ].map((cap) => (
                      <div key={cap.lbl} className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center justify-center w-4 h-4 rounded-full shrink-0 ${
                            cap.ok
                              ? r.highlight
                                ? 'bg-emerald-700 text-white'
                                : 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {cap.ok ? <Check className="w-2.5 h-2.5" /> : <X className="w-2.5 h-2.5" />}
                        </span>
                        <span className={cap.ok ? 'font-medium text-slate-800' : 'text-slate-400'}>
                          {cap.lbl}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet, Desktop & Print Table */}
            <div className="hidden md:block print:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs text-slate-600">
                    <th className="py-2 pr-2 font-semibold">Option</th>
                    <th className="py-2 px-2 text-center font-semibold">Zero Collat.</th>
                    <th className="py-2 px-2 text-center font-semibold">Anti-Fake</th>
                    <th className="py-2 px-2 text-center font-semibold">SHAP Explain</th>
                    <th className="py-2 px-2 text-center font-semibold">Open API</th>
                    <th className="py-2 pl-2 font-semibold">Limitation / Edge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {COMP_MATRIX.map((r) => (
                    <tr key={r.name} className={r.highlight ? 'bg-emerald-50/70' : ''}>
                      <td className={`py-3 pr-2 font-bold whitespace-nowrap ${r.highlight ? 'text-emerald-950' : 'text-slate-900'}`}>
                        {r.name}
                      </td>
                      <td className="py-3 px-2 text-center"><BoolCell ok={r.noCollat} highlight={r.highlight} /></td>
                      <td className="py-3 px-2 text-center"><BoolCell ok={r.antiFake} highlight={r.highlight} /></td>
                      <td className="py-3 px-2 text-center"><BoolCell ok={r.explainable} highlight={r.highlight} /></td>
                      <td className="py-3 px-2 text-center"><BoolCell ok={r.openApi} highlight={r.highlight} /></td>
                      <td className={`py-3 pl-2 text-xs font-medium whitespace-nowrap ${r.bad ? 'text-red-700' : r.highlight ? 'text-emerald-900 font-bold' : 'text-slate-600'}`}>
                        {r.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide4() {
  return (
    <SlideFrame slideNumber={4} sectionLabel="04 · Solution & Live Prototype (30% + 15% Rubric)">
      <div className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl xl:text-[32px] font-bold leading-tight text-slate-900">
          3-Tap Halkhata to 5-Minute Bank Approval
        </h2>

        {/* Visual 4-Step Product Loop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { num: '01', title: '3-Tap Halkhata', sub: 'Free EN/বাংলা sales log', icon: Smartphone },
            { num: '02', title: 'MFS + Bill Sync', sub: 'bKash, Nagad & DESCO', icon: Link2 },
            { num: '03', title: 'Verin Score', sub: '300–900 + Benford check', icon: ShieldCheck, em: true },
            { num: '04', title: 'Bank Credit Line', sub: '৳15K–৳50K in <5 min', icon: Building2, em: true },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                  s.em ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${s.em ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{s.num} · {s.title}</p>
                  <p className="text-xs text-slate-600">{s.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          {/* Left: Live Vector UI Prototype Preview */}
          <div className="lg:col-span-7 rounded-xl border border-slate-300 bg-white p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono text-xs text-slate-500">LIVE PROTOTYPE · BANK DOSSIER</p>
                <p className="text-sm sm:text-base font-bold text-slate-900">Md. Abdur Rahim (Mirpur Mudi Dokan)</p>
              </div>
              <span className="px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-xs font-bold text-emerald-800 whitespace-nowrap">
                Eligible ৳54,000 · Clean
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5 flex flex-col items-center sm:border-r border-slate-200 sm:pr-4">
                <div className="w-[180px]">
                  <ScoreArcGauge score={809} riskBand="Tier A" />
                </div>
                <p className="mt-1 font-mono text-xs font-bold text-emerald-800 whitespace-nowrap">
                  12-Mo PD: 2.3% · 10.5% APR
                </p>
              </div>

              <div className="sm:col-span-7 space-y-2.5 text-xs">
                {[
                  { k: 'Halkhata Consistency (86/90d)', v: '+76', w: '88%' },
                  { k: 'Baki Collection (91%)', v: '+56', w: '68%' },
                  { k: 'Utility Punctuality (6/6)', v: '+55', w: '66%' },
                  { k: 'MFS Velocity & Turnover', v: '+64', w: '76%' },
                ].map((f) => (
                  <div key={f.k} className="space-y-1">
                    <div className="flex justify-between gap-2 font-semibold text-slate-800">
                      <span>{f.k}</span>
                      <span className="font-mono text-emerald-700 whitespace-nowrap shrink-0">{f.v} pts</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                      <div className="h-full bg-emerald-700" style={{ width: f.w }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Bold Before -> After Value Delta */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col justify-between gap-3">
            <p className="font-mono text-xs font-bold uppercase text-slate-600">
              Before vs. With VERIN
            </p>
            <div className="space-y-3 my-auto">
              {BEFORE_AFTER.map((row) => (
                <div key={row.label} className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">{row.label}</span>
                  <div className="flex items-center gap-2 font-mono text-xs sm:text-sm whitespace-nowrap">
                    <span className="text-red-700 line-through text-xs">{row.before}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold text-emerald-800">{row.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide5() {
  return (
    <SlideFrame slideNumber={5} sectionLabel="05 · Technical Architecture (15% Rubric)">
      <div className="space-y-4 sm:space-y-5">
        <h2 className="font-display text-xl sm:text-2xl xl:text-[32px] font-bold leading-tight text-slate-900">
          Tabular ML &amp; Anti-Fraud Math — Zero Prompt Wrappers
        </h2>

        {/* Visual Flow Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {PIPELINE.map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.step}
                className={`rounded-xl border p-4 sm:p-5 space-y-2.5 ${
                  node.accent ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-800">{node.step}</span>
                  <Icon className={`w-5 h-5 ${node.accent ? 'text-emerald-700' : 'text-slate-600'}`} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{node.title}</h3>
                <p className="text-xs sm:text-sm text-slate-700">{node.sub}</p>
              </div>
            );
          })}
        </div>

        {/* 3 Crisp Pillars + Stack Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="font-mono text-xs font-bold text-amber-800">FAKE-SALES DEFENSE</p>
            <p className="mt-1 text-base font-bold text-slate-900">Benford&apos;s Law + Burst Audit</p>
            <p className="mt-1 text-xs text-slate-700">Auto-flags inflated round-sum ledgers vs. MFS receipts.</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="font-mono text-xs font-bold text-emerald-800">EXPLAINABLE AI</p>
            <p className="mt-1 text-base font-bold text-slate-900">24-Feature LightGBM + SHAP</p>
            <p className="mt-1 text-xs text-slate-700">Reproducible PD% &amp; reason codes in &lt;50ms.</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="font-mono text-xs font-bold text-slate-600">RECEIPT OCR</p>
            <p className="mt-1 text-base font-bold text-slate-900">PaddleOCR (Bangla + EN)</p>
            <p className="mt-1 text-xs text-slate-700">Parses DESCO/DPDC bills &amp; paper khata photos.</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-mono font-semibold text-slate-800">
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200">React 19 + TS</span>
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200">FastAPI</span>
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200">PostgreSQL</span>
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200">LightGBM + SHAP</span>
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200">PaddleOCR</span>
          </div>
          <span className="font-semibold text-emerald-900">
            §5.3 Compliant: Static UI only pre-Dec 11 · Full backend built Dec 11–20
          </span>
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide6() {
  return (
    <SlideFrame slideNumber={6} sectionLabel="06 · Business Model & Lean Canvas (20% Rubric)">
      <div className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl xl:text-[32px] font-bold leading-tight text-slate-900">
          Merchants Pay ৳0 · Banks Fund 6.4x LTV:CAC
        </h2>

        {/* Visual B2B2C Economics & LTV:CAC Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <p className="font-mono text-xs font-bold uppercase text-emerald-900">
              B2B2C Revenue Engine (Paid by Banks &amp; MFIs)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
              <div className="rounded-lg bg-white border border-emerald-200 p-3.5">
                <p className="font-mono text-2xl font-bold text-slate-900">৳45</p>
                <p className="text-xs font-semibold text-slate-700 mt-1">Per Scored Dossier API</p>
              </div>
              <div className="rounded-lg bg-white border border-emerald-200 p-3.5">
                <p className="font-mono text-2xl font-bold text-emerald-800">1.25%</p>
                <p className="text-xs font-semibold text-slate-700 mt-1">Origination (৳375 / ৳30K)</p>
              </div>
              <div className="rounded-lg bg-white border border-emerald-200 p-3.5">
                <p className="font-mono text-2xl font-bold text-slate-900">৳35K</p>
                <p className="text-xs font-semibold text-slate-700 mt-1">Monthly Console SaaS</p>
              </div>
            </div>
            <p className="text-xs font-medium text-slate-700">
              Replaces ৳1,800–৳3,200 manual field-officer cost per file (&gt;80% lender savings).
            </p>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex justify-between items-baseline gap-2">
              <p className="font-mono text-xs font-bold uppercase text-slate-600">Unit Economics</p>
              <span className="font-mono text-lg sm:text-xl font-bold text-emerald-700 whitespace-nowrap">6.4x LTV:CAC</span>
            </div>
            <div className="space-y-2.5 text-xs font-semibold">
              <div className="space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-700">Yr-1 Revenue / Funded Merchant (1.8x)</span>
                  <span className="font-mono text-emerald-800 whitespace-nowrap">৳765</span>
                </div>
                <div className="h-3.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-emerald-700 w-full" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-700">Organic Merchant CAC</span>
                  <span className="font-mono text-slate-900 whitespace-nowrap">৳120</span>
                </div>
                <div className="h-3.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div className="h-full bg-slate-800 w-[16%]" />
                </div>
              </div>
            </div>
            <p className="text-xs font-semibold text-slate-800 pt-1 border-t border-slate-200">
              Break-even: <span className="font-mono text-emerald-800">2 banks + ~1,050 loans/mo</span> (~৳4.5L burn)
            </p>
          </div>
        </div>

        {/* Clean 4-Card Lean Canvas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[
            { k: 'PAYERS (B2B)', v: 'Commercial Banks & MRA MFIs' },
            { k: 'USERS (B2C)', v: 'Mudi Dokans, Vendors & Tailors' },
            { k: 'GROWTH LOOP', v: 'Bank Agents + FMCG Distributors' },
            { k: 'REGULATORY MOAT', v: 'Zero Balance-Sheet Lending (BFIU Safe)' },
          ].map((c) => (
            <div key={c.k} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="font-mono text-[11px] font-bold text-emerald-800">{c.k}</p>
              <p className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">{c.v}</p>
            </div>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}

function Slide7() {
  return (
    <SlideFrame slideNumber={7} sectionLabel="07 · UN SDG 8.10 Impact & Roadmap (10% Rubric)">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch h-full">
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 font-mono text-xs font-bold text-emerald-800">
              UN SDG Target 8.10 · Indicators 8.10.2 &amp; 8.10.1
            </span>
            <h2 className="mt-2 font-display text-xl sm:text-2xl xl:text-[30px] font-bold leading-tight text-slate-900">
              Turning 45% Mobile Money Into Formal Bank Credit
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Equips domestic lenders to reach unbanked merchants without physical branch costs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { val: '≥ 85%', lbl: 'First-time zero-CIB borrowers', accent: true },
              { val: '+18–25%', lbl: '90-day shop turnover lift' },
              { val: '৳6,000+', lbl: 'Saved per ৳30K loan vs. dadon' },
              { val: '≥ 97.5%', lbl: 'Target 90-day repayment rate', accent: true },
            ].map((k) => (
              <div
                key={k.lbl}
                className={`rounded-xl border p-4 ${
                  k.accent ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'
                }`}
              >
                <p className={`font-mono text-2xl font-bold ${k.accent ? 'text-emerald-800' : 'text-slate-900'}`}>
                  {k.val}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-700">{k.lbl}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <p className="font-mono font-bold text-emerald-800">DEC 11–20</p>
              <p className="font-bold text-slate-900 mt-0.5">Live ML + OCR MVP</p>
            </div>
            <div>
              <p className="font-mono font-bold text-slate-600">Q1–Q2 2027</p>
              <p className="font-bold text-slate-900 mt-0.5">500 Dhaka Shops Pilot</p>
            </div>
            <div>
              <p className="font-mono font-bold text-slate-600">2027–2028</p>
              <p className="font-bold text-slate-900 mt-0.5">75,000 Shops Scale</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 h-60 sm:h-72 lg:h-[400px] xl:h-[490px] rounded-xl overflow-hidden border border-slate-200 relative bg-slate-900">
          <img
            src="/deck/dhaka-scale.jpg"
            alt="Dhaka markets and commercial banking district skyline"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.12) 25%, rgba(15,23,42,0.9) 100%)' }}
          />
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-slate-900/85 text-[11px] font-mono text-slate-100 border border-white/20">
            AI-Generated Visual · Pollinations.ai
          </span>
          <div className="absolute bottom-5 left-5 right-5 text-white space-y-2">
            <p className="font-mono text-xs text-emerald-300 font-bold">TEAM 3 IDIOTS · PROJECT VERIN</p>
            <p className="text-xl font-bold leading-snug">
              Closing Bangladesh&apos;s $2.8B Micro-Merchant Credit Gap
            </p>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}

export function PitchDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewAll, setViewAll] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const slides = [
    <Slide1 key={1} />,
    <Slide2 key={2} />,
    <Slide3 key={3} />,
    <Slide4 key={4} />,
    <Slide5 key={5} />,
    <Slide6 key={6} />,
    <Slide7 key={7} />,
  ];

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (viewAll) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewAll, slides.length]);

  const currentMeta = SLIDES_META[activeIndex];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="no-print min-h-14 sm:min-h-16 bg-white border-b border-slate-200 px-3 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4 sm:sticky sm:top-0 z-30">
        <div className="flex items-center gap-4 min-w-0">
          <a
            href="/"
            className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="sm:hidden">Back to App</span>
            <span className="hidden sm:inline">Back to VERIN Prototype</span>
          </a>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
          <span className="text-sm font-semibold text-slate-900 truncate hidden sm:inline">
            Aethermind 2026 Round 1 Pitch Deck (7 Slides)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setViewAll((v) => !v)}
            className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap"
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="sm:hidden">{viewAll ? '1 Slide' : 'All 7'}</span>
            <span className="hidden sm:inline">{viewAll ? 'Single Slide' : 'All 7 Slides'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="sm:hidden">{showNotes ? 'Hide' : 'Notes'}</span>
            <span className="hidden sm:inline">{showNotes ? 'Hide Notes' : 'Pitch Notes'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="sm:hidden">Save PDF</span>
            <span className="hidden sm:inline">Print / Save 7-Page PDF</span>
          </button>
        </div>
      </header>

      <main className="no-print px-3.5 sm:px-8 py-5 sm:py-8 flex flex-col items-center gap-4 sm:gap-6 overflow-x-hidden">
        {!viewAll ? (
          <>
            <nav
              aria-label="Slide selector"
              className="w-full max-w-[1280px] flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-md w-full sm:w-auto">
                {SLIDES_META.map((meta, idx) => (
                  <button
                    key={meta.number}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded transition-colors duration-100 whitespace-nowrap ${
                      activeIndex === idx
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    0{meta.number} · {meta.rubricTag.split(' · ')[0]}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  disabled={activeIndex === 0}
                  aria-label="Previous slide"
                  className="p-2 bg-white border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs tabular-nums text-slate-600 px-1">
                  {activeIndex + 1} / {slides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1))}
                  disabled={activeIndex === slides.length - 1}
                  aria-label="Next slide"
                  className="p-2 bg-white border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </nav>

            <div className="w-full max-w-[1280px] flex flex-col items-center">
              {slides[activeIndex]}
            </div>

            {showNotes && (
              <section className="w-full max-w-[1280px] bg-white border border-slate-200 rounded-lg p-4 sm:p-5">
                <p className="text-xs font-semibold text-slate-500">
                  Speaker Note · Slide 0{currentMeta.number} ({currentMeta.rubricTag})
                </p>
                <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                  {currentMeta.speakerNote}
                </p>
              </section>
            )}
          </>
        ) : (
          <div className="w-full max-w-[1280px] flex flex-col gap-6 sm:gap-8">
            {slides.map((slide, idx) => (
              <div key={idx} className="w-full flex flex-col items-center">
                {slide}
              </div>
            ))}
          </div>
        )}
      </main>

      <div className="hidden print:block">
        {slides.map((slide, idx) => (
          <div key={idx}>{slide}</div>
        ))}
      </div>
    </div>
  );
}
