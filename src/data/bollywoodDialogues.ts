import type { BeatSlotKey, KineticWord } from '../types';
import { EXTRA_BOLLYWOOD_DIALOGUES } from './bollywoodDialoguesExtra.ts';

export interface DialogueContext {
  priceDisplay: string;
  priceSpoken: string;
  sipDisplay: string;
  sipSpoken: string;
  cityLabel: string;
  days: number;
  daysLabel: string;
  surplusPct: number;
  shortProduct: string;
  spokenProduct: string;
  isAffordable: boolean;
}

export interface LocalizedDialogue {
  kicker: string;
  spokenPrefix?: string;
  statText?: string;
  displayText: string;
  spokenText: string;
  highlights: Record<string, KineticWord['highlight']>;
}

export interface BollywoodDialogueTemplate {
  id: string;
  slot: BeatSlotKey;
  film: string;
  year: number;
  hinglish: (ctx: DialogueContext) => LocalizedDialogue;
  english: (ctx: DialogueContext) => LocalizedDialogue;
  minDurationMs?: number;
}

export const ALL_BEAT_SLOTS: readonly BeatSlotKey[] = [
  'intro',
  'city-inflation',
  'work-days',
  'surplus:affordable',
  'surplus:unaffordable',
  'opportunity',
  'verdict:easy',
  'verdict:stretch',
  'verdict:risky',
  'verdict:disaster',
] as const;

