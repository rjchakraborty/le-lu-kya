import type { LanguagePackExpansion } from '../types';

const teExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'te-intro-x1',
      film: 'గబ్బర్ సింగ్',
      icon: 'పవన్ కళ్యాణ్',
      year: 2012,
      kicker: 'సీన్ 01 // పవర్ స్టార్ ఎంట్రీ',
      text: (c) => `నాకు కొంచెం తిక్కుంది కానీ దానికి ఓ లెక్కుంది! ${c.title}-కి ${c.priceDisplay} పెట్టే ముందు లెక్క చూద్దాం!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', లెక్క: 'emerald' }),
    },
    {
      id: 'te-intro-x2',
      film: 'RRR',
      icon: 'ఎన్టీఆర్ & రామ్ చరణ్',
      year: 2022,
      kicker: 'సీన్ 01 // మాస్ వార్నింగ్',
      text: (c) => `${c.title} ధర ${c.priceDisplay}! భీమ్ అయినా రామ్ అయినా బడ్జెట్ దాటితే బ్యాంక్ బాలెన్స్ గర్జిస్తుంది!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', గర్జిస్తుంది: 'gold' }),
    },
    {
      id: 'te-intro-x3',
      film: 'దూకుడు',
      icon: 'బ్రహ్మానందం (పద్మశ్రీ)',
      year: 2011,
      kicker: 'సీన్ 01 // కామెడీ షాక్',
      text: (c) => `ఏంటి బాబూ ${c.priceDisplay} పెట్టి ${c.title} కొంటావా? నా గుండె ఒక్కసారిగా ఆగిపోయింది!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', గుండె: 'gold' }),
    },
  ],
  productReality: [
    {
      id: 'te-real-x1',
      film: 'అత్తారింటికి దారేది',
      icon: 'పవన్ కళ్యాణ్',
      year: 2013,
      kicker: 'సీన్ 02 // అసలు నిజం',
      text: (c) => `${c.cityLabel} రెంట్, బిల్లులు పోగా చేతిలో మిగిలేది ${c.netMonthlyDisplay} — ఎక్కడ తగ్గాలో తెలిసినవాడే హీరో!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', హీరో: 'emerald' }),
    },
    {
      id: 'te-real-x2',
      film: 'వెంకీ',
      icon: 'బ్రహ్మానందం',
      year: 2004,
      kicker: 'సీన్ 02 // నెల చివరి కష్టాలు',
      text: (c) => `${c.cityLabel}-లో 10వ తారీఖుకే జీతం మాయం అవుతుంది — ఇంకా ఈ షాపింగ్ చేస్తే అప్పులే మిగులుతాయి!`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', మాయం: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'te-days-x1',
      film: 'బిజినెస్‌మ్యాన్',
      icon: 'మహేష్ బాబు',
      year: 2012,
      kicker: 'సీన్ 03 // కష్టం విలువ',
      text: (c) => `ఈ ${c.title} కోసం ${c.workDays} రోజులు ఆఫీసులో కష్టపడాలి — అంత విలువ ఉందా ఒకసారి ఆలోచించు!`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', ఆలోచించు: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'te-sok-x1',
      film: 'RRR',
      icon: 'ఎన్టీఆర్ & రామ్ చరణ్',
      year: 2022,
      kicker: 'సీన్ 04 // సూపర్ హిట్ బడ్జెట్',
      text: (c) => `కేవలం ${c.surplusPct}% మిగులు మాత్రమే ఖర్చు అవుతుంది — దోస్తీలా బడ్జెట్ సెట్ అయింది, దూసుకుపో!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', దూసుకుపో: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'te-sbad-x1',
      film: 'సన్ ఆఫ్ సత్యమూర్తి',
      icon: 'వెన్నెల కిషోర్',
      year: 2015,
      kicker: 'సీన్ 04 // డేంజర్ బెల్',
      text: (c) => `అమ్మో! ${c.surplusPct}% సేవింగ్స్ ఆవిరైపోతాయి — నెల చివర్లో ఫ్రెండ్స్‌ని అప్పు అడగాల్సి వస్తుంది!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', అప్పు: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'te-opp-x1',
      film: 'అల వైకుంఠపురములో',
      icon: 'అల్లు అర్జున్',
      year: 2020,
      kicker: 'సీన్ 05 // 5 ఏళ్ల మ్యాజిక్',
      text: (c) => `ఇదే డబ్బు 5 ఏళ్లు ఇన్వెస్ట్ చేస్తే ${c.futureValue} అవుతుంది — స్టైల్ ముఖ్యమే కానీ వెల్త్ ఇంకా ముఖ్యం!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', వెల్త్: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'te-ve-x1',
        film: 'గబ్బర్ సింగ్',
        icon: 'పవన్ కళ్యాణ్',
        year: 2012,
        kicker: 'క్లైమాక్స్ // ఫుల్ గ్రీన్ సిగ్నల్',
        text: () => `లెక్క పక్కాగా ఉంది బాస్! నీ బడ్జెట్‌లో ఇట్టే సెట్ అయింది — హ్యాపీగా కొనేయ్!`,
        highlights: () => ({ పక్కాగా: 'emerald', కొనేయ్: 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'te-vs-x1',
        film: 'అత్తారింటికి దారేది',
        icon: 'పవన్ కళ్యాణ్',
        year: 2013,
        kicker: 'క్లైమాక్స్ // కొంచెం ఓపిక',
        text: () => `కొనొచ్చు కానీ ఎక్కడ తగ్గాలో అక్కడ తగ్గు — ఫెస్టివల్ సేల్ వరకు ఆగితే పర్సు సేఫ్!`,
        highlights: () => ({ సేల్: 'box-gold', సేఫ్: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'te-vr-x1',
        film: 'RRR',
        icon: 'ఎన్టీఆర్ & రామ్ చరణ్',
        year: 2022,
        kicker: 'క్లైమాక్స్ // అగ్ని పరీక్ష',
        text: () => `ఇప్పుడే ఈ రిస్క్ తీసుకుంటే ఏడాది మొత్తం EMI మంటల్లో కాలిపోతావ్ — కాస్త ఆగు బ్రో!`,
        highlights: () => ({ EMI: 'box-crimson', ఆగు: 'crimson' }),
      },
    ],
    disaster: [
      {
        id: 'te-vd-x1',
        film: 'దూకుడు',
        icon: 'బ్రహ్మానందం (పద్మశ్రీ)',
        year: 2011,
        kicker: 'క్లైమాక్స్ // పారిపో!',
        text: () => `ఇది కొన్నావంటే బ్యాంక్ వాళ్లు ఇంటి ముందు బ్యాండ్ మేళం వేస్తారు — వెంటనే ట్యాబ్ క్లోజ్ చెయ్!`,
        highlights: () => ({ క్లోజ్: 'box-crimson', బ్యాండ్: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'te-hk-car-x1',
        film: 'గబ్బర్ సింగ్',
        icon: 'పవన్ కళ్యాణ్',
        year: 2012,
        kicker: 'సీన్ 01 // కారు రేంజ్',
        text: (c) => `${c.priceDisplay} పెట్టి ${c.title} కొంటే ఊరంతా చూస్తుంది — కానీ నెల నెలా EMI, పెట్రోల్ బిల్లు నీదే!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', EMI: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'te-hk-home-x1',
        film: 'బాహుబలి',
        icon: 'ప్రభాస్',
        year: 2015,
        kicker: 'సీన్ 01 // సొంత ఇల్లు',
        text: (c) => `${c.priceDisplay} ఇల్లు అంటే 20 ఏళ్ల సామ్రాజ్య బాధ్యత — EMI నీ జీతానికి తట్టుకుంటుందా చూద్దాం!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '20 ఏళ్ల': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'te-hk-shaadi-x1',
        film: 'అదుర్స్',
        icon: 'బ్రహ్మానందం (భట్టు)',
        year: 2010,
        kicker: 'సీన్ 01 // పెళ్లి హంగామా',
        text: (c) => `${c.priceDisplay} పెళ్లి బడ్జెటా? ఎంత గ్రాండ్‌గా చేసినా బంధువులు బిర్యానీలో ఉప్పు తక్కువనే అంటారు!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', బిర్యానీలో: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'te-hk-quit-x1',
        film: 'RRR',
        icon: 'ఎన్టీఆర్ & రామ్ చరణ్',
        year: 2022,
        kicker: 'సీన్ 01 // జాబ్ రిజైన్',
        text: () => `ఉద్యోగం మానేయడానికి ధైర్యం కావాలి — కానీ అంతకంటే ముందు చేతిలో ఎన్ని నెలల సేవింగ్స్ ఉన్నాయో చూడు!`,
        highlights: () => ({ ధైర్యం: 'gold', సేవింగ్స్: 'emerald' }),
      },
    ],
    startup: [
      {
        id: 'te-hk-start-x1',
        film: 'బిజినెస్‌మ్యాన్',
        icon: 'మహేష్ బాబు',
        year: 2012,
        kicker: 'సీన్ 01 // స్టార్టప్ లెక్క',
        text: (c) => `${c.priceDisplay} పెట్టుబడితో బిజినెస్ — డైలాగులతో కాదు, క్యాష్ ఫ్లోతో కంపెనీ నడుస్తుంది!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', క్యాష్: 'emerald' }),
      },
    ],
  },
};

export default teExtra;
