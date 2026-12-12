import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GiftCityFund, InvestorMandate, ScoringDimensions } from '../data/giftCityFunds';

interface InteractiveRadarChartProps {
  funds: GiftCityFund[];
  mandate: InvestorMandate;
}

const AXES: { key: keyof ScoringDimensions; label: string; shortLabel: string }[] = [
  { key: 'costEfficiency', label: 'Cost Efficiency', shortLabel: 'Cost' },
  { key: 'accessibility', label: 'Min. Ticket Access', shortLabel: 'Access' },
  { key: 'performanceFit', label: 'Return & Benchmark', shortLabel: 'Returns' },
  { key: 'liquidityTerms', label: 'Liquidity & Exit', shortLabel: 'Liquidity' },
  { key: 'taxSimplicity', label: 'Tax Simplicity', shortLabel: 'Tax' },
];

const SERIES_COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#A855F7', '#F43F5E'];

export const InteractiveRadarChart: React.FC<InteractiveRadarChartProps> = ({
  funds,
  mandate,
}) => {
  const [hoveredAxis, setHoveredAxis] = useState<keyof ScoringDimensions | null>(null);
  const [focusedFundId, setFocusedFundId] = useState<string | null>(null);

  const cx = 175;
  const cy = 158;
  const maxRadius = 104;
  const levels = [25, 50, 75, 100];

  const getPoint = (axisIndex: number, value: number) => {
    const angle = (Math.PI * 2 * axisIndex) / AXES.length - Math.PI / 2;
    const r = (value / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const buildPolygonPoints = (scores: ScoringDimensions) =>
    AXES.map((axis, idx) => {
      const p = getPoint(idx, scores[axis.key]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Multi-Axis Scoring Radar
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Hover an axis or fund legend to inspect dimension scores ({mandate === 'resident' ? 'Resident LRS' : 'NRI Inbound'}).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 flex justify-center">
          <svg
            viewBox="0 0 350 315"
            className="w-full max-w-[340px] select-none overflow-visible"
            role="img"
            aria-label="5-axis comparison radar chart of pinned GIFT City funds"
          >
            {/* Concentric pentagon grid rings */}
            {levels.map((lvl) => {
              const pts = AXES.map((_, idx) => {
                const p = getPoint(idx, lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              }).join(' ');
              return (
                <polygon
                  key={lvl}
                  points={pts}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={lvl === 100 ? 1.2 : 0.8}
                  strokeDasharray={lvl < 100 ? '3 3' : undefined}
                />
              );
            })}

            {/* Axis spokes & labels */}
            {AXES.map((axis, idx) => {
              const outer = getPoint(idx, 100);
              const labelPos = getPoint(idx, 121);
              const isHovered = hoveredAxis === axis.key;
              return (
                <g
                  key={axis.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredAxis(axis.key)}
                  onMouseLeave={() => setHoveredAxis(null)}
                >
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isHovered ? 'rgba(16,185,129,0.65)' : 'rgba(255,255,255,0.1)'}
                    strokeWidth={isHovered ? 1.6 : 1}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`text-[11px] font-medium transition-colors ${
                      isHovered ? 'fill-emerald-400' : 'fill-slate-400'
                    }`}
                  >
                    {axis.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Fund polygons */}
            {funds.slice(0, 5).map((fund, fundIdx) => {
              const scores = mandate === 'resident' ? fund.residentScores : fund.nriScores;
              const color = SERIES_COLORS[fundIdx % SERIES_COLORS.length];
              const isDimmed = focusedFundId !== null && focusedFundId !== fund.id;
              const points = buildPolygonPoints(scores);

              return (
                <g
                  key={fund.id}
                  style={{
                    opacity: isDimmed ? 0.18 : 1,
                    transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <motion.polygon
                    points={points}
                    initial={false}
                    animate={{ points }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    fill={color}
                    fillOpacity={focusedFundId === fund.id ? 0.24 : 0.13}
                    stroke={color}
                    strokeWidth={focusedFundId === fund.id ? 2.4 : 1.8}
                    strokeLinejoin="round"
                  />
                  {AXES.map((axis, axisIdx) => {
                    const pt = getPoint(axisIdx, scores[axis.key]);
                    return (
                      <motion.circle
                        key={`${fund.id}-${axis.key}`}
                        initial={false}
                        animate={{ cx: pt.x, cy: pt.y }}
                        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                        r={hoveredAxis === axis.key ? 4.5 : 3.2}
                        fill={color}
                        stroke="#07090D"
                        strokeWidth={1.2}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Legend & Axis Readout */}
        <div className="lg:col-span-5 space-y-3">
          <div className="space-y-2">
            {funds.slice(0, 5).map((fund, idx) => {
              const color = SERIES_COLORS[idx % SERIES_COLORS.length];
              const scores = mandate === 'resident' ? fund.residentScores : fund.nriScores;
              const activeVal = hoveredAxis ? scores[hoveredAxis] : null;
              return (
                <button
                  key={fund.id}
                  type="button"
                  onMouseEnter={() => setFocusedFundId(fund.id)}
                  onMouseLeave={() => setFocusedFundId(null)}
                  onClick={() =>
                    setFocusedFundId((prev) => (prev === fund.id ? null : fund.id))
                  }
                  className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                    focusedFundId === fund.id
                      ? 'bg-white/[0.06] border-white/20'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {fund.shortName}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-300 shrink-0">
                    {activeVal !== null ? `${activeVal}/100` : `${fund.terDirectPct ?? fund.terRegularPct}% TER`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/[0.07]">
            <div className="text-[11px] text-slate-400 mb-2">
              {hoveredAxis
                ? `Inspecting: ${AXES.find((a) => a.key === hoveredAxis)?.label}`
                : 'Select an axis to compare dimension scores'}
            </div>
            <div className="grid grid-cols-5 gap-1">
              {AXES.map((axis) => (
                <button
                  key={axis.key}
                  type="button"
                  onMouseEnter={() => setHoveredAxis(axis.key)}
                  onMouseLeave={() => setHoveredAxis(null)}
                  onClick={() =>
                    setHoveredAxis((prev) => (prev === axis.key ? null : axis.key))
                  }
                  className={`px-1.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                    hoveredAxis === axis.key
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-white/[0.03] text-slate-400 border border-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {axis.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
