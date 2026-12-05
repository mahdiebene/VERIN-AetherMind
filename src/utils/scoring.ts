import type {
  CoachingTip,
  FactorAttribution,
  IntegrityStatus,
  LedgerEntry,
  LoanScheduleSummary,
  MerchantProfile,
  RiskBand,
  ScoringInputs,
  VerinAssessment,
} from '../types/verin';

const BASELINE_SCORE = 540;
const MIN_SCORE = 300;
const MAX_SCORE = 900;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function formatBdt(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-US');
  return `${rounded < 0 ? '-' : ''}৳ ${formatted}`;
}

export function calculateVerinAssessment(inputs: ScoringInputs): VerinAssessment {
  const activeDays = clamp(inputs.activeLedgerDays90, 0, 90);
  const monthlySales = Math.max(0, inputs.monthlyGrossSalesBdt);
  const stability = clamp(inputs.salesStabilityPct, 0, 100);
  const mfsShare = clamp(inputs.mfsSharePct, 0, 100);
  const bakiRecovery = clamp(inputs.bakiRecoveryPct, 0, 100);
  const utilityMonths = clamp(inputs.utilityOnTimeMonths6, 0, 6);
  const anomaly = clamp(inputs.benfordAnomalyScore, 0, 100);

  // 1. 90-Day Halkhata Cashflow Consistency (-35 to +85 pts)
  const cadenceNorm = activeDays / 90;
  const stabilityNorm = stability / 100;
  const cashflowPts = Math.round((cadenceNorm * 0.55 + stabilityNorm * 0.45) * 120 - 35);

  // 2. MFS Net Inflow & Digital Verification (-25 to +70 pts)
  const mfsPts = Math.round((mfsShare / 100) * 95 - 25);

  // 3. Baki (Customer Credit) Collection Discipline (-35 to +65 pts)
  const bakiPts = Math.round((bakiRecovery / 100) * 100 - 35);

  // 4. Utility Bill Punctuality (6-Month DESCO/DPDC/Palli Bidyut Streak) (-30 to +55 pts)
  const utilityPts = Math.round((utilityMonths / 6) * 85 - 30);

  // 5. Verified Turnover Capacity (-15 to +45 pts)
  const turnoverRatio = clamp(monthlySales / 220000, 0, 1);
  const turnoverPts = Math.round(turnoverRatio * 60 - 15);

  // 6. Anti-Gaming Data Integrity (Benford's Law & Burst Check) (-110 to +25 pts)
  let integrityPts = 0;
  let integrityStatus: IntegrityStatus = 'Verified';
  let integritySummary = 'Leading-digit distribution and MFS inflows reconcile cleanly.';
  if (anomaly <= 25) {
    integrityPts = Math.round(25 - anomaly * 0.6);
    integrityStatus = 'Verified';
    integritySummary = 'Leading-digit distribution and MFS inflows reconcile cleanly.';
  } else if (anomaly <= 55) {
    integrityPts = -Math.round((anomaly - 25) * 1.4);
    integrityStatus = 'Review Flag';
    integritySummary = 'Moderate round-number clustering detected; verify recent cash entries against supplier memos.';
  } else {
    integrityPts = -Math.round(42 + (anomaly - 55) * 1.5);
    integrityStatus = 'Anomaly Alert';
    integritySummary = 'Elevated burst-entry velocity and Benford digit deviation; mandatory field check recommended.';
  }

  const factors: FactorAttribution[] = [
    {
      id: 'cashflow',
      label: '90-Day Halkhata Consistency',
      labelBn: '৯০ দিনের হালখাতা ধারাবাহিকতা',
      detail: `${activeDays}/90 active days · ${stability}% cashflow stability`,
      points: cashflowPts,
      maxImpact: 85,
    },
    {
      id: 'mfs',
      label: 'MFS Velocity & Cross-Check',
      labelBn: 'বিকাশ/নগদ লেনদেন যাচাই',
      detail: `${mfsShare}% of gross volume reconciled via bKash/Nagad`,
      points: mfsPts,
      maxImpact: 70,
    },
    {
      id: 'baki',
      label: 'Baki Collection Discipline',
      labelBn: 'বাকি আদায়ের হার',
      detail: `${bakiRecovery}% of customer credit recovered within 30 days`,
      points: bakiPts,
      maxImpact: 65,
    },
    {
      id: 'utility',
      label: 'Utility Bill Punctuality',
      labelBn: 'বিদ্যুৎ বিল সময়মতো পরিশোধ',
      detail: `${utilityMonths} of last 6 utility bills paid before due date`,
      points: utilityPts,
      maxImpact: 55,
    },
    {
      id: 'turnover',
      label: 'Verified Monthly Turnover',
      labelBn: 'মাসিক বিক্রয় সক্ষমতা',
      detail: `${formatBdt(monthlySales)} average monthly gross sales`,
      points: turnoverPts,
      maxImpact: 45,
    },
    {
      id: 'integrity',
      label: 'Anti-Gaming Data Integrity',
      labelBn: 'তথ্যের সত্যতা ও অসঙ্গতি পরীক্ষা',
      detail: `Anomaly index ${anomaly}/100 · ${integrityStatus}`,
      points: integrityPts,
      maxImpact: 110,
    },
  ];

  const rawScore = BASELINE_SCORE + factors.reduce((sum, f) => sum + f.points, 0);
  const score = clamp(rawScore, MIN_SCORE, MAX_SCORE);

  let riskBand: RiskBand;
  let riskLabel: string;
  let defaultProbabilityPct: number;
  let indicativeAprPct: number;
  let limitMultiplier: number;

  if (score >= 740 && integrityStatus !== 'Anomaly Alert') {
    riskBand = 'Tier A';
    riskLabel = 'Low Risk · Instant Eligible';
    defaultProbabilityPct = Number(clamp(3.2 - ((score - 740) / 160) * 2.1, 0.9, 3.2).toFixed(1));
    indicativeAprPct = 10.5;
    limitMultiplier = 0.28;
  } else if (score >= 650 && integrityStatus !== 'Anomaly Alert') {
    riskBand = 'Tier B';
    riskLabel = 'Moderate Risk · Standard Eligible';
    defaultProbabilityPct = Number(clamp(7.5 - ((score - 650) / 90) * 4.0, 3.5, 7.5).toFixed(1));
    indicativeAprPct = 12.5;
    limitMultiplier = 0.2;
  } else if (score >= 540) {
    riskBand = 'Tier C';
    riskLabel = 'Elevated Risk · Field Check Required';
    defaultProbabilityPct = Number(clamp(15.5 - ((score - 540) / 110) * 7.5, 8.0, 15.5).toFixed(1));
    indicativeAprPct = 14.5;
    limitMultiplier = 0.1;
  } else {
    riskBand = 'Tier D';
    riskLabel = 'High Risk · Coaching Recommended';
    defaultProbabilityPct = Number(clamp(28.0 - ((score - 300) / 240) * 11.5, 16.5, 28.0).toFixed(1));
    indicativeAprPct = 16.0;
    limitMultiplier = 0;
  }

  const rawLimit = monthlySales * limitMultiplier;
  const roundedLimit = Math.round(rawLimit / 1000) * 1000;
  const recommendedLimitBdt =
    limitMultiplier === 0 ? 0 : clamp(roundedLimit, 5000, 75000);

  const coachingTips: CoachingTip[] = [];
  if (utilityMonths < 6) {
    coachingTips.push({
      id: 'tip-utility',
      title: 'Pay next 2 DESCO / Palli Bidyut bills before due date',
      titleBn: 'আগামী ২টি বিদ্যুৎ বিল নির্ধারিত সময়ের আগে পরিশোধ করুন',
      estimatedGain: Math.min(28, (6 - utilityMonths) * 14),
    });
  }
  if (bakiRecovery < 85) {
    coachingTips.push({
      id: 'tip-baki',
      title: 'Lift 30-day baki collection rate above 85% via reminders',
      titleBn: 'রিমাইন্ডার দিয়ে ৩০ দিনে বাকি আদায়ের হার ৮৫%-এর উপরে তুলুন',
      estimatedGain: Math.min(26, Math.round((85 - bakiRecovery) * 0.9)),
    });
  }
  if (mfsShare < 45) {
    coachingTips.push({
      id: 'tip-mfs',
      title: 'Accept more wholesale/retail settlements via bKash or Nagad Merchant',
      titleBn: 'বিকাশ বা নগদ মার্চেন্টে দৈনিক বিক্রির অংশ বাড়ান',
      estimatedGain: Math.min(24, Math.round((45 - mfsShare) * 0.85)),
    });
  }
  if (activeDays < 80) {
    coachingTips.push({
      id: 'tip-days',
      title: 'Log daily closing sales consistently for the next 14 days',
      titleBn: 'আগামী ১৪ দিন নিয়মিত দৈনিক বিক্রির হিসাব হালখাতায় লিখুন',
      estimatedGain: Math.min(20, Math.round((80 - activeDays) * 0.65)),
    });
  }
  if (anomaly > 35) {
    coachingTips.push({
      id: 'tip-integrity',
      title: 'Upload supplier cash memos to verify large cash sales entries',
      titleBn: 'বড় নগদ বিক্রির সত্যতা যাচাই করতে পাইকারি মেমোর ছবি যুক্ত করুন',
      estimatedGain: 35,
    });
  }
  if (coachingTips.length === 0) {
    coachingTips.push({
      id: 'tip-maintain',
      title: 'Maintain current 6-month utility streak to unlock Tier A+ repeat credit',
      titleBn: 'বর্তমান নিয়মিত লেনদেন বজায় রাখলে পরবর্তী ঋণসীমা আরও বাড়বে',
      estimatedGain: 12,
    });
  }

  return {
    score,
    baselineScore: BASELINE_SCORE,
    riskBand,
    riskLabel,
    defaultProbabilityPct,
    recommendedLimitBdt,
    indicativeAprPct,
    integrityStatus,
    integritySummary,
    factors,
    coachingTips: coachingTips.slice(0, 3),
  };
}

