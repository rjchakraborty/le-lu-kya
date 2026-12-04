import type { DecisionResult, IncomePeriod, VerdictTier } from '../types';
import type { LocaleCode } from './types';

export interface FormAndReceiptCopy {
  // Accessibility labels
  ariaHome: string;
  ariaChangeLang: string;
  ariaIncomeFreq: string;
  ariaIncomeInput: string;
  ariaDecisionCategory: string;
  ariaReceiptCard: string;

  // Profile strip (Step 2)
  profileLabel: string;
  savingsShort: string;
  emiShort: string;
  familyShort: string;
  perMonthShort: string;
  periodShort: Record<IncomePeriod, string>;

  // Product mode form
  prodLinkLabel: string;
  prodFetchBtn: string;
  prodFetchingBtn: string;
  prodNameLabel: string;
  prodNamePlaceholder: string;
  prodPriceLabel: string;
  prodUrlError: string;
  prodPriceError: string;

  // Car mode form
  carNameLabel: string;
  carNamePlaceholder: string;
  carPayModeLabel: string;
  carEmiOption: string;
  carCashOption: string;
  carPriceLabel: string;
  carPriceError: string;

  // Home mode form
  homeNameLabel: string;
  homeNamePlaceholder: string;
  homeDownLabel: string;
  homePriceLabel: string;
  homePriceError: string;

  // Shaadi mode form
  shaadiStyleLabel: string;
  shaadiStylePlaceholder: string;
  shaadiSplitLabel: string;
  shaadiSoloOption: string;
  shaadiSplitOption: string;
  shaadiBudgetLabel: string;
  shaadiBudgetError: string;

  // Quit Job mode form
  quitDurationLabel: string;
  monthsUnit: string;
  quitSideIncomeLabel: string;
  quitSavingsHint: (savingsCompact: string) => string;
  quitNoSavingsHint: string;

  // Startup mode form
  startupNameLabel: string;
  startupNamePlaceholder: string;
  startupBurnLabel: string;
  startupSeedLabel: string;
  startupError: string;

  // Units & generic terms
  unitPerMonth: string;
  unitMonths: string;
  unitYears: string;
  unitSolo: string;
  unitFamily: string;
  unitTier: string;
  castRealityTag: string;

  // Receipt row label dictionary (maps English engine labels -> localized)
  receiptLabels: Record<string, string>;

  // Localized verdict summaries & safe-target advice by verdict tier
  verdictSummaries: Record<VerdictTier, string>;
  safeTargetAdvice: Record<VerdictTier, string>;
}

