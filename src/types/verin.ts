export type RiskBand = 'Tier A' | 'Tier B' | 'Tier C' | 'Tier D';

export type ReviewStatus = 'Pending Review' | 'Field Check' | 'Approved' | 'Declined';

export type IntegrityStatus = 'Verified' | 'Review Flag' | 'Anomaly Alert';

export type LedgerEntryType = 'cash_sale' | 'baki_given' | 'baki_collected' | 'restock_expense';

export type LanguageMode = 'en' | 'bn';

export interface LedgerEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: LedgerEntryType;
  counterparty: string;
  note: string;
  amountBdt: number;
  channel: 'Cash' | 'bKash' | 'Nagad';
}

export interface EvidenceSource {
  id: string;
  provider: string;
  category: 'MFS' | 'Utility' | 'Supplier';
  accountRef: string;
  verifiedDate: string;
  summary: string;
  status: 'Verified' | 'Pending' | 'Mismatch';
}

export interface ScoringInputs {
  activeLedgerDays90: number; // 0..90
  monthlyGrossSalesBdt: number; // e.g. 45000..450000
  salesStabilityPct: number; // 0..100 (inverse of CoV)
  mfsSharePct: number; // 0..100 (% of sales reconciled with bKash/Nagad)
  bakiRecoveryPct: number; // 0..100 (% of customer credit collected on time)
  utilityOnTimeMonths6: number; // 0..6
  benfordAnomalyScore: number; // 0..100 (0 = clean, >50 = elevated burst/round-number risk)
}

export interface FactorAttribution {
  id: string;
  label: string;
  labelBn: string;
  detail: string;
  points: number; // Signed delta from baseline 540
  maxImpact: number;
}

export interface CoachingTip {
  id: string;
  title: string;
  titleBn: string;
  estimatedGain: number;
}

export interface VerinAssessment {
  score: number; // 300..900
  baselineScore: number;
  riskBand: RiskBand;
  riskLabel: string;
  defaultProbabilityPct: number;
  recommendedLimitBdt: number;
  indicativeAprPct: number;
  integrityStatus: IntegrityStatus;
  integritySummary: string;
  factors: FactorAttribution[];
  coachingTips: CoachingTip[];
}

export interface LoanApplication {
  requestedAmountBdt: number;
  tenorMonths: number;
  purpose: string;
  partnerProduct: string;
  submittedAt: string;
}

export interface MerchantProfile {
  id: string;
  code: string;
  ownerName: string;
  ownerNameBn: string;
  shopName: string;
  shopNameBn: string;
  businessType: string;
  district: string;
  area: string;
  phoneMasked: string;
  yearsOperating: number;
  womenLed: boolean;
  priorFormalCredit: boolean;
  reviewStatus: ReviewStatus;
  reviewNote: string;
  scoringInputs: ScoringInputs;
  evidenceSources: EvidenceSource[];
  ledgerEntries: LedgerEntry[];
  loanApplication: LoanApplication;
}

export interface LoanScheduleSummary {
  principalBdt: number;
  tenorMonths: number;
  annualRatePct: number;
  monthlyInstallmentBdt: number;
  totalInterestBdt: number;
  totalPayableBdt: number;
  dadonInterestComparisonBdt: number;
  interestSavedVsDadonBdt: number;
}
