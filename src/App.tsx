import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MapPin, Volume2, VolumeX } from 'lucide-react';
import type {
  AffordabilityResult,
  CityProfile,
  DialogueSelection,
  IncomePeriod,
  LanguageMode,
} from './types';
import { DEFAULT_CITY_PROFILE, detectCitySilently } from './services/cityDetector';
import { calculateAffordability } from './utils/affordability';
import { pickNextDialogueSelection } from './data/monologueBuilder';
import { filmyAudio } from './services/filmyAudio';
import { LandingPage } from './components/LandingPage';
import { PurchasePage } from './components/PurchasePage';
import { MonologueStage } from './components/MonologueStage';
import { RealityReceipt } from './components/RealityReceipt';

type AppStep = 'landing' | 'purchase' | 'monologue' | 'receipt';

export function App() {
  const [step, setStep] = useState<AppStep>('landing');
  const [income, setIncome] = useState<number>(0);
  const [period, setPeriod] = useState<IncomePeriod>('monthly');
  const [language, setLanguage] = useState<LanguageMode>('hinglish');
  const [muted, setMuted] = useState<boolean>(false);
  const [cityProfile, setCityProfile] = useState<CityProfile>(DEFAULT_CITY_PROFILE);
  const [result, setResult] = useState<AffordabilityResult | null>(null);
  const [dialogueSelection, setDialogueSelection] = useState<DialogueSelection | undefined>(
    undefined
  );
  const [monologueRunId, setMonologueRunId] = useState<number>(0);

  // Silently detect user's Indian city in the background via IP geolocation (zero popups)
  useEffect(() => {
    let active = true;
    detectCitySilently().then((profile) => {
      if (active) setCityProfile(profile);
    });
    return () => {
      active = false;
    };
  }, []);

  // Ensure every page transition starts cleanly at the top of the viewport
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [step]);

  const handleToggleMute = () => {
    const next = !muted;
    if (!next) {
      filmyAudio.unlock();
    }
    setMuted(next);
    filmyAudio.setMuted(next);
  };

  const handleToggleLanguage = () => {
    filmyAudio.unlock();
    setLanguage((prev) => (prev === 'hinglish' ? 'english' : 'hinglish'));
  };

  const handleIncomeSubmit = (nextIncome: number, nextPeriod: IncomePeriod) => {
    filmyAudio.unlock();
    setIncome(nextIncome);
    setPeriod(nextPeriod);
    setStep('purchase');
  };

  const handlePurchaseSubmit = (productName: string, productPrice: number) => {
    filmyAudio.unlock();
    const computed = calculateAffordability({
      incomeInput: income,
      incomePeriod: period,
      productPrice,
      productName,
      cityProfile,
    });
    setDialogueSelection(pickNextDialogueSelection(computed));
    setMonologueRunId((id) => id + 1);
    setResult(computed);
    setStep('monologue');
  };

  const handleMonologueComplete = useCallback(() => {
    setStep('receipt');
  }, []);

  const handleBrandClick = () => {
    filmyAudio.stopSpeech();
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

          <button
            id="audio-toggle-btn"
            type="button"
            className={`icon-toggle ${!muted ? 'active' : ''}`}
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute filmy voice and SFX' : 'Mute filmy voice and SFX'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span>{muted ? 'MUTED' : 'SOUND'}</span>
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <LandingPage
            key="landing"
            initialIncome={income}
            initialPeriod={period}
            language={language}
            onSubmit={handleIncomeSubmit}
          />
        )}

        {step === 'purchase' && (
          <PurchasePage
            key="purchase"
            income={income}
            period={period}
            language={language}
            onBack={() => setStep('landing')}
            onSubmit={handlePurchaseSubmit}
          />
        )}

        {step === 'monologue' && result && (
          <MonologueStage
            key={`monologue-${monologueRunId}`}
            result={result}
            language={language}
            muted={muted}
            selection={dialogueSelection}
            onComplete={handleMonologueComplete}
          />
        )}

        {step === 'receipt' && result && (
          <RealityReceipt
            key="receipt"
            result={result}
            onReplay={() => {
              filmyAudio.unlock();
              setDialogueSelection(pickNextDialogueSelection(result));
              setMonologueRunId((id) => id + 1);
              setStep('monologue');
            }}
            onCheckAnother={() => setStep('purchase')}
            onStartOver={() => setStep('landing')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
