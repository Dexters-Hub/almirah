// Core UI dictionary. English is complete; Malayalam and Hindi cover the app
// chrome to start, and grow from here (strings are added incrementally).
export default defineI18nConfig(() => ({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: {
    en: {
      nav: { home: "Home", documents: "Documents", events: "Events", map: "Map", settings: "Settings", add: "Add" },
      home: { renewals: "Renewals", lifeEvents: "Life events", web: "The web of your life" },
      settings: { title: "Integrations & data", language: "Language" },
      common: { openApp: "Open app", openMap: "Open full map" },
    },
    ml: {
      nav: { home: "ഹോം", documents: "രേഖകൾ", events: "സന്ദർഭങ്ങൾ", map: "മാപ്പ്", settings: "ക്രമീകരണം", add: "ചേർക്കുക" },
      home: { renewals: "പുതുക്കലുകൾ", lifeEvents: "ജീവിത സന്ദർഭങ്ങൾ", web: "നിങ്ങളുടെ ജീവിതത്തിന്റെ വല" },
      settings: { title: "സംയോജനവും ഡാറ്റയും", language: "ഭാഷ" },
      common: { openApp: "ആപ്പ് തുറക്കുക", openMap: "മുഴുവൻ മാപ്പ് കാണുക" },
    },
    hi: {
      nav: { home: "होम", documents: "दस्तावेज़", events: "घटनाएँ", map: "मानचित्र", settings: "सेटिंग्स", add: "जोड़ें" },
      home: { renewals: "नवीनीकरण", lifeEvents: "जीवन की घटनाएँ", web: "आपके जीवन का जाल" },
      settings: { title: "एकीकरण और डेटा", language: "भाषा" },
      common: { openApp: "ऐप खोलें", openMap: "पूरा मानचित्र खोलें" },
    },
  },
}));
