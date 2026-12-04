import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MapPin } from 'lucide-react';
import type {
  CityProfile,
  DecisionInput,
  DecisionMode,
  DecisionResult,
  DialogueSelection,
  LanguageMode,
  UserFinancialProfile,
} from './types';
import { DEFAULT_CITY_PROFILE, detectCitySilently } from './services/cityDetector';
import { evaluateDecision } from './utils/decisionEngine';
import { pickNextDialogueSelection } from './data/monologueBuilder';
import { LandingPage } from './components/LandingPage';
import { DecisionHubPage } from './components/DecisionHubPage';
import { MonologueStage } from './components/MonologueStage';
import { RealityReceipt } from './components/RealityReceipt';

type AppStep = 'landing' | 'hub' | 'monologue' | 'receipt';

const INITIAL_PROFILE: UserFinancialProfile = {
  income: 0,
  period: 'monthly',
  savings: 0,
  existingMonthlyEmi: 0,
  supportingFamily: false,
};

export function App() {
  const [step, setStep] = useState<AppStep>('landing');
  const [profile, setProfile] = useState<UserFinancialProfile>(INITIAL_PROFILE);
  const [lastMode, setLastMode] = useState<DecisionMode>('product');
  const [language, setLanguage] = useState<LanguageMode>('hinglish');
  const [cityProfile, setCityProfile] = useState<CityProfile>(DEFAULT_CITY_PROFILE);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [dialogueSelection, setDialogueSelection] = useState<DialogueSelection | undefined>(
    undefined
  );
  const [monologueRunId, setMonologueRunId] = useState<number>(0);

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

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'hinglish' ? 'english' : 'hinglish'));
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
    if (computed.productAffordability) {
      setDialogueSelection(pickNextDialogueSelection(computed.productAffordability));
    } else {
      setDialogueSelection(undefined);
    }
    setMonologueRunId((id) => id + 1);
    setResult(computed);
    setStep('monologue');
  };

  const handleMonologueComplete = useCallback(() => {
    setStep('receipt');
  }, []);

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
          aria-label="Go to start"
        >
          <span className="brand-title">LE LU KYA?</span>
          <span className="brand-currency">INR ₹</span>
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
            onClick={handleToggleLanguage}
            aria-label="Switch monologue language"
          >
            {language === 'hinglish' ? 'HINGLISH' : 'ENGLISH'}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <LandingPage
            key="landing"
            initialProfile={profile}
            language={language}
            onSubmit={handleProfileSubmit}
          />
        )}

        {step === 'hub' && (
          <DecisionHubPage
            key="hub"
            profile={profile}
            initialMode={lastMode}
            language={language}
            onBack={() => setStep('landing')}
            onSubmit={handleDecisionSubmit}
          />
        )}

        {step === 'monologue' && result && (
          <MonologueStage
            key={`monologue-${monologueRunId}`}
            result={result}
            language={language}
            selection={dialogueSelection}
            onComplete={handleMonologueComplete}
          />
        )}

        {step === 'receipt' && result && (
          <RealityReceipt
            key="receipt"
            result={result}
            onReplay={() => {
              if (result.productAffordability) {
                setDialogueSelection(pickNextDialogueSelection(result.productAffordability));
              }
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