const BASE_BOLLYWOOD_DIALOGUES: Record<BeatSlotKey, readonly BollywoodDialogueTemplate[]> = {
  // =========================================================================
  // BEAT 1: INTRO — Price Shock (6 variants, 6 distinct films)
  // =========================================================================
  intro: [
    {
      id: 'intro-sholay-sambha',
      slot: 'intro',
      film: 'Sholay',
      year: 1975,
      minDurationMs: 2400,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // BUY NOW SE PEHLE',
        displayText: `ARRE OH SAMBHA! ${ctx.shortProduct.toUpperCase()} KE LIYE ${ctx.priceDisplay}? KITNA PAISA THA?!`,
        spokenText: `Arre oh Sambha! ${ctx.spokenProduct} ke liye ${ctx.priceSpoken}? Kitna paisa tha?!`,
        highlights: {
          sambha: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
          paisa: 'gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // BEFORE YOU HIT BUY',
        displayText: `HEY SAMBHA! ${ctx.priceDisplay} FOR ${ctx.shortProduct.toUpperCase()}? HOW MUCH MONEY WAS THAT?!`,
        spokenText: `Hey Sambha! ${ctx.priceSpoken} for ${ctx.spokenProduct}? How much money was that?!`,
        highlights: {
          sambha: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
          money: 'gold',
        },
      }),
    },
    {
      id: 'intro-hera-pheri-baburao',
      slot: 'intro',
      film: 'Hera Pheri',
      year: 2000,
      minDurationMs: 2400,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // BABURAO SHOCK',
        displayText: `UTHA LE RE BABA! ${ctx.priceDisplay} KA ${ctx.shortProduct.toUpperCase()} DEKH KE CHAKKAR AA GAYA!`,
        spokenText: `Utha le re baba! ${ctx.priceSpoken} ka ${ctx.spokenProduct} dekh ke chakkar aa gaya!`,
        highlights: {
          utha: 'crimson',
          baba: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // TOTAL PRICE SHOCK',
        displayText: `TAKE ME AWAY NOW! ${ctx.priceDisplay} FOR ${ctx.shortProduct.toUpperCase()} JUST MADE ME DIZZY!`,
        spokenText: `Take me away now! ${ctx.priceSpoken} for ${ctx.spokenProduct} just made me dizzy!`,
        highlights: {
          dizzy: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'intro-deewaar-mere-paas',
      slot: 'intro',
      film: 'Deewaar',
      year: 1975,
      minDurationMs: 2500,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // BILLIONAIRE ENERGY?',
        displayText: `MERE PAAS GAADI HAI, BANGLA HAI, PAR ${ctx.priceDisplay} KA ${ctx.shortProduct.toUpperCase()} RUK JA!`,
        spokenText: `Mere paas gaadi hai, bangla hai, par ${ctx.priceSpoken} ka ${ctx.spokenProduct} ruk ja!`,
        highlights: {
          gaadi: 'gold',
          [ctx.priceDisplay]: 'box-gold',
          ruk: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // REALITY CHECK',
        displayText: `YOU HAVE STYLE AND SWAG, BUT STOP BEFORE DROPPING ${ctx.priceDisplay} ON ${ctx.shortProduct.toUpperCase()}!`,
        spokenText: `You have style and swag, but stop before dropping ${ctx.priceSpoken} on ${ctx.spokenProduct}!`,
        highlights: {
          stop: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'intro-3idiots-all-is-well',
      slot: 'intro',
      film: '3 Idiots',
      year: 2009,
      minDurationMs: 2400,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // DIL KO SAMJHAO',
        displayText: `ALL IS WELL BOLNE SE ${ctx.priceDisplay} KA ${ctx.shortProduct.toUpperCase()} SASTA NAHI HOGA BHAI!`,
        spokenText: `All is well bolne se ${ctx.priceSpoken} ka ${ctx.spokenProduct} sasta nahi hoga bhai!`,
        highlights: {
          well: 'gold',
          [ctx.priceDisplay]: 'box-gold',
          sasta: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // HEART VS WALLET',
        displayText: `CHANTING ALL IS WELL WON'T MAKE ${ctx.priceDisplay} FOR ${ctx.shortProduct.toUpperCase()} ANY CHEAPER!`,
        spokenText: `Chanting all is well won't make ${ctx.priceSpoken} for ${ctx.spokenProduct} any cheaper!`,
        highlights: {
          well: 'gold',
          [ctx.priceDisplay]: 'box-gold',
          cheaper: 'crimson',
        },
      }),
    },
    {
      id: 'intro-k3g-kaun-hai',
      slot: 'intro',
      film: 'Kabhi Khushi Kabhie Gham',
      year: 2001,
      minDurationMs: 2400,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // POO APPROVAL CHECK',
        displayText: `KAUN HAI YE JISNE ${ctx.priceDisplay} KA ${ctx.shortProduct.toUpperCase()} CART MEIN DALA?!`,
        spokenText: `Kaun hai ye jisne ${ctx.priceSpoken} ka ${ctx.spokenProduct} cart mein dala?!`,
        highlights: {
          kaun: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
          cart: 'gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // CART AUDIT',
        displayText: `WHO DARED TO DROP ${ctx.priceDisplay} FOR ${ctx.shortProduct.toUpperCase()} INTO THE CART?!`,
        spokenText: `Who dared to drop ${ctx.priceSpoken} for ${ctx.spokenProduct} into the cart?!`,
        highlights: {
          dared: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
          cart: 'gold',
        },
      }),
    },
    {
      id: 'intro-andaz-crime-master',
      slot: 'intro',
      film: 'Andaz Apna Apna',
      year: 1994,
      minDurationMs: 2400,
      hinglish: (ctx) => ({
        kicker: 'SCENE 01 // CRIME MASTER GOGO',
        displayText: `AANKHEIN NIKAAL KE GOTIYAN KHELUNGA! ${ctx.priceDisplay} SIRF ${ctx.shortProduct.toUpperCase()} KE LIYE?!`,
        spokenText: `Aankhein nikaal ke gotiyan khelunga! ${ctx.priceSpoken} sirf ${ctx.spokenProduct} ke liye?!`,
        highlights: {
          gotiyan: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 01 // STICKER SHOCK',
        displayText: `MY EYES JUST POPPED OUT! ${ctx.priceDisplay} JUST FOR ${ctx.shortProduct.toUpperCase()}?!`,
        spokenText: `My eyes just popped out! ${ctx.priceSpoken} just for ${ctx.spokenProduct}?!`,
        highlights: {
          popped: 'crimson',
          [ctx.priceDisplay]: 'box-gold',
        },
      }),
    },
  ],

  // =========================================================================
  // BEAT 2: CITY-INFLATION — City Cost + 5.5% Inflation (6 variants, 6 films)
  // =========================================================================
  'city-inflation': [
    {
      id: 'city-wasseypur-badla',
      slot: 'city-inflation',
      film: 'Gangs of Wasseypur',
      year: 2012,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} KA KHARCHA AUR 5.5% INFLATION SABKA BADLA LEGA TERE WALLET SE!`,
        spokenText: `${ctx.cityLabel} ka kharcha aur 5.5 percent inflation sabka badla lega tere wallet se!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          badla: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} LIVING COSTS AND 5.5% INFLATION ARE TAKING REVENGE ON YOUR WALLET!`,
        spokenText: `${ctx.cityLabel} living costs and 5.5 percent inflation are taking revenge on your wallet!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          revenge: 'crimson',
        },
      }),
    },
    {
      id: 'city-mr-india-mogambo',
      slot: 'city-inflation',
      film: 'Mr. India',
      year: 1987,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} MEIN 5.5% INFLATION DEKH KE MOGAMBO KHUSH HUA, PAR PURSE RO RAHA HAI!`,
        spokenText: `${ctx.cityLabel} mein 5.5 percent inflation dekh ke Mogambo khush hua, par purse ro raha hai!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          mogambo: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `SEEING 5.5% INFLATION IN ${ctx.cityLabel.toUpperCase()}, MOGAMBO IS THRILLED WHILE YOUR WALLET WEEPS!`,
        spokenText: `Seeing 5.5 percent inflation in ${ctx.cityLabel}, Mogambo is thrilled while your wallet weeps!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          mogambo: 'crimson',
        },
      }),
    },
    {
      id: 'city-don-namumkin',
      slot: 'city-inflation',
      film: 'Don',
      year: 1978,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} KE BILLS AUR 5.5% INFLATION SE BACHNA MUSHKIL HI NAHI, NAMUMKIN HAI!`,
        spokenText: `${ctx.cityLabel} ke bills aur 5.5 percent inflation se bachna mushkil hi nahi, namumkin hai!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          namumkin: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `ESCAPING ${ctx.cityLabel.toUpperCase()} BILLS AND 5.5% INFLATION IS NOT JUST HARD, IT IS IMPOSSIBLE!`,
        spokenText: `Escaping ${ctx.cityLabel} bills and 5.5 percent inflation is not just hard, it is impossible!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          impossible: 'crimson',
        },
      }),
    },
    {
      id: 'city-pushpa-fire',
      slot: 'city-inflation',
      film: 'Pushpa',
      year: 2021,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} KA RENT AUR 5.5% INFLATION FIRE HAI! YE BILLS JHUKENGE NAHI!`,
        spokenText: `${ctx.cityLabel} ka rent aur 5.5 percent inflation fire hai! Ye bills jhukenge nahi!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          fire: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} COSTS AND 5.5% INFLATION ARE PURE FIRE! THESE BILLS NEVER BOW DOWN!`,
        spokenText: `${ctx.cityLabel} costs and 5.5 percent inflation are pure fire! These bills never bow down!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          fire: 'crimson',
        },
      }),
    },
    {
      id: 'city-shahenshah-rishte',
      slot: 'city-inflation',
      film: 'Shahenshah',
      year: 1988,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `RISHTE MEIN TOH ${ctx.cityLabel.toUpperCase()} KI MEHANGAI AUR 5.5% INFLATION TERE BUDGET KE BAAP HAIN!`,
        spokenText: `Rishte mein toh ${ctx.cityLabel} ki mehangai aur 5.5 percent inflation tere budget ke baap hain!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          baap: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `${ctx.cityLabel.toUpperCase()} PRICES AND 5.5% INFLATION ARE THE ULTIMATE BOSS OF YOUR MONTHLY BUDGET!`,
        spokenText: `${ctx.cityLabel} prices and 5.5 percent inflation are the ultimate boss of your monthly budget!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          boss: 'crimson',
        },
      }),
    },
    {
      id: 'city-om-shanti-chutki',
      slot: 'city-inflation',
      film: 'Om Shanti Om',
      year: 2007,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `EK CHUTKI 5.5% INFLATION KI KEEMAT TUM KYA JANO ${ctx.cityLabel.toUpperCase()} BABU!`,
        spokenText: `Ek chutki 5.5 percent inflation ki keemat tum kya jano ${ctx.cityLabel} babu!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          keemat: 'crimson',
        },
      }),
      english: (ctx) => ({
        kicker: `SCENE 02 // ${ctx.cityLabel.toUpperCase()} + 5.5% INFLATION`,
        displayText: `YOU HAVE NO IDEA WHAT ONE PINCH OF 5.5% INFLATION COSTS IN ${ctx.cityLabel.toUpperCase()}!`,
        spokenText: `You have no idea what one pinch of 5.5 percent inflation costs in ${ctx.cityLabel}!`,
        highlights: {
          [ctx.cityLabel]: 'gold',
          '5.5%': 'crimson',
          pinch: 'crimson',
        },
      }),
    },
  ],

  // =========================================================================
  // BEAT 3: WORK-DAYS — Sweat Equity (6 variants, 6 distinct films)
  // =========================================================================
  'work-days': [
    {
      id: 'days-chak-de-zindagi',
      slot: 'work-days',
      film: 'Chak De! India',
      year: 2007,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // PASEENE KI KEEMAT',
        displayText: `YE ${ctx.days} DIN TUMHARI ZINDAGI KE HAIN! EK CLICK KE LIYE KAAM KARNA PADEGA!`,
        spokenText: `Ye ${ctx.days} din tumhari zindagi ke hain! Ek click ke liye kaam karna padega!`,
        highlights: {
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
          zindagi: 'gold',
        },
      }),
      english: (ctx) => {
        const isOne = ctx.days === 1;
        return {
          kicker: 'SCENE 03 // THE REAL PRICE TAG',
          displayText: isOne
            ? `THIS ${ctx.days} WORKING DAY BELONGS TO YOUR LIFE! ONE CLICK COSTS YOU ALL OF IT!`
            : `THESE ${ctx.days} WORKING DAYS BELONG TO YOUR LIFE! ONE CLICK COSTS YOU ALL OF THEM!`,
          spokenText: isOne
            ? `This ${ctx.days} working day belongs to your life! One click costs you all of it!`
            : `These ${ctx.days} working days belong to your life! One click costs you all of them!`,
          highlights: {
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
            life: 'gold',
          },
        };
      },
    },
    {
      id: 'days-damini-tareekh',
      slot: 'work-days',
      film: 'Damini',
      year: 1993,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // TAREEKH PE TAREEKH',
        displayText: `TAREEKH PE TAREEKH! IS CHEEZ KE LIYE TUJHE ${ctx.days} WORKING DAYS GHISNE PADENGE!`,
        spokenText: `Tareekh pe tareekh! Is cheez ke liye tujhe ${ctx.days} working days ghisne padenge!`,
        highlights: {
          tareekh: 'crimson',
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
        },
      }),
      english: (ctx) => {
        const unit = ctx.days === 1 ? 'working day' : 'working days';
        return {
          kicker: 'SCENE 03 // DAY AFTER DAY',
          displayText: `DATE AFTER DATE! YOU WILL GRIND THROUGH ${ctx.days} ${unit.toUpperCase()} JUST FOR THIS!`,
          spokenText: `Date after date! You will grind through ${ctx.days} ${unit} just for this!`,
          highlights: {
            grind: 'crimson',
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
          },
        };
      },
    },
    {
      id: 'days-znmd-dobara',
      slot: 'work-days',
      film: 'Zindagi Na Milegi Dobara',
      year: 2011,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // WAQT KI KEEMAT',
        displayText: `ZINDAGI NA MILEGI DOBARA, AUR YE ${ctx.days} WORKING DAYS BHI WAPAS NAHI AAYENGE!`,
        spokenText: `Zindagi na milegi dobara, aur ye ${ctx.days} working days bhi wapas nahi aayenge!`,
        highlights: {
          dobara: 'gold',
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
        },
      }),
      english: (ctx) => {
        const isOne = ctx.days === 1;
        return {
          kicker: 'SCENE 03 // TIME EQUALS MONEY',
          displayText: isOne
            ? `YOU ONLY LIVE ONCE, AND THAT ${ctx.days} WORKING DAY IS NEVER COMING BACK!`
            : `YOU ONLY LIVE ONCE, AND THOSE ${ctx.days} WORKING DAYS ARE NEVER COMING BACK!`,
          spokenText: isOne
            ? `You only live once, and that ${ctx.days} working day is never coming back!`
            : `You only live once, and those ${ctx.days} working days are never coming back!`,
          highlights: {
            never: 'crimson',
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
          },
        };
      },
    },
    {
      id: 'days-kgf-violence',
      slot: 'work-days',
      film: 'KGF: Chapter 2',
      year: 2022,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // CALENDAR PE VIOLENCE',
        displayText: `OFFICE KE ${ctx.days} DIN KA PASEENA! YE SHOPPING NAHI, CALENDAR PE VIOLENCE HAI!`,
        spokenText: `Office ke ${ctx.days} din ka paseena! Ye shopping nahi, calendar pe violence hai!`,
        highlights: {
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
          violence: 'crimson',
        },
      }),
      english: (ctx) => {
        const unit = ctx.days === 1 ? 'working day' : 'working days';
        return {
          kicker: 'SCENE 03 // CALENDAR VIOLENCE',
          displayText: `${ctx.days} FULL ${unit.toUpperCase()} OF SWEAT! THIS IS NOT SHOPPING, IT IS PURE VIOLENCE!`,
          spokenText: `${ctx.days} full ${unit} of sweat! This is not shopping, it is pure violence!`,
          highlights: {
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
            violence: 'crimson',
          },
        };
      },
    },
    {
      id: 'days-munnabhai-mamu',
      slot: 'work-days',
      film: 'Munna Bhai M.B.B.S.',
      year: 2003,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // MAMU KA HISAAB',
        displayText: `TENSION NAHI LENE KA MAMU, PAR ${ctx.days} WORKING DAYS KA HISAAB DENA PADEGA!`,
        spokenText: `Tension nahi lene ka mamu, par ${ctx.days} working days ka hisaab dena padega!`,
        highlights: {
          mamu: 'gold',
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
        },
      }),
      english: (ctx) => {
        const unit = ctx.days === 1 ? 'working day' : 'working days';
        return {
          kicker: 'SCENE 03 // SWEAT EQUITY',
          displayText: `NO STRESS PAL, BUT YOU STILL HAVE TO PAY ${ctx.days} ${unit.toUpperCase()} FOR THIS CLICK!`,
          spokenText: `No stress pal, but you still have to pay ${ctx.days} ${unit} for this click!`,
          highlights: {
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
            click: 'gold',
          },
        };
      },
    },
    {
      id: 'days-sholay-basanti',
      slot: 'work-days',
      film: 'Sholay',
      year: 1975,
      minDurationMs: 2500,
      hinglish: (ctx) => ({
        kicker: 'SCENE 03 // OFFICE KA NAACH',
        displayText: `IS EK CLICK KE SAAMNE ${ctx.days} WORKING DAYS NAACHNA PADEGA BASANTI!`,
        spokenText: `Is ek click ke saamne ${ctx.days} working days naachna padega Basanti!`,
        highlights: {
          basanti: 'gold',
          [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
        },
      }),
      english: (ctx) => {
        const unit = ctx.days === 1 ? 'working day' : 'working days';
        return {
          kicker: 'SCENE 03 // DESK GRIND',
          displayText: `ONE CLICK AND YOU WILL BE GRINDING AT YOUR DESK FOR ${ctx.days} ${unit.toUpperCase()}!`,
          spokenText: `One click and you will be grinding at your desk for ${ctx.days} ${unit}!`,
          highlights: {
            grinding: 'gold',
            [String(ctx.days)]: ctx.days > 12 ? 'box-crimson' : 'box-gold',
          },
        };
      },
    },
  ],

  // =========================================================================
  // BEAT 4A: SURPLUS AFFORDABLE (6 variants, 6 distinct films)
  // =========================================================================
  'surplus:affordable': [
    {
      id: 'surp-ok-jab-we-met',
      slot: 'surplus:affordable',
      film: 'Jab We Met',
      year: 2007,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // MONTHLY SURPLUS CHECK',
        displayText: `MAIN APNI FAVOURITE HOON! TERE SURPLUS KA SIRF ${ctx.surplusPct}% HI TOH JA RAHA HAI.`,
        spokenText: `Main apni favourite hoon! Tere surplus ka sirf ${ctx.surplusPct} percent hi toh ja raha hai.`,
        highlights: {
          favourite: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          sirf: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // MONTHLY SURPLUS CHECK',
        displayText: `TREAT YOURSELF! THIS TAKES ONLY ${ctx.surplusPct}% OF YOUR MONTHLY DISPOSABLE SURPLUS.`,
        spokenText: `Treat yourself! This takes only ${ctx.surplusPct} percent of your monthly disposable surplus.`,
        highlights: {
          treat: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          only: 'emerald',
        },
      }),
    },
    {
      id: 'surp-ok-ddlj-senorita',
      slot: 'surplus:affordable',
      film: 'DDLJ',
      year: 1995,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // SENORITA BUDGET CHECK',
        displayText: `BADE BADE BUDGETS MEIN AISE ${ctx.surplusPct}% CHHOTE KHARCHE HOTE REHTE HAIN SENORITA.`,
        spokenText: `Bade bade budgets mein aise ${ctx.surplusPct} percent chhote kharche hote rehte hain senorita.`,
        highlights: {
          senorita: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // MONTHLY SURPLUS CHECK',
        displayText: `IN BIG BUDGETS, A TINY ${ctx.surplusPct}% SPLURGE LIKE THIS HAPPENS ALL THE TIME, SENORITA.`,
        spokenText: `In big budgets, a tiny ${ctx.surplusPct} percent splurge like this happens all the time, senorita.`,
        highlights: {
          senorita: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          tiny: 'emerald',
        },
      }),
    },
    {
      id: 'surp-ok-3idiots-kaabil',
      slot: 'surplus:affordable',
      film: '3 Idiots',
      year: 2009,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // KAABIL SURPLUS',
        displayText: `KAABIL BANO KAABIL! TERA MONTHLY SURPLUS SAFE HAI, SIRF ${ctx.surplusPct}% USE HOGA.`,
        spokenText: `Kaabil bano kaabil! Tera monthly surplus safe hai, sirf ${ctx.surplusPct} percent use hoga.`,
        highlights: {
          kaabil: 'gold',
          safe: 'emerald',
          [`${ctx.surplusPct}%`]: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // SMART EARNING',
        displayText: `SMART EARNING PAYS OFF! YOUR SURPLUS STAYS SAFE AT JUST ${ctx.surplusPct}% USED.`,
        spokenText: `Smart earning pays off! Your surplus stays safe at just ${ctx.surplusPct} percent used.`,
        highlights: {
          safe: 'emerald',
          [`${ctx.surplusPct}%`]: 'emerald',
        },
      }),
    },
    {
      id: 'surp-ok-dil-chahta-hai',
      slot: 'surplus:affordable',
      film: 'Dil Chahta Hai',
      year: 2001,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // CHILL SURPLUS',
        displayText: `HUM HAI NAYE, ANDAAZ KYUN HO PURANA! SURPLUS KA SIRF ${ctx.surplusPct}% LAGEGA.`,
        spokenText: `Hum hai naye, andaaz kyun ho purana! Surplus ka sirf ${ctx.surplusPct} percent lagega.`,
        highlights: {
          andaaz: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          sirf: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // ZERO STRESS BUFFER',
        displayText: `LIVING IN STYLE WITHOUT THE STRESS! THIS USES ONLY ${ctx.surplusPct}% OF YOUR SURPLUS.`,
        spokenText: `Living in style without the stress! This uses only ${ctx.surplusPct} percent of your surplus.`,
        highlights: {
          style: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          only: 'emerald',
        },
      }),
    },
    {
      id: 'surp-ok-om-shanti-picture',
      slot: 'surplus:affordable',
      film: 'Om Shanti Om',
      year: 2007,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // PICTURE ABHI BAAKI HAI',
        displayText: `PICTURE ABHI BAAKI HAI MERE DOST! SURPLUS KA SIRF ${ctx.surplusPct}% KHARCH HOGA.`,
        spokenText: `Picture abhi baaki hai mere dost! Surplus ka sirf ${ctx.surplusPct} percent kharch hoga.`,
        highlights: {
          picture: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          sirf: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // PLENTY LEFT OVER',
        displayText: `THE SHOW IS JUST GETTING STARTED! ONLY ${ctx.surplusPct}% OF YOUR SURPLUS GOES HERE.`,
        spokenText: `The show is just getting started! Only ${ctx.surplusPct} percent of your surplus goes here.`,
        highlights: {
          started: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          only: 'emerald',
        },
      }),
    },
    {
      id: 'surp-ok-munnabhai-jhappi',
      slot: 'surplus:affordable',
      film: 'Munna Bhai M.B.B.S.',
      year: 2003,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // JADOO KI JHAPPI',
        displayText: `WALLET KO JADOO KI JHAPPI DE DE! SURPLUS KA SIRF ${ctx.surplusPct}% HI JAYEGA.`,
        spokenText: `Wallet ko jadoo ki jhappi de de! Surplus ka sirf ${ctx.surplusPct} percent hi jayega.`,
        highlights: {
          jhappi: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          sirf: 'emerald',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // HAPPY WALLET',
        displayText: `GIVE YOUR WALLET A WARM HUG! THIS ONLY TAKES ${ctx.surplusPct}% OF YOUR SURPLUS.`,
        spokenText: `Give your wallet a warm hug! This only takes ${ctx.surplusPct} percent of your surplus.`,
        highlights: {
          warm: 'gold',
          [`${ctx.surplusPct}%`]: 'emerald',
          only: 'emerald',
        },
      }),
    },
  ],

  // =========================================================================
  // BEAT 4B: SURPLUS UNAFFORDABLE (6 variants, 6 distinct films)
  // =========================================================================
  'surplus:unaffordable': [
    {
      id: 'surp-bad-hera-pheri-style',
      slot: 'surplus:unaffordable',
      film: 'Hera Pheri',
      year: 2000,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // MONTHLY SURPLUS ALERT',
        displayText: `YE BABURAO KA STYLE NAHI HAI! TERE MONTHLY SURPLUS KA ${ctx.surplusPct}% SIDHA SWAAHA!`,
        spokenText: `Ye Baburao ka style nahi hai! Tere monthly surplus ka ${ctx.surplusPct} percent sidha swaaha!`,
        highlights: {
          baburao: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          swaaha: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // MONTHLY SURPLUS ALERT',
        displayText: `THIS IS PURE CHAOS! IT WIPES OUT ${ctx.surplusPct}% OF YOUR MONTHLY DISPOSABLE SURPLUS!`,
        spokenText: `This is pure chaos! It wipes out ${ctx.surplusPct} percent of your monthly disposable surplus!`,
        highlights: {
          chaos: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          wipes: 'box-crimson',
        },
      }),
    },
    {
      id: 'surp-bad-wasseypur-beta',
      slot: 'surplus:unaffordable',
      film: 'Gangs of Wasseypur',
      year: 2012,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // SURPLUS DANGER',
        displayText: `BETA TUMSE NA HO PAYEGA! TERE MONTHLY SURPLUS KA ${ctx.surplusPct}% EK JHATKE MEIN KHATAM!`,
        spokenText: `Beta tumse na ho payega! Tere monthly surplus ka ${ctx.surplusPct} percent ek jhatke mein khatam!`,
        highlights: {
          beta: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          khatam: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // SURPLUS DANGER',
        displayText: `KID, YOUR WALLET CANNOT HANDLE THIS! ${ctx.surplusPct}% OF YOUR SURPLUS VANISHES INSTANTLY!`,
        spokenText: `Kid, your wallet cannot handle this! ${ctx.surplusPct} percent of your surplus vanishes instantly!`,
        highlights: {
          [`${ctx.surplusPct}%`]: 'crimson',
          vanishes: 'box-crimson',
        },
      }),
    },
    {
      id: 'surp-bad-andaz-teja',
      slot: 'surplus:unaffordable',
      film: 'Andaz Apna Apna',
      year: 1994,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // MARK IDHAR HAI',
        displayText: `YE TEJA MAIN HOON, MARK IDHAR HAI! PAR TERA ${ctx.surplusPct}% SURPLUS GAYAB HO JAYEGA!`,
        spokenText: `Ye Teja main hoon, mark idhar hai! Par tera ${ctx.surplusPct} percent surplus gayab ho jayega!`,
        highlights: {
          teja: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          gayab: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // RED ALERT',
        displayText: `RED ALERT! THIS ONE PURCHASE OBLITERATES ${ctx.surplusPct}% OF YOUR MONTHLY SURPLUS!`,
        spokenText: `Red alert! This one purchase obliterates ${ctx.surplusPct} percent of your monthly surplus!`,
        highlights: {
          alert: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          obliterates: 'box-crimson',
        },
      }),
    },
    {
      id: 'surp-bad-don-gyarah',
      slot: 'surplus:unaffordable',
      film: 'Don',
      year: 1978,
      minDurationMs: 2700,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // MISSING SURPLUS',
        displayText: `GYARAH MULKON KI POLICE BHI TERE ${ctx.surplusPct}% GAYAB SURPLUS KO NAHI DHOOND PAYEGI!`,
        spokenText: `Gyarah mulkon ki police bhi tere ${ctx.surplusPct} percent gayab surplus ko nahi dhoond payegi!`,
        highlights: {
          police: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          gayab: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // MISSING SURPLUS',
        displayText: `NOT EVEN ELEVEN COUNTRIES COULD TRACK DOWN THE ${ctx.surplusPct}% OF SURPLUS THIS WIPES OUT!`,
        spokenText: `Not even eleven countries could track down the ${ctx.surplusPct} percent of surplus this wipes out!`,
        highlights: {
          eleven: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          wipes: 'box-crimson',
        },
      }),
    },
    {
      id: 'surp-bad-k3g-keh-diya',
      slot: 'surplus:unaffordable',
      film: 'Kabhi Khushi Kabhie Gham',
      year: 2001,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // BAS KEH DIYA',
        displayText: `KEH DIYA NA, BAS KEH DIYA! YE TERE MONTHLY SURPLUS KA ${ctx.surplusPct}% UDA DEGA!`,
        spokenText: `Keh diya na, bas keh diya! Ye tere monthly surplus ka ${ctx.surplusPct} percent uda dega!`,
        highlights: {
          [`${ctx.surplusPct}%`]: 'crimson',
          uda: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // FINAL WARNING',
        displayText: `SAID IT ONCE, SAYING IT AGAIN! THIS BLOWS UP ${ctx.surplusPct}% OF YOUR MONTHLY SURPLUS!`,
        spokenText: `Said it once, saying it again! This blows up ${ctx.surplusPct} percent of your monthly surplus!`,
        highlights: {
          [`${ctx.surplusPct}%`]: 'crimson',
          blows: 'box-crimson',
        },
      }),
    },
    {
      id: 'surp-bad-amar-prem-tears',
      slot: 'surplus:unaffordable',
      film: 'Amar Prem',
      year: 1972,
      minDurationMs: 2600,
      hinglish: (ctx) => ({
        kicker: 'SCENE 04 // I HATE TEARS',
        displayText: `PUSHPA, I HATE TEARS! PAR ${ctx.surplusPct}% SURPLUS UDAOGE TOH RONA HI PADEGA!`,
        spokenText: `Pushpa, I hate tears! Par ${ctx.surplusPct} percent surplus udaoge toh rona hi padega!`,
        highlights: {
          tears: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          rona: 'box-crimson',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 04 // I HATE TEARS',
        displayText: `PUSHPA, I HATE TEARS! BUT BURNING ${ctx.surplusPct}% OF YOUR SURPLUS WILL MAKE YOU CRY!`,
        spokenText: `Pushpa, I hate tears! But burning ${ctx.surplusPct} percent of your surplus will make you cry!`,
        highlights: {
          tears: 'gold',
          [`${ctx.surplusPct}%`]: 'crimson',
          burning: 'box-crimson',
        },
      }),
    },
  ],

  // =========================================================================
  // BEAT 5: OPPORTUNITY — 12% 5-Year SIP Alternate Ending (6 variants, 6 films)
  // =========================================================================
  opportunity: [
    {
      id: 'opp-phir-hera-pheri-25din',
      slot: 'opportunity',
      film: 'Phir Hera Pheri',
      year: 2006,
      minDurationMs: 2800,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // 5 SAAL BAAD KA SAPNA',
        displayText: `25 DIN MEIN PAISA DOUBLE NAHI, PAR 12% SIP MEIN 5 SAAL BAAD ${ctx.sipDisplay} BANTA!`,
        spokenText: `25 din mein paisa double nahi, par 12 percent S I P mein 5 saal baad ${ctx.sipSpoken} banta!`,
        highlights: {
          double: 'crimson',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // 5-YEAR ALTERNATE ENDING',
        displayText: `NO 25-DAY DOUBLE SCHEME, BUT AT 12% THIS GROWS INTO ${ctx.sipDisplay} IN 5 YEARS!`,
        spokenText: `No 25-day double scheme, but at 12 percent this grows into ${ctx.sipSpoken} in 5 years!`,
        highlights: {
          double: 'crimson',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'opp-baazigar-jeetne',
      slot: 'opportunity',
      film: 'Baazigar',
      year: 1993,
      minDurationMs: 2800,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // COMPOUNDING KA BAAZIGAR',
        displayText: `HAAR KE JEETNE WALE KO BAAZIGAR KEHTE HAIN! 12% SIP MEIN 5 SAAL BAAD ${ctx.sipDisplay} HOTA!`,
        spokenText: `Haar ke jeetne wale ko Baazigar kehte hain! 12 percent S I P mein 5 saal baad ${ctx.sipSpoken} hota!`,
        highlights: {
          baazigar: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // TRUE COMPOUNDING',
        displayText: `TRUE PLAYERS COMPOUND! INVESTED AT 12%, THIS SAME MONEY BECOMES ${ctx.sipDisplay} IN 5 YEARS!`,
        spokenText: `True players compound! Invested at 12 percent, this same money becomes ${ctx.sipSpoken} in 5 years!`,
        highlights: {
          compound: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'opp-om-shanti-shiddat',
      slot: 'opportunity',
      film: 'Om Shanti Om',
      year: 2007,
      minDurationMs: 2700,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // SHIDDAT SE INVESTING',
        displayText: `ITNI SHIDDAT SE 12% SIP KARTE TOH 5 SAAL MEIN YE PAISA ${ctx.sipDisplay} BAN JATA!`,
        spokenText: `Itni shiddat se 12 percent S I P karte toh 5 saal mein ye paisa ${ctx.sipSpoken} ban jata!`,
        highlights: {
          shiddat: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // 5-YEAR ALTERNATE ENDING',
        displayText: `COMPOUND IT WITH PASSION AT 12%, AND IN 5 YEARS THIS BECOMES ${ctx.sipDisplay}!`,
        spokenText: `Compound it with passion at 12 percent, and in 5 years this becomes ${ctx.sipSpoken}!`,
        highlights: {
          passion: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'opp-znmd-sequel',
      slot: 'opportunity',
      film: 'Zindagi Na Milegi Dobara',
      year: 2011,
      minDurationMs: 2700,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // 5 SAAL BAAD KA SAPNA',
        displayText: `5 SAAL BAAD KA SAPNA DEKH! 12% SIP MEIN YAHI PAISA ${ctx.sipDisplay} HO SAKTA THA!`,
        spokenText: `5 saal baad ka sapna dekh! 12 percent S I P mein yahi paisa ${ctx.sipSpoken} ho sakta tha!`,
        highlights: {
          sapna: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // THE 5-YEAR SEQUEL',
        displayText: `PICTURE THE 5-YEAR SEQUEL! AT 12% RETURNS, THIS SAME CASH BECOMES ${ctx.sipDisplay}!`,
        spokenText: `Picture the 5-year sequel! At 12 percent returns, this same cash becomes ${ctx.sipSpoken}!`,
        highlights: {
          sequel: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'opp-3idiots-compounding',
      slot: 'opportunity',
      film: '3 Idiots',
      year: 2009,
      minDurationMs: 2700,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // EXCELLENCE KE PEECHE',
        displayText: `COMPOUNDING KE PEECHE BHAGO! 12% SIP MEIN 5 SAAL BAAD YAHI PAISA ${ctx.sipDisplay} BANTA!`,
        spokenText: `Compounding ke peeche bhago! 12 percent S I P mein 5 saal baad yahi paisa ${ctx.sipSpoken} banta!`,
        highlights: {
          compounding: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // CHASE COMPOUNDING',
        displayText: `CHASE COMPOUNDING! INVESTED AT 12%, THIS VERY AMOUNT TURNS INTO ${ctx.sipDisplay} IN 5 YEARS!`,
        spokenText: `Chase compounding! Invested at 12 percent, this very amount turns into ${ctx.sipSpoken} in 5 years!`,
        highlights: {
          compounding: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
    {
      id: 'opp-deewaar-aaj-khush',
      slot: 'opportunity',
      film: 'Deewaar',
      year: 1975,
      minDurationMs: 2700,
      hinglish: (ctx) => ({
        kicker: 'SCENE 05 // AAJ KHUSH TOH BAHUT HOGE',
        displayText: `AAJ KHUSH TOH BAHUT HOGE TUM? PAR 12% SIP MEIN 5 SAAL BAAD ${ctx.sipDisplay} MILTA!`,
        spokenText: `Aaj khush toh bahut hoge tum? Par 12 percent S I P mein 5 saal baad ${ctx.sipSpoken} milta!`,
        highlights: {
          khush: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
      english: (ctx) => ({
        kicker: 'SCENE 05 // FUTURE YOU CHECKS IN',
        displayText: `FEELING TEMPTED TODAY? AT 12% RETURNS, THIS SAME MONEY WOULD HIT ${ctx.sipDisplay} IN 5 YEARS!`,
        spokenText: `Feeling tempted today? At 12 percent returns, this same money would hit ${ctx.sipSpoken} in 5 years!`,
        highlights: {
          tempted: 'gold',
          '12%': 'gold',
          [ctx.sipDisplay]: 'box-gold',
        },
      }),
    },
  ],

  // =========================================================================
  // BEAT 6A: VERDICT EASY — Greenlight (6 variants, 6 distinct films)
  // =========================================================================
  'verdict:easy': [
    {
      id: 'verdict-easy-ddlj-simran',
      slot: 'verdict:easy',
      film: 'DDLJ',
      year: 1995,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Haan bhai, le le!';
        return {
          kicker: 'FINAL VERDICT // PICTURE HIT HAI',
          spokenPrefix,
          statText: 'HAAN BHAI, LE LE!',
          displayText: 'JA SIMRAN JA, JEE LE APNI ZINDAGI! TU AFFORD KAR SAKTA HAI!',
          spokenText: `${spokenPrefix} Ja Simran ja, jee le apni zindagi! Tu afford kar sakta hai!`,
          highlights: { simran: 'gold', afford: 'emerald', zindagi: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Go for it!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'GO FOR IT!',
          displayText: 'RUN SIMRAN RUN, LIVE YOUR LIFE! YOU EARNED THIS WITH ZERO GUILT!',
          spokenText: `${spokenPrefix} Run Simran run, live your life! You earned this with zero guilt!`,
          highlights: { simran: 'gold', earned: 'gold', zero: 'emerald' },
        };
      },
    },
    {
      id: 'verdict-easy-jab-we-met-hadippa',
      slot: 'verdict:easy',
      film: 'Dil Bole Hadippa!',
      year: 2009,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Full greenlight hai!';
        return {
          kicker: 'FINAL VERDICT // SUPERHIT BUDGET',
          spokenPrefix,
          statText: 'FULL GREENLIGHT HAI!',
          displayText: 'DIL BOLE HADIPPA! FULL BUDGET SAFE HAI, BINDAAS CHECKOUT KAR DE!',
          spokenText: `${spokenPrefix} Dil bole hadippa! Full budget safe hai, bindaas checkout kar de!`,
          highlights: { hadippa: 'gold', safe: 'emerald', bindaas: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Full greenlight!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'FULL GREENLIGHT!',
          displayText: 'YOUR BUDGET IS ROCK SOLID, HIT CHECKOUT AND ENJOY IT GUILT-FREE!',
          spokenText: `${spokenPrefix} Your budget is rock solid, hit checkout and enjoy it guilt-free!`,
          highlights: { solid: 'emerald', checkout: 'gold' },
        };
      },
    },
    {
      id: 'verdict-easy-chak-de-jeet',
      slot: 'verdict:easy',
      film: 'Chak De! India',
      year: 2007,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Chak de bhai!';
        return {
          kicker: 'FINAL VERDICT // CHAMPION BUDGET',
          spokenPrefix,
          statText: 'CHAK DE BHAI!',
          displayText: 'CHAK DE INDIA! TERA BUDGET JEET GAYA, SHAUK SE LE LE!',
          spokenText: `${spokenPrefix} Chak de India! Tera budget jeet gaya, shauk se le le!`,
          highlights: { india: 'gold', jeet: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Champion budgeting!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'CHAMPION BUDGETING!',
          displayText: 'YOU WON THIS ROUND CLEAN! BUY IT TODAY AND CELEBRATE IN STYLE!',
          spokenText: `${spokenPrefix} You won this round clean! Buy it today and celebrate in style!`,
          highlights: { clean: 'emerald', celebrate: 'gold' },
        };
      },
    },
    {
      id: 'verdict-easy-munnabhai-jhakaas',
      slot: 'verdict:easy',
      film: 'Munna Bhai M.B.B.S.',
      year: 2003,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Ekdum jhakaas!';
        return {
          kicker: 'FINAL VERDICT // TENSION FREE',
          spokenPrefix,
          statText: 'EKDUM JHAKAAS!',
          displayText: 'BOLE TOH EKDUM JHAKAAS! TENSION MAT LE, AARAM SE ORDER KAR DE!',
          spokenText: `${spokenPrefix} Bole toh ekdum jhakaas! Tension mat le, aaram se order kar de!`,
          highlights: { jhakaas: 'gold', aaram: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Blockbuster move!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'BLOCKBUSTER MOVE!',
          displayText: 'ZERO FINANCIAL HANGOVER HERE! PLACE YOUR ORDER AND SMILE BIG!',
          spokenText: `${spokenPrefix} Zero financial hangover here! Place your order and smile big!`,
          highlights: { zero: 'emerald', order: 'gold' },
        };
      },
    },
    {
      id: 'verdict-easy-dil-chahta-goa',
      slot: 'verdict:easy',
      film: 'Dil Chahta Hai',
      year: 2001,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Goa plan safe!';
        return {
          kicker: 'FINAL VERDICT // ALL CLEAR',
          spokenPrefix,
          statText: 'GOA PLAN SAFE!',
          displayText: 'GOA PLAN CANCEL NAHI HOGA! YE PURCHASE TERE BUDGET MEIN FIT HAI!',
          spokenText: `${spokenPrefix} Goa plan cancel nahi hoga! Ye purchase tere budget mein fit hai!`,
          highlights: { goa: 'gold', fit: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Goa stays safe!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'GOA STAYS SAFE!',
          displayText: 'YOUR VACATION PLAN IS SAFE! THIS PURCHASE FITS YOUR BUDGET LIKE A GLOVE!',
          spokenText: `${spokenPrefix} Your vacation plan is safe! This purchase fits your budget like a glove!`,
          highlights: { safe: 'emerald', glove: 'gold' },
        };
      },
    },
    {
      id: 'verdict-easy-mr-india-mogambo',
      slot: 'verdict:easy',
      film: 'Mr. India',
      year: 1987,
      minDurationMs: 2800,
      hinglish: () => {
        const spokenPrefix = 'Mogambo khush hua!';
        return {
          kicker: 'FINAL VERDICT // BANK BALANCE HAPPY',
          spokenPrefix,
          statText: 'MOGAMBO KHUSH HUA!',
          displayText: 'MOGAMBO KHUSH HUA! TERA BANK BALANCE BHI KHUSH HAI, LE LE BHAI!',
          spokenText: `${spokenPrefix} Mogambo khush hua! Tera bank balance bhi khush hai, le le bhai!`,
          highlights: { mogambo: 'gold', khush: 'emerald' },
        };
      },
      english: () => {
        const spokenPrefix = 'Mogambo is thrilled!';
        return {
          kicker: 'FINAL VERDICT // GREENLIGHT',
          spokenPrefix,
          statText: 'MOGAMBO IS THRILLED!',
          displayText: 'MOGAMBO IS THRILLED, AND SO IS YOUR BANK ACCOUNT! GO FOR IT TODAY!',
          spokenText: `${spokenPrefix} Mogambo is thrilled, and so is your bank account! Go for it today!`,
          highlights: { mogambo: 'gold', thrilled: 'emerald' },
        };
      },
    },
  ],

  // =========================================================================
  // BEAT 6B: VERDICT STRETCH — Think Twice (6 variants, 6 distinct films)
  // =========================================================================
  'verdict:stretch': [
    {
      id: 'verdict-stretch-hera-pheri-maggi',
      slot: 'verdict:stretch',
      film: 'Hera Pheri',
      year: 2000,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = 'Soch le ek baar!';
        return {
          kicker: 'FINAL VERDICT // INTERVAL TWIST',
          spokenPrefix,
          statText: 'SOCH LE EK BAAR!',
          displayText: 'LE TOH SAKTA HAI, PAR MAHINE KE END MEIN MAGGI KHANI PADEGI!',
          spokenText: `${spokenPrefix} Le toh sakta hai, par mahine ke end mein Maggi khani padegi!`,
          highlights: { maggi: 'box-gold', end: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Wait 48 hours!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'WAIT 48 HOURS',
          displayText: 'YOU CAN BUY IT, BUT YOUR SAVINGS WILL BE ON NOODLES BY MONTH END!',
          spokenText: `${spokenPrefix} You can buy it, but your savings will be on noodles by month end!`,
          highlights: { noodles: 'box-gold', savings: 'gold' },
        };
      },
    },
    {
      id: 'verdict-stretch-3idiots-not-well',
      slot: 'verdict:stretch',
      film: '3 Idiots',
      year: 2009,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = 'Thoda ruk ja!';
        return {
          kicker: 'FINAL VERDICT // INTERVAL TWIST',
          spokenPrefix,
          statText: 'THODA RUK JA!',
          displayText: 'ALL IS NOT SO WELL! AFFORDABLE HAI, PAR 48 GHANTE SOCH LE BHAI!',
          spokenText: `${spokenPrefix} All is not so well! Affordable hai, par 48 ghante soch le bhai!`,
          highlights: { '48': 'box-gold', soch: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Pause and breathe!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'PAUSE AND BREATHE!',
          displayText: 'ALL IS NOT QUITE WELL! SLEEP ON IT FOR 48 HOURS BEFORE YOU PAY!',
          spokenText: `${spokenPrefix} All is not quite well! Sleep on it for 48 hours before you pay!`,
          highlights: { '48': 'box-gold', sleep: 'gold' },
        };
      },
    },
    {
      id: 'verdict-stretch-dil-chahta-impulse',
      slot: 'verdict:stretch',
      film: 'Dil Chahta Hai',
      year: 2001,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = '48 ghante ruk!';
        return {
          kicker: 'FINAL VERDICT // IMPULSE CHECK',
          spokenPrefix,
          statText: '48 GHANTE RUK!',
          displayText: 'JAANE KYUN LOG IMPULSE SHOPPING KARTE HAIN! 48 GHANTE RUK KE DECIDE KAR!',
          spokenText: `${spokenPrefix} Jaane kyun log impulse shopping karte hain! 48 ghante ruk ke decide kar!`,
          highlights: { impulse: 'box-gold', '48': 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Cool down first!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'COOL DOWN FIRST!',
          displayText: 'IMPULSE HITS HARD! WAIT 48 HOURS AND SEE IF YOU STILL WANT IT!',
          spokenText: `${spokenPrefix} Impulse hits hard! Wait 48 hours and see if you still want it!`,
          highlights: { impulse: 'box-gold', '48': 'gold' },
        };
      },
    },
    {
      id: 'verdict-stretch-om-shanti-interval',
      slot: 'verdict:stretch',
      film: 'Om Shanti Om',
      year: 2007,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = 'Interval twist hai!';
        return {
          kicker: 'FINAL VERDICT // INTERVAL TWIST',
          spokenPrefix,
          statText: 'INTERVAL TWIST HAI!',
          displayText: 'LE TOH SAKTA HAI DOST, PAR SAVINGS KO THODI CHOT LAGEGI!',
          spokenText: `${spokenPrefix} Le toh sakta hai dost, par savings ko thodi chot lagegi!`,
          highlights: { savings: 'gold', chot: 'box-gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Plot twist ahead!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'PLOT TWIST AHEAD!',
          displayText: 'YOU CAN BUY IT, BUT YOUR SAVINGS WILL DEFINITELY FEEL THE BRUISE!',
          spokenText: `${spokenPrefix} You can buy it, but your savings will definitely feel the bruise!`,
          highlights: { savings: 'gold', bruise: 'box-gold' },
        };
      },
    },
    {
      id: 'verdict-stretch-andaz-mastane',
      slot: 'verdict:stretch',
      film: 'Andaz Apna Apna',
      year: 1994,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = 'Budget hila hua!';
        return {
          kicker: 'FINAL VERDICT // SHAKY BUFFER',
          spokenPrefix,
          statText: 'BUDGET HILA HUA!',
          displayText: 'DO MASTANE CHALE SHOPPING KARNE, PAR BUDGET THODA HILA HUA HAI! SOCH LE!',
          spokenText: `${spokenPrefix} Do mastane chale shopping karne, par budget thoda hila hua hai! Soch le!`,
          highlights: { mastane: 'gold', hila: 'box-gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Shaky buffer alert!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'SHAKY BUFFER ALERT!',
          displayText: 'TEMPTING DEAL, SHAKY BUFFER! GIVE THIS PURCHASE A 48-HOUR COOL-DOWN!',
          spokenText: `${spokenPrefix} Tempting deal, shaky buffer! Give this purchase a 48-hour cool-down!`,
          highlights: { shaky: 'box-gold', '48-hour': 'gold' },
        };
      },
    },
    {
      id: 'verdict-stretch-jab-we-met-train',
      slot: 'verdict:stretch',
      film: 'Jab We Met',
      year: 2007,
      minDurationMs: 2900,
      hinglish: () => {
        const spokenPrefix = 'Train nahi chhooti!';
        return {
          kicker: 'FINAL VERDICT // SALE PHIR AAYEGI',
          spokenPrefix,
          statText: 'TRAIN NAHI CHHOOTI!',
          displayText: 'TRAIN CHHOOT NAHI RAHI GEET! 48 GHANTE RUK JA, SALE PHIR AAYEGI!',
          spokenText: `${spokenPrefix} Train chhoot nahi rahi Geet! 48 ghante ruk ja, sale phir aayegi!`,
          highlights: { geet: 'gold', '48': 'box-gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'No rush today!';
        return {
          kicker: 'FINAL VERDICT // THINK TWICE',
          spokenPrefix,
          statText: 'NO RUSH TODAY!',
          displayText: 'THE TRAIN IS NOT LEAVING! WAIT 48 HOURS BEFORE YOU BRUISE YOUR SAVINGS!',
          spokenText: `${spokenPrefix} The train is not leaving! Wait 48 hours before you bruise your savings!`,
          highlights: { '48': 'box-gold', bruise: 'gold' },
        };
      },
    },
  ],

  // =========================================================================
  // BEAT 6C: VERDICT RISKY — Danger Zone (6 variants, 6 distinct films)
  // =========================================================================
  'verdict:risky': [
    {
      id: 'verdict-risky-wasseypur-emi',
      slot: 'verdict:risky',
      film: 'Gangs of Wasseypur',
      year: 2012,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Mat kar lala!';
        return {
          kicker: 'FINAL VERDICT // RED ALERT',
          spokenPrefix,
          statText: 'MAT KAR LALA!',
          displayText: 'NO-COST EMI KE JAAL MEIN MAT PHAS! TAB BAND KAR AUR SO JA!',
          spokenText: `${spokenPrefix} No-cost E M I ke jaal mein mat phas! Tab band kar aur so ja!`,
          highlights: { emi: 'box-crimson', band: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Walk away!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'WALK AWAY!',
          displayText: 'DO NOT FALL FOR NO-COST EMI TRAPS! CLOSE THE TAB AND WALK AWAY!',
          spokenText: `${spokenPrefix} Do not fall for no-cost E M I traps! Close the tab and walk away!`,
          highlights: { emi: 'box-crimson', close: 'gold' },
        };
      },
    },
    {
      id: 'verdict-risky-don-card',
      slot: 'verdict:risky',
      film: 'Don',
      year: 1978,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Abhi ruk ja!';
        return {
          kicker: 'FINAL VERDICT // CREDIT TRAP',
          spokenPrefix,
          statText: 'ABHI RUK JA!',
          displayText: 'DON KE CREDIT CARD BILL SE BACHNA NAMUMKIN HAI! ABHI TAB BAND KAR!',
          spokenText: `${spokenPrefix} Don ke credit card bill se bachna namumkin hai! Abhi tab band kar!`,
          highlights: { namumkin: 'box-crimson', band: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Close the tab!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'CLOSE THE TAB!',
          displayText: 'ESCAPING CREDIT CARD INTEREST IS IMPOSSIBLE! CLOSE THIS TAB RIGHT NOW!',
          spokenText: `${spokenPrefix} Escaping credit card interest is impossible! Close this tab right now!`,
          highlights: { impossible: 'box-crimson', close: 'gold' },
        };
      },
    },
    {
      id: 'verdict-risky-sholay-thakur',
      slot: 'verdict:risky',
      film: 'Sholay',
      year: 1975,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Haath peeche kar!';
        return {
          kicker: 'FINAL VERDICT // RED ALERT',
          spokenPrefix,
          statText: 'HAATH PEECHE KAR!',
          displayText: 'YE HAATH MUJHE DE DE THAKUR, WARNA BUY NOW DABA DEGA! MAT LE!',
          spokenText: `${spokenPrefix} Ye haath mujhe de de Thakur, warna buy now daba dega! Mat le!`,
          highlights: { thakur: 'gold', mat: 'box-crimson' },
        };
      },
      english: () => {
        const spokenPrefix = 'Hands off now!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'HANDS OFF NOW!',
          displayText: 'STEP AWAY FROM THE BUY BUTTON! YOUR EMERGENCY BUFFER IS IN REAL DANGER!',
          spokenText: `${spokenPrefix} Step away from the buy button! Your emergency buffer is in real danger!`,
          highlights: { danger: 'box-crimson', button: 'gold' },
        };
      },
    },
    {
      id: 'verdict-risky-damini-emi',
      slot: 'verdict:risky',
      film: 'Damini',
      year: 1993,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Bhaag ja bhai!';
        return {
          kicker: 'FINAL VERDICT // DEBT TRAP',
          spokenPrefix,
          statText: 'BHAAG JA BHAI!',
          displayText: 'EMI PE EMI, TAREEKH PE TAREEKH! IS TRAP SE ABHI BHAAG JA!',
          spokenText: `${spokenPrefix} E M I pe E M I, tareekh pe tareekh! Is trap se abhi bhaag ja!`,
          highlights: { emi: 'box-crimson', tareekh: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Escape the trap!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'ESCAPE THE TRAP!',
          displayText: 'EMI AFTER EMI, DATE AFTER DATE! ESCAPE THIS DEBT TRAP RIGHT NOW!',
          spokenText: `${spokenPrefix} E M I after E M I, date after date! Escape this debt trap right now!`,
          highlights: { emi: 'box-crimson', debt: 'gold' },
        };
      },
    },
    {
      id: 'verdict-risky-pushpa-fire',
      slot: 'verdict:risky',
      film: 'Pushpa',
      year: 2021,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Danger zone hai!';
        return {
          kicker: 'FINAL VERDICT // RED ALERT',
          spokenPrefix,
          statText: 'DANGER ZONE HAI!',
          displayText: 'FLOWER SAMJHA KYA? YE NO-COST EMI FIRE HAI, JALA DEGI BUDGET KO!',
          spokenText: `${spokenPrefix} Flower samjha kya? Ye no-cost E M I fire hai, jala degi budget ko!`,
          highlights: { emi: 'box-crimson', fire: 'crimson' },
        };
      },
      english: () => {
        const spokenPrefix = 'Pure budget fire!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'PURE BUDGET FIRE!',
          displayText: 'THINK IT IS HARMLESS? THAT NO-COST EMI IS FIRE AND WILL BURN YOUR BUDGET!',
          spokenText: `${spokenPrefix} Think it is harmless? That no-cost E M I is fire and will burn your budget!`,
          highlights: { emi: 'box-crimson', fire: 'crimson' },
        };
      },
    },
    {
      id: 'verdict-risky-kgf-empty',
      slot: 'verdict:risky',
      film: 'KGF: Chapter 2',
      year: 2022,
      minDurationMs: 3000,
      hinglish: () => {
        const spokenPrefix = 'Cart khali kar!';
        return {
          kicker: 'FINAL VERDICT // RED ALERT',
          spokenPrefix,
          statText: 'CART KHALI KAR!',
          displayText: 'SAVINGS PE VIOLENCE HAI YE! CART KHALI KAR AUR CHUP-CHAAP BAHAR NIKAL!',
          spokenText: `${spokenPrefix} Savings pe violence hai ye! Cart khali kar aur chup-chaap bahar nikal!`,
          highlights: { violence: 'box-crimson', khali: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Empty the cart!';
        return {
          kicker: 'FINAL VERDICT // DANGER ZONE',
          spokenPrefix,
          statText: 'EMPTY THE CART!',
          displayText: 'PURE VIOLENCE ON YOUR SAVINGS! EMPTY THE CART AND WALK OUT RIGHT NOW!',
          spokenText: `${spokenPrefix} Pure violence on your savings! Empty the cart and walk out right now!`,
          highlights: { violence: 'box-crimson', empty: 'gold' },
        };
      },
    },
  ],

  // =========================================================================
  // BEAT 6D: VERDICT DISASTER — Hard Pass (6 variants, 6 distinct films)
  // =========================================================================
  'verdict:disaster': [
    {
      id: 'verdict-disaster-raazi-ghar',
      slot: 'verdict:disaster',
      film: 'Raazi',
      year: 2018,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Aukaat ke bahar!';
        return {
          kicker: 'FINAL VERDICT // GAME OVER',
          spokenPrefix,
          statText: 'AUKAAT KE BAHAR!',
          displayText: 'YE KHARIDA TOH BANK BALANCE BOLEGA, MUJHE GHAR JANA HAI!',
          spokenText: `${spokenPrefix} Ye kharida toh bank balance bolega, mujhe ghar jana hai!`,
          highlights: { ghar: 'box-crimson', balance: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Not today!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'NOT TODAY!',
          displayText: 'FINANCIAL SELF-SABOTAGE! WISHLIST IT AND LEVEL UP YOUR INCOME FIRST!',
          spokenText: `${spokenPrefix} Financial self-sabotage! Wishlist it and level up your income first!`,
          highlights: { 'self-sabotage!': 'box-crimson', wishlist: 'gold' },
        };
      },
    },
    {
      id: 'verdict-disaster-deewaar-sign',
      slot: 'verdict:disaster',
      film: 'Deewaar',
      year: 1975,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Hard pass hai!';
        return {
          kicker: 'FINAL VERDICT // GAME OVER',
          spokenPrefix,
          statText: 'HARD PASS HAI!',
          displayText: 'JAO PEHLE US AADMI KA SIGN LEKAR AAO JISNE TERA BUDGET LIKHA!',
          spokenText: `${spokenPrefix} Jao pehle us aadmi ka sign lekar aao jisne tera budget likha!`,
          highlights: { sign: 'box-crimson', budget: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Hard pass today!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'HARD PASS TODAY!',
          displayText: 'YOUR BANK STATEMENT JUST CALLED AN EMERGENCY MEETING! WISHLIST THIS FOR LATER!',
          spokenText: `${spokenPrefix} Your bank statement just called an emergency meeting! Wishlist this for later!`,
          highlights: { emergency: 'box-crimson', wishlist: 'gold' },
        };
      },
    },
    {
      id: 'verdict-disaster-hera-pheri-kidney',
      slot: 'verdict:disaster',
      film: 'Hera Pheri',
      year: 2000,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Wishlist kar le!';
        return {
          kicker: 'FINAL VERDICT // WALLET DISASTER',
          spokenPrefix,
          statText: 'WISHLIST KAR LE!',
          displayText: 'KHOPDI TOD SAALE KA! YE KHARIDA TOH RENT KE PAISE GAYAB, WISHLIST KAR!',
          spokenText: `${spokenPrefix} Khopdi tod saale ka! Ye kharida toh rent ke paise gayab, wishlist kar!`,
          highlights: { gayab: 'box-crimson', wishlist: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Total wallet disaster!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'TOTAL WALLET DISASTER!',
          displayText: 'PROTECT YOUR RENT MONEY! WISHLIST THIS DREAM AND COME BACK RICHER!',
          spokenText: `${spokenPrefix} Protect your rent money! Wishlist this dream and come back richer!`,
          highlights: { rent: 'box-crimson', wishlist: 'gold' },
        };
      },
    },
    {
      id: 'verdict-disaster-wasseypur-hazrat',
      slot: 'verdict:disaster',
      film: 'Gangs of Wasseypur',
      year: 2012,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Bankruptcy trailer!';
        return {
          kicker: 'FINAL VERDICT // GAME OVER',
          spokenPrefix,
          statText: 'BANKRUPTCY TRAILER!',
          displayText: 'HAZRAT HAZRAT HAZRAT! YE PURCHASE NAHI, SIDHA BANKRUPTCY KA TRAILER HAI!',
          spokenText: `${spokenPrefix} Hazrat hazrat hazrat! Ye purchase nahi, sidha bankruptcy ka trailer hai!`,
          highlights: { bankruptcy: 'box-crimson', hazrat: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Bankruptcy trailer!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'BANKRUPTCY TRAILER!',
          displayText: 'THIS IS NOT A PURCHASE, IT IS A BANKRUPTCY TRAILER! CLOSE THE TAB!',
          spokenText: `${spokenPrefix} This is not a purchase, it is a bankruptcy trailer! Close the tab!`,
          highlights: { bankruptcy: 'box-crimson', close: 'gold' },
        };
      },
    },
    {
      id: 'verdict-disaster-k3g-chandu',
      slot: 'verdict:disaster',
      film: 'Kabhi Khushi Kabhie Gham',
      year: 2001,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Bilkul mat le!';
        return {
          kicker: 'FINAL VERDICT // GAME OVER',
          spokenPrefix,
          statText: 'BILKUL MAT LE!',
          displayText: 'CHANDU KE CHACHA BHI NAHI BACHA PAYENGE! AUKAAT KE BAHAR HAI, WISHLIST KAR!',
          spokenText: `${spokenPrefix} Chandu ke chacha bhi nahi bacha payenge! Aukaat ke bahar hai, wishlist kar!`,
          highlights: { aukaat: 'box-crimson', wishlist: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Save your future!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'SAVE YOUR FUTURE!',
          displayText: 'NO RESCUE SQUAD CAN SAVE THIS BUDGET! WISHLIST IT FOR FUTURE YOU!',
          spokenText: `${spokenPrefix} No rescue squad can save this budget! Wishlist it for future you!`,
          highlights: { rescue: 'box-crimson', wishlist: 'gold' },
        };
      },
    },
    {
      id: 'verdict-disaster-andaz-gogo',
      slot: 'verdict:disaster',
      film: 'Andaz Apna Apna',
      year: 1994,
      minDurationMs: 3100,
      hinglish: () => {
        const spokenPrefix = 'Passbook behosh!';
        return {
          kicker: 'FINAL VERDICT // GAME OVER',
          spokenPrefix,
          statText: 'PASSBOOK BEHOSH!',
          displayText: 'GOGO JI APNA WALLET SAMBHALO! YE BILL DEKH KE PASSBOOK BEHOSH HO JAYEGI!',
          spokenText: `${spokenPrefix} Gogo ji apna wallet sambhalo! Ye bill dekh ke passbook behosh ho jayegi!`,
          highlights: { behosh: 'box-crimson', gogo: 'gold' },
        };
      },
      english: () => {
        const spokenPrefix = 'Passbook down!';
        return {
          kicker: 'FINAL VERDICT // HARD PASS',
          spokenPrefix,
          statText: 'PASSBOOK DOWN!',
          displayText: 'YOUR PASSBOOK WOULD FAINT AT CHECKOUT! WISHLIST IT AND COME BACK STRONGER!',
          spokenText: `${spokenPrefix} Your passbook would faint at checkout! Wishlist it and come back stronger!`,
          highlights: { faint: 'box-crimson', wishlist: 'gold' },
        };
      },
    },
  ],
};

export const BOLLYWOOD_DIALOGUES: Record<BeatSlotKey, readonly BollywoodDialogueTemplate[]> = {
  intro: [...BASE_BOLLYWOOD_DIALOGUES.intro, ...EXTRA_BOLLYWOOD_DIALOGUES.intro],
  'city-inflation': [
    ...BASE_BOLLYWOOD_DIALOGUES['city-inflation'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['city-inflation'],
  ],
  'work-days': [...BASE_BOLLYWOOD_DIALOGUES['work-days'], ...EXTRA_BOLLYWOOD_DIALOGUES['work-days']],
  'surplus:affordable': [
    ...BASE_BOLLYWOOD_DIALOGUES['surplus:affordable'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['surplus:affordable'],
  ],
  'surplus:unaffordable': [
    ...BASE_BOLLYWOOD_DIALOGUES['surplus:unaffordable'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['surplus:unaffordable'],
  ],
  opportunity: [...BASE_BOLLYWOOD_DIALOGUES.opportunity, ...EXTRA_BOLLYWOOD_DIALOGUES.opportunity],
  'verdict:easy': [
    ...BASE_BOLLYWOOD_DIALOGUES['verdict:easy'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['verdict:easy'],
  ],
  'verdict:stretch': [
    ...BASE_BOLLYWOOD_DIALOGUES['verdict:stretch'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['verdict:stretch'],
  ],
  'verdict:risky': [
    ...BASE_BOLLYWOOD_DIALOGUES['verdict:risky'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['verdict:risky'],
  ],
  'verdict:disaster': [
    ...BASE_BOLLYWOOD_DIALOGUES['verdict:disaster'],
    ...EXTRA_BOLLYWOOD_DIALOGUES['verdict:disaster'],
  ],
};
