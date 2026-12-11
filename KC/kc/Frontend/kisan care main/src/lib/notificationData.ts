import type { LinkProps } from "@tanstack/react-router";
import type { LocalizedText } from "./i18n";

/* ═══════════════════════════════════
   Notification centre — demo data
   Same shape works with a future push
   notification API / backend inbox.
   ═══════════════════════════════════ */

export type NotificationCategory =
  "weather" | "crop" | "mandi" | "schemes" | "community" | "system";

export type NotificationSeverity = "critical" | "warning" | "success" | "info";
export type NotificationGroup = "today" | "yesterday" | "earlier";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: LocalizedText;
  body: LocalizedText;
  time: LocalizedText;
  group: NotificationGroup;
  action?: { label: LocalizedText; to: NonNullable<LinkProps["to"]> };
}

const L = (en: string, hi: string): LocalizedText => ({ en, hi });

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    category: "weather",
    severity: "critical",
    title: L("Heavy rain warning for Tuesday", "मंगलवार को भारी बारिश चेतावनी"),
    body: L(
      "42 mm rain expected in Nashik. Clear drainage channels and postpone fertilizer or spraying.",
      "नाशिक में 42 मिमी बारिश की संभावना। निकासी नाली साफ़ करें और उर्वरक/छिड़काव टालें।",
    ),
    time: L("12 min ago", "12 मिनट पहले"),
    group: "today",
    action: { label: L("Open weather", "मौसम देखें"), to: "/weather" },
  },
  {
    id: "n2",
    category: "crop",
    severity: "critical",
    title: L("Fungal disease risk is high", "फफूंदी रोग का जोखिम ज़्यादा"),
    body: L(
      "Humidity 84% with 27°C warmth favours leaf spots. Inspect tomato leaves this morning.",
      "84% नमी और 27°C तापमान पत्ती धब्बे के लिए अनुकूल है। आज सुबह टमाटर की पत्तियाँ देखें।",
    ),
    time: L("45 min ago", "45 मिनट पहले"),
    group: "today",
    action: { label: L("View advisory", "सलाह देखें"), to: "/weather" },
  },
  {
    id: "n3",
    category: "mandi",
    severity: "warning",
    title: L("Tomato prices up 18%", "टमाटर के भाव में 18% वृद्धि"),
    body: L(
      "₹32/kg today in Nashik mandi versus ₹27 last week. Good window to sell if crop is ready.",
      "नाशिक मंडी में आज ₹32/किग्रा, पिछले सप्ताह ₹27। फसल तैयार हो तो बेचने का अच्छा समय।",
    ),
    time: L("2 hours ago", "2 घंटे पहले"),
    group: "today",
    action: { label: L("Check mandi", "मंडी देखें"), to: "/mandi" },
  },
  {
    id: "n4",
    category: "schemes",
    severity: "info",
    title: L("PMFBY enrolment closes soon", "PMFBY का पंजीकरण जल्द बंद"),
    body: L(
      "Crop insurance enrolment for the season closes in 6 days. Apply at your bank or CSC.",
      "इस सीज़न की फसल बीमा पंजीकरण 6 दिनों में बंद होगा। बैंक या CSC में आवेदन करें।",
    ),
    time: L("4 hours ago", "4 घंटे पहले"),
    group: "today",
    action: { label: L("View scheme", "योजना देखें"), to: "/schemes" },
  },
  {
    id: "n5",
    category: "weather",
    severity: "warning",
    title: L("Heat wave expected Wed–Fri", "बुध–शुक्र गर्मी की लहर"),
    body: L(
      "Maximum temperature may reach 41°C. Avoid 12–3 PM field work and irrigate in the evening.",
      "अधिकतम तापमान 41°C तक पहुँच सकता है। 12–3 बजे काम न करें और शाम को सिंचाई करें।",
    ),
    time: L("Yesterday, 6:10 PM", "कल, शाम 6:10"),
    group: "yesterday",
    action: { label: L("Open weather", "मौसम देखें"), to: "/weather" },
  },
  {
    id: "n6",
    category: "crop",
    severity: "success",
    title: L("Irrigation completed", "सिंचाई पूरी हुई"),
    body: L(
      "Tomato field was irrigated on 7 Dec. Next irrigation is due around 10 Dec.",
      "टमाटर के खेत में 7 दिसंबर को सिंचाई हुई। अगली सिंचाई लगभग 10 दिसंबर को है।",
    ),
    time: L("Yesterday, 9:30 AM", "कल, सुबह 9:30"),
    group: "yesterday",
    action: { label: L("Crop calendar", "फसल कैलेंडर"), to: "/calendar" },
  },
  {
    id: "n7",
    category: "community",
    severity: "info",
    title: L("New answer in your community", "समुदाय में नया जवाब"),
    body: L(
      "A nearby farmer shared a neem-based remedy for leaf spot in tomato crops.",
      "आस-पास के एक किसान ने टमाटर के पत्ती धब्बे के लिए नीम आधारित उपाय साझा किया है।",
    ),
    time: L("Yesterday, 8:05 AM", "कल, सुबह 8:05"),
    group: "yesterday",
    action: { label: L("Community", "समुदाय"), to: "/community" },
  },
  {
    id: "n8",
    category: "crop",
    severity: "warning",
    title: L("Soil moisture low in North field", "उत्तरी खेत में नमी कम"),
    body: L(
      "Moisture is at 38%. Schedule an evening irrigation to protect the crop stage.",
      "नमी 38% है। फसल की रक्षा के लिए शाम को सिंचाई प्लान करें।",
    ),
    time: L("2 days ago", "2 दिन पहले"),
    group: "earlier",
    action: { label: L("Soil health", "मिट्टी स्वास्थ्य"), to: "/soil" },
  },
  {
    id: "n9",
    category: "schemes",
    severity: "info",
    title: L("Solar pump subsidy updated", "सोलर पंप सब्सिडी अपडेट"),
    body: L(
      "PM-KUSUM component B subsidy details have been revised. Check your eligibility.",
      "PM-KUSUM घटक B की सब्सिडी जानकारी अपडेट हुई है। अपनी पात्रता देखें।",
    ),
    time: L("2 days ago", "2 दिन पहले"),
    group: "earlier",
    action: { label: L("View schemes", "योजनाएँ देखें"), to: "/schemes" },
  },
  {
    id: "n10",
    category: "mandi",
    severity: "success",
    title: L("Sale payment received", "बिक्री का भुगतान मिला"),
    body: L(
      "₹4,820 credited for 160 kg onion sold at Lasalgaon mandi.",
      "लासलगाव मंडी में 160 किग्रा प्याज़ बेचने पर ₹4,820 जमा हुए।",
    ),
    time: L("3 days ago", "3 दिन पहले"),
    group: "earlier",
    action: { label: L("Mandi", "मंडी"), to: "/mandi" },
  },
  {
    id: "n11",
    category: "system",
    severity: "info",
    title: L("Preferences saved", "पसंद सेव हुई"),
    body: L(
      "Your language and alert thresholds were saved on this device.",
      "आपकी भाषा और चेतावनी सीमाएँ इस डिवाइस पर सेव हो गईं।",
    ),
    time: L("3 days ago", "3 दिन पहले"),
    group: "earlier",
    action: { label: L("Settings", "सेटिंग्स"), to: "/settings" },
  },
  {
    id: "n12",
    category: "weather",
    severity: "warning",
    title: L("Dry spell: only 4 mm rain this week", "सूखा: इस सप्ताह सिर्फ़ 4 मिमी बारिश"),
    body: L(
      "Last 7 days were mostly dry in Pune. Plan irrigation for sensitive crops.",
      "पुणे में पिछले 7 दिन ज़्यादातर सूखे रहे। संवेदनशील फसलों के लिए सिंचाई प्लान करें।",
    ),
    time: L("4 days ago", "4 दिन पहले"),
    group: "earlier",
    action: { label: L("Rainfall summary", "बारिश हिसाब"), to: "/weather" },
  },
];

