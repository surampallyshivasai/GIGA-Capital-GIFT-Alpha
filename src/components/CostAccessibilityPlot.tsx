import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GiftCityFund, InvestorMandate } from '../data/giftCityFunds';

interface RankedFund extends GiftCityFund {
  computedScore: number;
  rank: number;
}

interface CostAccessibilityPlotProps {
  rankedFunds: RankedFund[];
  mandate: InvestorMandate;
  onSelectFund: (fund: GiftCityFund) => void;
}

export const CostAccessibilityPlot: React.FC<CostAccessibilityPlotProps> = ({
  rankedFunds,
  mandate,
  onSelectFund,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const width = 460;
  const height = 270;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // X axis: log10(minTicketInitialUSD) from $400 (2.6) to $200,000 (5.3)
  const minLog = Math.log10(350);
  const maxLog = Math.log10(220000);
  const xForTicket = (usd: number) => {
    const ratio = (Math.log10(Math.max(usd, 350)) - minLog) / (maxLog - minLog);
    return padLeft + ratio * plotW;
  };

  // Y axis: Effective Annual Fee % from 0.2% to 2.0% (lower fee = higher visual quality or plotted cleanly top-down)
  const minFee = 0.2;
  const maxFee = 2.0;
  const yForFee = (fee: number) => {
    const clamped = Math.min(Math.max(fee, minFee), maxFee);
    const ratio = (clamped - minFee) / (maxFee - minFee);
    return padTop + plotH - ratio * plotH;
  };

  const ticketTicks = [500, 5000, 50000, 150000];
  const feeTicks = [0.5, 1.0, 1.5, 2.0];

  const hoveredFund = rankedFunds.find((f) => f.id === hoveredId) ?? null;

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Fee Drag vs. Entry Ticket Map
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Bottom-left quadrant indicates lowest annual TER and lowest USD minimum ticket. Click any node to open factsheet.
          </p>
        </div>
        <span className="font-mono tabular-nums text-xs text-emerald-400 shrink-0">
          {mandate === 'resident' ? 'LRS Retail Sweet Spot' : 'NRI & AIF Map'}
        </span>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="Scatter plot comparing minimum USD ticket size against effective annual expense ratio"
        >
          {/* Optimal retail zone highlight (<= $5,000 and <= 1.0% TER) */}
          <rect
            x={padLeft}
            y={yForFee(1.0)}
            width={xForTicket(6500) - padLeft}
            height={padTop + plotH - yForFee(1.0)}
            rx={6}
            fill="rgba(16, 185, 129, 0.06)"
            stroke="rgba(16, 185, 129, 0.22)"
            strokeDasharray="4 4"
          />
          <text
            x={padLeft + 8}
            y={yForFee(1.0) + 14}
            className="fill-emerald-400/80 text-[10px] font-medium"
          >
            Retail Sweet Spot (&le;$5k, &le;1.0% TER)
          </text>

          {/* Horizontal grid lines */}
          {feeTicks.map((fee) => {
            const y = yForFee(fee);
            return (
              <g key={fee}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {fee.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* Vertical log-scale ticks */}
          {ticketTicks.map((usd) => {
            const x = xForTicket(usd);
            return (
              <g key={usd}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + plotH}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={padTop + plotH + 16}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {usd >= 1000 ? `$${usd / 1000}k` : `$${usd}`}
                </text>
              </g>
            );
          })}

          <text
            x={padLeft + plotW / 2}
            y={height - 4}
            textAnchor="middle"
            className="fill-slate-500 text-[10px]"
          >
            Minimum Initial Ticket (USD, log scale)
          </text>

          {/* Fund bubbles */}
          {rankedFunds.map((fund) => {
            const x = xForTicket(fund.minTicketInitialUSD);
            const y = yForFee(fund.effectiveAnnualFeePct);
            const isTop = fund.rank === 1;
            const isIneligible = mandate === 'resident' && !fund.eligibleForResidentLRS;
            const radius = isTop ? 9.5 : Math.max(5.5, (fund.computedScore / 100) * 8.5);
            const isHovered = hoveredId === fund.id;

            return (
              <g
                key={fund.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(fund.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectFund(fund)}
              >
                {isTop && (
                  <circle
                    cx={x}
                    cy={y}
                    r={radius + 5}
                    fill="none"
                    stroke="#10B981"
                    strokeOpacity={0.35}
                    strokeWidth={1.2}
                  />
                )}
                <motion.circle
                  cx={x}
                  cy={y}
                  r={isHovered ? radius + 2.5 : radius}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  fill={isIneligible ? '#475569' : isTop ? '#10B981' : fund.accentColor}
                  fillOpacity={isIneligible ? 0.45 : isHovered ? 0.95 : 0.78}
                  stroke={isHovered ? '#FFFFFF' : '#07090D'}
                  strokeWidth={isHovered ? 1.8 : 1.2}
                />
                {(isTop || isHovered) && (
                  <text
                    x={x}
                    y={y - radius - 6}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-medium pointer-events-none"
                  >
                    #{fund.rank} {fund.shortName}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Footer readouts */}
        <div className="mt-2 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-4 min-h-[38px]">
          {hoveredFund ? (
            <>
              <div className="text-xs text-slate-200 font-medium truncate">
                #{hoveredFund.rank} {hoveredFund.name}
              </div>
              <div className="font-mono tabular-nums text-xs text-emerald-400 shrink-0">
                ${hoveredFund.minTicketInitialUSD.toLocaleString()} · {hoveredFund.effectiveAnnualFeePct.toFixed(2)}% Fee · Score {hoveredFund.computedScore}
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-400">
              Hover any fund bubble to inspect exact ticket size, fee drag, and composite score.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