export const FORM_AND_RECEIPT_COPY: Record<LocaleCode, FormAndReceiptCopy> = {
  en: {
    ariaHome: 'Go to start',
    ariaChangeLang: 'Change language',
    ariaIncomeFreq: 'Income frequency',
    ariaIncomeInput: 'Enter your income in INR',
    ariaDecisionCategory: 'Decision category',
    ariaReceiptCard: 'Affordability Reality Receipt',
    profileLabel: 'PROFILE',
    savingsShort: 'SAVINGS',
    emiShort: 'EMI',
    familyShort: 'FAMILY',
    perMonthShort: '/M',
    periodShort: { daily: 'DAILY', monthly: 'MONTHLY', yearly: 'YEARLY' },
    prodLinkLabel: 'E-Commerce Link (Optional — Auto-Parse Price)',
    prodFetchBtn: 'Fetch Price',
    prodFetchingBtn: 'Fetching...',
    prodNameLabel: 'Product Name (Optional)',
    prodNamePlaceholder: 'e.g. iPhone 16 Pro, PS5, Sony WH-1000XM5...',
    prodPriceLabel: 'Product Price in INR *',
    prodUrlError: 'Paste an Amazon, Flipkart, Myntra, Croma, or store URL first.',
    prodPriceError: 'Enter a valid product price (at least ₹100).',
    carNameLabel: 'Car / Bike Model (Optional)',
    carNamePlaceholder: 'e.g. Hyundai Creta SX',
    carPayModeLabel: 'Payment Mode',
    carEmiOption: '4-Yr Loan (20% Down)',
    carCashOption: 'Full Cash',
    carPriceLabel: 'On-Road Price (₹) *',
    carPriceError: 'Enter an on-road car/bike price of at least ₹50,000.',
    homeNameLabel: 'Property / Area (Optional)',
    homeNamePlaceholder: 'e.g. 2BHK in Pune / Whitefield',
    homeDownLabel: 'Down Payment %',
    homePriceLabel: 'Property Price (₹) *',
    homePriceError: 'Enter a property price of at least ₹5,00,000.',
    shaadiStyleLabel: 'Wedding Vibe (Optional)',
    shaadiStylePlaceholder: 'e.g. Udaipur Destination / Banquet',
    shaadiSplitLabel: 'Who Bears The Cost?',
    shaadiSoloOption: 'My Pocket Only',
    shaadiSplitOption: '50-50 Split',
    shaadiBudgetLabel: 'Total Wedding Budget (₹) *',
    shaadiBudgetError: 'Enter a wedding budget of at least ₹50,000.',
    quitDurationLabel: 'How Long Is Your Planned Break / Job Hunt?',
    monthsUnit: 'Months',
    quitSideIncomeLabel: 'Expected Freelance / Side Income During Break (Optional ₹/mo)',
    quitSavingsHint: (s) => `Using your ${s} liquid savings to calculate true survival runway.`,
    quitNoSavingsHint: 'Tip: Add your current savings on Step 1 for an exact runway check.',
    startupNameLabel: 'Startup / Business Idea (Optional)',
    startupNamePlaceholder: 'e.g. Specialty Coffee Brand',
    startupBurnLabel: 'Monthly Business Burn (₹/mo)',
    startupSeedLabel: 'Initial Seed Capital (₹) *',
    startupError: 'Enter your estimated seed capital (min ₹10,000) or monthly business burn.',
    unitPerMonth: '/mo',
    unitMonths: 'months',
    unitYears: 'yrs',
    unitSolo: 'Solo',
    unitFamily: 'Supporting Family',
    unitTier: 'Tier',
    castRealityTag: 'REALITY CHECK',
    receiptLabels: {},
    verdictSummaries: {
      easy: 'Comfortably within your Indian cashflow and safety buffer.',
      stretch: 'Doable with discipline, but wait for a sale or build a bigger buffer first.',
      risky: 'Heavy stretch on your monthly cashflow — high risk of EMI/savings stress.',
      disaster: 'Red alert! This seriously breaks your financial safety margin right now.',
    },
    safeTargetAdvice: {
      easy: 'Green light — keep your emergency fund intact and proceed with confidence.',
      stretch: 'Trim the budget by 15–20% or wait 2–3 months to avoid financial pressure.',
      risky: 'Build a stronger down payment or cut the target amount by at least 30%.',
      disaster: 'Pause this plan right now — grow liquid savings or income before revisiting.',
    },
  },
  hi: {
    ariaHome: 'शुरुआत पर जाएं',
    ariaChangeLang: 'भाषा बदलें',
    ariaIncomeFreq: 'आमदनी की अवधि',
    ariaIncomeInput: 'अपनी आमदनी रुपये में लिखें',
    ariaDecisionCategory: 'फैसले की श्रेणी',
    ariaReceiptCard: 'असली हिसाब रसीद',
    profileLabel: 'प्रोफ़ाइल',
    savingsShort: 'बचत',
    emiShort: 'EMI',
    familyShort: 'परिवार',
    perMonthShort: '/माह',
    periodShort: { daily: 'रोज़', monthly: 'मासिक', yearly: 'सालाना' },
    prodLinkLabel: 'शॉपिंग लिंक (ऐच्छिक — दाम अपने आप निकलेगा)',
    prodFetchBtn: 'दाम निकालें',
    prodFetchingBtn: 'खोज रहे हैं...',
    prodNameLabel: 'सामान का नाम (ऐच्छिक)',
    prodNamePlaceholder: 'जैसे: iPhone 16 Pro, PS5, लैपटॉप...',
    prodPriceLabel: 'सामान की कीमत (₹) *',
    prodUrlError: 'पहले Amazon, Flipkart, Myntra या किसी स्टोर का लिंक पेस्ट करें।',
    prodPriceError: 'सही कीमत लिखें (कम से कम ₹100)।',
    carNameLabel: 'गाड़ी / बाइक का नाम (ऐच्छिक)',
    carNamePlaceholder: 'जैसे: Hyundai Creta SX',
    carPayModeLabel: 'पेमेंट का तरीका',
    carEmiOption: '4 साल लोन (20% डाउन)',
    carCashOption: 'पूरा कैश',
    carPriceLabel: 'ऑन-रोड कीमत (₹) *',
    carPriceError: 'गाड़ी/बाइक की कीमत कम से कम ₹50,000 लिखें।',
    homeNameLabel: 'घर / इलाका (ऐच्छिक)',
    homeNamePlaceholder: 'जैसे: पुणे / नोएडा में 2BHK',
    homeDownLabel: 'डाउन पेमेंट %',
    homePriceLabel: 'प्रॉपर्टी की कीमत (₹) *',
    homePriceError: 'प्रॉपर्टी की कीमत कम से कम ₹5,00,000 लिखें।',
    shaadiStyleLabel: 'शादी का अंदाज़ (ऐच्छिक)',
    shaadiStylePlaceholder: 'जैसे: डेस्टिनेशन / बैंक्वेट शादी',
    shaadiSplitLabel: 'खर्च कौन उठाएगा?',
    shaadiSoloOption: 'अकेले मेरी जेब',
    shaadiSplitOption: '50-50 बराबर',
    shaadiBudgetLabel: 'कुल शादी का बजट (₹) *',
    shaadiBudgetError: 'शादी का बजट कम से कम ₹50,000 लिखें।',
    quitDurationLabel: 'ब्रेक / नई नौकरी ढूंढने में कितने महीने लगेंगे?',
    monthsUnit: 'महीने',
    quitSideIncomeLabel: 'ब्रेक के दौरान साइड इनकम / फ्रीलांस (ऐच्छिक ₹/माह)',
    quitSavingsHint: (s) => `आपकी ${s} बचत के हिसाब से असली सरवाइवल रनवे गिना जा रहा है।`,
    quitNoSavingsHint: 'सलाह: सटीक रनवे के लिए पहले स्टेप पर अपनी मौजूदा बचत भरें।',
    startupNameLabel: 'स्टार्टअप / बिज़नेस का नाम (ऐच्छिक)',
    startupNamePlaceholder: 'जैसे: कॉफ़ी ब्रांड / कैफ़े',
    startupBurnLabel: 'मासिक बिज़नेस खर्च (₹/माह)',
    startupSeedLabel: 'शुरुआती पूंजी (₹) *',
    startupError: 'कम से कम ₹10,000 शुरुआती पूंजी या मासिक खर्च लिखें।',
    unitPerMonth: '/माह',
    unitMonths: 'महीने',
    unitYears: 'साल',
    unitSolo: 'अकेले',
    unitFamily: 'परिवार की ज़िम्मेदारी',
    unitTier: 'टियर',
    castRealityTag: 'असली हिसाब',
    receiptLabels: {
      ITEM: 'सामान',
      'PRICE TAG': 'कीमत',
      'NET MONTHLY INCOME': 'हाथ में मासिक सैलरी',
      'MONTHLY SURPLUS': 'मासिक बचत',
      'WORK DAYS REQUIRED': 'काम के दिन',
      '5-YR SIP OPPORTUNITY': '5 साल निवेश मूल्य',
      'DETECTED LOCATION': 'शहर',
      'DEPENDENTS PROFILE': 'ज़िम्मेदारी',
      'PLANNED BREAK': 'ब्रेक की अवधि',
      'MONTHLY SURVIVAL BURN': 'मासिक ज़रूरी खर्च',
      'CURRENT LIQUID SAVINGS': 'मौजूदा नकद बचत',
      'YOUR TRUE RUNWAY': 'आपका असली रनवे',
      'SAFE CORPUS NEEDED': 'ज़रूरी सुरक्षित फंड',
      'CAR / BIKE': 'गाड़ी / बाइक',
      'ON-ROAD PRICE': 'ऑन-रोड कीमत',
      'DOWN PAYMENT (20%)': 'डाउन पेमेंट (20%)',
      'ESTIMATED 4-YR EMI': '4 साल की EMI',
      'TOTAL 5-YR COST': '5 साल का कुल खर्च',
      PROPERTY: 'प्रॉपर्टी',
      'PROPERTY PRICE': 'प्रॉपर्टी की कीमत',
      'DOWN PAYMENT + FEES': 'डाउन पेमेंट + खर्च',
      '20-YR HOME EMI': '20 साल की EMI',
      'EMI % OF TAKE-HOME': 'सैलरी का EMI हिस्सा',
      'WEDDING STYLE': 'शादी का अंदाज़',
      'YOUR SHARE': 'आपका खर्च हिस्सा',
      '5-YR INVESTED VALUE': '5 साल निवेश मूल्य',
      VENTURE: 'स्टार्टअप',
      'SEED CAPITAL': 'शुरुआती पूंजी',
      'MONTHLY TOTAL BURN': 'मासिक कुल खर्च',
      'PERSONAL RUNWAY': 'पर्सनल रनवे',
    },
    verdictSummaries: {
      easy: 'बजट और इमरजेंसी फंड दोनों मज़बूत हैं — आप आराम से यह कदम उठा सकते हैं।',
      stretch: 'मुमकिन है, लेकिन थोड़ा खिंचाव आएगा — सेल या अतिरिक्त बचत का इंतज़ार बेहतर है।',
      risky: 'महीने के बजट पर भारी दबाव पड़ेगा — EMI और बचत दोनों खतरे में आ सकते हैं।',
      disaster: 'खतरे की घंटी! अभी यह फैसला जेब और मानसिक शांति दोनों पर भारी पड़ेगा।',
    },
    safeTargetAdvice: {
      easy: 'हरी झंडी है — इमरजेंसी कैश सुरक्षित रखें और बेफ़िक्र आगे बढ़ें।',
      stretch: 'बजट 15–20% कम करें या 2–3 महीने और बचत करके यह फैसला लें।',
      risky: 'पहले बड़ा डाउन पेमेंट जमा करें या लक्ष्य कम से कम 30% घटाएं।',
      disaster: 'अभी यह प्लान रोकें — पहले नकद बचत या आमदनी बढ़ाएं, फिर सोचें।',
    },
  },
  bn: {
    ariaHome: 'শুরুতে ফিরে যান',
    ariaChangeLang: 'ভাষা পরিবর্তন করুন',
    ariaIncomeFreq: 'আয়ের সময়কাল',
    ariaIncomeInput: 'আপনার আয় টাকায় লিখুন',
    ariaDecisionCategory: 'সিদ্ধান্তের বিভাগ',
    ariaReceiptCard: 'আসল হিসেবের রসিদ',
    profileLabel: 'প্রোফাইল',
    savingsShort: 'সঞ্চয়',
    emiShort: 'EMI',
    familyShort: 'পরিবার',
    perMonthShort: '/মাস',
    periodShort: { daily: 'দৈনিক', monthly: 'মাসিক', yearly: 'বার্ষিক' },
    prodLinkLabel: 'শপিং লিঙ্ক (ঐচ্ছিক — দাম নিজে থেকেই বের হবে)',
    prodFetchBtn: 'দাম আনুন',
    prodFetchingBtn: 'খোঁজা হচ্ছে...',
    prodNameLabel: 'জিনিসের নাম (ঐচ্ছিক)',
    prodNamePlaceholder: 'যেমন: iPhone 16 Pro, PS5, ল্যাপটপ...',
    prodPriceLabel: 'জিনিসের দাম (₹) *',
    prodUrlError: 'আগে Amazon, Flipkart, Myntra বা স্টোরের লিঙ্ক দিন।',
    prodPriceError: 'সঠিক দাম লিখুন (কমপক্ষে ₹100)।',
    carNameLabel: 'গাড়ি / বাইকের মডেল (ঐচ্ছিক)',
    carNamePlaceholder: 'যেমন: Hyundai Creta SX',
    carPayModeLabel: 'পেমেন্টের ধরন',
    carEmiOption: '৪ বছর লোন (২০% ডাউন)',
    carCashOption: 'পুরো নগদ',
    carPriceLabel: 'অন-রোড দাম (₹) *',
    carPriceError: 'গাড়ি বা বাইকের দাম কমপক্ষে ₹50,000 লিখুন।',
    homeNameLabel: 'বাড়ি / এলাকা (ঐচ্ছিক)',
    homeNamePlaceholder: 'যেমন: সল্টলেক / নিউটাউন 2BHK',
    homeDownLabel: 'ডাউন পেমেন্ট %',
    homePriceLabel: 'সম্পত্তির দাম (₹) *',
    homePriceError: 'সম্পত্তির দাম কমপক্ষে ₹5,00,000 লিখুন।',
    shaadiStyleLabel: 'বিয়ের ধরন (ঐচ্ছিক)',
    shaadiStylePlaceholder: 'যেমন: ডেস্টিনেশন / ব্যাঙ্কোয়েট',
    shaadiSplitLabel: 'খরচ কে বহন করবেন?',
    shaadiSoloOption: 'শুধু আমার পকেট',
    shaadiSplitOption: '৫০-৫০ ভাগ',
    shaadiBudgetLabel: 'মোট বিয়ের বাজেট (₹) *',
    shaadiBudgetError: 'বিয়ের বাজেট কমপক্ষে ₹50,000 লিখুন।',
    quitDurationLabel: 'কত মাসের ব্রেক বা নতুন চাকরি খোঁজার পরিকল্পনা?',
    monthsUnit: 'মাস',
    quitSideIncomeLabel: 'ব্রেক চলাকালীন সাইড ইনকাম / ফ্রিল্যান্স (ঐচ্ছিক ₹/মাস)',
    quitSavingsHint: (s) => `আপনার ${s} নগদ সঞ্চয় দিয়ে আসল রানওয়ে হিসেব করা হচ্ছে।`,
    quitNoSavingsHint: 'টিপস: সঠিক রানওয়ে জানতে ধাপ ১-এ আপনার সঞ্চয় যোগ করুন।',
    startupNameLabel: 'স্টার্টআপ / ব্যবসার নাম (ঐচ্ছিক)',
    startupNamePlaceholder: 'যেমন: ক্যাফে / কফি ব্র্যান্ড',
    startupBurnLabel: 'মাসিক ব্যবসার খরচ (₹/মাস)',
    startupSeedLabel: 'প্রাথমিক মূলধন (₹) *',
    startupError: 'কমপক্ষে ₹10,000 মূলধন বা মাসিক খরচ লিখুন।',
    unitPerMonth: '/মাস',
    unitMonths: 'মাস',
    unitYears: 'বছর',
    unitSolo: 'একা',
    unitFamily: 'পরিবারের দায়িত্ব',
    unitTier: 'টিয়ার',
    castRealityTag: 'বাস্তব সত্য',
    receiptLabels: {
      ITEM: 'জিনিস',
      'PRICE TAG': 'দাম',
      'NET MONTHLY INCOME': 'হাতে মাসিক আয়',
      'MONTHLY SURPLUS': 'মাসিক উদ্বৃত্ত',
      'WORK DAYS REQUIRED': 'কাজের দিন',
      '5-YR SIP OPPORTUNITY': '৫ বছরে বিনিয়োগ মূল্য',
      'DETECTED LOCATION': 'শহর',
      'DEPENDENTS PROFILE': 'দায়িত্ব',
      'PLANNED BREAK': 'ব্রেকের সময়কাল',
      'MONTHLY SURVIVAL BURN': 'মাসিক জরুরি খরচ',
      'CURRENT LIQUID SAVINGS': 'বর্তমান নগদ সঞ্চয়',
      'YOUR TRUE RUNWAY': 'আপনার আসল রানওয়ে',
      'SAFE CORPUS NEEDED': 'নিরাপদ তহবিল প্রয়োজন',
      'CAR / BIKE': 'গাড়ি / বাইক',
      'ON-ROAD PRICE': 'অন-রোড দাম',
      'DOWN PAYMENT (20%)': 'ডাউন পেমেন্ট (২০%)',
      'ESTIMATED 4-YR EMI': '৪ বছরের EMI',
      'TOTAL 5-YR COST': '৫ বছরের মোট খরচ',
      PROPERTY: 'সম্পত্তি',
      'PROPERTY PRICE': 'সম্পত্তির দাম',
      'DOWN PAYMENT + FEES': 'ডাউন পেমেন্ট + খরচ',
      '20-YR HOME EMI': '২০ বছরের EMI',
      'EMI % OF TAKE-HOME': 'আয়ের EMI অংশ',
      'WEDDING STYLE': 'বিয়ের ধরন',
      'YOUR SHARE': 'আপনার খরচের ভাগ',
      '5-YR INVESTED VALUE': '৫ বছরে বিনিয়োগ মূল্য',
      VENTURE: 'স্টার্টআপ',
      'SEED CAPITAL': 'প্রাথমিক মূলধন',
      'MONTHLY TOTAL BURN': 'মাসিক মোট খরচ',
      'PERSONAL RUNWAY': 'ব্যক্তিগত রানওয়ে',
    },
    verdictSummaries: {
      easy: 'আপনার সঞ্চয় ও বাজেট দারুণ মজবুত — নিশ্চিন্তে এই সিদ্ধান্ত নিতে পারেন।',
      stretch: 'করা সম্ভব, তবে কিছুটা চাপ পড়বে — ডিসকাউন্ট বা আরেকটু সঞ্চয়ের জন্য অপেক্ষা করলে ভালো।',
      risky: 'মাসিক বাজেটে বড় চাপ পড়বে — EMI ও সঞ্চয় দুটোই ঝুঁকিতে পড়তে পারে।',
      disaster: 'সতর্কতা! এই মুহূর্তে এই সিদ্ধান্ত আপনার আর্থিক নিরাপত্তায় বড় ধাক্কা দেবে।',
    },
    safeTargetAdvice: {
      easy: 'সবুজ সংকেত — জরুরি নগদ ব্যাকআপ অটুট রেখে আত্মবিশ্বাসের সাথে এগোন।',
      stretch: 'বাজেট ১৫–২০% কমান অথবা ২–৩ মাস অপেক্ষা করে সিদ্ধান্ত নিন।',
      risky: 'আগে বড় ডাউন পেমেন্ট জমান অথবা লক্ষ্য অন্তত ৩০% কমান।',
      disaster: 'এখনই এই পরিকল্পনা থামান — আগে সঞ্চয় বা আয় বাড়ান, তারপর ভাবুন।',
    },
  },
  ta: {
    ariaHome: 'தொடக்கத்திற்குச் செல்',
    ariaChangeLang: 'மொழியை மாற்று',
    ariaIncomeFreq: 'வருமான காலம்',
    ariaIncomeInput: 'உங்கள் வருமானத்தை ரூபாயில் உள்ளிடவும்',
    ariaDecisionCategory: 'முடிவு வகை',
    ariaReceiptCard: 'நிஜக் கணக்கு ரசீது',
    profileLabel: 'சுயவிவரம்',
    savingsShort: 'சேமிப்பு',
    emiShort: 'EMI',
    familyShort: 'குடும்பம்',
    perMonthShort: '/மாதம்',
    periodShort: { daily: 'தினசரி', monthly: 'மாதம்', yearly: 'ஆண்டு' },
    prodLinkLabel: 'ஷாப்பிங் லிங்க் (விருப்பம் — விலை தானாக வரும்)',
    prodFetchBtn: 'விலை எடு',
    prodFetchingBtn: 'தேடுகிறது...',
    prodNameLabel: 'பொருளின் பெயர் (விருப்பம்)',
    prodNamePlaceholder: 'எ.கா: iPhone 16 Pro, PS5, லேப்டாப்...',
    prodPriceLabel: 'பொருளின் விலை (₹) *',
    prodUrlError: 'முதலில் Amazon, Flipkart அல்லது ஸ்டோர் லிங்க் போடவும்.',
    prodPriceError: 'சரியான விலையை உள்ளிடவும் (குறைந்தது ₹100).',
    carNameLabel: 'கார் / பைக் மாடல் (விருப்பம்)',
    carNamePlaceholder: 'எ.கா: Hyundai Creta SX',
    carPayModeLabel: 'கட்டண முறை',
    carEmiOption: '4 வருட லோன் (20% டவுன்)',
    carCashOption: 'முழு பணம்',
    carPriceLabel: 'ஆன்-ரோடு விலை (₹) *',
    carPriceError: 'கார்/பைக் விலை குறைந்தது ₹50,000 உள்ளிடவும்.',
    homeNameLabel: 'வீடு / இடம் (விருப்பம்)',
    homeNamePlaceholder: 'எ.கா: சென்னை / கோவை 2BHK',
    homeDownLabel: 'டவுன் பேமெண்ட் %',
    homePriceLabel: 'வீட்டின் விலை (₹) *',
    homePriceError: 'வீட்டின் விலை குறைந்தது ₹5,00,000 உள்ளிடவும்.',
    shaadiStyleLabel: 'கல்யாண ஸ்டைல் (விருப்பம்)',
    shaadiStylePlaceholder: 'எ.கா: மண்டபம் / டெஸ்டினேஷன்',
    shaadiSplitLabel: 'செலவு யார் ஏற்பது?',
    shaadiSoloOption: 'என் பட்ஜெட் மட்டும்',
    shaadiSplitOption: '50-50 பங்கு',
    shaadiBudgetLabel: 'மொத்த கல்யாண பட்ஜெட் (₹) *',
    shaadiBudgetError: 'கல்யாண பட்ஜெட் குறைந்தது ₹50,000 உள்ளிடவும்.',
    quitDurationLabel: 'எத்தனை மாதம் பிரேக் / புதிய வேலை தேட திட்டம்?',
    monthsUnit: 'மாதம்',
    quitSideIncomeLabel: 'பிரேக் நேரத்தில் சைட் வருமானம் (விருப்பம் ₹/மாதம்)',
    quitSavingsHint: (s) => `உங்கள் ${s} சேமிப்பை வைத்து நிஜ ரன்வே கணக்கிடப்படுகிறது.`,
    quitNoSavingsHint: 'குறிப்பு: சரியான ரன்வே அறிய படி 1-ல் சேமிப்பை உள்ளிடவும்.',
    startupNameLabel: 'ஸ்டார்ட்அப் / பிசினஸ் பெயர் (விருப்பம்)',
    startupNamePlaceholder: 'எ.கா: காபி பிராண்ட் / கஃபே',
    startupBurnLabel: 'மாத பிசினஸ் செலவு (₹/மாதம்)',
    startupSeedLabel: 'தொடக்க முதலீடு (₹) *',
    startupError: 'குறைந்தது ₹10,000 முதலீடு அல்லது மாத செலவை உள்ளிடவும்.',
    unitPerMonth: '/மாதம்',
    unitMonths: 'மாதம்',
    unitYears: 'வருடம்',
    unitSolo: 'தனி',
    unitFamily: 'குடும்ப பொறுப்பு',
    unitTier: 'நிலை',
    castRealityTag: 'நிஜக் கணக்கு',
    receiptLabels: {
      ITEM: 'பொருள்',
      'PRICE TAG': 'விலை',
      'NET MONTHLY INCOME': 'கைக்கு வரும் மாத சம்பளம்',
      'MONTHLY SURPLUS': 'மாத மிச்சம்',
      'WORK DAYS REQUIRED': 'உழைப்பு நாட்கள்',
      '5-YR SIP OPPORTUNITY': '5 வருட முதலீட்டு மதிப்பு',
      'DETECTED LOCATION': 'நகரம்',
      'DEPENDENTS PROFILE': 'பொறுப்பு',
      'PLANNED BREAK': 'திட்டமிட்ட பிரேக்',
      'MONTHLY SURVIVAL BURN': 'மாத அத்தியாவசிய செலவு',
      'CURRENT LIQUID SAVINGS': 'தற்போதைய கையிருப்பு சேமிப்பு',
      'YOUR TRUE RUNWAY': 'உங்கள் நிஜ ரன்வே',
      'SAFE CORPUS NEEDED': 'பாதுகாப்பான நிதி தேவை',
      'CAR / BIKE': 'கார் / பைக்',
      'ON-ROAD PRICE': 'ஆன்-ரோடு விலை',
      'DOWN PAYMENT (20%)': 'டவுன் பேமெண்ட் (20%)',
      'ESTIMATED 4-YR EMI': '4 வருட EMI',
      'TOTAL 5-YR COST': '5 வருட மொத்த செலவு',
      PROPERTY: 'வீடு',
      'PROPERTY PRICE': 'வீட்டின் விலை',
      'DOWN PAYMENT + FEES': 'டவுன் பேமெண்ட் + செலவு',
      '20-YR HOME EMI': '20 வருட EMI',
      'EMI % OF TAKE-HOME': 'சம்பளத்தில் EMI பங்கு',
      'WEDDING STYLE': 'கல்யாண ஸ்டைல்',
      'YOUR SHARE': 'உங்கள் செலவு பங்கு',
      '5-YR INVESTED VALUE': '5 வருட முதலீட்டு மதிப்பு',
      VENTURE: 'ஸ்டார்ட்அப்',
      'SEED CAPITAL': 'தொடக்க முதலீடு',
      'MONTHLY TOTAL BURN': 'மாத மொத்த செலவு',
      'PERSONAL RUNWAY': 'தனிப்பட்ட ரன்வே',
    },
    verdictSummaries: {
      easy: 'பட்ஜெட் மற்றும் சேமிப்பு வலுவாக உள்ளது — தைரியமாக இந்த முடிவை எடுக்கலாம்.',
      stretch: 'முடியும், ஆனால் கொஞ்சம் நெருக்கடி இருக்கும் — ஆஃபர் அல்லது கூடுதல் சேமிப்புக்காக காத்திருப்பது நல்லது.',
      risky: 'மாத பட்ஜெட்டில் அதிக அழுத்தம் ஏற்படும் — EMI மற்றும் சேமிப்பு பாதிக்கப்படலாம்.',
      disaster: 'அபாய எச்சரிக்கை! இப்போது இந்த முடிவு உங்கள் நிதி பாதுகாப்பை கடுமையாக பாதிக்கும்.',
    },
    safeTargetAdvice: {
      easy: 'பச்சை சிக்னல் — எமர்ஜென்சி பணத்தை கைவைக்காமல் நம்பிக்கையுடன் முன்னேறுங்கள்.',
      stretch: 'பட்ஜெட்டை 15–20% குறைக்கவும் அல்லது 2–3 மாதம் சேமித்து முடிவு எடுக்கவும்.',
      risky: 'முதலில் பெரிய டவுன் பேமெண்ட் சேமிக்கவும் அல்லது இலக்கை 30% குறைக்கவும்.',
      disaster: 'இப்போது இந்த திட்டத்தை நிறுத்துங்கள் — முதலில் சேமிப்பு அல்லது வருமானத்தை உயர்த்துங்கள்.',
    },
  },
  te: {
    ariaHome: 'మొదటికి వెళ్ళండి',
    ariaChangeLang: 'భాష మార్చండి',
    ariaIncomeFreq: 'ఆదాయ కాలం',
    ariaIncomeInput: 'మీ ఆదాయాన్ని రూపాయలలో నమోదు చేయండి',
    ariaDecisionCategory: 'నిర్ణయ విభాగం',
    ariaReceiptCard: 'అసలు లెక్క రసీదు',
    profileLabel: 'ప్రొఫైల్',
    savingsShort: 'సేవింగ్స్',
    emiShort: 'EMI',
    familyShort: 'కుటుంబం',
    perMonthShort: '/నెల',
    periodShort: { daily: 'రోజువారీ', monthly: 'నెలవారీ', yearly: 'వార్షిక' },
    prodLinkLabel: 'షాపింగ్ లింక్ (ఐచ్ఛికం — ధర ఆటోమేటిక్‌గా వస్తుంది)',
    prodFetchBtn: 'ధర తీసుకురా',
    prodFetchingBtn: 'వెతుకుతోంది...',
    prodNameLabel: 'వస్తువు పేరు (ఐచ్ఛికం)',
    prodNamePlaceholder: 'ఉదా: iPhone 16 Pro, PS5, ల్యాప్‌టాప్...',
    prodPriceLabel: 'వస్తువు ధర (₹) *',
    prodUrlError: 'ముందుగా Amazon, Flipkart లేదా స్టోర్ లింక్ పేస్ట్ చేయండి.',
    prodPriceError: 'సరైన ధర నమోదు చేయండి (కనీసం ₹100).',
    carNameLabel: 'కారు / బైక్ మోడల్ (ఐచ్ఛికం)',
    carNamePlaceholder: 'ఉదా: Hyundai Creta SX',
    carPayModeLabel: 'చెల్లింపు విధానం',
    carEmiOption: '4 ఏళ్ల లోన్ (20% డౌన్)',
    carCashOption: 'పూర్తి క్యాష్',
    carPriceLabel: 'ఆన్-రోడ్ ధర (₹) *',
    carPriceError: 'కారు/బైక్ ధర కనీసం ₹50,000 నమోదు చేయండి.',
    homeNameLabel: 'ఇల్లు / ప్రాంతం (ఐచ్ఛికం)',
    homeNamePlaceholder: 'ఉదా: హైదరాబాద్ / వైజాగ్ 2BHK',
    homeDownLabel: 'డౌన్ పేమెంట్ %',
    homePriceLabel: 'ఇంటి ధర (₹) *',
    homePriceError: 'ఇంటి ధర కనీసం ₹5,00,000 నమోదు చేయండి.',
    shaadiStyleLabel: 'పెళ్లి స్టైల్ (ఐచ్ఛికం)',
    shaadiStylePlaceholder: 'ఉదా: డెస్టినేషన్ / బ్యాంక్వెట్',
    shaadiSplitLabel: 'ఖర్చు ఎవరు భరిస్తారు?',
    shaadiSoloOption: 'నా జేబు నుండే',
    shaadiSplitOption: '50-50 పంచుకుంటాం',
    shaadiBudgetLabel: 'మొత్తం పెళ్లి బడ్జెట్ (₹) *',
    shaadiBudgetError: 'పెళ్లి బడ్జెట్ కనీసం ₹50,000 నమోదు చేయండి.',
    quitDurationLabel: 'ఎన్ని నెలలు బ్రేక్ / కొత్త ఉద్యోగం కోసం ప్లాన్?',
    monthsUnit: 'నెలలు',
    quitSideIncomeLabel: 'బ్రేక్ సమయంలో సైడ్ ఇన్‌కమ్ (ఐచ్ఛికం ₹/నెల)',
    quitSavingsHint: (s) => `మీ ${s} సేవింగ్స్ ఆధారంగా అసలైన రన్‌వే లెక్కించబడుతోంది.`,
    quitNoSavingsHint: 'సూచన: ఖచ్చితమైన రన్‌వే కోసం స్టెప్ 1 లో మీ సేవింగ్స్ నమోదు చేయండి.',
    startupNameLabel: 'స్టార్టప్ / బిజినెస్ పేరు (ఐచ్ఛికం)',
    startupNamePlaceholder: 'ఉదా: కాఫీ బ్రాండ్ / కేఫ్',
    startupBurnLabel: 'నెలవారీ బిజినెస్ ఖర్చు (₹/నెల)',
    startupSeedLabel: 'ప్రారంభ పెట్టుబడి (₹) *',
    startupError: 'కనీసం ₹10,000 పెట్టుబడి లేదా నెలవారీ ఖర్చు నమోదు చేయండి.',
    unitPerMonth: '/నెల',
    unitMonths: 'నెలలు',
    unitYears: 'ఏళ్లు',
    unitSolo: 'ఒంటరి',
    unitFamily: 'కుటుంబ బాధ్యత',
    unitTier: 'టైర్',
    castRealityTag: 'అసలు లెక్క',
    receiptLabels: {
      ITEM: 'వస్తువు',
      'PRICE TAG': 'ధర',
      'NET MONTHLY INCOME': 'చేతికి వచ్చే నెల జీతం',
      'MONTHLY SURPLUS': 'నెలవారీ మిగులు',
      'WORK DAYS REQUIRED': 'పని రోజులు',
      '5-YR SIP OPPORTUNITY': '5 ఏళ్ల పెట్టుబడి విలువ',
      'DETECTED LOCATION': 'నగరం',
      'DEPENDENTS PROFILE': 'బాధ్యత',
      'PLANNED BREAK': 'బ్రేక్ వ్యవధి',
      'MONTHLY SURVIVAL BURN': 'నెలవారీ అత్యవసర ఖర్చు',
      'CURRENT LIQUID SAVINGS': 'ప్రస్తుత క్యాష్ సేవింగ్స్',
      'YOUR TRUE RUNWAY': 'మీ అసలైన రన్‌వే',
      'SAFE CORPUS NEEDED': 'సురక్షిత నిధి అవసరం',
      'CAR / BIKE': 'కారు / బైక్',
      'ON-ROAD PRICE': 'ఆన్-రోడ్ ధర',
      'DOWN PAYMENT (20%)': 'డౌన్ పేమెంట్ (20%)',
      'ESTIMATED 4-YR EMI': '4 ఏళ్ల EMI',
      'TOTAL 5-YR COST': '5 ఏళ్ల మొత్తం ఖర్చు',
      PROPERTY: 'ఇల్లు',
      'PROPERTY PRICE': 'ఇంటి ధర',
      'DOWN PAYMENT + FEES': 'డౌన్ పేమెంట్ + ఖర్చులు',
      '20-YR HOME EMI': '20 ఏళ్ల EMI',
      'EMI % OF TAKE-HOME': 'జీతంలో EMI వాటా',
      'WEDDING STYLE': 'పెళ్లి స్టైల్',
      'YOUR SHARE': 'మీ ఖర్చు వాటా',
      '5-YR INVESTED VALUE': '5 ఏళ్ల పెట్టుబడి విలువ',
      VENTURE: 'స్టార్టప్',
      'SEED CAPITAL': 'ప్రారంభ పెట్టుబడి',
      'MONTHLY TOTAL BURN': 'నెలవారీ మొత్తం ఖర్చు',
      'PERSONAL RUNWAY': 'పర్సనల్ రన్‌వే',
    },
    verdictSummaries: {
      easy: 'మీ బడ్జెట్ మరియు ఎమర్జెన్సీ ఫండ్ బలంగా ఉన్నాయి — ధైర్యంగా ముందుకు వెళ్లొచ్చు.',
      stretch: 'సాధ్యమే కానీ కొంచెం ఒత్తిడి ఉంటుంది — సేల్ లేదా మరికొంత సేవింగ్స్ కోసం ఆగడం మంచిది.',
      risky: 'నెలవారీ బడ్జెట్‌పై భారీ భారం పడుతుంది — EMI మరియు సేవింగ్స్ రిస్క్‌లో పడతాయి.',
      disaster: 'రెడ్ అలర్ట్! ఇప్పుడే ఈ నిర్ణయం తీసుకుంటే మీ ఆర్థిక భద్రతకు పెద్ద దెబ్బ తగులుతుంది.',
    },
    safeTargetAdvice: {
      easy: 'గ్రీన్ సిగ్నల్ — ఎమర్జెన్సీ క్యాష్ సురక్షితంగా ఉంచి ధైర్యంగా ముందుకు సాగండి.',
      stretch: 'బడ్జెట్ 15–20% తగ్గించండి లేదా 2–3 నెలలు ఆగి నిర్ణయం తీసుకోండి.',
      risky: 'ముందు పెద్ద డౌన్ పేమెంట్ కూడబెట్టండి లేదా టార్గెట్ 30% తగ్గించండి.',
      disaster: 'ఇప్పుడే ఈ ప్లాన్ ఆపండి — ముందు సేవింగ్స్ లేదా ఆదాయం పెంచుకోండి.',
    },
  },
  mr: {
    ariaHome: 'सुरुवातीला जा',
    ariaChangeLang: 'भाषा बदला',
    ariaIncomeFreq: 'उत्पन्नाचा कालावधी',
    ariaIncomeInput: 'तुमचे उत्पन्न रुपयात लिहा',
    ariaDecisionCategory: 'निर्णयाचा प्रकार',
    ariaReceiptCard: 'अस्सल हिशोब पावती',
    profileLabel: 'प्रोफाइल',
    savingsShort: 'बचत',
    emiShort: 'EMI',
    familyShort: 'कुटुंब',
    perMonthShort: '/महिना',
    periodShort: { daily: 'दररोज', monthly: 'मासिक', yearly: 'वार्षिक' },
    prodLinkLabel: 'शॉपिंग लिंक (ऐच्छिक — किंमत आपोआप येईल)',
    prodFetchBtn: 'किंमत आणा',
    prodFetchingBtn: 'शोधत आहे...',
    prodNameLabel: 'वस्तूचे नाव (ऐच्छिक)',
    prodNamePlaceholder: 'उदा: iPhone 16 Pro, PS5, लॅपटॉप...',
    prodPriceLabel: 'वस्तूची किंमत (₹) *',
    prodUrlError: 'आधी Amazon, Flipkart किंवा स्टोअरची लिंक पेस्ट करा.',
    prodPriceError: 'योग्य किंमत लिहा (किमान ₹100).',
    carNameLabel: 'गाडी / बाईकचे मॉडेल (ऐच्छिक)',
    carNamePlaceholder: 'उदा: Hyundai Creta SX',
    carPayModeLabel: 'पेमेंटची पद्धत',
    carEmiOption: '४ वर्षे कर्ज (२०% डाऊन)',
    carCashOption: 'पूर्ण रोख',
    carPriceLabel: 'ऑन-रोड किंमत (₹) *',
    carPriceError: 'गाडी/बाईकची किंमत किमान ₹50,000 लिहा.',
    homeNameLabel: 'घर / परिसर (ऐच्छिक)',
    homeNamePlaceholder: 'उदा: पुणे / ठाणे 2BHK',
    homeDownLabel: 'डाऊन पेमेंट %',
    homePriceLabel: 'घराची किंमत (₹) *',
    homePriceError: 'घराची किंमत किमान ₹5,00,000 लिहा.',
    shaadiStyleLabel: 'लग्नाचा अंदाज (ऐच्छिक)',
    shaadiStylePlaceholder: 'उदा: डेस्टिनेशन / मंगल कार्यालय',
    shaadiSplitLabel: 'खर्च कोण करणार?',
    shaadiSoloOption: 'फक्त माझ्या खिशातून',
    shaadiSplitOption: '५०-५० वाटणी',
    shaadiBudgetLabel: 'एकूण लग्नाचे बजेट (₹) *',
    shaadiBudgetError: 'लग्नाचे बजेट किमान ₹50,000 लिहा.',
    quitDurationLabel: 'किती महिन्यांचा ब्रेक / नवीन नोकरीचा प्लॅन आहे?',
    monthsUnit: 'महिने',
    quitSideIncomeLabel: 'ब्रेक दरम्यान साईड इन्कम (ऐच्छिक ₹/महिना)',
    quitSavingsHint: (s) => `तुमच्या ${s} बचतीनुसार खरा रनवे मोजला जात आहे.`,
    quitNoSavingsHint: 'टीप: अचूक रनवेसाठी पहिल्या पायरीवर तुमची बचत भरा.',
    startupNameLabel: 'स्टार्टअप / व्यवसायाचे नाव (ऐच्छिक)',
    startupNamePlaceholder: 'उदा: कॉफी ब्रँड / कॅफे',
    startupBurnLabel: 'मासिक व्यवसाय खर्च (₹/महिना)',
    startupSeedLabel: 'सुरुवातीचे भांडवल (₹) *',
    startupError: 'किमान ₹10,000 भांडवल किंवा मासिक खर्च लिहा.',
    unitPerMonth: '/महिना',
    unitMonths: 'महिने',
    unitYears: 'वर्षे',
    unitSolo: 'एकटे',
    unitFamily: 'कुटुंबाची जबाबदारी',
    unitTier: 'टियर',
    castRealityTag: 'अस्सल हिशोब',
    receiptLabels: {
      ITEM: 'वस्तू',
      'PRICE TAG': 'किंमत',
      'NET MONTHLY INCOME': 'हातात येणारा मासिक पगार',
      'MONTHLY SURPLUS': 'मासिक बचत',
      'WORK DAYS REQUIRED': 'कामाचे दिवस',
      '5-YR SIP OPPORTUNITY': '५ वर्षांत गुंतवणूक मूल्य',
      'DETECTED LOCATION': 'शहर',
      'DEPENDENTS PROFILE': 'जबाबदारी',
      'PLANNED BREAK': 'ब्रेक कालावधी',
      'MONTHLY SURVIVAL BURN': 'मासिक गरजेचा खर्च',
      'CURRENT LIQUID SAVINGS': 'सध्याची रोख बचत',
      'YOUR TRUE RUNWAY': 'तुमचा खरा रनवे',
      'SAFE CORPUS NEEDED': 'सुरक्षित निधी आवश्यक',
      'CAR / BIKE': 'गाडी / बाईक',
      'ON-ROAD PRICE': 'ऑन-रोड किंमत',
      'DOWN PAYMENT (20%)': 'डाऊन पेमेंट (२०%)',
      'ESTIMATED 4-YR EMI': '४ वर्षांचा EMI',
      'TOTAL 5-YR COST': '५ वर्षांचा एकूण खर्च',
      PROPERTY: 'घर',
      'PROPERTY PRICE': 'घराची किंमत',
      'DOWN PAYMENT + FEES': 'डाऊन पेमेंट + खर्च',
      '20-YR HOME EMI': '२० वर्षांचा EMI',
      'EMI % OF TAKE-HOME': 'पगारातील EMI वाटा',
      'WEDDING STYLE': 'लग्नाचा अंदाज',
      'YOUR SHARE': 'तुमचा खर्च वाटा',
      '5-YR INVESTED VALUE': '५ वर्षांत गुंतवणूक मूल्य',
      VENTURE: 'स्टार्टअप',
      'SEED CAPITAL': 'सुरुवातीचे भांडवल',
      'MONTHLY TOTAL BURN': 'मासिक एकूण खर्च',
      'PERSONAL RUNWAY': 'वैयक्तिक रनवे',
    },
    verdictSummaries: {
      easy: 'तुमचे बजेट आणि इमर्जन्सी फंड मजबूत आहेत — बिनधास्त हा निर्णय घेऊ शकता.',
      stretch: 'शक्य आहे, पण थोडा ताण येईल — सेल किंवा थोडी अधिक बचत होईपर्यंत थांबणे उत्तम.',
      risky: 'मासिक बजेटवर मोठा ताण येईल — EMI आणि बचत दोन्ही धोक्यात येऊ शकतात.',
      disaster: 'धोक्याची घंटा! आत्ता हा निर्णय घेतल्यास आर्थिक सुरक्षिततेला मोठा धक्का बसेल.',
    },
    safeTargetAdvice: {
      easy: 'हिरवा कंदील — इमर्जन्सी कॅश सुरक्षित ठेवा आणि आत्मविश्वासाने पुढे व्हा.',
      stretch: 'बजेट १५–२०% कमी करा किंवा २–३ महिने वाट पाहून निर्णय घ्या.',
      risky: 'आधी मोठे डाऊन पेमेंट जमवा किंवा लक्ष्य किमान ३०% कमी करा.',
      disaster: 'आत्ता हा प्लॅन थांबवा — आधी रोख बचत किंवा उत्पन्न वाढवा.',
    },
  },
};

