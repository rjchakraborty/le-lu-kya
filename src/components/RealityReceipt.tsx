import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Compass, RefreshCw, RotateCcw, Share2 } from 'lucide-react';
import type { DecisionResult } from '../types';

interface RealityReceiptProps {
  result: DecisionResult;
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
  const [copied, setCopied] = useState(false);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(result.shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers / restricted clipboard
      const ta = document.createElement('textarea');
      ta.value = result.shareText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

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
          <div className="receipt-brand">
            LE LU KYA? // {result.modeLabel.toUpperCase()}
          </div>
          <div className="receipt-sub">
            CURRENCY: INR (₹) &bull; CPI INFLATION: {(result.inflationRate * 100).toFixed(1)}%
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
          {result.receiptRows.map((row, idx) => (
            <div key={`${row.label}-${idx}`}>
              {row.dividerBefore && <hr className="receipt-divider" />}
              <div className="receipt-row">
                <span className="label">{row.label}</span>
                <span className="value">{row.value}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="receipt-highlight-box">
          <strong>THE VERDICT:</strong> {result.verdictSummary}
        </div>

        <div id="receipt-safe-target" className="receipt-target-box">
          <strong>SAFE TARGET / WHEN CAN I?</strong>
          <div>{result.safeTargetAdvice}</div>
        </div>
      </article>

      <div className="receipt-actions">
        <button id="receipt-replay-btn" type="button" className="btn-primary" onClick={onReplay}>
          <RotateCcw size={18} />
          <span>Replay Drama</span>
        </button>

        <button
          id="receipt-share-btn"
          type="button"
          className="btn-ghost"
          onClick={handleCopyShare}
        >
          {copied ? <Check size={16} /> : <Share2 size={16} />}
          <span>{copied ? 'Roast Copied!' : 'Copy Roast'}</span>
        </button>

        <button
          id="receipt-another-btn"
          type="button"
          className="btn-ghost"
          onClick={onCheckAnother}
        >
          <Compass size={16} />
          <span>Try Another Decision</span>
        </button>

        <button
          id="receipt-reset-btn"
          type="button"
          className="btn-ghost"
          onClick={onStartOver}
        >
          <RefreshCw size={15} />
          <span>Edit Profile</span>
        </button>
      </div>
    </motion.main>
  );
}
