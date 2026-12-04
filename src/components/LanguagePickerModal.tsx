import { motion } from 'framer-motion';
import { Globe, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/registry';
import type { LocaleCode } from '../i18n/types';

interface LanguagePickerModalProps {
  currentLocale: LocaleCode;
  dismissible: boolean;
  onSelect: (code: LocaleCode) => void;
  onClose?: () => void;
}

export function LanguagePickerModal({
  currentLocale,
  dismissible,
  onSelect,
  onClose,
}: LanguagePickerModalProps) {
  return (
    <motion.div
      id="language-picker-overlay"
      className="lang-picker-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Choose your language"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="lang-picker-inner">
        {dismissible && onClose && (
          <button
            id="lang-picker-close-btn"
            type="button"
            className="lang-picker-close"
            onClick={onClose}
            aria-label="Close language selector"
          >
            <X size={18} />
          </button>
        )}

        <div className="lang-picker-eyebrow">
          <Globe size={14} />
          <span>LE LU KYA? // INDIA REALITY CHECK</span>
        </div>

        <h1 className="lang-picker-heading">CHOOSE YOUR LANGUAGE</h1>
        <p className="lang-picker-sub">
          Pick your language for local cinema dialogues, beloved stars &amp; real Indian math.
        </p>

        <div className="lang-tile-grid">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isCurrent = dismissible && lang.code === currentLocale;
            return (
              <button
                key={lang.code}
                id={`lang-tile-${lang.code}`}
                type="button"
                className={`lang-tile ${isCurrent ? 'active' : ''}`}
                onClick={() => onSelect(lang.code)}
              >
                <span className="lang-tile-native">{lang.nativeName}</span>
                <span className="lang-tile-meta">
                  {lang.englishName} &bull; {lang.cinemaTag}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
