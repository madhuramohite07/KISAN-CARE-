import type { LinkProps } from "@tanstack/react-router";
import type { LocalizedText } from "./i18n";

/* ═══════════════════════════════════
   Farming Guides — practical, step-by-step
   content for Indian farmers.
   ═══════════════════════════════════ */

const L = (en: string, hi: string): LocalizedText => ({ en, hi });

export type GuideCategory = "cultivation" | "soil" | "pest" | "irrigation" | "schemes";

export interface GuideStep {
  title: LocalizedText;
  detail: LocalizedText;
  tip?: LocalizedText;
  warning?: LocalizedText;
}

export interface Guide {
  id: string;
  category: GuideCategory;
  title: LocalizedText;
  description: LocalizedText;
  readTime: number;
  level: "beginner" | "intermediate" | "advanced";
  emoji: string;
  color: string;
  needs: LocalizedText[];
  steps: GuideStep[];
  takeaway: LocalizedText;
  related?: { label: LocalizedText; to: NonNullable<LinkProps["to"]> }[];
}

export const CATEGORY_LABEL: Record<GuideCategory, LocalizedText> = {
  cultivation: L("Crop Cultivation", "फसल उगाना"),
  soil: L("Soil & Fertilizer", "मिट्टी और उर्वरक"),
  pest: L("Pest & Disease", "कीट और रोग"),
  irrigation: L("Irrigation", "सिंचाई"),
  schemes: L("Schemes & Support", "योजनाएँ और सहायता"),
};

export const LEVEL_LABEL = {
  beginner: L("Beginner", "शुरुआती"),
  intermediate: L("Intermediate", "मध्यम"),
  advanced: L("Advanced", "उन्नत"),
} as const;

