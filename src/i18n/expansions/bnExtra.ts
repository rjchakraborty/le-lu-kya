import type { LanguagePackExpansion } from '../types';

const bnExtra: LanguagePackExpansion = {
  productIntro: [
    {
      id: 'bn-intro-x1',
      film: 'সোনার কেল্লা',
      icon: 'সন্তোষ দত্ত (জটায়ু)',
      year: 1974,
      kicker: 'দৃশ্য ০১ // হাইলি সাসপিশাস',
      text: (c) => `হাইলি সাসপিশাস মশাই! ${c.title}-এর দাম ${c.priceDisplay}? এ তো দেখছি পকেটের ওপর ডাইরেক্ট অ্যাটাক!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-crimson', সাসপিশাস: 'gold' }),
    },
    {
      id: 'bn-intro-x2',
      film: 'হীরক রাজার দেশে',
      icon: 'উৎপল দত্ত',
      year: 1980,
      kicker: 'দৃশ্য ০১ // রাজকীয় জেরা',
      text: (c) => `এ বড় কঠিন ঠাঁই! ${c.priceDisplay} দিয়ে ${c.title} কিনতে গেলে তো রাজকোষ একদম ফতুর হয়ে যাবে!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', রাজকোষ: 'crimson' }),
    },
    {
      id: 'bn-intro-x3',
      film: 'সাড়ে চুয়াত্তর',
      icon: 'ভানু বন্দ্যোপাধ্যায়',
      year: 1953,
      kicker: 'দৃশ্য ০১ // মাসিমা অ্যালার্ট',
      text: (c) => `মাসিমা, মালপোয়া খামু না — আগে দেখেন ${c.title}-এর ${c.priceDisplay} বিল দেখে আমার মাথা ঘুরতাছে!`,
      highlights: (c) => ({ [c.priceDisplay]: 'box-gold', মালপোয়া: 'emerald' }),
    },
  ],
  productReality: [
    {
      id: 'bn-real-x1',
      film: 'জয় বাবা ফেলুনাথ',
      icon: 'সন্তোষ দত্ত (জটায়ু)',
      year: 1979,
      kicker: 'দৃশ্য ০২ // মগজাস্ত্র সত্য',
      text: (c) => `ফেলুবাবু, ${c.cityLabel}-এ বাড়িভাড়া আর বাজারের পর হাতে থাকে মাত্র ${c.netMonthlyDisplay} — এ যে ভয়াবহ ব্যাপার!`,
      highlights: (c) => ({ [c.netMonthlyDisplay]: 'box-gold', ভয়াবহ: 'crimson' }),
    },
    {
      id: 'bn-real-x2',
      film: 'টনিক',
      icon: 'পরাণ বন্দ্যোপাধ্যায়',
      year: 2021,
      kicker: 'দৃশ্য ০২ // আসল জীবন',
      text: (c) => `শোনো ভাই, ${c.cityLabel}-এ মাস শেষে ব্যাঙ্ক ব্যালেন্স দেখলেই বোঝা যায় শখ আর সামর্থ্যের ফারাক কতটা!`,
      highlights: (c) => ({ [c.cityLabel]: 'gold', সামর্থ্যের: 'crimson' }),
    },
  ],
  productWorkDays: [
    {
      id: 'bn-days-x1',
      film: 'সাড়ে চুয়াত্তর',
      icon: 'ভানু বন্দ্যোপাধ্যায়',
      year: 1953,
      kicker: 'দৃশ্য ০৩ // ঘামের দাম',
      text: (c) => `একটা ${c.title}-এর জন্য ${c.workDays} দিন অফিসে বসের ঝাড়ি খেতে হবে — ভাবেন, সত্যিই দরকার আছে?`,
      highlights: (c) => ({ [String(c.workDays ?? '')]: 'box-gold', অফিসে: 'crimson' }),
    },
  ],
  productSurplusOk: [
    {
      id: 'bn-sok-x1',
      film: 'সোনার কেল্লা',
      icon: 'সন্তোষ দত্ত (জটায়ু)',
      year: 1974,
      kicker: 'দৃশ্য ০৪ // ফ্যান্টাস্টিক বাজেট',
      text: (c) => `ফ্যান্টাস্টিক! মাত্র ${c.surplusPct}% উদ্বৃত্ত খরচ হবে — নিশ্চিন্তে কিনুন, একদম সুপারহিট হিসেব!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'emerald', ফ্যান্টাস্টিক: 'gold' }),
    },
  ],
  productSurplusBad: [
    {
      id: 'bn-sbad-x1',
      film: 'হীরক রাজার দেশে',
      icon: 'উৎপল দত্ত',
      year: 1980,
      kicker: 'দৃশ্য ০৪ // বিপদ সংকেত',
      text: (c) => `হায় হায়! ${c.surplusPct}% উদ্বৃত্ত উড়ে যাবে — মাসের শেষে ধার করে চপ-মুড়ি খেতে হবে!`,
      highlights: (c) => ({ [`${c.surplusPct}%`]: 'box-crimson', ধার: 'crimson' }),
    },
  ],
  productOpportunity: [
    {
      id: 'bn-opp-x1',
      film: 'টনিক',
      icon: 'পরাণ বন্দ্যোপাধ্যায়',
      year: 2021,
      kicker: 'দৃশ্য ০৫ // ৫ বছরের খেলা',
      text: (c) => `এই টাকাটা ৫ বছর জমিয়ে রাখলে হবে ${c.futureValue} — বয়স বাড়লে এই সঞ্চয়ই আসল টনিক!`,
      highlights: (c) => ({ [c.futureValue]: 'box-gold', টনিক: 'emerald' }),
    },
  ],
  verdicts: {
    easy: [
      {
        id: 'bn-ve-x1',
        film: 'সোনার কেল্লা',
        icon: 'সন্তোষ দত্ত (জটায়ু)',
        year: 1974,
        kicker: 'ক্লাইম্যাক্স // দারুণ সিদ্ধান্ত',
        text: () => `একেবারে দুর্দান্ত! পকেট একদম ফিট — হাসিমুখে কিনে ফেলুন, জটায়ু অ্যাপ্রুভ করল!`,
        highlights: () => ({ দুর্দান্ত: 'emerald', জটায়ু: 'gold' }),
      },
    ],
    stretch: [
      {
        id: 'bn-vs-x1',
        film: 'টনিক',
        icon: 'পরাণ বন্দ্যোপাধ্যায়',
        year: 2021,
        kicker: 'ক্লাইম্যাক্স // একটু ভাবুন',
        text: () => `কেনা যাবে ঠিকই, তবে একটু ধৈর্য ধরে পুজোর ডিসকাউন্টে নিলে মন আর পকেট দুটোই শান্তি পাবে!`,
        highlights: () => ({ ধৈর্য: 'box-gold', শান্তি: 'emerald' }),
      },
    ],
    risky: [
      {
        id: 'bn-vr-x1',
        film: 'হীরক রাজার দেশে',
        icon: 'উৎপল দত্ত',
        year: 1980,
        kicker: 'ক্লাইম্যাক্স // সাবধানবাণী',
        text: () => `থামুন মশাই! এই হঠকারিতা করলে আগামী এক বছর ব্যাঙ্কের কিস্তি গুনতে গুনতে ঘুম উড়ে যাবে!`,
        highlights: () => ({ থামুন: 'box-crimson', কিস্তি: 'crimson' }),
      },
    ],
    disaster: [
      {
        id: 'bn-vd-x1',
        film: 'সাড়ে চুয়াত্তর',
        icon: 'ভানু বন্দ্যোপাধ্যায়',
        year: 1953,
        kicker: 'ক্লাইম্যাক্স // পালাও রে!',
        text: () => `ওরে বাবা! এখনই ব্রাউজার বন্ধ করেন — এটা কিনলে ব্যাঙ্ক ম্যানেজার রোজ সকালে চা খেতে চলে আসবে!`,
        highlights: () => ({ বন্ধ: 'box-crimson', ব্যাঙ্ক: 'gold' }),
      },
    ],
  },
  lifeHooks: {
    car: [
      {
        id: 'bn-hk-car-x1',
        film: 'সোনার কেল্লা',
        icon: 'সন্তোষ দত্ত (জটায়ু)',
        year: 1974,
        kicker: 'দৃশ্য ০১ // গাড়ির শখ',
        text: (c) => `${c.priceDisplay} দিয়ে ${c.title} চড়বেন? বেশ, কিন্তু পেট্রোল আর EMI-এর রহস্যটা আগে ফেলুদার মতো ভেদ করুন!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', EMI: 'crimson' }),
      },
    ],
    home: [
      {
        id: 'bn-hk-home-x1',
        film: 'হীরক রাজার দেশে',
        icon: 'উৎপল দত্ত',
        year: 1980,
        kicker: 'দৃশ্য ০১ // নিজের ফ্ল্যাট',
        text: (c) => `${c.priceDisplay}-এর ফ্ল্যাট মানে ২০ বছরের হোম লোন — রাজপ্রাসাদ বানানোর আগে আসল হিসেব দেখুন!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', '২০ বছরের': 'crimson' }),
      },
    ],
    shaadi: [
      {
        id: 'bn-hk-shaadi-x1',
        film: 'সাড়ে চুয়াত্তর',
        icon: 'ভানু বন্দ্যোপাধ্যায়',
        year: 1953,
        kicker: 'দৃশ্য ০১ // বিয়ের ভোজ',
        text: (c) => `${c.priceDisplay} খরচে বিয়ে! আরে মশাই, যত ভালোই মাটন খাওয়ান, পাড়ার কাকু ঠিক বলবে নুন কম হয়েছে!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', মাটন: 'crimson' }),
      },
    ],
    'quit-job': [
      {
        id: 'bn-hk-quit-x1',
        film: 'টনিক',
        icon: 'পরাণ বন্দ্যোপাধ্যায়',
        year: 2021,
        kicker: 'দৃশ্য ০১ // চাকরি ছাড়ার ভাবনা',
        text: () => `চাকরি ছেড়ে একটু শ্বাস নিতে ইচ্ছে করেই — শুধু দেখে নিন সঞ্চয় দিয়ে সংসার কত মাস চলবে!`,
        highlights: () => ({ সঞ্চয়: 'emerald', সংসার: 'gold' }),
      },
    ],
    startup: [
      {
        id: 'bn-hk-start-x1',
        film: 'জয় বাবা ফেলুনাথ',
        icon: 'সৌমিত্র চট্টোপাধ্যায় (ফেলুদা)',
        year: 1979,
        kicker: 'দৃশ্য ০১ // ব্যবসার ছক',
        text: (c) => `${c.priceDisplay} পুঁজি নিয়ে স্টার্টআপ? মগজাস্ত্র কাজে লাগান — আবেগ নয়, ক্যাশফ্লো আসল!`,
        highlights: (c) => ({ [c.priceDisplay]: 'box-gold', ক্যাশফ্লো: 'emerald' }),
      },
    ],
  },
};

export default bnExtra;
