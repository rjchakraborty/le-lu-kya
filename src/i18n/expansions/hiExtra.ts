import type { LanguagePackExpansion } from '../types';

const hiExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'hi-intro-x1',
      film: 'चुप चुप के',
      icon: 'राजपाल यादव (बंड्या)',
      year: 2006,
      kicker: 'सीन 01 // झटका एंट्री',
      text: (c) => `अरे मुझे तो सब आता है! लेकिन ${c.title} का ${c.priceDisplay} बिल देखकर दिमाग का दही हो गया!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', दिमाग: 'gold' }),
    },
    {
      id: 'hi-intro-x2',
      film: 'स्त्री',
      icon: 'पंकज त्रिपाठी',
      year: 2018,
      kicker: 'सीन 01 // गुरुजी की चेतावनी',
      text: (c) => `देखिए, ${c.title} पर ${c.priceDisplay} लगाने से पहले बैंक बैलेंस से पूछ लेना ज़रूरी है — सबकी सुरक्षा इसी में है!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', सुरक्षा: 'emerald' }),
    },
    {
      id: 'hi-intro-x3',
      film: 'मुन्ना भाई एम.बी.बी.एस.',
      icon: 'संजय दत्त (मुन्ना भाई)',
      year: 2003,
      kicker: 'सीन 01 // सर्किट अलर्ट',
      text: (c) => `ए सर्किट! ये भाई ${c.priceDisplay} का ${c.title} लेने जा रहा है — टेंशन नहीं लेने का, पहले हिसाब देखने का!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', हिसाब: 'emerald' }),
    },
  ],
  productReality: [
    {
      id: 'hi-real-x1',
      film: 'भूल भुलैया',
      icon: 'राजपाल यादव (छोटा पंडित)',
      year: 2007,
      kicker: 'सीन 02 // पानी-पानी सच',
      text: (c) => `अरे पानी! ${c.cityLabel} का रेंट और बिल काटकर हाथ में सिर्फ़ ${c.netMonthlyDisplay} बचते हैं — ऊपर से ये शॉपिंग!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', रेंट: 'crimson' }),
    },
    {
      id: 'hi-real-x2',
      film: 'गैंग्स ऑफ़ वासेपुर',
      icon: 'मनोज बाजपेयी (सरदार ख़ान)',
      year: 2012,
      kicker: 'सीन 02 // असली औकात',
      text: (c) => `${c.cityLabel} में सैलरी आती है एक दिन और टैक्स, रेंट, बिजली सबका बदला लेता है तुम्हारा बैंक अकाउंट!`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', बदला: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'hi-days-x1',
      film: 'मिर्ज़ापुर',
      icon: 'पंकज त्रिपाठी (कालीन भैया)',
      year: 2018,
      kicker: 'सीन 03 // पसीने की कीमत',
      text: (c) => `इस ${c.title} के लिए ${c.workDays} दिन ऑफिस में बैठकर जी-हज़ूरी करनी पड़ेगी — सोच लो, ये भी ठीक है क्या?`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', ऑफिस: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'hi-sok-x1',
      film: 'लगे रहो मुन्ना भाई',
      icon: 'संजय दत्त (मुन्ना भाई)',
      year: 2006,
      kicker: 'सीन 04 // जादू की झप्पी',
      text: (c) => `बोले तो एकदम मस्त बजट है बॉस! सिर्फ़ ${c.surplusPct}% बचत जाएगी — खुद को एक जादू की झप्पी दे दे!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', मस्त: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'hi-sbad-x1',
      film: 'फिर हेरा फेरी',
      icon: 'राजपाल यादव (पप्पू)',
      year: 2006,
      kicker: 'सीन 04 // बंटाधार अलर्ट',
      text: (c) => `अरे मेरा पैसा डूब गया! ये खरीदा तो ${c.surplusPct}% बचत स्वाहा — महीने के आख़िर में उधार माँगना पड़ेगा!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', स्वाहा: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'hi-opp-x1',
      film: 'मिर्ज़ापुर',
      icon: 'पंकज त्रिपाठी (कालीन भैया)',
      year: 2018,
      kicker: 'सीन 05 // 5 साल का खेल',
      text: (c) => `आज यही रकम सही जगह लगा दो तो 5 साल में ${c.futureValue} बन जाएगी — शौक़ ज़रूरी है, लेकिन अक़्ल भी!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', अक़्ल: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'hi-ve-x1',
        film: 'मुन्ना भाई एम.बी.बी.एस.',
        icon: 'संजय दत्त (मुन्ना भाई)',
        year: 2003,
        kicker: 'क्लाइमेक्स // फुल अप्रूवल',
        text: () => `अरे टेंशन नहीं लेने का मामू! बजट एकदम सॉलिड है — बिंदास ख़रीद और पार्टी दे!`,
        highlights: () => ({ सॉलिड: 'emerald', बिंदास: 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'hi-vs-x1',
        film: 'स्त्री',
        icon: 'पंकज त्रिपाठी',
        year: 2018,
        kicker: 'क्लाइमेक्स // संभलकर कदम',
        text: () => `ले तो सकते हो, लेकिन थोड़ा रुककर सेल या बोनस का इंतज़ार कर लो — जेब को सुकून मिलेगा!`,
        highlights: () => ({ रुककर: 'box-gold', सुकून: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'hi-vr-x1',
        film: 'गैंग्स ऑफ़ वासेपुर',
        icon: 'मनोज बाजपेयी (सरदार ख़ान)',
        year: 2012,
        kicker: 'क्लाइमेक्स // खतरे की घंटी',
        text: () => `देखो बेटा, ईगो में आकर ये फैसला लिया तो अगली 12 सैलरी सिर्फ़ किश्तों में रोएगी!`,
        highlights: () => ({ ईगो: 'crimson', किश्तों: 'box-crimson' }),
      },
    ],
    disaster: [
      {
        id: 'hi-vd-x1',
        film: 'चुप चुप के',
        icon: 'राजपाल यादव (बंड्या)',
        year: 2006,
        kicker: 'क्लाइमेक्स // भागो रे!',
        text: () => `भागो! टैब बंद करो! ये लिया तो बैंक वाले घर के बाहर ढोल बजाने आ जाएंगे!`,
        highlights: () => ({ भागो: 'box-crimson', ढोल: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'hi-hk-car-x1',
        film: 'मुन्ना भाई एम.बी.बी.एस.',
        icon: 'अरशद वारसी (सर्किट)',
        year: 2003,
        kicker: 'सीन 01 // गाड़ी का स्वैग',
        text: (c) => `ए भाई! ${c.priceDisplay} की ${c.title} चमकेगी तो मोहल्ला देखेगा — लेकिन पेट्रोल और EMI का बिल कौन भरेगा?`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', EMI: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'hi-hk-home-x1',
        film: 'मिर्ज़ापुर',
        icon: 'पंकज त्रिपाठी (कालीन भैया)',
        year: 2018,
        kicker: 'सीन 01 // अपने घर की गद्दी',
        text: (c) => `${c.priceDisplay} का घर लेना गद्दी संभालने जैसा है — 20 साल की किश्त झेलने की ताकत है न?`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '20 साल': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'hi-hk-shaadi-x1',
        film: 'चुप चुप के',
        icon: 'राजपाल यादव (बंड्या)',
        year: 2006,
        kicker: 'सीन 01 // बारात बजट',
        text: (c) => `${c.priceDisplay} की शादी! अरे फूफाजी तो फिर भी पनीर में नमक कम बोलकर निकल जाएंगे!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', फूफाजी: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'hi-hk-quit-x1',
        film: 'द फैमिली मैन',
        icon: 'मनोज बाजपेयी',
        year: 2019,
        kicker: 'सीन 01 // रेज़िग्नेशन मेल',
        text: () => `बॉस को गुडबाय बोलना बड़ा अच्छा लगता है — बस चेक कर लो कि बिना सैलरी के घर कितने महीने चलेगा!`,
        highlights: () => ({ गुडबाय: 'gold', सैलरी: 'crimson' }),
      },
    ],
    startup: [
      {
        id: 'hi-hk-start-x1',
        film: 'फिर हेरा फेरी',
        icon: 'अक्षय कुमार (राजू)',
        year: 2006,
        kicker: 'सीन 01 // फाउंडर स्कीम',
        text: (c) => `25 दिन में पैसा डबल वाली स्कीम नहीं है ये! ${c.priceDisplay} लगाकर स्टार्टअप का असली गणित देखो!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', स्टार्टअप: 'emerald' }),
      },
    ],
  },
};

export default hiExtra;
