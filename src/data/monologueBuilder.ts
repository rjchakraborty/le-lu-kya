import type {
  AffordabilityResult,
  KineticWord,
  LanguageMode,
  MonologueBeat,
  RadioClipSpec,
} from '../types';
import { formatCompactINR, formatINR } from '../utils/formatters';

function tokenize(
  sentence: string,
  highlights: Record<string, KineticWord['highlight']> = {}
): KineticWord[] {
  return sentence.split(/\s+/).map((raw) => {
    const clean = raw.replace(/[^a-zA-Z0-9₹%]/g, '').toLowerCase();
    for (const [key, hl] of Object.entries(highlights)) {
      if (clean === key.toLowerCase() || raw.toLowerCase().includes(key.toLowerCase())) {
        return { text: raw, highlight: hl };
      }
    }
    return { text: raw };
  });
}

function selectPriceClip(price: number, lang: LanguageMode): RadioClipSpec {
  const prefix = lang === 'english' ? 'en' : 'hi';
  if (price >= 1000000) {
    return {
      id: `${prefix}_price_crore`,
      persona: 'cricket-box',
      station: 'SPORTS LIVE // COMMENTARY',
      freq: '91.1 FM',
    };
  }
  if (price >= 75000) {
    return {
      id: `${prefix}_price_lakh`,
      persona: 'bollywood-drama',
      station: 'CH 04 // BOLLYWOOD DRAMA',
      freq: '101.4 FM',
    };
  }
  if (price >= 10000) {
    return {
      id: `${prefix}_price_mid`,
      persona: lang === 'english' ? 'cricket-box' : 'breaking-news',
      station: lang === 'english' ? 'SPORTS LIVE // COMMENTARY' : '98.3 FM // BREAKING NEWS',
      freq: lang === 'english' ? '91.1 FM' : '98.3 FM',
    };
  }
  return {
    id: `${prefix}_price_small`,
    persona: 'radio-rj',
    station: 'LATE NIGHT RJ',
    freq: '104.8 FM',
  };
}

function selectDaysClip(workDays: number, lang: LanguageMode): RadioClipSpec {
  const prefix = lang === 'english' ? 'en' : 'hi';
  if (workDays <= 4) {
    return {
      id: `${prefix}_days_low`,
      persona: 'radio-rj',
      station: 'LATE NIGHT RJ',
      freq: '104.8 FM',
    };
  }
  if (workDays <= 15) {
    return {
      id: `${prefix}_days_mid`,
      persona: 'cricket-box',
      station: 'SPORTS LIVE // COMMENTARY',
      freq: '91.1 FM',
    };
  }
  return {
    id: `${prefix}_days_high`,
    persona: 'bollywood-drama',
    station: 'CH 04 // BOLLYWOOD DRAMA',
    freq: '101.4 FM',
  };
}

function selectVerdictClip(verdict: AffordabilityResult['verdict'], lang: LanguageMode): RadioClipSpec {
  const prefix = lang === 'english' ? 'en' : 'hi';
  if (verdict === 'easy') {
    return {
      id: `${prefix}_verdict_easy`,
      persona: 'bollywood-drama',
      station: 'CH 04 // BOLLYWOOD DRAMA',
      freq: '101.4 FM',
    };
  }
  if (verdict === 'stretch') {
    return {
      id: `${prefix}_verdict_stretch`,
      persona: 'radio-rj',
      station: 'LATE NIGHT RJ',
      freq: '104.8 FM',
    };
  }
  if (verdict === 'risky') {
    return {
      id: `${prefix}_verdict_risky`,
      persona: 'finance-shark',
      station: 'PODCAST // SHARK REALITY',
      freq: '107.2 FM',
    };
  }
  return {
    id: `${prefix}_verdict_disaster`,
    persona: 'papa-mode',
    station: 'CALLING // PAPA MODE',
    freq: '93.5 FM',
  };
}

