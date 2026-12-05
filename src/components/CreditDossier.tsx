import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import type { MerchantProfile, ReviewStatus, ScoringInputs } from '../types/verin';
import { calculateVerinAssessment, formatBdt } from '../utils/scoring';
import { IntegrityAuditCharts, ScoreArcGauge, ShapWaterfallChart } from './Charts';

interface CreditDossierProps {
  merchant: MerchantProfile;
  merchants: MerchantProfile[];
  onSelectMerchant: (merchantId: string) => void;
  onUpdateStatus: (merchantId: string, status: ReviewStatus, note: string) => void;
  onBackToQueue: () => void;
}

export function CreditDossier({
  merchant,
  merchants,
  onSelectMerchant,
  onUpdateStatus,
  onBackToQueue,
}: CreditDossierProps) {
  const [simInputs, setSimInputs] = useState<ScoringInputs>(merchant.scoringInputs);
  const [decisionNote, setDecisionNote] = useState<string>(merchant.reviewNote);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    setSimInputs(merchant.scoringInputs);
    setDecisionNote(merchant.reviewNote);
    setFeedbackBanner(null);
    // Reset local simulator/feedback only when switching to a different merchant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merchant.id]);

  const actualAssessment = calculateVerinAssessment(merchant.scoringInputs);
  const simAssessment = calculateVerinAssessment(simInputs);

  const isSimulating =
    simInputs.activeLedgerDays90 !== merchant.scoringInputs.activeLedgerDays90 ||
    simInputs.mfsSharePct !== merchant.scoringInputs.mfsSharePct ||
    simInputs.bakiRecoveryPct !== merchant.scoringInputs.bakiRecoveryPct ||
    simInputs.utilityOnTimeMonths6 !== merchant.scoringInputs.utilityOnTimeMonths6 ||
    simInputs.benfordAnomalyScore !== merchant.scoringInputs.benfordAnomalyScore;

  const scoreDelta = simAssessment.score - actualAssessment.score;

  function handleDecision(nextStatus: ReviewStatus) {
    const cleanNote =
      decisionNote.trim() ||
      `Decision updated to ${nextStatus} by underwriter on 2026-12-04.`;
    onUpdateStatus(merchant.id, nextStatus, cleanNote);
    setFeedbackBanner(`Dossier ${merchant.code} marked as ${nextStatus}.`);
  }

  return (
    <div className="space-y-3">
      {/* Top Dossier Navigation & Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToQueue}
              className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Queue</span>
            </button>

            <div className="sm:hidden flex items-center gap-1.5 min-w-0 flex-1 justify-end">
              <label htmlFor="dossier-merchant-select-mobile" className="sr-only">
                Switch Dossier
              </label>
              <select
                id="dossier-merchant-select-mobile"
                value={merchant.id}
                onChange={(e) => onSelectMerchant(e.target.value)}
                className="max-w-[190px] w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-800 focus:border-emerald-700 focus:outline-none truncate"
              >
                {merchants.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.ownerName} ({m.district})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              {merchant.ownerName}
            </h1>
            <p className="text-xs text-slate-500">
              <span className="font-mono">{merchant.code}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{merchant.shopName}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{merchant.area}, {merchant.district}</span>
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <label htmlFor="dossier-merchant-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Switch Dossier
          </label>
          <select
            id="dossier-merchant-select"
            value={merchant.id}
            onChange={(e) => onSelectMerchant(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.ownerName} ({m.district})
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-emerald-900 flex items-center justify-between"
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Score Gauge & Offer Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        <div className="col-span-2 lg:col-span-4 bg-white p-3.5 sm:p-4 flex items-center gap-3">
          <div className="w-[132px] sm:w-[144px] shrink-0">
            <ScoreArcGauge
              score={simAssessment.score}
              previousScore={isSimulating ? actualAssessment.score : undefined}
              riskBand={simAssessment.riskBand}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              {isSimulating ? 'Simulated Verin Score' : 'Verin Credit Score'}
            </p>
            {isSimulating && scoreDelta !== 0 && (
              <p
                className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                  scoreDelta > 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                Delta {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts
              </p>
            )}
            <p
              className={`mt-1 text-xs font-semibold leading-snug ${
                simAssessment.riskBand === 'Tier A'
                  ? 'text-emerald-700'
                  : simAssessment.riskBand === 'Tier C'
                  ? 'text-amber-700'
                  : simAssessment.riskBand === 'Tier D'
                  ? 'text-red-700'
                  : 'text-slate-700'
              }`}
            >
              {simAssessment.riskBand} · {simAssessment.riskLabel}
            </p>
          </div>
        </div>

        <div className="col-span-1 lg:col-span-3 bg-white p-3 sm:p-4 flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500">Recommended Credit Cap</p>
          <p className="mt-1 font-mono text-lg sm:text-xl xl:text-2xl font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
            {formatBdt(simAssessment.recommendedLimitBdt)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 font-mono tabular-nums flex flex-wrap items-center gap-x-1">
            <span className="whitespace-nowrap">
              <span className="sm:hidden">Req</span>
              <span className="hidden sm:inline">Requested</span> {formatBdt(merchant.loanApplication.requestedAmountBdt)}
            </span>
            <span className="whitespace-nowrap">· {merchant.loanApplication.tenorMonths} mo</span>
          </p>
        </div>

        <div className="col-span-1 lg:col-span-2 bg-white p-3 sm:p-4 flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500">12-Mo Default Risk</p>
          <p className="mt-1 font-mono text-lg sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {simAssessment.defaultProbabilityPct}%
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 font-mono tabular-nums">
            {simAssessment.indicativeAprPct}% APR
          </p>
        </div>

        <div className="col-span-2 lg:col-span-3 bg-white p-3.5 sm:p-4 flex flex-col justify-center">
          <p className="text-xs font-medium text-slate-500">Data Integrity Audit</p>
          <p
            className={`mt-1 text-sm font-semibold flex items-center gap-1.5 ${
              simAssessment.integrityStatus === 'Verified'
                ? 'text-emerald-700'
                : simAssessment.integrityStatus === 'Review Flag'
                ? 'text-amber-700'
                : 'text-red-700'
            }`}
          >
            {simAssessment.integrityStatus === 'Verified' ? (
              <ShieldCheck className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{simAssessment.integrityStatus}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
            {simAssessment.integritySummary}
          </p>
        </div>
      </div>

      {/* Main 2-Column Dossier Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left 7 Cols: Diverging SHAP Attribution + Integrity Visuals + Evidence */}
        <div className="xl:col-span-7 space-y-4">
          <section className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Explainable Factor Attribution (Diverging SHAP Waterfall)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Green bars push score right from baseline {simAssessment.baselineScore}; risk penalties pull left.
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                {simAssessment.baselineScore} → {simAssessment.score}
              </span>
            </div>

            <div className="mt-2.5">
              <ShapWaterfallChart
                baselineScore={simAssessment.baselineScore}
                finalScore={simAssessment.score}
                factors={simAssessment.factors}
              />
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200">
              <IntegrityAuditCharts scoringInputs={simInputs} />
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Cross-Verified Alternative Data Sources
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Third-party MFS and utility anchors used to validate self-reported Halkhata cash sales.
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {merchant.evidenceSources.map((src) => (
                <div key={src.id} className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-slate-900 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{src.provider}</span>
                      <span className="text-slate-300" aria-hidden="true">/</span>
                      <span className="font-mono text-xs text-slate-500 whitespace-nowrap">{src.accountRef}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 break-words">{src.summary}</p>
                  </div>
                  <div className="flex sm:block items-center justify-between sm:text-right shrink-0 pt-1 sm:pt-0">
                    <span
                      className={`text-xs font-semibold ${
                        src.status === 'Verified'
                          ? 'text-emerald-700'
                          : src.status === 'Mismatch'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {src.status}
                    </span>
                    <span className="block font-mono text-xs text-slate-400 sm:mt-0.5">
                      {src.verifiedDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Interactive Sensitivity Simulator + Underwriter Decision */}
        <div className="xl:col-span-5 space-y-3">
          <section className="bg-white border border-slate-200 rounded-lg p-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Stress-Test Sensitivity Simulator
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Adjust behavioral signals to audit score response live.
                </p>
              </div>
              {isSimulating && (
                <button
                  type="button"
                  onClick={() => setSimInputs(merchant.scoringInputs)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 space-y-2">
              <div>
                <div className="flex justify-between items-baseline gap-2 text-xs mb-0.5">
                  <label htmlFor="sim-days" className="font-medium text-slate-700">
                    Active Halkhata Days (90d)
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {simInputs.activeLedgerDays90} / 90 days
                  </span>
                </div>
                <input
                  id="sim-days"
                  type="range"
                  min={10}
                  max={90}
                  value={simInputs.activeLedgerDays90}
                  onChange={(e) =>
                    setSimInputs({ ...simInputs, activeLedgerDays90: Number(e.target.value) })
                  }
                  className="w-full h-6 sm:h-4 cursor-pointer accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline gap-2 text-xs mb-0.5">
                  <label htmlFor="sim-mfs" className="font-medium text-slate-700">
                    MFS Reconciled Volume Share
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {simInputs.mfsSharePct}%
                  </span>
                </div>
                <input
                  id="sim-mfs"
                  type="range"
                  min={0}
                  max={100}
                  value={simInputs.mfsSharePct}
                  onChange={(e) =>
                    setSimInputs({ ...simInputs, mfsSharePct: Number(e.target.value) })
                  }
                  className="w-full h-6 sm:h-4 cursor-pointer accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline gap-2 text-xs mb-0.5">
                  <label htmlFor="sim-baki" className="font-medium text-slate-700">
                    30-Day Baki Collection Rate
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {simInputs.bakiRecoveryPct}%
                  </span>
                </div>
                <input
                  id="sim-baki"
                  type="range"
                  min={20}
                  max={100}
                  value={simInputs.bakiRecoveryPct}
                  onChange={(e) =>
                    setSimInputs({ ...simInputs, bakiRecoveryPct: Number(e.target.value) })
                  }
                  className="w-full h-6 sm:h-4 cursor-pointer accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline gap-2 text-xs mb-0.5">
                  <label htmlFor="sim-utility" className="font-medium text-slate-700">
                    Utility Bills On-Time (Last 6 Months)
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {simInputs.utilityOnTimeMonths6} / 6 months
                  </span>
                </div>
                <input
                  id="sim-utility"
                  type="range"
                  min={0}
                  max={6}
                  value={simInputs.utilityOnTimeMonths6}
                  onChange={(e) =>
                    setSimInputs({ ...simInputs, utilityOnTimeMonths6: Number(e.target.value) })
                  }
                  className="w-full h-6 sm:h-4 cursor-pointer accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline gap-2 text-xs mb-0.5">
                  <label htmlFor="sim-anomaly" className="font-medium text-slate-700">
                    Benford / Entry-Burst Anomaly Index
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {simInputs.benfordAnomalyScore} / 100
                  </span>
                </div>
                <input
                  id="sim-anomaly"
                  type="range"
                  min={0}
                  max={100}
                  value={simInputs.benfordAnomalyScore}
                  onChange={(e) =>
                    setSimInputs({ ...simInputs, benfordAnomalyScore: Number(e.target.value) })
                  }
                  className="w-full h-6 sm:h-4 cursor-pointer accent-amber-700"
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Underwriter Credit Decision
              </h2>
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Current: <strong className="text-slate-900">{merchant.reviewStatus}</strong>
              </span>
            </div>

            <div className="text-[11px] text-slate-600 space-y-0.5">
              <p>
                <span className="text-slate-500">Product:</span> {merchant.loanApplication.partnerProduct}
              </p>
              <p>
                <span className="text-slate-500">Purpose:</span> {merchant.loanApplication.purpose}
              </p>
            </div>

            <div>
              <label htmlFor="underwriter-note" className="block text-xs font-medium text-slate-700 mb-1">
                Audit Reason Note
              </label>
              <textarea
                id="underwriter-note"
                rows={2}
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => handleDecision('Approved')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve Line</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Field Check')}
                className="px-3 py-2.5 sm:py-1.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-md transition-colors whitespace-nowrap"
              >
                Request Field Check
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Declined')}
                className="px-3 py-2.5 sm:py-1.5 text-xs font-medium text-red-800 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 rounded-md transition-colors whitespace-nowrap"
              >
                Decline
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
