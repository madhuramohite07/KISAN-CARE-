import { useState } from "react";
import { FileText, ShieldCheck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const LEGAL_NOTICE_VERSION = "2026-12-10-weather-provider";

type LegalKind = "privacy" | "terms" | null;

const privacySections = [
  {
    title: "1. Information you enter",
    body: "Kisan Care stores your name, mobile number, optional email, village and state, plus the farm records you add: crops, tasks, expenses, soil reports and bookings, support messages, community posts/comments, and AI chat history. Registration also records your 18+ confirmation; we do not ask for your date of birth.",
  },
  {
    title: "2. Location, photos and AI",
    body: "If you use GPS weather, your coordinates are saved in this browser and sent to Visual Crossing Weather through Kisan Care's backend for forecasts. Weather location search may use Open-Meteo's geocoding service and GPS reverse lookup may use BigDataCloud. AI chat sends your message and selected crop details to Google Gemini. Crop Doctor sends the image and selected crop to Gemini; the image itself is not saved in Kisan Care's database, but the diagnosis is.",
  },
  {
    title: "3. Community posts",
    body: "Community posts and comments are visible to anyone who can access the public community. A post shows your account name and the text you submit. Do not include phone numbers, addresses, identity numbers, financial details or other private information in a post. You can delete your own post from the community.",
  },
  {
    title: "4. Storage and service providers",
    body: "The web app is served through Vercel, the API runs on Render, and account, farm records and app support tickets are stored in Neon Postgres. Browser preferences, a profile snapshot and the sign-in token are stored in this browser's local storage. Emails you send are handled by your email provider and the support mailbox. Depending on the feature, requests may go to Visual Crossing Weather, Open-Meteo geocoding, BigDataCloud, Google Gemini or India's data.gov.in service. Hosting providers may keep technical and security logs.",
  },
  {
    title: "5. Use and deletion",
    body: "We use the information to provide the feature you request, protect the service and respond to support requests. We do not use it for third-party advertising. You can request access, correction or deletion at the email below. Deleting your account removes the account and its farm records, AI history, support tickets and community posts/comments from the app database.",
  },
  {
    title: "6. Contact",
    body: "For privacy questions, account requests or reports about community content, email madhuramohite36@gmail.com. Include only the information needed to handle your request.",
  },
];

const termsSections = [
  {
    title: "1. Using Kisan Care",
    body: "Registration is currently for people aged 18 or older. This is a self-confirmation, not identity or age verification; Kisan Care does not currently support child accounts or parental-consent registration. Use the service lawfully and keep your account credentials private. Kisan Care is a privately operated service and is not affiliated with IMD, ICAR, any ministry, bank or government body.",
  },
  {
    title: "2. Community",
    body: "Your community posts and comments are public and display your account name. Post only material you have the right to share. Do not post personal or financial identifiers, unlawful content, threats, spam or another person's private information. Email reports to madhuramohite36@gmail.com.",
  },
  {
    title: "3. Farming and AI information",
    body: "Weather, market, scheme, community and AI information may be incomplete, delayed or wrong. It is general decision-support, not professional or government advice. Verify important decisions with a qualified local expert or official source. Follow product labels and applicable rules before using any chemical.",
  },
  {
    title: "4. Features not currently available",
    body: "Kisan Care does not currently accept loan applications, submit information to banks, or arrange a loan through the Farm Loans section. Any future financial, shopping or marketplace feature will be clearly identified before it is offered.",
  },
  {
    title: "5. Account and changes",
    body: "You can request account deletion in Settings. These terms and the privacy notice may be updated; the version shown when you register is the version recorded for your acknowledgement.",
  },
  {
    title: "6. Applicable law",
    body: "These terms are subject to applicable laws of India. Nothing here removes rights that cannot be limited by law.",
  },
];

export function LegalSheets({
  open,
  setOpen,
}: {
  open: LegalKind;
  setOpen: (v: LegalKind) => void;
}) {
  const isPrivacy = open === "privacy";
  const sections = isPrivacy ? privacySections : termsSections;

  return (
    <Sheet open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
      <SheetContent
        side="bottom"
        className="max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[#0d1c14] border-t border-white/10 text-white px-5 pb-10 pt-4"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20" />
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2 text-xl font-bold text-white">
            {isPrivacy ? (
              <ShieldCheck className="h-5 w-5 text-[#9BE33F]" />
            ) : (
              <FileText className="h-5 w-5 text-[#9BE33F]" />
            )}
            {isPrivacy ? "Privacy Notice" : "Terms & Conditions"}
          </SheetTitle>
          <SheetDescription className="text-xs text-white/60">
            {isPrivacy
              ? "What information the app uses, where it goes and how to contact us."
              : "Plain-language rules for using Kisan Care."}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          {sections.map((s) => (
            <div key={s.title}>
              <h3 className="text-sm font-bold text-[#AED581]">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">{s.body}</p>
            </div>
          ))}
          <p className="border-t border-white/10 pt-4 text-[11px] text-white/45">
            Notice version {LEGAL_NOTICE_VERSION} · Kisan Care
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function openLegal(kind: Exclude<LegalKind, null>, setOpen: (v: LegalKind) => void) {
  setOpen(kind);
}

export function LegalLinks({ onOpen }: { onOpen: (kind: "privacy" | "terms") => void }) {
  return (
    <span>
      I agree to the{" "}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onOpen("terms");
        }}
        className="text-[#9BE33F] font-semibold underline underline-offset-2 cursor-pointer"
      >
        Terms & Conditions
      </button>{" "}
      and{" "}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onOpen("privacy");
        }}
        className="text-[#9BE33F] font-semibold underline underline-offset-2 cursor-pointer"
      >
        Privacy Notice
      </button>
    </span>
  );
}

export function useLegalSheets() {
  const [open, setOpen] = useState<LegalKind>(null);
  return { open, setOpen };
}
