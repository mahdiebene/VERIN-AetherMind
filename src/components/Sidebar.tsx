import { useEffect } from 'react';
import {
  BookOpen,
  Building2,
  Calculator,
  FileSpreadsheet,
  LayoutList,
  Link2,
  Presentation,
  ShieldCheck,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import type { LanguageMode } from '../types/verin';
import { VerinLogo } from './VerinLogo';

export type WorkspaceRole = 'underwriter' | 'merchant';
export type UnderwriterTab = 'queue' | 'dossier' | 'impact';
export type MerchantTab = 'halkhata' | 'signals' | 'planner';

interface SidebarProps {
  role: WorkspaceRole;
  onRoleChange: (role: WorkspaceRole) => void;
  underwriterTab: UnderwriterTab;
  onUnderwriterTabChange: (tab: UnderwriterTab) => void;
  merchantTab: MerchantTab;
  onMerchantTabChange: (tab: MerchantTab) => void;
  language: LanguageMode;
  pendingCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  role,
  onRoleChange,
  underwriterTab,
  onUnderwriterTabChange,
  merchantTab,
  onMerchantTabChange,
  language,
  pendingCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const isBn = role === 'merchant' && language === 'bn';

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCloseMobile();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 overflow-y-auto">
      <div>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
          <a
            href="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <VerinLogo variant="mark" className="w-7 h-7 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              VERIN
            </span>
          </a>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-4">
          <p className="px-2 mb-2 text-xs font-medium text-slate-500">
            Workspace View
          </p>
          <div
            role="tablist"
            aria-label="Workspace role selector"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'underwriter'}
              onClick={() => {
                onRoleChange('underwriter');
                onCloseMobile();
              }}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                role === 'underwriter'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>Bank</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'merchant'}
              onClick={() => {
                onRoleChange('merchant');
                onCloseMobile();
              }}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                role === 'merchant'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-3.5 h-3.5 shrink-0" />
              <span>Merchant</span>
            </button>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="px-4 space-y-1">
          {role === 'underwriter' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onUnderwriterTabChange('queue');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  underwriterTab === 'queue'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LayoutList className="w-4 h-4 shrink-0" />
                  <span>Underwriting Queue</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {pendingCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUnderwriterTabChange('dossier');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  underwriterTab === 'dossier'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Credit Dossier</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUnderwriterTabChange('impact');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  underwriterTab === 'impact'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>SDG 8.10 Impact</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  onMerchantTabChange('halkhata');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  merchantTab === 'halkhata'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{isBn ? 'ডিজিটাল হালখাতা' : 'Daily Halkhata'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onMerchantTabChange('signals');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  merchantTab === 'signals'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Link2 className="w-4 h-4 shrink-0" />
                <span>{isBn ? 'যাচাইকৃত তথ্য' : 'Verified Signals'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onMerchantTabChange('planner');
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  merchantTab === 'planner'
                    ? 'bg-emerald-50/80 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>{isBn ? 'ঋণ পরিকল্পনা' : 'Loan Planner'}</span>
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="px-4 py-4 border-t border-slate-200 space-y-2">
        <a
          href="/pitch-deck.html"
          className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 hover:text-emerald-800 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
        >
          <span className="flex items-center gap-2">
            <Presentation className="w-3.5 h-3.5 shrink-0" />
            <span>Pitch Deck (7 Slides)</span>
          </span>
          <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </a>
        <div className="flex items-center gap-2.5 px-3 pt-1">
          <img
            src="/3-idiots-logo.svg"
            alt="Team 3 Idiots Logo"
            className="w-7 h-7 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 leading-tight">
              Team 3 Idiots
            </p>
            <p className="text-[11px] text-slate-500 leading-tight">
              Round 1 Prototype · SDG 8.10
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
