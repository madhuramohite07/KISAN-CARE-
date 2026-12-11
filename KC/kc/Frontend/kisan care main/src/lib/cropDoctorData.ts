import leafDisease from "@/assets/leaf-disease.jpg";
import wheat from "@/assets/dashboard/crops/wheat.jpg";
import tomato from "@/assets/dashboard/crops/tomato.jpg";
import type { LocalizedText } from "./i18n";

/* ═══════════════════════════════════
   Crop Doctor — demo diagnosis library
   Swap with an AI vision API later;
   the UI only consumes these shapes.
   ═══════════════════════════════════ */

const L = (en: string, hi: string): LocalizedText => ({ en, hi });

export interface DiagnosisStep {
  title: LocalizedText;
  detail: LocalizedText;
  tip?: LocalizedText;
  warning?: LocalizedText;
}

export interface Diagnosis {
  id: string;
  crop: LocalizedText;
  disease: LocalizedText;
  scientific: string;
  confidence: number;
  severity: "low" | "medium" | "high";
  severityLabel: LocalizedText;
  image: string;
  fileName: string;
  symptoms: LocalizedText[];
  steps: DiagnosisStep[];
  chemical: { name: string; dose: LocalizedText; timing: LocalizedText };
  organic: LocalizedText;
  donts: LocalizedText[];
  followUp: LocalizedText;
}

