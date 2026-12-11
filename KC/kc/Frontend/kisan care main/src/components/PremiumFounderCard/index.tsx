import { Reveal } from "@/components/Reveal";
import { Mail, MapPin, Code, Zap, Award, Shield } from "lucide-react";
import { useGsapScope } from "@/hooks/use-gsap";

export function PremiumFounderCard() {
  const ref = useGsapScope<HTMLElement>((ctx) => {
    if (ctx.reduced) return;
    const { gsap } = ctx;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(
      "[data-reveal]",
      { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, clearProps: "transform" },
      0.1,
    ).from(
      "[data-stagger]",
      { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" },
      0.3,
    );
  });

  return (
    <section
      ref={ref}
      id="founder"
      className="relative overflow-hidden bg-gradient-to-b from-[#031B12] via-[#0a2a16] to-[#031B12] py-20 sm:py-28 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1a4d2a]/30 to-transparent" />
        <div className="absolute left-1/2 top-[15%] h-[600px] w-[min(1000px,180vw)] -translate-x-1/2 rounded-full bg-[#9BEA3C]/[0.05] blur-[100px]" />
        <div className="absolute right-[5%] top-[30%] h-[400px] w-[400px] rounded-full bg-[#D9A441]/[0.05] blur-[80px]" />
        <div className="absolute left-[5%] bottom-[20%] h-[300px] w-[300px] rounded-full bg-[#9BEA3C]/[0.04] blur-[60px]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.18em] text-[#9BEA3C]/80">
          <span className="h-px w-10 bg-gradient-to-r from-transparent via-[#9BEA3C] to-transparent" />{" "}
          BUILT WITH PASSION{" "}
          <span className="h-px w-10 bg-gradient-to-r from-transparent via-[#9BEA3C] to-transparent" />
        </div>

        <div className="mx-auto max-w-4xl mt-6">
          <Reveal>
            <h2 className="font-display text-center text-[32px] leading-[0.95] font-extrabold tracking-[-0.03em] text-white sm:text-[42px] lg:text-[48px]">
              Meet the Founder
              <br />
              <span className="bg-gradient-to-r from-[#9BEA3C] via-[#7cc737] to-[#D9A441] bg-clip-text text-transparent">
                Madhura Mohite
              </span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mx-auto mt-5 max-w-[600px] text-center text-[17px] leading-relaxed text-white/70">
              Aspiring AIML Engineer — Learning, Practicing, Growing. Building tools that empower
              Indian farmers with technology.
            </p>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <div className="relative mx-auto mt-12 max-w-[900px]">
            <div className="group relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#0a1f14] via-[#12361e] to-[#1a4d2a] p-[1.5px] shadow-[0_25px_80px_rgba(8,32,18,0.4),0_1px_0_rgba(255,255,255,0.08)_inset] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_40px_100px_rgba(8,32,18,0.55)] hover:-translate-y-2 will-change-transform">
              <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-b from-[#05150d] via-[#0a1f14] to-[#0d2a12] px-6 py-8 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#9BEA3C]/5 via-[#D9A441]/3 to-transparent" />
                <div className="pointer-events-none absolute inset-0 rounded-[34px] ring-1 ring-white/10" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <div className="pointer-events-none absolute -top-20 left-1/2 h-40 w-[400px] -translate-x-1/2 rounded-full bg-[#9BEA3C]/[0.08] blur-[32px]" />

                <div className="relative grid gap-8 sm:grid-cols-[1fr_2fr] lg:grid-cols-[280px_1fr] items-start">
                  <div className="relative flex flex-col items-center gap-6">
                    <div className="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px]">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#9BEA3C]/20 via-[#D9A441]/15 to-[#7cc737]/20 blur-[24px]" />
                      <div
                        className="absolute inset-0 rounded-full border-2 border-gradient-to-br from-[#9BEA3C]/40 via-[#D9A441]/30 to-[#7cc737]/40"
                        style={{
                          borderImage: "linear-gradient(135deg, #9BEA3C, #D9A441, #7cc737) 1",
                        }}
                      />
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#0a1f14] via-[#12361e] to-[#1a4d2a] p-[4px]" />
                      <div className="relative w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-[#0d2a12] via-[#12361e] to-[#0a1f14] ring-2 ring-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.05)]">
                        <div className="absolute inset-0 bg-[conic-gradient(from_0deg_at_50%_50%,#9BEA3C_0deg,#D9A441_120deg,#7cc737_240deg,#9BEA3C_360deg)] opacity-10 animate-spin-slow" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative z-10 text-7xl sm:text-9xl font-black bg-gradient-to-br from-white via-white/80 to-white/60 bg-clip-text text-transparent select-none">
                            👩‍💻
                          </div>
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-[#9BEA3C] to-[#D9A441] flex items-center justify-center shadow-[0_8px_24px_rgba(155,234,60,0.4)] ring-4 ring-[#0a1f14] animate-bounce-gentle">
                          <Code className="w-8 h-8 sm:w-10 sm:h-10 text-[#0a1f14]" />
                        </div>
                        <div className="absolute -top-4 -left-4 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#D9A441] to-[#9BEA3C] flex items-center justify-center shadow-[0_8px_24px_rgba(217,164,65,0.4)] ring-4 ring-[#0a1f14]">
                          <Award className="w-6 h-6 sm:w-7 sm:h-7 text-[#0a1f14]" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9BEA3C]/30 bg-[#9BEA3C]/10 px-3 py-1.5 text-[#9BEA3C] font-semibold shadow-[0_0_12px_rgba(155,234,60,0.15)]">
                        <Zap className="w-3.5 h-3.5" /> AIML Engineer
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/30 bg-[#D9A441]/10 px-3 py-1.5 text-[#D9A441] font-semibold shadow-[0_0_12px_rgba(217,164,65,0.15)]">
                        <Shield className="w-3.5 h-3.5" /> Kisan Care
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7cc737]/30 bg-[#7cc737]/10 px-3 py-1.5 text-[#7cc737] font-semibold shadow-[0_0_12px_rgba(124,199,55,0.15)]">
                        <Award className="w-3.5 h-3.5" /> Founder
                      </span>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <a
                        href="mailto:madhuramohite36@gmail.com"
                        className="group inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-white/70 transition-all duration-300 hover:border-[#9BEA3C]/50 hover:bg-[#9BEA3C]/10 hover:text-[#9BEA3C] hover:scale-105 hover:shadow-[0_0_20px_rgba(155,234,60,0.2)]"
                        aria-label="Email"
                      >
                        <Mail className="w-5 h-5" />
                      </a>
                    </div>
                  </div>

                  <div className="relative flex flex-col gap-5 sm:gap-6 pl-4 sm:pl-8 border-l border-white/5">
                    <div data-stagger className="flex flex-col gap-3">
                      <h3 className="font-display text-[24px] sm:text-[28px] font-extrabold tracking-[-0.02em] bg-gradient-to-r from-white via-white/90 to-white/70 bg-clip-text text-transparent">
                        Madhura Mohite
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-white/60">
                        <span className="inline-flex items-center gap-1.5 text-[#9BEA3C]">
                          <Code className="w-4 h-4" /> Aspiring AIML Engineer
                        </span>
                        <span className="w-px h-5 bg-white/10" />
                        <span className="inline-flex items-center gap-1.5 text-[#D9A441]">
                          <Award className="w-4 h-4" /> Founder - Kisan Care
                        </span>
                        <span className="w-px h-5 bg-white/10" />
                        <span className="inline-flex items-center gap-1.5 text-[#7cc737]">
                          <Zap className="w-4 h-4" /> Learning • Practicing • Growing
                        </span>
                      </div>
                    </div>

                    <div data-stagger className="flex flex-col gap-4 pt-2">
                      <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 p-4 transition-all duration-300 hover:bg-white/[0.05] hover:border-white/10">
                        <div className="flex-shrink-0 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#9BEA3C]/20 to-[#D9A441]/20">
                          <Mail className="w-6 h-6 text-[#9BEA3C]" />
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold tracking-[0.1em] text-white/50 uppercase">
                            Email
                          </p>
                          <a
                            href="mailto:madhuramohite36@gmail.com"
                            className="mt-1 text-white/90 font-medium hover:text-[#9BEA3C] transition-colors break-all"
                          >
                            madhuramohite36@gmail.com
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 p-4 transition-all duration-300 hover:bg-white/[0.05] hover:border-white/10">
                        <div className="flex-shrink-0 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#D9A441]/20 to-[#7cc737]/20">
                          <MapPin className="w-6 h-6 text-[#D9A441]" />
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold tracking-[0.1em] text-white/50 uppercase">
                            Location
                          </p>
                          <p className="mt-1 text-white/90 font-medium leading-relaxed">
                            Pune, Maharashtra, India
                          </p>
                        </div>
                      </div>
                    </div>

                    <div data-stagger className="pt-2">
                      <p className="text-[11px] font-semibold tracking-[0.1em] text-white/50 uppercase mb-3">
                        Philosophy
                      </p>
                      <p className="text-white/70 leading-relaxed text-base border-l-2 border-gradient-to-b from-[#9BEA3C] to-[#D9A441] pl-4">
                        &quot;Technology should serve the soil. Every line of code I write is a seed
                        planted for a smarter, more resilient future for Indian farmers.&quot;
                      </p>
                    </div>

                    <div data-stagger className="pt-4 flex flex-wrap items-center gap-3">
                      <span className="text-[11px] font-semibold tracking-[0.1em] text-white/50 uppercase">
                        Tech Stack
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          "React",
                          "TypeScript",
                          "Node.js",
                          "Python",
                          "PostgreSQL",
                          "Tailwind",
                          "GSAP",
                          "Gemini AI",
                        ].map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/80 hover:border-[#9BEA3C]/30 hover:bg-[#9BEA3C]/10 hover:text-[#9BEA3C] transition-all duration-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#05150d] to-transparent pointer-events-none" />
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-8 left-1/2 h-8 w-[80%] -translate-x-1/2 rounded-full bg-[#0a1f14]/20 blur-[24px]" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
