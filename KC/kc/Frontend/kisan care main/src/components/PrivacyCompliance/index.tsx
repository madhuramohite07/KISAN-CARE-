import { Database, Eye, LockKeyhole, Mail, ShieldCheck, Trash2 } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const information = [
  {
    icon: LockKeyhole,
    title: "Account and farm records",
    body: "Name, phone, optional email, village/state, crops, tasks, soil records, expenses, bookings, support messages and AI chat history are used to provide app features.",
  },
  {
    icon: Eye,
    title: "GPS, photos and public posts",
    body: "GPS weather sends coordinates to Visual Crossing Weather through the Kisan Care backend. Weather search may also use Open-Meteo geocoding and BigDataCloud reverse lookup. Crop Doctor sends the image and selected crop to Google Gemini. Community posts and comments are public and show your account name.",
  },
  {
    icon: Database,
    title: "Where information goes",
    body: "The website is hosted by Vercel, the API by Render and app records by Neon Postgres. Depending on the feature, data is sent to Visual Crossing Weather, Open-Meteo geocoding, BigDataCloud, Google Gemini or data.gov.in. The sign-in token and preferences are stored in browser local storage.",
  },
  {
    icon: Trash2,
    title: "Requests and contact",
    body: "Delete your account from Settings or request access, correction, deletion or report public content by email. Deletion removes your app account, farm records and posts/comments.",
  },
];

export function PrivacyCompliance() {
  return (
    <section
      id="privacy"
      className="relative overflow-hidden border-y border-[#e6ebe0] bg-[#f7faf2] py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#9BEA3C]/[0.07] blur-[90px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#D9A441]/[0.06] blur-[80px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#cfe0bd] bg-white px-4 py-2 text-[11px] font-bold tracking-[0.14em] text-[#2f7a3f]">
              <ShieldCheck className="h-3.5 w-3.5" /> PRIVACY & DATA USE
            </div>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="mt-5 font-display text-[32px] leading-[1.05] font-extrabold tracking-[-0.03em] text-[#0a2114] sm:text-5xl">
              Know what happens to
              <span className="bg-gradient-to-r from-[#238B45] to-[#1a6b32] bg-clip-text text-transparent">
                {" "}
                your information.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="mx-auto mt-5 max-w-[640px] text-[16px] leading-relaxed text-[#5a6b5e]">
              Kisan Care is privately operated and is not affiliated with a government department or
              bank. Here is a plain-language summary of the app's current data flows.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {information.map((item, i) => (
            <Reveal key={item.title} delay={i * 60}>
              <div className="h-full rounded-[18px] border border-[#e0e8d6] bg-white p-5 shadow-[0_2px_10px_rgba(16,40,20,0.04)]">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-[#eef5e6] text-[#238B45]">
                  <item.icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <h3 className="mt-4 text-[15px] font-bold text-[#0a2114]">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#5f6f61]">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center gap-2 text-center">
            <p className="text-[12px] leading-relaxed text-[#748273]">
              Weather, scheme, market and AI content can be incomplete or incorrect. Verify
              important decisions with an official source or qualified local expert. Kisan Care is a
              private service, not a government service.
            </p>
            <a
              href="mailto:madhuramohite36@gmail.com"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#238B45] underline underline-offset-4"
            >
              <Mail className="h-4 w-4" /> madhuramohite36@gmail.com
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