export const DIAGNOSES: Diagnosis[] = [
  {
    id: "wheat-rust",
    crop: L("Wheat", "गेहूँ"),
    disease: L("Wheat Leaf Rust", "गेहूँ की पत्ती जंग"),
    scientific: "Puccinia triticina",
    confidence: 92,
    severity: "medium",
    severityLabel: L("Early stage · treatable", "शुरुआती अवस्था · इलाज संभव"),
    image: leafDisease,
    fileName: "wheat-leaf-north-plot.jpg",
    symptoms: [
      L("Orange-brown pustules on leaf blades", "पत्तियों पर नारंगी-भूरे फफूंदी धब्बे"),
      L("Yellowing around the spots", "धब्बों के आस-पास पीलापन"),
      L("Mostly on lower leaves in the morning", "सुबह में ज़्यादातर निचली पत्तियों पर"),
    ],
    steps: [
      {
        title: L("Confirm in the field", "खेत में पुष्टि करें"),
        detail: L(
          "Check 10 plants at 5 spots. Rub a pustule — orange powder on your finger confirms rust.",
          "5 जगहों पर 10 पौधे देखें। धब्बे को रगड़ें — उंगली पर नारंगी चूर्ण जंग की पुष्टि करता है।",
        ),
        tip: L("Check early morning after dew dries.", "ओस सूखने के बाद सुबह जल्दी जाँचें।"),
      },
      {
        title: L("Remove badly infected leaves", "बुरी तरह संक्रमित पत्तियाँ हटाएँ"),
        detail: L(
          "Pluck and destroy the worst leaves. Do not leave them in the field.",
          "सबसे ज़्यादा संक्रमित पत्तियाँ तोड़कर नष्ट करें। उन्हें खेत में न छोड़ें।",
        ),
        warning: L(
          "Wear gloves while handling infected leaves.",
          "संक्रमित पत्तियाँ छूते समय दस्ताने पहनें।",
        ),
      },
      {
        title: L("Spray the recommended fungicide", "सुझाई गई फफूंदीनाशक दवा छिड़कें"),
        detail: L(
          "Mix 1 ml Propiconazole 25% EC per litre of water. Spray both leaf surfaces evenly.",
          "प्रति लीटर पानी में Propiconazole 25% EC 1 मिली मिलाएँ। पत्ती के दोनों ओर समान रूप से छिड़कें।",
        ),
        tip: L(
          "Best window: calm morning or late afternoon.",
          "सबसे अच्छा समय: शांत सुबह या देर शाम।",
        ),
      },
      {
        title: L("Re-check after 12 days", "12 दिन बाद दोबारा देखें"),
        detail: L(
          "Look for fresh pustules. If spots keep spreading, repeat the spray once after label guidance.",
          "नए धब्बे देखें। अगर फैलना जारी रहे तो लेबल के अनुसार एक बार दोबारा छिड़काव करें।",
        ),
      },
    ],
    chemical: {
      name: "Propiconazole 25% EC",
      dose: L("1 ml per 1 litre of water", "प्रति 1 लीटर पानी 1 मिली"),
      timing: L(
        "Morning / late afternoon, no rain for 6 hours",
        "सुबह / देर शाम, 6 घंटे तक बारिश न हो",
      ),
    },
    organic: L(
      "Neem seed kernel extract (NSKE 5%) spray in the evening — useful for mild infection and prevention.",
      "हल्के संक्रमण और बचाव के लिए शाम को नीम की गिरी का अर्क (NSKE 5%) छिड़कें।",
    ),
    donts: [
      L("Do not spray during rain or high wind.", "बारिश या तेज़ हवा में छिड़काव न करें।"),
      L("Do not exceed the dose on the label.", "लेबल से ज़्यादा मात्रा न डालें।"),
      L("Do not graze sprayed leaves for 7 days.", "छिड़काव के 7 दिन तक पत्तियाँ न चराएँ।"),
    ],
    followUp: L(
      "Inspect again in 12 days and 3 days before harvest. Keep field airflow open.",
      "12 दिन बाद और कटाई से 3 दिन पहले फिर देखें। खेत में हवा का आवागमन बना रखें।",
    ),
  },
  {
    id: "tomato-blight",
    crop: L("Tomato", "टमाटर"),
    disease: L("Early Blight", "टमाटर का झुलसा रोग"),
    scientific: "Alternaria solani",
    confidence: 88,
    severity: "high",
    severityLabel: L("Spreading · act today", "फैल रहा है · आज ही कदम उठाएँ"),
    image: tomato,
    fileName: "tomato-leaf-plot-2.jpg",
    symptoms: [
      L("Dark brown spots with concentric rings", "गहरे भूरे धब्बे, बीच में गोले बनते हैं"),
      L("Yellow leaves near the ground", "नीचे की पत्तियाँ पीली हो रही हैं"),
      L("Fruits show sunken black patches", "फलों पर धँसे हुए काले धब्बे"),
    ],
    steps: [
      {
        title: L("Remove affected leaves & fruits", "संक्रमित पत्तियाँ और फल हटाएँ"),
        detail: L(
          "Cut spotted leaves and fruits, bag them and dispose away from the field.",
          "धब्बेदार पत्तियाँ और फल काटकर बैग में डालें और खेत से दूर नष्ट करें।",
        ),
        warning: L(
          "Clean your knife with a disinfectant after each plant.",
          "हर पौधे के बाद चाकू कीटाणुनाशक से साफ़ करें।",
        ),
      },
      {
        title: L("Improve airflow", "हवा का आवागमन बेहतर करें"),
        detail: L(
          "Stake plants, remove weeds and avoid overhead watering to keep leaves dry.",
          "पौधों को सहारा दें, निराई करें और पत्तियाँ सूखी रखने के लिए ऊपर से पानी न डालें।",
        ),
      },
      {
        title: L("Apply fungicide", "फफूंदीनाशक लगाएँ"),
        detail: L(
          "Spray Mancozeb 75% WP at 2 g per litre or Copper oxychloride 50% WP at 3 g per litre.",
          "Mancozeb 75% WP 2 ग्राम प्रति लीटर या Copper oxychloride 50% WP 3 ग्राम प्रति लीटर छिड़कें।",
        ),
        tip: L(
          "Alternate the two chemicals between sprays to avoid resistance.",
          "प्रतिरोध से बचने के लिए दोनों दवाएँ बदल-बदल कर इस्तेमाल करें।",
        ),
      },
      {
        title: L("Repeat weekly for 3 weeks", "3 सप्ताह तक साप्ताहिक दोहराएँ"),
        detail: L(
          "Repeat after 7 days, especially after heavy rain.",
          "7 दिन बाद दोहराएँ, खासकर भारी बारिश के बाद।",
        ),
      },
    ],
    chemical: {
      name: "Mancozeb 75% WP / Copper oxychloride 50% WP",
      dose: L("2 g / litre or 3 g / litre", "2 ग्राम/लीटर या 3 ग्राम/लीटर"),
      timing: L("Early morning, dry leaf surface", "सुबह जल्दी, पत्ती सूखी हो"),
    },
    organic: L(
      "Spray 5% neem leaf extract in the evening and mulch around plants to stop soil splash.",
      "शाम को 5% नीम पत्ती अर्क छिड़कें और मिट्टी के छींटे रोकने के लिए पौधों के आस-पास मल्च करें।",
    ),
    donts: [
      L("Do not water leaves late in the evening.", "देर शाम पत्तियों पर पानी न डालें।"),
      L("Do not compost infected plant material.", "संक्रमित पौधों को खाद में न डालें।"),
      L("Do not harvest wet fruits — dry them first.", "गीले फल न तोड़ें — पहले सूखने दें।"),
    ],
    followUp: L(
      "Check new growth every 3 days for the next 2 weeks.",
      "अगले 2 सप्ताह हर 3 दिन नई पत्तियाँ देखें।",
    ),
  },
  {
    id: "rice-blast",
    crop: L("Rice", "धान"),
    disease: L("Rice Blast", "धान का ब्लास्ट रोग"),
    scientific: "Magnaporthe oryzae",
    confidence: 85,
    severity: "medium",
    severityLabel: L("Moderate · treat this week", "मध्यम · इस सप्ताह इलाज करें"),
    image: leafDisease,
    fileName: "rice-leaf-paddy.jpg",
    symptoms: [
      L(
        "Spindle-shaped grey spots with red-brown edges",
        "भूरे-लाल किनारों वाले धूसर आकार के धब्बे",
      ),
      L("Panicles turning white and drooping", "बालें सफ़ेद होकर झुक रही हैं"),
      L("Worse in humid, cloudy weather", "नम और बादल वाले मौसम में ज़्यादा"),
    ],
    steps: [
      {
        title: L("Drain the field for 2 days", "खेत 2 दिन के लिए सूखाएँ"),
        detail: L(
          "Reduce humidity around plants by draining standing water briefly.",
          "थोड़े समय के लिए पानी निकालकर पौधों के आस-पास नमी कम करें।",
        ),
      },
      {
        title: L("Apply balanced nitrogen", "संतुलित नाइट्रोजन डालें"),
        detail: L(
          "Avoid excess urea — too much nitrogen increases blast risk.",
          "ज़्यादा यूरिया न डालें — अधिक नाइट्रोजन से ब्लास्ट बढ़ता है।",
        ),
      },
      {
        title: L("Spray fungicide at panicle stage", "बाली अवस्था में फफूंदीनाशक छिड़कें"),
        detail: L(
          "Use Tricyclazole 75% WP at 0.6 g per litre of water.",
          "प्रति लीटर पानी Tricyclazole 75% WP 0.6 ग्राम इस्तेमाल करें।",
        ),
        tip: L(
          "Spray just before panicle emergence for best protection.",
          "बाली निकलने से ठीक पहले छिड़काव सबसे प्रभावी है।",
        ),
      },
      {
        title: L("Monitor for 7 days", "7 दिन तक निगरानी"),
        detail: L(
          "Watch the field daily; repeat only if new spots appear.",
          "रोज़ खेत देखें; नए धब्बे आएँ तो ही दोबारा छिड़कें।",
        ),
      },
    ],
    chemical: {
      name: "Tricyclazole 75% WP",
      dose: L("0.6 g per litre of water", "प्रति लीटर पानी 0.6 ग्राम"),
      timing: L("Before panicle emergence, dry weather", "बाली निकलने से पहले, सूखा मौसम"),
    },
    organic: L(
      "Spray neem cake extract and maintain field hygiene with resistant varieties.",
      "नीम खली का अर्क छिड़कें और प्रतिरोधी किस्मों के साथ खेत की सफ़ाई रखें।",
    ),
    donts: [
      L("Do not keep field continuously flooded.", "खेत को लगातार जलभराव में न रखें।"),
      L("Do not apply excess urea.", "ज़्यादा यूरिया न डालें।"),
      L("Do not save seed from infected panicles.", "संक्रमित बालों का बीज न रखें।"),
    ],
    followUp: L(
      "Inspect panicles again 7 days after spraying.",
      "छिड़काव के 7 दिन बाद बालियाँ दोबारा देखें।",
    ),
  },
];

