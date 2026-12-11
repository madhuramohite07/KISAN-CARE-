import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useCallback, useMemo, useEffect } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  MapPin,
  Sprout,
  BarChart3,
  Users,
  HelpCircle,
} from "lucide-react";
import kisanMark from "@/assets/kisan-mark.jpg";
import loginBg from "@/assets/login-bg.jpg";
import { z } from "zod";
import { post, setUser, getToken, fetchCurrentUser } from "@/lib/api";
import {
  LEGAL_NOTICE_VERSION,
  LegalSheets,
  LegalLinks,
  useLegalSheets,
} from "@/components/LegalSheets";

const loginSearchSchema = z.object({
  flip: z.enum(["register", "login"]).optional(),
});

export const Route = createFileRoute("/login")({
  component: AuthPage,
  validateSearch: (search) => loginSearchSchema.parse(search),
});

function AuthPage() {
  const navigate = useNavigate();
  const { flip } = Route.useSearch();

  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [village, setVillage] = useState("");
  const [stateName, setStateName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const legal = useLegalSheets();
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  useEffect(() => {
    if (flip === "register") {
      setIsFlipped(true);
      navigate({ to: "/login", search: { flip: undefined }, replace: true });
    }
  }, [flip, navigate]);

  // If already signed in with a valid token, take user straight to dashboard
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    fetchCurrentUser().then((user) => {
      if (!cancelled && user) {
        navigate({ to: "/dashboard", replace: true });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const flipDuration = prefersReducedMotion ? 0 : 800;

  const flipToRegister = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setLoginError("");
    setIsFlipped(true);
    setTimeout(() => setIsAnimating(false), flipDuration);
  }, [isAnimating, flipDuration]);

  const flipToLogin = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setRegError("");
    setIsFlipped(false);
    setTimeout(() => setIsAnimating(false), flipDuration);
  }, [isAnimating, flipDuration]);

  const [isSuccessTransition, setIsSuccessTransition] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginIdentifier.trim() || !loginPassword) {
      setLoginError("Please enter your email or phone number and password.");
      return;
    }
    setLoginLoading(true);
    try {
      const res = await post("/api/auth/login", {
        identifier: loginIdentifier.trim(),
        password: loginPassword,
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid email/phone or password.");
        setLoginLoading(false);
        return;
      }
      setUser(data.user, data.token);
      setIsSuccessTransition(true);
      setTimeout(() => {
        setLoginLoading(false);
        navigate({ to: "/dashboard" });
      }, 350);
    } catch {
      setLoginError("Unable to connect to backend server. Please check your connection.");
      setLoginLoading(false);
    }
  };

  const handleRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (!fullName.trim() || !phone.trim() || !regPassword || !confirmPassword) {
      setRegError("Please fill in your name, phone number, and password.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setRegError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,128}$/.test(regPassword)) {
      setRegError(
        "Use 8–128 characters with uppercase, lowercase, a number, and a special character (@$!%*?&).",
      );
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }
    if (!agreedToTerms) {
      setRegError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }
    if (!adultConfirmed) {
      setRegError("Kisan Care registration is currently limited to people aged 18 or older.");
      return;
    }
    setRegLoading(true);
    try {
      const res = await post("/api/auth/register", {
        name: fullName.trim(),
        phone: phone.trim(),
        email: regEmail.trim() || undefined,
        village: village.trim(),
        state: stateName.trim(),
        password: regPassword,
        legalAccepted: true,
        legalNoticeVersion: LEGAL_NOTICE_VERSION,
        adultConfirmed: true,
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Registration failed.");
        setRegLoading(false);
        return;
      }
      setUser(data.user, data.token);
      setIsSuccessTransition(true);
      setTimeout(() => {
        setRegLoading(false);
        navigate({ to: "/dashboard" });
      }, 350);
    } catch {
      setRegError("Unable to connect to backend server. Please check your connection.");
      setRegLoading(false);
    }
  };

  const inputClass =
    "w-full h-[54px] bg-white/5 border border-white/15 rounded-xl py-3 pl-12 pr-4 text-[14px] text-white placeholder-[#B8C0BA]/70 focus:outline-none focus:border-[#9BE33F] focus:ring-1 focus:ring-[#9BE33F]/50 transition";

  const regInputClass =
    "w-full h-[42px] bg-white/5 border border-white/15 rounded-lg py-2 pl-9 pr-3 text-[13px] text-white placeholder-[#B8C0BA]/70 focus:outline-none focus:border-[#9BE33F] focus:ring-1 focus:ring-[#9BE33F]/50 transition";

  const glassCardStyle = {
    background: "rgba(20, 30, 28, 0.72)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
  };

  return (
    <div
      className={`relative w-full min-h-screen overflow-x-hidden transition-all duration-500 ${
        isSuccessTransition ? "opacity-0 scale-[1.03] filter blur-[3px]" : "opacity-100 scale-100"
      }`}
      style={{ margin: 0, padding: 0 }}
    >
      <LegalSheets open={legal.open} setOpen={legal.setOpen} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(4,12,8,0.84) 0%, rgba(4,12,8,0.6) 38%, rgba(4,12,8,0.34) 72%, rgba(4,12,8,0.2) 100%), radial-gradient(ellipse at 80% 30%, rgba(180,140,60,0.10) 0%, transparent 55%), url(${loginBg})`,
          backgroundBlendMode: "normal, soft-light, normal",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen items-stretch px-[6%] py-[4vh] sm:px-[7%] md:px-[8%]">
        <div className="w-full lg:w-[56%] flex flex-col justify-center py-6 sm:py-10 md:py-14 relative">
          <div className="mb-6 lg:mb-8">
            <img
              src={kisanMark}
              alt="Kisan Care"
              className="w-[90px] h-[90px] md:w-[105px] md:h-[105px] object-contain select-none rounded-2xl"
              draggable={false}
            />
          </div>

          <h1 className="text-[36px] sm:text-[46px] md:text-[54px] lg:text-[62px] font-extrabold leading-[1.05] tracking-[-0.02em] text-white">
            Smart Farming
          </h1>
          <h1 className="text-[36px] sm:text-[46px] md:text-[54px] lg:text-[62px] font-extrabold leading-[1.05] tracking-[-0.02em] bg-gradient-to-r from-[#72D82F] to-[#9BE33F] bg-clip-text text-transparent mb-4">
            for a Better Future
          </h1>

          <div className="w-12 h-[3px] bg-[#9BE33F] rounded-full mb-6" />

          <div className="space-y-3 sm:space-y-4 max-w-md">
            {[
              {
                icon: Sprout,
                title: "Track Your Real Crops",
                desc: "Manage growth stages, irrigation schedules and field tasks.",
              },
              {
                icon: BarChart3,
                title: "Live Weather & Mandi Insights",
                desc: "Hyper-local forecasts and market prices across India.",
              },
              {
                icon: Users,
                title: "AI Kisan & Farmer Community",
                desc: "Gemini crop diagnosis and public community tips.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0A2118] border border-white/10 flex items-center justify-center text-[#9BE33F] shrink-0">
                  <item.icon className="w-4 h-4" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-white font-semibold text-sm leading-none">{item.title}</div>
                  <div className="text-[#B8C0BA] text-xs mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full lg:w-[44%] flex items-center justify-center py-6 sm:py-10 md:py-0">
          <div style={{ perspective: "1800px" }} className="w-full max-w-[450px]">
            <div
              style={{
                transformStyle: "preserve-3d",
                transition: `transform ${flipDuration}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
              className="relative w-full min-h-[650px]"
            >
              {/* ── LOGIN FACE ── */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
                className={`absolute inset-0 w-full ${isFlipped && !isAnimating ? "invisible" : ""}`}
                aria-hidden={isFlipped}
                tabIndex={isFlipped ? -1 : 0}
              >
                <div
                  className="w-full rounded-[20px] sm:rounded-[28px] border border-white/15 p-6 sm:p-8 md:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
                  style={glassCardStyle}
                >
                  <div className="flex rounded-xl bg-white/5 border border-white/10 p-1 mb-6 sm:mb-7">
                    <button
                      type="button"
                      disabled
                      className="flex-1 py-2.5 rounded-lg text-[13px] sm:text-sm font-bold text-white bg-gradient-to-r from-[#72D82F] to-[#39C45A] shadow-md"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={flipToRegister}
                      className="flex-1 py-2.5 rounded-lg text-[13px] sm:text-sm font-semibold text-[#B8C0BA] hover:text-white transition cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>

                  <div className="text-center mb-6">
                    <h2 className="text-[26px] sm:text-3xl font-bold text-white">Welcome Back!</h2>
                    <p className="text-[#9BE33F] text-[13px] sm:text-sm mt-1.5">
                      Sign in with your registered email or mobile number
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4 sm:space-y-5">
                    <div>
                      <label
                        htmlFor="login-identifier"
                        className="block text-white text-sm font-semibold mb-2"
                      >
                        Email or Phone Number
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                          <Mail className="w-5 h-5" strokeWidth={1.8} />
                        </span>
                        <input
                          id="login-identifier"
                          type="text"
                          autoComplete="username"
                          value={loginIdentifier}
                          onChange={(e) => {
                            setLoginIdentifier(e.target.value);
                            setLoginError("");
                          }}
                          placeholder="Email address or 10-digit phone"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="block text-white text-sm font-semibold mb-2"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                          <Lock className="w-5 h-5" strokeWidth={1.8} />
                        </span>
                        <input
                          id="login-password"
                          type={showLoginPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => {
                            setLoginPassword(e.target.value);
                            setLoginError("");
                          }}
                          placeholder="Enter your password"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword(!showLoginPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B8C0BA] hover:text-white transition p-1"
                          aria-label={showLoginPassword ? "Hide password" : "Show password"}
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-right -mt-1">
                      <button
                        type="button"
                        onClick={() => setShowForgotHelp((v) => !v)}
                        className="text-[#9BE33F] text-[13px] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {showForgotHelp && (
                      <div className="flex items-start gap-2 text-xs text-[#E3ECE5] bg-white/10 border border-white/15 rounded-xl p-3">
                        <HelpCircle className="w-4 h-4 text-[#9BE33F] shrink-0 mt-0.5" />
                        <span>
                          You can sign in using either your registered <strong>email</strong> or{" "}
                          <strong>10-digit mobile number</strong>. Need help recovering access?
                          Contact support on the Help page.
                        </span>
                      </div>
                    )}

                    {loginError && (
                      <p className="text-red-300 text-sm text-center bg-red-500/15 border border-red-400/30 rounded-lg py-2 px-3">
                        {loginError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="w-full h-[54px] rounded-xl font-bold text-white tracking-wide bg-gradient-to-r from-[#72D82F] to-[#39C45A] hover:brightness-110 active:scale-[0.98] transition shadow-lg shadow-[#39C45A]/20 disabled:opacity-60 text-[14px] sm:text-[15px] cursor-pointer"
                    >
                      {loginLoading ? "SIGNING IN..." : "SIGN IN"}
                    </button>

                    <p className="text-center text-[11px] text-white/45 -mt-1">
                      By signing in you agree to our{" "}
                      <button
                        type="button"
                        onClick={() => legal.setOpen("terms")}
                        className="text-[#9BE33F] underline underline-offset-2 cursor-pointer"
                      >
                        Terms
                      </button>{" "}
                      &amp;{" "}
                      <button
                        type="button"
                        onClick={() => legal.setOpen("privacy")}
                        className="text-[#9BE33F] underline underline-offset-2 cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                    </p>
                    <p className="text-center text-[#B8C0BA] text-[13px] sm:text-sm pt-2">
                      New to Kisan Care?{" "}
                      <button
                        type="button"
                        onClick={flipToRegister}
                        className="text-[#9BE33F] font-semibold hover:underline underline-offset-4 cursor-pointer"
                      >
                        Create an Account
                      </button>
                    </p>
                  </form>
                </div>
              </div>

              {/* ── REGISTER FACE ── */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className={`absolute inset-0 w-full ${!isFlipped && !isAnimating ? "invisible" : ""}`}
                aria-hidden={!isFlipped}
                tabIndex={!isFlipped ? -1 : 0}
              >
                <div
                  className="w-full rounded-[20px] sm:rounded-[28px] border border-white/15 p-5 sm:p-6 md:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
                  style={glassCardStyle}
                >
                  <div className="flex rounded-xl bg-white/5 border border-white/10 p-1 mb-4">
                    <button
                      type="button"
                      onClick={flipToLogin}
                      className="flex-1 py-2 rounded-lg text-[13px] sm:text-sm font-semibold text-[#B8C0BA] hover:text-white transition cursor-pointer"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      disabled
                      className="flex-1 py-2 rounded-lg text-[13px] sm:text-sm font-bold text-white bg-gradient-to-r from-[#72D82F] to-[#39C45A] shadow-md"
                    >
                      Create Account
                    </button>
                  </div>

                  <div className="text-center mb-4">
                    <h2 className="text-[22px] sm:text-2xl font-bold text-white">
                      Create Farmer Account
                    </h2>
                    <p className="text-[#9BE33F] text-[12px] sm:text-[13px] mt-1">
                      Save your crops, soil reports and alerts in the cloud
                    </p>
                  </div>

                  <form onSubmit={handleRegSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="reg-fullName"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          Full Name *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <User className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              setRegError("");
                            }}
                            placeholder="Your name"
                            className={regInputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="reg-phone"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          Mobile Number *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <Phone className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setRegError("");
                            }}
                            placeholder="10-digit mobile"
                            className={regInputClass}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-email"
                        className="block text-white text-[12px] font-semibold mb-1"
                      >
                        Email Address (optional)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                          <Mail className="w-4 h-4" strokeWidth={1.8} />
                        </span>
                        <input
                          id="reg-email"
                          type="email"
                          value={regEmail}
                          onChange={(e) => {
                            setRegEmail(e.target.value);
                            setRegError("");
                          }}
                          placeholder="you@example.com"
                          className={regInputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="reg-village"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          Village / Taluka
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <MapPin className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-village"
                            type="text"
                            value={village}
                            onChange={(e) => setVillage(e.target.value)}
                            placeholder="e.g. Niphad"
                            className={regInputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="reg-state"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          State
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <MapPin className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-state"
                            type="text"
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            placeholder="e.g. Maharashtra"
                            className={regInputClass}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="reg-password"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          Password *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <Lock className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-password"
                            type={showRegPassword ? "text" : "password"}
                            value={regPassword}
                            onChange={(e) => {
                              setRegPassword(e.target.value);
                              setRegError("");
                            }}
                            placeholder="Min 6 chars"
                            className={regInputClass}
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPassword(!showRegPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#B8C0BA] hover:text-white transition p-0.5"
                            aria-label={showRegPassword ? "Hide password" : "Show password"}
                          >
                            {showRegPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="reg-confirmPassword"
                          className="block text-white text-[12px] font-semibold mb-1"
                        >
                          Confirm *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8C0BA] pointer-events-none">
                            <Lock className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <input
                            id="reg-confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              setRegError("");
                            }}
                            placeholder="Re-enter"
                            className={regInputClass}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#B8C0BA] hover:text-white transition p-0.5"
                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-0.5">
                      <input
                        id="reg-terms"
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => {
                          setAgreedToTerms(e.target.checked);
                          setRegError("");
                        }}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-white/20 bg-white/5 text-[#9BE33F] focus:ring-[#9BE33F]/50 focus:ring-2 cursor-pointer accent-[#9BE33F]"
                      />
                      <label
                        htmlFor="reg-terms"
                        className="text-[#B8C0BA] text-[12px] leading-snug"
                      >
                        <LegalLinks onOpen={legal.setOpen} />
                      </label>
                    </div>

                    <label className="flex items-start gap-2.5 text-[#B8C0BA] text-[12px] leading-snug">
                      <input
                        type="checkbox"
                        checked={adultConfirmed}
                        onChange={(e) => {
                          setAdultConfirmed(e.target.checked);
                          setRegError("");
                        }}
                        required
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#9BE33F]"
                      />
                      <span>I confirm that I am 18 years old or older.</span>
                    </label>

                    {regError && (
                      <p className="text-red-300 text-[13px] text-center bg-red-500/15 border border-red-400/30 rounded-lg py-1.5 px-3">
                        {regError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={regLoading}
                      className="w-full h-[46px] rounded-lg font-bold text-white tracking-wide bg-gradient-to-r from-[#72D82F] to-[#39C45A] hover:brightness-110 active:scale-[0.98] transition shadow-lg shadow-[#39C45A]/20 disabled:opacity-60 text-[13px] sm:text-[14px] cursor-pointer"
                    >
                      {regLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                    </button>

                    <p className="text-center text-[#B8C0BA] text-[12px] sm:text-[13px]">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={flipToLogin}
                        className="text-[#9BE33F] font-semibold hover:underline underline-offset-4 cursor-pointer"
                      >
                        Sign In
                      </button>
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
