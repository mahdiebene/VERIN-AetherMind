import type {
  FactorAttribution,
  LedgerEntry,
  MerchantProfile,
  RiskBand,
  ScoringInputs,
  VerinAssessment,
  LoanScheduleSummary,
} from '../types/verin';
import {
  calculateAmortizationBreakdown,
  computeBenfordProfile,
  computeChannelBreakdown,
  formatBdt,
  summarizeLedger,
} from '../utils/scoring';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

interface ScoreArcGaugeProps {
  score: number;
  previousScore?: number;
  riskBand: RiskBand;
  isBn?: boolean;
}

export function ScoreArcGauge({
  score,
  previousScore,
  riskBand,
  isBn = false,
}: ScoreArcGaugeProps) {
  const cx = 110;
  const cy = 108;
  const r = 74;

  const toAngle = (val: number) => {
    const norm = Math.max(0, Math.min(1, (val - 300) / 600));
    return 180 + norm * 180;
  };

  const activeAngle = toAngle(score);
  const marker = polarToCartesian(cx, cy, r, activeAngle);
  const prevMarker =
    previousScore !== undefined && previousScore !== score
      ? polarToCartesian(cx, cy, r, toAngle(previousScore))
      : null;

  const activeStroke =
    riskBand === 'Tier A'
      ? '#047857'
      : riskBand === 'Tier B'
      ? '#334155'
      : riskBand === 'Tier C'
      ? '#d97706'
      : '#dc2626';

  return (
    <svg
      viewBox="0 0 220 124"
      className="w-full max-w-[220px] h-auto select-none"
      role="img"
      aria-label={`Verin Score Gauge: ${score} out of 900 (${riskBand})`}
    >
      {/* Background Tier Segments: D (300-540), C (540-650), B (650-740), A (740-900) */}
      <path d={describeArc(cx, cy, r, 180, 250)} fill="none" stroke="#fee2e2" strokeWidth="14" strokeLinecap="butt" />
      <path d={describeArc(cx, cy, r, 252, 283)} fill="none" stroke="#fef3c7" strokeWidth="14" strokeLinecap="butt" />
      <path d={describeArc(cx, cy, r, 285, 310)} fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="butt" />
      <path d={describeArc(cx, cy, r, 312, 360)} fill="none" stroke="#d1fae5" strokeWidth="14" strokeLinecap="butt" />

      {/* Active score sweep */}
      <path
        d={describeArc(cx, cy, r, 180, Math.max(182, activeAngle))}
        fill="none"
        stroke={activeStroke}
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* Previous score ghost anchor during What-If stress simulation */}
      {prevMarker && (
        <circle
          cx={prevMarker.x}
          cy={prevMarker.y}
          r="5"
          fill="#ffffff"
          stroke="#64748b"
          strokeWidth="2"
          strokeDasharray="2 2"
        />
      )}

      {/* Current score indicator dot */}
      <circle
        cx={marker.x}
        cy={marker.y}
        r="7"
        fill="#ffffff"
        stroke={activeStroke}
        strokeWidth="3.5"
      />

      {/* Center Readout */}
      <text
        x={cx}
        y={cy - 18}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[30px] font-bold"
      >
        {score}
      </text>
      <text
        x={cx}
        y={cy + 3}
        textAnchor="middle"
        className="fill-slate-600 font-mono text-[12.5px] font-medium"
      >
        / 900 · {riskBand}
      </text>

      {/* Scale Endpoints */}
      <text x="26" y={cy + 14} textAnchor="middle" className="fill-slate-500 font-mono text-[11px]">
        300
      </text>
      <text x={cx} y="15" textAnchor="middle" className="fill-slate-500 font-mono text-[11px]">
        600
      </text>
      <text x="194" y={cy + 14} textAnchor="middle" className="fill-slate-500 font-mono text-[11px]">
        {isBn ? '৯০০' : '900'}
      </text>
    </svg>
  );
}

interface ShapWaterfallChartProps {
  baselineScore: number;
  finalScore: number;
  factors: FactorAttribution[];
}

