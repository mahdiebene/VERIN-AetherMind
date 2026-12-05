import type { MerchantProfile } from '../types/verin';
import { calculateLoanSchedule, calculateVerinAssessment, formatBdt } from '../utils/scoring';
import { PortfolioImpactCharts } from './Charts';

interface PortfolioImpactProps {
  merchants: MerchantProfile[];
}

export function PortfolioImpact({ merchants }: PortfolioImpactProps) {
  const rows = merchants.map((m) => {
    const assessment = calculateVerinAssessment(m.scoringInputs);
    const schedule = calculateLoanSchedule(
      Math.min(m.loanApplication.requestedAmountBdt, Math.max(10000, assessment.recommendedLimitBdt)),
      m.loanApplication.tenorMonths,
      assessment.indicativeAprPct
    );
    // Conservative 22% quarterly turnover lift on restock-funded micro-retail inventory
    const projectedAnnualOutputLift =
      assessment.recommendedLimitBdt > 0 ? Math.round(m.scoringInputs.monthlyGrossSalesBdt * 0.18 * 12) : 0;

    return {
      merchant: m,
      assessment,
      schedule,
      projectedAnnualOutputLift,
    };
  });

  const totalFormalUnlocked = rows.reduce((sum, r) => sum + r.assessment.recommendedLimitBdt, 0);
  const totalDadonSaved = rows.reduce((sum, r) => sum + r.schedule.interestSavedVsDadonBdt, 0);
  const totalOutputLift = rows.reduce((sum, r) => sum + r.projectedAnnualOutputLift, 0);
  const womenLedCount = merchants.filter((m) => m.womenLed).length;
  const zeroCibCount = merchants.filter((m) => !m.priorFormalCredit).length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          UN SDG Target 8.10 Institutional Impact Ledger
        </h1>
        <p className="mt-0.5 text-sm text-slate-600 max-w-3xl">
          Tracking how VERIN strengthens domestic banks and MFIs to expand formal working-capital access for MFS-active, zero-CIB micro-merchants under UN SDG Target 8.10 (Indicator 8.10.2).
        </p>
      </div>

      {/* SDG 8.10 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Working Capital Eligible</p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
            {formatBdt(totalFormalUnlocked)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
            {zeroCibCount} of {merchants.length} previously zero-CIB
          </p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Projected Annual Turnover Lift</p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {formatBdt(totalOutputLift)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">18% inventory restock velocity model</p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Interest Saved vs. Dadon</p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {formatBdt(totalDadonSaved)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">Compared to 6%/mo informal credit</p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Women-Led Enterprises</p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {Math.round((womenLedCount / Math.max(1, merchants.length)) * 100)}%
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
            {womenLedCount} of {merchants.length} active dossiers
          </p>
        </div>
      </div>

      {/* SDG 8.10 Visual Analytics */}
      <PortfolioImpactCharts
        rows={rows}
        womenLedCount={womenLedCount}
        zeroCibCount={zeroCibCount}
      />

      {/* Macro Context & Table */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Enterprise-Level Economic Contribution Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Macro Benchmark: Per Bangladesh Bank NFIS, 45% of adults use MFS vs. 28.8% bank accounts—VERIN equips lenders (SDG 8.10) to underwrite cashflow-active MSMEs.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
            SDG 8.10 · Indicator 8.10.2
          </span>
        </div>

        {/* Mobile Enterprise Cards */}
        <div className="md:hidden divide-y divide-slate-200">
          {rows.map(({ merchant, assessment, schedule, projectedAnnualOutputLift }) => (
            <div key={merchant.id} className="p-4 space-y-2.5">
              <div>
                <div className="font-semibold text-sm text-slate-900">{merchant.shopName}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {merchant.ownerName} · {merchant.district} · {merchant.businessType}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500 block">Baseline Monthly Sales</span>
                  <span className="font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(merchant.scoringInputs.monthlyGrossSalesBdt)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Eligible Working Capital</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
                    {formatBdt(assessment.recommendedLimitBdt)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Est. Dadon Interest Saved</span>
                  <span className="font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(schedule.interestSavedVsDadonBdt)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Projected Annual Lift</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(projectedAnnualOutputLift)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 pl-6 pr-3">Enterprise</th>
                <th className="py-3 px-3">District</th>
                <th className="py-3 px-3 text-right">Baseline Monthly Sales</th>
                <th className="py-3 px-3 text-right">Eligible Working Capital</th>
                <th className="py-3 px-3 text-right">Est. Dadon Interest Saved</th>
                <th className="py-3 pl-3 pr-6 text-right">Projected Annual Output Lift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {rows.map(({ merchant, assessment, schedule, projectedAnnualOutputLift }) => (
                <tr key={merchant.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pl-6 pr-3">
                    <div className="font-medium text-slate-900">{merchant.shopName}</div>
                    <div className="text-xs text-slate-500">
                      {merchant.ownerName} · {merchant.businessType}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{merchant.district}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(merchant.scoringInputs.monthlyGrossSalesBdt)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                    {formatBdt(assessment.recommendedLimitBdt)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(schedule.interestSavedVsDadonBdt)}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                    {formatBdt(projectedAnnualOutputLift)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
