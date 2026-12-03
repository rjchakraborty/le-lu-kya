import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Flame,
  Info,
  Link2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { IncomePeriod, LanguageMode } from '../types';
import { parseProductLink } from '../services/priceParser';
import {
  formatIndianDigits,
  formatINR,
  normalizeUrl,
  parseINRInput,
  validatePrice,
} from '../utils/formatters';

interface PurchasePageProps {
  income: number;
  period: IncomePeriod;
  language: LanguageMode;
  onBack: () => void;
  onSubmit: (productName: string, productPrice: number) => void;
}

type ParseState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; message: string }
  | { status: 'fallback'; message: string };

export function PurchasePage({
  income,
  period,
  language,
  onBack,
  onSubmit,
}: PurchasePageProps) {
  const [urlInput, setUrlInput] = useState('');
  const [productName, setProductName] = useState('');
  const [priceFormatted, setPriceFormatted] = useState('');
  const [parseState, setParseState] = useState<ParseState>({ status: 'idle' });
  const [urlError, setUrlError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  const numericPrice = parseINRInput(priceFormatted);

  const handleParseLink = async () => {
    setUrlError(null);
    setPriceError(null);

    const normalized = normalizeUrl(urlInput);
    if (!normalized) {
      setUrlError('Paste a valid product link (e.g. amazon.in/..., flipkart.com/...).');
      return;
    }

    setParseState({ status: 'loading' });
    const result = await parseProductLink(normalized);

    if (result.productName) {
      setProductName(result.productName);
    }

    if (result.success && result.price) {
      setPriceFormatted(formatIndianDigits(String(result.price)));
      setParseState({ status: 'success', message: result.message });
    } else {
      setParseState({ status: 'fallback', message: result.message });
    }
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPriceFormatted(formatIndianDigits(e.target.value));
    if (priceError) setPriceError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validatePrice(numericPrice);
    if (err) {
      setPriceError(err);
      return;
    }
    onSubmit(productName.trim() || 'This Product', numericPrice);
  };

  return (
    <motion.main
      className="stage-page"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="session-income-strip">
        <span>
          SESSION INCOME: <strong>{formatINR(income)}</strong> / {period.toUpperCase()} (INR)
        </span>
        <button
          id="edit-income-btn"
          type="button"
          className="btn-ghost"
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
          onClick={onBack}
        >
          <ArrowLeft size={13} />
          <span>Edit</span>
        </button>
      </div>

      <div className="step-eyebrow">STEP 02 OF 02 // THE TEMPTATION</div>

      <h1 className="hero-heading">
        {language === 'hinglish' ? (
          <>
            KYA <span className="accent">LENA</span> HAI?
          </>
        ) : (
          <>
            WHAT DO YOU WANT TO <span className="accent">BUY</span>?
          </>
        )}
      </h1>

      <p className="hero-subcopy">
        {language === 'hinglish'
          ? 'Amazon, Flipkart ya kisi bhi shop ka link paste karo — hum price nikalne ki koshish karenge. Galat ho ya parse na ho, toh khud edit kar lena.'
          : 'Paste any e-commerce or shop link to auto-detect its INR price. If the store blocks browser parsing or the price looks off, you can always edit or enter it directly.'}
      </p>

      <div style={{ width: '100%' }}>
        <label htmlFor="product-url-input" className="field-label">
          Product / E-Commerce Link (Optional)
        </label>
        <div className="url-form-row">
          <input
            id="product-url-input"
            type="url"
            className="text-input"
            placeholder="https://www.amazon.in/dp/... or flipkart.com/..."
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (urlError) setUrlError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && urlInput.trim()) {
                e.preventDefault();
                handleParseLink();
              }
            }}
          />
          <button
            id="parse-link-btn"
            type="button"
            className="btn-parse"
            onClick={handleParseLink}
            disabled={parseState.status === 'loading' || !urlInput.trim()}
          >
            {parseState.status === 'loading' ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Link2 size={16} />
                <span>Fetch Price</span>
              </>
            )}
          </button>
        </div>

        {urlError && (
          <div className="input-error" role="alert" style={{ marginBottom: '1rem' }}>
            <AlertCircle size={15} />
            <span>{urlError}</span>
          </div>
        )}

        {parseState.status === 'loading' && (
          <div className="parse-status-banner loading">
            <Sparkles size={16} />
            <span>Extracting product metadata &amp; INR price from the link...</span>
          </div>
        )}

        {parseState.status === 'success' && (
          <div className="parse-status-banner success">
            <CheckCircle2 size={17} style={{ flexShrink: 0, color: 'var(--accent-emerald)' }} />
            <span>{parseState.message}</span>
          </div>
        )}

        {parseState.status === 'fallback' && (
          <div className="parse-status-banner fallback">
            <Info size={17} style={{ flexShrink: 0, color: 'var(--accent-gold)' }} />
            <span>{parseState.message}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="product-fields-grid" noValidate>
        <div>
          <label htmlFor="product-name-input" className="field-label">
            Product Name (Optional)
          </label>
          <input
            id="product-name-input"
            type="text"
            className="text-input"
            style={{ width: '100%' }}
            placeholder="e.g. iPhone 16 Pro, Sony WH-1000XM5, Royal Enfield..."
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            maxLength={90}
          />
        </div>

        <div>
          <label htmlFor="product-price-input" className="field-label">
            Product Price in INR (Editable) *
          </label>
          <div className={`money-input-wrap ${priceError ? 'has-error' : ''}`}>
            <span className="currency-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="product-price-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="money-input"
              placeholder="79,999"
              value={priceFormatted}
              onChange={handlePriceChange}
              aria-label="Enter product price in INR"
            />
          </div>

          <div className="input-meta-row">
            {priceError ? (
              <div className="input-error" role="alert">
                <AlertCircle size={15} />
                <span>{priceError}</span>
              </div>
            ) : (
              <span className="input-hint">
                {numericPrice > 0
                  ? `Checking affordability for ${formatINR(numericPrice)} in INR.`
                  : 'Enter the exact price tag (including GST/shipping if applicable).'}
              </span>
            )}
          </div>
        </div>

        <div className="action-bar" style={{ marginTop: '1.25rem' }}>
          <button type="button" className="btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          <button id="check-affordability-btn" type="submit" className="btn-primary">
            <Flame size={21} />
            <span>{language === 'hinglish' ? 'AUKAAT CHECK KARO' : 'RUN REALITY CHECK'}</span>
          </button>
        </div>
      </form>
    </motion.main>
  );
}
