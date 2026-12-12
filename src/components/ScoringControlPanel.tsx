import React from 'react';
import { motion } from 'motion/react';
import {
  GiftCityFund,
  InvestorMandate,
  ScoringWeights,
  WEIGHT_PRESETS,
} from '../data/giftCityFunds';
import { FundBrandLogo } from './FundBrandLogo';
import { Pin, ArrowUpRight, RotateCcw } from 'lucide-react';

export interface RankedGiftFund extends GiftCityFund {
  computedScore: number;
  rank: number;
}

interface ScoringControlPanelProps {
  weights: ScoringWeights;
  onChangeWeights: (next: ScoringWeights) => void;
  onResetWeights: () => void;
  rankedFunds: RankedGiftFund[];
  mandate: InvestorMandate;
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
  onInspectFund: (fund: GiftCityFund) => void;
}

const SLIDER_FIELDS: { key: keyof ScoringWeights; label: string; hint: string }[] = [
  { key: 'costEfficiency', label: 'Cost Efficiency (TER & Fees)', hint: 'Lower Direct TER and zero hidden feeder drag' },
  { key: 'accessibility', label: 'Ticket Accessibility (USD)', hint: 'Lower minimum ticket ($500 vs $150k AIF)' },
  { key: 'performanceFit', label: 'Verified Returns & Benchmark', hint: 'Observed 2026 returns & index tracking quality' },
  { key: 'liquidityTerms', label: 'Liquidity & Exit Load', hint: 'Daily dealing & absence of exit loads or lock-ins' },
  { key: 'taxSimplicity', label: 'Tax & Compliance Simplicity', hint: 'Post-tax NAV trust / Sec 10(4D) / Schedule FA ease' },
];

export const ScoringControlPanel: React.FC<ScoringControlPanelProps> = ({
  weights,
  onChangeWeights,
  onResetWeights,
  rankedFunds,
  mandate,
  pinnedIds,
  onTogglePin,
  onInspectFund,
}) => {
  const totalWeight =
    weights.costEfficiency +
    weights.accessibility +
    weights.performanceFit +
    weights.liquidityTerms +
    weights.taxSimplicity;

  const updateField = (key: keyof ScoringWeights, value: number) => {
    onChangeWeights({ ...weights, [key]: value });
  };

  return (
    <section id="scoring" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interactive Weight Sliders */}
      <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Interactive Scoring Matrix
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Customize weights to stress-test the recommendation for your exact portfolio priorities.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetWeights}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Preset Strategy Profiles */}
        <div>
          <div className="text-[11px] font-medium text-slate-400 mb-2">
            Investor Weighting Presets
          </div>
          <div className="grid grid-cols-2 gap-2">
            {WEIGHT_PRESETS.map((preset) => {
              const isActive =
                preset.weights.costEfficiency === weights.costEfficiency &&
                preset.weights.accessibility === weights.accessibility &&
                preset.weights.performanceFit === weights.performanceFit &&
                preset.weights.liquidityTerms === weights.liquidityTerms &&
                preset.weights.taxSimplicity === weights.taxSimplicity;

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeWeights(preset.weights)}
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors ${
                    isActive
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                      : 'bg-white/[0.02] border-white/[0.07] text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="font-medium truncate">{preset.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Sliders */}
        <div className="space-y-4 pt-2 border-t border-white/[0.08]">
          {SLIDER_FIELDS.map((field) => {
            const rawVal = weights[field.key];
            const pct = totalWeight > 0 ? Math.round((rawVal / totalWeight) * 100) : 0;
            return (
              <div key={field.key}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-200">{field.label}</span>
                  <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                    {pct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={rawVal}
                  onChange={(e) => updateField(field.key, Number(e.target.value))}
                  className="terminal-slider w-full"
                  aria-label={field.label}
                />
                <p className="text-[11px] text-slate-500 mt-1">{field.hint}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Live Ranked Leaderboard */}
      <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
          <div>
            <h3 className="font-display text-xl font-semibold text-white">
              Live GIFT City Leaderboard
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked dynamically for{' '}
              <span className="text-slate-200 font-medium">
                {mandate === 'resident' ? 'Resident Indian (LRS Outbound)' : 'NRI / OCI (Inbound & Global)'}
              </span>
              . Pin up to 5 funds to compare in charts below.
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs text-slate-400">
            {rankedFunds.length} Official Funds
          </span>
        </div>

        <div className="divide-y divide-white/[0.06] mt-2">
          {rankedFunds.map((fund) => {
            const isPinned = pinnedIds.includes(fund.id);
            const isIneligible = mandate === 'resident' && !fund.eligibleForResidentLRS;
            const isTopPick = fund.rank === 1;

            return (
              <motion.div
                key={fund.id}
                layout
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className={`group py-3.5 px-3 -mx-3 rounded-xl transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isTopPick
                    ? 'bg-emerald-500/[0.07] border border-emerald-500/25 my-1'
                    : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className={`w-7 text-center font-mono tabular-nums text-sm font-bold shrink-0 ${
                      isTopPick
                        ? 'text-emerald-400'
                        : fund.rank <= 3
                          ? 'text-slate-200'
                          : 'text-slate-500'
                    }`}
                  >
                    #{fund.rank}
                  </div>

                  <FundBrandLogo logoId={fund.logoId} size="sm" />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectFund(fund)}
                        className="font-display text-sm font-semibold text-white hover:text-emerald-300 transition-colors text-left truncate"
                      >
                        {fund.name}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                      <span>{fund.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Min ${fund.minTicketInitialUSD.toLocaleString()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        TER {fund.terDirectPct !== null ? `${fund.terDirectPct.toFixed(2)}%` : `${fund.terRegularPct?.toFixed(2)}% (Class B)`}
                      </span>
                      {isIneligible && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-400 font-medium">
                            NRI / Foreign Only (Ineligible LRS)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Score Gauge & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-10 sm:pl-0">
                  <div className="w-28">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-500">Score</span>
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          isTopPick
                            ? 'text-emerald-400'
                            : isIneligible
                              ? 'text-slate-500'
                              : 'text-slate-200'
                        }`}
                      >
                        {fund.computedScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${Math.min(100, fund.computedScore)}%` }}
                        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                        className={`h-full rounded-full ${
                          isTopPick
                            ? 'bg-emerald-400'
                            : isIneligible
                              ? 'bg-slate-600'
                              : 'bg-sky-400'
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePin(fund.id)}
                    aria-pressed={isPinned}
                    title={isPinned ? 'Unpin from comparison' : 'Pin to compare'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      isPinned
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <Pin className="w-3 h-3" />
                    {isPinned ? 'Pinned' : 'Pin'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectFund(fund)}
                    aria-label={`Inspect ${fund.name} factsheet`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
