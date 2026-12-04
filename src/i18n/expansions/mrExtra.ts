import type { LanguagePackExpansion } from '../types';

const mrExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'mr-intro-x1',
      film: 'धूमधडाका',
      icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
      year: 1985,
      kicker: 'प्रसंग ०१ // लक्ष्याचा धक्का',
      text: (c) => `अरे बापरे! ${c.title} साठी ${c.priceDisplay}? हे बिल बघून माझ्या डोळ्यांसमोर काजवे चमकले!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', काजवे: 'gold' }),
    },
    {
      id: 'mr-intro-x2',
      film: 'सैराट',
      icon: 'रिंकू राजगुरू (आर्ची)',
      year: 2016,
      kicker: 'प्रसंग ०१ // आर्चीचा इशारा',
      text: (c) => `मराठीत सांगितलेलं कळत नाही का? ${c.priceDisplay} चं ${c.title} घेण्याआधी खिशाचा हिशोब बघ!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', हिशोब: 'emerald' }),
    },
    {
      id: 'mr-intro-x3',
      film: 'दे धक्का',
      icon: 'मकरंद अनासपुरे',
      year: 2008,
      kicker: 'प्रसंग ०१ // गावरान सत्य',
      text: (c) => `भावा, ${c.title} वर ${c.priceDisplay} उडवायचेत? आधी बँक बॅलन्सला विचारून घे, नाहीतर दे धक्का बसेल!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', धक्का: 'crimson' }),
    },
  ],
  productReality: [
    {
      id: 'mr-real-x1',
      film: 'झपाटलेला',
      icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
      year: 1993,
      kicker: 'प्रसंग ०२ // तात्या विंचू बजेट',
      text: (c) => `${c.cityLabel} मधलं भाडं आणि बिलं कापून हातात फक्त ${c.netMonthlyDisplay} उरतात — वरून हे महागडे शौक!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', भाडं: 'crimson' }),
    },
    {
      id: 'mr-real-x2',
      film: 'जत्रा',
      icon: 'भरत जाधव',
      year: 2006,
      kicker: 'प्रसंग ०२ // पगाराचा प्रवास',
      text: (c) => `${c.cityLabel} मध्ये १ तारखेला पगार येतो आणि १० तारखेला गायब होतो — हेच खरं वास्तव आहे!`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', गायब: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'mr-days-x1',
      film: 'अशी ही बनवाबनवी',
      icon: 'अशोक सराफ (धनंजय माने)',
      year: 1988,
      kicker: 'प्रसंग ०३ // कष्टाचे दिवस',
      text: (c) => `हा ${c.title} घेण्यासाठी ${c.workDays} दिवस ऑफिसमध्ये घाम गाळावा लागेल — एवढं खरंच गरजेचं आहे का?`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', घाम: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'mr-sok-x1',
      film: 'धूमधडाका',
      icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
      year: 1985,
      kicker: 'प्रसंग ०४ // झकास बजेट',
      text: (c) => `एकदम झकास! फक्त ${c.surplusPct}% बचत लागेल — बिनधास्त घे आणि मित्रांना वडापाव पार्टी दे!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', झकास: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'mr-sbad-x1',
      film: 'सैराट',
      icon: 'रिंकू राजगुरू (आर्ची)',
      year: 2016,
      kicker: 'प्रसंग ०४ // धोक्याचा इशारा',
      text: (c) => `${c.surplusPct}% बचत एका झटक्यात उडून जाईल — महिन्याच्या शेवटी उधार मागायची वेळ येईल!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', उधार: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'mr-opp-x1',
      film: 'नटसम्राट',
      icon: 'नाना पाटेकर',
      year: 2016,
      kicker: 'प्रसंग ०५ // ५ वर्षांचा खेळ',
      text: (c) => `हीच रक्कम ५ वर्षे गुंतवली असती तर ${c.futureValue} झाली असती — उद्याची काळजी आजच घ्या!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', काळजी: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'mr-ve-x1',
        film: 'धूमधडाका',
        icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
        year: 1985,
        kicker: 'क्लायमॅक्स // एकदम भारी!',
        text: () => `एकदम भारी हिशोब आहे मित्रा! खिशावर अजिबात ताण नाही — आनंदानं खरेदी कर!`,
        highlights: () => ({ भारी: 'emerald', आनंदानं: 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'mr-vs-x1',
        film: 'अशी ही बनवाबनवी',
        icon: 'अशोक सराफ (धनंजय माने)',
        year: 1988,
        kicker: 'क्लायमॅक्स // थोडं थांबा',
        text: () => `घेऊ शकता, पण जरा थांबून दिवाळी सेल किंवा बोनसची वाट पाहिली तर खिसा हसेल!`,
        highlights: () => ({ थांबून: 'box-gold', हसेल: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'mr-vr-x1',
        film: 'सैराट',
        icon: 'रिंकू राजगुरू (आर्ची)',
        year: 2016,
        kicker: 'क्लायमॅक्स // वेडेपणा नको',
        text: () => `उगाच भावनेच्या भरात निर्णय घेऊ नकोस — नाहीतर वर्षभर फक्त EMI चे हप्ते मोजत बसशील!`,
        highlights: () => ({ EMI: 'box-crimson', हप्ते: 'crimson' }),
      },
    ],
    disaster: [
      {
        id: 'mr-vd-x1',
        film: 'झपाटलेला',
        icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
        year: 1993,
        kicker: 'क्लायमॅक्स // पळा रे!',
        text: () => `ओम फट स्वाहा! आताच्या आता टॅब बंद कर — हे घेतलंस तर बँकवाले दारात येऊन बसतील!`,
        highlights: () => ({ स्वाहा: 'box-crimson', बंद: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'mr-hk-car-x1',
        film: 'धूमधडाका',
        icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)',
        year: 1985,
        kicker: 'प्रसंग ०१ // गाडीचा थाट',
        text: (c) => `${c.priceDisplay} ची ${c.title} गल्लीत उभी राहील — पण पेट्रोल आणि EMI चा भुर्दंड कोण भरणार?`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', EMI: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'mr-hk-home-x1',
        film: 'नटसम्राट',
        icon: 'नाना पाटेकर',
        year: 2016,
        kicker: 'प्रसंग ०१ // स्वतःचं घर',
        text: (c) => `कुणी घर देता का घर? ${c.priceDisplay} चं घर घेताना २० वर्षांच्या हप्त्यांचा हिशोब पक्का हवा!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '२० वर्षांच्या': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'mr-hk-shaadi-x1',
        film: 'दे धक्का',
        icon: 'मकरंद अनासपुरे',
        year: 2008,
        kicker: 'प्रसंग ०१ // लग्नाचा खर्च',
        text: (c) => `${c.priceDisplay} चं लग्न! कितीही खर्च केला तरी पाहुणे गुलाबजाम थंड होते असंच बोलून जातात!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', गुलाबजाम: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'mr-hk-quit-x1',
        film: 'सैराट',
        icon: 'रिंकू राजगुरू (आर्ची)',
        year: 2016,
        kicker: 'प्रसंग ०१ // नोकरीचा निर्णय',
        text: () => `नोकरी सोडायची हिंमत भारी आहे — पण आधी हातात किती महिन्यांची बचत आहे ते नीट तपासून घे!`,
        highlights: () => ({ हिंमत: 'gold', बचत: 'emerald' }),
      },
    ],
    startup: [
      {
        id: 'mr-hk-start-x1',
        film: 'अशी ही बनवाबनवी',
        icon: 'अशोक सराफ (धनंजय माने)',
        year: 1988,
        kicker: 'प्रसंग ०१ // धंद्याचं गणित',
        text: (c) => `${c.priceDisplay} भांडवल टाकून स्टार्टअप? बनवाबनवी नको — खरा नफा आणि कॅशफ्लो बघ!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', कॅशफ्लो: 'emerald' }),
      },
    ],
  },
};

export default mrExtra;
