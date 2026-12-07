export type LandingLang = 'hi' | 'en';

export type HeroTabKey = 'sell_now' | 'store' | 'other_mandi';
export type JourneyKey = 'sell' | 'plan' | 'protect';

export interface HeroTabItem {
  key: HeroTabKey;
  label: string;
  range: string;
  unit: string;
  confidence: string;
  confidenceTone: 'lime' | 'sage';
  note: string;
}

export interface RealityStat {
  value: string;
  description: string;
}

export interface JourneyNode {
  id: string;
  title: string;
  sublabel: string;
  route: string;
}

export interface JourneyItem {
  key: JourneyKey;
  tabLabel: string;
  caption: string;
  step1: JourneyNode;
  step2: JourneyNode;
  outcome: JourneyNode;
}

export interface BentoFeatureCard {
  id: string;
  title: string;
  description: string;
  route: string;
  colSpanClass: string;
  iconKey:
    | 'mandi'
    | 'profit'
    | 'planner'
    | 'diary'
    | 'care'
    | 'warehouse'
    | 'assistant';
  badge?: string;
}

export interface TrustCardItem {
  title: string;
  description: string;
  meta: string;
}

export interface LandingCopy {
  nav: {
    howItWorks: string;
    features: string;
    whyFarmerDiary: string;
    login: string;
    signup: string;
    openMenuLabel: string;
    closeMenuLabel: string;
    workspaceLink: string;
  };
  hero: {
    eyebrow: string;
    line1: string;
    line2: string;
    line3Underline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    microCopy: string;
    previewHeaderCrop: string;
    previewHeaderSeason: string;
    previewGroupLabel: string;
    previewSampleBadge: string;
    tabs: HeroTabItem[];
  };
  reality: {
    eyebrow: string;
    heading: string;
    stats: RealityStat[];
    source: string;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    askTitle: string;
    askSub: string;
    hubTitle: string;
    hubSub: string;
    journeys: JourneyItem[];
  };
  features: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    cards: BentoFeatureCard[];
  };
  transparency: {
    eyebrow: string;
    heading: string;
    cards: TrustCardItem[];
    disclaimerEnglish: string;
    disclaimerHindi?: string;
    scopeFootnote: string;
  };
  finalCta: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
  };
  footer: {
    tagline: string;
    howItWorks: string;
    features: string;
    privacy: string;
    terms: string;
    copyright: string;
  };
}

