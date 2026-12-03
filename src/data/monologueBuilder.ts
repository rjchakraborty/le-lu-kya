import type { AffordabilityResult, KineticWord, LanguageMode, MonologueBeat } from '../types';
import { formatCompactINR, formatINR, spokenINR } from '../utils/formatters.ts';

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

function sanitizeProductForSpeech(raw: string, maxLen = 26): string {
  const cleaned = raw
    .replace(/[|—–/\\]+/g, ' ')
    .replace(/\.{2,}/g, ' ')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'this item';
  if (cleaned.length <= maxLen) return cleaned;

  const words = cleaned.split(' ');
  let out = '';
  for (const word of words) {
    const candidate = out ? `${out} ${word}` : word;
    if (candidate.length > maxLen) {
      if (!out) {
        return word.slice(0, maxLen);
      }
      break;
    }
    out = candidate;
  }
  return out || cleaned.slice(0, maxLen).trim();
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function buildFilmyMonologue(
  result: AffordabilityResult,
  language: LanguageMode
): MonologueBeat[] {
  const priceDisplay = formatINR(result.productPrice);
  const priceSpoken = spokenINR(result.productPrice);
  const sipDisplay = formatCompactINR(result.sip5YearValue);
  const sipSpoken = spokenINR(result.sip5YearValue);
  const cityLabel = result.cityProfile.detected ? result.cityProfile.city : 'India';
  const days = result.workDaysRequired;
  const daysLabel = days === 1 ? '1 DAY' : `${days} DAYS`;
  const surplusPct = result.surplusPercent;
  const spokenProduct = sanitizeProductForSpeech(result.productName, 26);
  const shortProduct =
    result.productName.length > 26 ? `${spokenProduct}...` : result.productName.trim() || spokenProduct;

  const isEn = language === 'english';
  const isAffordable = result.canAfford;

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
      // Spoken text matches visible subtitle word-for-word (with clean product name)
      spokenText: isEn
        ? `Hold everything! ${priceSpoken} for ${spokenProduct}?`
        : `Ruk ja bhai! ${priceSpoken} ka ${spokenProduct}?`,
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
          : `${cityLabel.toUpperCase()} KA KHARCHA AUR 5.5% INFLATION TERA PURSE CHUS RAHE HAIN.`,
        {
          [cityLabel]: 'gold',
          '5.5%': 'crimson',
          inflation: 'crimson',
        }
      ),
      spokenText: isEn
        ? `Living in ${cityLabel} with 5.5 percent inflation is already taxing your wallet.`
        : `${cityLabel} ka kharcha aur 5.5 percent inflation tera purse choos rahe hain.`,
      cameraEffect: 'pan-up',
      sfx: 'whoosh',
      minDurationMs: 2600,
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
      spokenText: isEn
        ? `You are trading ${days} working days for this one click!`
        : `Is ek click ke liye tujhe ${days} din kaam karna padega!`,
      cameraEffect: days > 12 ? 'shake' : 'zoom-in',
      sfx: days > 12 ? 'boom' : 'whoosh',
      minDurationMs: 2500,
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
      spokenText: isEn
        ? isAffordable
          ? `This takes just ${surplusPct} percent of your monthly disposable surplus.`
          : `This wipes out ${surplusPct} percent of your monthly disposable surplus!`
        : isAffordable
          ? `Tere mahine ke bachat ka sirf ${surplusPct} percent jayega.`
          : `Tere mahine ke bachat ka ${surplusPct} percent sidha swaaha!`,
      cameraEffect: isAffordable ? 'zoom-in' : 'shake',
      sfx: isAffordable ? 'cash' : 'boom',
      minDurationMs: 2600,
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
      spokenText: isEn
        ? `Invested at 12 percent, this same money becomes ${sipSpoken} in 5 years.`
        : `Yahi paisa 12 percent S I P mein 5 saal baad ${sipSpoken} ban sakta tha.`,
      cameraEffect: 'pan-up',
      sfx: 'whoosh',
      minDurationMs: 2700,
    },
  ];

  // Final verdict climax beat — exact match between text & voice, with spokenPrefixWords offset
  if (result.verdict === 'easy') {
    const prefix = isEn ? 'Go for it!' : 'Haan bhai, le le!';
    beats.push({
      id: 'verdict',
      kicker: isEn ? 'FINAL VERDICT // GREENLIGHT' : 'FINAL VERDICT // PICTURE HIT HAI',
      statCallout: { text: isEn ? 'GO FOR IT!' : 'HAAN BHAI, LE LE!', tone: 'emerald' },
      words: tokenize(
        isEn
          ? 'YOU EARNED THIS. BUY IT WITH ZERO GUILT!'
          : 'JA SIMRAN JA, JEE LE APNI ZINDAGI! TU AFFORD KAR SAKTA HAI!',
        { simran: 'gold', afford: 'emerald', earned: 'gold', zero: 'emerald' }
      ),
      spokenText: isEn
        ? `${prefix} You earned this. Buy it with zero guilt!`
        : `${prefix} Ja Simran ja, jee le apni zindagi! Tu afford kar sakta hai!`,
      spokenPrefixWords: countWords(prefix),
      cameraEffect: 'verdict-stamp',
      sfx: 'cash',
      minDurationMs: 2800,
    });
  } else if (result.verdict === 'stretch') {
    const prefix = isEn ? 'Wait 48 hours!' : 'Soch le ek baar!';
    beats.push({
      id: 'verdict',
      kicker: isEn ? 'FINAL VERDICT // THINK TWICE' : 'FINAL VERDICT // INTERVAL TWIST',
      statCallout: { text: isEn ? 'WAIT 48 HOURS' : 'SOCH LE EK BAAR!', tone: 'gold' },
      words: tokenize(
        isEn
          ? 'YOU CAN BUY IT, BUT YOUR SAVINGS WILL FEEL THE BRUISE.'
          : 'LE TOH SAKTA HAI, PAR MAHINE KE END MEIN MAGGI KHANI PADEGI!',
        { maggi: 'box-gold', bruise: 'box-gold', savings: 'gold' }
      ),
      spokenText: isEn
        ? `${prefix} You can buy it, but your savings will feel the bruise.`
        : `${prefix} Le toh sakta hai, par mahine ke end mein Maggi khani padegi!`,
      spokenPrefixWords: countWords(prefix),
      cameraEffect: 'verdict-stamp',
      sfx: 'stamp',
      minDurationMs: 2900,
    });
  } else if (result.verdict === 'risky') {
    const prefix = isEn ? 'Walk away!' : 'Mat kar lala!';
    beats.push({
      id: 'verdict',
      kicker: isEn ? 'FINAL VERDICT // DANGER ZONE' : 'FINAL VERDICT // RED ALERT',
      statCallout: { text: isEn ? 'WALK AWAY!' : 'MAT KAR LALA!', tone: 'crimson' },
      words: tokenize(
        isEn
          ? 'DO NOT FALL FOR NO-COST EMI. CLOSE THE TAB!'
          : 'NO-COST EMI KE JAAL MEIN MAT PHAS! TAB BAND KAR AUR SO JA!',
        { emi: 'box-crimson', close: 'gold', band: 'gold' }
      ),
      spokenText: isEn
        ? `${prefix} Do not fall for no-cost E M I. Close the tab!`
        : `${prefix} No-cost E M I ke jaal mein mat phas! Tab band kar aur so ja!`,
      spokenPrefixWords: countWords(prefix),
      cameraEffect: 'verdict-stamp',
      sfx: 'stamp',
      minDurationMs: 3000,
    });
  } else {
    const prefix = isEn ? 'Not today!' : 'Aukaat ke bahar!';
    beats.push({
      id: 'verdict',
      kicker: isEn ? 'FINAL VERDICT // HARD PASS' : 'FINAL VERDICT // GAME OVER',
      statCallout: { text: isEn ? 'NOT TODAY!' : 'AUKAAT KE BAHAR!', tone: 'crimson' },
      words: tokenize(
        isEn
          ? 'FINANCIAL SELF-SABOTAGE. WISHLIST IT AND LEVEL UP FIRST!'
          : 'YE KHARIDA TOH BANK BALANCE BOLEGA: MUJHE GHAR JANA HAI!',
        { 'self-sabotage.': 'box-crimson', ghar: 'box-crimson', wishlist: 'gold' }
      ),
      spokenText: isEn
        ? `${prefix} Financial self-sabotage. Wishlist it and level up first!`
        : `${prefix} Ye kharida toh bank balance bolega, mujhe ghar jana hai!`,
      spokenPrefixWords: countWords(prefix),
      cameraEffect: 'verdict-stamp',
      sfx: 'stamp',
      minDurationMs: 3100,
    });
  }

  return beats;
}
