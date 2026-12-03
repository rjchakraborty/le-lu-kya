import { motion } from 'framer-motion';
import { RefreshCw, RotateCcw, ShoppingBag } from 'lucide-react';
import type { AffordabilityResult } from '../types';
import { formatCompactINR, formatINR } from '../utils/formatters';

interface RealityReceiptProps {
  result: AffordabilityResult;
  onReplay: () => void;
  onCheckAnother: () => void;
  onStartOver: () => void;
}

export function RealityReceipt({
  result,
  onReplay,
  onCheckAnother,
  onStartOver,
}: RealityReceiptProps) {
  const cityLabel = result.cityProfile.detected
    ? `${result.cityProfile.city} (Tier ${result.cityProfile.tier})`
    : `India Avg (Tier ${result.cityProfile.tier})`;

  return (
    <motion.main
      className="receipt-page"
      initial={{ opacity: 0, y: 36, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <article className="receipt-card" aria-label="Affordability Reality Receipt">
        <header className="receipt-header">
          <div className="receipt-brand">LE LU KYA? // REALITY RECEIPT</div>
          <div className="receipt-sub">
            CURRENCY: INR (₹) • CPI INFLATION: {(result.inflationRate * 100).toFixed(1)}%
          </div>
          <motion.div
            className={`verdict-stamp ${result.verdict}`}
            initial={{ scale: 1.8, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: -2.5 }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {result.verdictStamp}
          </motion.div>
        </header>

        <div className="receipt-rows">
          <div className="receipt-row">
            <span className="label">ITEM</span>
            <span className="value">{result.productName}</span>
          </div>
          <div className="receipt-row">
            <span className="label">PRICE TAG</span>
            <span className="value">{formatINR(result.productPrice)}</span>
          </div>

          <hr className="receipt-divider" />

          <div className="receipt-row">
            <span className="label">EST. NET MONTHLY TAKE-HOME</span>
            <span className="value">{formatINR(result.netMonthly)}</span>
          </div>
          <div className="receipt-row">
            <span className="label">DETECTED LOCATION</span>
            <span className="value">{cityLabel}</span>
          </div>
          <div className="receipt-row">
            <span className="label">INFLATION-ADJ. ESSENTIALS</span>
            <span className="value">-{formatINR(result.inflationAdjustedEssentials)}</span>
          </div>
          <div className="receipt-row">
            <span className="label">MONTHLY DISPOSABLE SURPLUS</span>
            <span className="value">{formatINR(result.monthlyDisposableSurplus)}</span>
          </div>

          <hr className="receipt-divider" />

          <div className="receipt-row">
            <span className="label">WORK-DAYS REQUIRED</span>
            <span className="value">
              {result.workDaysRequired} days ({result.workHoursRequired} hrs)
            </span>
          </div>
          <div className="receipt-row">
            <span className="label">% OF MONTHLY SURPLUS</span>
            <span className="value">{result.surplusPercent}%</span>
          </div>
          <div className="receipt-row">
            <span className="label">5-YR OPPORTUNITY COST (12% SIP)</span>
            <span className="value">{formatCompactINR(result.sip5YearValue)}</span>
          </div>
        </div>

        <div className="receipt-highlight-box">{result.verdictSummary}</div>
      </article>

      <div className="receipt-actions">
        <button id="receipt-replay-btn" type="button" className="btn-primary" onClick={onReplay}>
          <RotateCcw size={18} />
          <span>Replay Drama</span>
        </button>

        <button
          id="receipt-another-btn"
          type="button"
          className="btn-ghost"
          onClick={onCheckAnother}
        >
          <ShoppingBag size={16} />
          <span>Check Another Product</span>
        </button>

        <button
          id="receipt-reset-btn"
          type="button"
          className="btn-ghost"
          onClick={onStartOver}
        >
          <RefreshCw size={15} />
          <span>Change Income</span>
        </button>
      </div>
    </motion.main>
  );
}
