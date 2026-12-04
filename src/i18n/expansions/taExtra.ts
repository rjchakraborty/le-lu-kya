import type { LanguagePackExpansion } from '../types';

const taExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'ta-intro-x1',
      film: 'பாஸ் என்கிற பாஸ்கரன்',
      icon: 'சந்தானம்',
      year: 2010,
      kicker: 'காட்சி 01 // கவுண்டர் பஞ்ச்',
      text: (c) => `மச்சி, ${c.title} விலை ${c.priceDisplay}-ஆ? இதை வாங்கினா நண்பேன்டா கூட கடன் தர மாட்டான்டா!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', நண்பேன்டா: 'gold' }),
    },
    {
      id: 'ta-intro-x2',
      film: 'கோலமாவு கோகிலா',
      icon: 'யோகி பாபு',
      year: 2018,
      kicker: 'காட்சி 01 // ஷாக் ரியாக்‌ஷன்',
      text: (c) => `என்னம்மா இப்படி பண்றீங்களேம்மா! ${c.priceDisplay} கொடுத்து ${c.title} வாங்கணுமா? பேங்க் அக்கவுண்ட் அழுவுது!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', அழுவுது: 'crimson' }),
    },
    {
      id: 'ta-intro-x3',
      film: 'சூரரைப் போற்று',
      icon: 'சூர்யா',
      year: 2020,
      kicker: 'காட்சி 01 // மாறா கணக்கு',
      text: (c) => `ஒவ்வொரு ரூபாயும் உழைச்சு சேர்த்தது! ${c.title}-க்கு ${c.priceDisplay} செலவு பண்ணும் முன் நிஜ கணக்கைப் பார்!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', உழைச்சு: 'emerald' }),
    },
  ],
  productReality: [
    {
      id: 'ta-real-x1',
      film: 'ரஜினி முருகன்',
      icon: 'விவேக்',
      year: 2016,
      kicker: 'காட்சி 02 // விவேக் அறிவுரை',
      text: (c) => `${c.cityLabel} வாடகை, கரண்ட் பில் எல்லாம் போனதும் கையில் மிஞ்சுவது ${c.netMonthlyDisplay} தான் — யோசிச்சு செலவு பண்ணு!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', வாடகை: 'crimson' }),
    },
    {
      id: 'ta-real-x2',
      film: 'டாக்டர்',
      icon: 'யோகி பாபு',
      year: 2021,
      kicker: 'காட்சி 02 // மாச கடைசி சோதனை',
      text: (c) => `${c.cityLabel}-ல 10-ஆம் தேதிக்கே சம்பளம் காணாம போயிடுது — இதுல இந்த ஆடம்பரம் தேவையா பாஸ்?`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', காணாம: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'ta-days-x1',
      film: 'பாஸ் என்கிற பாஸ்கரன்',
      icon: 'சந்தானம்',
      year: 2010,
      kicker: 'காட்சி 03 // உழைப்புக் கணக்கு',
      text: (c) => `இந்த ${c.title}-க்காக ${c.workDays} நாள் ஆபீஸ்ல பாஸ் கிட்ட திட்டு வாங்கணும் — வர்த்தா இல்லையா நீயே சொல்லு!`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', ஆபீஸ்ல: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'ta-sok-x1',
      film: 'ஜெயிலர்',
      icon: 'ரஜினிகாந்த்',
      year: 2023,
      kicker: 'காட்சி 04 // ஹுக்கும் பட்ஜெட்',
      text: (c) => `ஹுக்கும்! வெறும் ${c.surplusPct}% மிச்சம் தான் செலவாகும் — தலைவர் ஸ்டைல்ல தைரியமா வாங்கு!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', ஹுக்கும்: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'ta-sbad-x1',
      film: 'மண்டேலா',
      icon: 'யோகி பாபு',
      year: 2021,
      kicker: 'காட்சி 04 // காலி பர்ஸ்',
      text: (c) => `ஐயோ! ${c.surplusPct}% சேமிப்பு காலி ஆகிடும் — மாச கடைசில டீ குடிக்க கூட நண்பனைத் தேடணும்!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', காலி: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'ta-opp-x1',
      film: 'சூரரைப் போற்று',
      icon: 'சூர்யா',
      year: 2020,
      kicker: 'காட்சி 05 // 5 வருட பறப்பு',
      text: (c) => `இதே பணத்தை 5 வருஷம் முதலீடு செய்தால் ${c.futureValue} ஆகும் — கனவு பெருசா இருந்தா கணக்கும் தெளிவா இருக்கணும்!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', கனவு: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'ta-ve-x1',
        film: 'பாஸ் என்கிற பாஸ்கரன்',
        icon: 'சந்தானம்',
        year: 2010,
        kicker: 'கிளைமாக்ஸ் // செம பட்ஜெட்',
        text: () => `நண்பேன்டா! பட்ஜெட் சூப்பரா இருக்கு — ஜாலியா வாங்கிட்டு ஒரு பிரியாணி ட்ரீட் கொடு!`,
        highlights: () => ({ சூப்பரா: 'emerald', பிரியாணி: 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'ta-vs-x1',
        film: 'சிவாஜி',
        icon: 'விவேக்',
        year: 2007,
        kicker: 'கிளைமாக்ஸ் // கொஞ்சம் பொறுமை',
        text: () => `வாங்கலாம், ஆனா கொஞ்சம் வெயிட் பண்ணி ஆஃபர்ல வாங்கினா பேங்க் பேலன்ஸ் சிரிக்கும்!`,
        highlights: () => ({ ஆஃபர்ல: 'box-gold', சிரிக்கும்: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'ta-vr-x1',
        film: 'விக்ரம்',
        icon: 'சூர்யா (ரோலக்ஸ்)',
        year: 2022,
        kicker: 'கிளைமாக்ஸ் // ரோலக்ஸ் வார்னிங்',
        text: () => `லைஃப்டைம் செட்டில்மென்ட் இல்லடா — இது லைஃப்டைம் EMI! இப்போ வேண்டாம், ஒதுங்கி இரு!`,
        highlights: () => ({ EMI: 'box-crimson', வேண்டாம்: 'crimson' }),
      },
    ],
    disaster: [
      {
        id: 'ta-vd-x1',
        film: 'டாக்டர்',
        icon: 'யோகி பாபு',
        year: 2021,
        kicker: 'கிளைமாக்ஸ் // ஓடிப் போயிடு!',
        text: () => `வேண்டாம் சாமி! இப்பவே டேப் மூடு — இதை வாங்கினா பேங்க்ல இருந்து வீட்டுக்கே தேடி வருவாங்க!`,
        highlights: () => ({ மூடு: 'box-crimson', பேங்க்ல: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'ta-hk-car-x1',
        film: 'பாஸ் என்கிற பாஸ்கரன்',
        icon: 'சந்தானம்',
        year: 2010,
        kicker: 'காட்சி 01 // கார் கெத்து',
        text: (c) => `${c.priceDisplay} கொடுத்து ${c.title} ஓட்டினா ஊரே பார்க்கும் — ஆனா பெட்ரோல் பங்க் பில் யாரு கட்டுவா?`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', பெட்ரோல்: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'ta-hk-home-x1',
        film: 'சூரரைப் போற்று',
        icon: 'சூர்யா',
        year: 2020,
        kicker: 'காட்சி 01 // சொந்த வீடு',
        text: (c) => `${c.priceDisplay} வீட்டுக் கனவு பெருசு தான் — 20 வருஷ EMI சுமை உன் சம்பளத்துக்கு ஒத்துவருமா பார்ப்போம்!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '20 வருஷ': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'ta-hk-shaadi-x1',
        film: 'டாக்டர்',
        icon: 'யோகி பாபு',
        year: 2021,
        kicker: 'காட்சி 01 // கல்யாண செலவு',
        text: (c) => `${c.priceDisplay} கல்யாண பட்ஜெட்டா? எவ்வளவு செலவு பண்ணாலும் சொந்தக்காரங்க பாயசம் சரில்லைனு தான் சொல்லுவாங்க!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', பாயசம்: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'ta-hk-quit-x1',
        film: 'விக்ரம்',
        icon: 'கமல்ஹாசன்',
        year: 2022,
        kicker: 'காட்சி 01 // வேலை விடுதல்',
        text: () => `ஆரம்பிக்கலாமா? ஆனா வேலையை விடும் முன் கையில் எத்தனை மாசம் சேமிப்பு இருக்குனு தெளிவா கணக்கு போடு!`,
        highlights: () => ({ ஆரம்பிக்கலாமா: 'gold', சேமிப்பு: 'emerald' }),
      },
    ],
    startup: [
      {
        id: 'ta-hk-start-x1',
        film: 'சூரரைப் போற்று',
        icon: 'சூர்யா',
        year: 2020,
        kicker: 'காட்சி 01 // ஸ்டார்ட்அப் பறப்பு',
        text: (c) => `${c.priceDisplay} முதலீட்டில் சொந்த பிசினஸ் — வெறும் ஐடியா போதாது, கேஷ் ஃப்ளோ தான் உயிர்!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', கேஷ்: 'emerald' }),
      },
    ],
  },
};

export default taExtra;
