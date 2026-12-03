import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight } from 'lucide-react';
import type { IncomePeriod, LanguageMode } from '../types';
import {
  formatCompactINR,
  formatIndianDigits,
  formatINR,
  parseINRInput,
  validateIncome,
} from '../utils/formatters';

interface LandingPageProps {
  initialIncome: number;
  initialPeriod: IncomePeriod;
  language: LanguageMode;
  onSubmit: (income: number, period: IncomePeriod) => void;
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

export function LandingPage({
  initialIncome,
  initialPeriod,
  language,
  onSubmit,
}: LandingPageProps) {
  const [period, setPeriod] = useState<IncomePeriod>(initialPeriod);
  const [rawValue, setRawValue] = useState<string>(
    initialIncome > 0 ? formatIndianDigits(String(initialIncome)) : ''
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
    onSubmit(numericValue, period);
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
      <div className="step-eyebrow">STEP 01 OF 02 // INCOME REALITY</div>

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
          ? 'Pehle sach batao. Hum tumhari income, city ke kharche aur 5.5% inflation ke hisaab se bataenge ki purchase hit hai ya financial suicide.'
          : 'Start with your honest income in INR. We adjust for Indian tax slabs, your city’s cost of living, and 5.5% CPI inflation — then deliver the verdict in full Bollywood drama.'}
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
            placeholder={period === 'daily' ? '2,500' : period === 'monthly' ? '85,000' : '12,00,000'}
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

        <div className="action-bar">
          <button id="income-submit-btn" type="submit" className="btn-primary">
            <span>{language === 'hinglish' ? 'AAGE BADHO' : 'NEXT STEP'}</span>
            <ArrowRight size={22} />
          </button>
        </div>
      </form>
    </motion.main>
  );
}
