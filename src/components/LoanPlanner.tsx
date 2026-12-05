import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { LanguageMode, MerchantProfile } from '../types/verin';
import { calculateLoanSchedule, calculateVerinAssessment, formatBdt } from '../utils/scoring';
import { LoanComparisonCharts } from './Charts';

interface LoanPlannerProps {
  merchant: MerchantProfile;
  language: LanguageMode;
  onSubmitApplication: (
    merchantId: string,
    requestedAmountBdt: number,
    tenorMonths: number,
    purpose: string
  ) => void;
}

const TENOR_OPTIONS = [3, 6, 9, 12];

export function LoanPlanner({
  merchant,
  language,
  onSubmitApplication,
}: LoanPlannerProps) {
  const isBn = language === 'bn';
  const assessment = calculateVerinAssessment(merchant.scoringInputs);
  const isEligible = assessment.recommendedLimitBdt > 0;
  const maxEligible = assessment.recommendedLimitBdt;
  const minSlider = isEligible ? Math.min(5000, maxEligible) : 0;

  const [principal, setPrincipal] = useState<number>(() =>
    isEligible
      ? Math.max(minSlider, Math.min(merchant.loanApplication.requestedAmountBdt, maxEligible))
      : 0
  );
  const [tenorMonths, setTenorMonths] = useState<number>(merchant.loanApplication.tenorMonths);
  const [purpose, setPurpose] = useState<string>(merchant.loanApplication.purpose);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    setPrincipal(
      isEligible
        ? Math.max(minSlider, Math.min(merchant.loanApplication.requestedAmountBdt, maxEligible))
        : 0
    );
    setTenorMonths(merchant.loanApplication.tenorMonths);
    setPurpose(merchant.loanApplication.purpose);
    setValidationError(null);
    setSubmittedMessage(null);
    // Reset local form/confirmation when switching active merchant or eligibility cap
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merchant.id, assessment.recommendedLimitBdt]);

  const schedule = calculateLoanSchedule(principal, tenorMonths, assessment.indicativeAprPct);

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!isEligible || principal <= 0) {
      setValidationError(
        isBn
          ? 'বর্তমান স্কোর অনুযায়ী ঋণ সীমা ৳ ০। আগে হালখাতা ও বিল নিয়মিত করে স্কোর বাড়ান।'
          : 'Your current Verin-eligible limit is ৳ 0 (Tier D). Follow your coaching steps to unlock credit.'
      );
      return;
    }
    if (!purpose.trim()) {
      setValidationError(
        isBn
          ? 'ঋণের উদ্দেশ্য লিখুন (যেমন: পাইকারি চাল ও তেল ক্রয়)।'
          : 'Please describe how you will use this working capital.'
      );
      return;
    }
    setValidationError(null);
    onSubmitApplication(merchant.id, principal, tenorMonths, purpose.trim());
    setSubmittedMessage(
      assessment.integrityStatus === 'Anomaly Alert'
        ? isBn
          ? `আপনার ${formatBdt(principal)} আবেদন হালনাগাদ হয়েছে, তবে তথ্য যাচাইয়ের জন্য ফিল্ড চেক তালিকায় রয়েছে।`
          : `Application updated for ${formatBdt(principal)} (${tenorMonths} months) — routed to Field Check pending receipt verification.`
        : isBn
        ? `আপনার ${formatBdt(principal)} ঋণের আবেদন অংশীদার ব্যাংকের যাচাই তালিকায় পাঠানো হয়েছে।`
        : `Working-capital dossier for ${formatBdt(principal)} (${tenorMonths} months) sent to the Bank Underwriting Queue.`
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {isBn ? 'জামানতবিহীন চলতি মূলধন ঋণ পরিকল্পনা' : 'Collateral-Free Working Capital Planner'}
        </h1>
        <p className="mt-0.5 text-sm text-slate-600 max-w-3xl">
          {isBn
            ? 'কোনো লুকানো চার্জ নেই। কিস্তির হিসাব দেখুন এবং মহাজনী দাদনের সাথে খরচ তুলনা করুন।'
            : 'Transparent monthly installment schedule backed by licensed partner banks, compared against informal dadon rates.'}
        </p>
      </div>

      {submittedMessage && (
        <div
          role="status"
          className="px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-md text-xs sm:text-sm text-emerald-900 flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{submittedMessage}</span>
        </div>
      )}

      {!isEligible ? (
        <div
          role="status"
          className="px-4 py-2.5 bg-red-50 border border-red-200 rounded-md text-xs sm:text-sm text-red-900"
        >
          {isBn
            ? 'বর্তমান স্কোর Tier D হওয়ায় ঋণ সীমা ৳ ০। ডিজিটাল হালখাতায় নিয়মিত বিক্রি ও বিদ্যুৎ বিল যুক্ত করে স্কোর ৫৪০-এর উপরে তুলুন।'
            : 'Current Tier D eligibility is ৳ 0. Log regular Halkhata sales and utility receipts to raise your Verin Score above 540 before applying.'}
        </div>
      ) : assessment.integrityStatus !== 'Verified' ? (
        <div
          role="status"
          className="px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-md text-xs sm:text-sm text-amber-900"
        >
          {isBn
            ? 'সতর্কতা: আপনার হিসাবে তথ্য-অসঙ্গতি ফ্ল্যাগ রয়েছে—আবেদন করলে তা সরাসরি ব্যাংক ফিল্ড চেকে যাবে।'
            : `Integrity Notice (${assessment.integrityStatus}): Submitted dossiers remain routed for Field Check until supplier memos or MFS receipts reconcile.`}
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 7 Cols: Interactive Controls & Application Form */}
        <form
          onSubmit={handleApply}
          noValidate
          className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {isBn ? 'ঋণের পরিমাণ ও মেয়াদ' : 'Configure Loan Request'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isBn ? 'সর্বোচ্চ অনুমোদিত সীমা' : 'Verin-eligible limit'}:{' '}
                <span className="font-mono text-slate-900 whitespace-nowrap">{formatBdt(assessment.recommendedLimitBdt)}</span>
              </p>
            </div>
            <span className="font-mono text-xs text-emerald-700 font-medium whitespace-nowrap shrink-0">
              {assessment.indicativeAprPct}% APR · {assessment.riskBand}
            </span>
          </div>

          <div>
            <div className="flex justify-between items-baseline gap-2 mb-2">
              <label htmlFor="loan-principal-slider" className="text-xs font-medium text-slate-700">
                {isBn ? 'প্রয়োজনীয় ঋণের পরিমাণ' : 'Requested Working Capital'}
              </label>
              <span className="font-mono text-xl sm:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                {formatBdt(principal)}
              </span>
            </div>
            <input
              id="loan-principal-slider"
              type="range"
              min={minSlider}
              max={maxEligible}
              step={1000}
              disabled={!isEligible}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full h-7 sm:h-4 cursor-pointer accent-emerald-700 disabled:opacity-40"
            />
            <div className="flex justify-between font-mono text-xs text-slate-400 mt-1 tabular-nums">
              <span>{formatBdt(minSlider)}</span>
              <span>{formatBdt(maxEligible)}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">
              {isBn ? 'পরিশোধের মেয়াদ (মাস)' : 'Repayment Tenor'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TENOR_OPTIONS.map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setTenorMonths(months)}
                  className={`py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    tenorMonths === months
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {months} {isBn ? 'মাস' : 'months'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="loan-purpose-input" className="block text-xs font-medium text-slate-700 mb-1.5">
              {isBn ? 'ঋণের ব্যবহার / উদ্দেশ্য' : 'Working Capital Purpose'}
            </label>
            <input
              id="loan-purpose-input"
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={isBn ? 'যেমন: দোকানের পাইকারি মালামাল ক্রয়' : 'e.g. Wholesale rice & oil restock'}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
            />
            {validationError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {validationError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isEligible}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed rounded-md transition-colors text-center leading-snug"
          >
            {isBn
              ? 'অংশীদার ব্যাংকে ডসিয়ার পাঠান'
              : 'Submit Consent-Signed Dossier to Partner Bank'}
          </button>
        </form>

        {/* Right 5 Cols: Transparent Repayment & Informal Dadon Comparison */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-3.5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? 'কিস্তি ও সাশ্রয় হিসাব' : 'Transparent Repayment Summary'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {merchant.loanApplication.partnerProduct}
            </p>
          </div>

          <dl className="divide-y divide-slate-200 text-sm">
            <div className="py-2 flex justify-between gap-3">
              <dt className="text-slate-600">{isBn ? 'মাসিক কিস্তি (EMI)' : 'Monthly Installment'}</dt>
              <dd className="font-mono text-lg font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                {formatBdt(schedule.monthlyInstallmentBdt)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <dt className="text-slate-600">{isBn ? 'মোট আসল' : 'Disbursed Principal'}</dt>
              <dd className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                {formatBdt(schedule.principalBdt)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <dt className="text-slate-600">
                {isBn ? 'মোট সুদ' : `Total Bank Interest (${schedule.annualRatePct}% APR)`}
              </dt>
              <dd className="font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                {formatBdt(schedule.totalInterestBdt)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-3">
              <dt className="text-slate-600">{isBn ? 'মোট পরিশোধযোগ্য' : 'Total Payable'}</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                {formatBdt(schedule.totalPayableBdt)}
              </dd>
            </div>
          </dl>

          <div className="pt-3 border-t border-slate-200 space-y-1.5">
            <div className="flex justify-between gap-3 text-xs text-slate-500">
              <span>{isBn ? 'মহাজনী দাদন সুদ (মাসিক ৬%)' : 'Informal dadon cost (6%/mo typical)'}</span>
              <span className="font-mono tabular-nums line-through whitespace-nowrap shrink-0">
                {formatBdt(schedule.dadonInterestComparisonBdt)}
              </span>
            </div>
            <div className="flex justify-between items-baseline gap-3">
              <span className="text-sm font-medium text-emerald-900">
                {isBn ? 'আপনার নিট সুদ সাশ্রয়' : 'Net Interest Saved via VERIN'}
              </span>
              <span className="font-mono text-lg font-semibold tabular-nums text-emerald-700 whitespace-nowrap shrink-0">
                {formatBdt(schedule.interestSavedVsDadonBdt)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Visual Dadon Savings & Monthly Amortization Charts */}
      <LoanComparisonCharts schedule={schedule} isBn={isBn} />
    </div>
  );
}