export const GUIDES: Guide[] = [
  {
    id: "wheat-sowing",
    category: "cultivation",
    title: L("Sowing Wheat the Right Way", "गेहूँ की सही बुवाई"),
    description: L(
      "From seed selection to first irrigation — a complete Rabi season checklist.",
      "बीज चुनाव से पहली सिंचाई तक — पूरे रबी सीज़न की चेकलिस्ट।",
    ),
    readTime: 6,
    level: "beginner",
    emoji: "🌾",
    color: "#d97706",
    needs: [
      L("Certified seed of a recommended variety", "सिफारिश की गई किस्म का प्रमाणित बीज"),
      L("Soil test report (optional but useful)", "मिट्टी जाँच रिपोर्ट (वैकल्पिक पर उपयोगी)"),
      L("Fertiliser: urea, DAP and potash", "उर्वरक: यूरिया, DAP और पोटाश"),
    ],
    steps: [
      {
        title: L("Pick the right variety", "सही किस्म चुनें"),
        detail: L(
          "Choose a variety recommended for your district and sowing date. Late sowing needs an early-maturing type.",
          "अपने ज़िले और बुवाई तिथि के लिए सुझाई गई किस्म चुनें। देर से बुवाई में जल्दी पकने वाली किस्म चुनें।",
        ),
        tip: L(
          "Ask your local KVK for the district variety list.",
          "ज़िले की किस्म सूची के लिए स्थानीय KVK से पूछें।",
        ),
      },
      {
        title: L("Prepare the field", "खेत तैयार करें"),
        detail: L(
          "Plough twice, break clods and level the field. Remove weeds and stubble from the previous crop.",
          "दो बार जुताई करें, मिट्टी के ढेले तोड़ें और खेत समतल करें। पिछली फसल के नाज़ुके और घास हटाएँ।",
        ),
      },
      {
        title: L("Treat the seed", "बीज का उपचार करें"),
        detail: L(
          "Treat seed with a recommended fungicide before sowing to prevent seed-borne diseases.",
          "बीज से फैलने वाली बीमारियों से बचने के लिए बुवाई से पहले फफूंदीनाशक से बीज उपचार करें।",
        ),
        warning: L(
          "Wear gloves and never eat or feed treated seed.",
          "दस्ताने पहनें और उपचारित बीज कभी न खाएँ या चारे में न डालें।",
        ),
      },
      {
        title: L("Sow at the right depth", "सही गहराई पर बुवाई करें"),
        detail: L(
          "Sow 3–5 cm deep with 20–22 cm row spacing. Use 100–120 kg seed per acre for timely sowing.",
          "3–5 सेमी गहराई और 20–22 सेमी कतार की दूरी पर बोएँ। समय पर बुवाई के लिए प्रति एकड़ 100–120 किग्रा बीज लगाएँ।",
        ),
      },
      {
        title: L("Apply basal fertiliser", "आधार उर्वरक डालें"),
        detail: L(
          "Apply the full dose of phosphorus and potash with half the nitrogen at sowing, based on your soil test.",
          "मिट्टी जाँच के अनुसार बुवाई के समय पूरा फॉस्फेट और पोटाश तथा आधी नाइट्रोजन डालें।",
        ),
      },
      {
        title: L("First irrigation at 20–25 days", "20–25 दिनों में पहली सिंचाई"),
        detail: L(
          "The crown-root initiation stage is the most critical irrigation. Do not let the field crack.",
          "मुकुट-जड़ बनने की अवस्था सबसे महत्वपूर्ण सिंचाई है। खेत में दरार न आने दें।",
        ),
        tip: L(
          "If rain is expected within 24 hours, skip irrigation.",
          "अगले 24 घंटों में बारिश संभावित हो तो सिंचाई रोकें।",
        ),
      },
    ],
    takeaway: L(
      "Good seed + timely sowing + first irrigation at the right stage decide most of your yield.",
      "अच्छा बीज + समय पर बुवाई + सही अवस्था में पहली सिंचाई ही ज़्यादा पैदावार तय करती हैं।",
    ),
    related: [
      { label: L("Check weather", "मौसम देखें"), to: "/weather" },
      { label: L("Soil health", "मिट्टी स्वास्थ्य"), to: "/soil" },
    ],
  },
  {
    id: "soil-test",
    category: "soil",
    title: L("Reading Your Soil Health Card", "मिट्टी स्वास्थ्य कार्ड समझें"),
    description: L(
      "Know what N, P, K and pH mean and how much fertiliser your field actually needs.",
      "N, P, K और pH का मतलब जानें और खेत को कितना उर्वरक चाहिए तय करें।",
    ),
    readTime: 5,
    level: "beginner",
    emoji: "🧪",
    color: "#7c3aed",
    needs: [
      L("Your soil health card", "आपका मिट्टी स्वास्थ्य कार्ड"),
      L("A pen and 10 minutes", "कलम और 10 मिनट"),
    ],
    steps: [
      {
        title: L("Find the pH value", "pH मान देखें"),
        detail: L(
          "A pH between 6.5 and 7.5 is ideal. Below 5.5 means acidic soil — add lime as advised.",
          "6.5 से 7.5 के बीच pH आदर्श है। 5.5 से कम होना अम्लीय मिट्टी है — सुझान के अनुसार चूना डालें।",
        ),
      },
      {
        title: L("Check N, P and K status", "N, P, K की स्थिति देखें"),
        detail: L(
          "Low / Medium / High tells you whether nitrogen, phosphorus and potash are deficient.",
          "कम / मध्यम / अधिक बताता है कि नाइट्रोजन, फॉस्फेट और पोटाश की कमी है या नहीं।",
        ),
        tip: L(
          "Medium is usually enough — avoid adding more than the recommendation.",
          "मध्यम स्तर अक्सर पर्याप्त है — सुझाव से ज़्यादा न डालें।",
        ),
      },
      {
        title: L("Note organic carbon", "जैविक कार्बन देखें"),
        detail: L(
          "Below 0.5% means low organic matter. Add farmyard manure or compost every season.",
          "0.5% से कम होने का मतलब कम जैविक पदार्थ है। हर सीज़न गोबर की खाद या कंपोस्ट डालें।",
        ),
      },
      {
        title: L("Follow the crop-specific dose", "फसल विशेष मात्रा अपनाएँ"),
        detail: L(
          "The card lists a recommended dose for your crop. Split nitrogen into 2–3 parts instead of one dose.",
          "कार्ड में आपकी फसल के लिए सुझाई गई मात्रा होती है। नाइट्रोजन एक साथ न डालकर 2–3 हिस्सों में बाँटें।",
        ),
        warning: L(
          "Over-fertilising wastes money and can burn young plants.",
          "ज़्यादा उर्वरक पैसा बर्बाद करता है और छोटे पौधों को नुकसान पहुँचाता है।",
        ),
      },
    ],
    takeaway: L(
      "A soil card tells you what NOT to buy as much as what to buy.",
      "मिट्टी कार्ड बताता है कि क्या न खरीदें, उतना ही कि क्या खरीदें।",
    ),
    related: [{ label: L("Soil health tools", "मिट्टी स्वास्थ्य टूल"), to: "/soil" }],
  },
  {
    id: "drip-irrigation",
    category: "irrigation",
    title: L("Planning Irrigation in a Dry Spell", "सूखे में सिंचाई की योजना"),
    description: L(
      "Use rainfall totals, soil moisture and crop stage to decide when to water.",
      "बारिश, मिट्टी की नमी और फसल अवस्था देखकर तय करें कि पानी कब दें।",
    ),
    readTime: 5,
    level: "intermediate",
    emoji: "💧",
    color: "#0284c7",
    needs: [
      L("Last 7-day rainfall data", "पिछले 7 दिनों की बारिश जानकारी"),
      L("Field access for soil check", "मिट्टी देखने के लिए खेत तक पहुँच"),
    ],
    steps: [
      {
        title: L("Check the rainfall total", "बारिश का हिसाब देखें"),
        detail: L(
          "If less than 5 mm fell in 7 days, treat it as a dry spell and plan irrigation.",
          "7 दिनों में 5 मिमी से कम बारिश हुई तो इसे सूखा मानकर सिंचाई प्लान करें।",
        ),
      },
      {
        title: L("Feel the soil at root depth", "जड़ की गहराई पर मिट्टी छूएँ"),
        detail: L(
          "Take soil from 10 cm depth. If it crumbles and does not stick, it is time to irrigate.",
          "10 सेमी गहराई से मिट्टी लें। अगर वह टूट रही है और चिपकती नहीं, तो सिंचाई का समय है।",
        ),
      },
      {
        title: L("Irrigate early morning or evening", "सुबह जल्दी या शाम को सिंचाई करें"),
        detail: L(
          "Avoid midday watering — evaporation losses are highest then.",
          "दोपहर में पानी न दें — उस समय वाष्पीकरण सबसे ज़्यादा होता है।",
        ),
        tip: L(
          "Check the 24-hour forecast first to avoid irrigating before rain.",
          "बारिश से पहले सिंचाई न करने के लिए 24 घंटे का पूर्वानुमान देखें।",
        ),
      },
      {
        title: L("Mulch after watering", "पानी के बाद मल्च करें"),
        detail: L(
          "A 5 cm straw or plastic mulch layer reduces water loss and weed growth.",
          "5 सेमी पराली या प्लास्टिक मल्च से पानी की कमी और निराई घटتی है।",
        ),
      },
    ],
    takeaway: L(
      "Water the crop, not the calendar — always check soil and forecast first.",
      "कैलेंडर नहीं, फसल को पानी दें — पहले मिट्टी और मौसम देखें।",
    ),
    related: [{ label: L("Weather & rainfall", "मौसम और बारिश"), to: "/weather" }],
  },
  {
    id: "integrated-pest",
    category: "pest",
    title: L("Integrated Pest Management Basics", "कीट प्रबंधन के मूल सिद्धांत"),
    description: L(
      "Reduce pesticide use with monitoring, traps and timely spraying decisions.",
      "निगरानी, जाल और सही समय के छिड़काव से दवा का इस्तेमाल घटाएँ।",
    ),
    readTime: 7,
    level: "intermediate",
    emoji: "🐛",
    color: "#dc2626",
    needs: [
      L("Yellow sticky traps", "पीली चिपचिपी पट्टियाँ"),
      L("A simple field notebook", "खेत की छोटी डायरी"),
    ],
    steps: [
      {
        title: L("Scout twice a week", "सप्ताह में दो बार खेत देखें"),
        detail: L(
          "Walk five spots in the field and count pests on 10 plants per spot.",
          "खेत के पाँच हिस्सों में चलें और हर हिस्से में 10 पौधों पर कीट गिनें।",
        ),
      },
      {
        title: L("Use traps and cultural controls", "जाल और सांस्कृतिक उपाय अपनाएँ"),
        detail: L(
          "Yellow traps for aphids, light traps for moths, and timely weed removal.",
          "माहू के लिए पीली पट्टियाँ, पतंगों के लिए प्रकाश जाल और समय पर निराई करें।",
        ),
      },
      {
        title: L("Spray only above the threshold", "सीमा पार होने पर ही छिड़काव करें"),
        detail: L(
          "Treat when pest numbers cross the economic threshold, not on a fixed calendar date.",
          "तय तारीख पर नहीं, जब कीट संख्या आर्थिक सीमा से ऊपर जाए तभी इलाज करें।",
        ),
        tip: L(
          "Spray in calm morning hours to protect pollinators.",
          "परागणकर्ताओं की रक्षा के लिए शांत सुबह छिड़काव करें।",
        ),
      },
      {
        title: L("Rotate chemical groups", "दवाओं के समूह बदलें"),
        detail: L(
          "Alternating modes of action slows down pesticide resistance.",
          "दवा के तरीके बदल-बदलकर इस्तेमाल करने से प्रतिरोध धीमा पड़ता है।",
        ),
        warning: L(
          "Always read the label and observe the harvest waiting period.",
          "हमेशा लेबल पढ़ें और कटाई तक का इंतज़ार समय मानें।",
        ),
      },
    ],
    takeaway: L(
      "The cheapest spray is the one you did not need — scout first.",
      "सबसे सस्ता छिड़काव वो है जो नहीं करना पड़ा — पहले निगरानी करें।",
    ),
    related: [{ label: L("Crop Doctor", "फसल डॉक्टर"), to: "/crop-doctor" }],
  },
  {
    id: "tomato-growing",
    category: "cultivation",
    title: L("Growing Tomatoes in Containers", "गमलों में टमाटर उगाना"),
    description: L(
      "A practical guide for kitchen-garden farmers with limited land.",
      "सीमित ज़मीन वाले किचन गार्डन किसानों के लिए व्यावहारिक मार्गदर्शिका।",
    ),
    readTime: 6,
    level: "beginner",
    emoji: "🍅",
    color: "#ea580c",
    needs: [
      L("15–20 litre container with drainage holes", "15–20 लीटर का गमला, निकासी छेद सहित"),
      L("Seedling of a local tomato variety", "स्थानीय किस्म का पौधा"),
    ],
    steps: [
      {
        title: L("Choose the container and soil mix", "गमला और मिट्टी का मिश्रण चुनें"),
        detail: L(
          "Mix 2 parts garden soil, 1 part compost and 1 part sand. Ensure good drainage.",
          "2 भाग बगीचे की मिट्टी, 1 भाग कंपोस्ट और 1 भाग रेत मिलाएँ। निकासी अच्छी हो।",
        ),
      },
      {
        title: L("Transplant in the evening", "शाम को पौधा रोपें"),
        detail: L(
          "Plant seedlings 25–30 cm apart and water gently at the base.",
          "पौधे 25–30 सेमी दूर रोपें और जड़ के पास हल्का पानी दें।",
        ),
      },
      {
        title: L("Stake and prune", "सहारा दें और काट-छाँट करें"),
        detail: L(
          "Add a stake early and remove side shoots to keep 2–3 main stems.",
          "जल्दी सहारा लगाएँ और 2–3 मुख्य डाल रखने के लिए पक्ष शाखाएँ हटाएँ।",
        ),
      },
      {
        title: L("Feed every 15 days", "हर 15 दिन में खाद दें"),
        detail: L(
          "Use compost tea or a balanced fertiliser once the first flowers appear.",
          "पहले फूल आने पर कंपोस्ट टी या संतुलित उर्वरक डालें।",
        ),
        warning: L(
          "Do not overwater — tomato roots hate standing water.",
          "ज़्यादा पानी न दें — टमाटर की जड़ें खड़े पानी से बुरी तरह प्रभावित होती हैं।",
        ),
      },
    ],
    takeaway: L(
      "Sunlight + drainage + staking matter more than extra fertiliser.",
      "धूप + निकासी + सहारा, ज़्यादा उर्वरक से ज़्यादा मायने रखते हैं।",
    ),
  },
  {
    id: "scheme-apply",
    category: "schemes",
    title: L("Applying for a Government Scheme", "सरकारी योजना के लिए आवेदन"),
    description: L(
      "Documents, priority and a simple 5-step process for central schemes.",
      "केंद्रीय योजनाओं के लिए दस्तावेज़, प्राथमिकता और सरल 5-चरण प्रक्रिया।",
    ),
    readTime: 5,
    level: "beginner",
    emoji: "🏛️",
    color: "#2563eb",
    needs: [
      L("Aadhaar, land records and bank passbook", "आधार, ज़मीन के कागज़ और बैंक पासबुक"),
      L("Passport-size photo", "पासपोर्ट साइज़ फ़ोटो"),
    ],
    steps: [
      {
        title: L("Check eligibility first", "पहले पात्रता देखें"),
        detail: L(
          "Read the scheme page for landholding, income and category conditions.",
          "ज़मीन, आय और श्रेणी की शर्तों के लिए योजना पेज पढ़ें।",
        ),
      },
      {
        title: L("Keep documents ready", "दस्तावेज़ तैयार रखें"),
        detail: L(
          "Get self-attested copies of Aadhaar, land record, bank details and crop receipts.",
          "आधार, ज़मीन रिकॉर्ड, बैंक विवरण और फसल रसीदों की प्रमाणित प्रतियाँ रखें।",
        ),
      },
      {
        title: L("Apply on the official portal or at CSC", "आधिकारिक पोर्टल या CSC पर आवेदन करें"),
        detail: L(
          "Use only official government websites. At a CSC, ask for a receipt.",
          "केवल आधिकारिक सरकारी वेबसाइट इस्तेमाल करें। CSC में रसीद लें।",
        ),
        warning: L(
          "Never pay an agent for a scheme that is free to apply for.",
          "जिस योजना में आवेदन निःशुल्क है, उसके लिए किसी एजेंट को पैसे न दें।",
        ),
      },
      {
        title: L("Track the application number", "आवेदन संख्या ट्रैक करें"),
        detail: L(
          "Save the acknowledgement number and check status every 7–10 days.",
          "स्वीकृति संख्या सेव करें और हर 7–10 दिन स्थिति देखें।",
        ),
      },
      {
        title: L("Follow up at the bank or office", "बैंक या कार्यालय में फ़ॉलो-अप करें"),
        detail: L(
          "If status does not change for 30 days, visit your bank or block office.",
          "30 दिन तक स्थिति न बदले तो बैंक या ब्लॉक कार्यालय जाएँ।",
        ),
      },
    ],
    takeaway: L(
      "Official portal, correct documents and a saved receipt solve most problems.",
      "आधिकारिक पोर्टल, सही दस्तावेज़ और रसीद से ज़्यादातर समस्याएँ हल होती हैं।",
    ),
    related: [{ label: L("Government schemes", "सरकारी योजनाएँ"), to: "/schemes" }],
  },
];

export function getGuide(id: string): Guide {
  return GUIDES.find((g) => g.id === id) ?? GUIDES[0]!;
}
