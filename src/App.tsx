import { useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { INITIAL_MERCHANTS } from './data/merchants';
import type { LanguageMode, LedgerEntry, MerchantProfile, ReviewStatus } from './types/verin';
import { applyLedgerEntryToMerchant, calculateVerinAssessment } from './utils/scoring';
import {
  Sidebar,
  type MerchantTab,
  type UnderwriterTab,
  type WorkspaceRole,
} from './components/Sidebar';
import { UnderwritingQueue } from './components/UnderwritingQueue';
import { CreditDossier } from './components/CreditDossier';
import { PortfolioImpact } from './components/PortfolioImpact';
import { MerchantHalkhata } from './components/MerchantHalkhata';
import { MerchantSignals } from './components/MerchantSignals';
import { LoanPlanner } from './components/LoanPlanner';

export default function App() {
  const [merchants, setMerchants] = useState<MerchantProfile[]>(INITIAL_MERCHANTS);
  const [role, setRole] = useState<WorkspaceRole>('underwriter');
  const [underwriterTab, setUnderwriterTab] = useState<UnderwriterTab>('queue');
  const [merchantTab, setMerchantTab] = useState<MerchantTab>('halkhata');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(INITIAL_MERCHANTS[0].id);
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedMerchant = useMemo(
    () => merchants.find((m) => m.id === selectedMerchantId) ?? merchants[0],
    [merchants, selectedMerchantId]
  );

  const pendingCount = useMemo(
    () =>
      merchants.filter(
        (m) => m.reviewStatus === 'Pending Review' || m.reviewStatus === 'Field Check'
      ).length,
    [merchants]
  );

  function handleRoleChange(nextRole: WorkspaceRole) {
    setRole(nextRole);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleUnderwriterTabChange(tab: UnderwriterTab) {
    setUnderwriterTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleMerchantTabChange(tab: MerchantTab) {
    setMerchantTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleInspectMerchant(merchantId: string) {
    setSelectedMerchantId(merchantId);
    setUnderwriterTab('dossier');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleUpdateStatus(merchantId: string, status: ReviewStatus, note: string) {
    setMerchants((prev) =>
      prev.map((m) =>
        m.id === merchantId ? { ...m, reviewStatus: status, reviewNote: note } : m
      )
    );
  }

  function handleAddLedgerEntry(merchantId: string, entry: LedgerEntry) {
    setMerchants((prev) =>
      prev.map((m) => (m.id === merchantId ? applyLedgerEntryToMerchant(m, entry) : m))
    );
  }

  function handleAddUtilityBonus(merchantId: string) {
    setMerchants((prev) =>
      prev.map((m) => {
        if (m.id !== merchantId) return m;
        if (
          m.scoringInputs.utilityOnTimeMonths6 >= 6 ||
          m.evidenceSources.some((s) => s.id.startsWith('ev-bill-'))
        ) {
          return m;
        }
        const nextUtility = Math.min(6, m.scoringInputs.utilityOnTimeMonths6 + 1);
        const existingUtility = m.evidenceSources.find((s) => s.category === 'Utility');
        const provider = existingUtility
          ? `${existingUtility.provider} Receipt`
          : 'Utility Bill Receipt';
        return {
          ...m,
          scoringInputs: {
            ...m.scoringInputs,
            utilityOnTimeMonths6: nextUtility,
          },
          evidenceSources: [
            {
              id: `ev-bill-${Date.now()}`,
              provider,
              category: 'Utility',
              accountRef: existingUtility ? existingUtility.accountRef : 'Dec 2026 Verified',
              verifiedDate: '2026-12-04',
              summary: 'On-time Dec 2026 bill payment receipt attached via Merchant Signals',
              status: 'Verified',
            },
            ...m.evidenceSources,
          ],
        };
      })
    );
  }

  function handleSubmitApplication(
    merchantId: string,
    requestedAmountBdt: number,
    tenorMonths: number,
    purpose: string
  ) {
    setMerchants((prev) =>
      prev.map((m) => {
        if (m.id !== merchantId) return m;
        const assessment = calculateVerinAssessment(m.scoringInputs);
        const keepFieldCheck = assessment.integrityStatus === 'Anomaly Alert';
        return {
          ...m,
          reviewStatus: keepFieldCheck ? 'Field Check' : 'Pending Review',
          reviewNote: keepFieldCheck
            ? `Dossier updated (${tenorMonths} months, ${purpose}) — held in Field Check due to active integrity alert.`
            : `Updated working-capital dossier submitted (${tenorMonths} months) for ${purpose}.`,
          loanApplication: {
            ...m.loanApplication,
            requestedAmountBdt,
            tenorMonths,
            purpose,
            submittedAt: '2026-12-04 Just now',
          },
        };
      })
    );
  }

  const breadcrumb = useMemo(() => {
    if (role === 'underwriter') {
      if (underwriterTab === 'queue') return 'Bank Console / Underwriting Queue';
      if (underwriterTab === 'dossier') return `Bank Console / Credit Dossier / ${selectedMerchant.ownerName}`;
      return 'Bank Console / UN SDG 8.10 Impact';
    }
    if (merchantTab === 'halkhata') {
      return language === 'bn' ? 'মার্চেন্ট / ডিজিটাল হালখাতা' : 'Merchant / Daily Halkhata';
    }
    if (merchantTab === 'signals') {
      return language === 'bn' ? 'মার্চেন্ট / যাচাইকৃত তথ্য' : 'Merchant / Verified Signals';
    }
    return language === 'bn' ? 'মার্চেন্ট / ঋণ পরিকল্পনা' : 'Merchant / Loan Planner';
  }, [role, underwriterTab, merchantTab, selectedMerchant.ownerName, language]);

  const mobileBreadcrumb = useMemo(() => {
    if (role === 'underwriter') {
      if (underwriterTab === 'queue') return 'Underwriting Queue';
      if (underwriterTab === 'dossier') return 'Credit Dossier';
      return 'UN SDG 8.10 Impact';
    }
    if (merchantTab === 'halkhata') {
      return language === 'bn' ? 'ডিজিটাল হালখাতা' : 'Daily Halkhata';
    }
    if (merchantTab === 'signals') {
      return language === 'bn' ? 'যাচাইকৃত তথ্য' : 'Verified Signals';
    }
    return language === 'bn' ? 'ঋণ পরিকল্পনা' : 'Loan Planner';
  }, [role, underwriterTab, merchantTab, selectedMerchant.ownerName, language]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        role={role}
        onRoleChange={handleRoleChange}
        underwriterTab={underwriterTab}
        onUnderwriterTabChange={handleUnderwriterTabChange}
        merchantTab={merchantTab}
        onMerchantTabChange={handleMerchantTabChange}
        language={language}
        pendingCount={pendingCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="h-14 sm:h-16 bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="sm:hidden text-sm font-semibold text-slate-800 truncate">
              {mobileBreadcrumb}
            </span>
            <span className="hidden sm:inline text-sm font-medium text-slate-600 truncate">
              {breadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {role === 'merchant' ? (
              <div
                role="group"
                aria-label="Language switcher"
                className="flex items-center gap-1 p-1 bg-slate-100 rounded-md"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`min-h-[32px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    language === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`min-h-[32px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    language === 'bn' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleRoleChange('merchant')}
                className="min-h-[36px] sm:min-h-0 px-3 sm:px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">Merchant View</span>
                <span className="hidden sm:inline">Switch to Merchant View</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-3.5 sm:p-6 max-w-7xl w-full mx-auto">
          {role === 'underwriter' && underwriterTab === 'queue' && (
            <UnderwritingQueue
              merchants={merchants}
              selectedMerchantId={selectedMerchant.id}
              onInspectMerchant={handleInspectMerchant}
            />
          )}

          {role === 'underwriter' && underwriterTab === 'dossier' && (
            <CreditDossier
              merchant={selectedMerchant}
              merchants={merchants}
              onSelectMerchant={setSelectedMerchantId}
              onUpdateStatus={handleUpdateStatus}
              onBackToQueue={() => handleUnderwriterTabChange('queue')}
            />
          )}

          {role === 'underwriter' && underwriterTab === 'impact' && (
            <PortfolioImpact merchants={merchants} />
          )}

          {role === 'merchant' && merchantTab === 'halkhata' && (
            <MerchantHalkhata
              merchant={selectedMerchant}
              merchants={merchants}
              language={language}
              onSelectMerchant={setSelectedMerchantId}
              onAddLedgerEntry={handleAddLedgerEntry}
              onOpenLoanPlanner={() => handleMerchantTabChange('planner')}
            />
          )}

          {role === 'merchant' && merchantTab === 'signals' && (
            <MerchantSignals
              merchant={selectedMerchant}
              language={language}
              onAddUtilityBonus={handleAddUtilityBonus}
            />
          )}

          {role === 'merchant' && merchantTab === 'planner' && (
            <LoanPlanner
              merchant={selectedMerchant}
              language={language}
              onSubmitApplication={handleSubmitApplication}
            />
          )}
        </main>
      </div>
    </div>
  );
}
