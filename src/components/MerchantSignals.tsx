import { useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import type { LanguageMode, MerchantProfile } from '../types/verin';
import { SignalsVerificationCharts } from './Charts';

interface MerchantSignalsProps {
  merchant: MerchantProfile;
  language: LanguageMode;
  onAddUtilityBonus: (merchantId: string) => void;
}

export function MerchantSignals({
  merchant,
  language,
  onAddUtilityBonus,
}: MerchantSignalsProps) {
  const isBn = language === 'bn';
  const [consentShared, setConsentShared] = useState(true);
  const alreadyMaxUtility = merchant.scoringInputs.utilityOnTimeMonths6 >= 6;
  const billAttachedThisSession = merchant.evidenceSources.some((src) =>
    src.id.startsWith('ev-bill-')
  );
  const billDisabled = alreadyMaxUtility || billAttachedThisSession;

  function handleSimulateBillCheck() {
    if (billDisabled) return;
    onAddUtilityBonus(merchant.id);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
          {isBn ? 'সম্মতি-ভিত্তিক যাচাইকৃত তথ্য' : 'Consent-Verified Alternative Signals'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          {isBn
            ? 'শুধুমাত্র আপনার অনুমতিতে বিকাশ/নগদ ও বিদ্যুৎ বিলের তথ্য ব্যাংক যাচাইয়ের জন্য যুক্ত হয়।'
            : 'Partner banks require third-party anchors alongside your Halkhata. You control what is shared.'}
        </p>
      </div>

      {/* Consent Governance Panel */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {isBn ? 'ব্যাংক যাচাইয়ের ডেটা অনুমতি' : 'Partner Bank Dossier Consent'}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            {consentShared
              ? isBn
                ? 'সক্রিয়: লাইসেন্সপ্রাপ্ত অংশীদার ব্যাংক শুধুমাত্র সারাংশ স্কোর ও যাচাইকৃত প্রমাণ দেখতে পারবে।'
                : 'Active: Licensed partner banks can view your scored summary and verified receipts only.'
              : isBn
              ? 'বন্ধ: আপনার কোনো তথ্য বর্তমানে ব্যাংকের সাথে শেয়ার করা হচ্ছে না।'
              : 'Paused: No external bank can read your credit dossier until you re-enable consent.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConsentShared((v) => !v)}
          className={`px-4 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
            consentShared
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {consentShared
            ? isBn
              ? 'অনুমতি চালু আছে (পরিবর্তন করুন)'
              : 'Consent Enabled (Pause)'
            : isBn
            ? 'অনুমতি চালু করুন'
            : 'Enable Bank Consent'}
        </button>
      </section>

      {/* Visual Anchor Reconciliation & Utility Streak */}
      <SignalsVerificationCharts merchant={merchant} isBn={isBn} />

      {/* Connected Evidence Table */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? 'সংযুক্ত প্রমাণপত্র (MFS ও ইউটিলিটি)' : 'Connected MFS & Utility Records'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'বিকাশ, নগদ ও বিদ্যুৎ বিলের রসিদ'
                : 'Cross-checked against your daily cashflow ledger to prevent manual audit delays.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSimulateBillCheck}
            disabled={billDisabled}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto ${
              billDisabled
                ? 'bg-slate-100 text-slate-500 cursor-default'
                : 'bg-emerald-700 text-white hover:bg-emerald-800'
            }`}
          >
            {billDisabled ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {alreadyMaxUtility
                    ? isBn
                      ? '৬/৬ বিদ্যুৎ বিল যাচাইকৃত'
                      : '6/6 Utility Months Verified'
                    : isBn
                    ? 'রসিদ যুক্ত হয়েছে'
                    : 'Sample Bill Attached'}
                </span>
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5" />
                <span>{isBn ? 'নতুন বিদ্যুৎ বিল যুক্ত করুন' : 'Attach Latest Utility Receipt'}</span>
              </>
            )}
          </button>
        </div>

        <div className="divide-y divide-slate-200">
          {merchant.evidenceSources.map((src) => (
            <div key={src.id} className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>{src.provider}</span>
                  <span className="text-slate-300" aria-hidden="true">/</span>
                  <span className="text-xs text-slate-500 whitespace-nowrap">{src.category}</span>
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
  );
}
