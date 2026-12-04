import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight } from 'lucide-react';
import type { IncomePeriod, UserFinancialProfile } from '../types';
import type { LocaleCode, UIStrings } from '../i18n/types';
import { getFormCopy } from '../i18n/formCopy';
import {
  formatCompactINR,
  formatIndianDigits,
  formatINR,
  parseINRInput,
  validateIncome,
} from '../utils/formatters';

interface LandingPageProps {
  initialProfile: UserFinancialProfile;
  locale: LocaleCode;
  ui: UIStrings;
  onSubmit: (profile: UserFinancialProfile) => void;
}

const PRESETS: Record<IncomePeriod, number[]> = {
  daily: [1000, 2500, 5000, 10000],
  monthly: [35000, 75000, 150000, 300000],
  yearly: [600000, 1200000, 2400000, 4500000],
};

export function LandingPage({ initialProfile, locale, ui, onSubmit }: LandingPageProps) {
  const formCopy = getFormCopy(locale);
  const [period, setPeriod] = useState<IncomePeriod>(initialProfile.period);
  const [rawValue, setRawValue] = useState<string>(
    initialProfile.income > 0 ? formatIndianDigits(String(initialProfile.income)) : ''
  );
  const [savingsRaw, setSavingsRaw] = useState<string>(
    initialProfile.savings > 0 ? formatIndianDigits(String(initialProfile.savings)) : ''
  );
  const [emiRaw, setEmiRaw] = useState<string>(
    initialProfile.existingMonthlyEmi > 0
      ? formatIndianDigits(String(initialProfile.existingMonthlyEmi))
      : ''
  );
  const [supportingFamily, setSupportingFamily] = useState<boolean>(
    initialProfile.supportingFamily
  );
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const numericValue = parseINRInput(rawValue);

  const periodOptions: Array<{ id: IncomePeriod; label: string }> = [
    { id: 'daily', label: ui.periodDaily },
    { id: 'monthly', label: ui.periodMonthly },
    { id: 'yearly', label: ui.periodYearly },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatIndianDigits(e.target.value);
    setRawValue(formatted);
    if (error) setError(null);
  };

  const handlePeriodChange = (next: IncomePeriod) => {
    setPeriod(next);
    setError(null);
    inputRef.current?.focus();
  };

  const handlePreset = (amount: number) => {
    setRawValue(formatIndianDigits(String(amount)));
    setError(null);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateIncome(numericValue, period);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSubmit({
      income: numericValue,
      period,
      savings: parseINRInput(savingsRaw),
      existingMonthlyEmi: parseINRInput(emiRaw),
      supportingFamily,
    });
  };

  const equivalentHint = (() => {
    if (numericValue <= 0) {
      return 'INR (₹)';
    }
    if (period === 'daily') {
      return `≈ ${formatINR(numericValue * 26)} / mo • ${formatCompactINR(
        numericValue * 26 * 12
      )} / yr`;
    }
    if (period === 'monthly') {
      return `≈ ${formatCompactINR(numericValue * 12)} / yr`;
    }
    return `≈ ${formatINR(numericValue / 12)} / mo`;
  })();

  return (
    <motion.main
      className="stage-page"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="step-eyebrow">{ui.step1Eyebrow}</div>

      <h1 className="hero-heading">
        {ui.step1HeadingPrefix}
        <span className="accent">{ui.step1HeadingAccent}</span>
        {ui.step1HeadingSuffix}
      </h1>

      <p className="hero-subcopy">{ui.step1Subcopy}</p>

      <form onSubmit={handleSubmit} style={{ width: '100%' }} noValidate>
        <div className="period-tabs" role="tablist" aria-label={formCopy.ariaIncomeFreq}>
          {periodOptions.map((opt) => {
            const active = period === opt.id;
            return (
              <button
                key={opt.id}
                id={`period-tab-${opt.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active}
                className="period-tab"
                onClick={() => handlePeriodChange(opt.id)}
              >
                {active && (
                  <motion.span
                    layoutId="activePeriodPill"
                    className="period-tab-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className={`money-input-wrap ${error ? 'has-error' : ''}`}>
          <span className="currency-prefix" aria-hidden="true">
            ₹
          </span>
          <input
            ref={inputRef}
            id="income-amount-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="money-input"
            placeholder={
              period === 'daily' ? '2,500' : period === 'monthly' ? '85,000' : '12,00,000'
            }
            value={rawValue}
            onChange={handleChange}
            aria-label={formCopy.ariaIncomeInput}
          />
        </div>

        <div className="input-meta-row">
          {error ? (
            <div className="input-error" role="alert">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          ) : (
            <span className="input-hint">{equivalentHint}</span>
          )}
        </div>

        <div className="preset-row">
          <span className="preset-label">{ui.quickFill}</span>
          {PRESETS[period].map((amt) => (
            <button
              key={amt}
              type="button"
              className="preset-chip"
              onClick={() => handlePreset(amt)}
            >
              {formatINR(amt)}
            </button>
          ))}
        </div>

        <div className="profile-context-row">
          <div className="profile-context-field">
            <label htmlFor="savings-amount-input" className="field-label">
              {ui.savingsLabel} <span className="label-opt">{ui.optionalTag}</span>
            </label>
            <div className="sub-money-wrap">
              <span className="sub-rupee" aria-hidden="true">
                ₹
              </span>
              <input
                id="savings-amount-input"
                type="text"
                inputMode="numeric"
                className="sub-money-input"
                placeholder="5,00,000"
                value={savingsRaw}
                onChange={(e) => setSavingsRaw(formatIndianDigits(e.target.value))}
              />
            </div>
          </div>

          <div className="profile-context-field">
            <label htmlFor="emi-amount-input" className="field-label">
              {ui.emiLabel} <span className="label-opt">{ui.optionalTag}</span>
            </label>
            <div className="sub-money-wrap">
              <span className="sub-rupee" aria-hidden="true">
                ₹
              </span>
              <input
                id="emi-amount-input"
                type="text"
                inputMode="numeric"
                className="sub-money-input"
                placeholder="15,000"
                value={emiRaw}
                onChange={(e) => setEmiRaw(formatIndianDigits(e.target.value))}
              />
            </div>
          </div>

          <div className="profile-context-field">
            <span className="field-label">{ui.responsibilityLabel}</span>
            <div className="mini-toggle-group">
              <button
                id="family-solo-btn"
                type="button"
                className={`mini-toggle-btn ${!supportingFamily ? 'active' : ''}`}
                onClick={() => setSupportingFamily(false)}
              >
                {ui.soloLabel}
              </button>
              <button
                id="family-dependents-btn"
                type="button"
                className={`mini-toggle-btn ${supportingFamily ? 'active' : ''}`}
                onClick={() => setSupportingFamily(true)}
              >
                {ui.familyLabel}
              </button>
            </div>
          </div>
        </div>

        <div className="action-bar">
          <button id="income-submit-btn" type="submit" className="btn-primary">
            <span>{ui.step1Cta}</span>
            <ArrowRight size={22} />
          </button>
        </div>
      </form>
    </motion.main>
  );
}