export interface AgroShop {
  id: string;
  name: LocalizedText;
  distance: string;
  area: LocalizedText;
  medicines: string[];
  price: LocalizedText;
  phone: string;
  open: LocalizedText;
}

export const AGRO_SHOPS: AgroShop[] = [
  {
    id: "s1",
    name: L("Shree Krishi Agro Centre", "श्री कृषि एग्रो सेंटर"),
    distance: "2.4 km",
    area: L("Nashik Road", "नाशिक रोड"),
    medicines: ["Propiconazole 25% EC", "Mancozeb 75% WP", "Neem oil"],
    price: L("₹320 / 100 ml", "₹320 / 100 मिली"),
    phone: "+919822011223",
    open: L("Open till 8 PM", "रात 8 बजे तक खुला"),
  },
  {
    id: "s2",
    name: L("Green Field Input Store", "ग्रीन फील्ड इनपुट स्टोर"),
    distance: "4.1 km",
    area: L("Panchvati", "पंचवटी"),
    medicines: ["Tricyclazole 75% WP", "Copper oxychloride", "Sprayer pump"],
    price: L("₹280 / 100 g", "₹280 / 100 ग्राम"),
    phone: "+919876543210",
    open: L("Open till 7 PM", "शाम 7 बजे तक खुला"),
  },
  {
    id: "s3",
    name: L("Kisan Seva Kendra", "किसान सेवा केंद्र"),
    distance: "6.8 km",
    area: L("Sinnar", "सिन्नर"),
    medicines: ["All recommended sprays", "PPE kit", "Soil test kit"],
    price: L("₹295 onwards", "₹295 से शुरू"),
    phone: "+919123456789",
    open: L("Open till 6 PM", "शाम 6 बजे तक खुला"),
  },
];

export interface ScanHistory {
  id: string;
  diagnosisId: string;
  date: LocalizedText;
  confidence: number;
}

export const SCAN_HISTORY: ScanHistory[] = [
  {
    id: "h1",
    diagnosisId: "wheat-rust",
    date: L("Today, 10:24 AM", "आज, सुबह 10:24"),
    confidence: 92,
  },
  {
    id: "h2",
    diagnosisId: "tomato-blight",
    date: L("8 Dec, 5:10 PM", "8 दिसंबर, शाम 5:10"),
    confidence: 88,
  },
  {
    id: "h3",
    diagnosisId: "rice-blast",
    date: L("4 Dec, 9:05 AM", "4 दिसंबर, सुबह 9:05"),
    confidence: 85,
  },
];

export function getDiagnosis(id: string): Diagnosis {
  return DIAGNOSES.find((d) => d.id === id) ?? DIAGNOSES[0]!;
}