export const LANDING_COPY: Record<LandingLang, LandingCopy> = {
  hi: {
    nav: {
      howItWorks: 'कैसे काम करता है',
      features: 'सुविधाएँ',
      whyFarmerDiary: 'FarmerDiary क्यों',
      login: 'लॉग इन',
      signup: 'साइन अप',
      openMenuLabel: 'मेनू खोलें',
      closeMenuLabel: 'मेनू बंद करें',
      workspaceLink: 'डैशबोर्ड खोलें',
    },
    hero: {
      eyebrow: 'AI DECISION PARTNER FOR INDIAN FARMERS',
      line1: 'सही मंडी।',
      line2: 'सही समय।',
      line3Underline: 'सही मुनाफ़ा',
      subtitle: 'क्या उगाया, कितना खर्च हुआ, और कहाँ बेचने पर सबसे ज़्यादा शुद्ध मुनाफ़ा।',
      primaryCta: 'मुफ़्त शुरू करें',
      secondaryCta: 'कैसे काम करता है',
      microCopy: 'किसानों के लिए मुफ़्त · हिन्दी और अंग्रेज़ी',
      previewHeaderCrop: 'गेहूँ',
      previewHeaderSeason: 'रबी',
      previewGroupLabel: 'आज का निर्णय (TODAY’S DECISION)',
      previewSampleBadge: '• SAMPLE PREVIEW, DEMO DATA',
      tabs: [
        {
          key: 'sell_now',
          label: 'अभी बेचें',
          range: '₹2,365–₹2,503',
          unit: 'प्रति क्विंटल',
          confidence: 'Medium (मध्यम)',
          confidenceTone: 'sage',
          note: 'मौजूदा मंडी शुद्ध भाव में बेचने पर परिवहन और समय का जोखिम कम है।',
        },
        {
          key: 'store',
          label: 'स्टोर करें',
          range: '₹2,890–₹2,959',
          unit: 'प्रति क्विंटल',
          confidence: 'Medium (मध्यम)',
          confidenceTone: 'sage',
          note: '1 माह भंडारण व ब्याज घटाने के बाद संभावित सीमा: ₹2,890–₹2,959।',
        },
        {
          key: 'other_mandi',
          label: 'दूसरी मंडी',
          range: '₹2,473–₹2,661',
          unit: 'प्रति क्विंटल',
          confidence: 'High (उच्च)',
          confidenceTone: 'lime',
          note: 'परिवहन व शुल्क के बाद संभावित शुद्ध सीमा: nagpur-kalmeshwar — ₹2,473–₹2,661।',
        },
      ],
    },
    reality: {
      eyebrow: 'ज़मीनी हक़ीक़त',
      heading: 'हर रुपया और हर फैसला मायने रखता है',
      stats: [
        {
          value: '86.1%',
          description: 'कृषि जोत छोटे या सीमांत हैं',
        },
        {
          value: '₹3,798',
          description: '₹10,218 मासिक घरेलू आय में फसल का हिस्सा',
        },
        {
          value: '50.2%',
          description: 'कृषि परिवार कर्ज़ में हैं',
        },
      ],
      source: 'स्रोत: Agriculture Census 2015-16; NSS 77th Round, MoSPI',
    },
    howItWorks: {
      eyebrow: 'कैसे काम करता है',
      heading: 'एक सवाल से एक साफ़ जवाब तक',
      subtitle: 'हिन्दी या अंग्रेज़ी में पूछें और सीधा जुड़ा रास्ता देखें।',
      askTitle: 'पूछें',
      askSub: 'आवाज़ · टेक्स्ट · फोटो',
      hubTitle: 'FarmerDiary',
      hubSub: 'AI निर्णय साथी',
      journeys: [
        {
          key: 'sell',
          tabLabel: 'बेचना',
          caption: 'लागत घटाकर मंडियों की तुलना करें, फिर सही विकल्प देखें।',
          step1: { id: 'sell-1', title: 'मंडी भाव', sublabel: 'APMC + MSP', route: '/prices' },
          step2: { id: 'sell-2', title: 'शुद्ध मुनाफ़ा', sublabel: 'भाड़ा घटाकर', route: '/profit' },
          outcome: {
            id: 'sell-3',
            title: 'अभी बेचें · स्टोर · दूसरी मंडी',
            sublabel: 'स्पष्ट विकल्प',
            route: '/prices',
          },
        },
        {
          key: 'plan',
          tabLabel: 'फसल योजना',
          caption: 'अगले सीज़न के लिए जोखिम स्कोर के साथ फसलों की तुलना करें।',
          step1: { id: 'plan-1', title: 'फसल + सीज़न', sublabel: 'खरीफ · रबी · ज़ायद', route: '/planner' },
          step2: { id: 'plan-2', title: 'जोखिम स्कोर', sublabel: 'लागत व पानी', route: '/profit' },
          outcome: {
            id: 'plan-3',
            title: 'सीज़न प्लान',
            sublabel: 'चरण-वार कार्य',
            route: '/planner',
          },
        },
        {
          key: 'protect',
          tabLabel: 'फसल सुरक्षा',
          caption: 'फोटो और मौसम से देखभाल सलाह मिलती है; संदेह में KVK पूछें।',
          step1: { id: 'prot-1', title: 'फोटो + मौसम', sublabel: 'पत्ती व हवा', route: '/disease' },
          step2: { id: 'prot-2', title: 'कारण + देखभाल', sublabel: 'जैविक व दवा', route: '/weather' },
          outcome: {
            id: 'prot-3',
            title: 'उपाय या KVK सलाह',
            sublabel: 'डायरी में दर्ज',
            route: '/disease',
          },
        },
      ],
    },
    features: {
      eyebrow: 'सुविधाएँ',
      heading: 'फ़ैसले के लिए सब कुछ, एक जगह',
      subtitle: 'भाव, लागत और फसल देखभाल के सात आसान टूल।',
      cards: [
        {
          id: 'mandi',
          title: 'नवीनतम दैनिक मंडी भाव',
          description: 'पास की मंडियाँ, आवक और 7-दिन का भाव रुझान।',
          route: '/prices',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'mandi',
        },
        {
          id: 'profit',
          title: 'शुद्ध मुनाफ़ा कैलकुलेटर',
          description: 'बीज, खाद, मज़दूरी व भाड़ा घटाकर ब्रेक-ईवन देखें।',
          route: '/profit',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'profit',
        },
        {
          id: 'planner',
          title: 'सीज़न प्लानर',
          description: 'खरीफ, रबी और ज़ायद के लिए चरण-वार सिंचाई व खाद समय-सारणी।',
          route: '/planner',
          colSpanClass: 'md:col-span-6 lg:col-span-4',
          iconKey: 'planner',
        },
        {
          id: 'diary',
          title: 'सीज़न खर्चा डायरी',
          description: 'हर स्प्रे, सिंचाई, मज़दूरी और बिक्री का पक्का हिसाब।',
          route: '/diary',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'diary',
        },
        {
          id: 'care',
          title: 'फसल और मौसम देखभाल',
          description: 'पत्ती रोग पहचान और हवा-बारिश के अनुसार सुरक्षित स्प्रे समय।',
          route: '/disease',
          colSpanClass: 'md:col-span-3 lg:col-span-3',
          iconKey: 'care',
        },
        {
          id: 'warehouse',
          title: 'गोदाम व भंडारण',
          description: 'नमी %, भंडारण स्टॉक और e-NWR गिरवी मूल्य ट्रैकिंग।',
          route: '/warehouse',
          colSpanClass: 'md:col-span-3 lg:col-span-3',
          iconKey: 'warehouse',
        },
        {
          id: 'assistant',
          title: 'आवाज़ व टेक्स्ट सहायक',
          description: 'हिन्दी या अंग्रेज़ी में पूछें — आपकी डायरी और मंडी डेटा से जुड़ा जवाब।',
          route: '/chat',
          colSpanClass: 'md:col-span-6 lg:col-span-4',
          iconKey: 'assistant',
        },
      ],
    },
    transparency: {
      eyebrow: 'ईमानदारी और पारदर्शिता',
      heading: 'AI जो अपनी सीमा साफ़ बताता है',
      cards: [
        {
          title: 'सीमा, न कि पक्का वादा',
          description: 'कम से ज़्यादा रुपये की अनुमानित सीमा (Confidence Range) और स्पष्ट कारण।',
          meta: 'Confidence Bands: Low / Medium / High',
        },
        {
          title: 'भाव डेटा स्रोत से, AI मेमोरी से नहीं',
          description: 'हर मंडी रेट के साथ उसका स्रोत (APMC / Agmarknet / MSP) और अंतिम अपडेट समय।',
          meta: 'अंतिम अपडेट: आज सुबह 09:45 AM IST',
        },
        {
          title: 'आपका डेटा आपके डिवाइस पर',
          description: 'आपका स्थान, खर्चा डायरी और फसल फोटो आपके ब्राउज़र में सुरक्षित रहते हैं — कभी भी हटाएँ।',
          meta: '100% किसान नियंत्रण · Zero Third-Party Sale',
        },
      ],
      disclaimerEnglish:
        'AI can be wrong. Advice is based on past data and trends and is not guaranteed. Confirm the rate at the mandi before selling.',
      disclaimerHindi:
        'AI से गलती हो सकती है। सलाह पिछले डेटा और रुझान पर आधारित है, इसकी गारंटी नहीं। बेचने से पहले मंडी में भाव ज़रूर पूछें।',
      scopeFootnote: 'अभी उपलब्ध नहीं: ऑनलाइन मंडी बुकिंग, भुगतान, सत्यापित खरीदार ऑफर।',
    },
    finalCta: {
      eyebrow: 'अपना किसान खाता शुरू करें',
      heading: 'एक साफ़ जवाब के साथ शुरू करें',
      subtitle: 'मंडी भाव, शुद्ध मुनाफ़ा और सीज़न खर्चे एक सरल हिन्दी-अंग्रेज़ी स्थान पर।',
      primaryCta: 'मुफ़्त खाता बनाएँ',
      secondaryCta: 'लॉग इन',
    },
    footer: {
      tagline: 'भारतीय किसानों के लिए AI निर्णय साथी।',
      howItWorks: 'कैसे काम करता है',
      features: 'सुविधाएँ',
      privacy: 'गोपनीयता नीति',
      terms: 'नियम व शर्तें',
      copyright: '© 2026 FarmerDiary',
    },
  },
  en: {
    nav: {
      howItWorks: 'How it works',
      features: 'Features',
      whyFarmerDiary: 'Why FarmerDiary',
      login: 'Log in',
      signup: 'Sign up',
      openMenuLabel: 'Open landing menu',
      closeMenuLabel: 'Close menu',
      workspaceLink: 'Open Dashboard',
    },
    hero: {
      eyebrow: 'AI DECISION PARTNER FOR INDIAN FARMERS',
      line1: 'Right mandi.',
      line2: 'Right time.',
      line3Underline: 'Right profit',
      subtitle: 'What you grew, what it cost, and where it sells for the best net profit.',
      primaryCta: 'Start free',
      secondaryCta: 'See how it works',
      microCopy: 'Free for farmers · Hindi & English',
      previewHeaderCrop: 'Wheat',
      previewHeaderSeason: 'RABI',
      previewGroupLabel: "TODAY'S DECISION",
      previewSampleBadge: '• SAMPLE PREVIEW, DEMO DATA',
      tabs: [
        {
          key: 'sell_now',
          label: 'Sell now',
          range: '₹2,365–₹2,503',
          unit: 'per quintal',
          confidence: 'Medium',
          confidenceTone: 'sage',
          note: 'Selling locally avoids extra transport cost and storage risk.',
        },
        {
          key: 'store',
          label: 'Store',
          range: '₹2,890–₹2,959',
          unit: 'per quintal',
          confidence: 'Medium',
          confidenceTone: 'sage',
          note: 'Estimated post-storage range after carry & storage: ₹2,890–₹2,959.',
        },
        {
          key: 'other_mandi',
          label: 'Sell at another mandi',
          range: '₹2,473–₹2,661',
          unit: 'per quintal',
          confidence: 'High',
          confidenceTone: 'lime',
          note: 'Estimated net range after transport & mandi fees: nagpur-kalmeshwar — ₹2,473–₹2,661.',
        },
      ],
    },
    reality: {
      eyebrow: 'THE REALITY',
      heading: 'Why every rupee and timing call matters',
      stats: [
        {
          value: '86.1%',
          description: 'of farm holdings are small or marginal',
        },
        {
          value: '₹3,798',
          description: 'of ₹10,218 monthly household income is from crops',
        },
        {
          value: '50.2%',
          description: 'of agricultural households are in debt',
        },
      ],
      source: 'Sources: Agriculture Census 2015-16; NSS 77th Round, MoSPI',
    },
    howItWorks: {
      eyebrow: 'HOW IT WORKS',
      heading: 'From one question to one clear answer',
      subtitle: 'Ask in Hindi or English and follow one connected path.',
      askTitle: 'Ask',
      askSub: 'Voice · Text · Photo',
      hubTitle: 'FarmerDiary',
      hubSub: 'AI Decision Hub',
      journeys: [
        {
          key: 'sell',
          tabLabel: 'Selling',
          caption: 'Compare mandis after your costs, then see the clear options.',
          step1: { id: 'sell-1', title: 'Mandi prices', sublabel: 'APMC + MSP', route: '/prices' },
          step2: { id: 'sell-2', title: 'Net profit', sublabel: 'After freight', route: '/profit' },
          outcome: {
            id: 'sell-3',
            title: 'Sell now · Store · Another mandi',
            sublabel: 'Actionable call',
            route: '/prices',
          },
        },
        {
          key: 'plan',
          tabLabel: 'Crop planning',
          caption: 'Compare crops for the next season, with a cost & water risk score.',
          step1: { id: 'plan-1', title: 'Crop + season', sublabel: 'Kharif · Rabi · Zaid', route: '/planner' },
          step2: { id: 'plan-2', title: 'Risk score', sublabel: 'Cost & water', route: '/profit' },
          outcome: {
            id: 'plan-3',
            title: 'Season plan',
            sublabel: 'Stage checklist',
            route: '/planner',
          },
        },
        {
          key: 'protect',
          tabLabel: 'Crop safety',
          caption: 'Photo and weather give care tips; low confidence means ask your KVK.',
          step1: { id: 'prot-1', title: 'Photo + weather', sublabel: 'Leaf & wind', route: '/disease' },
          step2: { id: 'prot-2', title: 'Cause + care', sublabel: 'Bio & chemical', route: '/weather' },
          outcome: {
            id: 'prot-3',
            title: 'Act, or ask KVK',
            sublabel: 'Log to diary',
            route: '/disease',
          },
        },
      ],
    },
    features: {
      eyebrow: 'FEATURES',
      heading: 'Everything a farmer needs to decide',
      subtitle: 'Seven focused tools across pricing, costs, and care.',
      cards: [
        {
          id: 'mandi',
          title: 'Latest daily mandi prices',
          description: 'Nearby APMC mandis, arrivals, and 7-day trend curves.',
          route: '/prices',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'mandi',
        },
        {
          id: 'profit',
          title: 'Net profit calculator',
          description: 'Your city vs another, after seed, labor, and freight.',
          route: '/profit',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'profit',
        },
        {
          id: 'planner',
          title: 'Season planner',
          description: 'Compare crops across Kharif, Rabi & Zaid with stage-wise checklists.',
          route: '/planner',
          colSpanClass: 'md:col-span-6 lg:col-span-4',
          iconKey: 'planner',
        },
        {
          id: 'diary',
          title: 'Expense diary',
          description: "Track every season's sprays, wages, and mandi sales.",
          route: '/diary',
          colSpanClass: 'md:col-span-3 lg:col-span-2',
          iconKey: 'diary',
        },
        {
          id: 'care',
          title: 'Crop and weather care',
          description: 'Leaf disease check and wind-safe hourly spray windows.',
          route: '/disease',
          colSpanClass: 'md:col-span-3 lg:col-span-3',
          iconKey: 'care',
        },
        {
          id: 'warehouse',
          title: 'Storage and warehouses',
          description: 'Moisture tracking, cold-chain inventory, and e-NWR status.',
          route: '/warehouse',
          colSpanClass: 'md:col-span-3 lg:col-span-3',
          iconKey: 'warehouse',
        },
        {
          id: 'assistant',
          title: 'Voice and text assistant',
          description: 'Ask in Hindi or English, grounded in your farm diary.',
          route: '/chat',
          colSpanClass: 'md:col-span-6 lg:col-span-4',
          iconKey: 'assistant',
        },
      ],
    },
    transparency: {
      eyebrow: 'HONEST BY DESIGN',
      heading: 'AI that admits it can be wrong',
      cards: [
        {
          title: 'A range, never a promise',
          description: 'Low to high rupee bands with clear confidence levels.',
          meta: 'Confidence Bands: Low / Medium / High',
        },
        {
          title: 'Prices from data sources, not AI memory',
          description: 'Every rate cites its APMC/MSP source and last updated timestamp.',
          meta: 'Last updated: Today 09:45 AM IST',
        },
        {
          title: 'Your data stays on your device',
          description: 'Location, diary, and leaf photos stay local and delete anytime.',
          meta: '100% Farmer Ownership · Delete Anytime',
        },
      ],
      disclaimerEnglish:
        'AI can be wrong. Advice is based on past data and trends and is not guaranteed. Confirm the rate at the mandi before selling.',
      scopeFootnote: 'Not available yet: online booking, payments, verified buyer offers.',
    },
    finalCta: {
      eyebrow: 'START YOUR KHATA',
      heading: 'Start with one clear answer',
      subtitle: 'Mandis, net profit, and season costs in one Hindi & English space.',
      primaryCta: 'Create farmer account',
      secondaryCta: 'Log in',
    },
    footer: {
      tagline: 'AI decision partner for Indian farmers.',
      howItWorks: 'How it works',
      features: 'Features',
      privacy: 'Privacy policy',
      terms: 'Terms and conditions',
      copyright: '© 2026 FarmerDiary',
    },
  },
};