export function getFormCopy(locale: LocaleCode): FormAndReceiptCopy {
  return FORM_AND_RECEIPT_COPY[locale] ?? FORM_AND_RECEIPT_COPY.en;
}

const DAY_UNIT_BY_LOCALE: Record<Exclude<LocaleCode, 'en'>, string> = {
  hi: 'दिन',
  bn: 'দিন',
  ta: 'நாட்கள்',
  te: 'రోజులు',
  mr: 'दिवस',
};

const HOUR_UNIT_BY_LOCALE: Record<Exclude<LocaleCode, 'en'>, string> = {
  hi: 'घंटे',
  bn: 'ঘণ্টা',
  ta: 'மணி',
  te: 'గంటలు',
  mr: 'तास',
};

/**
 * Replaces hardcoded English metric units (/mo, months, yrs, days, hrs, Solo, Family, Tier)
 * with native-script equivalents so zero English unit tokens leak into Indian locales.
 */
export function localizeMetricValue(raw: string, locale: LocaleCode): string {
  if (locale === 'en') return raw;
  const copy = getFormCopy(locale);
  const dayUnit = DAY_UNIT_BY_LOCALE[locale];
  const hourUnit = HOUR_UNIT_BY_LOCALE[locale];
  return raw
    .replace(/\/mo\b/gi, copy.unitPerMonth)
    .replace(/\bmonths?\b/gi, copy.unitMonths)
    .replace(/\bmo\b/gi, copy.unitMonths)
    .replace(/\byrs?\b/gi, copy.unitYears)
    .replace(/\byears?\b/gi, copy.unitYears)
    .replace(/\bdays?\b/gi, dayUnit)
    .replace(/\bhrs?\b/gi, hourUnit)
    .replace(/\bSupporting Family\b/gi, copy.unitFamily)
    .replace(/\bSolo\b/gi, copy.unitSolo)
    .replace(/\bTier\b/gi, copy.unitTier)
    .replace(/\(\+(\d+)m safety buffer\)/gi, `(+${'$1'} ${copy.unitMonths})`);
}

export function localizeReceiptLabel(rawLabel: string, locale: LocaleCode): string {
  if (locale === 'en') return rawLabel;
  const copy = getFormCopy(locale);
  const upper = rawLabel.trim().toUpperCase();
  return copy.receiptLabels[upper] ?? rawLabel;
}

export function getLocalizedReceiptSummary(result: DecisionResult, locale: LocaleCode): string {
  if (locale === 'en') return result.verdictSummary;
  return getFormCopy(locale).verdictSummaries[result.verdict];
}

export function getLocalizedReceiptAdvice(result: DecisionResult, locale: LocaleCode): string {
  if (locale === 'en') return result.safeTargetAdvice;
  return getFormCopy(locale).safeTargetAdvice[result.verdict];
}
