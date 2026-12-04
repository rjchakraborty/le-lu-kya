import type { LanguagePackExpansion } from '../types';

const enExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'en-intro-x1',
      film: 'Chup Chup Ke',
      icon: 'Rajpal Yadav',
      year: 2006,
      kicker: 'SCENE 01 // PANIC ENTRY',
      text: (c) => `Mujhe sab aata hai! Except how you plan to pay ${c.priceDisplay} for ${c.title} without fainting!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', fainting: 'gold' }),
    },
    {
      id: 'en-intro-x2',
      film: 'Stree',
      icon: 'Pankaj Tripathi',
      year: 2018,
      kicker: 'SCENE 01 // GURUJEE WISDOM',
      text: (c) => `Dekhiye, before dropping ${c.priceDisplay} on ${c.title}, ask your bank account first — safety comes first!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', safety: 'emerald' }),
    },
    {
      id: 'en-intro-x3',
      film: 'Munna Bhai M.B.B.S.',
      icon: 'Sanjay Dutt (Munna Bhai)',
      year: 2003,
      kicker: 'SCENE 01 // CIRCUIT ALERT',
      text: (c) => `Ae Circuit! Bhai wants a ${c.priceDisplay} ${c.title} — tension nahi lene ka, let us check the real math!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', math: 'emerald' }),
    },
  ],
  productReality: [
    {
      id: 'en-real-x1',
      film: 'Bhool Bhulaiyaa',
      icon: 'Rajpal Yadav',
      year: 2007,
      kicker: 'SCENE 02 // PAANI-PAANI TRUTH',
      text: (c) => `After ${c.cityLabel} rent, bills, and tax, only ${c.netMonthlyDisplay} actually lands in your hand!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', rent: 'crimson' }),
    },
    {
      id: 'en-real-x2',
      film: 'The Family Man',
      icon: 'Manoj Bajpayee',
      year: 2019,
      kicker: 'SCENE 02 // MINIMUM GUY MATH',
      text: (c) => `In ${c.cityLabel}, salary arrives on the 1st and disappears by the 10th — do not be a minimum-savings guy!`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', disappears: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'en-days-x1',
      film: 'Mirzapur',
      icon: 'Pankaj Tripathi',
      year: 2018,
      kicker: 'SCENE 03 // OFFICE SWEAT',
      text: (c) => `That ${c.title} costs ${c.workDays} full days of office meetings and status updates — yeh bhi theek hai kya?`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', meetings: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'en-sok-x1',
      film: 'Munna Bhai M.B.B.S.',
      icon: 'Sanjay Dutt (Munna Bhai)',
      year: 2003,
      kicker: 'SCENE 04 // JADOO KI JHAPPI',
      text: (c) => `Bole toh solid budget, boss! Only ${c.surplusPct}% of your surplus — give yourself a Jadoo Ki Jhappi!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', solid: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'en-sbad-x1',
      film: 'Phir Hera Pheri',
      icon: 'Rajpal Yadav',
      year: 2006,
      kicker: 'SCENE 04 // WALLET WIPEOUT',
      text: (c) => `Mera paisa doob gaya! This eats ${c.surplusPct}% of your surplus — get ready for month-end Maggi!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', Maggi: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'en-opp-x1',
      film: 'Mirzapur',
      icon: 'Pankaj Tripathi',
      year: 2018,
      kicker: 'SCENE 05 // 5-YEAR POWER',
      text: (c) => `Invested quietly, this exact cash grows to ${c.futureValue} in 5 years — desire is fine, wisdom pays!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', wisdom: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'en-ve-x1',
        film: 'Munna Bhai M.B.B.S.',
        icon: 'Sanjay Dutt (Munna Bhai)',
        year: 2003,
        kicker: 'CLIMAX // FULL APPROVAL',
        text: () => `Tension nahi lene ka, Mamu! Your numbers are rock-solid — buy it guilt-free and treat your friends!`,
        highlights: () => ({ 'rock-solid': 'emerald', 'guilt-free': 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'en-vs-x1',
        film: 'Stree',
        icon: 'Pankaj Tripathi',
        year: 2018,
        kicker: 'CLIMAX // PAUSE & SAVE',
        text: () => `You can pull it off, but waiting for a festive sale or bonus will keep your wallet smiling!`,
        highlights: () => ({ waiting: 'box-gold', smiling: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'en-vr-x1',
        film: 'Gangs of Wasseypur',
        icon: 'Manoj Bajpayee',
        year: 2012,
        kicker: 'CLIMAX // RED ALERT',
        text: () => `Buying this on ego will haunt your next 12 salary credits — step back before the EMI trap snaps!`,
        highlights: () => ({ ego: 'crimson', EMI: 'box-crimson' }),
      },
    ],
    disaster: [
      {
        id: 'en-vd-x1',
        film: 'Chup Chup Ke',
        icon: 'Rajpal Yadav',
        year: 2006,
        kicker: 'CLIMAX // RUN AWAY!',
        text: () => `Close the checkout tab right now! One swipe and recovery agents will start ringing your doorbell!`,
        highlights: () => ({ Close: 'box-crimson', doorbell: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'en-hk-car-x1',
        film: 'Munna Bhai M.B.B.S.',
        icon: 'Arshad Warsi (Circuit)',
        year: 2003,
        kicker: 'SCENE 01 // CAR SWAG',
        text: (c) => `Bhai, a ${c.priceDisplay} ${c.title} turns heads — just make sure fuel, insurance, and EMI do not turn your stomach!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', EMI: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'en-hk-home-x1',
        film: 'Mirzapur',
        icon: 'Pankaj Tripathi',
        year: 2018,
        kicker: 'SCENE 01 // HOME THRONE',
        text: (c) => `A ${c.priceDisplay} home is a 20-year throne — let us check if your salary can carry the crown comfortably!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '20-year': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'en-hk-shaadi-x1',
        film: 'Chup Chup Ke',
        icon: 'Rajpal Yadav',
        year: 2006,
        kicker: 'SCENE 01 // BARAAT BILL',
        text: (c) => `A ${c.priceDisplay} wedding! Remember: Fufaji will still complain the paneer had less salt!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', Fufaji: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'en-hk-quit-x1',
        film: 'The Family Man',
        icon: 'Manoj Bajpayee',
        year: 2019,
        kicker: 'SCENE 01 // RESIGNATION MAIL',
        text: () => `Sending that resignation email feels epic — just verify how many months your savings survive without a paycheck!`,
        highlights: () => ({ epic: 'gold', savings: 'emerald' }),
      },
    ],
    startup: [
      {
        id: 'en-hk-start-x1',
        film: 'Phir Hera Pheri',
        icon: 'Akshay Kumar',
        year: 2006,
        kicker: 'SCENE 01 // FOUNDER SCHEME',
        text: (c) => `This is not a 25-day money-doubler — let us stress-test your ${c.priceDisplay} startup runway!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', runway: 'emerald' }),
      },
    ],
  },
};

export default enExtra;
