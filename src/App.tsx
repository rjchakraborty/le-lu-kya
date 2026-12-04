import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Globe, MapPin } from 'lucide-react';
import type {
  BeatSpeaker,
  CityProfile,
  DecisionInput,
  DecisionMode,
  DecisionResult,
  UserFinancialProfile,
} from './types';
import type { LocaleCode } from './i18n/types';
import {
  applyLocaleTypography,
  getLanguageMeta,
  getLanguagePack,
  getSavedLocale,
  saveLocale,
} from './i18n/registry';
import { getFormCopy } from './i18n/formCopy';
import { DEFAULT_CITY_PROFILE, detectCitySilently } from './services/cityDetector';
import { evaluateDecision } from './utils/decisionEngine';
import { LandingPage } from './components/LandingPage';
import { DecisionHubPage } from './components/DecisionHubPage';
import { MonologueStage } from './components/MonologueStage';
import { RealityReceipt } from './components/RealityReceipt';
import { LanguagePickerModal } from './components/LanguagePickerModal';

type AppStep = 'landing' | 'hub' | 'monologue' | 'receipt';

const INITIAL_PROFILE: UserFinancialProfile = {
  income: 0,
  period: 'monthly',
  savings: 0,
  existingMonthlyEmi: 0,
  supportingFamily: false,
};

export function App() {
  const savedLocale = getSavedLocale();
  const [locale, setLocale] = useState<LocaleCode>(savedLocale ?? 'en');
  const [showLangPicker, setShowLangPicker] = useState<boolean>(savedLocale === null);
  const [hasChosenOnce, setHasChosenOnce] = useState<boolean>(savedLocale !== null);

  const [step, setStep] = useState<AppStep>('landing');
  const [profile, setProfile] = useState<UserFinancialProfile>(INITIAL_PROFILE);
  const [lastMode, setLastMode] = useState<DecisionMode>('product');
  const [cityProfile, setCityProfile] = useState<CityProfile>(DEFAULT_CITY_PROFILE);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [verdictSpeaker, setVerdictSpeaker] = useState<BeatSpeaker | undefined>(undefined);
  const [verdictSpeakerLocale, setVerdictSpeakerLocale] = useState<LocaleCode | undefined>(undefined);
  const [monologueRunId, setMonologueRunId] = useState<number>(0);

  const pack = getLanguagePack(locale);
  const formCopy = getFormCopy(locale);

  // Apply regional Noto Sans typography whenever locale changes
  useEffect(() => {
    applyLocaleTypography(getLanguageMeta(locale));
  }, [locale]);

  // Silently detect user's Indian city in the background via IP geolocation (zero popups)
  useEffect(() => {
    let active = true;
    detectCitySilently().then((detected) => {
      if (active) setCityProfile(detected);
    });
    return () => {
      active = false;
    };
  }, []);

  // Ensure every page transition starts cleanly at the top of the viewport
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [step]);

  const handleSelectLocale = (next: LocaleCode) => {
    setLocale(next);
    saveLocale(next);
    setHasChosenOnce(true);
    setShowLangPicker(false);
  };

  const handleProfileSubmit = (nextProfile: UserFinancialProfile) => {
    setProfile(nextProfile);
    setStep('hub');
  };

  const handleDecisionSubmit = (input: DecisionInput) => {
    setLastMode(input.mode);
    const computed = evaluateDecision({
      profile,
      cityProfile,
      input,
    });
    setVerdictSpeaker(undefined);
    setVerdictSpeakerLocale(undefined);
    setMonologueRunId((id) => id + 1);
    setResult(computed);
    setStep('monologue');
  };

  const handleMonologueComplete = useCallback(
    (speaker?: BeatSpeaker) => {
      setVerdictSpeaker(speaker);
      setVerdictSpeakerLocale(locale);
      setStep('receipt');
    },
    [locale]
  );

  const handleBrandClick = () => {
    setStep('landing');
  };

  return (
    <div className="app-shell">
      <div className="film-grain" aria-hidden="true" />
      <div className="cinema-vignette" aria-hidden="true" />

      <header className="top-bar">
        <button
          id="brand-home-btn"
          type="button"
          className="brand-mark"
          onClick={handleBrandClick}
          aria-label={formCopy.ariaHome}
        >
          <span className="brand-title">LE LU KYA?</span>
          <span className="brand-currency">{pack.ui.brandTagline}</span>
        </button>

        <div className="top-controls">
          {cityProfile.detected && (
            <div className="city-indicator" title={`Detected Tier ${cityProfile.tier} city`}>
              <MapPin size={12} />
              <span>{cityProfile.city}</span>
            </div>
          )}

          <button
            id="language-toggle-btn"
            type="button"
            className="icon-toggle active"
            onClick={() => setShowLangPicker(true)}
            aria-label={formCopy.ariaChangeLang}
          >
            <Globe size={13} />
            <span>{pack.meta.shortCode}</span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showLangPicker && (
          <LanguagePickerModal
            currentLocale={locale}
            dismissible={hasChosenOnce}
            onSelect={handleSelectLocale}
            onClose={() => setShowLangPicker(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <LandingPage
            key="landing"
            initialProfile={profile}
            locale={locale}
            ui={pack.ui}
            onSubmit={handleProfileSubmit}
          />
        )}

        {step === 'hub' && (
          <DecisionHubPage
            key="hub"
            profile={profile}
            initialMode={lastMode}
            locale={locale}
            ui={pack.ui}
            onBack={() => setStep('landing')}
            onSubmit={handleDecisionSubmit}
          />
        )}

        {step === 'monologue' && result && (
          <MonologueStage
            key={`monologue-${monologueRunId}`}
            result={result}
            pack={pack}
            onComplete={handleMonologueComplete}
          />
        )}

        {step === 'receipt' && result && (
          <RealityReceipt
            key="receipt"
            result={result}
            pack={pack}
            verdictSpeaker={verdictSpeaker}
            verdictSpeakerLocale={verdictSpeakerLocale}
            onReplay={() => {
              setMonologueRunId((id) => id + 1);
              setStep('monologue');
            }}
            onCheckAnother={() => setStep('hub')}
            onStartOver={() => setStep('landing')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
