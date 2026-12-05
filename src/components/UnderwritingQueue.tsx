import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { MerchantProfile, ReviewStatus, RiskBand } from '../types/verin';
import { calculateVerinAssessment, formatBdt } from '../utils/scoring';
import { QueuePortfolioCharts } from './Charts';

interface UnderwritingQueueProps {
  merchants: MerchantProfile[];
  selectedMerchantId: string;
  onInspectMerchant: (merchantId: string) => void;
}

const STATUS_OPTIONS: Array<'All' | ReviewStatus> = [
  'All',
  'Pending Review',
  'Field Check',
  'Approved',
  'Declined',
];

const RISK_OPTIONS: Array<'All' | RiskBand> = ['All', 'Tier A', 'Tier B', 'Tier C', 'Tier D'];

export function UnderwritingQueue({
  merchants,
  selectedMerchantId,
  onInspectMerchant,
}: UnderwritingQueueProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ReviewStatus>('All');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskBand>('All');

  const evaluatedMerchants = useMemo(
    () =>
      merchants.map((merchant) => ({
        merchant,
        assessment: calculateVerinAssessment(merchant.scoringInputs),
      })),
    [merchants]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedMerchants.filter(({ merchant, assessment }) => {
      const matchesStatus = statusFilter === 'All' || merchant.reviewStatus === statusFilter;
      const matchesRisk = riskFilter === 'All' || assessment.riskBand === riskFilter;
      const matchesQuery =
        q === '' ||
        merchant.ownerName.toLowerCase().includes(q) ||
        merchant.ownerNameBn.toLowerCase().includes(q) ||
        merchant.shopName.toLowerCase().includes(q) ||
        merchant.shopNameBn.toLowerCase().includes(q) ||
        merchant.district.toLowerCase().includes(q) ||
        merchant.area.toLowerCase().includes(q) ||
        merchant.code.toLowerCase().includes(q) ||
        merchant.businessType.toLowerCase().includes(q);
      return matchesStatus && matchesRisk && matchesQuery;
    });
  }, [evaluatedMerchants, searchQuery, statusFilter, riskFilter]);

  const portfolioStats = useMemo(() => {
    const totalRequested = evaluatedMerchants.reduce(
      (sum, item) => sum + item.merchant.loanApplication.requestedAmountBdt,
      0
    );
    const eligibleTotal = evaluatedMerchants.reduce(
      (sum, item) => sum + item.assessment.recommendedLimitBdt,
      0
    );
    const avgScore = Math.round(
      evaluatedMerchants.reduce((sum, item) => sum + item.assessment.score, 0) /
        Math.max(1, evaluatedMerchants.length)
    );
    const anomalyFlags = evaluatedMerchants.filter(
      (item) => item.assessment.integrityStatus !== 'Verified'
    ).length;

    return { totalRequested, eligibleTotal, avgScore, anomalyFlags };
  }, [evaluatedMerchants]);

  function riskTextColor(band: RiskBand): string {
    if (band === 'Tier A') return 'text-emerald-700';
    if (band === 'Tier B') return 'text-slate-800';
    if (band === 'Tier C') return 'text-amber-700';
    return 'text-red-700';
  }

  function statusTextColor(status: ReviewStatus): string {
    if (status === 'Approved') return 'text-emerald-700';
    if (status === 'Field Check') return 'text-amber-700';
    if (status === 'Declined') return 'text-red-700';
    return 'text-slate-700';
  }

  return (
    <div className="space-y-5">
      {/* Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Micro-Merchant Underwriting Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Consent-verified Halkhata, bKash/Nagad MFS, and utility dossiers for collateral-free MSME working capital.
          </p>
        </div>
        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span>{merchants.length} active dossiers</span>
          <span aria-hidden="true">·</span>
          <span>100% zero-CIB first-time borrowers</span>
        </div>
      </div>

      {/* Flat Hairline Portfolio KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Total Requested Principal</p>
          <p className="mt-1.5 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {formatBdt(portfolioStats.totalRequested)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">Across {merchants.length} micro-enterprises</p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Model-Eligible Credit Cap</p>
          <p className="mt-1.5 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
            {formatBdt(portfolioStats.eligibleTotal)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">Cashflow-backed working capital</p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Mean Verin Score</p>
          <p className="mt-1.5 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {portfolioStats.avgScore} <span className="text-xs sm:text-sm font-normal text-slate-400">/ 900</span>
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">Calibrated to 12-mo PD%</p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Integrity / Tamper Alerts</p>
          <p className="mt-1.5 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-amber-700 whitespace-nowrap">
            {portfolioStats.anomalyFlags}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">Flagged for Benford / MFS gap</p>
        </div>
      </div>

      {/* Portfolio Score Spectrum & Tamper Audit Charts */}
      <QueuePortfolioCharts items={evaluatedMerchants} />

      {/* Filter Toolbar & High-Density Applicant Table */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="merchant-search" className="sr-only">
              Search applicants by name, shop, district, or dossier ID
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="merchant-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search merchant, shop, district, or ID..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <div
              role="group"
              aria-label="Filter by review status"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md w-full sm:w-auto"
            >
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-2 sm:py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-2">
              <label htmlFor="risk-tier-filter" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                Risk Band
              </label>
              <select
                id="risk-tier-filter"
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value as 'All' | RiskBand)}
                className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                {RISK_OPTIONS.map((band) => (
                  <option key={band} value={band}>
                    {band}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900">No merchant dossiers match your filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing the search query or selecting all review statuses and risk bands.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
                setRiskFilter('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Card Grid */}
            <div className="xl:hidden divide-y divide-slate-200 md:divide-y-0 md:grid md:grid-cols-2 md:gap-3 md:p-4 md:bg-slate-50/40">
              {filtered.map(({ merchant, assessment }) => {
                const isSelected = merchant.id === selectedMerchantId;
                return (
                  <div
                    key={merchant.id}
                    className={`p-4 space-y-3 transition-colors md:rounded-lg md:border md:border-slate-200 md:bg-white md:flex md:flex-col md:justify-between ${
                      isSelected ? 'bg-emerald-50/40 md:border-emerald-300 md:bg-emerald-50/30' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900">
                            {merchant.ownerName}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            <span className="font-mono">{merchant.code}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{merchant.shopName}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {merchant.district} · {merchant.businessType}
                            {merchant.womenLed ? ' · Women-Led' : ''}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-base font-bold tabular-nums text-slate-900">
                            {assessment.score}
                            <span className={`ml-1.5 text-xs font-semibold ${riskTextColor(assessment.riskBand)}`}>
                              {assessment.riskBand}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] tabular-nums text-slate-500">
                            PD {assessment.defaultProbabilityPct}%
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                        <div>
                          <span className="text-[11px] text-slate-500 block">Monthly Sales</span>
                          <span className="font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                            {formatBdt(merchant.scoringInputs.monthlyGrossSalesBdt)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-slate-500 block">Requested / Cap</span>
                          <span className="font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                            {formatBdt(merchant.loanApplication.requestedAmountBdt)}
                          </span>
                          <span className="block font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            Cap {formatBdt(assessment.recommendedLimitBdt)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-slate-500 block">Status</span>
                          <span className={`font-medium ${statusTextColor(merchant.reviewStatus)}`}>
                            {merchant.reviewStatus}
                          </span>
                          <span
                            className={`block text-[11px] ${
                              assessment.integrityStatus === 'Verified'
                                ? 'text-slate-500'
                                : assessment.integrityStatus === 'Review Flag'
                                ? 'text-amber-700'
                                : 'text-red-700 font-medium'
                            }`}
                          >
                            {assessment.integrityStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectMerchant(merchant.id)}
                      aria-label={`Inspect dossier for ${merchant.ownerName}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
                    >
                      <span>Inspect Credit Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 pl-5 pr-3">Applicant & Enterprise</th>
                    <th className="py-3 px-3">Location & Sector</th>
                    <th className="py-3 px-3 text-right">Monthly Sales</th>
                    <th className="py-3 px-3 text-right">Verin Score</th>
                    <th className="py-3 px-3">Risk & Integrity</th>
                    <th className="py-3 px-3 text-right">Requested / Cap</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 pl-3 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filtered.map(({ merchant, assessment }) => {
                    const isSelected = merchant.id === selectedMerchantId;
                    return (
                      <tr
                        key={merchant.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-emerald-50/40' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3 align-middle">
                          <div className="font-medium text-slate-900">{merchant.ownerName}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            <span className="font-mono">{merchant.code}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{merchant.shopName}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-middle">
                          <div className="text-slate-800">{merchant.district}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {merchant.businessType}
                            {merchant.womenLed ? ' · Women-Led' : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-middle text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {formatBdt(merchant.scoringInputs.monthlyGrossSalesBdt)}
                        </td>
                        <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap">
                          <span className="font-mono font-semibold tabular-nums text-slate-900">
                            {assessment.score}
                          </span>
                          <span className="block font-mono text-xs tabular-nums text-slate-500">
                            PD {assessment.defaultProbabilityPct}%
                          </span>
                        </td>
                        <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                          <div className={`text-xs font-semibold ${riskTextColor(assessment.riskBand)}`}>
                            {assessment.riskBand}
                          </div>
                          <div
                            className={`text-xs mt-0.5 ${
                              assessment.integrityStatus === 'Verified'
                                ? 'text-slate-500'
                                : assessment.integrityStatus === 'Review Flag'
                                ? 'text-amber-700'
                                : 'text-red-700 font-medium'
                            }`}
                          >
                            {assessment.integrityStatus}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-middle text-right font-mono tabular-nums whitespace-nowrap">
                          <div className="text-slate-900">
                            {formatBdt(merchant.loanApplication.requestedAmountBdt)}
                          </div>
                          <div className="text-xs text-slate-500">
                            Cap {formatBdt(assessment.recommendedLimitBdt)}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                          <span className={`text-xs font-medium ${statusTextColor(merchant.reviewStatus)}`}>
                            {merchant.reviewStatus}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onInspectMerchant(merchant.id)}
                            aria-label={`Inspect dossier for ${merchant.ownerName}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:text-emerald-950 hover:bg-emerald-50 rounded-md transition-colors whitespace-nowrap"
                          >
                            <span>Inspect</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
