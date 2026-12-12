import React, { useMemo, useState } from 'react';
import { GiftCityFund, InvestorMandate } from '../data/giftCityFunds';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface LrsTaxSimulatorProps {
  funds: GiftCityFund[];
  mandate: InvestorMandate;
}

const LINE_COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#A855F7', '#F43F5E'];

type DisplayCurrency = 'USD' | 'INR';

function formatInrCompact(amount: number): string {
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)}Cr`;
  }
  return `₹${(amount / 100_000).toFixed(2)}L`;
}

export const LrsTaxSimulator: React.FC<LrsTaxSimulatorProps> = ({
  funds,
  mandate,
}) => {
  const [investmentInrLakhs, setInvestmentInrLakhs] = useState<number>(15);
  const [usdInrRate, setUsdInrRate] = useState<number>(85.5);
  const [horizonYears, setHorizonYears] = useState<number>(5);
  const [assumedGrossReturnPct, setAssumedGrossReturnPct] = useState<number>(10);
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>('USD');
  const [annualInrDepPct, setAnnualInrDepPct] = useState<number>(3.2);

  const investmentInr = investmentInrLakhs * 100_000;
  const investmentUsd = investmentInr / usdInrRate;

  // Official Indian LRS TCS Rule: 20% TCS on remittances exceeding ₹10,00,000 per FY
  const lrsTcsThreshold = 1_000_000;
  const taxableTcsBase = mandate === 'resident' ? Math.max(0, investmentInr - lrsTcsThreshold) : 0;
  const tcsAmountInr = taxableTcsBase * 0.2;
  const totalCashRequiredInr = investmentInr + tcsAmountInr;
  const exceedsAnnualLrsCap = mandate === 'resident' && investmentUsd > 250_000;

  const projectedEndingFx = usdInrRate * Math.pow(1 + annualInrDepPct / 100, horizonYears);

  const projections = useMemo(() => {
    const depRate = displayCurrency === 'INR' ? annualInrDepPct / 100 : 0;

    return funds.slice(0, 5).map((fund, idx) => {
      const feeRate = fund.effectiveAnnualFeePct / 100;
      const grossRate = assumedGrossReturnPct / 100;
      const netRate = grossRate - feeRate;

      const points: {
        year: number;
        netValueUsd: number;
        netValueInr: number;
        feeDragUsd: number;
        feeDragInr: number;
      }[] = [];

      for (let y = 0; y <= horizonYears; y += 1) {
        const fxAtYear = usdInrRate * Math.pow(1 + depRate, y);
        const grossValUsd = investmentUsd * Math.pow(1 + grossRate, y);
        const netValUsd = investmentUsd * Math.pow(1 + netRate, y);
        const dragUsd = grossValUsd - netValUsd;

        points.push({
          year: y,
          netValueUsd: netValUsd,
          netValueInr: netValUsd * fxAtYear,
          feeDragUsd: dragUsd,
          feeDragInr: dragUsd * fxAtYear,
        });
      }

      const finalPoint = points[points.length - 1];
      const meetsTicket = investmentUsd >= fund.minTicketInitialUSD;

      // Effective CAGR in selected currency
      const initialBase = displayCurrency === 'USD' ? investmentUsd : investmentInr;
      const finalBase =
        displayCurrency === 'USD' ? finalPoint.netValueUsd : finalPoint.netValueInr;
      const effectiveCagrPct =
        (Math.pow(finalBase / Math.max(initialBase, 1), 1 / horizonYears) - 1) * 100;

      // Extra INR value gained strictly from USD appreciation over INR
      const fxTailwindInr =
        finalPoint.netValueUsd * projectedEndingFx - finalPoint.netValueUsd * usdInrRate;

      return {
        fund,
        color: LINE_COLORS[idx % LINE_COLORS.length],
        points,
        finalNetUsd: finalPoint.netValueUsd,
        finalNetInr: finalPoint.netValueInr,
        totalFeeDragUsd: finalPoint.feeDragUsd,
        totalFeeDragInr: finalPoint.feeDragInr,
        effectiveCagrPct,
        fxTailwindInr,
        meetsTicket,
      };
    });
  }, [
    funds,
    investmentUsd,
    investmentInr,
    usdInrRate,
    horizonYears,
    assumedGrossReturnPct,
    displayCurrency,
    annualInrDepPct,
    projectedEndingFx,
  ]);

  // SVG chart coordinates scaled to active currency
  const width = 520;
  const height = 220;
  const padL = 58;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const seriesValues = projections.flatMap((p) =>
    p.points.map((pt) => (displayCurrency === 'USD' ? pt.netValueUsd : pt.netValueInr))
  );
  const startBase = displayCurrency === 'USD' ? investmentUsd : investmentInr;

  const maxVal = Math.max(...seriesValues, startBase * 1.15);
  const minVal = startBase * 0.92;

  const getX = (yr: number) => padL + (yr / horizonYears) * plotW;
  const getY = (val: number) => {
    const ratio = (val - minVal) / Math.max(maxVal - minVal, 1);
    return padT + plotH - ratio * plotH;
  };

  const formatAxisLabel = (val: number) => {
    if (displayCurrency === 'USD') {
      return val >= 1000 ? `$${Math.round(val / 1000)}k` : `$${Math.round(val)}`;
    }
    return formatInrCompact(val);
  };

  return (
    <section id="tax-lrs" className="glass-panel rounded-2xl p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="text-xs font-medium text-emerald-400 mb-1">
            LRS Compliance &amp; Compounding Fee Drag Simulator
          </div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Net {displayCurrency === 'USD' ? 'USD' : 'INR-Adjusted'} Wealth &amp; 20% LRS TCS Impact
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Model your INR remittance under RBI&apos;s $250,000/FY LRS limit, inspect the refundable 20% TCS above ₹10 Lakh, and toggle between pure USD and INR-adjusted returns.
          </p>
        </div>

        {/* USD vs INR-Adjusted Return Toggle */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div
            role="group"
            aria-label="Projection currency return view"
            className="inline-flex items-center p-1 rounded-xl bg-black/45 border border-white/[0.1]"
          >
            <button
              type="button"
              onClick={() => setDisplayCurrency('USD')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                displayCurrency === 'USD'
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              USD Returns
            </button>
            <button
              type="button"
              onClick={() => setDisplayCurrency('INR')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                displayCurrency === 'INR'
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              INR-Adjusted (+FX)
            </button>
          </div>
          <div className="text-[11px] text-slate-400 font-mono tabular-nums">
            Spot: 1 USD = ₹{usdInrRate.toFixed(2)}
            {displayCurrency === 'INR' ? ` · Y${horizonYears}: ₹${projectedEndingFx.toFixed(2)}` : ''}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-300 font-medium">Investment Amount (INR)</span>
              <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                ₹{investmentInrLakhs.toFixed(1)}L (${Math.round(investmentUsd).toLocaleString()} USD)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={250}
              step={1}
              value={investmentInrLakhs}
              onChange={(e) => setInvestmentInrLakhs(Number(e.target.value))}
              className="terminal-slider w-full"
              aria-label="Investment amount in INR Lakhs"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
              <span>₹1L</span>
              <span>₹10L (TCS Free)</span>
              <span>₹1.3Cr ($150k AIF)</span>
              <span>₹2.5Cr</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Horizon</span>
                <span className="font-mono tabular-nums text-white">{horizonYears} yrs</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={horizonYears}
                onChange={(e) => setHorizonYears(Number(e.target.value))}
                className="terminal-slider w-full"
                aria-label="Holding horizon in years"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Assumed USD CAGR</span>
                <span className="font-mono tabular-nums text-white">{assumedGrossReturnPct}%</span>
              </div>
              <input
                type="range"
                min={6}
                max={15}
                step={0.5}
                value={assumedGrossReturnPct}
                onChange={(e) => setAssumedGrossReturnPct(Number(e.target.value))}
                className="terminal-slider w-full"
                aria-label="Assumed gross annual USD return percentage"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Spot USD / INR</span>
                <span className="font-mono tabular-nums text-slate-200">₹{usdInrRate.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={80}
                max={92}
                step={0.25}
                value={usdInrRate}
                onChange={(e) => setUsdInrRate(Number(e.target.value))}
                className="terminal-slider w-full"
                aria-label="USD to INR exchange rate"
              />
            </div>

            <div className={displayCurrency === 'INR' ? 'opacity-100' : 'opacity-45'}>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Annual INR Dep.</span>
                <span className="font-mono tabular-nums text-amber-400">
                  {displayCurrency === 'INR' ? `+${annualInrDepPct.toFixed(1)}%/yr` : 'Off (USD)'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.2}
                disabled={displayCurrency !== 'INR'}
                value={annualInrDepPct}
                onChange={(e) => setAnnualInrDepPct(Number(e.target.value))}
                className="terminal-slider w-full disabled:cursor-not-allowed"
                aria-label="Assumed annual INR depreciation versus USD"
              />
            </div>
          </div>

          {/* LRS Cash-Flow Breakdown */}
          <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Net Capital Invested (USD)</span>
              <span className="font-mono tabular-nums font-semibold text-white">
                ${Math.round(investmentUsd).toLocaleString()} USD
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">
                {mandate === 'resident'
                  ? '20% LRS TCS (> ₹10L/FY, ITR refundable)'
                  : 'NRI LRS TCS Applicability'}
              </span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  tcsAmountInr > 0 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {mandate === 'resident'
                  ? `₹${Math.round(tcsAmountInr).toLocaleString('en-IN')}`
                  : 'Exempt (₹0)'}
              </span>
            </div>
            {displayCurrency === 'INR' && projections[0] && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">
                  #1 Pick FX Tailwind ({horizonYears}Y USD Appreciation)
                </span>
                <span className="font-mono tabular-nums font-semibold text-emerald-400">
                  +{formatInrCompact(projections[0].fxTailwindInr)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <span className="text-slate-200 font-medium">Upfront Bank Outflow Required</span>
              <span className="font-mono tabular-nums font-semibold text-white">
                ₹{Math.round(totalCashRequiredInr).toLocaleString('en-IN')}
              </span>
            </div>

            {exceedsAnnualLrsCap ? (
              <div className="flex items-start gap-2 pt-2 text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Exceeds single-resident $250,000/FY LRS limit. Split across family members or two financial years.
                </span>
              </div>
            ) : mandate === 'resident' && tcsAmountInr === 0 ? (
              <div className="flex items-start gap-2 pt-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Within ₹10L annual LRS threshold — zero 20% TCS upfront cash lockup.</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 pt-2 text-slate-400">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
                <span>
                  {mandate === 'resident'
                    ? '20% TCS is not an extra cost; claim credit against advance tax or refund when filing ITR.'
                    : 'NRIs remit directly via foreign/NRE accounts with zero LRS limits and Section 10(4D) exemptions.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* SVG Trajectory & Fee Drag Comparison */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.07] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-300">
                {displayCurrency === 'USD'
                  ? `Projected Net Value in USD (${assumedGrossReturnPct}% Gross USD CAGR Minus Fund TER)`
                  : `Projected Net Value in INR (${assumedGrossReturnPct}% USD CAGR + ${annualInrDepPct.toFixed(1)}% INR Dep. Minus TER)`}
              </span>
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
              {/* Horizontal grid lines */}
              {[0, 0.33, 0.66, 1].map((t) => {
                const val = minVal + t * (maxVal - minVal);
                const y = getY(val);
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={width - padR}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y}
                      textAnchor="end"
                      dominantBaseline="middle"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {formatAxisLabel(val)}
                    </text>
                  </g>
                );
              })}

              {/* Year ticks */}
              {Array.from({ length: horizonYears + 1 }, (_, yr) => {
                const x = getX(yr);
                if (horizonYears > 6 && yr % 2 !== 0 && yr !== horizonYears) return null;
                return (
                  <text
                    key={yr}
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    Y{yr}
                  </text>
                );
              })}

              {/* Growth Curves */}
              {projections.map((proj) => {
                const pathD = proj.points
                  .map((pt, i) => {
                    const yVal = displayCurrency === 'USD' ? pt.netValueUsd : pt.netValueInr;
                    return `${i === 0 ? 'M' : 'L'} ${getX(pt.year).toFixed(1)} ${getY(yVal).toFixed(1)}`;
                  })
                  .join(' ');
                const lastPt = proj.points[proj.points.length - 1];
                const lastYVal =
                  displayCurrency === 'USD' ? lastPt.netValueUsd : lastPt.netValueInr;
                return (
                  <g key={proj.fund.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={proj.color}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={getX(lastPt.year)}
                      cy={getY(lastYVal)}
                      r={4}
                      fill={proj.color}
                      stroke="#07090D"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Fee Drag Summary Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-slate-400">
                  <th className="py-2 pr-3 font-medium">Pinned Fund</th>
                  <th className="py-2 px-3 font-medium text-right">Eff. Fee</th>
                  <th className="py-2 px-3 font-medium text-right">Ticket Check</th>
                  <th className="py-2 px-3 font-medium text-right">
                    Net {displayCurrency} CAGR
                  </th>
                  <th className="py-2 px-3 font-medium text-right">
                    {horizonYears}Y Net {displayCurrency}
                  </th>
                  <th className="py-2 pl-3 font-medium text-right">Fee Drag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {projections.map((proj) => (
                  <tr key={proj.fund.id} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: proj.color }}
                        />
                        <span className="text-slate-200 font-medium truncate max-w-[175px]">
                          {proj.fund.shortName}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                      {proj.fund.effectiveAnnualFeePct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {proj.meetsTicket ? (
                        <span className="text-emerald-400">
                          OK (&ge;${proj.fund.minTicketInitialUSD.toLocaleString()})
                        </span>
                      ) : (
                        <span className="text-amber-400">
                          Short (${proj.fund.minTicketInitialUSD.toLocaleString()})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400">
                      {proj.effectiveCagrPct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-white">
                      {displayCurrency === 'USD'
                        ? `$${Math.round(proj.finalNetUsd).toLocaleString()}`
                        : formatInrCompact(proj.finalNetInr)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-rose-400">
                      {displayCurrency === 'USD'
                        ? `-$${Math.round(proj.totalFeeDragUsd).toLocaleString()}`
                        : `-${formatInrCompact(proj.totalFeeDragInr)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