export function ShapWaterfallChart({
  baselineScore,
  finalScore,
  factors,
}: ShapWaterfallChartProps) {
  const positiveSum = factors
    .filter((f) => f.points > 0)
    .reduce((sum, f) => sum + f.points, 0);
  const negativeSum = factors
    .filter((f) => f.points < 0)
    .reduce((sum, f) => sum + f.points, 0);
  const maxAbs = 110;

  return (
    <div className="space-y-2.5">
      {/* Bridge Equation Pill Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs">
        <div>
          <span className="text-[11px] text-slate-500 block">Baseline</span>
          <span className="font-mono font-semibold text-slate-800 tabular-nums">{baselineScore}</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-500 block">Positive Lift</span>
          <span className="font-mono font-semibold text-emerald-700 tabular-nums">+{positiveSum}</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-500 block">Risk / Penalty</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              negativeSum < 0 ? 'text-red-700' : 'text-slate-500'
            }`}
          >
            {negativeSum}
          </span>
        </div>
        <div className="sm:text-right">
          <span className="text-[11px] text-slate-500 block">Final Score</span>
          <span className="font-mono font-bold text-slate-900 tabular-nums">{finalScore}</span>
        </div>
      </div>

      {/* Axis Header */}
      <div className="flex sm:hidden items-center justify-between text-[10px] font-mono text-slate-400 px-0.5">
        <span>-110</span>
        <span className="text-slate-600 font-medium">0 (Baseline)</span>
        <span>+110</span>
      </div>
      <div className="hidden sm:grid grid-cols-12 items-center text-[11px] font-mono text-slate-400 px-1">
        <span className="col-span-5">Behavioral Feature</span>
        <div className="col-span-5 flex justify-between px-1">
          <span>-110</span>
          <span className="text-slate-600 font-medium">0 (Baseline)</span>
          <span>+110</span>
        </div>
        <span className="col-span-2 text-right">Impact</span>
      </div>

      {/* Diverging Tornado Rows */}
      <div className="space-y-2.5 sm:space-y-1.5">
        {factors.map((factor) => {
          const isPositive = factor.points >= 0;
          const pct = Math.min(50, Math.max(3, (Math.abs(factor.points) / maxAbs) * 50));

          return (
            <div key={factor.id} className="space-y-1 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-2">
              <div className="flex items-start justify-between gap-2 sm:block sm:col-span-5 min-w-0 sm:pr-1">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 sm:truncate">{factor.label}</div>
                  <div className="text-[11px] text-slate-500 sm:truncate">{factor.detail}</div>
                </div>
                <span
                  className={`sm:hidden font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    isPositive ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isPositive ? `+${factor.points}` : factor.points} pts
                </span>
              </div>

              <div className="sm:col-span-5 relative h-3.5 sm:h-4 bg-slate-100 rounded-sm overflow-hidden flex items-center">
                {/* Zero Centerline */}
                <div
                  className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-400/70 z-10"
                  aria-hidden="true"
                />
                {isPositive ? (
                  <div
                    className="absolute top-0.5 bottom-0.5 left-1/2 bg-emerald-700 rounded-r-xs transition-all duration-150"
                    style={{ width: `${pct}%` }}
                  />
                ) : (
                  <div
                    className="absolute top-0.5 bottom-0.5 bg-red-600 rounded-l-xs transition-all duration-150"
                    style={{ left: `${50 - pct}%`, width: `${pct}%` }}
                  />
                )}
              </div>

              <div
                className={`hidden sm:block sm:col-span-2 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                  isPositive ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {isPositive ? `+${factor.points}` : factor.points} pts
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface IntegrityAuditChartsProps {
  scoringInputs: ScoringInputs;
}

export function IntegrityAuditCharts({ scoringInputs }: IntegrityAuditChartsProps) {
  const benfordPoints = computeBenfordProfile(scoringInputs.benfordAnomalyScore);
  const maxPct = 48;
  const svgW = 300;
  const svgH = 82;
  const padL = 14;
  const padR = 10;
  const padT = 8;
  const padB = 16;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const stepX = plotW / benfordPoints.length;

  const expectedLinePoints = benfordPoints
    .map((pt, idx) => {
      const x = padL + idx * stepX + stepX / 2;
      const y = padT + plotH - (pt.expectedPct / maxPct) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const isAlert = scoringInputs.benfordAnomalyScore > 55;
  const isFlag = scoringInputs.benfordAnomalyScore > 25 && !isAlert;
  const barColor = isAlert ? '#dc2626' : isFlag ? '#d97706' : '#047857';

  const verifiedMfsBdt = Math.round(
    (scoringInputs.monthlyGrossSalesBdt * scoringInputs.mfsSharePct) / 100
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {/* Left: Benford's Law First-Digit Profile */}
      <div className="border border-slate-200 rounded-md p-3 bg-slate-50/50">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">
              Benford Leading-Digit Profile
            </h3>
            <p className="text-[11px] text-slate-500">Observed bars vs. natural curve</p>
          </div>
          <span
            className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
              isAlert
                ? 'bg-red-100 text-red-800'
                : isFlag
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            Idx {scoringInputs.benfordAnomalyScore}/100
          </span>
        </div>

        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto"
          role="img"
          aria-label="Benford's Law leading digit distribution versus expected natural distribution"
        >
          {/* Reference horizontal line at 30% */}
          <line
            x1={padL}
            y1={padT + plotH - (30 / maxPct) * plotH}
            x2={svgW - padR}
            y2={padT + plotH - (30 / maxPct) * plotH}
            stroke="#e2e8f0"
            strokeDasharray="3 3"
          />

          {benfordPoints.map((pt, idx) => {
            const bw = stepX * 0.56;
            const bx = padL + idx * stepX + (stepX - bw) / 2;
            const bh = Math.max(3, (pt.observedPct / maxPct) * plotH);
            const by = padT + plotH - bh;
            const isSpike = pt.observedPct - pt.expectedPct > 6;

            return (
              <g key={pt.digit}>
                <rect
                  x={bx}
                  y={by}
                  width={bw}
                  height={bh}
                  rx="2"
                  fill={isSpike ? '#dc2626' : barColor}
                  opacity={isSpike ? 0.95 : 0.82}
                />
                <text
                  x={bx + bw / 2}
                  y={svgH - 3}
                  textAnchor="middle"
                  className="fill-slate-600 font-mono text-[10px]"
                >
                  {pt.digit}
                </text>
              </g>
            );
          })}

          {/* Expected Benford Polyline */}
          <polyline
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.75"
            strokeDasharray="3 2"
            points={expectedLinePoints}
          />
          {benfordPoints.map((pt, idx) => {
            const cx = padL + idx * stepX + stepX / 2;
            const cy = padT + plotH - (pt.expectedPct / maxPct) * plotH;
            return <circle key={`exp-${pt.digit}`} cx={cx} cy={cy} r="2.2" fill="#0f172a" />;
          })}
        </svg>
      </div>

      {/* Right: Cash vs MFS Cross-Reconciliation & Utility Streak */}
      <div className="border border-slate-200 rounded-md p-3 bg-slate-50/50 flex flex-col justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">
            Sales vs. Verified MFS Anchor
          </h3>
          <p className="text-[11px] text-slate-500">
            Declared monthly turnover vs. bKash/Nagad inflow
          </p>
        </div>

        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-600">Declared Monthly Sales</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {formatBdt(scoringInputs.monthlyGrossSalesBdt)}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-200 rounded-xs overflow-hidden">
              <div
                className="h-full bg-slate-800 rounded-xs"
                style={{ width: scoringInputs.monthlyGrossSalesBdt > 0 ? '100%' : '0%' }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-600">Verified MFS Inflow</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  scoringInputs.mfsSharePct < 25 ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {formatBdt(verifiedMfsBdt)} ({scoringInputs.mfsSharePct}%)
              </span>
            </div>
            <div className="h-2 w-full bg-slate-200 rounded-xs overflow-hidden">
              <div
                className={`h-full rounded-xs transition-all duration-150 ${
                  scoringInputs.mfsSharePct < 25 ? 'bg-red-600' : 'bg-emerald-700'
                }`}
                style={{
                  width:
                    scoringInputs.mfsSharePct <= 0
                      ? '0%'
                      : `${Math.max(4, scoringInputs.mfsSharePct)}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-600">6-Mo Utility Streak</span>
          <div className="flex items-center gap-1">
            {Array.from({ length: 6 }, (_, i) => {
              const paidOnTime = i < scoringInputs.utilityOnTimeMonths6;
              return (
                <span
                  key={i}
                  title={`Month ${i + 1}: ${paidOnTime ? 'On-Time' : 'Late/Pending'}`}
                  className={`w-4 h-4 rounded-xs text-[9px] font-mono font-semibold flex items-center justify-center ${
                    paidOnTime
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface QueuePortfolioChartsProps {
  items: Array<{ merchant: MerchantProfile; assessment: VerinAssessment }>;
}

export function QueuePortfolioCharts({ items }: QueuePortfolioChartsProps) {
  const sorted = [...items].sort((a, b) => b.assessment.score - a.assessment.score);
  const totalRequested = items.reduce(
    (s, i) => s + i.merchant.loanApplication.requestedAmountBdt,
    0
  );
  const totalCap = items.reduce((s, i) => s + i.assessment.recommendedLimitBdt, 0);
  const maxMoney = Math.max(totalRequested, totalCap, 1);

  const verifiedCount = items.filter(
    (i) => i.assessment.integrityStatus === 'Verified'
  ).length;
  const flaggedCount = items.length - verifiedCount;
  const verifiedPct = Math.round((verifiedCount / Math.max(1, items.length)) * 100);
  const dashCirc = 2 * Math.PI * 24;
  const verifiedDash = (verifiedPct / 100) * dashCirc;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 7 Cols: Applicant Score Spectrum */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Portfolio Score Spectrum (300–900)
            </h2>
            <p className="text-xs text-slate-500">
              Instant visual separation of Tier A/B borrowers vs. anti-gaming flags
            </p>
          </div>
          <span className="font-mono text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
            Tier A ≥ 740
          </span>
        </div>

        <div className="space-y-2">
          {sorted.map(({ merchant, assessment }) => {
            const pct = Math.max(8, Math.round(((assessment.score - 300) / 600) * 100));
            const isAlert = assessment.integrityStatus === 'Anomaly Alert';
            const barBg = isAlert
              ? 'bg-red-600'
              : assessment.riskBand === 'Tier A'
              ? 'bg-emerald-700'
              : 'bg-slate-600';

            return (
              <div key={merchant.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_auto] sm:grid-cols-12 items-center gap-2 text-xs">
                <div className="sm:col-span-4 truncate font-medium text-slate-800">
                  {merchant.ownerName}
                </div>
                <div className="sm:col-span-6 relative h-3.5 bg-slate-100 rounded-xs overflow-hidden">
                  {/* Tier A threshold marker at 740 -> (740-300)/600 = 73.3% */}
                  <div
                    className="absolute top-0 bottom-0 border-l border-dashed border-slate-400 z-10"
                    style={{ left: '73.3%' }}
                    aria-hidden="true"
                  />
                  <div
                    className={`h-full rounded-xs ${barBg}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="sm:col-span-2 min-w-[44px] text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                  {assessment.score}{' '}
                  <span className={isAlert ? 'text-red-700' : 'text-slate-400'}>
                    {isAlert ? '!' : assessment.riskBand.replace('Tier ', '')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right 5 Cols: Capital Coverage & Integrity Donut */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Capital Capacity &amp; Tamper Audit Split
          </h2>
          <p className="text-xs text-slate-500">
            Requested working capital vs. cashflow-eligible limits
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90" role="img" aria-label={`${verifiedPct}% dossiers verified`}>
              <circle cx="32" cy="32" r="24" fill="none" stroke="#fee2e2" strokeWidth="8" />
              <circle
                cx="32"
                cy="32"
                r="24"
                fill="none"
                stroke="#047857"
                strokeWidth="8"
                strokeDasharray={`${verifiedDash.toFixed(1)} ${dashCirc.toFixed(1)}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-slate-900">
              {verifiedCount}/{items.length}
            </div>
          </div>

          <div className="flex-1 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700 inline-block" />
                Clean Verified
              </span>
              <span className="font-mono font-semibold text-emerald-700">{verifiedCount} files</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" />
                Benford / Burst Flag
              </span>
              <span className="font-mono font-semibold text-red-700">
                {flaggedCount} {flaggedCount === 1 ? 'file' : 'files'}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 space-y-2 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-600">Requested Principal</span>
              <span className="font-mono font-medium text-slate-900">{formatBdt(totalRequested)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-xs overflow-hidden">
              <div
                className="h-full bg-slate-700 rounded-xs"
                style={{
                  width:
                    totalRequested <= 0 ? '0%' : `${Math.max(4, Math.round((totalRequested / maxMoney) * 100))}%`,
                }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-600">Model-Eligible Cap</span>
              <span className="font-mono font-semibold text-emerald-700">{formatBdt(totalCap)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-xs overflow-hidden">
              <div
                className="h-full bg-emerald-700 rounded-xs"
                style={{
                  width: totalCap <= 0 ? '0%' : `${Math.max(4, Math.round((totalCap / maxMoney) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface HalkhataChartsProps {
  merchant: MerchantProfile;
  isBn: boolean;
}

export function HalkhataCashflowCharts({ merchant, isBn }: HalkhataChartsProps) {
  const summary = summarizeLedger(merchant.ledgerEntries);
  const channels = computeChannelBreakdown(merchant.ledgerEntries);
  const totalInflow = channels.reduce((s, c) => s + c.amountBdt, 0);

  const flowBars = [
    {
      label: isBn ? 'নগদ বিক্রি' : 'Cash Sales',
      value: summary.cashSales,
      color: 'bg-emerald-700',
    },
    {
      label: isBn ? 'বাকি আদায়' : 'Baki Collected',
      value: summary.bakiCollected,
      color: 'bg-emerald-500',
    },
    {
      label: isBn ? 'বাকি দেওয়া' : 'Baki Issued',
      value: summary.bakiIssued,
      color: 'bg-amber-600',
    },
    {
      label: isBn ? 'মালামাল ক্রয়' : 'Restock Cost',
      value: summary.restockExpense,
      color: 'bg-slate-600',
    },
  ];
  const maxFlow = Math.max(...flowBars.map((b) => b.value), 1);

  const cashPct = channels.find((c) => c.channel === 'Cash')?.sharePct ?? 0;
  const bkashPct = channels.find((c) => c.channel === 'bKash')?.sharePct ?? 0;
  const nagadPct = channels.find((c) => c.channel === 'Nagad')?.sharePct ?? 0;

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          {isBn ? 'লেনদেন ও মাধ্যম বিশ্লেষণ' : 'Cashflow & Channel Breakdown'}
        </h2>
        <span className="font-mono text-[11px] text-emerald-700 font-medium whitespace-nowrap shrink-0">
          {isBn ? 'মোট প্রবাহ' : 'Inflow'} {formatBdt(totalInflow)}
        </span>
      </div>

      {/* Stacked Channel Bar */}
      <div>
        <div className="flex h-3 w-full rounded-sm overflow-hidden bg-slate-100">
          {cashPct > 0 && (
            <div className="bg-slate-700" style={{ width: `${cashPct}%` }} title={`Cash ${cashPct}%`} />
          )}
          {bkashPct > 0 && (
            <div className="bg-emerald-700" style={{ width: `${bkashPct}%` }} title={`bKash ${bkashPct}%`} />
          )}
          {nagadPct > 0 && (
            <div className="bg-amber-600" style={{ width: `${nagadPct}%` }} title={`Nagad ${nagadPct}%`} />
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-slate-700" />
            {isBn ? 'নগদ' : 'Cash'} <strong className="font-mono text-slate-900">{cashPct}%</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-emerald-700" />
            bKash <strong className="font-mono text-emerald-800">{bkashPct}%</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-amber-600" />
            Nagad <strong className="font-mono text-slate-900">{nagadPct}%</strong>
          </span>
        </div>
      </div>

      {/* Ledger Category Bars */}
      <div className="pt-2 border-t border-slate-200 space-y-1.5">
        {flowBars.map((bar) => (
          <div key={bar.label} className="space-y-0.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">{bar.label}</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {formatBdt(bar.value)}
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-xs overflow-hidden">
              <div
                className={`h-full rounded-xs ${bar.color}`}
                style={{
                  width:
                    bar.value <= 0 ? '0%' : `${Math.max(4, Math.round((bar.value / maxFlow) * 100))}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

interface SignalsVerificationChartsProps {
  merchant: MerchantProfile;
  isBn: boolean;
}

export function SignalsVerificationCharts({
  merchant,
  isBn,
}: SignalsVerificationChartsProps) {
  const { monthlyGrossSalesBdt, mfsSharePct, utilityOnTimeMonths6, salesStabilityPct } =
    merchant.scoringInputs;
  const verifiedMfs = Math.round((monthlyGrossSalesBdt * mfsSharePct) / 100);
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dashCirc = 2 * Math.PI * 30;
  const mfsDash = (mfsSharePct / 100) * dashCirc;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
      {/* Left 7 Cols: MFS Cashflow Reconciliation */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? 'হালখাতা ও MFS সমন্বয় বিশ্লেষণ' : 'Cashflow-to-MFS Anchor Reconciliation'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'ঘোষিত মাসিক বিক্রির বিপরীতে যাচাইকৃত ডিজিটাল লেনদেন'
                : 'Share of self-reported Halkhata revenue backed by consent-verified bKash/Nagad traces'}
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-700 whitespace-nowrap">
            {salesStabilityPct}% {isBn ? 'স্থিতিশীলতা' : 'stability'}
          </span>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 80 80" className="w-24 h-24 -rotate-90" role="img" aria-label={`${mfsSharePct}% verified via MFS`}>
              <circle cx="40" cy="40" r="30" fill="none" stroke="#e2e8f0" strokeWidth="9" />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#047857"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${mfsDash.toFixed(1)} ${dashCirc.toFixed(1)}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-lg font-bold text-slate-900">{mfsSharePct}%</span>
              <span className="text-[10px] text-slate-500">MFS</span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">
                  {isBn ? 'মাসিক ঘোষিত বিক্রি' : 'Declared Gross Sales'}
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatBdt(monthlyGrossSalesBdt)}
                </span>
              </div>
              <div className="h-3 bg-slate-100 rounded-xs overflow-hidden">
                <div className="h-full bg-slate-800 rounded-xs" style={{ width: '100%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">
                  {isBn ? 'যাচাইকৃত বিকাশ/নগদ প্রবাহ' : 'Verified bKash / Nagad Inflow'}
                </span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {formatBdt(verifiedMfs)}
                </span>
              </div>
              <div className="h-3 bg-slate-100 rounded-xs overflow-hidden">
                <div
                  className="h-full bg-emerald-700 rounded-xs"
                  style={{ width: mfsSharePct <= 0 ? '0%' : `${Math.max(4, mfsSharePct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right 5 Cols: 6-Month Utility Punctuality Chart */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-6 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? '৬ মাসের বিদ্যুৎ বিল সময়ানুবর্তিতা' : '6-Month Utility Punctuality'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn ? 'নির্ধারিত তারিখের আগে পরিশোধিত বিল' : 'DESCO / DPDC / Palli Bidyut monthly status'}
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-emerald-700 shrink-0">
            {utilityOnTimeMonths6}/6
          </span>
        </div>

        <div className="mt-4 grid grid-cols-6 gap-2 items-end h-24">
          {months.map((m, idx) => {
            const onTime = idx < utilityOnTimeMonths6;
            return (
              <div key={m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  title={`${m}: ${onTime ? 'Paid On-Time' : 'Late / Pending'}`}
                  className={`w-full rounded-t-sm flex items-center justify-center font-mono text-[11px] font-bold transition-all duration-150 ${
                    onTime
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-200 text-amber-900 border border-amber-400'
                  }`}
                  style={{ height: onTime ? '84%' : '44%' }}
                >
                  {onTime ? '✓' : '!'}
                </div>
                <span className="font-mono text-[10px] text-slate-600">{m}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700 inline-block" />
            {isBn ? 'সময়মতো পরিশোধ' : 'Paid before due date'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-300 border border-amber-500 inline-block" />
            {isBn ? 'বিলম্বিত' : 'Late / pending'}
          </span>
        </div>
      </section>
    </div>
  );
}

interface LoanComparisonChartsProps {
  schedule: LoanScheduleSummary;
  isBn: boolean;
}

export function LoanComparisonCharts({ schedule, isBn }: LoanComparisonChartsProps) {
  const amortization = calculateAmortizationBreakdown(
    schedule.principalBdt,
    schedule.tenorMonths,
    schedule.annualRatePct
  );
  const maxInterest = Math.max(schedule.dadonInterestComparisonBdt, schedule.totalInterestBdt, 1);
  const maxEmiBar = Math.max(
    ...amortization.map((r) => r.principalPaidBdt + r.interestPaidBdt),
    1
  );
  const savingsPct =
    schedule.dadonInterestComparisonBdt > 0
      ? Math.round((schedule.interestSavedVsDadonBdt / schedule.dadonInterestComparisonBdt) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5">
      {/* Left 6 Cols: VERIN vs Informal Dadon Cost Bar Comparison */}
      <section className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? 'সুদের খরচ: ভেরিন বনাম দাদন' : 'Interest Cost: VERIN Bank vs. Informal Dadon'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? `${schedule.tenorMonths} মাসের মেয়াদে মোট সুদের তুলনা`
                : `Total borrowing cost over ${schedule.tenorMonths} months for ${formatBdt(schedule.principalBdt)}`}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 font-mono text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
            {savingsPct}% {isBn ? 'সাশ্রয়' : 'lower'}
          </span>
        </div>

        <div className="space-y-3 pt-0.5">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-emerald-900">
                {isBn ? `ভেরিন অংশীদার ব্যাংক (${schedule.annualRatePct}% APR)` : `VERIN Partner Bank (${schedule.annualRatePct}% APR)`}
              </span>
              <span className="font-mono font-bold text-emerald-700 tabular-nums">
                {formatBdt(schedule.totalInterestBdt)}
              </span>
            </div>
            <div className="h-4 bg-slate-100 rounded-sm overflow-hidden">
              <div
                className="h-full bg-emerald-700 rounded-sm transition-all duration-150"
                style={{
                  width:
                    schedule.totalInterestBdt <= 0
                      ? '0%'
                      : `${Math.max(4, Math.round((schedule.totalInterestBdt / maxInterest) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-red-800">
                {isBn ? 'মহাজনী দাদন (মাসিক ৬%)' : 'Informal Dadon Lender (6%/mo)'}
              </span>
              <span className="font-mono font-bold text-red-700 tabular-nums">
                {formatBdt(schedule.dadonInterestComparisonBdt)}
              </span>
            </div>
            <div className="h-4 bg-slate-100 rounded-sm overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-sm"
                style={{ width: schedule.dadonInterestComparisonBdt > 0 ? '100%' : '0%' }}
              />
            </div>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-600">
            {isBn ? 'ব্যবসায় ধরে রাখা নগদ সাশ্রয়' : 'Working capital retained by merchant'}
          </span>
          <span className="font-mono text-base font-bold text-emerald-700 whitespace-nowrap shrink-0">
            +{formatBdt(schedule.interestSavedVsDadonBdt)}
          </span>
        </div>
      </section>

      {/* Right 6 Cols: Monthly Principal vs Interest Stacked Bars */}
      <section className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isBn ? 'মাসিক কিস্তির আসল বনাম সুদ বিভাজন' : 'Monthly EMI Breakdown (Principal vs. Interest)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? 'প্রতি মাসের কিস্তিতে কতটুকু আসল পরিশোধ হচ্ছে'
                : `${schedule.tenorMonths} equal monthly installments of ${formatBdt(schedule.monthlyInstallmentBdt)}`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700" />
              {isBn ? 'আসল' : 'Principal'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
              {isBn ? 'সুদ' : 'Interest'}
            </span>
          </div>
        </div>

        <div
          className="mt-4 grid gap-1 sm:gap-2 items-end h-24"
          style={{ gridTemplateColumns: `repeat(${amortization.length}, minmax(0, 1fr))` }}
        >
          {amortization.map((row) => {
            const total = row.principalPaidBdt + row.interestPaidBdt;
            const totalH = total <= 0 ? 0 : Math.max(20, Math.round((total / maxEmiBar) * 100));
            const intPct =
              total > 0 && row.interestPaidBdt > 0
                ? Math.max(4, Math.round((row.interestPaidBdt / total) * 100))
                : 0;
            const prinPct = total > 0 ? 100 - intPct : 0;

            return (
              <div key={row.month} className="flex flex-col items-center gap-1 h-full justify-end min-w-0">
                <div
                  className="w-full max-w-[38px] flex flex-col rounded-t-sm overflow-hidden"
                  style={{ height: `${totalH}%` }}
                  title={`M${row.month}: Principal ${formatBdt(row.principalPaidBdt)} / Interest ${formatBdt(row.interestPaidBdt)}`}
                >
                  <div className="bg-amber-500 w-full" style={{ height: `${intPct}%` }} />
                  <div className="bg-emerald-700 w-full" style={{ height: `${prinPct}%` }} />
                </div>
                <span className="font-mono text-[9px] sm:text-[10px] text-slate-500 truncate">M{row.month}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface PortfolioImpactRow {
  merchant: MerchantProfile;
  assessment: VerinAssessment;
  schedule: LoanScheduleSummary;
  projectedAnnualOutputLift: number;
}

interface PortfolioImpactChartsProps {
  rows: PortfolioImpactRow[];
  womenLedCount: number;
  zeroCibCount: number;
}

export function PortfolioImpactCharts({
  rows,
  womenLedCount,
  zeroCibCount,
}: PortfolioImpactChartsProps) {
  const maxCap = Math.max(...rows.map((r) => r.assessment.recommendedLimitBdt), 1);
  const zeroCibPct = Math.round((zeroCibCount / Math.max(1, rows.length)) * 100);
  const womenPct = Math.round((womenLedCount / Math.max(1, rows.length)) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
      {/* Left 5 Cols: Bangladesh Bank NFIS Inclusion Wedge + Inclusion Mix */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            SDG 8.10.2 Financial Inclusion Wedge
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Bangladesh Bank NFIS adult account vs. MFS penetration gap
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium text-slate-800">Adult MFS Adoption (bKash/Nagad)</span>
              <span className="font-mono font-bold text-emerald-700">45.0%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-xs overflow-hidden">
              <div className="h-full bg-emerald-700 rounded-xs" style={{ width: '45%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium text-slate-700">Traditional Bank Accounts</span>
              <span className="font-mono font-semibold text-slate-700">28.8%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-xs overflow-hidden">
              <div className="h-full bg-slate-600 rounded-xs" style={{ width: '28.8%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium text-slate-700">Formal Bank Share to Micro-MSMEs</span>
              <span className="font-mono font-semibold text-red-700">14.0%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-xs overflow-hidden">
              <div className="h-full bg-red-600 rounded-xs" style={{ width: '14%' }} />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded px-3 py-2">
            <span className="font-mono text-base font-bold text-emerald-800">{zeroCibPct}%</span>
            <span className="block text-[11px] text-emerald-900">First-Time Zero-CIB</span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2">
            <span className="font-mono text-base font-bold text-slate-900">{womenPct}%</span>
            <span className="block text-[11px] text-slate-600">Women-Led MSMEs</span>
          </div>
        </div>
      </section>

      {/* Right 7 Cols: Eligible Working Capital & Dadon Saved by Enterprise */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Unlocked Working Capital &amp; Household Interest Saved
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enterprise-by-enterprise credit capacity vs. informal dadon savings
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700" />
              Credit Cap
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
              Dadon Saved
            </span>
          </div>
        </div>

        <div className="space-y-3 sm:space-y-2.5">
          {rows.map(({ merchant, assessment, schedule }) => {
            const capPct =
              assessment.recommendedLimitBdt <= 0
                ? 0
                : Math.max(4, Math.round((assessment.recommendedLimitBdt / maxCap) * 100));
            const savePct =
              schedule.interestSavedVsDadonBdt <= 0
                ? 0
                : Math.max(3, Math.round((schedule.interestSavedVsDadonBdt / maxCap) * 100));
            return (
              <div key={merchant.id} className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-2 text-xs">
                <div className="sm:col-span-4 min-w-0">
                  <div className="sm:truncate">
                    <span className="font-medium text-slate-900">{merchant.ownerName}</span>
                    <span className="text-[11px] text-slate-500 ml-1">({merchant.district})</span>
                  </div>
                </div>
                <div className="sm:col-span-5 space-y-1">
                  <div className="h-2 bg-slate-100 rounded-xs overflow-hidden">
                    <div className="h-full bg-emerald-700 rounded-xs" style={{ width: `${capPct}%` }} />
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-xs" style={{ width: `${savePct}%` }} />
                  </div>
                  <div className="flex sm:hidden items-center justify-between gap-2 font-mono tabular-nums text-[11px] pt-0.5">
                    <span className="font-semibold text-emerald-700 whitespace-nowrap">
                      Cap {formatBdt(assessment.recommendedLimitBdt)}
                    </span>
                    <span className="text-slate-500 whitespace-nowrap">
                      Saved {formatBdt(schedule.interestSavedVsDadonBdt)}
                    </span>
                  </div>
                </div>
                <div className="hidden sm:block sm:col-span-3 text-right font-mono tabular-nums whitespace-nowrap">
                  <span className="font-semibold text-emerald-700">
                    {formatBdt(assessment.recommendedLimitBdt)}
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    saved {formatBdt(schedule.interestSavedVsDadonBdt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
