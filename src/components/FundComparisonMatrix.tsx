import React, { useMemo, useState } from 'react';
import { FundCategory, GiftCityFund, InvestorMandate } from '../data/giftCityFunds';
import { RankedGiftFund } from './ScoringControlPanel';
import { FundBrandLogo } from './FundBrandLogo';
import { ArrowUpDown, ChevronRight, Pin, Search, X } from 'lucide-react';

interface FundComparisonMatrixProps {
  rankedFunds: RankedGiftFund[];
  mandate: InvestorMandate;
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
  onInspectFund: (fund: GiftCityFund) => void;
}

type SortKey = 'rank' | 'minTicket' | 'fee' | 'score';

const CATEGORY_FILTERS: ('All' | FundCategory)[] = [
  'All',
  'Outbound Retail FoF',
  'Outbound Retail Active',
  'Category III AIF',
  'Inbound Retail Scheme',
];

export const FundComparisonMatrix: React.FC<FundComparisonMatrixProps> = ({
  rankedFunds,
  mandate,
  pinnedIds,
  onTogglePin,
  onInspectFund,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FundCategory>('All');
  const [eligibleOnly, setEligibleOnly] = useState<boolean>(false);
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const pinnedFunds = useMemo(
    () =>
      pinnedIds
        .map((id) => rankedFunds.find((f) => f.id === id))
        .filter((f): f is RankedGiftFund => Boolean(f)),
    [pinnedIds, rankedFunds]
  );

  const filteredFunds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedFunds
      .filter((fund) => {
        if (categoryFilter !== 'All' && fund.category !== categoryFilter) return false;
        if (eligibleOnly) {
          if (mandate === 'resident' && !fund.eligibleForResidentLRS) return false;
          if (mandate === 'nri' && !fund.eligibleForNRI) return false;
        }
        if (!q) return true;
        return (
          fund.name.toLowerCase().includes(q) ||
          fund.amc.toLowerCase().includes(q) ||
          fund.fundManager.toLowerCase().includes(q) ||
          fund.strategy.toLowerCase().includes(q) ||
          fund.benchmark.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortKey === 'rank') diff = a.rank - b.rank;
        if (sortKey === 'minTicket') diff = a.minTicketInitialUSD - b.minTicketInitialUSD;
        if (sortKey === 'fee') diff = a.effectiveAnnualFeePct - b.effectiveAnnualFeePct;
        if (sortKey === 'score') diff = b.computedScore - a.computedScore;
        return sortAsc ? diff : -diff;
      });
  }, [rankedFunds, searchQuery, categoryFilter, eligibleOnly, mandate, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key !== 'score');
    }
  };

  return (
    <section id="matrix" className="space-y-6">
      {/* Side-by-Side Confrontation Dock for Pinned Funds */}
      {pinnedFunds.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Head-to-Head Fund Confrontation ({pinnedFunds.length}/5 Pinned)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Direct side-by-side audit of strategy, returns, fees, lock-in, and Indian tax treatment.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse text-xs min-w-[920px]">
              <thead>
                <tr className="border-b border-white/[0.08]">
                  <th className="py-3 pr-4 text-slate-400 font-medium w-44">Parameter</th>
                  {pinnedFunds.map((fund) => (
                    <th key={fund.id} className="py-3 px-4 align-top">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FundBrandLogo logoId={fund.logoId} size="sm" />
                          <div className="min-w-0">
                            <div className="font-display text-sm font-semibold text-white truncate">
                              {fund.shortName}
                            </div>
                            <div className="font-mono tabular-nums text-[11px] text-emerald-400">
                              Rank #{fund.rank} · Score {fund.computedScore.toFixed(1)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onTogglePin(fund.id)}
                          aria-label={`Remove ${fund.shortName} from comparison`}
                          className="p-1 rounded-md text-slate-500 hover:text-white hover:bg-white/[0.06] transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">IFSCA Category</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-slate-200">
                      {f.category} · {f.direction}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Fund Manager</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-slate-200">
                      {f.fundManager}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Strategy &amp; Master</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-slate-300 leading-relaxed">
                      {f.underlyingAsset}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Minimum Ticket</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 font-mono tabular-nums text-white font-semibold">
                      ${f.minTicketInitialUSD.toLocaleString()} {f.currency}
                      <div className="text-[11px] font-sans font-normal text-slate-400 mt-0.5">
                        {f.minTicketNote}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Fees (TER)</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 font-mono tabular-nums text-slate-200">
                      {f.terDisplay}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Verified Returns</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 font-mono tabular-nums">
                      {f.returns.sinceInceptionPct !== null ? (
                        <span
                          className={
                            f.returns.sinceInceptionPct >= 0
                              ? 'text-emerald-400 font-semibold'
                              : 'text-rose-400 font-semibold'
                          }
                        >
                          {f.returns.sinceInceptionPct >= 0 ? '+' : ''}
                          {f.returns.sinceInceptionPct.toFixed(2)}% Since Launch
                        </span>
                      ) : f.returns.sixMonthPct !== null ? (
                        <span className="text-emerald-400 font-semibold">
                          +{f.returns.sixMonthPct.toFixed(2)}% (6M)
                        </span>
                      ) : (
                        <span className="text-slate-400 font-sans">&lt;6M Track Record</span>
                      )}
                      <div className="text-[11px] font-sans text-slate-400 mt-0.5">
                        NAV {f.latestNavUSD} · AUM {f.aumUSD}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Lock-in &amp; Exit Load</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-slate-300">
                      <div className="font-medium text-slate-200">{f.lockInPeriod}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{f.exitLoadSchedule}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-slate-400 font-medium">Tax Treatment</td>
                  {pinnedFunds.map((f) => (
                    <td key={f.id} className="py-3 px-4 text-slate-300 leading-relaxed">
                      {mandate === 'resident' ? f.taxTreatment.residentSummary : f.taxTreatment.nriSummary}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Master GIFT City Fund Registry Table */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Complete GIFT City Fund Mapping
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Official IFSCA-regulated schemes mapped across strategy, manager, minimum USD ticket, TER, lock-in, returns, and Indian tax rules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search fund, AMC, manager..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 w-56"
              />
            </div>

            <button
              type="button"
              onClick={() => setEligibleOnly((prev) => !prev)}
              aria-pressed={eligibleOnly}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                eligibleOnly
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              {mandate === 'resident' ? 'Resident LRS Eligible Only' : 'NRI Eligible Only'}
            </button>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 py-4 border-b border-white/[0.06]">
          {CATEGORY_FILTERS.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-950'
                    : 'bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left border-collapse text-xs min-w-[980px]">
            <thead>
              <tr className="border-b border-white/[0.08] text-slate-400">
                <th className="py-3 pr-3 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('rank')}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Rank <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-medium">Fund &amp; Manager</th>
                <th className="py-3 px-3 font-medium">Category &amp; Strategy</th>
                <th className="py-3 px-3 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('minTicket')}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Min Ticket <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('fee')}
                    className="inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap"
                  >
                    Fees (TER) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-medium text-right">Verified Return</th>
                <th className="py-3 px-3 font-medium">Lock-in / Exit</th>
                <th className="py-3 px-3 font-medium">Tax Rule</th>
                <th className="py-3 pl-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredFunds.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No GIFT City funds match your current filter. Try clearing the search or category filter.
                  </td>
                </tr>
              ) : (
                filteredFunds.map((fund) => {
                  const isPinned = pinnedIds.includes(fund.id);
                  const isIneligible = mandate === 'resident' && !fund.eligibleForResidentLRS;

                  return (
                    <tr
                      key={fund.id}
                      className={`group transition-colors ${
                        fund.rank === 1
                          ? 'bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-4 pr-3 align-top">
                        <div
                          className={`font-mono tabular-nums font-bold text-sm ${
                            fund.rank === 1 ? 'text-emerald-400' : 'text-slate-300'
                          }`}
                        >
                          #{fund.rank}
                        </div>
                        <div className="font-mono tabular-nums text-[11px] text-slate-500 mt-0.5">
                          {fund.computedScore.toFixed(1)}
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top max-w-[230px]">
                        <div className="flex items-start gap-2.5">
                          <FundBrandLogo logoId={fund.logoId} size="sm" />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onInspectFund(fund)}
                              className="font-display font-semibold text-white hover:text-emerald-300 transition-colors text-left leading-snug"
                            >
                              {fund.name}
                            </button>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              Mgr: {fund.fundManager}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top max-w-[240px]">
                        <div className="font-medium text-slate-200">
                          {fund.category}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                          {fund.underlyingAsset} · {fund.benchmark}
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white font-semibold">
                          ${fund.minTicketInitialUSD.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500">{fund.currency}</div>
                      </td>

                      <td className="py-4 px-3 align-top text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-slate-200 font-medium">
                          {fund.terDirectPct !== null
                            ? `${fund.terDirectPct.toFixed(2)}% Direct`
                            : `${fund.terRegularPct?.toFixed(2)}% Reg`}
                        </div>
                        {fund.terRegularPct !== null && fund.terDirectPct !== null && (
                          <div className="text-[11px] text-slate-500">
                            {fund.terRegularPct.toFixed(2)}% Reg
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-3 align-top text-right font-mono tabular-nums whitespace-nowrap">
                        {fund.returns.sinceInceptionPct !== null ? (
                          <span
                            className={
                              fund.returns.sinceInceptionPct >= 0
                                ? 'text-emerald-400 font-semibold'
                                : 'text-rose-400 font-semibold'
                            }
                          >
                            {fund.returns.sinceInceptionPct >= 0 ? '+' : ''}
                            {fund.returns.sinceInceptionPct.toFixed(2)}% SI
                          </span>
                        ) : fund.returns.sixMonthPct !== null ? (
                          <span className="text-emerald-400 font-semibold">
                            +{fund.returns.sixMonthPct.toFixed(2)}% 6M
                          </span>
                        ) : (
                          <span className="text-slate-400 font-sans">Launch &lt;6M</span>
                        )}
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          NAV {fund.latestNavUSD}
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top max-w-[165px] text-slate-300">
                        <div>{fund.lockInPeriod}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                          {fund.exitLoadSchedule}
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top max-w-[180px]">
                        {isIneligible ? (
                          <span className="text-amber-400 font-medium">
                            NRI / Foreign Only · Sec 10(4D)
                          </span>
                        ) : (
                          <span className="text-slate-300 line-clamp-2">
                            {mandate === 'resident'
                              ? fund.taxTreatment.section10_4D
                              : fund.taxTreatment.nriSummary}
                          </span>
                        )}
                      </td>

                      <td className="py-4 pl-3 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onTogglePin(fund.id)}
                            className={`px-2 py-1 rounded-md border text-[11px] font-medium transition-colors inline-flex items-center gap-1 ${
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
                            className="px-2 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 text-[11px] font-medium inline-flex items-center gap-0.5 transition-colors"
                          >
                            Factsheet <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