export interface NotificationState {
  read: string[];
  removed: string[];
}

const STORAGE_KEY = "kc-notifications";

export function loadNotificationState(): NotificationState {
  if (typeof window === "undefined") return { read: [], removed: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialNotificationState();
    const parsed = JSON.parse(raw) as Partial<NotificationState>;
    return { read: parsed.read ?? [], removed: parsed.removed ?? [] };
  } catch {
    return initialNotificationState();
  }
}

export function saveNotificationState(state: NotificationState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — keep in memory */
  }
}

/** Initially three unread items, matching the sidebar badge. */
export function initialNotificationState(): NotificationState {
  return { read: ["n4", "n5", "n6", "n7", "n8", "n9", "n10", "n11", "n12"], removed: [] };
}

/** Fetch live unread count from the backend for the current user. */
export async function fetchUnreadCount(): Promise<number> {
  try {
    const apiBase = (import.meta.env["VITE_API_BASE"] || "").replace(/\/+$/, "");
    const res = await fetch(`${apiBase}/api/notifications`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${typeof window !== "undefined" ? window.localStorage.getItem("kc-token") : ""}`,
      },
    });
    if (!res.ok) return 0;
    const rows = await res.json();
    return Array.isArray(rows) ? rows.filter((r: { read?: boolean }) => !r.read).length : 0;
  } catch {
    return 0;
  }
}
