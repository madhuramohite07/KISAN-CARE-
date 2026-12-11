import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import {
  Search,
  ShieldCheck,
  CreditCard,
  Zap,
  Building2,
  Tractor,
  Leaf,
  Home,
  Users,
  UtensilsCrossed,
  Globe,
  Sparkles,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Star,
  Award,
  TrendingUp,
  Verified,
  CheckCircle2,
  FileText,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  X,
  Info,
  Link2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Download,
  ScrollText,
  Check,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/schemes")({
  head: () => ({
    meta: [
      { title: "Government Schemes — Kisan Care Smart Farming" },
      {
        name: "description",
        content:
          "Official Central Government schemes for farmers: PM-KISAN, PMFBY, PM-KUSUM, KCC, Soil Health Card, and more. Step-by-step application guides.",
      },
    ],
  }),
  component: SchemesPage,
});

/* ═══════════════════════════════════
   CENTRAL GOVERNMENT SCHEMES ONLY
   Priority ordered: Most impactful → Specialized
   ═══════════════════════════════════ */

type SchemeCategory =
  | "income-support"
  | "insurance"
  | "credit"
  | "energy"
  | "infrastructure"
  | "mechanization"
  | "inputs"
  | "soil-health"
  | "processing"
  | "women"
  | "nutrition"
  | "market";

interface CentralScheme {
  id: string;
  name: string;
  shortName: string;
  ministry: string;
  category: SchemeCategory;
  description: string;
  officialUrl: string;
  helpline?: string;
  priority: "critical" | "high" | "standard" | "specialized";
  tags: string[];
  benefitHighlight: string;
  // Step-by-step guide data
  eligibility: string[];
  documents: string[];
  steps: GuideStep[];
  faqs: { q: string; a: string }[];
  // Additional info for guide
  timeline?: string;
  costToFarmer?: string;
  whereToApply?: string[];
  importantNotes?: string[];
}

interface GuideStep {
  step: number;
  title: string;
  description: string;
  details?: string[];
  tip?: string;
  warning?: string;
}

const CATEGORY_INFO: Record<
  SchemeCategory,
  {
    label: string;
    icon: React.ElementType;
    gradient: string;
    css: string;
    color: string;
    soft: string;
  }
> = {
  "income-support": {
    label: "Income Support",
    icon: CreditCard,
    gradient: "from-emerald-500 to-green-600",
    css: "linear-gradient(135deg, #10b981 0%, #16a34a 100%)",
    color: "#059669",
    soft: "#d1fae5",
  },
  insurance: {
    label: "Crop Insurance",
    icon: ShieldCheck,
    gradient: "from-blue-500 to-blue-600",
    css: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
    color: "#2563eb",
    soft: "#dbeafe",
  },
  credit: {
    label: "Credit & Loans",
    icon: Building2,
    gradient: "from-amber-500 to-orange-500",
    css: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
    color: "#d97706",
    soft: "#fef3c7",
  },
  energy: {
    label: "Solar Energy",
    icon: Zap,
    gradient: "from-yellow-500 to-orange-500",
    css: "linear-gradient(135deg, #eab308 0%, #f97316 100%)",
    color: "#ca8a04",
    soft: "#fef9c3",
  },
  infrastructure: {
    label: "Agri Infrastructure",
    icon: Home,
    gradient: "from-purple-500 to-purple-600",
    css: "linear-gradient(135deg, #a855f7 0%, #9333ea 100%)",
    color: "#9333ea",
    soft: "#f3e8ff",
  },
  mechanization: {
    label: "Farm Mechanization",
    icon: Tractor,
    gradient: "from-orange-500 to-red-500",
    css: "linear-gradient(135deg, #f97316 0%, #ef4444 100%)",
    color: "#ea580c",
    soft: "#ffedd5",
  },
  inputs: {
    label: "Seeds & Inputs",
    icon: Leaf,
    gradient: "from-green-500 to-emerald-500",
    css: "linear-gradient(135deg, #22c55e 0%, #10b981 100%)",
    color: "#16a34a",
    soft: "#dcfce7",
  },
  "soil-health": {
    label: "Soil Health",
    icon: UtensilsCrossed,
    gradient: "from-amber-600 to-yellow-600",
    css: "linear-gradient(135deg, #d97706 0%, #ca8a04 100%)",
    color: "#b45309",
    soft: "#fef3c7",
  },
  processing: {
    label: "Food Processing",
    icon: Globe,
    gradient: "from-indigo-500 to-indigo-600",
    css: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
    color: "#4f46e5",
    soft: "#e0e7ff",
  },
  women: {
    label: "Women Farmers",
    icon: Users,
    gradient: "from-pink-500 to-rose-500",
    css: "linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)",
    color: "#e11d48",
    soft: "#ffe4e6",
  },
  nutrition: {
    label: "Nutrition Linkage",
    icon: UtensilsCrossed,
    gradient: "from-teal-500 to-cyan-500",
    css: "linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)",
    color: "#0d9488",
    soft: "#ccfbf1",
  },
  market: {
    label: "Market Access",
    icon: TrendingUp,
    gradient: "from-cyan-500 to-blue-500",
    css: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
    color: "#0891b2",
    soft: "#cffafe",
  },
};

// Priority-based background styles
const PRIORITY_STYLES: Record<
  CentralScheme["priority"],
  { bg: string; border: string; badgeBg: string; badgeText: string; badgeIcon: React.ElementType }
> = {
  critical: {
    bg: "bg-gradient-to-br from-emerald-50 via-white to-emerald-50",
    border: "border-emerald-200 hover:border-emerald-300",
    badgeBg: "bg-emerald-500/10",
    badgeText: "text-emerald-700",
    badgeIcon: Verified,
  },
  high: {
    bg: "bg-gradient-to-br from-blue-50 via-white to-blue-50",
    border: "border-blue-200 hover:border-blue-300",
    badgeBg: "bg-blue-500/10",
    badgeText: "text-blue-700",
    badgeIcon: TrendingUp,
  },
  standard: {
    bg: "bg-gradient-to-br from-amber-50 via-white to-amber-50",
    border: "border-amber-200 hover:border-amber-300",
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-700",
    badgeIcon: Star,
  },
  specialized: {
    bg: "bg-gradient-to-br from-purple-50 via-white to-purple-50",
    border: "border-purple-200 hover:border-purple-300",
    badgeBg: "bg-purple-500/10",
    badgeText: "text-purple-700",
    badgeIcon: Sparkles,
  },
};

const PRIORITY_LABELS: Record<CentralScheme["priority"], string> = {
  critical: "Essential for Every Farmer",
  high: "High Impact for Specific Needs",
  standard: "Valuable for Targeted Groups",
  specialized: "Specialized / Niche",
};

const PRIORITY_ICONS: Record<CentralScheme["priority"], React.ElementType> = {
  critical: Award,
  high: TrendingUp,
  standard: Star,
  specialized: Sparkles,
};

const PRIORITY_ORDER = ["critical", "high", "standard", "specialized"] as const;

function getPriorityRank(priority: CentralScheme["priority"]) {
  return PRIORITY_ORDER.indexOf(priority);
}

