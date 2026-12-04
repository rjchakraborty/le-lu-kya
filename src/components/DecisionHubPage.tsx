import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Car,
  CheckCircle2,
  Flame,
  Heart,
  Home,
  Info,
  Link2,
  Loader2,
  Rocket,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import type { DecisionInput, DecisionMode, UserFinancialProfile } from '../types';
import type { LocaleCode, UIStrings } from '../i18n/types';
import { getFormCopy } from '../i18n/formCopy';
import { parseProductLink } from '../services/priceParser';
import {
  formatCompactINR,
  formatIndianDigits,
  formatINR,
  normalizeUrl,
  parseINRInput,
  validatePrice,
} from '../utils/formatters';

interface DecisionHubPageProps {
  profile: UserFinancialProfile;
  initialMode: DecisionMode;
  locale: LocaleCode;
  ui: UIStrings;
  onBack: () => void;
  onSubmit: (input: DecisionInput) => void;
}

const MODE_ICONS: Array<{ id: DecisionMode; icon: typeof ShoppingBag }> = [
  { id: 'product', icon: ShoppingBag },
  { id: 'car', icon: Car },
  { id: 'home', icon: Home },
  { id: 'shaadi', icon: Heart },
  { id: 'quit-job', icon: Briefcase },
  { id: 'startup', icon: Rocket },
];

type ParseState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; message: string }
  | { status: 'fallback'; message: string };

