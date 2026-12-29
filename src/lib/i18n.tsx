"use client";

import React, { createContext, useContext, useState } from "react";

export type Locale = "en" | "hi" | "kn";

interface Dictionary {
  nav: {
    home: string;
    findVendors: string;
    schemes: string;
    grievances: string;
    admin: string;
    registerCart: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    quickHint: string;
  };
  stats: {
    totalVendors: string;
    verifiedIds: string;
    activeSchemes: string;
    resolvedGrievances: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
  };
}

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      findVendors: "Find Vendors",
      schemes: "Schemes",
      grievances: "Grievances",
      admin: "Admin",
      registerCart: "+ Register Cart",
    },
    hero: {
      badge: "Bengaluru Street Market Registry · Free & Official",
      headline: "Every thela deserves a digital identity.",
      subtitle:
        "Register your street cart in 2 minutes, get a printable QR Vendor ID Card, check PM SVANidhi micro-loans, and track street complaints openly.",
      primaryCta: "Register Your Thela",
      secondaryCta: "Find Verified Stalls",
      quickHint: "Explore by vendor category",
    },
    stats: {
      totalVendors: "Registered Vendors",
      verifiedIds: "Verified Digital IDs",
      activeSchemes: "Active Schemes",
      resolvedGrievances: "Resolved Grievances",
    },
    howItWorks: {
      eyebrow: "Simple 3-Step Flow",
      title: "How VendorSaathi Works",
    },
  },
  hi: {
    nav: {
      home: "होम",
      findVendors: "दुकानें खोजें",
      schemes: "योजनाएं",
      grievances: "शिकायतें",
      admin: "एडमिन",
      registerCart: "+ ठेला जोड़ें",
    },
    hero: {
      badge: "बेंगलुरु स्ट्रीट मार्केट रजिस्ट्री · निःशुल्क",
      headline: "हर ठेले को मिले अपनी डिजिटल पहचान।",
      subtitle:
        "2 मिनट में अपना ठेला पंजीकृत करें, प्रिंट होने वाला QR वेंडर आईडी पाएं, PM स्वनिधि ऋण जांचें और शिकायतें ट्रैक करें।",
      primaryCta: "अपना ठेला पंजीकृत करें",
      secondaryCta: "सत्यापित दुकानें देखें",
      quickHint: "श्रेणी के अनुसार विक्रेता खोजें",
    },
    stats: {
      totalVendors: "पंजीकृत विक्रेता",
      verifiedIds: "सत्यापित डिजिटल आईडी",
      activeSchemes: "सक्रिय योजनाएं",
      resolvedGrievances: "हल की गई शिकायतें",
    },
    howItWorks: {
      eyebrow: "आसान 3 चरण",
      title: "VendorSaathi कैसे काम करता है",
    },
  },
  kn: {
    nav: {
      home: "ಮುಖಪುಟ",
      findVendors: "ಅಂಗಡಿ ಹುಡುಕಿ",
      schemes: "ಯೋಜನೆಗಳು",
      grievances: "ದೂರುಗಳು",
      admin: "ಆಡಳಿತ",
      registerCart: "+ ಬಂಡಿ ನೋಂದಣಿ",
    },
    hero: {
      badge: "ಬೆಂಗಳೂರು ಬೀದಿ ಮಾರುಕಟ್ಟೆ ನೋಂದಣಿ · ಉಚಿತ",
      headline: "ಪ್ರತಿ ತಳ್ಳುಗಾಡಿಗೂ ಡಿಜಿಟಲ್ ಗುರುತು.",
      subtitle:
        "2 ನಿಮಿಷಗಳಲ್ಲಿ ನಿಮ್ಮ ಬಂಡಿ ನೋಂದಾಯಿಸಿ, QR ವೆಂಡರ್ ಐಡಿ ಕಾರ್ಡ್ ಪಡೆಯಿರಿ, PM ಸ್ವನಿಧಿ ಸಾಲ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ದೂರುಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
      primaryCta: "ನಿಮ್ಮ ಬಂಡಿ ನೋಂದಾಯಿಸಿ",
      secondaryCta: "ದೃಢೀಕೃತ ಅಂಗಡಿಗಳು",
      quickHint: "ವರ್ಗದ ಪ್ರಕಾರ ವ್ಯಾಪಾರಿಗಳನ್ನು ನೋಡಿ",
    },
    stats: {
      totalVendors: "ನೋಂದಾಯಿತ ವ್ಯಾಪಾರಿಗಳು",
      verifiedIds: "ದೃಢೀಕೃತ ಡಿಜಿಟಲ್ ಐಡಿಗಳು",
      activeSchemes: "ಸಕ್ರಿಯ ಯೋಜನೆಗಳು",
      resolvedGrievances: "ಪರಿಹರಿಸಿದ ದೂರುಗಳು",
    },
    howItWorks: {
      eyebrow: "ಸರಳ 3 ಹಂತಗಳು",
      title: "VendorSaathi ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    },
  },
};

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  t: DICTIONARIES.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: DICTIONARIES[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