const CENTRAL_SCHEMES: CentralScheme[] = [
  {
    id: "pm-kisan",
    name: "Pradhan Mantri Kisan Samman Nidhi",
    shortName: "PM-KISAN",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "income-support",
    description:
      "Direct income support of ₹6,000 per year to all landholding farmer families, paid in three equal installments of ₹2,000 every four months directly to bank accounts.",
    officialUrl: "https://pmkisan.gov.in/",
    helpline: "155261 / 1800-115-526",
    priority: "critical",
    tags: ["Direct Income", "DBT", "Quarterly", "All India"],
    benefitHighlight: "₹6,000/year direct to bank account — no middlemen",
    timeline: "Registration: Anytime | Installments: Apr-Jul, Aug-Nov, Dec-Mar",
    costToFarmer: "Free",
    whereToApply: [
      "pmkisan.gov.in (online)",
      "Nearest CSC (Common Service Centre)",
      "Bank branch (if linked)",
    ],
    importantNotes: [
      "Aadhaar must be linked to bank account for DBT",
      "Name in Aadhaar & land records must match exactly",
      "e-KYC mandatory for all beneficiaries (complete at CSC or bank)",
    ],
    eligibility: [
      "All landholding farmer families (husband, wife, minor children)",
      "Own cultivable land as per land records (any size — no upper limit)",
      "Name must match land records & Aadhaar",
      "Not eligible: Institutional land holders, constitutional post holders, income tax payees (last FY), professionals (doctors/engineers/lawyers), pensioners >₹10k/month (except MTS/Class IV)",
    ],
    documents: [
      "Aadhaar Card (mandatory)",
      "Land ownership documents (7/12 extract, 8A, or state equivalent)",
      "Bank passbook copy (account must be linked to Aadhaar)",
      "Mobile number (for OTP & SMS alerts)",
    ],
    steps: [
      {
        step: 1,
        title: "Check Eligibility & Gather Documents",
        description:
          "Verify you meet all eligibility criteria. Collect Aadhaar, land records (7/12), bank passbook, and mobile number.",
        details: [
          "Land record must show your name as owner/cultivator",
          "Bank account must be active and Aadhaar-linked (NPCI mapper)",
          "Mobile number should be accessible for OTP",
        ],
        tip: "If name mismatch in Aadhaar vs land record, correct at Tehsil/Aadhaar centre first.",
      },
      {
        step: 2,
        title: "Visit Official Portal",
        description: "Go to pmkisan.gov.in and click 'New Farmer Registration' on the homepage.",
        details: ["Use desktop/laptop for best experience", "Ensure stable internet connection"],
      },
      {
        step: 3,
        title: "Enter Aadhaar & Verify OTP",
        description:
          "Enter your 12-digit Aadhaar number. OTP will be sent to the mobile number linked with Aadhaar.",
        details: [
          "OTP valid for 10 minutes",
          "If OTP not received, check mobile connectivity or request resend",
        ],
        warning: "Only use mobile number registered with Aadhaar. Do not share OTP with anyone.",
      },
      {
        step: 4,
        title: "Fill Personal Details",
        description:
          "Enter: Name (as per Aadhaar), Gender, Category (General/SC/ST/OBC), State, District, Sub-district, Village.",
        details: [
          "Auto-fetched from Aadhaar where possible",
          "Double-check spellings — errors cause rejection",
        ],
      },
      {
        step: 5,
        title: "Enter Land Details",
        description:
          "Provide: Survey/Khasra number, Total area (hectares), Ownership type (Owner/Tenant/Sharecropper), Irrigation status.",
        details: [
          "Area in hectares (1 acre = 0.4047 ha)",
          "Multiple plots? Add each separately",
          "Tenant farmers: Upload tenancy agreement",
        ],
      },
      {
        step: 6,
        title: "Upload Documents",
        description:
          "Upload scanned copies: Aadhaar (front/back), Land record (7/12/8A), Bank passbook (first page with IFSC), Passport photo.",
        details: ["Format: PDF/JPG/PNG, Max 2MB each", "Ensure documents are clear and legible"],
      },
      {
        step: 7,
        title: "Submit & Save Registration Number",
        description:
          "Review all details → Submit. Note down the Registration Number displayed on screen for future tracking.",
        details: ["Registration number format: PMKISANXXXXXXXXXX", "Screenshot or write it down"],
      },
      {
        step: 8,
        title: "Complete e-KYC (Mandatory)",
        description:
          "e-KYC is now mandatory for all beneficiaries. Complete at nearest CSC, bank branch, or via pmkisan.gov.in using Aadhaar OTP.",
        details: [
          "Deadline: As per govt notifications (check portal)",
          "Without e-KYC, installments may be stopped",
        ],
        warning: "e-KYC is mandatory. Complete it immediately after registration.",
      },
      {
        step: 9,
        title: "Track Status & Receive Installments",
        description:
          "Check status at pmkisan.gov.in → 'Know Your Status' using Aadhaar/Mobile/Account number. Installments auto-credited every 4 months.",
        details: [
          "Installment 1: April–July",
          "Installment 2: August–November",
          "Installment 3: December–March",
        ],
        tip: "If payment failed, visit bank with NPCI mapper form. Raise grievance on portal or call 155261.",
      },
    ],
    faqs: [
      {
        q: "What if my name in land record differs from Aadhaar?",
        a: "Correct either land record (at Tehsil) or Aadhaar (at Aadhaar centre) first. Names must match exactly for registration to succeed.",
      },
      {
        q: "Are tenant farmers eligible?",
        a: "No, only landowners as per land records. Tenants should check state schemes like AP Rythu Bharosa / WB Krishak Bandhu which cover tenants.",
      },
      {
        q: "How to check installment status?",
        a: "Go to pmkisan.gov.in → 'Know Your Status' → Enter Aadhaar / Mobile / Account number. Shows all installment dates & status.",
      },
      {
        q: "Payment failed / not received?",
        a: "Check bank account is active & Aadhaar-linked (NPCI). Visit bank branch with NPCI mapper form. Raise grievance at pmkisan.gov.in or call 155261.",
      },
      {
        q: "Is e-KYC really mandatory?",
        a: "Yes, government made e-KYC mandatory for all beneficiaries. Complete at CSC, bank, or online via Aadhaar OTP. Without it, future installments stop.",
      },
    ],
  },
  {
    id: "pmfby",
    name: "Pradhan Mantri Fasal Bima Yojana",
    shortName: "PMFBY",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "insurance",
    description:
      "Comprehensive crop insurance against natural calamities, pests & diseases. Farmer pays max 2% (Kharif) / 1.5% (Rabi) / 5% (commercial); govt pays balance premium.",
    officialUrl: "https://pmfby.gov.in/",
    helpline: "1800-180-1551",
    priority: "critical",
    tags: ["Crop Insurance", "Low Premium", "All Risks", "Seasonal"],
    benefitHighlight: "Full crop coverage at 1.5–2% premium — govt pays the rest",
    timeline: "Kharif cut-off: 31 July | Rabi cut-off: 31 Dec (varies by state/district)",
    costToFarmer: "1.5–5% of sum insured (rest subsidized)",
    whereToApply: [
      "pmfby.gov.in (online)",
      "Bank branch (loanee: auto / non-loanee: manual)",
      "CSC (Common Service Centre)",
    ],
    importantNotes: [
      "Only NOTIFIED crops in NOTIFIED areas are covered",
      "Loanee farmers auto-enrolled via bank — verify crop details",
      "Non-loanee must apply before season cut-off date",
      "Intimate crop damage within 72 hours for claim",
    ],
    eligibility: [
      "All farmers growing notified crops in notified areas",
      "Sharecroppers & tenant farmers eligible with landowner consent",
      "Both loanee (auto-enrolled via bank) and non-loanee farmers",
      "Crop must be in notified list for your district/block/season",
    ],
    documents: [
      "Aadhaar Card",
      "Land records / tenancy agreement / sowing certificate",
      "Bank account details (for claim settlement)",
      "Proposal form (bank fills for loanee farmers)",
    ],
    steps: [
      {
        step: 1,
        title: "Check Notified Crops & Cut-off Dates",
        description:
          "Visit pmfby.gov.in → 'Notified Crops' or ask your bank/CSC. Note the cut-off date for your crop/district/season.",
        details: [
          "Kharif: Usually 31 July",
          "Rabi: Usually 31 December",
          "Dates vary by state & crop — verify locally",
        ],
        tip: "Don't wait for last day. Apply at least 7-10 days before cut-off.",
      },
      {
        step: 2,
        title: "Loanee Farmers: Verify with Bank",
        description:
          "If you have crop loan (KCC/other), bank auto-deducts premium. Visit branch to confirm: crop name, area, sum insured are correct.",
        details: [
          "Bank uses Scale of Finance for sum insured",
          "Mismatch? Submit written correction request",
        ],
        warning: "Wrong crop/area declared = claim rejection. Verify personally.",
      },
      {
        step: 3,
        title: "Non-Loanee Farmers: Apply",
        description:
          "Visit nearest bank branch / CSC / apply online at pmfby.gov.in. Fill proposal form with crop, area, sum insured, bank details.",
        details: [
          "Choose sum insured (max: Scale of Finance × area)",
          "Pay farmer share premium at branch/CSC",
        ],
      },
      {
        step: 4,
        title: "Pay Premium & Get Certificate",
        description:
          "Pay your share: 2% (Kharif food/oilseeds), 1.5% (Rabi food/oilseeds), 5% (commercial/horticulture). Receive insurance certificate with policy number.",
        details: [
          "Premium = Sum Insured × Farmer %",
          "Govt pays balance (Centre + State share)",
          "Keep certificate safe for claims",
        ],
      },
      {
        step: 5,
        title: "During Season: Monitor Crop",
        description:
          "Track weather, pests, diseases. For prevented sowing (field unsown due to adverse weather), intimate bank/CSC within 15 days of cut-off.",
        details: [
          "Prevented sowing: Up to 25% sum insured",
          "Mid-season adversity: Up to 25% (state notified)",
        ],
      },
      {
        step: 6,
        title: "Crop Damage: Intimate Within 72 Hours",
        description:
          "If crop damaged: Call insurance company toll-free / inform bank / CSC within 72 hours. Get acknowledgment/reference number.",
        details: ["Don't harvest damaged crop before survey", "Take photos/videos as evidence"],
        warning: "72-hour intimation is MANDATORY. Late intimation = claim rejection.",
      },
      {
        step: 7,
        title: "Survey & Claim Settlement",
        description:
          "Insurance company surveyor visits field → Joint survey with agriculture dept → Claim assessed → Amount credited to bank account.",
        details: [
          "Survey usually within 10-15 days of intimation",
          "Claim paid within 30-45 days of survey",
        ],
      },
    ],
    faqs: [
      {
        q: "What crops are covered in my district?",
        a: "Only notified crops for your district/season. Check pmfby.gov.in → 'Notified Crops' → Select State → District → Season. Or ask bank/CSC.",
      },
      {
        q: "Are post-harvest losses covered?",
        a: "Yes, up to 14 days after harvesting for crops left in field to dry (cyclone, unseasonal rain, hailstorm). Must be notified peril.",
      },
      {
        q: "Is prevented sowing covered?",
        a: "Yes, if area remains unsown due to adverse weather (deficit rainfall, flood). Up to 25% of sum insured. Intimate within 15 days of cut-off.",
      },
      {
        q: "Claim delayed or rejected?",
        a: "Contact insurance company helpline → Escalate to District Grievance Committee → State Level → IRDAI (irdai.gov.in). Keep all acknowledgments.",
      },
      {
        q: "Can I insure multiple crops?",
        a: "Yes, separate proposal for each notified crop. Premium paid per crop. Area for each crop must be declared separately.",
      },
    ],
  },
  {
    id: "kcc",
    name: "Kisan Credit Card Scheme",
    shortName: "KCC",
    ministry: "Ministry of Agriculture & Farmers' Welfare / RBI / NABARD",
    category: "credit",
    description:
      "Short-term credit for cultivation expenses (seeds, fertilizers, pesticides) with 4% effective interest (prompt repayment), collateral-free up to ₹1.6 lakh, RuPay card for ATM/POS.",
    officialUrl: "https://www.nabard.org/kcc.aspx",
    helpline: "1800-180-1551",
    priority: "critical",
    tags: ["Short-term Credit", "4% Interest", "RuPay Card", "Collateral-free ≤1.6L"],
    benefitHighlight: "Instant crop loans at 4% interest with RuPay card access",
    timeline: "Application: Anytime | Validity: 5 years (annual review) | Repayment: Post-harvest",
    costToFarmer: "7% interest (4% with prompt repayment subvention)",
    whereToApply: [
      "Any Commercial Bank branch",
      "Regional Rural Bank (RRB)",
      "Cooperative Bank branch",
      "Bank website (online application)",
    ],
    importantNotes: [
      "PM-KISAN beneficiaries often get auto-approved KCC — ask bank",
      "Collateral-free up to ₹1.6 lakh (RBI guideline)",
      "RuPay card works at ATM, POS (input dealers), online",
      "Annual review: Limit revised based on crop plan & repayment",
    ],
    eligibility: [
      "All farmers (individual/joint cultivators, owner/tenant/sharecropper)",
      "Age 18–75 years (co-borrower required if >60)",
      "SHGs/JLGs of farmers also eligible",
      "Good credit history (no wilful default)",
    ],
    documents: [
      "Aadhaar Card",
      "Land records / tenancy proof / revenue records",
      "Bank account (or open new at same branch)",
      "Passport size photographs",
      "Crop pattern declaration / proposed cropping plan",
    ],
    steps: [
      {
        step: 1,
        title: "Choose Bank & Visit Branch",
        description:
          "Visit any Commercial Bank, RRB, or Cooperative Bank branch. Prefer your existing bank for faster processing.",
        details: ["SBI, PNB, BoB, Canara, Union, etc.", "RRBs & Cooperative banks also offer KCC"],
        tip: "PM-KISAN beneficiaries: Ask for 'auto-approved KCC' — many banks offer it.",
      },
      {
        step: 2,
        title: "Fill Application Form",
        description:
          "Get KCC form from branch or bank website. Fill: Personal details, Land details (khasra/area), Crops grown, Credit limit required.",
        details: [
          "Limit based on Scale of Finance × Area + 10% for post-harvest + insurance",
          "Declare all crops (Kharif + Rabi + Summer)",
        ],
      },
      {
        step: 3,
        title: "Submit Documents",
        description:
          "Submit form with: Aadhaar, Land records (7/12), Bank passbook, Photos, Crop declaration. Bank verifies land ownership & creditworthiness.",
        details: ["Tenant farmers: Submit tenancy agreement", "Joint holders: All must sign"],
      },
      {
        step: 4,
        title: "Bank Sanctions Limit",
        description:
          "Bank calculates limit: (Scale of Finance per hectare × Area) + 10% post-harvest + insurance. Issues sanction letter.",
        details: [
          "Scale of Finance set by District Level Technical Committee",
          "Collateral-free up to ₹1.6 lakh (RBI circular)",
        ],
      },
      {
        step: 5,
        title: "Receive RuPay KCC Card",
        description:
          "Get RuPay debit card linked to KCC account. Works at ATM (cash withdrawal), POS (input dealers), online payments.",
        details: ["Card valid 5 years (annual review)", "PIN generated at branch/ATM"],
      },
      {
        step: 6,
        title: "Withdraw as Needed",
        description:
          "Withdraw cash or swipe at input dealers during season. Interest charged only on utilized amount @ 7% p.a.",
        details: ["No need to withdraw full limit at once", "Multiple withdrawals allowed"],
      },
      {
        step: 7,
        title: "Repay After Harvest (Prompt Repayment = 4%)",
        description:
          "Repay by due date (usually post-harvest). Prompt repayment gets 3% additional subvention → effective 4% interest. Limit renewed for next year.",
        details: [
          "Due date: Typically 12 months from first drawal",
          "Renewal: Automatic if repaid on time",
        ],
        warning:
          "Late repayment = lose 3% subvention (pay 7%) + affects credit score + renewal may be denied.",
      },
    ],
    faqs: [
      {
        q: "Do PM-KISAN beneficiaries get auto KCC?",
        a: "Many banks offer auto-approved KCC for PM-KISAN farmers. Ask your bank branch — they can link PM-KISAN data for faster sanction.",
      },
      {
        q: "Is collateral required?",
        a: "No collateral up to ₹1.6 lakh (RBI guideline). Above ₹1.6L, bank's normal collateral norms apply.",
      },
      {
        q: "Can tenant farmers get KCC?",
        a: "Yes, with tenancy agreement / revenue record showing cultivation rights. Bank verifies tenancy.",
      },
      {
        q: "What is 'prompt repayment' incentive?",
        a: "Repay by due date → additional 3% interest subvention → effective 4% per annum. Late repayment = 7%.",
      },
      {
        q: "Can I use KCC for non-farm expenses?",
        a: "No, KCC is strictly for agriculture & allied activities (seeds, fertilizers, pesticides, machinery hire, post-harvest). Misuse = penalty.",
      },
    ],
  },
  {
    id: "pm-kusum",
    name: "Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan",
    shortName: "PM-KUSUM",
    ministry: "Ministry of New & Renewable Energy",
    category: "energy",
    description:
      "Solar pump scheme: standalone solar pumps (Component B), solarize grid pumps (Component C), decentralized solar plants (Component A). 60% subsidy (30% Centre + 30% State), farmer pays 40%.",
    officialUrl: "https://www.mnre.gov.in/schemes/grid-connected/pm-kusum",
    helpline: "1800-180-3333 (MNRE)",
    priority: "critical",
    tags: ["Solar Pump", "60% Subsidy", "Renewable Energy", "Income from Power"],
    benefitHighlight: "Solar pumps at 60% subsidy — save diesel, earn from surplus power",
    timeline:
      "Annual state targets | Apply early (Apr-Jun) | Installation: 30-60 days post-approval",
    costToFarmer: "40% of cost (30% can be loan) | 60% subsidy (30% Centre + 30% State)",
    whereToApply: [
      "State Nodal Agency portal (e.g., MEDA-MH, GEDA-GJ, RRECL-RJ)",
      "MNRE portal (redirects to state)",
    ],
    importantNotes: [
      "Apply through STATE nodal agency, not directly to MNRE",
      "Only empanelled vendors can install",
      "Subsidy released to vendor, farmer pays 40% to vendor",
      "Component A/C: Need DISCOM NOC & PPA for power sale",
    ],
    eligibility: [
      "Individual farmers, groups, cooperatives, FPOs, panchayats, Water User Associations",
      "Own/lease land suitable for solar installation",
      "Component B: Must have water source (borewell/well)",
      "Component C: Existing grid-connected pump",
      "Component A: Barren/fallow land for solar plant (0.5-2 MW)",
    ],
    documents: [
      "Aadhaar Card",
      "Land documents (ownership/lease)",
      "Bank account details",
      "Water source proof (Component B)",
      "DISCOM NOC (Component A & C)",
      "Passport photographs",
    ],
    steps: [
      {
        step: 1,
        title: "Identify Your State Nodal Agency",
        description:
          "PM-KUSUM is implemented by states. Find your agency: Maharashtra→MEDA, Gujarat→GEDA, Rajasthan→RRECL, Karnataka→KREDL, MP→MPUVNL, UP→UPNEDA, etc.",
        details: [
          "Full list: mnre.gov.in → PM-KUSUM → State Nodal Agencies",
          "Each state has its own portal & targets",
        ],
      },
      {
        step: 2,
        title: "Choose Your Component",
        description:
          "Component B: Standalone solar pump (no grid). Component C: Solarize existing grid pump. Component A: Solar power plant on barren land (sell to DISCOM).",
        details: [
          "No electricity connection → Component B",
          "Have grid pump → Component C",
          "Barren land + want income → Component A",
        ],
      },
      {
        step: 3,
        title: "Check State Portal for Targets & Vendors",
        description:
          "Visit state portal (e.g., mahaurja.com for MEDA). Check: Current year target, Empanelled vendor list, Subsidy rates, Application window.",
        details: ["Targets fill fast — apply early (Apr-Jun)", "Only empanelled vendors allowed"],
      },
      {
        step: 4,
        title: "Select Vendor & Get Quotation",
        description:
          "Contact 2-3 empanelled vendors. Get: Technical feasibility report, Quotation (system specs, warranty, AMC), Installation timeline.",
        details: [
          "Compare vendors on price, service, reviews",
          "Vendor helps with application paperwork",
        ],
      },
      {
        step: 5,
        title: "Apply Online on State Portal",
        description:
          "Register on state portal → Fill application → Upload documents (Aadhaar, land docs, bank details, water proof, vendor quote) → Submit.",
        details: ["Vendor often applies on your behalf", "Get acknowledgment/reference number"],
      },
      {
        step: 6,
        title: "Approval & Installation",
        description:
          "State agency approves → Vendor installs system (30-60 days) → Joint inspection by state agency & DISCOM.",
        details: [
          "Installation includes: Panels, pump, controller, piping, civil work",
          "5-year AMC usually included",
        ],
      },
      {
        step: 7,
        title: "Subsidy Release & Farmer Payment",
        description:
          "After successful inspection: Subsidy (60%) released to vendor. Farmer pays 40% to vendor (can take loan for 30% from bank).",
        details: [
          "Farmer pays ONLY 40% to vendor",
          "Loan for 30% available from banks under KCC/term loan",
        ],
      },
      {
        step: 8,
        title: "Component A/C: Sign PPA with DISCOM",
        description:
          "For solar plants (A) or grid-connected (C): Sign Power Purchase Agreement with DISCOM to sell surplus power at fixed tariff.",
        details: [
          "Tariff set by State Electricity Regulatory Commission",
          "Monthly payment from DISCOM to your bank account",
        ],
      },
    ],
    faqs: [
      {
        q: "Which component should I choose?",
        a: "No grid connection at farm → Component B (standalone pump). Have grid pump → Component C (solarize it). Have barren/fallow land → Component A (solar plant for income).",
      },
      {
        q: "Is subsidy paid to me directly?",
        a: "No. Subsidy (60%) released to vendor after installation & inspection. You pay only 40% to vendor.",
      },
      {
        q: "What about maintenance?",
        a: "5-year AMC (Annual Maintenance Contract) typically included in vendor quote. Covers panels, pump, controller. Check contract details.",
      },
      {
        q: "Can I apply directly on MNRE website?",
        a: "MNRE portal redirects to state nodal agency. Most states require application on their own portal (e.g., mahaurja.com, geda.gujarat.gov.in).",
      },
      {
        q: "What if my state target is full?",
        a: "Apply next financial year (Apr). Some states have waitlist. Check state portal regularly for additional targets.",
      },
    ],
  },
  {
    id: "soil-health-card",
    name: "Soil Health Card Scheme",
    shortName: "SHC",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "soil-health",
    description:
      "Free soil testing every 2 years with nutrient status (N, P, K, pH, EC, OC, micros) and crop-wise fertilizer recommendations. Digital card on portal & app.",
    officialUrl: "https://soilhealth.dac.gov.in/",
    helpline: "1800-180-1551",
    priority: "critical",
    tags: ["Free Soil Test", "Fertilizer Advice", "Digital Card", "Every 2 Years"],
    benefitHighlight: "Free soil test + exact fertilizer prescription — save input costs",
    timeline: "Registration: Anytime | Sample to Report: 2-3 weeks | Validity: 2 years",
    costToFarmer: "Completely Free",
    whereToApply: [
      "Nearest Soil Testing Lab",
      "Krishi Vigyan Kendra (KVK)",
      "Block Agriculture Office",
      "soilhealth.dac.gov.in (info)",
    ],
    importantNotes: [
      "One card per farm holding (grid: 2.5 ha irrigated, 10 ha rainfed)",
      "Test before major crop change or every 2 years",
      "Digital card valid for all schemes (PM-KISAN, KCC, insurance)",
    ],
    eligibility: [
      "All farmers with cultivable land",
      "One card per farm holding (grid sampling: 2.5 ha irrigated, 10 ha rainfed)",
      "Tenant farmers with landowner consent",
    ],
    documents: [
      "Aadhaar Card",
      "Land records (7/12 extract / state equivalent)",
      "Bank passbook (optional, for linking)",
    ],
    steps: [
      {
        step: 1,
        title: "Locate Nearest Testing Facility",
        description:
          "Find: District Soil Testing Lab, Krishi Vigyan Kendra (KVK), Block Agriculture Office, or mobile testing van schedule.",
        details: [
          "List at soilhealth.dac.gov.in → 'Locate Lab'",
          "Call ahead to confirm timings & requirements",
        ],
      },
      {
        step: 2,
        title: "Register for Sampling",
        description:
          "Visit facility with Aadhaar & land records. Provide: Name, Village, Survey/Khasra no., Area, Crops grown (current & planned).",
        details: [
          "Staff collects geo-tagged samples from your field",
          "Or you deposit samples at lab (follow their protocol)",
        ],
      },
      {
        step: 3,
        title: "Get Sample ID & Track",
        description:
          "Receive SMS with Sample ID. Track status at soilhealth.dac.gov.in → 'Track Sample' using Sample ID or Aadhaar.",
        details: [
          "Testing takes 10-15 working days",
          "SMS sent at each stage: Collected → Testing → Report Ready",
        ],
      },
      {
        step: 4,
        title: "Receive Digital Soil Health Card",
        description:
          "Card shows: pH, EC, OC, N, P, K, S, Zn, Fe, Cu, Mn, B. Status: Optimal/Low/High. Crop-wise fertilizer recommendation (dosage & timing).",
        details: [
          "Green = Optimal | Yellow = Low/High | Red = Deficient/Excess",
          "Download PDF from portal or get print at lab",
        ],
      },
      {
        step: 5,
        title: "Follow Fertilizer Recommendations",
        description:
          "Apply fertilizers as per card: Right source, Right rate, Right time, Right place. Reduces cost, improves yield, protects soil health.",
        details: [
          "Show card to dealer for correct fertilizer grade",
          "Split application as recommended (basal + top-dress)",
        ],
      },
      {
        step: 6,
        title: "Re-test After 2 Years or Crop Change",
        description:
          "Card valid for 2 years. Re-test before: New crop cycle, Major crop change, After soil amendment (lime/gypsum), Every 2 years routinely.",
        details: [
          "Soil health changes with cropping & management",
          "Regular testing = optimized inputs",
        ],
      },
    ],
    faqs: [
      {
        q: "Is there any cost to the farmer?",
        a: "Completely free. Government bears the full testing cost (approx. ₹200-300 per sample).",
      },
      {
        q: "How to read the color codes on the card?",
        a: "Green = Optimal (maintain), Yellow = Low/High (corrective action needed), Red = Deficient/Excess (immediate action). Follow dosage shown.",
      },
      {
        q: "Can I test for a specific crop I plan to grow?",
        a: "Yes. Mention your target crop(s) during registration. The recommendation will be tailored for those crops.",
      },
      {
        q: "Is digital card accepted everywhere?",
        a: "Yes. Digital card on portal/app is officially valid for PM-KISAN, KCC, PMFBY, and all government schemes. Print if needed.",
      },
      {
        q: "What if my field is large (>2.5 ha)?",
        a: "One sample per 2.5 ha (irrigated) or 10 ha (rainfed). Multiple samples taken for large holdings. Each gets separate card.",
      },
    ],
  },
  {
    id: "smam",
    name: "Sub-Mission on Agricultural Mechanization",
    shortName: "SMAM",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "mechanization",
    description:
      "Subsidies on tractors, power tillers, combine harvesters, and farm machinery. 40–50% for SC/ST/women/small-marginal; 25–40% others. CHC subsidy 40% (max ₹40L).",
    officialUrl: "https://agrimachinery.nic.in/",
    helpline: "State agriculture dept helpline",
    priority: "high",
    tags: ["Machinery Subsidy", "40-50% Subsidy", "CHC Support", "State Implemented"],
    benefitHighlight: "Up to 50% off tractors & implements — mechanize affordably",
    timeline: "Annual state targets | Apply Apr-Sep (Kharif) / Oct-Mar (Rabi)",
    costToFarmer: "50-75% of cost (subsidy 25-50% based on category)",
    whereToApply: [
      "State agriculture portal (e.g., Mahadbt-MH, i-Khedut-GJ, Raitha Mitra-KA)",
      "District Agriculture Office",
    ],
    importantNotes: [
      "Implemented by STATES — apply on state portal",
      "Only empanelled dealers & approved models",
      "Subsidy DBT after purchase & verification",
      "CHC: Group of farmers/FPO for 10+ machines",
    ],
    eligibility: [
      "Individual farmers (priority: SC/ST, women, small/marginal)",
      "Custom Hiring Centers (CHCs), Hi-tech Hubs, FPOs",
      "State governments through designated agencies",
    ],
    documents: [
      "Aadhaar Card",
      "Land records",
      "Bank account",
      "Caste certificate (if applicable for higher subsidy)",
      "Machine quotation from authorized dealer",
    ],
    steps: [
      {
        step: 1,
        title: "Check Your State Portal",
        description:
          "SMAM is state-implemented. Visit your state agriculture portal: Maharashtra→Mahadbt, Gujarat→i-Khedut, Karnataka→Raitha Mitra, TN→Uzhavan, etc.",
        details: [
          "Search: '[State] agriculture machinery subsidy'",
          "Check current year targets & eligible machines",
        ],
      },
      {
        step: 2,
        title: "Select Machine & Dealer",
        description:
          "Choose machine type: Tractor, Power Tiller, Rotavator, Harvester, Sprayer, etc. Select from state-empanelled dealers only. Get proforma invoice.",
        details: ["Only approved makes/models eligible", "Dealer must be on state empanelled list"],
      },
      {
        step: 3,
        title: "Apply Online with Documents",
        description:
          "Register on state portal → Fill application → Upload: Aadhaar, Land records, Bank details, Caste cert (if applicable), Dealer quote → Submit.",
        details: [
          "Application verified by District Agriculture Officer",
          "Get acknowledgment with reference number",
        ],
      },
      {
        step: 4,
        title: "Approval & Purchase",
        description:
          "After approval (SMS/portal): Purchase machine from same dealer. Get: GST invoice, Delivery challan, Installation photos, Warranty card.",
        details: [
          "Must purchase from approved dealer only",
          "Keep all bills & photos for subsidy claim",
        ],
      },
      {
        step: 5,
        title: "Submit Claim & Get Subsidy (DBT)",
        description:
          "Upload: Final invoice, Installation photos, Bank passbook copy. Department verifies → Subsidy credited to your bank account (DBT).",
        details: [
          "Verification: Physical inspection by agriculture officer",
          "Timeline: 30-60 days post-submission",
        ],
      },
      {
        step: 6,
        title: "For CHC (Custom Hiring Center)",
        description:
          "Group of 5+ farmers / FPO applies for 10+ machines. 40% subsidy (max ₹40L). Managed by group/FPO. Members hire at nominal rates.",
        details: ["Higher total subsidy than individual", "Shared ownership & maintenance"],
      },
    ],
    faqs: [
      {
        q: "What subsidy % will I get?",
        a: "SC/ST/Women/Small-Marginal: 40-50%. Others: 25-40%. Exact % varies by state, machine type, and category. Check state portal.",
      },
      {
        q: "Can I buy any brand/model?",
        a: "Only state-approved makes/models from empanelled dealers. List available on state portal.",
      },
      {
        q: "Can I get subsidy for old machine replacement?",
        a: "Some states allow replacement subsidy for condemned machines. Check state portal for 'replacement' category.",
      },
      {
        q: "CHC vs Individual — which is better?",
        a: "CHC: Group ownership, higher total subsidy (₹40L), shared usage, good for small farmers. Individual: Personal ownership, lower subsidy, full control.",
      },
    ],
  },
  {
    id: "nfsm",
    name: "National Food Security Mission",
    shortName: "NFSM",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "inputs",
    description:
      "Increasing production of rice, wheat, pulses, coarse cereals through HYV/hybrid seed distribution, farm implements, water tools, and cluster demonstrations in 676+ districts.",
    officialUrl: "https://nfsm.gov.in/",
    helpline: "District Agriculture Office",
    priority: "high",
    tags: ["Seed Subsidy", "Demo Plots", "District-specific", "Pulses Focus"],
    benefitHighlight: "Subsidized quality seeds & implements in identified districts",
    timeline: "Seasonal (Kharif/Rabi) | Aligns with sowing windows",
    costToFarmer: "25-50% of seed/implement cost (subsidy 50-75%)",
    whereToApply: [
      "Block Agriculture Officer (BAO)",
      "District Agriculture Office",
      "Authorized seed dealers",
    ],
    importantNotes: [
      "Only in NFSM-identified districts (676+)",
      "Cluster-based approach (contiguous 100 ha)",
      "Focus: Pulses, nutri-cereals, oilseeds",
    ],
    eligibility: [
      "Farmers in NFSM-identified districts (676+ districts)",
      "Focus on small & marginal farmers, SC/ST, women",
      "Cluster-based approach (contiguous area)",
    ],
    documents: [
      "Aadhaar Card",
      "Land records",
      "Bank account",
      "Category certificate (if applicable)",
    ],
    steps: [
      {
        step: 1,
        title: "Check If Your District Is Covered",
        description:
          "Visit nfsm.gov.in → 'District Coverage' or ask your Block Agriculture Officer (BAO). Only 676+ identified districts are eligible.",
        details: [
          "Covers: Rice, Wheat, Pulses, Coarse Cereals, Nutri-Cereals, Commercial crops",
          "District list updated annually",
        ],
      },
      {
        step: 2,
        title: "Contact BAO / District Agri Office",
        description:
          "Visit Block Agriculture Office for current season components. Ask about: Seed minikits, Cluster demos, Implements, Sprinklers, Pumps.",
        details: ["BAO is your first point of contact", "Components vary by district & season"],
      },
      {
        step: 3,
        title: "Register for Cluster Demonstration",
        description:
          "Join cluster demo (usually 100 ha contiguous area). Department provides: Seeds, Fertilizers, Bio-agents, Technical guidance. Farmer follows package of practices.",
        details: [
          "Group approach — contiguous land preferred",
          "Yield data recorded for comparison",
        ],
      },
      {
        step: 4,
        title: "Get Subsidized Inputs",
        description:
          "Receive seeds/implements through authorized dealers or department distribution. Subsidy adjusted in bill (farmer pays net amount).",
        details: ["Seed subsidy: 50-75% for HYV/hybrid", "Implement subsidy: 40-50%"],
      },
      {
        step: 5,
        title: "Follow Package of Practices",
        description:
          "Adopt demonstrated practices: Seed treatment, Line sowing, Nutrient management, Pest management, Water management. Attend field days & trainings.",
        details: [
          "Technical guidance from agriculture officers",
          "Field visits & mid-season corrections",
        ],
      },
    ],
    faqs: [
      {
        q: "How to know if my district is under NFSM?",
        a: "Visit nfsm.gov.in → 'District Coverage' or ask your Block Agriculture Officer. They have the current list.",
      },
      {
        q: "What crops are covered?",
        a: "Rice, Wheat, Pulses, Coarse Cereals, Nutri-Cereals (Millets), Commercial crops (Cotton, Jute, Sugarcane). Focus on Pulses & Millets.",
      },
      {
        q: "What is seed subsidy rate?",
        a: "Typically 50-75% for HYV/hybrid seeds. Varies by crop, variety, and state. Pulses & millets often get higher subsidy.",
      },
      {
        q: "Individual or group application?",
        a: "Both. Cluster demos are group-based. Seed minikits & implements can be individual. Check with BAO.",
      },
    ],
  },
  {
    id: "agri-infra-fund",
    name: "Agriculture Infrastructure Fund",
    shortName: "AIF",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "infrastructure",
    description:
      "₹1 lakh crore financing for post-harvest infrastructure (cold storage, pack houses, processing units). 3% interest subvention up to ₹2 cr, CGTMSE credit guarantee, 7–10 year repayment.",
    officialUrl: "https://agriinfra.dac.gov.in/",
    helpline: "1800-180-1551",
    priority: "high",
    tags: ["Post-harvest Infra", "3% Interest Subvention", "FPO Focus", "Long-term"],
    benefitHighlight: "Low-cost loans for cold storage, processing, value addition",
    timeline: "Scheme period: FY 2020-21 to 2029-30 | Apply anytime",
    costToFarmer: "Bank rate minus 3% subvention (~5-7% effective) | No collateral up to ₹2 cr",
    whereToApply: ["agriinfra.dac.gov.in (online)", "Lending banks/NBFCs/Cooperatives"],
    importantNotes: [
      "Primarily for groups: FPOs, PACS, Cooperatives, SHGs, Startups",
      "Individual agri-entrepreneurs also eligible",
      "CGTMSE guarantee = no collateral up to ₹2 cr",
    ],
    eligibility: [
      "FPOs, PACS, Marketing Cooperative Societies, SHGs, JLGs",
      "Multipurpose Cooperative Societies, Agri-entrepreneurs, Startups",
      "Central/State agencies, Local bodies, PPP projects",
    ],
    documents: [
      "Detailed Project Report (DPR)",
      "Registration certificates",
      "Land documents",
      "Financial projections",
      "KYC of promoters",
    ],
    steps: [
      {
        step: 1,
        title: "Prepare Detailed Project Report (DPR)",
        description:
          "Create DPR for: Cold storage, Pack house, Ripening chamber, Primary processing, Assaying/Sorting/Grading, Packaging unit. Include tech, financial, commercial details.",
        details: [
          "DPR format available on agriinfra.dac.gov.in",
          "Hire consultant if needed for complex projects",
        ],
      },
      {
        step: 2,
        title: "Register & Submit on Portal",
        description:
          "Register at agriinfra.dac.gov.in → Create project profile → Upload DPR & documents → Select lending institution (bank/NBFC/Cooperative) → Submit.",
        details: ["Portal guides through each section", "Choose bank with AIF lending experience"],
      },
      {
        step: 3,
        title: "State Screening Committee Evaluation",
        description:
          "State-level committee evaluates: Technical feasibility, Financial viability, Farmer benefit, Employment generation. Recommends eligible projects.",
        details: ["Evaluation: 30-45 days", "May ask for clarifications/revisions"],
      },
      {
        step: 4,
        title: "Loan Sanction with 3% Subvention",
        description:
          "Bank sanctions loan with 3% interest subvention (up to ₹2 cr). CGTMSE credit guarantee covers up to ₹2 cr — no collateral needed.",
        details: [
          "Effective interest: ~5-7% (bank rate - 3%)",
          "Moratorium: 6 months to 2 years",
          "Repayment: Up to 7-10 years",
        ],
      },
      {
        step: 5,
        title: "Execute Project & Submit UCs",
        description:
          "Complete project per DPR timeline. Submit Utilization Certificates (UCs) & progress reports quarterly. Subvention released on UC submission.",
        details: [
          "Timelines: Cold storage 18-24 months, Processing 12-18 months",
          "Regular monitoring by bank & state",
        ],
      },
    ],
    faqs: [
      {
        q: "Can individual farmer apply?",
        a: "Primarily for groups (FPOs, PACS, Cooperatives, SHGs). Individual agri-entrepreneurs/startups with registered entity also eligible.",
      },
      {
        q: "What is the effective interest rate?",
        a: "Bank lending rate minus 3% subvention. Typically 5-7% effective. Varies by bank & borrower profile.",
      },
      {
        q: "What projects are eligible?",
        a: "Cold storage, Pack houses, Ripening chambers, Primary processing, Assaying/Sorting/Grading units, Packaging, Cold chain, Logistics.",
      },
      {
        q: "Is collateral required?",
        a: "No collateral up to ₹2 crore due to CGTMSE credit guarantee. Above ₹2 cr, bank norms apply.",
      },
      {
        q: "Scheme deadline?",
        a: "Scheme runs FY 2020-21 to 2029-30 (10 years). Apply anytime during this period.",
      },
    ],
  },
  {
    id: "pmkisy-sampada",
    name: "Pradhan Mantri Kisan SAMPADA Yojana",
    shortName: "PMKSY",
    ministry: "Ministry of Food Processing Industries",
    category: "processing",
    description:
      "Modern food processing infrastructure: Mega Food Parks (₹50Cr, 50–75% grant), Cold Chain (₹10Cr, 35–50% grant), Agro-processing Clusters, backward/forward linkages.",
    officialUrl: "https://www.mofpi.gov.in/pmksy",
    helpline: "011-26406557",
    priority: "high",
    tags: ["Food Processing", "Cold Chain", "Mega Food Parks", "Grant 35-75%"],
    benefitHighlight: "Grants up to 75% for food processing units & cold chain",
    timeline: "EOI-based (periodic) | Check mofpi.gov.in for active calls",
    costToFarmer: "25-65% of project cost (Grant 35-75% based on component & category)",
    whereToApply: ["mofpi.gov.in/pmksy (during EOI window)"],
    importantNotes: [
      "Application only during EOI (Expression of Interest) windows",
      "Mega Food Park: 50+ acres | Cold Chain: 2-5 acres",
      "SC/ST/Women/Difficult areas get higher grant %",
    ],
    eligibility: [
      "Individual entrepreneurs, FPOs, SHGs, Cooperatives, Companies",
      "State governments / PSUs / Local bodies / PPP",
    ],
    documents: [
      "DPR",
      "Company registration",
      "Land documents",
      "Net worth certificate",
      "Pollution NOC",
    ],
    steps: [
      {
        step: 1,
        title: "Monitor EOI Announcements",
        description:
          "Check mofpi.gov.in/pmksy regularly for active EOI (Expression of Interest). Subscribe to notifications. EOIs open periodically for different components.",
        details: [
          "Components: Mega Food Park, Cold Chain, Agro-cluster, Backward/Forward Linkages, Food Safety",
          "EOI window: Usually 30-45 days",
        ],
      },
      {
        step: 2,
        title: "Select Component & Prepare DPR",
        description:
          "Choose: Mega Food Park (₹50Cr), Cold Chain (₹10Cr), Agro-cluster (₹10Cr), Linkages (₹5Cr), Food Safety (₹10Cr). Prepare detailed DPR.",
        details: [
          "DPR: Tech, Financial, Commercial, Implementation plan",
          "Land: Mega Park 50+ acres, Cold Chain 2-5 acres",
        ],
      },
      {
        step: 3,
        title: "Submit Online During EOI Window",
        description:
          "Submit on mofpi.gov.in with: DPR, Company docs, Land docs, Net worth cert, Pollution NOC, GST, PAN, Board resolution. All before EOI deadline.",
        details: ["Incomplete applications rejected", "Keep copies of all submissions"],
      },
      {
        step: 4,
        title: "Technical & Financial Evaluation",
        description:
          "Technical Committee evaluates → Inter-Ministerial Approval Committee (IMAC) sanctions. May involve site visit & presentation.",
        details: ["Evaluation: 60-90 days", "IMAC meets periodically"],
      },
      {
        step: 5,
        title: "Grant Release in Installments",
        description:
          "Grant released in milestones: 1st on sanction, 2nd on 50% spend, 3rd on completion. Utilization certificates required at each stage.",
        details: [
          "Project completion: 24-30 months typically",
          "Grant %: Mega Park 50-75%, Others 35-50%",
          "SC/ST/Women/Difficult areas: +10-15%",
        ],
      },
    ],
    faqs: [
      {
        q: "What grant % can I get?",
        a: "Mega Food Parks: 50-75%. Cold Chain/Clusters/Linkages: 35-50%. Food Safety: 50-75%. SC/ST/Women/Difficult areas: additional 10-15%.",
      },
      {
        q: "Can individual farmer apply?",
        a: "For primary processing units & small cold storage. Large projects (Mega Park, large Cold Chain) need company/FPO/cooperative.",
      },
      {
        q: "How often are EOIs released?",
        a: "Periodic — no fixed schedule. Check mofpi.gov.in regularly or subscribe to newsletter. Typically 2-4 EOIs per year.",
      },
      {
        q: "What if I miss EOI deadline?",
        a: "Wait for next EOI. No late submissions accepted. Prepare DPR in advance so you're ready when EOI opens.",
      },
    ],
  },
  {
    id: "rbf",
    name: "Rashtriya Krishi Vikas Yojana - RAFTAAR",
    shortName: "RKVY-RAFTAAR",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "infrastructure",
    description:
      "State-plan scheme incentivizing public investment in agriculture. Funds for soil labs, seed farms, cold storage, markets, agri-startup incubation. States design projects; farmers access via state depts.",
    officialUrl: "https://rkvy.nic.in/",
    helpline: "State agriculture department",
    priority: "standard",
    tags: ["State Flexibility", "Infrastructure", "Startup Funding", "Indirect Benefit"],
    benefitHighlight: "State-level agri projects & startup funding — check your state portal",
    timeline: "State annual plan cycles | Varies by state",
    costToFarmer: "Varies by state sub-scheme",
    whereToApply: ["State agriculture department portal", "District Agriculture Office"],
    importantNotes: [
      "NOT a direct farmer application scheme",
      "States design projects; farmers access via state dept schemes",
      "Agri-startup funding available in many states",
    ],
    eligibility: [
      "State governments (through State Level Sanctioning Committee)",
      "Farmers benefit indirectly through state projects",
      "Agri-startups for incubation funding",
    ],
    documents: ["State proposes projects; farmers apply through state dept schemes"],
    steps: [
      {
        step: 1,
        title: "Understand: Not a Direct Scheme",
        description:
          "RKVY-RAFTAAR funds states to design their own agriculture projects. You don't apply to RKVY directly — you apply to your state's RKVY-funded schemes.",
        details: [
          "States: Production growth, Infrastructure, Value addition, Agri-entrepreneurship",
          "Each state has different sub-schemes",
        ],
      },
      {
        step: 2,
        title: "Check Your State Agriculture Portal",
        description:
          "Visit your state agriculture/horticulture department website. Search for 'RKVY' or 'State Plan' schemes. Examples: Seed subsidy, Machinery, Infrastructure, Startup funding.",
        details: [
          "Maharashtra: Mahadbt → RKVY schemes",
          "Karnataka: Raitha Mitra → RKVY",
          "Gujarat: i-Khedut → State Plan",
        ],
      },
      {
        step: 3,
        title: "Apply for State Sub-Schemes",
        description:
          "Apply for specific state schemes funded under RKVY: Seed distribution, Farm mechanization, Soil testing labs, Cold storage, Market yards, Agri-startup incubation.",
        details: [
          "Each sub-scheme has own eligibility & process",
          "Follow state portal application process",
        ],
      },
      {
        step: 4,
        title: "Agri-Startups: Apply for Incubation/Seed Fund",
        description:
          "Many states run RKVY-RAFTAAR Agri-startup programs: Up to ₹25L seed funding + incubation + mentoring. Apply via state startup portal or agriculture dept.",
        details: [
          "Eligibility: Agri/agri-tech startup, DPIIT recognition preferred",
          "Funding: Grant + equity + debt options",
        ],
      },
    ],
    faqs: [
      {
        q: "How do I get RKVY benefits as a farmer?",
        a: "Check your state agriculture department website for 'RKVY' or 'State Plan' schemes. Apply for those specific sub-schemes (seeds, machinery, infra).",
      },
      {
        q: "Is there startup funding under RKVY?",
        a: "Yes, RKVY-RAFTAAR Agri-startup program offers up to ₹25L seed funding + incubation. Apply via state agriculture department or state startup portal.",
      },
      {
        q: "Are RKVY schemes same across states?",
        a: "No. States have full flexibility to design projects per local needs. Schemes vary significantly by state.",
      },
    ],
  },
  {
    id: "mksp",
    name: "Mahila Kisan Sashaktikaran Pariyojana",
    shortName: "MKSP",
    ministry: "Ministry of Rural Development (DAY-NRLM)",
    category: "women",
    description:
      "Empowers women farmers through sustainable agriculture training (organic, NPM, SRI), women-managed Custom Hiring Centers, value chain development, nutrition-sensitive farming via SHGs.",
    officialUrl: "https://nrlm.gov.in/mksp",
    helpline: "1800-111-555 (NRLM)",
    priority: "standard",
    tags: ["Women Farmers", "SHG-based", "Organic/NPM", "NRLM Convergence"],
    benefitHighlight: "Training, equipment & market access for women farmer SHGs",
    timeline: "Continuous through SHG network | Project cycles vary",
    costToFarmer: "Free (project-funded)",
    whereToApply: [
      "Block Mission Manager / Cluster Coordinator",
      "State Rural Livelihoods Mission (SRLM)",
    ],
    importantNotes: [
      "Must be part of DAY-NRLM SHG — not for individuals",
      "Implemented through SRLM (State Rural Livelihoods Mission)",
      "Convergence with MGNREGS for land development",
    ],
    eligibility: [
      "Women farmers in DAY-NRLM SHG households",
      "Priority: SC/ST, small & marginal, landless",
    ],
    documents: ["SHG membership", "Aadhaar Card", "Land/tenancy proof (if applicable)"],
    steps: [
      {
        step: 1,
        title: "Join/Form DAY-NRLM SHG",
        description:
          "Must be member of Deendayal Antyodaya Yojana - NRLM Self Help Group. If not in SHG, contact Block Mission Manager to join/form one.",
        details: [
          "SHG: 10-20 women, regular savings, internal lending",
          "Registered with Block Mission Management Unit",
        ],
      },
      {
        step: 2,
        title: "SHG Selected for MKSP",
        description:
          "Block/Cluster coordinator identifies SHGs for MKSP based on: Women farmers, Willingness for sustainable agriculture, Land access, Group cohesion.",
        details: [
          "Selection criteria: Women cultivators, SC/ST priority",
          "SHG must pass grading criteria",
        ],
      },
      {
        step: 3,
        title: "Receive Sustainable Agriculture Training",
        description:
          "Training on: Organic farming (Jeevamrutha, Beejamrutha), NPM (Non-Pesticidal Management), SRI (System of Rice Intensification), Kitchen gardens, Biofortified crops, Seed production.",
        details: [
          "Hands-on training at village/cluster level",
          "Resource persons from KVK/NGOs/Experts",
        ],
      },
      {
        step: 4,
        title: "Set Up Women-Managed CHC",
        description:
          "SHG can establish Custom Hiring Center with project support: Tractor, Rotavator, Sprayers, Threshers, etc. Members hire at nominal rates. SHG manages operations & maintenance.",
        details: ["Equipment funded under MKSP", "Revenue for SHG corpus"],
      },
      {
        step: 5,
        title: "Value Chain & Market Linkage",
        description:
          "Support for: Collective aggregation, Primary processing, Packaging, Branding, Market linkage (local mandis, urban markets, online), FPO formation for scale.",
        details: ["Convergence with NRLM value chain programs", "Market intelligence & price info"],
      },
      {
        step: 6,
        title: "Convergence with MGNREGS",
        description:
          "Leverage MGNREGS for: Land development, Water conservation structures, Compost pits, Nursery raising, Plantation on common lands. SHG submits works to Gram Panchayat.",
        details: [
          "SHG as implementing agency for MGNREGS works",
          "Wages paid directly to SHG members",
        ],
      },
    ],
    faqs: [
      {
        q: "Can individual woman farmer apply?",
        a: "No. Must be part of DAY-NRLM SHG. Not for individuals outside SHG network. Join an SHG first via Block Mission Manager.",
      },
      {
        q: "What training is provided?",
        a: "Sustainable agriculture: Jeevamrutha/Beejamrutha preparation, NPM, SRI, Kitchen gardens, Biofortified crops, Seed production, Organic certification basics.",
      },
      {
        q: "Does MKSP give equipment?",
        a: "Yes, women-managed Custom Hiring Centers get equipment (tractor, rotavator, sprayers, etc.) on project funding. SHG manages & maintains.",
      },
    ],
  },
  {
    id: "pmpy",
    name: "Pradhan Mantri Poshan Yojana (Mid-Day Meal Procurement)",
    shortName: "PM-POSHAN",
    ministry: "Ministry of Education",
    category: "nutrition",
    description:
      "School meal program creating demand for local produce (vegetables, millets, eggs, milk). FPOs/SHGs can register as suppliers for assured procurement at fair prices.",
    officialUrl: "https://pmposhan.education.gov.in/",
    helpline: "State MDM helpline",
    priority: "standard",
    tags: ["School Procurement", "Millets", "Local Market", "FPO Friendly"],
    benefitHighlight: "Sell vegetables, millets, eggs directly to schools via FPO/SHG",
    timeline: "Academic year cycles | Procurement: Monthly/quarterly",
    costToFarmer: "Market-based pricing",
    whereToApply: ["District Education Officer / MDM Nodal Officer", "Block Education Office"],
    importantNotes: [
      "Preferably through FPO/SHG for aggregation & quality",
      "Millets (Shree Anna) promotion is central priority",
      "Direct procurement from FPOs/SHGs encouraged by states",
    ],
    eligibility: [
      "Farmers / FPOs / SHGs supplying to schools",
      "Local procurement encouraged (vegetables, millets, pulses, eggs, milk)",
      "FSSAI registration required for processed items",
    ],
    documents: [
      "FPO/SHG registration",
      "FSSAI license",
      "GST (if applicable)",
      "Quality certificates",
    ],
    steps: [
      {
        step: 1,
        title: "Contact District MDM Office",
        description:
          "Reach District Education Officer or Mid-Day Meal Nodal Officer. Ask about: Supplier empanelment process, Required commodities, Quality standards, Payment cycle.",
        details: ["Each district has MDM cell", "States empanel FPOs/SHGs for local procurement"],
      },
      {
        step: 2,
        title: "Register as Approved Supplier",
        description:
          "Submit: FPO/SHG registration, FSSAI license, GST (if applicable), Quality test reports, Bank details. District empanels suppliers for the academic year.",
        details: ["Empanelment typically annual", "Preference: Local FPOs/SHGs, Millets"],
      },
      {
        step: 3,
        title: "Supply as Per Schedule",
        description:
          "Deliver vegetables, millets (ragi, jowar, bajra), eggs, milk, pulses as per school menu & delivery schedule. Maintain quality, hygiene, timely delivery.",
        details: ["Aggregation at FPO/SHG level preferred", "Cold chain for perishables"],
      },
      {
        step: 4,
        title: "Receive Payment",
        description:
          "Payment through School Management Committee / District Authority / Direct Bank Transfer. Cycle: Monthly or quarterly. Rates: Fair market price / MSP reference.",
        details: ["Millets (Shree Anna) get priority", "Transparent billing & receipts"],
      },
    ],
    faqs: [
      {
        q: "Can individual farmer supply directly?",
        a: "Preferably through FPO/SHG for aggregation, quality assurance, and logistics. Some states allow direct supply — check with district MDM office.",
      },
      {
        q: "How is price determined?",
        a: "Fair market price / MSP reference. Varies by state, commodity, and season. Millets often get incentive pricing.",
      },
      {
        q: "What is payment cycle?",
        a: "Typically monthly or quarterly through district authority. Direct bank transfer to FPO/SHG account.",
      },
    ],
  },
  {
    id: "enam",
    name: "National Agriculture Market",
    shortName: "e-NAM",
    ministry: "Ministry of Agriculture & Farmers' Welfare",
    category: "market",
    description:
      "Pan-India electronic trading portal linking APMC mandis. Farmers/FPOs can sell produce online to buyers across states. 1,000+ mandis integrated. Transparent price discovery, online payment.",
    officialUrl: "https://enam.gov.in/",
    helpline: "1800-270-0224",
    priority: "standard",
    tags: ["Online Trading", "Pan-India Mandis", "Transparent Prices", "FPO Ready"],
    benefitHighlight: "Sell crops online to buyers nationwide — better price discovery",
    timeline: "Continuous | Trading hours: Mandi-specific (usually 9 AM - 5 PM)",
    costToFarmer: "Mandi fee + assaying charge (nominal) | No e-NAM platform fee",
    whereToApply: ["Local APMC mandi (on e-NAM)", "enam.gov.in → Mandi list", "FPO registration"],
    importantNotes: [
      "1,000+ mandis across 18 states + 3 UTs",
      "Assaying (quality testing) mandatory at mandi",
      "FPOs get advantage: bulk lots, better bargaining",
    ],
    eligibility: [
      "Farmers, FPOs, traders registered with APMC mandis on e-NAM",
      "Produce must meet quality standards (assaying at mandi)",
    ],
    documents: [
      "Aadhaar Card",
      "Land records / FPO registration",
      "Bank account (for online payment)",
      "Mandi registration / license",
    ],
    steps: [
      {
        step: 1,
        title: "Check If Your Mandi Is On e-NAM",
        description:
          "Visit enam.gov.in → 'Mandis' → Select your state → Check list. 1,000+ mandis in 18 states + 3 UTs. If not listed, wait for onboarding or use nearby e-NAM mandi.",
        details: [
          "Major states: MH, MP, UP, RJ, GJ, KA, AP, TG, HR, PB, JH, CH, OD, etc.",
          "New mandis added regularly",
        ],
      },
      {
        step: 2,
        title: "Register at Mandi",
        description:
          "Visit your APMC mandi office. Register as farmer/FPO: Submit Aadhaar, Land records/FPO cert, Bank details, Mandi license. Get e-NAM login credentials (User ID & Password).",
        details: [
          "Registration at mandi office (usually free)",
          "FPOs: Submit FPO registration certificate",
        ],
      },
      {
        step: 3,
        title: "Bring Produce for Assaying",
        description:
          "Take produce to mandi. Mandi assaying lab tests: Moisture, Foreign matter, Damage, Variety purity. Grade certificate issued (FAQ/FQ/SQ). Assaying charge nominal (~₹10-20/quintal).",
        details: [
          "Assaying MANDATORY for e-NAM listing",
          "Grade determines buyer confidence & price",
        ],
      },
      {
        step: 4,
        title: "Lot Listed on e-NAM Platform",
        description:
          "Mandi operator lists your lot: Quantity, Grade, Base price, Location. Visible to buyers nationwide on e-NAM portal & app. Trading during mandi hours.",
        details: [
          "Base price: Your minimum acceptable price",
          "Lot visible to 1000+ buyers across India",
        ],
      },
      {
        step: 5,
        title: "Receive Bids & Accept Best",
        description:
          "Buyers place bids online. You see real-time bids. Accept best bid before trading closes. e-NAM generates sale agreement automatically.",
        details: ["Can accept or reject bids", "Multiple bids = better price discovery"],
      },
      {
        step: 6,
        title: "Payment & Dispatch",
        description:
          "Payment released to your bank account (T+1 or T+2). Mandi fee deducted. Produce dispatched to buyer — logistics by mandi/buyer. e-NAM tracks delivery.",
        details: ["Online payment = secure & fast", "Dispute resolution via e-NAM helpdesk"],
      },
    ],
    faqs: [
      {
        q: "Is my local mandi on e-NAM?",
        a: "Check enam.gov.in → 'Mandis' → Select state. 1,000+ mandis in 18 states + 3 UTs. If not, use nearest e-NAM mandi or wait for onboarding.",
      },
      {
        q: "Is assaying mandatory?",
        a: "Yes. Mandatory for transparent grading. Mandi provides assaying facility (nominal charge ~₹10-20/quintal). Grade certificate builds buyer trust.",
      },
      {
        q: "What advantage do FPOs get?",
        a: "FPOs can aggregate produce from members, grade uniformly, list large lots — attracts better buyers, higher prices, lower per-unit logistics.",
      },
      {
        q: "Can I sell to buyers in other states?",
        a: "Yes. e-NAM is pan-India. Your lot visible to buyers from any state. Inter-state trade enabled. Logistics arranged by buyer/mandi.",
      },
      {
        q: "What if buyer defaults?",
        a: "e-NAM has payment guarantee mechanism. Dispute resolution via e-NAM helpdesk (1800-270-0224) and mandi secretary.",
      },
    ],
  },
];

