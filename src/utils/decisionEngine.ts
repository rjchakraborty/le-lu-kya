import type {
  CityProfile,
  DecisionInput,
  DecisionResult,
  UserFinancialProfile,
  VerdictTier,
} from '../types';
import { calculateAffordability } from './affordability.ts';
import { formatCompactINR, formatINR } from './formatters.ts';

const CURRENT_INDIA_CPI_INFLATION = 0.055;
const NIFTY_SIP_ANNUAL_RETURN = 0.12;

/** Standard Indian reducing-balance EMI formula */
export function calculateMonthlyEmi(
  principal: number,
  annualInterestRate: number,
  tenureMonths: number
): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  const r = annualInterestRate / 12;
  if (r <= 0) return principal / tenureMonths;
  const factor = Math.pow(1 + r, tenureMonths);
  return (principal * r * factor) / (factor - 1);
}

/** Inverse EMI formula: max loan principal affordable for a target monthly EMI */
function maxPrincipalForEmi(
  targetEmi: number,
  annualInterestRate: number,
  tenureMonths: number
): number {
  if (targetEmi <= 0 || tenureMonths <= 0) return 0;
  const r = annualInterestRate / 12;
  const factor = Math.pow(1 + r, tenureMonths);
  return (targetEmi * (factor - 1)) / (r * factor);
}

interface BaselineFinances {
  netMonthly: number;
  inflationAdjustedEssentials: number;
  monthlyDisposableSurplus: number;
  monthlyBurn: number;
  cityLabel: string;
}

function computeBaseline(profile: UserFinancialProfile, cityProfile: CityProfile): BaselineFinances {
  // Reuse the exact tax + city + CPI baseline from calculateAffordability
  const probe = calculateAffordability({
    incomeInput: profile.income,
    incomePeriod: profile.period,
    productPrice: 1000,
    productName: 'probe',
    cityProfile,
  });

  // Supporting family adds ~12% essential household cushion pressure
  const familyMultiplier = profile.supportingFamily ? 1.12 : 1.0;
  const essentials = Math.min(
    probe.netMonthly * 0.9,
    probe.inflationAdjustedEssentials * familyMultiplier
  );
  const existingEmi = Math.max(0, profile.existingMonthlyEmi || 0);
  const monthlyBurn = essentials + existingEmi;
  const monthlyDisposableSurplus = Math.max(
    probe.netMonthly - monthlyBurn,
    probe.netMonthly * 0.08
  );
  const cityLabel = cityProfile.detected
    ? `${cityProfile.city} (Tier ${cityProfile.tier})`
    : `India Avg (Tier ${cityProfile.tier})`;

  return {
    netMonthly: probe.netMonthly,
    inflationAdjustedEssentials: essentials,
    monthlyDisposableSurplus,
    monthlyBurn,
    cityLabel,
  };
}

function buildShareText(params: {
  modeLabel: string;
  title: string;
  verdictStamp: string;
  headlineMetric: string;
  safeTargetAdvice: string;
}): string {
  return [
    `LE LU KYA? // ${params.modeLabel.toUpperCase()} REALITY CHECK`,
    `Decision: ${params.title}`,
    `Verdict: ${params.verdictStamp}`,
    `Reality: ${params.headlineMetric}`,
    `Safe Move: ${params.safeTargetAdvice}`,
    `Check yours: https://rjchakraborty.github.io/le-lu-kya/`,
  ].join('\n');
}