export function buildFilmyMonologue(
  result: AffordabilityResult,
  language: LanguageMode
): MonologueBeat[] {
  const priceDisplay = formatINR(result.productPrice);
  const sipDisplay = formatCompactINR(result.sip5YearValue);
  const cityLabel = result.cityProfile.detected ? result.cityProfile.city : 'India';
  const days = result.workDaysRequired;
  const daysLabel = days === 1 ? '1 DAY' : `${days} DAYS`;
  const surplusPct = result.surplusPercent;
  const shortProduct =
    result.productName.length > 26
      ? `${result.productName.slice(0, 26).trim()}...`
      : result.productName;

  const isEn = language === 'english';
  const prefix = isEn ? 'en' : 'hi';
  const isAffordable = result.canAfford;

  // Scene 1 stitches TWO different stations back-to-back like Bumblebee!
  const introStopClip: RadioClipSpec = isEn
    ? {
        id: 'en_intro_stop',
        persona: 'breaking-news',
        station: 'BREAKING NEWS',
        freq: '98.3 FM',
      }
    : {
        id: 'hi_intro_stop',
        persona: 'papa-mode',
        station: 'CALLING // PAPA MODE',
        freq: '93.5 FM',
      };

  const priceClip = selectPriceClip(result.productPrice, language);
  const inflationClip: RadioClipSpec = {
    id: `${prefix}_inflation`,
    persona: 'breaking-news',
    station: 'BREAKING NEWS',
    freq: '98.3 FM',
  };
  const daysClip = selectDaysClip(days, language);
  const surplusClip: RadioClipSpec = isAffordable
    ? {
        id: `${prefix}_surplus_ok`,
        persona: 'finance-shark',
        station: 'PODCAST // SHARK REALITY',
        freq: '107.2 FM',
      }
    : {
        id: `${prefix}_surplus_bad`,
        persona: 'papa-mode',
        station: 'CALLING // PAPA MODE',
        freq: '93.5 FM',
      };
  const sipClip: RadioClipSpec = {
    id: `${prefix}_sip_dream`,
    persona: 'finance-shark',
    station: 'PODCAST // SHARK REALITY',
    freq: '107.2 FM',
  };
  const verdictClip = selectVerdictClip(result.verdict, language);

  const beats: MonologueBeat[] = [
    {
      id: 'intro',
      kicker: isEn ? 'SCENE 01 // BEFORE YOU HIT BUY' : 'SCENE 01 // BUY NOW SE PEHLE',
      words: tokenize(
        isEn
          ? `HOLD EVERYTHING! ${priceDisplay} FOR ${shortProduct.toUpperCase()}?`
          : `RUK JA BHAI! ${priceDisplay} KA ${shortProduct.toUpperCase()}?`,
        {
          ruk: 'crimson',
          hold: 'crimson',
          [priceDisplay]: 'box-gold',
        }
      ),
      clips: [introStopClip, priceClip],
      cameraEffect: 'slam',
      sfx: 'boom',
      minDurationMs: 2200,
    },
    {
      id: 'city-inflation',
      kicker: `SCENE 02 // ${cityLabel.toUpperCase()} + 5.5% INFLATION`,
      words: tokenize(
        isEn
          ? `LIVING IN ${cityLabel.toUpperCase()} WITH 5.5% INFLATION IS ALREADY TAXING YOUR WALLET.`
          : `${cityLabel.toUpperCase()} KA KHARCHA AUR 5.5% MEHANGAI TERA PURSE CHUS RAHE HAIN.`,
        {
          [cityLabel]: 'gold',
          '5.5%': 'crimson',
          mehangai: 'crimson',
          inflation: 'crimson',
        }
      ),
      clips: [inflationClip],
      cameraEffect: 'pan-up',
      sfx: 'whoosh',
      minDurationMs: 2200,
    },
    {
      id: 'work-days',
      kicker: isEn ? 'SCENE 03 // THE REAL PRICE TAG' : 'SCENE 03 // PASINE KI KEEMAT',
      statCallout: {
        text: `${daysLabel} OF WORK`,
        tone: days > 12 ? 'crimson' : days > 4 ? 'gold' : 'emerald',
      },
      words: tokenize(
        isEn
          ? `YOU ARE TRADING ${days} WORKING DAYS FOR THIS ONE CLICK!`
          : `IS EK CLICK KE LIYE TUJHE ${days} DIN KAAM KARNA PADEGA!`,
        {
          [String(days)]: days > 12 ? 'box-crimson' : 'box-gold',
          din: 'gold',
          trading: 'gold',
        }
      ),
      clips: [daysClip],
      cameraEffect: days > 12 ? 'shake' : 'zoom-in',
      sfx: days > 12 ? 'siren' : 'riser',
      minDurationMs: 2200,
    },
    {
      id: 'surplus',
      kicker: 'SCENE 04 // MONTHLY SURPLUS CHECK',
      statCallout: {
        text: `${surplusPct}% OF SURPLUS`,
        tone: isAffordable ? 'emerald' : 'crimson',
      },
      words: tokenize(
        isEn
          ? isAffordable
            ? `THIS TAKES JUST ${surplusPct}% OF YOUR MONTHLY DISPOSABLE SURPLUS.`
            : `THIS WIPES OUT ${surplusPct}% OF YOUR MONTHLY DISPOSABLE SURPLUS!`
          : isAffordable
            ? `TERE MAHINE KE BACHAT KA SIRF ${surplusPct}% JAYEGA.`
            : `TERE MAHINE KE BACHAT KA ${surplusPct}% SIDHA SWAAHA!`,
        {
          [`${surplusPct}%`]: isAffordable ? 'emerald' : 'crimson',
          swaaha: 'box-crimson',
          wipes: 'box-crimson',
          sirf: 'emerald',
          just: 'emerald',
        }
      ),
      clips: [surplusClip],
      cameraEffect: isAffordable ? 'zoom-in' : 'shake',
      sfx: isAffordable ? 'cash' : 'boom',
      minDurationMs: 2200,
    },
    {
      id: 'opportunity',
      kicker: isEn ? 'SCENE 05 // 5-YEAR ALTERNATE ENDING' : 'SCENE 05 // 5 SAAL BAAD KA SAPNA',
      statCallout: {
        text: `${sipDisplay} IN 5 YRS`,
        tone: 'gold',
      },
      words: tokenize(
        isEn
          ? `INVESTED AT 12%, THIS SAME MONEY BECOMES ${sipDisplay} IN 5 YEARS.`
          : `YAHI PAISA 12% SIP MEIN 5 SAAL BAAD ${sipDisplay} BAN SAKTA THA.`,
        {
          '12%': 'gold',
          [sipDisplay]: 'box-gold',
        }
      ),
      clips: [sipClip],
      cameraEffect: 'pan-up',
      sfx: 'whoosh',
      minDurationMs: 2200,
    },
  ];

  // Final climax beat
  const verdictMeta: Record<
    AffordabilityResult['verdict'],
    {
      kicker: string;
      stat: string;
      tone: 'emerald' | 'gold' | 'crimson';
      line: string;
      hl: Record<string, KineticWord['highlight']>;
      sfx: MonologueBeat['sfx'];
    }
  > = {
    easy: {
      kicker: isEn ? 'FINAL VERDICT // BLOCKBUSTER GREENLIGHT' : 'FINAL VERDICT // PICTURE HIT HAI',
      stat: isEn ? 'GO FOR IT!' : 'HAAN BHAI, LE LE!',
      tone: 'emerald',
      line: isEn
        ? 'YOU EARNED THIS. BUY IT WITH ZERO GUILT AND ENJOY THE UPGRADE!'
        : 'JA SIMRAN JA, JEE LE APNI ZINDAGI! TU AFFORD KAR SAKTA HAI!',
      hl: { simran: 'gold', afford: 'emerald', earned: 'gold', zero: 'emerald' },
      sfx: 'cash',
    },
    stretch: {
      kicker: isEn ? 'FINAL VERDICT // THINK TWICE' : 'FINAL VERDICT // INTERVAL TWIST',
      stat: isEn ? 'WAIT 48 HOURS' : 'SOCH LE EK BAAR!',
      tone: 'gold',
      line: isEn
        ? 'YOU CAN BUY IT, BUT YOUR SAVINGS WILL FEEL THE BRUISE ALL MONTH.'
        : 'LE TOH SAKTA HAI, PAR MAHINE KE END MEIN MAGGI KHANI PADEGI!',
      hl: { maggi: 'box-gold', bruise: 'box-gold', savings: 'gold' },
      sfx: 'stamp',
    },
    risky: {
      kicker: isEn ? 'FINAL VERDICT // DANGER ZONE' : 'FINAL VERDICT // RED ALERT',
      stat: isEn ? 'WALK AWAY!' : 'MAT KAR LALA!',
      tone: 'crimson',
      line: isEn
        ? 'DO NOT FALL FOR NO-COST EMI. CLOSE THE TAB AND PROTECT YOUR PEACE!'
        : 'YE SAB DOGLAPAN HAI! NO-COST EMI KE JAAL MEIN MAT PHAS!',
      hl: { emi: 'box-crimson', doglapan: 'box-gold', close: 'gold' },
      sfx: 'stamp',
    },
    disaster: {
      kicker: isEn ? 'FINAL VERDICT // HARD PASS' : 'FINAL VERDICT // GAME OVER',
      stat: isEn ? 'NOT TODAY!' : 'AUKAAT KE BAHAR!',
      tone: 'crimson',
      line: isEn
        ? 'FINANCIAL SELF-SABOTAGE. WISHLIST IT AND LEVEL UP FIRST!'
        : 'AUKAAT KE BAHAR HAI! TAB BAND KAR AUR CHUP CHAAP SO JA!',
      hl: { 'self-sabotage.': 'box-crimson', band: 'box-crimson', wishlist: 'gold' },
      sfx: 'stamp',
    },
  };

  const vm = verdictMeta[result.verdict];
  beats.push({
    id: 'verdict',
    kicker: vm.kicker,
    statCallout: { text: vm.stat, tone: vm.tone },
    words: tokenize(vm.line, vm.hl),
    clips: [verdictClip],
    cameraEffect: 'verdict-stamp',
    sfx: vm.sfx,
    minDurationMs: 2600,
  });

  return beats;
}
