import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Compass, RefreshCw, RotateCcw, Share2 } from 'lucide-react';
import type { BeatSpeaker, DecisionResult } from '../types';
import type { LanguagePack, LocaleCode } from '../i18n/types';
import { VerdictCastStamp } from './CastReactionCard';
import {
  getFormCopy,
  getLocalizedReceiptAdvice,
  getLocalizedReceiptSummary,
  localizeMetricValue,
  localizeReceiptLabel,
} from '../i18n/formCopy';
import { toSpeaker } from '../data/localizedMonologueBuilder';

interface RealityReceiptProps {
  result: DecisionResult;
  pack: LanguagePack;
  verdictSpeaker?: BeatSpeaker;
  verdictSpeakerLocale?: LocaleCode;
  onReplay: () => void;
  onCheckAnother: () => void;
  onStartOver: () => void;
}

export function RealityReceipt({
  result,
  pack,
  verdictSpeaker,
  verdictSpeakerLocale,
  onReplay,
  onCheckAnother,
  onStartOver,
}: RealityReceiptProps) {
  const [copied, setCopied] = useState(false);
  const { ui } = pack;
  const code = pack.meta.code;
  const formCopy = getFormCopy(code);
  const localizedStamp = pack.verdictStamps[result.verdict] || result.verdictStamp;

  // Keep the cast stamp synced if the user switches languages live while viewing the receipt
  const activeSpeaker =
    verdictSpeaker && verdictSpeakerLocale === code
      ? verdictSpeaker
      : pack.verdicts[result.verdict][0]
        ? toSpeaker(pack.verdicts[result.verdict][0], code)
        : verdictSpeaker;

  const localizedSummary = getLocalizedReceiptSummary(result, code);
  const localizedAdvice = getLocalizedReceiptAdvice(result, code);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(result.shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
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
      <article className="receipt-card" aria-label={formCopy.ariaReceiptCard}>
        <header className="receipt-header">
          <div className="receipt-brand">
            LE LU KYA? // {ui.modes[result.mode].label}
          </div>
          <div className="receipt-sub">{ui.receiptSubtitle}</div>
          <motion.div
            className={`verdict-stamp ${result.verdict}`}
            initial={{ scale: 1.8, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: -2.5 }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {localizedStamp}
          </motion.div>
          {activeSpeaker && <VerdictCastStamp speaker={activeSpeaker} />}
        </header>

        <div className="receipt-rows">
          {result.receiptRows.map((row, idx) => (
            <div key={`${row.label}-${idx}`}>
              {row.dividerBefore && <hr className="receipt-divider" />}
              <div className="receipt-row">
                <span className="label">{localizeReceiptLabel(row.label, code)}</span>
                <span className="value">{localizeMetricValue(row.value, code)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="receipt-highlight-box">
          <strong>{ui.verdictLabel}</strong> {localizedSummary}
        </div>

        <div id="receipt-safe-target" className="receipt-target-box">
          <strong>{ui.safeTargetLabel}</strong>
          <div>{localizedAdvice}</div>
        </div>
      </article>

      <div className="receipt-actions">
        <button id="receipt-replay-btn" type="button" className="btn-primary" onClick={onReplay}>
          <RotateCcw size={18} />
          <span>{ui.replayDramaBtn}</span>
        </button>

        <button
          id="receipt-share-btn"
          type="button"
          className="btn-ghost"
          onClick={handleCopyShare}
        >
          {copied ? <Check size={16} /> : <Share2 size={16} />}
          <span>{copied ? ui.roastCopiedBtn : ui.copyRoastBtn}</span>
        </button>

        <button
          id="receipt-another-btn"
          type="button"
          className="btn-ghost"
          onClick={onCheckAnother}
        >
          <Compass size={16} />
          <span>{ui.tryAnotherBtn}</span>
        </button>

        <button
          id="receipt-reset-btn"
          type="button"
          className="btn-ghost"
          onClick={onStartOver}
        >
          <RefreshCw size={15} />
          <span>{ui.editProfileBtn}</span>
        </button>
      </div>
    </motion.main>
  );
}
