import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight } from 'lucide-react';
import type { IncomePeriod, LanguageMode, UserFinancialProfile } from '../types';
import {
  formatCompactINR,
  formatIndianDigits,
  formatINR,
  parseINRInput,
  validateIncome,
} from '../utils/formatters';

interface LandingPageProps {
  initialProfile: UserFinancialProfile;
  language: LanguageMode;
  onSubmit: (profile: UserFinancialProfile) => void;
}

const PERIOD_OPTIONS: Array<{ id: IncomePeriod; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

const PRESETS: Record<IncomePeriod, number[]> = {
  daily: [1000, 2500, 5000, 10000],
  monthly: [35000, 75000, 150000, 300000],
  yearly: [600000, 1200000, 2400000, 4500000],
};

export function LandingPage({ initialProfile, language, onSubmit }: LandingPageProps) {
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
      return 'Session currency locked to Indian Rupees (INR ₹).';
    }
    if (period === 'daily') {
      return `≈ ${formatINR(numericValue * 26)} / month (26 working days) • ${formatCompactINR(
        numericValue * 26 * 12
      )} / yr`;
    }
    if (period === 'monthly') {
      return `≈ ${formatCompactINR(numericValue * 12)} / year gross`;
    }
    return `≈ ${formatINR(numericValue / 12)} / month gross`;
  })();

  return (
    <motion.main
      className="stage-page"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="step-eyebrow">STEP 01 OF 02 // FINANCIAL REALITY</div>

      <h1 className="hero-heading">
        {language === 'hinglish' ? (
          <>
            KITNA <span className="accent">KAMATE</span> HO?
          </>
        ) : (
          <>
            HOW MUCH DO YOU <span className="accent">EARN</span>?
          </>
        )}
      </h1>

      <p className="hero-subcopy">
        {language === 'hinglish'
          ? 'Pehle sach batao. Gadget, Car, Ghar, Shaadi, Job Chhodna ya Startup — hum India ke tax, city cost aur 5.5% inflation ke hisaab se asli faisla denge.'
          : 'Start with your honest income in INR. Whether it is a gadget, car, home, wedding, quitting your job, or a startup — we run India-calibrated math and deliver the Bollywood verdict.'}
      </p>

      <form onSubmit={handleSubmit} style={{ width: '100%' }} noValidate>
        <div className="period-tabs" role="tablist" aria-label="Income frequency">
          {PERIOD_OPTIONS.map((opt) => {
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
            aria-label={`Enter your ${period} income in INR`}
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
          <span className="preset-label">Quick fill:</span>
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

        {/* Integrated Financial Context Fields (always visible, optional to fill) */}
        <div className="profile-context-row">
          <div className="profile-context-field">
            <label htmlFor="savings-amount-input" className="field-label">
              Current Savings (₹) <span className="label-opt">Optional</span>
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
              Monthly EMIs (₹) <span className="label-opt">Optional</span>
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
            <span className="field-label">Responsibility</span>
            <div className="mini-toggle-group">
              <button
                id="family-solo-btn"
                type="button"
                className={`mini-toggle-btn ${!supportingFamily ? 'active' : ''}`}
                onClick={() => setSupportingFamily(false)}
              >
                Solo
              </button>
              <button
                id="family-dependents-btn"
                type="button"
                className={`mini-toggle-btn ${supportingFamily ? 'active' : ''}`}
                onClick={() => setSupportingFamily(true)}
              >
                Family
              </button>
            </div>
          </div>
        </div>

        <div className="action-bar">
          <button id="income-submit-btn" type="submit" className="btn-primary">
            <span>{language === 'hinglish' ? 'DECISION CHUNO' : 'CHOOSE DECISION'}</span>
            <ArrowRight size={22} />
          </button>
        </div>
      </form>
    </motion.main>
  );
}
