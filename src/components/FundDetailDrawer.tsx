import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GiftCityFund, InvestorMandate } from '../data/giftCityFunds';
import { FundBrandLogo } from './FundBrandLogo';
import { X, Check, AlertCircle, Pin } from 'lucide-react';

interface FundDetailDrawerProps {
  fund: GiftCityFund | null;
  rank: number | null;
  score: number | null;
  mandate: InvestorMandate;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

export const FundDetailDrawer: React.FC<FundDetailDrawerProps> = ({
  fund,
  rank,
  score,
  mandate,
  isPinned,
  onTogglePin,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (fund) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fund, onClose]);

  return (
    <AnimatePresence>
      {fund && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-xl bg-[#0B0F17] border-l border-white/[0.1] h-full overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <div className="flex items-start gap-3.5 min-w-0">
                <FundBrandLogo logoId={fund.logoId} size="lg" />
                <div className="min-w-0">
                  <div className="text-xs text-emerald-400 font-mono tabular-nums">
                    Rank #{rank ?? '—'} · Score {score?.toFixed(1) ?? '—'}/100 · {fund.currency}
                  </div>
                  <h2 className="font-display text-xl font-bold text-white leading-snug mt-1">
                    {fund.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">{fund.amc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close factsheet drawer"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                Eligibility:{' '}
                <span
                  className={
                    mandate === 'resident' && !fund.eligibleForResidentLRS
                      ? 'text-amber-400 font-semibold'
                      : 'text-emerald-400 font-semibold'
                  }
                >
                  {fund.eligibilityLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onTogglePin(fund.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  isPinned
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/[0.05] border-white/[0.1] text-white hover:bg-white/[0.1]'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
                {isPinned ? 'Pinned in Comparison' : 'Pin to Compare'}
              </button>
            </div>

            {/* Key Factsheet Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-[11px] text-slate-400">Min Initial Ticket</div>
                <div className="font-mono tabular-nums text-base font-semibold text-white mt-1">
                  ${fund.minTicketInitialUSD.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-[11px] text-slate-400">Direct / Class A TER</div>
                <div className="font-mono tabular-nums text-base font-semibold text-emerald-400 mt-1">
                  {fund.terDirectPct !== null
                    ? `${fund.terDirectPct.toFixed(2)}%`
                    : `${fund.terRegularPct?.toFixed(2)}% (Class B)`}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-[11px] text-slate-400">Latest NAV / AUM</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-white mt-1">
                  {fund.latestNavUSD} · {fund.aumUSD}
                </div>
              </div>
            </div>

            {/* Strategy & Benchmark */}
            <div className="space-y-2.5 text-sm">
              <h3 className="font-display text-sm font-semibold text-white">
                Strategy &amp; Master Structure
              </h3>
              <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                {fund.strategy}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs">
                <div className="text-slate-400">
                  Fund Manager: <span className="text-slate-200">{fund.fundManager}</span>
                </div>
                <div className="text-slate-400">
                  Benchmark: <span className="text-slate-200">{fund.benchmark}</span>
                </div>
                <div className="text-slate-400">
                  Inception: <span className="text-slate-200 font-mono">{fund.inceptionDate}</span>
                </div>
                <div className="text-slate-400">
                  Underlying: <span className="text-slate-200">{fund.underlyingAsset}</span>
                </div>
              </div>
            </div>

            {/* Verified Official Returns */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-white">
                  Official Factsheet Returns (USD)
                </h3>
                <span className="text-[11px] text-slate-400">{fund.returns.trackRecordNote}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
                <div>
                  <div className="text-[11px] font-sans text-slate-400">3 Months</div>
                  <div className="text-sm font-semibold text-slate-200 mt-0.5">
                    {fund.returns.threeMonthPct !== null
                      ? `${fund.returns.threeMonthPct >= 0 ? '+' : ''}${fund.returns.threeMonthPct.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-sans text-slate-400">6 Months</div>
                  <div
                    className={`text-sm font-semibold mt-0.5 ${
                      fund.returns.sixMonthPct === null
                        ? 'text-slate-400'
                        : fund.returns.sixMonthPct >= 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {fund.returns.sixMonthPct !== null
                      ? `${fund.returns.sixMonthPct >= 0 ? '+' : ''}${fund.returns.sixMonthPct.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-sans text-slate-400">Since Launch</div>
                  <div
                    className={`text-sm font-semibold mt-0.5 ${
                      fund.returns.sinceInceptionPct === null
                        ? 'text-slate-400'
                        : fund.returns.sinceInceptionPct >= 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {fund.returns.sinceInceptionPct !== null
                      ? `${fund.returns.sinceInceptionPct >= 0 ? '+' : ''}${fund.returns.sinceInceptionPct.toFixed(2)}%`
                      : 'N/A (<6M)'}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400">{fund.returns.benchmarkNote}</p>
            </div>

            {/* Exit Load & Tax Treatment */}
            <div className="space-y-3 pt-2 border-t border-white/[0.08]">
              <h3 className="font-display text-sm font-semibold text-white">
                Liquidity, Lock-in &amp; Tax Rules
              </h3>
              <div className="text-xs space-y-2 text-slate-300 leading-relaxed">
                <div>
                  <span className="text-slate-400">Lock-in &amp; Exit Load:</span> {fund.lockInPeriod} · {fund.exitLoadSchedule}
                </div>
                <div>
                  <span className="text-slate-400">Resident Indian (LRS):</span> {fund.taxTreatment.residentSummary}
                </div>
                <div>
                  <span className="text-slate-400">NRI / Section 10(4D):</span> {fund.taxTreatment.nriSummary}
                </div>
                <div>
                  <span className="text-slate-400">LRS / TCS Rule:</span> {fund.taxTreatment.lrsTcsRule}
                </div>
              </div>
            </div>

            {/* Pros & Caveats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
              <div>
                <h4 className="text-xs font-semibold text-emerald-400 mb-2">Key Strengths</h4>
                <ul className="space-y-2">
                  {fund.pros.map((pro) => (
                    <li key={pro} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-amber-400 mb-2">Watchouts &amp; Risks</h4>
                <ul className="space-y-2">
                  {fund.caveats.map((cav) => (
                    <li key={cav} className="flex items-start gap-2 text-xs text-slate-300">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{cav}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] text-[11px] text-slate-500">
              Source: {fund.officialSourceLabel}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
