import { createFileRoute } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import ComingSoon, { type ComingSoonPlan } from "@/components/ComingSoon";
import featStore from "@/assets/feat-store.jpg";
import { L } from "@/lib/i18n";

export const Route = createFileRoute("/store")({
  head: () => ({
    meta: [
      { title: "Kisan Store — Coming Soon — Kisan Care" },
      {
        name: "description",
        content:
          "Find nearby verified agro input shops, compare seeds, fertiliser and pesticide prices, and order farm inputs — coming soon.",
      },
    ],
  }),
  component: () => <ComingSoon plan={PLAN} />,
});

const PLAN: ComingSoonPlan = {
  icon: ShoppingCart,
  eyebrow: L("Kisan Store", "किसान स्टोर"),
  title: L("Farm inputs, close to home", "खेती की सामग्री, आपके पास"),
  description: L(
    "Discover trusted input shops near your field, compare prices and stock, then order seeds, fertiliser or spray material with doorstep delivery.",
    "अपने खेत के पास भरोसेमंद दुकानें खोजें, भाव और स्टॉक तुलना करें, फिर बीज, उर्वरक या दवा घर तक मँगाएँ।",
  ),
  image: featStore,
  color: "#d97706",
  features: [
    L("Verified nearby agro input shops", "पड़ोस की सत्यापित कृषि दुकानें"),
    L("Compare price, stock and distance", "भाव, स्टॉक और दूरी की तुलना"),
    L("Order seeds, fertiliser and pesticide", "बीज, उर्वरक और दवा का ऑर्डर"),
    L("Home delivery or shop pickup", "घर डिलीवरी या दुकान से लेना"),
    L("Order history and re-order in one tap", "ऑर्डर इतिहास और एक टैप में दोबारा ऑर्डर"),
    L("Input advice linked to your crops", "आपकी फसल से जुड़ी सामग्री सलाह"),
  ],
  steps: [
    {
      title: L("Choose your location", "अपना स्थान चुनें"),
      detail: L(
        "We show shops closest to your field, not just your city.",
        "हम पूरे शहर नहीं, आपके खेत के सबसे पास की दुकानें दिखाते हैं।",
      ),
    },
    {
      title: L("Compare and select", "तुलना करें और चुनें"),
      detail: L(
        "Check price, availability and delivery time before ordering.",
        "ऑर्डर से पहले भाव, उपलब्धता और डिलीवरी समय देखें।",
      ),
    },
    {
      title: L("Place the order", "ऑर्डर दें"),
      detail: L(
        "Confirm quantity and get an order number for tracking.",
        "मात्रा पक्की करें और ट्रैकिंग के लिए ऑर्डर नंबर पाएँ।",
      ),
    },
    {
      title: L("Track and re-order", "ट्रैक करें और दोबारा मँगाएँ"),
      detail: L(
        "See delivery status and repeat the same input next season.",
        "डिलीवरी स्थिति देखें और अगले सीज़न वही सामग्री दोबारा मँगाएँ।",
      ),
    },
  ],
  storageKey: "kc-notify-store",
};
