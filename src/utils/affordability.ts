import type { AffordabilityResult, CityProfile, IncomePeriod, VerdictTier } from '../types';

const CURRENT_INDIA_CPI_INFLATION = 0.055; // ~5.5% Indian CPI inflation baseline
const NIFTY_SIP_ANNUAL_RETURN = 0.12; // 12% long-term Indian equity SIP benchmark
const WORKING_DAYS_PER_MONTH = 22;

/**
 * Estimates annual income tax under India's New Tax Regime (FY 2025-26)
 * with ₹75,000 standard deduction and Section 87A rebate up to ₹12L taxable income.
 */
function calculateIndianAnnualTax(grossYearly: number): number {
  const taxable = Math.max(0, grossYearly - 75000);
  if (taxable <= 1200000) {
    return 0;
  }

  let tax = 0;
  const slabs: Array<[number, number]> = [
    [400000, 0],
    [400000, 0.05],
    [400000, 0.1],
    [400000, 0.15],
    [400000, 0.2],
    [400000, 0.25],
    [Infinity, 0.3],
  ];

  let remaining = taxable;
  for (const [band, rate] of slabs) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, band);
    tax += chunk * rate;
    remaining -= chunk;
  }

  // Add 4% Health & Education Cess
  return tax * 1.04;
}

export function calculateAffordability(params: {
  incomeInput: number;
  incomePeriod: IncomePeriod;
  productPrice: number;
  productName: string;
  cityProfile: CityProfile;
}): AffordabilityResult {
  const { incomeInput, incomePeriod, productPrice, productName, cityProfile } = params;

  // Normalize to Gross Monthly & Gross Yearly INR
  let grossMonthly = incomeInput;
  if (incomePeriod === 'daily') {
    grossMonthly = incomeInput * 26;
  } else if (incomePeriod === 'yearly') {
    grossMonthly = incomeInput / 12;
  }
  const grossYearly = grossMonthly * 12;

  // Estimate Net Take-Home after Indian New Tax Regime
  const annualTax = calculateIndianAnnualTax(grossYearly);
  const estimatedMonthlyTax = annualTax / 12;
  const netMonthly = Math.max(1000, grossMonthly - estimatedMonthlyTax);

  // City Tier Essential Living Cost + 5.5% CPI Inflation Drag
  const baseEssentials = Math.max(
    netMonthly * cityProfile.livingCostRatio,
    Math.min(cityProfile.monthlyFloorINR, netMonthly * 0.78)
  );
  const inflationAdjustedEssentials = Math.min(
    netMonthly * 0.88,
    baseEssentials * (1 + CURRENT_INDIA_CPI_INFLATION)
  );

  const monthlyDisposableSurplus = Math.max(
    netMonthly - inflationAdjustedEssentials,
    netMonthly * 0.12
  );

  const surplusRatio = productPrice / monthlyDisposableSurplus;
  const surplusPercent = Math.round(surplusRatio * 100);

  const dailyNetPay = netMonthly / WORKING_DAYS_PER_MONTH;
  const workDaysRequired = Math.max(0.1, Number((productPrice / dailyNetPay).toFixed(1)));
  const workHoursRequired = Math.max(1, Math.round(workDaysRequired * 8));

  // 5-year opportunity cost if invested in a 12% Nifty 50 SIP/lump-sum
  const sip5YearValue = Math.round(productPrice * Math.pow(1 + NIFTY_SIP_ANNUAL_RETURN, 5));
  const inflation5YearRealValue = Math.round(
    productPrice / Math.pow(1 + CURRENT_INDIA_CPI_INFLATION, 5)
  );

  let verdict: VerdictTier;
  let canAfford: boolean;
  let verdictStamp: string;
  let verdictSummary: string;

  if (surplusRatio <= 0.22 && workDaysRequired <= 4) {
    verdict = 'easy';
    canAfford = true;
    verdictStamp = 'HAAN BHAI, LE LE!';
    verdictSummary = 'Comfortably within your monthly disposable surplus. Zero financial hangover.';
  } else if (surplusRatio <= 0.65 && workDaysRequired <= 12) {
    verdict = 'stretch';
    canAfford = true;
    verdictStamp = 'SOCH LE EK BAAR';
    verdictSummary = 'Technically affordable, but it eats a serious chunk of your monthly savings.';
  } else if (surplusRatio <= 1.5) {
    verdict = 'risky';
    canAfford = false;
    verdictStamp = 'MAT KAR LALA!';
    verdictSummary = 'Danger zone — this pushes you toward EMI traps and wipes out your buffer.';
  } else {
    verdict = 'disaster';
    canAfford = false;
    verdictStamp = 'AUKAAT KE BAHAR!';
    verdictSummary = 'Financially reckless at your current take-home and city living costs.';
  }

  return {
    currency: 'INR',
    incomeInput,
    incomePeriod,
    grossMonthly,
    grossYearly,
    estimatedMonthlyTax,
    netMonthly,
    cityProfile,
    inflationRate: CURRENT_INDIA_CPI_INFLATION,
    inflationAdjustedEssentials,
    monthlyDisposableSurplus,
    productName: productName.trim() || 'That Purchase',
    productPrice,
    surplusPercent,
    workDaysRequired,
    workHoursRequired,
    sip5YearValue,
    inflation5YearRealValue,
    verdict,
    canAfford,
    verdictStamp,
    verdictSummary,
  };
}
