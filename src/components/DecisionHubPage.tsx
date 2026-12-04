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
import type { DecisionInput, DecisionMode, LanguageMode, UserFinancialProfile } from '../types';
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
  language: LanguageMode;
  onBack: () => void;
  onSubmit: (input: DecisionInput) => void;
}

const MODE_TILES: Array<{
  id: DecisionMode;
  label: string;
  tagline: string;
  icon: typeof ShoppingBag;
}> = [
  { id: 'product', label: 'Gadget / Item', tagline: 'Link or price', icon: ShoppingBag },
  { id: 'car', label: 'Car / Bike', tagline: '20/4/10 rule', icon: Car },
  { id: 'home', label: 'Home / Flat', tagline: '20-yr EMI test', icon: Home },
  { id: 'shaadi', label: 'Shaadi', tagline: 'Debt-free check', icon: Heart },
  { id: 'quit-job', label: 'Quit Job', tagline: 'Runway check', icon: Briefcase },
  { id: 'startup', label: 'Startup', tagline: 'Burn & runway', icon: Rocket },
];

type ParseState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; message: string }
  | { status: 'fallback'; message: string };

export function DecisionHubPage({
  profile,
  initialMode,
  language,
  onBack,
  onSubmit,
}: DecisionHubPageProps) {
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
      setFormError('Paste a valid product URL (e.g. amazon.in/... or flipkart.com/...).');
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
        setFormError(err);
        return;
      }
      onSubmit({
        mode: 'product',
        productName: productName.trim() || 'This Product',
        productPrice: price,
      });
      return;
    }

    if (mode === 'car') {
      const price = parseINRInput(carPriceRaw);
      if (price < 50000) {
        setFormError('Enter an on-road car/bike price of at least ₹50,000.');
        return;
      }
      onSubmit({
        mode: 'car',
        carName: carName.trim() || 'Dream Car / Bike',
        onRoadPrice: price,
        payCash: carCash,
      });
      return;
    }

    if (mode === 'home') {
      const price = parseINRInput(homePriceRaw);
      if (price < 500000) {
        setFormError('Enter a property price of at least ₹5,00,000.');
        return;
      }
      onSubmit({
        mode: 'home',
        propertyLabel: homeLabel.trim() || 'Dream Home',
        propertyPrice: price,
        downPaymentPercent: downPct,
      });
      return;
    }

    if (mode === 'shaadi') {
      const budget = parseINRInput(shaadiBudgetRaw);
      if (budget < 50000) {
        setFormError('Enter a wedding budget of at least ₹50,000.');
        return;
      }
      onSubmit({
        mode: 'shaadi',
        weddingStyle: shaadiStyle.trim() || 'Indian Shaadi',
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
      setFormError('Enter your estimated seed capital (min ₹10,000) or monthly business burn.');
      return;
    }
    onSubmit({
      mode: 'startup',
      ventureName: ventureName.trim() || 'My Startup',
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
          PROFILE: <strong>{formatINR(profile.income)}</strong>/{profile.period.toUpperCase()}
          {profile.savings > 0 ? ` • SAVINGS ${formatCompactINR(profile.savings)}` : ''}
          {profile.existingMonthlyEmi > 0 ? ` • EMI ${formatCompactINR(profile.existingMonthlyEmi)}/M` : ''}
          {profile.supportingFamily ? ' • FAMILY' : ''}
        </span>
        <button
          id="edit-income-btn"
          type="button"
          className="btn-ghost"
          style={{ padding: '0.32rem 0.72rem', fontSize: '0.72rem' }}
          onClick={onBack}
        >
          <ArrowLeft size={13} />
          <span>Edit</span>
        </button>
      </div>

      <div className="step-eyebrow">STEP 02 OF 02 // PICK YOUR LIFE DECISION</div>

      <h1 className="hero-heading">
        {language === 'hinglish' ? (
          <>
            KYA <span className="accent">DECIDE</span> KARNA HAI?
          </>
        ) : (
          <>
            WHAT ARE YOU <span className="accent">DECIDING</span>?
          </>
        )}
      </h1>

      {/* Playable 6-Tile Decision Mode Selector */}
      <div className="mode-grid" role="tablist" aria-label="Decision category">
        {MODE_TILES.map((tile) => {
          const Icon = tile.icon;
          const active = mode === tile.id;
          return (
            <button
              key={tile.id}
              id={`mode-tile-${tile.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              className={`mode-tile ${active ? 'active' : ''}`}
              onClick={() => handleModeSwitch(tile.id)}
            >
              <Icon size={18} className="mode-tile-icon" />
              <span className="mode-tile-label">{tile.label}</span>
              <span className="mode-tile-tag">{tile.tagline}</span>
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
                E-Commerce Link (Optional — Auto-Parse Price)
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
                      <span>Scanning</span>
                    </>
                  ) : (
                    <>
                      <Link2 size={15} />
                      <span>Fetch Price</span>
                    </>
                  )}
                </button>
              </div>

              {parseState.status === 'loading' && (
                <div className="parse-status-banner loading">
                  <Sparkles size={15} />
                  <span>Scanning product link for INR price...</span>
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
                Product Name (Optional)
              </label>
              <input
                id="product-name-input"
                type="text"
                className="text-input"
                style={{ width: '100%' }}
                placeholder="e.g. iPhone 16 Pro, PS5, Sony WH-1000XM5..."
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                maxLength={80}
              />
            </div>

            <div>
              <label htmlFor="product-price-input" className="field-label">
                Product Price in INR *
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
              <span className="preset-label">Popular rides:</span>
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
                  Car / Bike Model
                </label>
                <input
                  id="car-name-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Hyundai Creta SX"
                  value={carName}
                  onChange={(e) => setCarName(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">Payment Mode</span>
                <div className="mini-toggle-group">
                  <button
                    type="button"
                    className={`mini-toggle-btn ${!carCash ? 'active' : ''}`}
                    onClick={() => setCarCash(false)}
                  >
                    4-Yr Loan (20% Down)
                  </button>
                  <button
                    type="button"
                    className={`mini-toggle-btn ${carCash ? 'active' : ''}`}
                    onClick={() => setCarCash(true)}
                  >
                    Full Cash
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="car-price-input" className="field-label">
                On-Road Price in INR *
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
              <span className="preset-label">Presets:</span>
              {[
                { name: '1BHK Starter', price: 4500000 },
                { name: '2BHK Metro Flat', price: 9500000 },
                { name: '3BHK Family Home', price: 18000000 },
                { name: 'Luxury Villa', price: 35000000 },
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
                  Property Label
                </label>
                <input
                  id="home-label-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. 2BHK in Pune / Whitefield"
                  value={homeLabel}
                  onChange={(e) => setHomeLabel(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">Down Payment %</span>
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
                Property Price in INR *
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
              <span className="preset-label">Wedding tiers:</span>
              {[
                { name: 'Court + Party', price: 300000 },
                { name: 'Intimate Shaadi', price: 1000000 },
                { name: 'Big Fat Indian Shaadi', price: 2500000 },
                { name: 'Destination Royal', price: 6000000 },
              ].map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setShaadiStyle(p.name);
                    setShaadiBudgetRaw(formatIndianDigits(String(p.price)));
                    setFormError(null);
                  }}
                >
                  {p.name} ({formatCompactINR(p.price)})
                </button>
              ))}
            </div>

            <div className="two-col-inputs">
              <div>
                <label htmlFor="shaadi-style-input" className="field-label">
                  Wedding Vibe
                </label>
                <input
                  id="shaadi-style-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Udaipur Destination / Banquet"
                  value={shaadiStyle}
                  onChange={(e) => setShaadiStyle(e.target.value)}
                />
              </div>
              <div>
                <span className="field-label">Cost Split</span>
                <div className="mini-toggle-group">
                  <button
                    type="button"
                    className={`mini-toggle-btn ${shaadiSplit ? 'active' : ''}`}
                    onClick={() => setShaadiSplit(true)}
                  >
                    50/50 Split
                  </button>
                  <button
                    type="button"
                    className={`mini-toggle-btn ${!shaadiSplit ? 'active' : ''}`}
                    onClick={() => setShaadiSplit(false)}
                  >
                    Paying Solo
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="shaadi-budget-input" className="field-label">
                Total Wedding Budget in INR *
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
              <span className="field-label">How Long Is Your Planned Break / Job Hunt?</span>
              <div className="mini-toggle-group">
                {[3, 6, 12, 18].map((m) => (
                  <button
                    key={m}
                    id={`quit-months-${m}`}
                    type="button"
                    className={`mini-toggle-btn ${breakMonths === m ? 'active' : ''}`}
                    onClick={() => setBreakMonths(m)}
                  >
                    {m} Months
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="side-income-input" className="field-label">
                Expected Freelance / Side Income During Break (Optional ₹/mo)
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
                    ? `Using your ${formatCompactINR(profile.savings)} liquid savings to calculate true survival runway.`
                    : 'Tip: Click "Edit" above to enter your Current Savings for an exact runway check!'}
                </span>
              </div>
            </div>
          </>
        )}

        {/* MODE 6: START A STARTUP */}
        {mode === 'startup' && (
          <>
            <div className="preset-row" style={{ marginTop: 0 }}>
              <span className="preset-label">Founder presets:</span>
              {[
                { name: 'Micro-SaaS / Side Hustle', seed: 100000, burn: 10000 },
                { name: 'D2C Brand', seed: 500000, burn: 35000 },
                { name: 'Cloud Kitchen / Cafe', seed: 1500000, burn: 80000 },
                { name: 'Tech Startup MVP', seed: 2500000, burn: 120000 },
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
                  Startup / Business Idea
                </label>
                <input
                  id="venture-name-input"
                  type="text"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Specialty Coffee Brand"
                  value={ventureName}
                  onChange={(e) => setVentureName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="biz-burn-input" className="field-label">
                  Monthly Business Burn (₹/mo)
                </label>
                <input
                  id="biz-burn-input"
                  type="text"
                  inputMode="numeric"
                  className="text-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. 35,000"
                  value={bizBurnRaw}
                  onChange={(e) => setBizBurnRaw(formatIndianDigits(e.target.value))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="seed-capital-input" className="field-label">
                Initial Seed Capital Needed in INR *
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
