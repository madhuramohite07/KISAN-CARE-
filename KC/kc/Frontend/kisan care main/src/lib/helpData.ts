import type { LocalizedText } from "./i18n";

/* ═══════════════════════════════════
   Help centre content — bilingual FAQs
   ═══════════════════════════════════ */

const L = (en: string, hi: string): LocalizedText => ({ en, hi });

export interface Faq {
  id: string;
  group: "account" | "weather" | "crops" | "market" | "privacy";
  question: LocalizedText;
  answer: LocalizedText;
}

export const FAQ_GROUP_LABEL = {
  account: L("Account & Profile", "खाता और प्रोफ़ाइल"),
  weather: L("Weather & Alerts", "मौसम और चेतावनी"),
  crops: L("Crops & Disease", "फसल और रोग"),
  market: L("Mandi & Schemes", "मंडी और योजनाएँ"),
  privacy: L("Privacy & Data", "गोपनीयता और डेटा"),
} as const;

export const FAQS: Faq[] = [
  {
    id: "f1",
    group: "account",
    question: L("How do I change my farmer name or village?", "मेरा नाम या गाँव कैसे बदलूँ?"),
    answer: L(
      "Open Settings → tap ‘Edit profile’ on your profile card → change the details → Save. The header updates automatically. In this demo the data stays on your device.",
      "सेटिंग्स खोलें → प्रोफ़ाइल कार्ड पर ‘प्रोफ़ाइल संपादित करें’ दबाएँ → जानकारी बदलें → सेव करें। हेडर अपने आप अपडेट हो जाएगा। डेमो में डेटा आपके डिवाइस पर रहता है।",
    ),
  },
  {
    id: "f2",
    group: "account",
    question: L("How do I switch the app to Hindi?", "ऐप को हिंदी में कैसे बदलूँ?"),
    answer: L(
      "Go to Settings → Language & Location → App language → हिंदी. This also changes the Weather, Notifications and Crop Doctor pages. Your choice is remembered after a refresh.",
      "सेटिंग्स → भाषा और स्थान → ऐप की भाषा → हिंदी चुनें। इससे मौसम, सूचनाएँ और फसल डॉक्टर पेज भी बदल जाएँगे। रिफ़्रेश के बाद भी आपकी पसंद याद रहती है।",
    ),
  },
  {
    id: "f3",
    group: "account",
    question: L("Can I use the app without an account?", "बिना खाते ऐप इस्तेमाल कर सकते हैं?"),
    answer: L(
      "Yes. In this demo all pages work without login. Preferences are saved only in your browser. Accounts and cloud sync will be added with the backend.",
      "हाँ। इस डेमो में सभी पेज बिना लॉगिन काम करते हैं। पसंद केवल आपके ब्राउज़र में रहती हैं। खाते और क्लाउड सिंक बैकएंड के साथ जोड़े जाएँगे।",
    ),
  },
  {
    id: "f4",
    group: "weather",
    question: L(
      "Where does the weather forecast come from?",
      "मौसम का पूर्वानुमान कहाँ से आता है?",
    ),
    answer: L(
      "Kisan Care fetches current conditions, hourly forecasts and the 7-day outlook from Visual Crossing Weather through its backend. Data is cached to reduce repeat requests. Soil temperature, soil moisture and ET₀ are not included in this free weather feed, so check field measurements before irrigation decisions.",
      "Kisan Care अपने बैकएंड के ज़रिए Visual Crossing Weather से मौजूदा मौसम, घंटेवार पूर्वानुमान और 7 दिनों का मौसम लाता है। बार-बार अनुरोध घटाने के लिए डेटा कैश किया जाता है। इस मुफ़्त मौसम फ़ीड में मिट्टी का तापमान, नमी और ET₀ शामिल नहीं हैं; सिंचाई से पहले खेत की जाँच करें।",
    ),
  },
  {
    id: "f5",
    group: "weather",
    question: L(
      "How do I set my own rain or heat alert limit?",
      "बारिश या गर्मी की अपनी सीमा कैसे तय करूँ?",
    ),
    answer: L(
      "Settings → Notifications & Alerts → Alert thresholds. Move the sliders for heavy rain (mm), heat (°C) and strong wind (km/h). Values save automatically and appear in the Notifications page banner.",
      "सेटिंग्स → सूचनाएँ और चेतावनी → चेतावनी की सीमा। भारी बारिश (मिमी), गर्मी (°C) और तेज़ हवा (किमी/घंटा) के स्लाइडर हिलाएँ। मान अपने आप सेव होते हैं और सूचनाएँ पेज के बैनर में दिखते हैं।",
    ),
  },
  {
    id: "f6",
    group: "weather",
    question: L("What are quiet hours?", "शांत समय क्या है?"),
    answer: L(
      "Quiet hours pause non-critical alerts at night. You can turn them on and set the start and end time in Settings → Notifications & Alerts.",
      "शांत समय रात में गैर-ज़रूरी सूचनाएँ रोकता है। सेटिंग्स → सूचनाएँ और चेतावनी में इसे चालू करके शुरुआत और अंत समय तय करें।",
    ),
  },
  {
    id: "f7",
    group: "crops",
    question: L("How does Crop Doctor identify a disease?", "फसल डॉक्टर बीमारी कैसे पहचानता है?"),
    answer: L(
      "Upload a leaf photo and tap ‘Analyse photo’. The demo compares it with three sample diseases and shows symptoms, confidence and a step-by-step plan. It is not a lab test — confirm with your KVK before spraying.",
      "पत्ती की फ़ोटो अपलोड करें और ‘फ़ोटो का विश्लेषण’ दबाएँ। डेमो तीन नमूना बीमारियों से तुलना कर लक्षण, विश्वसनीयता और कदम दिखाता है। यह लैब टेस्ट नहीं है — छिड़काव से पहले KVK से पुष्टि करें।",
    ),
  },
  {
    id: "f8",
    group: "crops",
    question: L(
      "Can I save or share the treatment advice?",
      "इलाज की सलाह सेव या शेयर कर सकते हैं?",
    ),
    answer: L(
      "Yes. On the Crop Doctor result card, tap ‘Copy advice’ to copy the diagnosis and all steps to your clipboard.",
      "हाँ। फसल डॉक्टर के रिज़ल्ट कार्ड पर ‘सलाह कॉपी करें’ दबाएँ — निदान और सभी कदम क्लिपबोर्ड में कॉपी हो जाएँगे।",
    ),
  },
  {
    id: "f9",
    group: "market",
    question: L("Are mandi prices live?", "क्या मंडी के भाव लाइव हैं?"),
    answer: L(
      "Mandi prices are demo values for now. A government/API feed will be connected in the backend phase. Always confirm the day's rate at your local mandi before selling.",
      "अभी मंडी भाव नमूना मान हैं। बैकएंड चरण में सरकारी/API डेटा जोड़ा जाएगा। बेचने से पहले स्थानीय मंडी में आज का भाव ज़रूर पुष्टि करें।",
    ),
  },
  {
    id: "f10",
    group: "market",
    question: L("Where can I check scheme application steps?", "योजना के आवेदन के कदम कहाँ देखूँ?"),
    answer: L(
      "Open Government Schemes from the sidebar. Each card opens a full guide with numbered steps, eligibility, documents, FAQs and one official government link.",
      "साइडबार से Government Schemes खोलें। हर कार्ड एक पूरी मार्गदर्शिका खोलता है — numbered कदम, पात्रता, दस्तावेज़, FAQ और एक आधिकारिक सरकारी लिंक।",
    ),
  },
  {
    id: "f11",
    group: "privacy",
    question: L(
      "Does Kisan Care send my data anywhere?",
      "क्या किसान केयर मेरा डेटा कहीं भेजता है?",
    ),
    answer: L(
      "No. In this demo, settings, read notifications and guide progress are stored only in your browser. Anonymous usage data is off by default and there are no ads or trackers.",
      "नहीं। इस डेमो में सेटिंग्स, पढ़ी सूचनाएँ और गाइड प्रोग्रेस केवल आपके ब्राउज़र में रहते हैं। गुमनाम उपयोग डेटा डिफ़ॉल्ट बंद है और कोई विज्ञापन या ट्रैकर नहीं है।",
    ),
  },
  {
    id: "f12",
    group: "privacy",
    question: L(
      "How do I clear everything saved on this device?",
      "इस डिवाइस पर सेव सब कुछ कैसे हटाऊँ?",
    ),
    answer: L(
      "Settings → Privacy & Data → Clear saved data → Yes, clear. This resets language, units, alerts, theme, profile, notification history and guide progress.",
      "सेटिंग्स → गोपनीयता और डेटा → सेव किया डेटा हटाएँ → हाँ, हटाएँ। इससे भाषा, इकाइयाँ, चेतावनी, थीम, प्रोफ़ाइल, सूचना इतिहास और गाइड प्रोग्रेस रीसेट हो जाते हैं।",
    ),
  },
];

