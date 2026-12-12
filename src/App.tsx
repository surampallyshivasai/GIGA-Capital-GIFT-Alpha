import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  computeWeightedScore,
  DEFAULT_WEIGHTS,
  GIFT_CITY_FUNDS,
  GiftCityFund,
  InvestorMandate,
  ScoringWeights,
} from './data/giftCityFunds';
import { FundBrandLogo } from './components/FundBrandLogo';
import { RankedGiftFund, ScoringControlPanel } from './components/ScoringControlPanel';
import { InteractiveRadarChart } from './components/InteractiveRadarChart';
import { CostAccessibilityPlot } from './components/CostAccessibilityPlot';
import { FundComparisonMatrix } from './components/FundComparisonMatrix';
import { LrsTaxSimulator } from './components/LrsTaxSimulator';
import { FundDetailDrawer } from './components/FundDetailDrawer';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck } from 'lucide-react';

const HERO_IMAGE_PATH = '/src/assets/images/gift_city_twilight_hero_1797078754126.jpg';

export default function App() {
  const [mandate, setMandate] = useState<InvestorMandate>('resident');
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [pinnedIds, setPinnedIds] = useState<string[]>([
    'ppfas-sp500',
    'dsp-global-equity',
    'hdfc-developed-markets',
  ]);
  const [selectedFundId, setSelectedFundId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const rankedFunds: RankedGiftFund[] = useMemo(() => {
    const scored = GIFT_CITY_FUNDS.map((fund) => ({
      ...fund,
      computedScore: computeWeightedScore(fund, mandate, weights),
      rank: 0,
    }));
    scored.sort((a, b) => b.computedScore - a.computedScore);
    return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [mandate, weights]);

  const topPick = rankedFunds[0];
  const runnerUp = rankedFunds[1];

  const pinnedFunds = useMemo(
    () =>
      pinnedIds
        .map((id) => rankedFunds.find((f) => f.id === id))
        .filter((f): f is RankedGiftFund => Boolean(f)),
    [pinnedIds, rankedFunds]
  );

  const selectedFund = useMemo(
    () => rankedFunds.find((f) => f.id === selectedFundId) ?? null,
    [rankedFunds, selectedFundId]
  );

  const handleMandateChange = (next: InvestorMandate) => {
    setMandate(next);
    if (next === 'nri') {
      setPinnedIds(['tata-india-dynamic', 'ppfas-sp500', '360-one-new-perspective']);
    } else {
      setPinnedIds(['ppfas-sp500', 'dsp-global-equity', 'hdfc-developed-markets']);
    }
  };

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleInspectFund = (fund: GiftCityFund) => {
    setSelectedFundId(fund.id);
  };

  return (
    <div className="min-h-screen bg-[#07090D] text-slate-100">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07090D]/85 backdrop-blur-xl">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#verdict"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            GIGA Capital - GIFT Alpha
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
          >
            <a
              href="#verdict"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Final Pick
            </a>
            <a
              href="#scoring"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Scoring
            </a>
            <a
              href="#visuals"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </a>
            <a
              href="#matrix"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Fund Matrix
            </a>
            <a
              href="#tax-lrs"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Tax &amp; LRS
            </a>
          </nav>

          <a
            href="#matrix"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            Compare ({pinnedFunds.length}/5)
          </a>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Hero Verdict & Mandate Switcher */}
        <section id="verdict" className="relative rounded-3xl overflow-hidden border border-white/[0.08]">
          {/* Atmospheric GIFT City twilight image with fallback gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B1220] via-[#07090D] to-[#061812]">
            {!heroImgFailed && (
              <img
                src={HERO_IMAGE_PATH}
                alt="GIFT City Gujarat International Financial Tec-City towers at twilight"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover opacity-35"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/80 to-[#07090D]/55" />
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-8">
            {/* Investor Mandate Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.1]">
              <div className="text-xs text-slate-300">
                IFSCA Regulated Fund Registry · Official Factsheets · Updated Dec 2026
              </div>

              <div
                role="group"
                aria-label="Investor residency mandate"
                className="inline-flex items-center p-1 rounded-xl bg-black/50 border border-white/[0.1] self-start sm:self-auto"
              >
                <button
                  type="button"
                  onClick={() => handleMandateChange('resident')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mandate === 'resident'
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Resident Indian (LRS)
                </button>
                <button
                  type="button"
                  onClick={() => handleMandateChange('nri')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mandate === 'nri'
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  NRI / OCI (Inbound &amp; Global)
                </button>
              </div>
            </div>

            {/* 2-Column Hero Verdict Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-xs font-medium text-emerald-400">
                    {mandate === 'resident'
                      ? 'Top Ranked GIFT City Pick for Resident Indian Investors'
                      : 'Top Ranked GIFT City Pick for NRI / OCI Investors'}
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.1] [text-wrap:balance]">
                    {topPick.name}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                    {mandate === 'resident'
                      ? `Out of 10 official GIFT City IFSC schemes, ${topPick.shortName} ranks #1 with a ${topPick.computedScore.toFixed(1)}/100 composite score—combining the lowest retail Direct TER (${topPick.terDirectPct?.toFixed(2)}%), a $500 minimum ticket, Nil exit load, +10.12% verified since-inception tracking, and post-tax NAV simplicity.`
                      : `For NRI and OCI capital, ${topPick.shortName} leads with a ${topPick.computedScore.toFixed(1)}/100 score—offering streamlined USD entry, IFSCA regulatory protection, and strong risk-adjusted positioning without mainland PIS friction.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleInspectFund(topPick)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspect Factsheet
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#scoring"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0"
                  >
                    Adjust Scoring Weights
                  </a>
                </div>
              </div>

              {/* Right: Top Pick Glass Card */}
              <motion.div
                key={topPick.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <FundBrandLogo logoId={topPick.logoId} size="lg" />
                    <div className="min-w-0">
                      <div className="text-xs text-slate-400 truncate">{topPick.amc}</div>
                      <div className="font-display text-lg font-bold text-white truncate">
                        {topPick.shortName}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {topPick.category} · Mgr: {topPick.fundManager}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono tabular-nums text-2xl font-bold text-emerald-400">
                      {topPick.computedScore.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-slate-400">Score / 100</div>
                  </div>
                </div>

                {/* 4 Official Metrics Strip */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/[0.08]">
                  <div>
                    <div className="text-[11px] text-slate-400">Minimum Ticket</div>
                    <div className="font-mono tabular-nums text-base font-semibold text-white mt-0.5">
                      ${topPick.minTicketInitialUSD.toLocaleString()} {topPick.currency}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Direct / Class A TER</div>
                    <div className="font-mono tabular-nums text-base font-semibold text-emerald-400 mt-0.5">
                      {topPick.terDirectPct !== null
                        ? `${topPick.terDirectPct.toFixed(2)}% p.a.`
                        : `${topPick.terRegularPct?.toFixed(2)}% (Class B)`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Verified Performance</div>
                    <div className="font-mono tabular-nums text-base font-semibold text-white mt-0.5">
                      {topPick.returns.sinceInceptionPct !== null
                        ? `+${topPick.returns.sinceInceptionPct.toFixed(2)}% SI`
                        : topPick.returns.sixMonthPct !== null
                          ? `+${topPick.returns.sixMonthPct.toFixed(2)}% 6M`
                          : 'Track <6M'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Lock-in / Exit Load</div>
                    <div className="text-sm font-semibold text-slate-200 mt-0.5 truncate">
                      {topPick.lockInPeriod}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.08] space-y-2">
                  {topPick.pros.slice(0, 2).map((reason) => (
                    <div key={reason} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))}
                  <div className="text-[11px] text-slate-500 pt-1">
                    Runner-up: #{runnerUp.rank} {runnerUp.shortName} ({runnerUp.computedScore.toFixed(1)}/100)
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Full-Width 4-Column KPI Summary Strip below hero split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/[0.08]">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-xs text-slate-400">Resident LRS Annual Cap</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-white mt-1">
                  $250,000 USD / FY
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  20% refundable TCS applies above ₹10L/FY
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-xs text-slate-400">Retail Entry Threshold</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-emerald-400 mt-1">
                  $500 – $5,000 USD
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Retail FoFs vs. $150,000+ Cat III AIFs
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-xs text-slate-400">Base Currency &amp; Regulator</div>
                <div className="font-mono tabular-nums text-lg font-semibold text-white mt-1">
                  USD · IFSCA
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Bypasses SEBI $7B domestic overseas MF cap
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-xs text-slate-400">Section 10(4D) Boundary</div>
                <div className="text-lg font-semibold text-amber-400 mt-1">
                  NRI Exempt · LRS Taxed
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Outbound retail trusts use post-tax NAV
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Scoring Matrix & Live Leaderboard */}
        <ScoringControlPanel
          weights={weights}
          onChangeWeights={setWeights}
          onResetWeights={() => setWeights(DEFAULT_WEIGHTS)}
          rankedFunds={rankedFunds}
          mandate={mandate}
          pinnedIds={pinnedIds}
          onTogglePin={handleTogglePin}
          onInspectFund={handleInspectFund}
        />

        {/* Interactive Visual Analytics */}
        <section id="visuals" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6">
            <InteractiveRadarChart funds={pinnedFunds} mandate={mandate} />
          </div>
          <div className="lg:col-span-6">
            <CostAccessibilityPlot
              rankedFunds={rankedFunds}
              mandate={mandate}
              onSelectFund={handleInspectFund}
            />
          </div>
        </section>

        {/* Full GIFT City Fund Mapping & Head-to-Head Confrontation */}
        <FundComparisonMatrix
          rankedFunds={rankedFunds}
          mandate={mandate}
          pinnedIds={pinnedIds}
          onTogglePin={handleTogglePin}
          onInspectFund={handleInspectFund}
        />

        {/* LRS & Fee Drag Simulator */}
        <LrsTaxSimulator funds={pinnedFunds} mandate={mandate} />

        {/* Final Recommendation Verdict Rationale */}
        <section className="glass-panel rounded-2xl p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div>
              <div className="text-xs font-medium text-emerald-400 mb-1">
                Final Selection Summary
              </div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Why {topPick.shortName} Wins for {mandate === 'resident' ? 'a Resident Indian Investor' : 'an NRI / OCI Investor'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleInspectFund(topPick)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-950 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              View Full {topPick.shortName} Breakdown
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-display font-semibold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                1. Unbeatable Cost &amp; Entry Economics
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {mandate === 'resident'
                  ? 'At 0.35% Direct TER and a $500 minimum ticket with Nil exit load, Parag Parikh IFSC S&P 500 FoF avoids the $5,000–$151,000 ticket barrier and layered 1.00%–1.80% fees of competing IFSC feeders and Category III AIFs.'
                  : 'Tata India Dynamic Equity Fund lowers the NRI USD entry bar to $500 while capturing broad Nifty 500 TRI exposure (+10.50% over 6M) with full Section 10(4D) non-resident tax benefits.'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 font-display font-semibold text-white">
                <Globe2 className="w-4 h-4 text-sky-400" />
                2. Tax &amp; Regulatory Clarity
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {mandate === 'resident'
                  ? 'Outbound IFSC retail trusts like PPFAS S&P 500 and DSP Global Equity discharge taxes at the fund level (post-tax NAV), relieving resident Indians from redemption capital-gains calculations while bypassing SEBI’s frozen $7B domestic overseas limit.'
                  : 'NRIs bypass LRS limits and 20% TCS entirely. Under Section 10(4D) and 10(23FBC), qualifying non-resident IFSC funds eliminate Indian STT, stamp duty, and capital-gains friction.'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 font-display font-semibold text-white">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                3. When to Consider Alternatives
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {mandate === 'resident'
                  ? 'If you specifically want non-US global stock picking, DSP Global Equity ($5,000 min, $67.24M AUM) offers active multi-geography exposure—though it lagged MSCI ACWI since Sep 2025. For 23 developed nations passively, compare HDFC Developed Markets ($5,000 min).'
                  : 'For US equity diversification alongside India exposure, pair Tata India Dynamic Equity with Parag Parikh IFSC S&P 500 (0.35% Direct TER) or a Category III AIF like 360 ONE New Perspective for $150k+ UHNI mandates.'}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] mt-16 py-7 px-6">
        <div className="max-w-[1360px] mx-auto flex items-center justify-center text-xs text-slate-400">
          <span>
            Made by{' '}
            <a
              href="https://www.linkedin.com/in/shivasaisurampally/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 transition-colors font-medium"
            >
              Shiva Sai Surampally
            </a>
          </span>
        </div>
      </footer>

      {/* Factsheet Slide-over Drawer */}
      <FundDetailDrawer
        fund={selectedFund}
        rank={selectedFund?.rank ?? null}
        score={selectedFund?.computedScore ?? null}
        mandate={mandate}
        isPinned={selectedFund ? pinnedIds.includes(selectedFund.id) : false}
        onTogglePin={handleTogglePin}
        onClose={() => setSelectedFundId(null)}
      />
    </div>
  );
}
