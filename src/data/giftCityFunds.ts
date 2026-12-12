export type InvestorMandate = 'resident' | 'nri';

export type FundCategory =
  | 'Outbound Retail FoF'
  | 'Outbound Retail Active'
  | 'Category III AIF'
  | 'Inbound Retail Scheme';

export type BrandLogoId =
  | 'ppfas'
  | 'dsp'
  | 'hdfc'
  | 'absl'
  | 'edelweiss'
  | 'mirae'
  | '360one'
  | 'tata'
  | 'sundaram';

export interface ScoringDimensions {
  costEfficiency: number;    // 0-100: Direct/effective TER & exit load drag
  accessibility: number;     // 0-100: Min USD ticket vs retail LRS budgets
  performanceFit: number;    // 0-100: Official verified returns / benchmark tracking quality
  liquidityTerms: number;    // 0-100: Daily dealing, lock-in absence, exit load flexibility
  taxSimplicity: number;     // 0-100: Fund-level post-tax NAV / Sec 10(4D) / Schedule FA ease
}

export interface ScoringWeights {
  costEfficiency: number;
  accessibility: number;
  performanceFit: number;
  liquidityTerms: number;
  taxSimplicity: number;
}

export interface GiftCityFund {
  id: string;
  name: string;
  shortName: string;
  amc: string;
  logoId: BrandLogoId;
  accentColor: string;
  category: FundCategory;
  direction: 'Outbound (India → Global)' | 'Inbound (Global → India)';
  eligibleForResidentLRS: boolean;
  eligibleForNRI: boolean;
  eligibilityLabel: string;
  strategy: string;
  underlyingAsset: string;
  fundManager: string;
  benchmark: string;
  currency: 'USD';
  minTicketInitialUSD: number;
  minTicketNote: string;
  minAdditionalUSD: number | null;
  terDirectPct: number | null;
  terRegularPct: number | null;
  terDisplay: string;
  effectiveAnnualFeePct: number; // Used strictly for deterministic fee-drag simulation
  lockInPeriod: string;
  exitLoadSchedule: string;
  inceptionDate: string;
  aumUSD: string;
  latestNavUSD: string;
  returns: {
    threeMonthPct: number | null;
    sixMonthPct: number | null;
    sinceInceptionPct: number | null;
    benchmarkNote: string;
    trackRecordNote: string;
  };
  taxTreatment: {
    residentSummary: string;
    nriSummary: string;
    lrsTcsRule: string;
    section10_4D: string;
  };
  residentScores: ScoringDimensions;
  nriScores: ScoringDimensions;
  officialSourceLabel: string;
  pros: string[];
  caveats: string[];
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  costEfficiency: 25,
  accessibility: 20,
  performanceFit: 25,
  liquidityTerms: 15,
  taxSimplicity: 15,
};

export interface WeightPreset {
  id: string;
  label: string;
  description: string;
  weights: ScoringWeights;
}

export const WEIGHT_PRESETS: WeightPreset[] = [
  {
    id: 'balanced',
    label: 'Balanced Indian Investor',
    description: 'Equal emphasis on low TER, S&P/global performance, $500–$5k entry, and tax ease.',
    weights: { costEfficiency: 25, accessibility: 20, performanceFit: 25, liquidityTerms: 15, taxSimplicity: 15 },
  },
  {
    id: 'cost-first',
    label: 'Cost & Index Purist',
    description: 'Prioritizes minimal expense drag, nil exit load, and low minimum ticket.',
    weights: { costEfficiency: 40, accessibility: 25, performanceFit: 15, liquidityTerms: 10, taxSimplicity: 10 },
  },
  {
    id: 'alpha-growth',
    label: 'Global Return Focus',
    description: 'Weights historical benchmark performance and active/thematic conviction.',
    weights: { costEfficiency: 15, accessibility: 10, performanceFit: 45, liquidityTerms: 15, taxSimplicity: 15 },
  },
  {
    id: 'hni-tax',
    label: 'HNI / Tax & Liquidity',
    description: 'Reduces ticket-size sensitivity and prioritizes tax structure & exit flexibility.',
    weights: { costEfficiency: 20, accessibility: 5, performanceFit: 25, liquidityTerms: 20, taxSimplicity: 30 },
  },
];