/* ═══════════════════════════════════
   UTILITIES
   ═══════════════════════════════════ */

function openOfficialLink(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/* ═══════════════════════════════════
   COMPONENTS
   ═══════════════════════════════════ */

function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-start gap-3 p-4 sm:p-5 rounded-2xl border bg-amber-50 border-amber-200 ${compact ? "text-[11px]" : "text-xs sm:text-sm"}`}
      role="alert"
    >
      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="text-amber-900 leading-relaxed space-y-1">
        <p className="font-bold">⚠️ Important Disclaimer</p>
        <p>
          Kisan Care is a <strong>private information platform</strong>. We are{" "}
          <strong>
            not affiliated with, endorsed by, or connected to any government department
          </strong>
          .
        </p>
        <p>
          All information is compiled from <strong>publicly available government sources</strong>.
          Details (eligibility, benefits, deadlines, documents){" "}
          <strong>may change without notice</strong>.
        </p>
        <p className="font-medium">
          <strong>Always verify on the official government website</strong> before applying. We do
          not process applications, collect fees, or guarantee benefits.
        </p>
        <p>
          For grievances, contact the scheme's official helpline or your local agriculture office.
        </p>
      </div>
    </div>
  );
}

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative max-w-md mx-auto sm:mx-0">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search schemes (e.g. solar, insurance, credit, soil)..."
        className="w-full h-12 pl-12 pr-5 bg-white/80 backdrop-blur-sm border border-kc-border/50 rounded-2xl text-sm text-kc-text placeholder:text-gray-400 focus:outline-none focus:border-kc-green focus:ring-2 focus:ring-kc-green/20 transition-all"
      />
    </div>
  );
}

function SchemeCard({ scheme, onClick }: { scheme: CentralScheme; onClick: () => void }) {
  const cat = CATEGORY_INFO[scheme.category];
  const Icon = cat.icon;
  const pStyle = PRIORITY_STYLES[scheme.priority];
  const isCritical = scheme.priority === "critical";

  return (
    <article
      onClick={onClick}
      className={`group relative ${pStyle.bg} ${pStyle.border} rounded-2xl shadow-sm p-5 sm:p-6 flex flex-col h-full transition-all duration-300 cursor-pointer 
        hover:shadow-lg hover:shadow-emerald-100/30 active:scale-[0.99]
      `}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
    >
      {/* Priority Badge */}
      <div
        className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold"
        style={{
          backgroundColor: pStyle.badgeBg,
          color: pStyle.badgeText,
          borderColor: pStyle.badgeText + "40",
        }}
      >
        <pStyle.badgeIcon className="w-3 h-3" />
        {isCritical
          ? "Essential"
          : scheme.priority === "high"
            ? "High Impact"
            : scheme.priority === "standard"
              ? "Standard"
              : "Niche"}
      </div>

      {/* Category Badge */}
      <div className="mb-4">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-white/70 backdrop-blur-sm border border-gray-200 text-gray-700"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
        >
          <Icon className="w-3.5 h-3.5" style={{ color: cat.color }} />
          {cat.label}
        </span>
      </div>

      {/* Scheme Name */}
      <h3 className="font-bold text-base sm:text-lg text-kc-text mb-2 group-hover:text-kc-green transition-colors">
        {scheme.name}
        <span className="ml-2 text-sm font-normal text-gray-400">({scheme.shortName})</span>
      </h3>

      {/* Ministry */}
      <p className="text-[12px] text-gray-500 mb-3 flex items-center gap-1">
        <Building2 className="w-3.5 h-3.5" />
        {scheme.ministry}
      </p>

      {/* Description */}
      <p className="text-sm text-kc-muted leading-relaxed mb-4 flex-1">{scheme.description}</p>

      {/* Key Benefit Highlight */}
      <div
        className="mb-4 p-3 rounded-xl bg-white/50 backdrop-blur-sm border border-gray-100"
        style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)" }}
      >
        <div className="flex items-start gap-2">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
          <span className="text-sm font-medium text-kc-text leading-snug">
            {scheme.benefitHighlight}
          </span>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {scheme.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/70 text-gray-600 border border-gray-200 backdrop-blur-sm"
          >
            {tag}
          </span>
        ))}
        {scheme.tags.length > 3 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/70 text-gray-500 border border-gray-200 backdrop-blur-sm">
            +{scheme.tags.length - 3} more
          </span>
        )}
      </div>

      {/* Action Hint */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-center gap-2 text-sm font-medium text-kc-green">
        <span>View Complete Guide →</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </div>

      {/* Helpline */}
      {scheme.helpline && (
        <p className="mt-3 text-center text-[11px] text-gray-400">
          Helpline: <span className="font-medium text-gray-600">{scheme.helpline}</span>
        </p>
      )}
    </article>
  );
}

function GuideSheet({
  scheme,
  open,
  onClose,
}: {
  scheme: CentralScheme;
  open: boolean;
  onClose: () => void;
}) {
  if (!open || !scheme) return null;
  const cat = CATEGORY_INFO[scheme.category];
  const Icon = cat.icon;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full max-w-4xl rounded-tl-3xl rounded-bl-3xl max-h-[95vh] overflow-y-auto p-0 bg-white shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 p-5 sm:p-6 flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white border border-gray-200 text-gray-600">
                {cat.label}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${PRIORITY_STYLES[scheme.priority].badgeBg} ${PRIORITY_STYLES[scheme.priority].badgeText} border`}
                style={{ borderColor: PRIORITY_STYLES[scheme.priority].badgeText + "40" }}
              >
                {PRIORITY_LABELS[scheme.priority]}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-kc-text truncate pr-4">
              {scheme.name}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {scheme.shortName} — {scheme.ministry}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-kc-text transition"
            aria-label="Close guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-6 pb-16">
          {/* Overview Card */}
          <div
            className="p-5 rounded-2xl border"
            style={{ backgroundColor: cat.soft, borderColor: cat.color + "40" }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: cat.css }}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-kc-text leading-relaxed mb-3">
                  {scheme.description}
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                  {scheme.timeline && (
                    <span className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-lg">
                      <Clock className="w-3 h-3" />
                      {scheme.timeline}
                    </span>
                  )}
                  {scheme.costToFarmer && (
                    <span className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-lg">
                      <Info className="w-3 h-3" />
                      Cost: {scheme.costToFarmer}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Key Benefit */}
          <div
            className="flex items-start gap-3 p-4 rounded-2xl border bg-white/50"
            style={{ borderColor: cat.color + "40" }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: cat.css }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Key Benefit
              </p>
              <p className="text-sm font-medium text-kc-text">{scheme.benefitHighlight}</p>
            </div>
          </div>

          {/* Important Notes */}
          {scheme.importantNotes && scheme.importantNotes.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800 mb-2">
                <AlertCircle className="w-4 h-4" />
                Important Notes
              </div>
              <ul className="space-y-1.5 text-sm text-amber-900">
                {scheme.importantNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Where to Apply */}
          {scheme.whereToApply && scheme.whereToApply.length > 0 && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-800 mb-2">
                <MapPin className="w-4 h-4" />
                Where to Apply
              </div>
              <ul className="space-y-1.5 text-sm text-blue-900">
                {scheme.whereToApply.map((place, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                    <span>{place}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Step-by-Step Guide — Numbered 1, 2, 3... */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-kc-text flex items-center gap-2">
                <ScrollText className="w-5 h-5" style={{ color: cat.color }} />
                Step-by-Step Application Guide
              </h3>
              <span className="text-xs text-gray-500">{scheme.steps.length} Steps</span>
            </div>
            <div className="space-y-4">
              {scheme.steps.map((step) => (
                <div
                  key={step.step}
                  className="group p-4 sm:p-5 rounded-2xl border border-gray-100 bg-white hover:border-gray-200 transition-all shadow-sm"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    {/* Step Number Badge — Inside card, no overlap */}
                    <div
                      className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-extrabold text-base sm:text-lg text-white shadow-md"
                      style={{ background: cat.css }}
                    >
                      {step.step}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      {/* Step Title */}
                      <h4 className="text-sm sm:text-base font-bold text-kc-text leading-snug">
                        {step.title}
                      </h4>

                      {/* Step Description */}
                      <p className="text-sm text-kc-text leading-relaxed">{step.description}</p>

                      {/* Details */}
                      {step.details && step.details.length > 0 && (
                        <div
                          className="space-y-1.5 ml-2 border-l-2 pl-3"
                          style={{ borderColor: cat.color + "40" }}
                        >
                          {step.details.map((detail, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                              <Check
                                className="w-4 h-4 shrink-0 mt-0.5"
                                style={{ color: cat.color }}
                              />
                              <span>{detail}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Tip */}
                      {step.tip && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                          <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />
                          <div className="text-sm">
                            <span className="font-bold text-emerald-800">Tip: </span>
                            <span className="text-emerald-700">{step.tip}</span>
                          </div>
                        </div>
                      )}

                      {/* Warning */}
                      {step.warning && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100">
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                          <div className="text-sm">
                            <span className="font-bold text-red-800">Important: </span>
                            <span className="text-red-700">{step.warning}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Eligibility */}
          <section>
            <h3 className="text-base font-bold text-kc-text mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5" style={{ color: cat.color }} />
              Eligibility Criteria
            </h3>
            <div className="rounded-2xl border border-gray-100 bg-white p-4 space-y-2">
              {scheme.eligibility.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-kc-muted">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: cat.color }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Documents */}
          <section>
            <h3 className="text-base font-bold text-kc-text mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5" style={{ color: cat.color }} />
              Documents Required
            </h3>
            <div className="flex flex-wrap gap-2">
              {scheme.documents.map((doc, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100 text-sm text-kc-text flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" style={{ color: cat.color }} />
                  {doc}
                </span>
              ))}
            </div>
          </section>

          {/* FAQs — Accordion */}
          {scheme.faqs.length > 0 && (
            <section>
              <h3 className="text-base font-bold text-kc-text mb-3 flex items-center gap-2">
                <HelpCircle className="w-5 h-5" style={{ color: cat.color }} />
                Frequently Asked Questions
              </h3>
              <div className="space-y-3">
                {scheme.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="group bg-white border border-gray-100 rounded-2xl p-4"
                  >
                    <summary className="flex items-start gap-2 cursor-pointer list-none text-sm font-medium text-kc-text">
                      <span className="text-gray-500 shrink-0">Q{idx + 1}.</span>
                      {faq.q}
                      <ChevronDown className="w-4 h-4 shrink-0 mt-0.5 text-gray-400 group-open:rotate-180 transition-transform duration-200" />
                    </summary>
                    <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-kc-muted leading-relaxed">
                      <span className="text-gray-500 shrink-0">A. </span>
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Official Portal Link — Only Place with External Link */}
          <div className="pt-4 border-t border-gray-100 rounded-2xl p-5 bg-gray-50/50">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Link2 className="w-6 h-6 text-gray-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Official Government Portal</p>
                  <p className="text-sm font-mono text-kc-green truncate max-w-xs">
                    {scheme.officialUrl}
                  </p>
                </div>
              </div>
              <button
                onClick={() => openOfficialLink(scheme.officialUrl)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition active:scale-[0.98] shrink-0"
                style={{ background: cat.css }}
              >
                Visit Official Website
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function PrioritySection({
  priority,
  schemes,
  onSchemeClick,
}: {
  priority: CentralScheme["priority"];
  schemes: CentralScheme[];
  onSchemeClick: (s: CentralScheme) => void;
}) {
  if (schemes.length === 0) return null;
  const Icon = PRIORITY_ICONS[priority];
  const pStyle = PRIORITY_STYLES[priority];

  return (
    <section className="space-y-4" aria-labelledby={`priority-${priority}`}>
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${pStyle.badgeBg} ${pStyle.badgeText} border`}
          style={{ borderColor: pStyle.badgeText + "40" }}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h2 id={`priority-${priority}`} className="text-lg sm:text-xl font-bold text-kc-text">
            {PRIORITY_LABELS[priority]}
          </h2>
          <p className="text-sm text-kc-muted">
            {schemes.length} scheme{schemes.length > 1 ? "s" : ""}
          </p>
        </div>
        <div
          className="flex-1 h-px bg-gradient-to-r from-transparent via-current to-transparent"
          style={{ opacity: 0.2 }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} onClick={() => onSchemeClick(scheme)} />
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════ */

function SchemesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScheme, setSelectedScheme] = useState<CentralScheme | null>(null);

  const groupedSchemes = useMemo(() => {
    const filtered = CENTRAL_SCHEMES.filter((scheme) => {
      const q = searchQuery.toLowerCase();
      return (
        q === "" ||
        scheme.name.toLowerCase().includes(q) ||
        scheme.shortName.toLowerCase().includes(q) ||
        scheme.description.toLowerCase().includes(q) ||
        scheme.category.toLowerCase().includes(q) ||
        scheme.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    filtered.sort((a, b) => {
      const rankDiff = getPriorityRank(a.priority) - getPriorityRank(b.priority);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name);
    });

    const groups: Record<CentralScheme["priority"], CentralScheme[]> = {
      critical: [],
      high: [],
      standard: [],
      specialized: [],
    };
    filtered.forEach((s) => groups[s.priority].push(s));
    return groups;
  }, [searchQuery]);

  const totalResults = useMemo(() => Object.values(groupedSchemes).flat().length, [groupedSchemes]);

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto pb-20 sm:pb-24 lg:pb-7">
          {/* Top Disclaimer - Compact */}
          <DisclaimerBanner compact />

          {/* Header */}
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-kc-text mb-2">
              Central Government Schemes
            </h1>
            <p className="text-sm sm:text-base text-kc-muted max-w-2xl mx-auto sm:mx-0">
              All-India schemes from Central Ministries. Click any scheme for step-by-step guide (1,
              2, 3...), eligibility, documents, FAQs & official portal link.
            </p>
          </div>

          {/* Search */}
          <div className="flex justify-center sm:justify-start">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: "Total Schemes",
                value: CENTRAL_SCHEMES.length,
                icon: Award,
                color: "bg-emerald-50 text-emerald-700",
                iconColor: "text-emerald-600",
              },
              {
                label: "Essential",
                value: CENTRAL_SCHEMES.filter((s) => s.priority === "critical").length,
                icon: Verified,
                color: "bg-blue-50 text-blue-700",
                iconColor: "text-blue-600",
              },
              {
                label: "High Impact",
                value: CENTRAL_SCHEMES.filter((s) => s.priority === "high").length,
                icon: TrendingUp,
                color: "bg-amber-50 text-amber-700",
                iconColor: "text-amber-600",
              },
              {
                label: "Categories",
                value: Object.keys(CATEGORY_INFO).length,
                icon: Globe,
                color: "bg-purple-50 text-purple-700",
                iconColor: "text-purple-600",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/80 backdrop-blur-sm rounded-2xl border border-kc-border/50 p-4 shadow-sm flex items-center gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}
                >
                  <stat.icon className="w-5 h-5" style={{ color: stat.iconColor }} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-kc-text">{stat.value}</p>
                  <p className="text-[11px] text-kc-muted">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Results Count */}
          {searchQuery && (
            <div className="text-center text-sm text-kc-muted">
              Showing <span className="font-bold text-kc-green">{totalResults}</span> of{" "}
              {CENTRAL_SCHEMES.length} schemes
            </div>
          )}

          {/* Empty State */}
          {totalResults === 0 && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-kc-border/50 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-kc-text mb-1">No schemes found</h3>
              <p className="text-kc-muted text-sm mb-4">
                Try different keywords like "solar", "insurance", "credit", "soil"
              </p>
              <button
                onClick={() => setSearchQuery("")}
                className="px-5 py-2.5 rounded-xl bg-kc-green hover:bg-[#28883a] text-white text-sm font-bold"
              >
                Clear Search
              </button>
            </div>
          )}

          {/* Priority Sections - In Order */}
          <div className="space-y-8">
            <PrioritySection
              priority="critical"
              schemes={groupedSchemes.critical}
              onSchemeClick={setSelectedScheme}
            />
            <PrioritySection
              priority="high"
              schemes={groupedSchemes.high}
              onSchemeClick={setSelectedScheme}
            />
            <PrioritySection
              priority="standard"
              schemes={groupedSchemes.standard}
              onSchemeClick={setSelectedScheme}
            />
            <PrioritySection
              priority="specialized"
              schemes={groupedSchemes.specialized}
              onSchemeClick={setSelectedScheme}
            />
          </div>

          {/* Bottom Disclaimer - Full */}
          <DisclaimerBanner />

          {/* Footer Note */}
          <div className="text-center text-[11px] text-gray-400 pt-4 border-t border-gray-200">
            <p>Data sourced from official government portals. Last updated: December 2024.</p>
            <p className="mt-1">
              Kisan Care © 2024 — Private platform for farmer information access.
            </p>
          </div>
        </main>
      </div>

      {/* Guide Sheet */}
      {selectedScheme && (
        <GuideSheet scheme={selectedScheme} open onClose={() => setSelectedScheme(null)} />
      )}
    </div>
  );
}