export function evaluateDecision(params: {
  profile: UserFinancialProfile;
  cityProfile: CityProfile;
  input: DecisionInput;
}): DecisionResult {
  const { profile, cityProfile, input } = params;
  const base = computeBaseline(profile, cityProfile);
  const savings = Math.max(0, profile.savings || 0);
  const existingEmi = Math.max(0, profile.existingMonthlyEmi || 0);

  // =========================================================================
  // MODE 1: PRODUCT / GADGET
  // =========================================================================
  if (input.mode === 'product') {
    const prod = calculateAffordability({
      incomeInput: profile.income,
      incomePeriod: profile.period,
      productPrice: input.productPrice,
      productName: input.productName,
      cityProfile,
    });

    // Adjust disposable surplus for existing EMIs & family dependents if provided
    const adjustedSurplus = base.monthlyDisposableSurplus;
    const surplusRatio = input.productPrice / adjustedSurplus;
    const surplusPct = Math.round(surplusRatio * 100);
    const safePrice = Math.round(adjustedSurplus * 0.25);
    const monthsToSave = Math.max(1, Math.ceil(input.productPrice / (adjustedSurplus * 0.45)));

    let verdict: VerdictTier = prod.verdict;
    let canAfford = prod.canAfford;
    let verdictStamp = prod.verdictStamp;
    let verdictSummary = prod.verdictSummary;

    if (existingEmi > 0 || profile.supportingFamily) {
      if (surplusRatio <= 0.22 && prod.workDaysRequired <= 4) {
        verdict = 'easy';
        canAfford = true;
        verdictStamp = 'HAAN BHAI, LE LE!';
        verdictSummary = 'Comfortably fits your post-EMI monthly surplus. Zero hangover.';
      } else if (surplusRatio <= 0.65 && prod.workDaysRequired <= 12) {
        verdict = 'stretch';
        canAfford = true;
        verdictStamp = 'SOCH LE EK BAAR';
        verdictSummary = 'Affordable, but eats a heavy chunk of your post-EMI savings.';
      } else if (surplusRatio <= 1.5) {
        verdict = 'risky';
        canAfford = false;
        verdictStamp = 'MAT KAR LALA!';
        verdictSummary = 'Pushes you toward EMI traps after your existing obligations.';
      } else {
        verdict = 'disaster';
        canAfford = false;
        verdictStamp = 'AUKAAT KE BAHAR!';
        verdictSummary = 'Financially reckless at your current take-home and obligations.';
      }
    }

    const safeTargetAdvice = canAfford
      ? `You're within range. Comfort cap for guilt-free buys on your salary: ${formatINR(safePrice)}.`
      : `Safe impulse budget right now: ${formatINR(safePrice)}. Or save patiently for ~${monthsToSave} months first.`;

    const mergedProd = {
      ...prod,
      monthlyDisposableSurplus: adjustedSurplus,
      surplusPercent: surplusPct,
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
    };

    const receiptRows = [
      { label: 'ITEM', value: mergedProd.productName },
      { label: 'PRICE TAG', value: formatINR(mergedProd.productPrice) },
      { label: 'EST. NET MONTHLY TAKE-HOME', value: formatINR(base.netMonthly), dividerBefore: true },
      { label: 'DETECTED LOCATION', value: base.cityLabel },
      { label: 'INFLATION-ADJ. ESSENTIALS', value: `-${formatINR(base.inflationAdjustedEssentials)}` },
      ...(existingEmi > 0 ? [{ label: 'EXISTING MONTHLY EMIS', value: `-${formatINR(existingEmi)}` }] : []),
      { label: 'MONTHLY DISPOSABLE SURPLUS', value: formatINR(adjustedSurplus) },
      {
        label: 'WORK-DAYS REQUIRED',
        value: `${mergedProd.workDaysRequired} days (${mergedProd.workHoursRequired} hrs)`,
        dividerBefore: true,
      },
      { label: '% OF MONTHLY SURPLUS', value: `${surplusPct}%` },
      { label: '5-YR OPPORTUNITY COST (12% SIP)', value: formatCompactINR(mergedProd.sip5YearValue) },
    ];

    return {
      mode: 'product',
      modeLabel: 'Product / Gadget',
      title: mergedProd.productName,
      currency: 'INR',
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
      safeTargetAdvice,
      shareText: buildShareText({
        modeLabel: 'Gadget',
        title: `${mergedProd.productName} (${formatINR(mergedProd.productPrice)})`,
        verdictStamp,
        headlineMetric: `${mergedProd.workDaysRequired} work-days • ${surplusPct}% of monthly surplus`,
        safeTargetAdvice,
      }),
      netMonthly: base.netMonthly,
      cityProfile,
      inflationRate: CURRENT_INDIA_CPI_INFLATION,
      monthlyDisposableSurplus: adjustedSurplus,
      primaryAmount: mergedProd.productPrice,
      headlineMetricLabel: 'WORK-DAYS REQUIRED',
      headlineMetricValue: `${mergedProd.workDaysRequired} DAYS`,
      headlineMetricTone: mergedProd.workDaysRequired > 12 ? 'crimson' : mergedProd.workDaysRequired > 4 ? 'gold' : 'emerald',
      secondaryMetricLabel: 'SURPLUS IMPACT',
      secondaryMetricValue: `${surplusPct}% OF SURPLUS`,
      secondaryMetricTone: canAfford ? 'emerald' : 'crimson',
      futureMetricValue: formatCompactINR(mergedProd.sip5YearValue),
      receiptRows,
      productAffordability: mergedProd,
    };
  }

  // =========================================================================
  // MODE 2: CAR / BIKE (India 20/4/10 Rule + Running Costs + FOIR)
  // =========================================================================
  if (input.mode === 'car') {
    const price = input.onRoadPrice;
    const downPaymentNeeded = input.payCash ? price : Math.round(price * 0.2);
    const loanPrincipal = input.payCash ? 0 : Math.max(0, price - downPaymentNeeded);
    const carEmi = input.payCash ? 0 : Math.round(calculateMonthlyEmi(loanPrincipal, 0.092, 48));
    // Indian fuel + insurance + servicing ~0.8% of car value / month (min ₹2,500)
    const monthlyRunningCost = Math.max(2500, Math.round((price * 0.008) / 100) * 100);
    const totalMonthlyCarBurden = carEmi + monthlyRunningCost;
    const carIncomeSharePct = Math.round((totalMonthlyCarBurden / base.netMonthly) * 100);
    const totalFoirPct = Math.round(((existingEmi + carEmi) / base.netMonthly) * 100);
    const annualGross = base.netMonthly * 12;
    const priceToAnnualIncome = Number((price / annualGross).toFixed(1));
    const downPaymentShortfall = Math.max(0, downPaymentNeeded - savings);

    // Safe car budget under India 20/4/10 rule (EMI <= 12% net + 20% down payment)
    const maxSafeEmi = Math.max(0, base.netMonthly * 0.14 - existingEmi * 0.35);
    const safeCarBudget = Math.max(
      100000,
      Math.round((maxPrincipalForEmi(maxSafeEmi, 0.092, 48) / 0.8) / 25000) * 25000
    );
    const sip5Yr = Math.round(price * Math.pow(1 + NIFTY_SIP_ANNUAL_RETURN, 5));

    let verdict: VerdictTier;
    let canAfford: boolean;
    let verdictStamp: string;
    let verdictSummary: string;

    if (carIncomeSharePct <= 14 && totalFoirPct <= 30 && priceToAnnualIncome <= 0.7 && (!input.payCash || savings >= price)) {
      verdict = 'easy';
      canAfford = true;
      verdictStamp = 'CHALAAO BHAI!';
      verdictSummary = 'Passes the Indian 20/4/10 car rule cleanly. Enjoy the drive without EMI stress.';
    } else if (carIncomeSharePct <= 22 && totalFoirPct <= 40 && priceToAnnualIncome <= 1.1) {
      verdict = 'stretch';
      canAfford = true;
      verdictStamp = 'GARAGE STRETCH!';
      verdictSummary = 'Manageable on paper, but fuel, insurance, and EMI will squeeze your lifestyle.';
    } else if (carIncomeSharePct <= 35 && totalFoirPct <= 52) {
      verdict = 'risky';
      canAfford = false;
      verdictStamp = 'EMI KA CHALLAN!';
      verdictSummary = 'Too much car for your current take-home. You will end up working for the car.';
    } else {
      verdict = 'disaster';
      canAfford = false;
      verdictStamp = 'PETROL BHI MEHANGA!';
      verdictSummary = 'Severe depreciation + EMI trap. This vehicle will crush your monthly cashflow.';
    }

    const monthsForDown =
      downPaymentShortfall > 0
        ? Math.ceil(downPaymentShortfall / Math.max(2000, base.monthlyDisposableSurplus * 0.6))
        : 0;

    const safeTargetAdvice = canAfford
      ? downPaymentShortfall > 0 && savings > 0
        ? `Affordable EMI! Just build ${formatCompactINR(downPaymentShortfall)} more down payment (~${monthsForDown} months).`
        : `Right-sized for your salary! Safe ceiling on your income: ${formatCompactINR(safeCarBudget)}.`
      : `Safe car/bike budget for your income: ${formatCompactINR(safeCarBudget)} (vs ${formatCompactINR(price)}).`;

    return {
      mode: 'car',
      modeLabel: 'Car / Bike',
      title: input.carName.trim() || 'Dream Car / Bike',
      currency: 'INR',
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
      safeTargetAdvice,
      shareText: buildShareText({
        modeLabel: 'Car / Bike',
        title: `${input.carName.trim() || 'Car'} (${formatCompactINR(price)})`,
        verdictStamp,
        headlineMetric: `${carIncomeSharePct}% of monthly pay • ${formatINR(totalMonthlyCarBurden)}/mo total cost`,
        safeTargetAdvice,
      }),
      netMonthly: base.netMonthly,
      cityProfile,
      inflationRate: CURRENT_INDIA_CPI_INFLATION,
      monthlyDisposableSurplus: base.monthlyDisposableSurplus,
      primaryAmount: price,
      headlineMetricLabel: 'MONTHLY CAR BURDEN',
      headlineMetricValue: `${carIncomeSharePct}% OF SALARY`,
      headlineMetricTone: carIncomeSharePct > 22 ? 'crimson' : carIncomeSharePct > 14 ? 'gold' : 'emerald',
      secondaryMetricLabel: 'EMI + FUEL / MONTH',
      secondaryMetricValue: `${formatINR(totalMonthlyCarBurden)}/MO`,
      secondaryMetricTone: canAfford ? 'emerald' : 'crimson',
      futureMetricValue: formatCompactINR(sip5Yr),
      receiptRows: [
        { label: 'VEHICLE', value: input.carName.trim() || 'Dream Car / Bike' },
        { label: 'ON-ROAD PRICE', value: formatINR(price) },
        { label: 'MODE', value: input.payCash ? 'Full Cash' : '4-Yr Loan @ 9.2% (20% Down)' },
        { label: '4-YR MONTHLY EMI', value: formatINR(carEmi), dividerBefore: true },
        { label: 'EST. FUEL + INSURANCE + MAINT.', value: `${formatINR(monthlyRunningCost)}/mo` },
        { label: 'TOTAL CAR COST / MONTH', value: `${formatINR(totalMonthlyCarBurden)} (${carIncomeSharePct}% pay)` },
        { label: 'TOTAL EMI FOIR (WITH EXISTING)', value: `${totalFoirPct}% of net pay`, dividerBefore: true },
        { label: 'PRICE / ANNUAL TAKE-HOME', value: `${priceToAnnualIncome}x yearly net` },
        { label: 'SAFE CAR BUDGET FOR YOU', value: formatCompactINR(safeCarBudget) },
      ],
    };
  }

  // =========================================================================
  // MODE 3: HOME / FLAT (India 20-Yr Home Loan @ 8.75% + FOIR + Down Payment)
  // =========================================================================
  if (input.mode === 'home') {
    const price = input.propertyPrice;
    const downPct = Math.min(50, Math.max(10, input.downPaymentPercent || 20));
    const downPayment = Math.round(price * (downPct / 100));
    // Indian stamp duty + registration + basic interiors ~7% extra cash needed
    const stampAndSetup = Math.round(price * 0.07);
    const totalUpfrontCash = downPayment + stampAndSetup;
    const loanAmount = Math.max(0, price - downPayment);
    const homeEmi = Math.round(calculateMonthlyEmi(loanAmount, 0.0875, 240));
    const emiPctOfNet = Math.round((homeEmi / base.netMonthly) * 100);
    const totalFoirPct = Math.round(((existingEmi + homeEmi) / base.netMonthly) * 100);
    const upfrontGap = Math.max(0, totalUpfrontCash - savings);
    const monthsToUpfront =
      upfrontGap > 0
        ? Math.ceil(upfrontGap / Math.max(3000, base.monthlyDisposableSurplus * 0.65))
        : 0;

    // Max safe home price keeping total FOIR <= 38%
    const maxSafeHomeEmi = Math.max(0, base.netMonthly * 0.36 - existingEmi);
    const safeHomeLoan = maxPrincipalForEmi(maxSafeHomeEmi, 0.0875, 240);
    const safeHomePrice = Math.max(
      1000000,
      Math.round((safeHomeLoan / (1 - downPct / 100)) / 100000) * 100000
    );

    let verdict: VerdictTier;
    let canAfford: boolean;
    let verdictStamp: string;
    let verdictSummary: string;

    if (emiPctOfNet <= 32 && totalFoirPct <= 38 && (savings === 0 || upfrontGap <= base.netMonthly * 3)) {
      verdict = 'easy';
      canAfford = true;
      verdictStamp = 'GRIHA PRAVESH!';
      verdictSummary = 'Healthy Indian home-loan ratio. Your EMI stays well inside bank safety norms.';
    } else if (emiPctOfNet <= 42 && totalFoirPct <= 48) {
      verdict = 'stretch';
      canAfford = true;
      verdictStamp = 'HOUSE-POOR ALERT!';
      verdictSummary = 'Banks might approve it, but 20 years of tight EMIs will leave little room for life.';
    } else if (emiPctOfNet <= 58 && totalFoirPct <= 62) {
      verdict = 'risky';
      canAfford = false;
      verdictStamp = '20 SAAL KA JAIL!';
      verdictSummary = 'EMI eats over half your salary. Renting + investing in SIP beats buying right now.';
    } else {
      verdict = 'disaster';
      canAfford = false;
      verdictStamp = 'RENT PE HI RAHO!';
      verdictSummary = 'Dangerously above your income tier. Buying now risks severe EMI default pressure.';
    }

    const safeTargetAdvice = canAfford
      ? upfrontGap > 0 && savings > 0
        ? `EMI fits! Save ${formatCompactINR(upfrontGap)} more for down payment + registration (~${monthsToUpfront} months).`
        : `Solid home budget! Safe property ceiling on your salary: ${formatCompactINR(safeHomePrice)}.`
      : `Safe home budget for your income: ${formatCompactINR(safeHomePrice)}. Rent & invest the difference meanwhile.`;

    return {
      mode: 'home',
      modeLabel: 'Home / Flat',
      title: input.propertyLabel.trim() || 'Dream Home',
      currency: 'INR',
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
      safeTargetAdvice,
      shareText: buildShareText({
        modeLabel: 'Home / Flat',
        title: `${input.propertyLabel.trim() || 'Home'} (${formatCompactINR(price)})`,
        verdictStamp,
        headlineMetric: `${formatINR(homeEmi)}/mo EMI (${emiPctOfNet}% of take-home for 20 yrs)`,
        safeTargetAdvice,
      }),
      netMonthly: base.netMonthly,
      cityProfile,
      inflationRate: CURRENT_INDIA_CPI_INFLATION,
      monthlyDisposableSurplus: base.monthlyDisposableSurplus,
      primaryAmount: price,
      headlineMetricLabel: '20-YR HOME EMI',
      headlineMetricValue: `${emiPctOfNet}% OF SALARY`,
      headlineMetricTone: emiPctOfNet > 42 ? 'crimson' : emiPctOfNet > 32 ? 'gold' : 'emerald',
      secondaryMetricLabel: 'UPFRONT CASH (DOWN + 7% REG)',
      secondaryMetricValue: formatCompactINR(totalUpfrontCash),
      secondaryMetricTone: upfrontGap > 0 && savings > 0 ? 'crimson' : 'gold',
      futureMetricValue: formatCompactINR(safeHomePrice),
      receiptRows: [
        { label: 'PROPERTY', value: input.propertyLabel.trim() || 'Dream Home' },
        { label: 'PROPERTY PRICE', value: formatCompactINR(price) },
        { label: `DOWN PAYMENT (${downPct}%) + 7% REG.`, value: formatCompactINR(totalUpfrontCash) },
        { label: '20-YR LOAN AMOUNT', value: formatCompactINR(loanAmount), dividerBefore: true },
        { label: 'MONTHLY EMI (@ 8.75% P.A.)', value: `${formatINR(homeEmi)} (${emiPctOfNet}% pay)` },
        { label: 'TOTAL FOIR (ALL EMIS)', value: `${totalFoirPct}% of net pay` },
        { label: 'DETECTED LOCATION', value: base.cityLabel, dividerBefore: true },
        { label: 'SAFE HOME BUDGET FOR YOU', value: formatCompactINR(safeHomePrice) },
      ],
    };
  }

  // =========================================================================
  // MODE 4: SHAADI / WEDDING (Anti-Debt-Trap Indian Wedding Math)
  // =========================================================================
  if (input.mode === 'shaadi') {
    const yourShare = input.splitCost ? Math.round(input.totalBudget / 2) : input.totalBudget;
    const monthsOfNetSalary = Number((yourShare / base.netMonthly).toFixed(1));
    const debtNeeded = Math.max(0, yourShare - savings);
    const weddingLoanEmi =
      debtNeeded > 0 ? Math.round(calculateMonthlyEmi(debtNeeded, 0.135, 36)) : 0;
    const sip5Yr = Math.round(yourShare * Math.pow(1 + NIFTY_SIP_ANNUAL_RETURN, 5));
    const safeShaadiBudget = Math.max(
      200000,
      Math.round((savings * 0.6 + base.monthlyDisposableSurplus * 10) / 50000) * 50000
    );
    const monthsToSaveDebtFree = Math.max(
      1,
      Math.ceil(debtNeeded / Math.max(3000, base.monthlyDisposableSurplus * 0.7))
    );

    let verdict: VerdictTier;
    let canAfford: boolean;
    let verdictStamp: string;
    let verdictSummary: string;

    if (monthsOfNetSalary <= 4 && (savings === 0 || debtNeeded === 0)) {
      verdict = 'easy';
      canAfford = true;
      verdictStamp = 'BAND BAAJA HIT!';
      verdictSummary = 'Debt-free celebration! You start married life with memories, not personal loans.';
    } else if (monthsOfNetSalary <= 9 && (savings === 0 || debtNeeded <= base.monthlyDisposableSurplus * 8)) {
      verdict = 'stretch';
      canAfford = true;
      verdictStamp = 'GUEST LIST KAATO!';
      verdictSummary = 'Doable if you trim 100 distant relatives and avoid high-interest wedding loans.';
    } else if (monthsOfNetSalary <= 16) {
      verdict = 'risky';
      canAfford = false;
      verdictStamp = 'SHAADI LOAN TRAP!';
      verdictSummary = '2 days of paneer tikka is not worth 3 years of 13.5% personal loan EMIs.';
    } else {
      verdict = 'disaster';
      canAfford = false;
      verdictStamp = 'COURT MARRIAGE KARO!';
      verdictSummary = 'Massive financial hangover. Log kya kahenge lasts 2 days; debt lasts years.';
    }

    const safeTargetAdvice = canAfford
      ? `Smart budget! Keep your share under ${formatCompactINR(safeShaadiBudget)} to stay 100% debt-free.`
      : `Debt-free wedding cap for you: ${formatCompactINR(safeShaadiBudget)}. Or save ~${monthsToSaveDebtFree} months before booking venues.`;

    return {
      mode: 'shaadi',
      modeLabel: 'Shaadi / Wedding',
      title: input.weddingStyle.trim() || 'Indian Shaadi',
      currency: 'INR',
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
      safeTargetAdvice,
      shareText: buildShareText({
        modeLabel: 'Shaadi',
        title: `${input.weddingStyle.trim() || 'Wedding'} (${formatCompactINR(yourShare)} your share)`,
        verdictStamp,
        headlineMetric: `${monthsOfNetSalary} months of full salary • 5-yr SIP cost ${formatCompactINR(sip5Yr)}`,
        safeTargetAdvice,
      }),
      netMonthly: base.netMonthly,
      cityProfile,
      inflationRate: CURRENT_INDIA_CPI_INFLATION,
      monthlyDisposableSurplus: base.monthlyDisposableSurplus,
      primaryAmount: yourShare,
      headlineMetricLabel: 'MONTHS OF SALARY',
      headlineMetricValue: `${monthsOfNetSalary} MONTHS PAY`,
      headlineMetricTone: monthsOfNetSalary > 9 ? 'crimson' : monthsOfNetSalary > 4 ? 'gold' : 'emerald',
      secondaryMetricLabel: 'IF BORROWED (3-YR @ 13.5%)',
      secondaryMetricValue: debtNeeded > 0 && savings > 0 ? `${formatINR(weddingLoanEmi)}/MO EMI` : 'DEBT-FREE TARGET',
      secondaryMetricTone: debtNeeded > 0 && savings > 0 ? 'crimson' : 'emerald',
      futureMetricValue: formatCompactINR(sip5Yr),
      receiptRows: [
        { label: 'WEDDING PLAN', value: input.weddingStyle.trim() || 'Indian Shaadi' },
        { label: 'TOTAL BUDGET', value: formatCompactINR(input.totalBudget) },
        { label: 'YOUR SHARE', value: `${formatCompactINR(yourShare)} (${input.splitCost ? '50/50 Split' : 'Solo'})` },
        { label: 'SALARY EQUIVALENT', value: `${monthsOfNetSalary} full months net pay`, dividerBefore: true },
        ...(savings > 0
          ? [
              { label: 'SAVINGS GAP (POTENTIAL LOAN)', value: formatCompactINR(debtNeeded) },
              ...(debtNeeded > 0
                ? [{ label: '3-YR PERSONAL LOAN EMI', value: `${formatINR(weddingLoanEmi)}/mo @ 13.5%` }]
                : []),
            ]
          : []),
        { label: '5-YR OPPORTUNITY COST (12% SIP)', value: formatCompactINR(sip5Yr), dividerBefore: true },
        { label: 'SAFE DEBT-FREE SHARE', value: formatCompactINR(safeShaadiBudget) },
      ],
    };
  }

  // =========================================================================
  // MODE 5: QUIT MY JOB / CAREER BREAK (True Emergency Runway Math)
  // =========================================================================
  if (input.mode === 'quit-job') {
    const breakMonths = Math.max(1, Math.min(36, input.breakMonths || 6));
    const sideIncome = Math.max(0, input.monthlySideIncome || 0);
    const netMonthlyBurn = Math.max(3000, base.monthlyBurn - sideIncome);
    const safetyBufferMonths = profile.supportingFamily ? 6 : 3;
    const requiredCorpus = Math.round(netMonthlyBurn * (breakMonths + safetyBufferMonths));
    const actualRunwayMonths =
      savings > 0 ? Number((savings / netMonthlyBurn).toFixed(1)) : 0;
    const corpusGap = Math.max(0, requiredCorpus - savings);
    const monthsToSave =
      corpusGap > 0
        ? Math.ceil(corpusGap / Math.max(3000, base.monthlyDisposableSurplus * 0.75))
        : 0;

    let verdict: VerdictTier;
    let canAfford: boolean;
    let verdictStamp: string;
    let verdictSummary: string;

    if (actualRunwayMonths >= breakMonths + safetyBufferMonths) {
      verdict = 'easy';
      canAfford = true;
      verdictStamp = 'RESIGNATION BHEJ DE!';
      verdictSummary = 'Ironclad emergency runway! You can take this break and still sleep peacefully.';
    } else if (actualRunwayMonths >= breakMonths) {
      verdict = 'stretch';
      canAfford = true;
      verdictStamp = 'TIGHT RUNWAY!';
      verdictSummary = 'Covers the break, but leaves zero safety cushion if job hunting takes longer.';
    } else if (actualRunwayMonths >= Math.max(2, breakMonths * 0.5)) {
      verdict = 'risky';
      canAfford = false;
      verdictStamp = 'ABHI NAHI BHAI!';
      verdictSummary = 'Running out of cash mid-break kills negotiating power. Build 3+ more months first.';
    } else {
      verdict = 'disaster';
      canAfford = false;
      verdictStamp = 'HR KO MAIL MAT BHEJ!';
      verdictSummary =
        savings === 0
          ? 'No liquid savings entered yet — quitting without an emergency fund is pure chaos.'
          : 'Dangerously low runway. Keep the paycheck while interviewing or building savings.';
    }

    const safeTargetAdvice = canAfford
      ? `You have ${actualRunwayMonths} months of runway (target: ${breakMonths + safetyBufferMonths} mo). Keep emergency cash liquid.`
      : `Target corpus before quitting: ${formatCompactINR(requiredCorpus)}. Save for ~${monthsToSave} more months first.`;

    return {
      mode: 'quit-job',
      modeLabel: 'Quit My Job',
      title: `${breakMonths}-Month Career Break`,
      currency: 'INR',
      verdict,
      canAfford,
      verdictStamp,
      verdictSummary,
      safeTargetAdvice,
      shareText: buildShareText({
        modeLabel: 'Quit Job',
        title: `${breakMonths}-Month Career Break`,
        verdictStamp,
        headlineMetric: `${actualRunwayMonths} months runway vs ${breakMonths + safetyBufferMonths} months safe target`,
        safeTargetAdvice,
      }),
      netMonthly: base.netMonthly,
      cityProfile,
      inflationRate: CURRENT_INDIA_CPI_INFLATION,
      monthlyDisposableSurplus: base.monthlyDisposableSurplus,
      primaryAmount: requiredCorpus,
      headlineMetricLabel: 'YOUR TRUE RUNWAY',
      headlineMetricValue: `${actualRunwayMonths} MONTHS`,
      headlineMetricTone:
        actualRunwayMonths >= breakMonths + safetyBufferMonths
          ? 'emerald'
          : actualRunwayMonths >= breakMonths
            ? 'gold'
            : 'crimson',
      secondaryMetricLabel: 'MONTHLY SURVIVAL BURN',
      secondaryMetricValue: `${formatINR(netMonthlyBurn)}/MO`,
      secondaryMetricTone: 'gold',
      futureMetricValue: formatCompactINR(requiredCorpus),
      receiptRows: [
        { label: 'PLANNED BREAK', value: `${breakMonths} months (+${safetyBufferMonths}m safety buffer)` },
        { label: 'MONTHLY SURVIVAL BURN', value: `${formatINR(netMonthlyBurn)}/mo` },
        ...(sideIncome > 0 ? [{ label: 'EXPECTED SIDE INCOME', value: `+${formatINR(sideIncome)}/mo` }] : []),
        { label: 'CURRENT LIQUID SAVINGS', value: formatCompactINR(savings), dividerBefore: true },
        { label: 'YOUR TRUE RUNWAY', value: `${actualRunwayMonths} months` },
        { label: 'SAFE CORPUS NEEDED', value: formatCompactINR(requiredCorpus) },
        { label: 'DEPENDENTS PROFILE', value: profile.supportingFamily ? 'Supporting Family' : 'Solo', dividerBefore: true },
        { label: 'DETECTED LOCATION', value: base.cityLabel },
      ],
    };
  }

  // =========================================================================
  // MODE 6: START A STARTUP / BUSINESS (Seed + Survival Runway Math)
  // =========================================================================
  const seedCapital = Math.max(0, input.seedCapital || 0);
  const bizBurn = Math.max(0, input.monthlyBurn || 0);
  const totalMonthlyBurn = base.monthlyBurn + bizBurn;
  const targetSurvivalMonths = profile.supportingFamily ? 15 : 10;
  const remainingAfterSeed = savings - seedCapital;
  const survivalMonths =
    remainingAfterSeed > 0 ? Number((remainingAfterSeed / totalMonthlyBurn).toFixed(1)) : 0;
  const safeLaunchCorpus = Math.round(seedCapital + totalMonthlyBurn * targetSurvivalMonths);
  const gapToLaunch = Math.max(0, safeLaunchCorpus - savings);
  const monthsToBootstrap =
    gapToLaunch > 0
      ? Math.ceil(gapToLaunch / Math.max(3000, base.monthlyDisposableSurplus * 0.75))
      : 0;

  let verdict: VerdictTier;
  let canAfford: boolean;
  let verdictStamp: string;
  let verdictSummary: string;

  if (survivalMonths >= targetSurvivalMonths) {
    verdict = 'easy';
    canAfford = true;
    verdictStamp = 'SHARK TANK READY!';
    verdictSummary = 'Strong post-seed runway! You can build and iterate without panicking over rent.';
  } else if (survivalMonths >= 6) {
    verdict = 'stretch';
    canAfford = true;
    verdictStamp = 'SIDE-HUSTLE FIRST!';
    verdictSummary = 'Enough for a lean MVP, but validate paying customers before quitting your salary.';
  } else if (survivalMonths >= 2) {
    verdict = 'risky';
    canAfford = false;
    verdictStamp = 'BURN RATE DANGER!';
    verdictSummary = 'Under 6 months of runway after seed capital. Build nights & weekends first!';
  } else {
    verdict = 'disaster';
    canAfford = false;
    verdictStamp = 'PAISA KHATAM HO JAYEGA!';
    verdictSummary =
      savings === 0
        ? 'Zero savings cushion entered — bootstrap on weekends while keeping your day job!'
        : 'Seed capital wipes out your personal savings. Start lean with zero-burn validation first.';
  }

  const safeTargetAdvice = canAfford
    ? `You have ${survivalMonths} months of post-seed survival runway. Cap monthly burn at ${formatINR(bizBurn || 15000)}.`
    : `Safe full-time launch corpus: ${formatCompactINR(safeLaunchCorpus)} (~${monthsToBootstrap} months saving), OR start as a zero-quit side hustle today!`;

  return {
    mode: 'startup',
    modeLabel: 'Start a Startup',
    title: input.ventureName.trim() || 'My Startup',
    currency: 'INR',
    verdict,
    canAfford,
    verdictStamp,
    verdictSummary,
    safeTargetAdvice,
    shareText: buildShareText({
      modeLabel: 'Startup',
      title: `${input.ventureName.trim() || 'My Startup'} (${formatCompactINR(seedCapital)} seed)`,
      verdictStamp,
      headlineMetric: `${survivalMonths} months survival runway at ${formatINR(totalMonthlyBurn)}/mo total burn`,
      safeTargetAdvice,
    }),
    netMonthly: base.netMonthly,
    cityProfile,
    inflationRate: CURRENT_INDIA_CPI_INFLATION,
    monthlyDisposableSurplus: base.monthlyDisposableSurplus,
    primaryAmount: seedCapital,
    headlineMetricLabel: 'POST-SEED RUNWAY',
    headlineMetricValue: `${survivalMonths} MONTHS`,
    headlineMetricTone:
      survivalMonths >= targetSurvivalMonths ? 'emerald' : survivalMonths >= 6 ? 'gold' : 'crimson',
    secondaryMetricLabel: 'TOTAL MONTHLY BURN',
    secondaryMetricValue: `${formatINR(totalMonthlyBurn)}/MO`,
    secondaryMetricTone: 'crimson',
    futureMetricValue: formatCompactINR(safeLaunchCorpus),
    receiptRows: [
      { label: 'VENTURE', value: input.ventureName.trim() || 'My Startup' },
      { label: 'SEED CAPITAL NEEDED', value: formatCompactINR(seedCapital) },
      { label: 'MONTHLY BUSINESS BURN', value: `${formatINR(bizBurn)}/mo` },
      { label: 'PERSONAL + BIZ BURN / MO', value: `${formatINR(totalMonthlyBurn)}/mo`, dividerBefore: true },
      { label: 'SAVINGS LEFT AFTER SEED', value: formatCompactINR(Math.max(0, remainingAfterSeed)) },
      { label: 'ZERO-REVENUE SURVIVAL', value: `${survivalMonths} months (target: ${targetSurvivalMonths}m)` },
      { label: 'SAFE FULL-TIME CORPUS', value: formatCompactINR(safeLaunchCorpus), dividerBefore: true },
      { label: 'DETECTED LOCATION', value: base.cityLabel },
    ],
  };
}
