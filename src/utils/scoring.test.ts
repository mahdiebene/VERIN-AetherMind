import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLedgerEntryToMerchant,
  calculateAmortizationBreakdown,
  calculateLoanSchedule,
  calculateVerinAssessment,
  computeBenfordProfile,
  computeChannelBreakdown,
  formatBdt,
  summarizeLedger,
} from './scoring';
import { INITIAL_MERCHANTS } from '../data/merchants';

test('Verin score stays strictly within 300–900 bounds and reconciles factor points', () => {
  const strong = calculateVerinAssessment(INITIAL_MERCHANTS[0].scoringInputs);
  assert.ok(strong.score >= 300 && strong.score <= 900);
  assert.equal(strong.riskBand, 'Tier A');
  assert.equal(strong.integrityStatus, 'Verified');

  const summed = strong.baselineScore + strong.factors.reduce((acc, f) => acc + f.points, 0);
  assert.equal(strong.score, Math.max(300, Math.min(900, summed)));
});

test('Anti-gaming Benford anomaly alert penalizes score and blocks Tier A/B instant eligibility', () => {
  const flaggedMerchant = INITIAL_MERCHANTS.find((m) => m.id === 'm-sohel-05');
  assert.ok(flaggedMerchant);
  const assessment = calculateVerinAssessment(flaggedMerchant.scoringInputs);

  assert.equal(assessment.integrityStatus, 'Anomaly Alert');
  assert.ok(assessment.riskBand === 'Tier C' || assessment.riskBand === 'Tier D');
  const integrityFactor = assessment.factors.find((f) => f.id === 'integrity');
  assert.ok(integrityFactor && integrityFactor.points < -50);
});

test('Monotonic sensitivity: improving utility punctuality and baki recovery raises score', () => {
  const baseInputs = { ...INITIAL_MERCHANTS[2].scoringInputs };
  const base = calculateVerinAssessment(baseInputs);
  const improved = calculateVerinAssessment({
    ...baseInputs,
    utilityOnTimeMonths6: 6,
    bakiRecoveryPct: 92,
  });

  assert.ok(improved.score > base.score);
  assert.ok(improved.recommendedLimitBdt >= base.recommendedLimitBdt);
});

test('Loan schedule computes positive EMI and shows savings vs informal dadon benchmark', () => {
  const schedule = calculateLoanSchedule(30000, 6, 12.0);
  assert.ok(schedule.monthlyInstallmentBdt > 5000);
  assert.equal(schedule.totalPayableBdt, schedule.principalBdt + schedule.totalInterestBdt);
  assert.ok(schedule.interestSavedVsDadonBdt > 5000);
});

test('Logging a new MFS cash sale updates merchant ledger and increases monthly turnover', () => {
  const rahim = INITIAL_MERCHANTS[0];
  const updated = applyLedgerEntryToMerchant(rahim, {
    id: 'test-entry-1',
    date: '2026-12-04',
    type: 'cash_sale',
    counterparty: 'Test Buyer',
    note: 'Rice & oil',
    amountBdt: 5000,
    channel: 'bKash',
  });

  assert.equal(updated.ledgerEntries.length, rahim.ledgerEntries.length + 1);
  assert.equal(updated.ledgerEntries[0].id, 'test-entry-1');
  assert.equal(
    updated.scoringInputs.monthlyGrossSalesBdt,
    rahim.scoringInputs.monthlyGrossSalesBdt + 5000
  );
  assert.ok(updated.scoringInputs.mfsSharePct >= rahim.scoringInputs.mfsSharePct);

  const summary = summarizeLedger(updated.ledgerEntries);
  assert.ok(summary.cashSales >= 5000);
  assert.equal(formatBdt(42500), '৳ 42,500');
});

test('Benford profile remains close to expected for clean merchants and spikes on anomalies', () => {
  const clean = computeBenfordProfile(12);
  const flagged = computeBenfordProfile(76);
  assert.equal(clean.length, 9);
  assert.ok(Math.abs(clean[0].observedPct - clean[0].expectedPct) < 3.0);
  assert.ok(flagged[0].observedPct > flagged[0].expectedPct + 8.0);
  assert.ok(flagged[4].observedPct > flagged[4].expectedPct + 8.0);
});

test('Amortization breakdown retires full principal over tenor', () => {
  const rows = calculateAmortizationBreakdown(40000, 6, 10.5);
  assert.equal(rows.length, 6);
  assert.equal(rows[rows.length - 1].remainingBalanceBdt, 0);
  const totalPrincipal = rows.reduce((s, r) => s + r.principalPaidBdt, 0);
  assert.equal(totalPrincipal, 40000);
});

test('Channel breakdown captures live bKash inflow shift', () => {
  const rahim = INITIAL_MERCHANTS[0];
  const before = computeChannelBreakdown(rahim.ledgerEntries);
  const updated = applyLedgerEntryToMerchant(rahim, {
    id: 'test-bkash-1',
    date: '2026-12-04',
    type: 'cash_sale',
    counterparty: 'Tea Stall',
    note: 'Oil & rice',
    amountBdt: 4500,
    channel: 'bKash',
  });
  const after = computeChannelBreakdown(updated.ledgerEntries);
  const beforeBkash = before.find((c) => c.channel === 'bKash')!.amountBdt;
  const afterBkash = after.find((c) => c.channel === 'bKash')!.amountBdt;
  assert.equal(afterBkash, beforeBkash + 4500);
});

test('Channel breakdown returns all zeros when no inflows exist and sums to 100% otherwise', () => {
  const zeroOnlyExpense = computeChannelBreakdown([
    {
      id: 'exp-1',
      date: '2026-12-04',
      type: 'restock_expense',
      counterparty: 'Wholesale',
      note: 'Stock',
      amountBdt: 5000,
      channel: 'Nagad',
    },
  ]);
  assert.deepEqual(
    zeroOnlyExpense.map((c) => c.sharePct),
    [0, 0, 0]
  );

  const balanced = computeChannelBreakdown([
    { id: 'c1', date: '2026-12-04', type: 'cash_sale', counterparty: 'A', note: '', amountBdt: 505, channel: 'Cash' },
    { id: 'c2', date: '2026-12-04', type: 'cash_sale', counterparty: 'B', note: '', amountBdt: 495, channel: 'bKash' },
  ]);
  assert.equal(
    balanced.reduce((s, c) => s + c.sharePct, 0),
    100
  );
  assert.equal(balanced.find((c) => c.channel === 'Nagad')!.sharePct, 0);
});

test('Tier D profile receives zero recommended credit limit and zero EMI on zero principal', () => {
  const highRisk = calculateVerinAssessment({
    activeLedgerDays90: 15,
    monthlyGrossSalesBdt: 80000,
    salesStabilityPct: 30,
    mfsSharePct: 5,
    bakiRecoveryPct: 40,
    utilityOnTimeMonths6: 1,
    benfordAnomalyScore: 80,
  });
  assert.equal(highRisk.riskBand, 'Tier D');
  assert.equal(highRisk.recommendedLimitBdt, 0);
  assert.equal(highRisk.integrityStatus, 'Anomaly Alert');

  const zeroSchedule = calculateLoanSchedule(0, 6, highRisk.indicativeAprPct);
  assert.equal(zeroSchedule.monthlyInstallmentBdt, 0);
  assert.equal(zeroSchedule.totalPayableBdt, 0);
});