export function DecisionHubPage({
  profile,
  initialMode,
  locale,
  ui,
  onBack,
  onSubmit,
}: DecisionHubPageProps) {
  const formCopy = getFormCopy(locale);
  const [mode, setMode] = useState<DecisionMode>(initialMode);
  const [formError, setFormError] = useState<string | null>(null);

  // Mode 1: Product
  const [urlInput, setUrlInput] = useState('');
  const [productName, setProductName] = useState('');
  const [productPriceRaw, setProductPriceRaw] = useState('');
  const [parseState, setParseState] = useState<ParseState>({ status: 'idle' });

  // Mode 2: Car
  const [carName, setCarName] = useState('');
  const [carPriceRaw, setCarPriceRaw] = useState('');
  const [carCash, setCarCash] = useState(false);

  // Mode 3: Home
  const [homeLabel, setHomeLabel] = useState('');
  const [homePriceRaw, setHomePriceRaw] = useState('');
  const [downPct, setDownPct] = useState(20);

  // Mode 4: Shaadi
  const [shaadiStyle, setShaadiStyle] = useState('');
  const [shaadiBudgetRaw, setShaadiBudgetRaw] = useState('');
  const [shaadiSplit, setShaadiSplit] = useState(true);

  // Mode 5: Quit Job
  const [breakMonths, setBreakMonths] = useState(6);
  const [sideIncomeRaw, setSideIncomeRaw] = useState('');

  // Mode 6: Startup
  const [ventureName, setVentureName] = useState('');
  const [seedRaw, setSeedRaw] = useState('');
  const [bizBurnRaw, setBizBurnRaw] = useState('');

  const handleModeSwitch = (next: DecisionMode) => {
    setMode(next);
    setFormError(null);
  };

  const handleParseLink = async () => {
    setFormError(null);
    const normalized = normalizeUrl(urlInput);
    if (!normalized) {
      setFormError(formCopy.prodUrlError);
      return;
    }
    setParseState({ status: 'loading' });
    const result = await parseProductLink(normalized);
    if (result.productName) setProductName(result.productName);
    if (result.success && result.price) {
      setProductPriceRaw(formatIndianDigits(String(result.price)));
      setParseState({ status: 'success', message: result.message });
    } else {
      setParseState({ status: 'fallback', message: result.message });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === 'product') {
      const price = parseINRInput(productPriceRaw);
      const err = validatePrice(price);
      if (err) {
        setFormError(formCopy.prodPriceError);
        return;
      }
      onSubmit({
        mode: 'product',
        productName: productName.trim() || ui.modes.product.label,
        productPrice: price,
      });
      return;
    }

    if (mode === 'car') {
      const price = parseINRInput(carPriceRaw);
      if (price < 50000) {
        setFormError(formCopy.carPriceError);
        return;
      }
      onSubmit({
        mode: 'car',
        carName: carName.trim() || ui.modes.car.label,
        onRoadPrice: price,
        payCash: carCash,
      });
      return;
    }

    if (mode === 'home') {
      const price = parseINRInput(homePriceRaw);
      if (price < 500000) {
        setFormError(formCopy.homePriceError);
        return;
      }
      onSubmit({
        mode: 'home',
        propertyLabel: homeLabel.trim() || ui.modes.home.label,
        propertyPrice: price,
        downPaymentPercent: downPct,
      });
      return;
    }

    if (mode === 'shaadi') {
      const budget = parseINRInput(shaadiBudgetRaw);
      if (budget < 50000) {
        setFormError(formCopy.shaadiBudgetError);
        return;
      }
      onSubmit({
        mode: 'shaadi',
        weddingStyle: shaadiStyle.trim() || ui.modes.shaadi.label,
        totalBudget: budget,
        splitCost: shaadiSplit,
      });
      return;
    }

    if (mode === 'quit-job') {
      onSubmit({
        mode: 'quit-job',
        breakMonths,
        monthlySideIncome: parseINRInput(sideIncomeRaw),
      });
      return;
    }

    // Startup
    const seed = parseINRInput(seedRaw);
    const burn = parseINRInput(bizBurnRaw);
    if (seed < 10000 && burn < 5000) {
      setFormError(formCopy.startupError);
      return;
    }
    onSubmit({
      mode: 'startup',
      ventureName: ventureName.trim() || ui.modes.startup.label,
      seedCapital: seed,
      monthlyBurn: burn,
    });
  };

  return (
    <motion.main
      className="stage-page"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="session-income-strip">
        <span>
          {formCopy.profileLabel}: <strong>{formatINR(profile.income)}</strong>/
          {formCopy.periodShort[profile.period]}
          {profile.savings > 0 ? ` • ${formCopy.savingsShort} ${formatCompactINR(profile.savings)}` : ''}
          {profile.existingMonthlyEmi > 0
            ? ` • ${formCopy.emiShort} ${formatCompactINR(profile.existingMonthlyEmi)}${formCopy.perMonthShort}`
            : ''}
          {profile.supportingFamily ? ` • ${formCopy.familyShort}` : ''}
        </span>
        <button
          id="edit-income-btn"
          type="button"
          className="btn-ghost"
          style={{ padding: '0.32rem 0.72rem', fontSize: '0.72rem' }}
          onClick={onBack}
        >
          <ArrowLeft size={13} />
          <span>{ui.editBtn}</span>
        </button>
      </div>

      <div className="step-eyebrow">{ui.step2Eyebrow}</div>

      <h1 className="hero-heading">
        {ui.step2HeadingPrefix}
        <span className="accent">{ui.step2HeadingAccent}</span>
        {ui.step2HeadingSuffix}
      </h1>

      {/* Playable 6-Tile Decision Mode Selector */}
      <div className="mode-grid" role="tablist" aria-label={formCopy.ariaDecisionCategory}>
        {MODE_ICONS.map(({ id, icon: Icon }) => {
          const active = mode === id;
          const tileCopy = ui.modes[id];
          return (
            <button
              key={id}
              id={`mode-tile-${id}`}
              type="button"
              role="tab"
              aria-selected={active}
              className={`mode-tile ${active ? 'active' : ''}`}
              onClick={() => handleModeSwitch(id)}
            >
              <Icon size={18} className="mode-tile-icon" />
              <span className="mode-tile-label">{tileCopy.label}</span>
              <span className="mode-tile-tag">{tileCopy.tagline}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="product-fields-grid" noValidate>
        {/* MODE 1: PRODUCT / GADGET */}
        {mode === 'product' && (
          <>
            <div>
              <label htmlFor="product-url-input" className="field-label">
                {formCopy.prodLinkLabel}
              </label>
              <div className="url-form-row">
                <input
                  id="product-url-input"
                  type="url"
                  className="text-input"
                  placeholder="https://www.amazon.in/dp/... or flipkart.com/..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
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
                      <Loader2 size={15} className="spin" />
                      <span>{formCopy.prodFetchingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Link2 size={15} />
                      <span>{formCopy.prodFetchBtn}</span>
                    </>
                  )}
                </button>
              </div>

              {parseState.status === 'loading' && (
                <div className="parse-status-banner loading">
                  <Sparkles size={15} />
                  <span>{formCopy.prodFetchingBtn}</span>
                </div>
              )}
              {parseState.status === 'success' && (
                <div className="parse-status-banner success">
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
                  <span>{parseState.message}</span>
                </div>
              )}
              {parseState.status === 'fallback' && (
                <div className="parse-status-banner fallback">
                  <Info size={16} style={{ color: 'var(--accent-gold)' }} />
                  <span>{parseState.message}</span>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="product-name-input" className="field-label">
                {formCopy.prodNameLabel}
              </label>
              <input
                id="product-name-input"
                type="text"
                className="text-input"
                style={{ width: '100%' }}
                placeholder={formCopy.prodNamePlaceholder}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                maxLength={80}
              />
            </div>

            <div>
              <label htmlFor="product-price-input" className="field-label">
                {formCopy.prodPriceLabel}
              </label>
              <div className={`money-input-wrap ${formError ? 'has-error' : ''}`}>
                <span className="currency-prefix">₹</span>
                <input
                  id="product-price-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="79,999"
                  value={productPriceRaw}
                  onChange={(e) => {
                    setProductPriceRaw(formatIndianDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* MODE 2: CAR / BIKE */}
        {mode === 'car' && (
          <>
            <div className="preset-row" style={{ marginTop: 0 }}>
              <span className="preset-label">{ui.quickFill}</span>
              {[
                { name: 'Royal Enfield Classic', price: 250000 },
                { name: 'Tata Nexon', price: 1200000 },
                { name: 'Hyundai Creta', price: 1800000 },
                { name: 'Toyota Fortuner', price: 4500000 },
              ].map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setCarName(p.name);
                    setCarPriceRaw(formatIndianDigits(String(p.price)));
                    setFormError(null);
                  }}
                >
                  {p.name} ({formatCompactINR(p.price)})
                </button>
              ))}
            </div>

            <div className="two-col-inputs">
              <div>
                <label htmlFor="car-name-input" className="field-label">
                  {formCopy.carNameLabel}
                </label>
                <input
                  id="car-name-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder={formCopy.carNamePlaceholder}
                  value={carName}
                  onChange={(e) => setCarName(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">{formCopy.carPayModeLabel}</span>
                <div className="mini-toggle-group">
                  <button
                    type="button"
                    className={`mini-toggle-btn ${!carCash ? 'active' : ''}`}
                    onClick={() => setCarCash(false)}
                  >
                    {formCopy.carEmiOption}
                  </button>
                  <button
                    type="button"
                    className={`mini-toggle-btn ${carCash ? 'active' : ''}`}
                    onClick={() => setCarCash(true)}
                  >
                    {formCopy.carCashOption}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="car-price-input" className="field-label">
                {formCopy.carPriceLabel}
              </label>
              <div className={`money-input-wrap ${formError ? 'has-error' : ''}`}>
                <span className="currency-prefix">₹</span>
                <input
                  id="car-price-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="18,00,000"
                  value={carPriceRaw}
                  onChange={(e) => {
                    setCarPriceRaw(formatIndianDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* MODE 3: HOME / FLAT */}
        {mode === 'home' && (
          <>
            <div className="preset-row" style={{ marginTop: 0 }}>
              <span className="preset-label">{ui.quickFill}</span>
              {[
                { name: '1BHK', price: 4500000 },
                { name: '2BHK', price: 9500000 },
                { name: '3BHK', price: 18000000 },
                { name: 'Villa', price: 35000000 },
              ].map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setHomeLabel(p.name);
                    setHomePriceRaw(formatIndianDigits(String(p.price)));
                    setFormError(null);
                  }}
                >
                  {p.name} ({formatCompactINR(p.price)})
                </button>
              ))}
            </div>

            <div className="two-col-inputs">
              <div>
                <label htmlFor="home-label-input" className="field-label">
                  {formCopy.homeNameLabel}
                </label>
                <input
                  id="home-label-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder={formCopy.homeNamePlaceholder}
                  value={homeLabel}
                  onChange={(e) => setHomeLabel(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">{formCopy.homeDownLabel}</span>
                <div className="mini-toggle-group">
                  {[10, 20, 30].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`mini-toggle-btn ${downPct === pct ? 'active' : ''}`}
                      onClick={() => setDownPct(pct)}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="home-price-input" className="field-label">
                {formCopy.homePriceLabel}
              </label>
              <div className={`money-input-wrap ${formError ? 'has-error' : ''}`}>
                <span className="currency-prefix">₹</span>
                <input
                  id="home-price-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="95,00,000"
                  value={homePriceRaw}
                  onChange={(e) => {
                    setHomePriceRaw(formatIndianDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* MODE 4: SHAADI / WEDDING */}
        {mode === 'shaadi' && (
          <>
            <div className="preset-row" style={{ marginTop: 0 }}>
              <span className="preset-label">{ui.quickFill}</span>
              {[
                { name: '₹3 L', price: 300000 },
                { name: '₹10 L', price: 1000000 },
                { name: '₹25 L', price: 2500000 },
                { name: '₹60 L', price: 6000000 },
              ].map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setShaadiBudgetRaw(formatIndianDigits(String(p.price)));
                    setFormError(null);
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="two-col-inputs">
              <div>
                <label htmlFor="shaadi-style-input" className="field-label">
                  {formCopy.shaadiStyleLabel}
                </label>
                <input
                  id="shaadi-style-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder={formCopy.shaadiStylePlaceholder}
                  value={shaadiStyle}
                  onChange={(e) => setShaadiStyle(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">{formCopy.shaadiSplitLabel}</span>
                <div className="mini-toggle-group">
                  <button
                    type="button"
                    className={`mini-toggle-btn ${shaadiSplit ? 'active' : ''}`}
                    onClick={() => setShaadiSplit(true)}
                  >
                    {formCopy.shaadiSplitOption}
                  </button>
                  <button
                    type="button"
                    className={`mini-toggle-btn ${!shaadiSplit ? 'active' : ''}`}
                    onClick={() => setShaadiSplit(false)}
                  >
                    {formCopy.shaadiSoloOption}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="shaadi-budget-input" className="field-label">
                {formCopy.shaadiBudgetLabel}
              </label>
              <div className={`money-input-wrap ${formError ? 'has-error' : ''}`}>
                <span className="currency-prefix">₹</span>
                <input
                  id="shaadi-budget-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="25,00,000"
                  value={shaadiBudgetRaw}
                  onChange={(e) => {
                    setShaadiBudgetRaw(formatIndianDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* MODE 5: QUIT MY JOB */}
        {mode === 'quit-job' && (
          <>
            <div>
              <span className="field-label">{formCopy.quitDurationLabel}</span>
              <div className="mini-toggle-group">
                {[3, 6, 12, 18].map((m) => (
                  <button
                    key={m}
                    id={`quit-months-${m}`}
                    type="button"
                    className={`mini-toggle-btn ${breakMonths === m ? 'active' : ''}`}
                    onClick={() => setBreakMonths(m)}
                  >
                    {m} {formCopy.monthsUnit}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="side-income-input" className="field-label">
                {formCopy.quitSideIncomeLabel}
              </label>
              <div className="money-input-wrap">
                <span className="currency-prefix">₹</span>
                <input
                  id="side-income-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="0"
                  value={sideIncomeRaw}
                  onChange={(e) => setSideIncomeRaw(formatIndianDigits(e.target.value))}
                />
              </div>
              <div className="input-meta-row">
                <span className="input-hint">
                  {profile.savings > 0
                    ? formCopy.quitSavingsHint(formatCompactINR(profile.savings))
                    : formCopy.quitNoSavingsHint}
                </span>
              </div>
            </div>
          </>
        )}

        {/* MODE 6: START A STARTUP */}
        {mode === 'startup' && (
          <>
            <div className="preset-row" style={{ marginTop: 0 }}>
              <span className="preset-label">{ui.quickFill}</span>
              {[
                { name: 'SaaS', seed: 100000, burn: 10000 },
                { name: 'D2C', seed: 500000, burn: 35000 },
                { name: 'Cafe', seed: 1500000, burn: 80000 },
                { name: 'MVP', seed: 2500000, burn: 120000 },
              ].map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setVentureName(p.name);
                    setSeedRaw(formatIndianDigits(String(p.seed)));
                    setBizBurnRaw(formatIndianDigits(String(p.burn)));
                    setFormError(null);
                  }}
                >
                  {p.name} ({formatCompactINR(p.seed)})
                </button>
              ))}
            </div>

            <div className="two-col-inputs">
              <div>
                <label htmlFor="venture-name-input" className="field-label">
                  {formCopy.startupNameLabel}
                </label>
                <input
                  id="venture-name-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder={formCopy.startupNamePlaceholder}
                  value={ventureName}
                  onChange={(e) => setVentureName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="biz-burn-input" className="field-label">
                  {formCopy.startupBurnLabel}
                </label>
                <input
                  id="biz-burn-input"
                  type="text"
                  inputMode="numeric"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="35,000"
                  value={bizBurnRaw}
                  onChange={(e) => setBizBurnRaw(formatIndianDigits(e.target.value))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="seed-capital-input" className="field-label">
                {formCopy.startupSeedLabel}
              </label>
              <div className={`money-input-wrap ${formError ? 'has-error' : ''}`}>
                <span className="currency-prefix">₹</span>
                <input
                  id="seed-capital-input"
                  type="text"
                  inputMode="numeric"
                  className="money-input"
                  placeholder="5,00,000"
                  value={seedRaw}
                  onChange={(e) => {
                    setSeedRaw(formatIndianDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>
          </>
        )}

        {formError && (
          <div className="input-error" role="alert">
            <AlertCircle size={15} />
            <span>{formError}</span>
          </div>
        )}

        <div className="action-bar" style={{ marginTop: '0.75rem' }}>
          <button type="button" className="btn-ghost" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>{ui.backBtn}</span>
          </button>

          <button id="check-affordability-btn" type="submit" className="btn-primary">
            <Flame size={21} />
            <span>{ui.runCheckCta}</span>
          </button>
        </div>
      </form>
    </motion.main>
  );
}