export interface HelpTopic {
  id: string;
  icon: "refresh" | "bell" | "language";
  title: LocalizedText;
  summary: LocalizedText;
  steps: LocalizedText[];
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "t1",
    icon: "refresh",
    title: L("Weather is not updating", "मौसम अपडेट नहीं हो रहा"),
    summary: L("Try these three checks first.", "पहले ये तीन जाँचें करें।"),
    steps: [
      L(
        "Tap the refresh button next to the location chips.",
        "स्थान चिप्स के पास रिफ़्रेश बटन दबाएँ।",
      ),
      L(
        "Switch to another city and back to reload the sample data.",
        "दूसरा शहर चुनें और वापस आकर डेटा रीलोड करें।",
      ),
      L(
        "Check that you are online — live data needs a connection.",
        "इंटरनेट चेक करें — लाइव डेटा के लिए कनेक्शन चाहिए।",
      ),
    ],
  },
  {
    id: "t2",
    icon: "bell",
    title: L("Alerts are not showing", "चेतावनी दिख नहीं रही"),
    summary: L(
      "Most cases are a paused master switch.",
      "ज़्यादातर मामलों में मुख्य स्विच बंद होता है।",
    ),
    steps: [
      L(
        "Settings → Notifications → turn on ‘All notifications’.",
        "सेटिंग्स → सूचनाएँ → ‘सभी सूचनाएँ’ चालू करें।",
      ),
      L(
        "Check quiet hours — alerts pause during that window.",
        "शांत समय देखें — उस दौरान सूचनाएँ रुकी रहती हैं।",
      ),
      L(
        "Review your threshold sliders — high values mean fewer alerts.",
        "सीमा स्लाइडर देखें — ज़्यादा मान का मतलब कम चेतावनी है।",
      ),
    ],
  },
  {
    id: "t3",
    icon: "language",
    title: L("Language did not change", "भाषा नहीं बदली"),
    summary: L("The toggle works app-wide.", "यह टॉगल पूरे ऐप पर काम करता है।"),
    steps: [
      L(
        "Use Settings → Language & Location (not only the weather page toggle).",
        "सेटिंग्स → भाषा और स्थान इस्तेमाल करें (सिर्फ़ मौसम पेज का टॉगल नहीं)।",
      ),
      L(
        "Refresh the page once after changing the language.",
        "भाषा बदलने के बाद एक बार पेज रिफ़्रेश करें।",
      ),
      L(
        "If it still shows English, clear saved data and set it again.",
        "फिर भी अंग्रेज़ी दिखे तो सेव डेटा हटाकर दोबारा चुनें।",
      ),
    ],
  },
];
