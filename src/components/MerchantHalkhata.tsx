import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type {
  LanguageMode,
  LedgerEntry,
  LedgerEntryType,
  MerchantProfile,
} from '../types/verin';
import { calculateVerinAssessment, formatBdt, summarizeLedger } from '../utils/scoring';
import { HalkhataCashflowCharts, ScoreArcGauge } from './Charts';

interface MerchantHalkhataProps {
  merchant: MerchantProfile;
  merchants: MerchantProfile[];
  language: LanguageMode;
  onSelectMerchant: (merchantId: string) => void;
  onAddLedgerEntry: (merchantId: string, entry: LedgerEntry) => void;
  onOpenLoanPlanner: () => void;
}

const ENTRY_TYPE_LABELS: Record<LedgerEntryType, { en: string; bn: string }> = {
  cash_sale: { en: 'Cash Sale', bn: 'নগদ বিক্রি' },
  baki_given: { en: 'Baki Issued', bn: 'বাকি দেওয়া' },
  baki_collected: { en: 'Baki Collected', bn: 'বাকি আদায়' },
  restock_expense: { en: 'Inventory Restock', bn: 'মালামাল ক্রয়' },
};

export function MerchantHalkhata({
  merchant,
  merchants,
  language,
  onSelectMerchant,
  onAddLedgerEntry,
  onOpenLoanPlanner,
}: MerchantHalkhataProps) {
  const isBn = language === 'bn';
  const [entryType, setEntryType] = useState<LedgerEntryType>('cash_sale');
  const [counterparty, setCounterparty] = useState('');
  const [note, setNote] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [channel, setChannel] = useState<'Cash' | 'bKash' | 'Nagad'>('Cash');
  const [formError, setFormError] = useState<string | null>(null);
  const [entryFilter, setEntryFilter] = useState<'all' | LedgerEntryType>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const assessment = useMemo(
    () => calculateVerinAssessment(merchant.scoringInputs),
    [merchant.scoringInputs]
  );

  const summary = useMemo(
    () => summarizeLedger(merchant.ledgerEntries),
    [merchant.ledgerEntries]
  );

  const visibleEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return merchant.ledgerEntries.filter((entry) => {
      const matchesType = entryFilter === 'all' || entry.type === entryFilter;
      const matchesSearch =
        q === '' ||
        entry.counterparty.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q) ||
        entry.channel.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [merchant.ledgerEntries, entryFilter, searchTerm]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    if (!counterparty.trim()) {
      setFormError(
        isBn
          ? 'ক্রেতা বা বিবরণের নাম লিখুন।'
          : 'Please enter a customer or counterparty name.'
      );
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 5000000) {
      setFormError(
        isBn
          ? 'সঠিক টাকার পরিমাণ (৳ ১ থেকে ৳ ৫০,০০,০০০-এর মধ্যে) লিখুন।'
          : 'Please enter a valid BDT amount between 1 and 5,000,000.'
      );
      return;
    }

    setFormError(null);
    const newEntry: LedgerEntry = {
      id: `le-${Date.now()}`,
      date: '2026-12-04',
      type: entryType,
      counterparty: counterparty.trim(),
      note: note.trim() || ENTRY_TYPE_LABELS[entryType][language],
      amountBdt: Math.round(numericAmount),
      channel,
    };

    onAddLedgerEntry(merchant.id, newEntry);
    setCounterparty('');
    setNote('');
    setAmountInput('');
  }

  function typeColorClass(type: LedgerEntryType): string {
    if (type === 'cash_sale' || type === 'baki_collected') return 'text-emerald-700';
    if (type === 'baki_given') return 'text-amber-700';
    return 'text-slate-700';
  }

  return (
    <div className="space-y-4">
      {/* Header & Shop Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {isBn ? merchant.shopNameBn : merchant.shopName}
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            <span>{isBn ? merchant.ownerNameBn : merchant.ownerName}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{merchant.area}, {merchant.district}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono text-xs">{merchant.code}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label htmlFor="merchant-profile-switch" className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            {isBn ? 'দোকান নির্বাচন' : 'Active Shop'}
          </label>
          <select
            id="merchant-profile-switch"
            value={merchant.id}
            onChange={(e) => onSelectMerchant(e.target.value)}
            className="flex-1 sm:flex-initial min-w-0 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-800 focus:border-emerald-700 focus:outline-none truncate"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {isBn ? m.shopNameBn : m.shopName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Flat Hairline Ledger Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">
            {isBn ? 'মাসিক মোট বিক্রি' : 'Monthly Gross Sales'}
          </p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {formatBdt(merchant.scoringInputs.monthlyGrossSalesBdt)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 font-mono tabular-nums">
            {merchant.scoringInputs.activeLedgerDays90}/90 {isBn ? 'দিন সক্রিয়' : 'active days'}
          </p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">
            {isBn ? 'সাম্প্রতিক নগদ বিক্রি' : 'Recent Logged Sales'}
          </p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
            {formatBdt(summary.cashSales)}
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 font-mono tabular-nums">
            {isBn ? 'বিকাশ/নগদ' : 'MFS share'}: {merchant.scoringInputs.mfsSharePct}%
          </p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">
            {isBn ? 'বাকি আদায়ের হার' : '30-Day Baki Recovery'}
          </p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-slate-900 whitespace-nowrap">
            {merchant.scoringInputs.bakiRecoveryPct}%
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 font-mono tabular-nums">
            {isBn ? 'আদায়' : 'Collected'} {formatBdt(summary.bakiCollected)}
          </p>
        </div>
        <div className="bg-white p-3 sm:p-4">
          <p className="text-xs font-medium text-slate-500">
            {isBn ? 'ভেরিন ক্রেডিট স্কোর' : 'Live Verin Score'}
          </p>
          <p className="mt-1 font-mono text-base sm:text-xl xl:text-2xl font-semibold tabular-nums text-emerald-700 whitespace-nowrap">
            {assessment.score} <span className="text-xs sm:text-sm font-normal text-slate-400">/ 900</span>
          </p>
          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
            {isBn ? 'ঋণ সীমা' : 'Eligible cap'}:{' '}
            <span className="font-mono tabular-nums text-slate-800 whitespace-nowrap">
              {formatBdt(assessment.recommendedLimitBdt)}
            </span>
          </p>
        </div>
      </div>

      {/* Main 2-Column Halkhata Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 8 Cols: Quick Entry Form + Ledger Table */}
        <div className="xl:col-span-8 space-y-4">
          <section className="bg-white border border-slate-200 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              {isBn ? 'নতুন হালখাতা এন্ট্রি যোগ করুন' : 'Log Daily Halkhata Entry'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'দৈনিক বিক্রি ও বাকি আদায় লিখলে আপনার ভেরিন স্কোর স্বয়ংক্রিয়ভাবে আপডেট হয়।'
                : 'Each verified sale or baki collection updates your cashflow history and Verin credit readiness.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
              <div
                role="group"
                aria-label="Ledger entry type"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-md"
              >
                {(Object.keys(ENTRY_TYPE_LABELS) as LedgerEntryType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEntryType(type)}
                    className={`px-2.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      entryType === type
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ENTRY_TYPE_LABELS[type][language]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label htmlFor="entry-counterparty" className="block text-xs font-medium text-slate-700 mb-1">
                    {isBn ? 'ক্রেতা / পাইকারি প্রতিষ্ঠানের নাম' : 'Customer / Counterparty'}
                  </label>
                  <input
                    id="entry-counterparty"
                    type="text"
                    value={counterparty}
                    onChange={(e) => setCounterparty(e.target.value)}
                    placeholder={isBn ? 'যেমন: মোঃ করিম বা খুচরা বিক্রি' : 'e.g. Evening Retail Counter'}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="entry-amount" className="block text-xs font-medium text-slate-700 mb-1">
                    {isBn ? 'টাকার পরিমাণ (৳)' : 'Amount (BDT)'}
                  </label>
                  <input
                    id="entry-amount"
                    type="number"
                    min={1}
                    max={5000000}
                    step={1}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="4500"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="entry-channel" className="block text-xs font-medium text-slate-700 mb-1">
                    {isBn ? 'মাধ্যম' : 'Channel'}
                  </label>
                  <select
                    id="entry-channel"
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as 'Cash' | 'bKash' | 'Nagad')}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
                  >
                    <option value="Cash">{isBn ? 'নগদ (Cash)' : 'Cash'}</option>
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1">
                  <label htmlFor="entry-note" className="block text-xs font-medium text-slate-700 mb-1">
                    {isBn ? 'পণ্যের বিবরণ (ঐচ্ছিক)' : 'Item Note (Optional)'}
                  </label>
                  <input
                    id="entry-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={isBn ? 'যেমন: মিনিকেট চাল, সয়াবিন তেল' : 'e.g. Rice, soybean oil, lentils'}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isBn ? 'এন্ট্রি সংরক্ষণ করুন' : 'Record Entry'}</span>
                </button>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}
            </form>
          </section>

          {/* Ledger Table */}
          <section className="bg-white border border-slate-200 rounded-lg">
            <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 lg:max-w-xs">
                <label htmlFor="ledger-search" className="sr-only">
                  Search ledger entries
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="ledger-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={isBn ? 'হালখাতায় খুঁজুন...' : 'Search ledger entries...'}
                  className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md w-full lg:w-auto">
                <button
                  type="button"
                  onClick={() => setEntryFilter('all')}
                  className={`px-2.5 py-1.5 sm:py-1 text-xs font-medium rounded whitespace-nowrap ${
                    entryFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {isBn ? 'সব' : 'All'}
                </button>
                {(Object.keys(ENTRY_TYPE_LABELS) as LedgerEntryType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEntryFilter(t)}
                    className={`px-2.5 py-1.5 sm:py-1 text-xs font-medium rounded whitespace-nowrap ${
                      entryFilter === t ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {ENTRY_TYPE_LABELS[t][language]}
                  </button>
                ))}
              </div>
            </div>

            {visibleEntries.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                {isBn ? 'কোনো এন্ট্রি পাওয়া যায়নি।' : 'No ledger entries match this filter.'}
              </div>
            ) : (
              <>
                {/* Mobile Ledger Cards */}
                <div className="md:hidden divide-y divide-slate-200">
                  {visibleEntries.map((entry) => (
                    <div key={entry.id} className="p-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className={`text-xs font-semibold whitespace-nowrap ${typeColorClass(entry.type)}`}>
                            {ENTRY_TYPE_LABELS[entry.type][language]}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="font-mono text-xs text-slate-500 whitespace-nowrap">{entry.date}</span>
                          <span className="text-slate-300" aria-hidden="true">·</span>
                          <span className="text-xs text-slate-600 whitespace-nowrap">{entry.channel}</span>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                          {formatBdt(entry.amountBdt)}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-slate-900 break-words">{entry.counterparty}</div>
                      <div className="text-xs text-slate-500 break-words">{entry.note}</div>
                    </div>
                  ))}
                </div>

                {/* Desktop Ledger Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                        <th className="py-3 pl-5 pr-3">{isBn ? 'তারিখ' : 'Date'}</th>
                        <th className="py-3 px-3">{isBn ? 'ধরন' : 'Type'}</th>
                        <th className="py-3 px-3">{isBn ? 'বিবরণ' : 'Counterparty & Note'}</th>
                        <th className="py-3 px-3">{isBn ? 'মাধ্যম' : 'Channel'}</th>
                        <th className="py-3 pl-3 pr-5 text-right">{isBn ? 'পরিমাণ' : 'Amount'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {visibleEntries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-50">
                          <td className="py-3 pl-5 pr-3 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className={`py-3 px-3 text-xs font-medium whitespace-nowrap ${typeColorClass(entry.type)}`}>
                            {ENTRY_TYPE_LABELS[entry.type][language]}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-slate-900">{entry.counterparty}</div>
                            <div className="text-xs text-slate-500">{entry.note}</div>
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                            {entry.channel}
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap">
                            {formatBdt(entry.amountBdt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Right 4 Cols: Credit Readiness Gauge, Cashflow Chart & Coaching */}
        <div className="xl:col-span-4 space-y-3.5">
          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {isBn ? 'ঋণ যোগ্যতা ও উন্নতির ধাপ' : 'Credit Readiness & Coaching'}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isBn
                  ? 'ব্যাংক যাচাইকৃত বিকল্প ক্রেডিট স্কোর'
                  : 'Transparent signals shared with partner banks upon your consent.'}
              </p>
            </div>

            <div className="pt-0.5 pb-2 border-b border-slate-200 flex flex-col items-center">
              <div className="w-[176px]">
                <ScoreArcGauge
                  score={assessment.score}
                  riskBand={assessment.riskBand}
                  isBn={isBn}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-700">
                {isBn ? 'স্কোর বাড়ানোর করণীয়' : 'Next Actions to Raise Your Limit'}
              </h3>
              <ul className="divide-y divide-slate-200">
                {assessment.coachingTips.map((tip) => (
                  <li key={tip.id} className="py-1.5 flex items-start justify-between gap-3">
                    <span className="text-xs text-slate-700 leading-snug">
                      {isBn ? tip.titleBn : tip.title}
                    </span>
                    <span className="font-mono text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                      +{tip.estimatedGain} pts
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onOpenLoanPlanner}
              className="w-full px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap"
            >
              {isBn ? 'ঋণের কিস্তি হিসাব ও আবেদন করুন' : 'Open Working-Capital Planner'}
            </button>
          </section>

          <HalkhataCashflowCharts merchant={merchant} isBn={isBn} />
        </div>
      </div>
    </div>
  );
}