export const GIFT_CITY_FUNDS: GiftCityFund[] = [
  {
    id: 'ppfas-sp500',
    name: 'Parag Parikh IFSC S&P 500 Fund of Fund',
    shortName: 'PPFAS IFSC S&P 500',
    amc: 'PPFAS Alternate Asset Managers (IFSC) Pvt. Ltd.',
    logoId: 'ppfas',
    accentColor: '#10B981',
    category: 'Outbound Retail FoF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Open-ended passive Fund of Funds tracking the US large-cap S&P 500 Net Total Return Index via an accumulating UCITS ETF wrapper, eliminating dividend withholding friction.',
    underlyingAsset: 'Invesco S&P 500 UCITS ETF (Accumulating)',
    fundManager: 'Akshay Falgunia',
    benchmark: 'S&P 500 Net Total Return Index',
    currency: 'USD',
    minTicketInitialUSD: 500,
    minTicketNote: '$500 (lowered from initial $5,000)',
    minAdditionalUSD: 500,
    terDirectPct: 0.35,
    terRegularPct: 0.65,
    terDisplay: '0.35% Direct · 0.65% Regular',
    effectiveAnnualFeePct: 0.35,
    lockInPeriod: 'None (Daily liquidity)',
    exitLoadSchedule: 'Nil (0%) across all holding periods',
    inceptionDate: 'Mar 20, 2026',
    aumUSD: '$36.03M',
    latestNavUSD: '$110.12',
    returns: {
      threeMonthPct: null,
      sixMonthPct: -0.66,
      sinceInceptionPct: 10.12,
      benchmarkNote: 'Tracks S&P 500 Net TRI with minimal tracking drag',
      trackRecordNote: 'Absolute returns since Mar 20, 2026 launch (as of Nov/Dec 2026)',
    },
    taxTreatment: {
      residentSummary:
        'Tax is discharged at the IFSC trust level and reflected in a post-tax NAV; resident investors face no additional capital gains tax on redemption in India.',
      nriSummary:
        'Efficient USD-denominated accumulating UCITS exposure inside IFSC without LRS limits or TCS.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS applies on remittances > ₹10L/FY (adjustable/refundable in ITR).',
      section10_4D: 'Retail outbound trust structure (post-tax NAV model for residents).',
    },
    residentScores: {
      costEfficiency: 98,
      accessibility: 98,
      performanceFit: 94,
      liquidityTerms: 99,
      taxSimplicity: 92,
    },
    nriScores: {
      costEfficiency: 98,
      accessibility: 98,
      performanceFit: 90,
      liquidityTerms: 99,
      taxSimplicity: 78,
    },
    officialSourceLabel: 'PPFAS IFSC & GIFTCity360 Factsheet (Nov–Dec 2026)',
    pros: [
      'Lowest Direct TER in GIFT City retail outbound schemes (0.35% all-in)',
      'Accessible $500 minimum ticket with zero exit load or lock-in',
      'Strongest verified since-inception gain (+10.12%) among 2026 IFSC launches',
    ],
    caveats: [
      'Concentrated 100% in US large-cap equities (S&P 500)',
      '10-month track record since March 2026 launch; INR LRS wire spreads apply on small $500 tickets',
    ],
  },
  {
    id: 'dsp-global-equity',
    name: 'DSP Global Equity Fund',
    shortName: 'DSP Global Equity',
    amc: 'DSP Fund Managers (IFSC)',
    logoId: 'dsp',
    accentColor: '#38BDF8',
    category: 'Outbound Retail Active',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Actively managed, valuation-first global equity portfolio unconstrained by index weights; holds direct global leaders including TSMC, Amazon, Adyen, Meta, Constellation Software, Alphabet, Tencent, and Netflix.',
    underlyingAsset: 'Direct Global Equity Portfolio (MSCI ACWI universe)',
    fundManager: 'Giriraj Bissa',
    benchmark: 'MSCI ACWI',
    currency: 'USD',
    minTicketInitialUSD: 5000,
    minTicketNote: '$5,000 initial · $500 top-up',
    minAdditionalUSD: 500,
    terDirectPct: 1.00,
    terRegularPct: 1.75,
    terDisplay: 'Up to 1.00% Direct · 1.75% Regular',
    effectiveAnnualFeePct: 1.00,
    lockInPeriod: 'None (24M exit load window)',
    exitLoadSchedule: '1% if redeemed within 24 months · Nil thereafter',
    inceptionDate: 'Sep 18, 2025',
    aumUSD: '$67.24M',
    latestNavUSD: '$8.79',
    returns: {
      threeMonthPct: -5.54,
      sixMonthPct: -4.45,
      sinceInceptionPct: -8.65,
      benchmarkNote: 'MSCI ACWI benchmark returned +12.01% over same window (as of Nov 30, 2026)',
      trackRecordNote: 'Direct plan trailing returns as of Nov 30, 2026; Regular SI -9.48%',
    },
    taxTreatment: {
      residentSummary:
        'Tax is discharged at the fund level in IFSC; resident investors generally do not pay capital gains tax upon redemption in India or file Schedule FA for underlying foreign stocks.',
      nriSummary:
        'Open to NRIs and foreign entities in USD without LRS limits.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS > ₹10L/FY (refundable via ITR).',
      section10_4D: 'IFSC retail fund-level taxation structure (post-tax NAV).',
    },
    residentScores: {
      costEfficiency: 76,
      accessibility: 74,
      performanceFit: 54,
      liquidityTerms: 78,
      taxSimplicity: 92,
    },
    nriScores: {
      costEfficiency: 76,
      accessibility: 74,
      performanceFit: 54,
      liquidityTerms: 78,
      taxSimplicity: 78,
    },
    officialSourceLabel: 'DSP IFSC Monthly Factsheet (Nov 30 / Dec 10, 2026)',
    pros: [
      'Largest retail outbound AUM ($67.24M) with direct stock selection (no double FoF fee layer)',
      'Post-tax NAV model shields resident investors from redemption CGT & Schedule FA complexity',
      'True multi-geography diversification beyond US tech (Europe, Taiwan, China, US)',
    ],
    caveats: [
      'Trailed MSCI ACWI significantly since Sep 2025 (-8.65% vs +12.01% benchmark)',
      '$5,000 minimum ticket is 10x higher than PPFAS, with a 1% exit load for 24 months',
    ],
  },
  {
    id: 'hdfc-developed-markets',
    name: 'HDFC International – Developed Markets Equity Fund',
    shortName: 'HDFC Developed Markets',
    amc: 'HDFC AMC International (IFSC) Limited',
    logoId: 'hdfc',
    accentColor: '#F43F5E',
    category: 'Outbound Retail FoF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Open-ended passive Fund of Funds replicating the MSCI World Index across 23 developed markets (~72.9% US, 5.9% Japan, 3.4% UK, 3.3% Canada, plus Europe/Australia).',
    underlyingAsset: 'UBS Core MSCI World UCITS ETF',
    fundManager: 'Ashish Mohnot & Bhavin Shah (KMP, HDFC IFSC)',
    benchmark: 'MSCI World Total Return Net',
    currency: 'USD',
    minTicketInitialUSD: 5000,
    minTicketNote: '$5,000 initial · $500 top-up',
    minAdditionalUSD: 500,
    terDirectPct: null,
    terRegularPct: 1.00,
    terDisplay: '1.00% Class B (Regular)',
    effectiveAnnualFeePct: 1.00,
    lockInPeriod: 'None (24M tiered exit load)',
    exitLoadSchedule: '2% (<1 yr) · 1% (1–2 yrs) · Nil (>2 yrs)',
    inceptionDate: 'Aug 27, 2026',
    aumUSD: 'Disclosed in Factsheet',
    latestNavUSD: '$94.70',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: -4.80,
      benchmarkNote: 'Tracks MSCI World TR Net across 23 developed economies',
      trackRecordNote: 'Launched Aug 27, 2026 (<6M track record; late-2026 1M move ~-4.80%)',
    },
    taxTreatment: {
      residentSummary:
        'Resident Indian LRS outbound scheme; subject to IFSC capital gains / post-tax NAV structure and foreign asset reporting rules where applicable.',
      nriSummary: 'Open to NRIs and global investors in USD with daily dealing.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS > ₹10L/FY.',
      section10_4D: 'Retail outbound IFSC FoF structure.',
    },
    residentScores: {
      costEfficiency: 75,
      accessibility: 74,
      performanceFit: 72,
      liquidityTerms: 68,
      taxSimplicity: 84,
    },
    nriScores: {
      costEfficiency: 75,
      accessibility: 74,
      performanceFit: 72,
      liquidityTerms: 68,
      taxSimplicity: 76,
    },
    officialSourceLabel: 'HDFC AMC International (IFSC) & Belong Disclosures (2026)',
    pros: [
      'Clean institutional diversification across 23 developed nations via UBS MSCI World UCITS ETF',
      'Reasonable 1.00% Class B TER relative to active global feeders',
    ],
    caveats: [
      'Very short operating history (launched Aug 27, 2026 — under 4 months)',
      '2% exit load inside year 1 and $5,000 initial minimum',
    ],
  },
  {
    id: 'absl-emerging-markets',
    name: 'ABSL Emerging Market Equity Fund',
    shortName: 'ABSL Emerging Markets',
    amc: 'Aditya Birla Sun Life AMC International (IFSC) Ltd.',
    logoId: 'absl',
    accentColor: '#F59E0B',
    category: 'Outbound Retail FoF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Open-ended thematic outbound retail Fund of Funds allocating to value-oriented emerging market equities primarily through the ARGA Emerging Market Equity Fund.',
    underlyingAsset: 'ARGA Emerging Market Equity Fund',
    fundManager: 'Akash Singh (PO: Sudhir S.)',
    benchmark: 'MSCI Emerging Markets Index',
    currency: 'USD',
    minTicketInitialUSD: 500,
    minTicketNote: '$500 initial · $100 top-up',
    minAdditionalUSD: 100,
    terDirectPct: 1.25,
    terRegularPct: 2.00,
    terDisplay: 'Up to 1.25% Class A · 2.00% Class B',
    effectiveAnnualFeePct: 1.25,
    lockInPeriod: 'None (24M tiered exit load)',
    exitLoadSchedule: '2% (≤1 yr) · 1% (1–2 yrs) · Nil (>2 yrs)',
    inceptionDate: '2026 (IFSC Retail)',
    aumUSD: 'Emerging Retail Pool',
    latestNavUSD: 'Daily USD NAV',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: null,
      benchmarkNote: 'Value-oriented emerging market strategy (ARGA EM Equity)',
      trackRecordNote: '2026 IFSC Retail launch — multi-quarter factsheet history still building',
    },
    taxTreatment: {
      residentSummary:
        'Resident Indian LRS & corporate OPI eligible; IFSC outbound capital gains / fund-level tax rules apply.',
      nriSummary: 'Accessible to NRIs & foreign nationals in USD with $500 minimum.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS > ₹10L/FY.',
      section10_4D: 'Retail outbound IFSC FoF structure.',
    },
    residentScores: {
      costEfficiency: 66,
      accessibility: 98,
      performanceFit: 68,
      liquidityTerms: 68,
      taxSimplicity: 82,
    },
    nriScores: {
      costEfficiency: 66,
      accessibility: 98,
      performanceFit: 68,
      liquidityTerms: 68,
      taxSimplicity: 74,
    },
    officialSourceLabel: 'Aditya Birla Capital IFSC Offering Memorandum (2026)',
    pros: [
      'Low $500 minimum entry and $100 subsequent top-ups',
      'Value-tilted Emerging Markets diversifier away from US mega-cap valuations',
    ],
    caveats: [
      'Higher TER ceiling (up to 1.25% Direct / 2.00% Regular) plus 2% Year-1 exit load',
      'Indian investors already carry domestic EM exposure via India equities',
    ],
  },
  {
    id: 'edelweiss-us-tech',
    name: 'Edelweiss US Technology Equity Fund',
    shortName: 'Edelweiss US Tech',
    amc: 'Edelweiss Asset Management Ltd. (IFSC Branch)',
    logoId: 'edelweiss',
    accentColor: '#60A5FA',
    category: 'Outbound Retail FoF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Focused US technology & digital innovation feeder investing into the flagship JPMorgan US Technology Fund, built to bypass SEBI domestic overseas investment caps.',
    underlyingAsset: 'JPMorgan Funds – US Technology Fund',
    fundManager: 'Ajitkumar Paudel (PO: Sachin Patel)',
    benchmark: 'Russell 1000 Equal Weight Tech Index',
    currency: 'USD',
    minTicketInitialUSD: 5000,
    minTicketNote: '$5,000 initial · $500 multiples',
    minAdditionalUSD: 500,
    terDirectPct: 0.80,
    terRegularPct: 1.80,
    terDisplay: '0.80% Direct · 1.80% Regular (excl. master)',
    effectiveAnnualFeePct: 1.45,
    lockInPeriod: 'None (~25M exit load schedule)',
    exitLoadSchedule: 'Sliding scale up to 2% (<395 days), Nil after 760 days',
    inceptionDate: 'Oct 08, 2026',
    aumUSD: 'New Launch (Oct 2026)',
    latestNavUSD: '~$10.00 Base',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: null,
      benchmarkNote: 'Mirrors JPMorgan US Technology master strategy in USD',
      trackRecordNote: 'Launched Oct 8, 2026 (<6M history; insufficient period for trailing return)',
    },
    taxTreatment: {
      residentSummary:
        'Resident LRS outbound IFSC scheme; LTCG 12.5% (>24M) or slab STCG (≤24M) because STT is not paid on IFSC exchanges.',
      nriSummary: 'Open to NRIs and institutions via USD feeder.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS > ₹10L/FY.',
      section10_4D: 'Retail outbound IFSC FoF structure.',
    },
    residentScores: {
      costEfficiency: 64,
      accessibility: 74,
      performanceFit: 74,
      liquidityTerms: 64,
      taxSimplicity: 78,
    },
    nriScores: {
      costEfficiency: 64,
      accessibility: 74,
      performanceFit: 74,
      liquidityTerms: 64,
      taxSimplicity: 74,
    },
    officialSourceLabel: 'Edelweiss IFSC Launch Disclosures (Oct 2026)',
    pros: [
      'Pure-play active US technology access via JPMorgan institutional team without SEBI cap blocks',
      'Clean USD wrapper for high-conviction tech allocation',
    ],
    caveats: [
      'Launched Oct 2026 — less than 3 months of live IFSC track record',
      'Layered FoF fees (feeder TER + underlying JPMorgan master fee) and 760-day exit load taper',
    ],
  },
  {
    id: 'edelweiss-greater-china',
    name: 'Edelweiss Greater China Equity Fund',
    shortName: 'Edelweiss Greater China',
    amc: 'Edelweiss Asset Management Ltd. (IFSC Branch)',
    logoId: 'edelweiss',
    accentColor: '#3B82F6',
    category: 'Outbound Retail FoF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident Indian (LRS) & NRI',
    strategy:
      'Regional tactical feeder investing into the $1.86B JPMorgan Funds – Greater China Fund across China, Hong Kong, and Taiwan equities.',
    underlyingAsset: 'JPMorgan Funds – Greater China Fund ($1.86B)',
    fundManager: 'Ajitkumar Paudel',
    benchmark: 'MSCI Golden Dragon Index',
    currency: 'USD',
    minTicketInitialUSD: 5000,
    minTicketNote: '$5,000 initial · $500 multiples',
    minAdditionalUSD: 500,
    terDirectPct: 0.80,
    terRegularPct: 1.80,
    terDisplay: '0.80% Direct (0.50% mgmt + 0.30% opex) · 1.80% Reg',
    effectiveAnnualFeePct: 1.50,
    lockInPeriod: 'None (~25M exit load schedule)',
    exitLoadSchedule: 'Up to 2% within 395 days · Nil after 760 days',
    inceptionDate: 'Mar 10, 2026',
    aumUSD: '$10.23M',
    latestNavUSD: '$8.63',
    returns: {
      threeMonthPct: null,
      sixMonthPct: -24.56,
      sinceInceptionPct: -13.28,
      benchmarkNote: 'Benchmarked to MSCI Golden Dragon Index (China/HK/Taiwan)',
      trackRecordNote: 'Direct plan late-2026 factsheet (~-24.56% 6M, ~-13.28% SI)',
    },
    taxTreatment: {
      residentSummary:
        'Resident LRS outbound IFSC scheme; LTCG 12.5% (>24M) / slab STCG (≤24M) under IFSC rules.',
      nriSummary: 'Open to NRIs, family offices, and foreign nationals.',
      lrsTcsRule: 'Resident LRS limit $250K/FY · 20% TCS > ₹10L/FY.',
      section10_4D: 'Retail outbound IFSC FoF structure.',
    },
    residentScores: {
      costEfficiency: 62,
      accessibility: 74,
      performanceFit: 32,
      liquidityTerms: 64,
      taxSimplicity: 78,
    },
    nriScores: {
      costEfficiency: 62,
      accessibility: 74,
      performanceFit: 32,
      liquidityTerms: 64,
      taxSimplicity: 74,
    },
    officialSourceLabel: 'Edelweiss GIFT City & GIFTCity360 Factsheet (Dec 2026)',
    pros: [
      'Access to $1.86B JPMorgan Greater China master strategy in USD',
      'Low correlation to Indian domestic equities for tactical contrarians',
    ],
    caveats: [
      'Severe drawdown in 2026 (-24.56% over 6M; NAV down to $8.63)',
      'Single-region geopolitical concentration and 760-day exit load taper',
    ],
  },
  {
    id: 'mirae-global-allocation',
    name: 'Mirae Asset Global Allocation Fund',
    shortName: 'Mirae Global Allocation',
    amc: 'Mirae Asset Investment Managers (India) – IFSC',
    logoId: 'mirae',
    accentColor: '#FB923C',
    category: 'Category III AIF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident LRS (HNI) & NRI',
    strategy:
      'Restricted Category III Alternative Investment Fund allocating dynamically across global ETFs and offshore institutional funds spanning US, Developed, and Emerging markets.',
    underlyingAsset: 'Multi-Asset Global ETF & Offshore Fund Basket',
    fundManager: 'Harshad Borawake',
    benchmark: 'Global Multi-Asset ETF Blend',
    currency: 'USD',
    minTicketInitialUSD: 151000,
    minTicketNote: '$151,000 standard ($10,000 Accredited Investors)',
    minAdditionalUSD: 10000,
    terDirectPct: 1.25,
    terRegularPct: null,
    terDisplay: 'Institutional AIF (~1.25% est. mgmt + admin)',
    effectiveAnnualFeePct: 1.25,
    lockInPeriod: 'Restricted AIF redemption windows',
    exitLoadSchedule: 'Per Private Placement Memorandum (PPM)',
    inceptionDate: 'IFSC Cat III AIF',
    aumUSD: 'Institutional AIF Pool',
    latestNavUSD: '$10.81',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: 8.10,
      benchmarkNote: 'NAV ~$10.81 in mid-2026 vs $10.00 base',
      trackRecordNote: 'Private Cat III AIF reporting; mid-2026 NAV ~$10.81',
    },
    taxTreatment: {
      residentSummary:
        'Requires $151,000 (>60% of a resident individual’s $250K annual LRS limit); triggers 20% TCS on ₹1.2Cr+ remittance and Category III AIF taxation for resident units.',
      nriSummary:
        'Qualifies as an IFSC Specified Fund for Non-Resident units — capital gains & specified income exempt u/s 10(4D).',
      lrsTcsRule: '$151K consumes 60.4% of annual $250K LRS cap · 20% TCS applies.',
      section10_4D: 'Sec 10(4D) exemption applies strictly to Non-Resident unitholders.',
    },
    residentScores: {
      costEfficiency: 68,
      accessibility: 18,
      performanceFit: 78,
      liquidityTerms: 42,
      taxSimplicity: 58,
    },
    nriScores: {
      costEfficiency: 72,
      accessibility: 32,
      performanceFit: 80,
      liquidityTerms: 50,
      taxSimplicity: 96,
    },
    officialSourceLabel: 'Mirae Asset IFSC & Centricity Cat III Disclosures (2026)',
    pros: [
      'Multi-asset global ETF flexibility with Accredited Investor $10K entry option',
      'Strong Section 10(4D) tax shelter for NRI unitholders',
    ],
    caveats: [
      '$151,000 standard ticket blocks typical retail Indian investors',
      'Restricted AIF liquidity compared to daily-dealing retail FoFs',
    ],
  },
  {
    id: '360-one-new-perspective',
    name: '360 ONE New Perspective Fund',
    shortName: '360 ONE New Perspective',
    amc: '360 ONE Asset Management (IFSC)',
    logoId: '360one',
    accentColor: '#EAB308',
    category: 'Category III AIF',
    direction: 'Outbound (India → Global)',
    eligibleForResidentLRS: true,
    eligibleForNRI: true,
    eligibilityLabel: 'Resident LRS (HNI) & NRI',
    strategy:
      'High-net-worth Category III AIF acting as an international feeder into Capital Group’s flagship multi-manager global growth equity strategy (5–10+ year horizon).',
    underlyingAsset: 'Capital Group New Perspective Fund',
    fundManager: 'Anup Maheshwari (CIO) & Srikrishnan KN',
    benchmark: 'MSCI ACWI',
    currency: 'USD',
    minTicketInitialUSD: 150000,
    minTicketNote: '$150,000+ HNI / Family Office AIF minimum',
    minAdditionalUSD: 25000,
    terDirectPct: 1.50,
    terRegularPct: null,
    terDisplay: '~1.50% Mgmt Fee (~1.59% underlying TER)',
    effectiveAnnualFeePct: 1.59,
    lockInPeriod: 'AIF subscription & exit windows',
    exitLoadSchedule: 'Per AIF PPM (5–10 yr recommended horizon)',
    inceptionDate: 'IFSC Cat III AIF',
    aumUSD: 'HNI / Family Office Pool',
    latestNavUSD: 'Institutional NAV',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: null,
      benchmarkNote: 'Multi-manager Capital Group global growth track record',
      trackRecordNote: 'Private AIF disclosure; long-horizon institutional mandate',
    },
    taxTreatment: {
      residentSummary:
        '$150,000 minimum absorbs 60% of annual LRS quota and incurs substantial upfront 20% TCS; resident units do not enjoy Section 10(4D) tax exemption.',
      nriSummary:
        'Full Section 10(4D) & 10(23FBC) IFSC Specified Fund advantages for non-resident unitholders.',
      lrsTcsRule: '$150K consumes 60% of annual $250K LRS quota · 20% TCS applies.',
      section10_4D: 'Sec 10(4D) exempts non-resident attributable income only.',
    },
    residentScores: {
      costEfficiency: 55,
      accessibility: 20,
      performanceFit: 80,
      liquidityTerms: 40,
      taxSimplicity: 56,
    },
    nriScores: {
      costEfficiency: 58,
      accessibility: 34,
      performanceFit: 82,
      liquidityTerms: 48,
      taxSimplicity: 96,
    },
    officialSourceLabel: '360 ONE Asset IFSC & Kalviro Ventures Disclosures',
    pros: [
      'Direct access to Capital Group’s multi-decade New Perspective global franchise',
      'Ideal institutional tax vehicle for UHNI NRIs u/s 10(4D)',
    ],
    caveats: [
      'Prohibitive $150,000 minimum ticket & layered ~1.59% underlying TER',
      'Zero Section 10(4D) protection for Resident Indian LRS capital',
    ],
  },
  {
    id: 'tata-india-dynamic',
    name: 'Tata India Dynamic Equity Fund',
    shortName: 'Tata India Dynamic Equity',
    amc: 'Tata Asset Management Pvt. Ltd. (IFSC Branch)',
    logoId: 'tata',
    accentColor: '#0EA5E9',
    category: 'Inbound Retail Scheme',
    direction: 'Inbound (Global → India)',
    eligibleForResidentLRS: false,
    eligibleForNRI: true,
    eligibilityLabel: 'NRI / OCI / Foreign Nationals Only',
    strategy:
      'Open-ended inbound USD retail scheme investing dynamically across Indian large-cap, mid-cap, small-cap, and thematic opportunities without mainland NRE/PIS paperwork.',
    underlyingAsset: 'Direct Indian Equity Portfolio (Nifty 500 universe)',
    fundManager: 'Aditya Shanker',
    benchmark: 'Nifty 500 TRI',
    currency: 'USD',
    minTicketInitialUSD: 500,
    minTicketNote: '$500 USD minimum (democratized NRI entry)',
    minAdditionalUSD: 100,
    terDirectPct: 1.75,
    terRegularPct: 2.50,
    terDisplay: 'Max 1.75% Class A · 2.50% Class B',
    effectiveAnnualFeePct: 1.75,
    lockInPeriod: 'None (Daily liquidity)',
    exitLoadSchedule: 'Per Class A/B scheme terms (daily redemptions)',
    inceptionDate: 'Dec 2025',
    aumUSD: 'Inbound Retail Pool',
    latestNavUSD: 'Daily USD NAV',
    returns: {
      threeMonthPct: null,
      sixMonthPct: 10.50,
      sinceInceptionPct: null,
      benchmarkNote: 'Benchmarked against Nifty 500 TRI (USD adjusted)',
      trackRecordNote: 'Late-2026 6M return ~+10.50% (since Dec 2025 inception)',
    },
    taxTreatment: {
      residentSummary:
        'NOT ELIGIBLE for Resident Indians via LRS — inbound GIFT City retail schemes are legally restricted to NRIs, OCIs, and foreign investors.',
      nriSummary:
        'Full IFSC non-resident benefits: tax-exempt u/s 10(4D)/10(23FBC) in India, zero STT, zero stamp duty, and zero LRS TCS.',
      lrsTcsRule: 'Not applicable (Inbound non-resident capital only).',
      section10_4D: 'Eligible for IFSC non-resident tax exemption.',
    },
    residentScores: {
      costEfficiency: 52,
      accessibility: 0,
      performanceFit: 86,
      liquidityTerms: 90,
      taxSimplicity: 0,
    },
    nriScores: {
      costEfficiency: 56,
      accessibility: 98,
      performanceFit: 88,
      liquidityTerms: 92,
      taxSimplicity: 98,
    },
    officialSourceLabel: 'Tata Asset Management IFSC & GiftCityFunds (Dec 2026)',
    pros: [
      'Strong +10.50% 6-month return in USD for NRI capital entering India',
      '$500 ultra-low entry threshold with Sec 10(4D) tax exemption for NRIs',
    ],
    caveats: [
      'Ineligible for Resident Indian LRS investors (Inbound NRI/Foreign only)',
      'Higher TER cap (1.75% Direct / 2.50% Regular) than domestic Indian mutual funds',
    ],
  },
  {
    id: 'sundaram-india-midcap',
    name: 'Sundaram India Mid Cap – GIFT',
    shortName: 'Sundaram India Mid Cap',
    amc: 'Sundaram Asset Management (IFSC)',
    logoId: 'sundaram',
    accentColor: '#14B8A6',
    category: 'Inbound Retail Scheme',
    direction: 'Inbound (Global → India)',
    eligibleForResidentLRS: false,
    eligibleForNRI: true,
    eligibilityLabel: 'NRI / OCI / Foreign Nationals Only',
    strategy:
      'Open-ended inbound USD feeder channeling global and NRI capital into the flagship SEBI-registered Sundaram Mid Cap Fund.',
    underlyingAsset: 'Sundaram Mid Cap Fund (Domestic India)',
    fundManager: 'Saurabh Kapadia',
    benchmark: 'Nifty Midcap 150 TRI',
    currency: 'USD',
    minTicketInitialUSD: 5000,
    minTicketNote: '$5,000 initial · $1,000 top-up',
    minAdditionalUSD: 1000,
    terDirectPct: 1.35,
    terRegularPct: 1.50,
    terDisplay: '~1.35% – 1.50% (incl. underlying structure)',
    effectiveAnnualFeePct: 1.42,
    lockInPeriod: 'None (24M tiered exit load)',
    exitLoadSchedule: '2% (<12M) · 1% (12–24M) · Nil (>24M)',
    inceptionDate: 'IFSC Inbound Feeder',
    aumUSD: 'Inbound Feeder Pool',
    latestNavUSD: 'Daily USD NAV',
    returns: {
      threeMonthPct: null,
      sixMonthPct: null,
      sinceInceptionPct: null,
      benchmarkNote: 'Tracks Sundaram Mid Cap strategy (Nifty Midcap 150 TRI)',
      trackRecordNote: 'Feeder tracks domestic Sundaram Mid Cap Fund in USD',
    },
    taxTreatment: {
      residentSummary:
        'NOT ELIGIBLE for Resident Indians via LRS — restricted to NRIs, OCIs, and global institutional/individual investors.',
      nriSummary:
        'Streamlined USD repatriation & non-resident IFSC tax treatment without mainland PIS accounts.',
      lrsTcsRule: 'Not applicable (Inbound non-resident capital only).',
      section10_4D: 'Non-resident IFSC feeder framework.',
    },
    residentScores: {
      costEfficiency: 60,
      accessibility: 0,
      performanceFit: 76,
      liquidityTerms: 68,
      taxSimplicity: 0,
    },
    nriScores: {
      costEfficiency: 64,
      accessibility: 74,
      performanceFit: 78,
      liquidityTerms: 68,
      taxSimplicity: 92,
    },
    officialSourceLabel: 'Sundaram Mutual IFSC & GIFTCity360 Disclosures',
    pros: [
      'Focused access to India’s high-growth mid-cap cycle in USD without PIS friction',
      'Competitive ~1.35% TER vs. other inbound India retail schemes',
    ],
    caveats: [
      'Ineligible for Resident Indian LRS investors (Inbound NRI/Foreign only)',
      '2% Year-1 exit load and $5,000 minimum ticket',
    ],
  },
];

export function computeWeightedScore(
  fund: GiftCityFund,
  mandate: InvestorMandate,
  weights: ScoringWeights
): number {
  const scores = mandate === 'resident' ? fund.residentScores : fund.nriScores;
  const totalWeight =
    weights.costEfficiency +
    weights.accessibility +
    weights.performanceFit +
    weights.liquidityTerms +
    weights.taxSimplicity;

  if (totalWeight === 0) return 0;

  const weighted =
    scores.costEfficiency * weights.costEfficiency +
    scores.accessibility * weights.accessibility +
    scores.performanceFit * weights.performanceFit +
    scores.liquidityTerms * weights.liquidityTerms +
    scores.taxSimplicity * weights.taxSimplicity;

  const raw = weighted / totalWeight;

  // Enforce legal eligibility penalty when a Resident Indian views an NRI-only inbound fund
  if (mandate === 'resident' && !fund.eligibleForResidentLRS) {
    return Number((raw * 0.35).toFixed(1));
  }

  return Number(raw.toFixed(1));
}