export function calculateLoanSchedule(
  principalBdt: number,
  tenorMonths: number,
  annualRatePct: number
): LoanScheduleSummary {
  const principal = Math.max(0, principalBdt);
  const months = Math.max(1, Math.round(tenorMonths));
  const monthlyRate = Math.max(0, annualRatePct) / 100 / 12;

  let monthlyInstallmentBdt: number;
  if (monthlyRate === 0) {
    monthlyInstallmentBdt = principal / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyInstallmentBdt = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayableBdt = monthlyInstallmentBdt * months;
  const totalInterestBdt = Math.max(0, totalPayableBdt - principal);

  // Typical informal dadon moneylender benchmark: 6% flat per month (72% annualized)
  const dadonInterestComparisonBdt = principal * 0.06 * months;
  const interestSavedVsDadonBdt = Math.max(0, dadonInterestComparisonBdt - totalInterestBdt);

  return {
    principalBdt: Math.round(principal),
    tenorMonths: months,
    annualRatePct,
    monthlyInstallmentBdt: Math.round(monthlyInstallmentBdt),
    totalInterestBdt: Math.round(totalInterestBdt),
    totalPayableBdt: Math.round(totalPayableBdt),
    dadonInterestComparisonBdt: Math.round(dadonInterestComparisonBdt),
    interestSavedVsDadonBdt: Math.round(interestSavedVsDadonBdt),
  };
}

export function applyLedgerEntryToMerchant(
  merchant: MerchantProfile,
  newEntry: LedgerEntry
): MerchantProfile {
  const updatedLedger = [newEntry, ...merchant.ledgerEntries];
  const prev = merchant.scoringInputs;

  let monthlyGrossSalesBdt = prev.monthlyGrossSalesBdt;
  let bakiRecoveryPct = prev.bakiRecoveryPct;
  let mfsSharePct = prev.mfsSharePct;
  let activeLedgerDays90 = prev.activeLedgerDays90;

  if (newEntry.type === 'cash_sale') {
    monthlyGrossSalesBdt += newEntry.amountBdt;
    activeLedgerDays90 = Math.min(90, activeLedgerDays90 + 1);
    if (newEntry.channel === 'bKash' || newEntry.channel === 'Nagad') {
      mfsSharePct = Math.min(95, mfsSharePct + 2);
    }
  } else if (newEntry.type === 'baki_collected') {
    bakiRecoveryPct = Math.min(99, bakiRecoveryPct + 3);
    if (newEntry.channel === 'bKash' || newEntry.channel === 'Nagad') {
      mfsSharePct = Math.min(95, mfsSharePct + 1);
    }
  } else if (newEntry.type === 'baki_given') {
    bakiRecoveryPct = Math.max(35, bakiRecoveryPct - 2);
  }

  return {
    ...merchant,
    ledgerEntries: updatedLedger,
    scoringInputs: {
      ...prev,
      monthlyGrossSalesBdt,
      bakiRecoveryPct,
      mfsSharePct,
      activeLedgerDays90,
    },
  };
}

export function summarizeLedger(entries: LedgerEntry[]) {
  return entries.reduce(
    (acc, entry) => {
      if (entry.type === 'cash_sale') acc.cashSales += entry.amountBdt;
      if (entry.type === 'baki_given') acc.bakiIssued += entry.amountBdt;
      if (entry.type === 'baki_collected') acc.bakiCollected += entry.amountBdt;
      if (entry.type === 'restock_expense') acc.restockExpense += entry.amountBdt;
      if (entry.channel === 'bKash' || entry.channel === 'Nagad') {
        acc.mfsVolume += entry.amountBdt;
      }
      return acc;
    },
    {
      cashSales: 0,
      bakiIssued: 0,
      bakiCollected: 0,
      restockExpense: 0,
      mfsVolume: 0,
    }
  );
}

export interface BenfordDigitPoint {
  digit: number;
  expectedPct: number;
  observedPct: number;
}

const BENFORD_EXPECTED_PCT = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
// Round-number burst profile (10k/15k/50k/5k spikes on digits 1 and 5)
const BENFORD_BURST_PCT = [44.5, 9.5, 5.2, 4.0, 22.8, 3.8, 3.6, 3.4, 3.2];

export function computeBenfordProfile(anomalyScore: number): BenfordDigitPoint[] {
  const ratio = clamp(anomalyScore, 0, 100) / 100;
  // Blend from natural Benford distribution (with mild benign shop noise) toward round-number burst pattern
  const benignOffset = [0.6, -0.4, 0.3, -0.2, 0.4, -0.3, -0.2, -0.1, -0.1];

  return BENFORD_EXPECTED_PCT.map((expectedPct, idx) => {
    const cleanObserved = expectedPct + benignOffset[idx];
    const blended = cleanObserved * (1 - ratio) + BENFORD_BURST_PCT[idx] * ratio;
    return {
      digit: idx + 1,
      expectedPct,
      observedPct: Number(blended.toFixed(1)),
    };
  });
}

export interface AmortizationInstallment {
  month: number;
  principalPaidBdt: number;
  interestPaidBdt: number;
  remainingBalanceBdt: number;
}

export function calculateAmortizationBreakdown(
  principalBdt: number,
  tenorMonths: number,
  annualRatePct: number
): AmortizationInstallment[] {
  const principal = Math.max(0, principalBdt);
  const months = Math.max(1, Math.round(tenorMonths));
  const monthlyRate = Math.max(0, annualRatePct) / 100 / 12;
  const schedule = calculateLoanSchedule(principal, months, annualRatePct);
  const emi = schedule.monthlyInstallmentBdt;

  const rows: AmortizationInstallment[] = [];
  let balance = principal;

  for (let m = 1; m <= months; m++) {
    const interest = Math.round(balance * monthlyRate);
    const principalPaid =
      m === months ? Math.max(0, Math.round(balance)) : Math.min(Math.round(balance), Math.max(0, emi - interest));
    balance = Math.max(0, balance - principalPaid);
    rows.push({
      month: m,
      principalPaidBdt: principalPaid,
      interestPaidBdt: interest,
      remainingBalanceBdt: Math.round(balance),
    });
  }

  return rows;
}

export interface ChannelBreakdownItem {
  channel: 'Cash' | 'bKash' | 'Nagad';
  amountBdt: number;
  sharePct: number;
}

export function computeChannelBreakdown(entries: LedgerEntry[]): ChannelBreakdownItem[] {
  const totals: Record<'Cash' | 'bKash' | 'Nagad', number> = {
    Cash: 0,
    bKash: 0,
    Nagad: 0,
  };

  for (const entry of entries) {
    if (entry.type === 'cash_sale' || entry.type === 'baki_collected') {
      totals[entry.channel] += entry.amountBdt;
    }
  }

  const grandTotal = totals.Cash + totals.bKash + totals.Nagad;
  if (grandTotal <= 0) {
    return (['Cash', 'bKash', 'Nagad'] as const).map((channel) => ({
      channel,
      amountBdt: 0,
      sharePct: 0,
    }));
  }

  // Largest-remainder rounding so positive channel percentages always sum strictly to 100
  const channels = ['Cash', 'bKash', 'Nagad'] as const;
  const raw = channels.map((channel) => {
    const exact = (totals[channel] / grandTotal) * 100;
    const floored = Math.floor(exact);
    return {
      channel,
      amountBdt: totals[channel],
      floored,
      remainder: totals[channel] > 0 ? exact - floored : -1,
    };
  });

  let remaining = 100 - raw.reduce((s, r) => s + r.floored, 0);
  const sortedByRem = [...raw].sort((a, b) => b.remainder - a.remainder);
  const bump = new Set<string>();
  for (const item of sortedByRem) {
    if (remaining <= 0 || item.amountBdt <= 0) break;
    bump.add(item.channel);
    remaining -= 1;
  }

  return raw.map((item) => ({
    channel: item.channel,
    amountBdt: item.amountBdt,
    sharePct: item.floored + (bump.has(item.channel) ? 1 : 0),
  }));
}
