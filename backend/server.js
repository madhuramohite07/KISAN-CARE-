const path = require("path");
const crypto = require("crypto");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const { SignJWT, jwtVerify } = require("jose");
const { z } = require("zod");
const ipaddr = require("ipaddr.js");

const { all, one, run, ping, isPostgres } = require("./db");
const { initSchema } = require("./schema");
const { fetchWeatherByCoords, fetchWeatherForLocationId, searchLocations, reverseGeocode } = require("./services/weather");
const { analyzeSoil } = require("./services/soil");
const { getMandiPrices, syncFromDataGovIfConfigured } = require("./services/mandi");

const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(64).toString("hex");
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const BCRYPT_COST = 12;
const isProduction = process.env.NODE_ENV === "production";
const LEGAL_NOTICE_VERSION = "2026-12-10-weather-provider";

// CORS: support comma-separated origins in CORS_ORIGIN plus localhost dev ports
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (isProduction) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters in production");
  }
  if (allowedOrigins.length === 0 || allowedOrigins.includes("*")) {
    throw new Error("CORS_ORIGIN must list explicit frontend origins in production");
  }
}

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      if (isProduction) {
        const error = new Error("Origin not allowed");
        error.code = "CORS_ORIGIN_DENIED";
        return cb(error);
      }
      if (
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
        /^http:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/.test(origin)
      ) {
        return cb(null, true);
      }
      return cb(new Error("CORS not allowed for origin: " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'"],
            connectSrc: ["'self'", "https://api.open-meteo.com", "https://generativelanguage.googleapis.com", "https://api.bigdatacloud.net", "https://geocoding-api.open-meteo.com", "https://api.data.gov.in"],
            frameSrc: ["'none'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
    hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    xFrameOptions: { action: "deny" },
    xXssProtection: true,
    noSniff: true,
  })
);

// Rate limiting
function clientRateLimitKey(req) {
  // Render sits behind Cloudflare. Cloudflare replaces this header at its edge;
  // do not trust arbitrary X-Forwarded-For values from public clients.
  const edgeIp = isProduction ? req.get("cf-connecting-ip") : "";
  const candidate = edgeIp && ipaddr.isValid(edgeIp) ? edgeIp : req.ip;
  try {
    const address = ipaddr.process(candidate);
    if (address.kind() === "ipv6") {
      const network = new ipaddr.IPv6(address.parts.slice(0, 4).concat([0, 0, 0, 0]));
      return "ipv6:" + network.toNormalizedString() + "/64";
    }
    return "ipv4:" + address.toString();
  } catch {
    return "ip:" + (req.ip || "unknown");
  }
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: { error: "Too many attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientRateLimitKey,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: { error: "Too many sign-in attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientRateLimitKey,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per minute
  message: { error: "Rate limit exceeded, please slow down" },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientRateLimitKey,
  skip: (req) => req.path === "/health",
});

const communityLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: "Community actions are happening too quickly. Please wait a moment." },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: clientRateLimitKey,
});

// AI/vision calls can incur provider costs, so cap them per authenticated user.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "AI request limit reached, please try again in a minute" },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => "user:" + (req.user?.sub || clientRateLimitKey(req)),
});

// Configure the exact trusted proxy hop count on hosted deployments so req.ip
// and IP-based rate limits use the client address supplied by that proxy.
if (process.env.TRUST_PROXY_HOPS !== undefined) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);
  if (!Number.isInteger(hops) || hops < 0) {
    throw new Error("TRUST_PROXY_HOPS must be a non-negative integer");
  }
  app.set("trust proxy", hops);
}

app.use("/api/auth/", authLimiter);
app.use("/api/", apiLimiter);
app.use("/api/community/", communityLimiter);
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use(express.json({ limit: "12mb" }));
app.use(express.urlencoded({ extended: true, limit: "12mb" }));

// Security: Remove X-Powered-By header
app.disable("x-powered-by");

// Request logging (sanitized)
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
    };
    if (res.statusCode >= 400) {
      console.warn("[HTTP]", JSON.stringify(logData));
    }
  });
  next();
});

let schemaReadyPromise = null;
async function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = initSchema().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

app.use(async (req, res, next) => {
  if (req.path === "/api/health") return next();
  try {
    await ensureSchema();
    next();
  } catch (e) {
    console.error("Schema init error:", e.message);
    res.status(503).json({ error: "Database unavailable" });
  }
});

// ── Helpers ──
function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

function normalizeEmail(raw) {
  const v = String(raw || "").trim().toLowerCase();
  return v || null;
}

function sanitizeInput(str, maxLen = 1000) {
  if (typeof str !== "string") return "";
  return str.trim().slice(0, maxLen).replace(/[<>]/g, "");
}

function safeUser(row) {
  if (!row) return null;
  let settings = {};
  try {
    settings = row.settings_json ? JSON.parse(row.settings_json) : {};
  } catch {
    settings = {};
  }
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    village: row.village || "",
    state: row.state || "",
    location: row.location || "nashik",
    language: row.language || "en",
    settings,
    createdAt: row.created_at,
  };
}

async function signUserToken(user) {
  return new SignJWT({ sub: user.id, tv: Number(user.token_version || 1) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(new TextEncoder().encode(JWT_SECRET));
}

async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required" });
  let payload;
  try {
    ({ payload } = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET)));
  } catch {
    return res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
  }
  const account = await one("SELECT token_version FROM users WHERE id = $1", [payload.sub]);
  if (!account || Number(account.token_version || 0) !== Number(payload.tv || 0)) {
    return res.status(401).json({ error: "Session revoked. Please sign in again." });
  }
  req.user = payload;
  return next();
}

async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();
  let payload;
  try {
    ({ payload } = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET)));
  } catch {
    return next();
  }
  const account = await one("SELECT token_version FROM users WHERE id = $1", [payload.sub]);
  if (account && Number(account.token_version || 0) === Number(payload.tv || 0)) req.user = payload;
  return next();
}

// Validation schemas
const registerSchema = z.object({
  name: z.string().min(2).max(100).regex(/^[a-zA-Z\s\u0900-\u097F]+$/),
  phone: z
    .string()
    .regex(/^[+\d\s()-]+$/)
    .transform(normalizePhone)
    .pipe(z.string().regex(/^[6-9]\d{9}$/)),
  email: z.string().email().optional().or(z.literal("")),
  password: z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  village: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  location: z.string().max(100).optional(),
  language: z.enum(["en", "hi", "mr"]).optional(),
  legalAccepted: z.literal(true),
  legalNoticeVersion: z.literal(LEGAL_NOTICE_VERSION),
  adultConfirmed: z.literal(true),
});

const loginSchema = z.object({
  identifier: z.string().min(3).max(100),
  password: z.string().min(1).max(128),
});

const cropSchema = z.object({
  name: z.string().min(1).max(100),
  variety: z.string().max(100).optional(),
  fieldName: z.string().max(100).optional(),
  area: z.number().positive().max(10000).optional(),
  areaUnit: z.enum(["acre", "hectare"]).optional(),
  sowingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expectedHarvestDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  irrigationType: z.string().max(50).optional(),
  stage: z.string().max(50).optional(),
  healthScore: z.number().min(0).max(100).optional(),
  status: z.string().max(50).optional(),
  notes: z.string().max(1000).optional(),
  autoTasks: z.boolean().optional(),
});

const expenseSchema = z.object({
  cropId: z.string().uuid().optional(),
  cropName: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
  itemName: z.string().min(1).max(100),
  quantity: z.string().max(50).optional(),
  amount: z.number().positive().max(1e9),
  vendor: z.string().max(100).optional(),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().max(1000).optional(),
});

const communityPostSchema = z.object({
  content: z.string().min(1).max(5000),
  tags: z.array(z.string().max(50)).max(10).optional(),
  publicPostAcknowledged: z.literal(true),
}).strict();

const chatSchema = z.object({
  message: z.string().trim().min(1).max(4000),
  conversationId: z.string().uuid().nullable().optional(),
  lang: z.enum(["en", "hi", "mr"]).optional(),
}).strict();

const cropDoctorSchema = z.object({
  crop: z.string().max(100).optional(),
  imageBase64: z.string().min(1).max(7 * 1024 * 1024),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
}).strict();

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  village: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  location: z.string().max(100).optional(),
  language: z.enum(["en", "hi", "mr"]).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
}).strict();

const taskSchema = z.object({
  cropId: z.string().uuid().optional(),
  cropName: z.string().max(100).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  taskType: z.string().max(50).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  priority: z.string().max(20).optional(),
  repeatFreq: z.string().max(50).optional(),
}).refine((task) => task.title || task.cropName, {
  message: "Task title or crop is required",
});

const taskUpdateSchema = z.object({ done: z.boolean() }).strict();
const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
}).strict();

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.flatten().fieldErrors,
      });
    }
    req.body = result.data;
    next();
  };
}

// ── Health ──
app.get("/api/health", async (_req, res) => {
  try {
    const dbStatus = await ping();
    res.json({ ok: true, db: dbStatus.client, postgres: isPostgres });
  } catch (e) {
    res.status(503).json({ ok: false, error: "Database unavailable" });
  }
});

// ═══════════════════════════════════════════════════════════════════════
// AUTH & PROFILE
// ═══════════════════════════════════════════════════════════════════════
app.post("/api/auth/register", validate(registerSchema), async (req, res) => {
  try {
    const { name, phone, email, password, village, state, location, language } = req.body;
    const cleanName = sanitizeInput(name);
    const cleanPhone = sanitizeInput(phone);
    const normPhone = normalizePhone(cleanPhone);
    const cleanEmail = email ? sanitizeInput(normalizeEmail(email)) : null;

    if (!cleanName) return res.status(400).json({ error: "Full name is required" });
    if (!normPhone || normPhone.length < 10) return res.status(400).json({ error: "Valid 10-digit phone number is required" });
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters with uppercase, lowercase, number, and special character" });
    }

    const phoneConflict = await one("SELECT id FROM users WHERE phone = $1", [normPhone]);
    if (phoneConflict) return res.status(409).json({ error: "This phone number is already registered" });

    if (cleanEmail) {
      const emailConflict = await one("SELECT id FROM users WHERE email = $1", [cleanEmail]);
      if (emailConflict) return res.status(409).json({ error: "This email address is already registered" });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const hash = await bcrypt.hash(String(password), BCRYPT_COST);

    await run(
      `INSERT INTO users (id, name, phone, email, password_hash, role, village, state, location, language, settings_json, created_at, legal_notice_version, legal_notice_accepted_at, adult_confirmation_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        id,
        cleanName,
        cleanPhone,
        cleanEmail,
        hash,
        "farmer",
        sanitizeInput(village || ""),
        sanitizeInput(state || ""),
        location || "nashik",
        language || "en",
        "{}",
        now,
        LEGAL_NOTICE_VERSION,
        now,
        now,
      ]
    );

    // Welcome notification
    await run(
      `INSERT INTO notifications (id, user_id, category, severity, title_en, title_hi, body_en, body_hi, time_en, time_hi, group_tag, action_label_en, action_label_hi, action_to, read, removed, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 0, 0, $15)`,
      [
        crypto.randomUUID(),
        id,
        "system",
        "success",
        `Welcome to Kisan Care, ${cleanName}!`,
        `किसान केयर में स्वागत है, ${cleanName}!`,
        "Start by adding your active crops in My Crops to receive tailored growth tracking, task reminders, and weather alerts.",
        "अपनी सक्रिय फसलें 'मेरी फसलें' में जोड़ें और वृद्धि ट्रैकिंग, काम की याद व मौसम चेतावनी पाएँ।",
        "Just now",
        "अभी",
        "today",
        "Add your crops",
        "फसल जोड़ें",
        "/crops",
        now,
      ]
    );

    const created = await one("SELECT * FROM users WHERE id = $1", [id]);
    const user = safeUser(created);
    const token = await signUserToken(created);
    return res.status(201).json({ token, user });
  } catch (e) {
    console.error("Register error:", e);
    if (e?.code === "23505" || e?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      const constraint = String(e.constraint || e.message || "").toLowerCase();
      return res.status(409).json({
        error: constraint.includes("email") ? "This email address is already registered" : "This phone number is already registered",
      });
    }
    return res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", loginLimiter, validate(loginSchema), async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const rawId = sanitizeInput(identifier);
    if (!rawId || !password) {
      return res.status(400).json({ error: "Email or phone and password are required" });
    }

    const emailCandidate = rawId.includes("@") ? rawId.toLowerCase() : null;
    const phoneCandidate = normalizePhone(rawId);

    let userRow = null;
    if (emailCandidate) {
      userRow = await one("SELECT * FROM users WHERE email = $1", [emailCandidate]);
    }
    if (!userRow && phoneCandidate) {
      const phoneVariants = [...new Set([rawId, phoneCandidate, "+91" + phoneCandidate])];
      const candidates = await Promise.all(
        phoneVariants.map((candidate) => one("SELECT * FROM users WHERE phone = $1", [candidate]))
      );
      userRow = candidates.find(Boolean) || null;
    }

    if (!userRow) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(String(password), userRow.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = safeUser(userRow);
    const token = await signUserToken(userRow);
    return res.json({ token, user });
  } catch (e) {
    console.error("Login error:", e);
    return res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/auth/me", auth, async (req, res) => {
  try {
    const row = await one("SELECT * FROM users WHERE id = $1", [req.user.sub]);
    if (!row) return res.status(404).json({ error: "Account not found" });
    return res.json({ user: safeUser(row) });
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
});

app.put("/api/auth/profile", auth, validate(profileSchema), async (req, res) => {
  try {
    const existing = await one("SELECT * FROM users WHERE id = $1", [req.user.sub]);
    if (!existing) return res.status(404).json({ error: "Account not found" });

    const body = req.body || {};
    const name = body.name !== undefined ? sanitizeInput(body.name) || existing.name : existing.name;
    const phone = body.phone !== undefined ? sanitizeInput(body.phone) || existing.phone : existing.phone;
    const village = body.village !== undefined ? sanitizeInput(body.village) : existing.village;
    const state = body.state !== undefined ? sanitizeInput(body.state) : existing.state;
    const location = body.location !== undefined ? sanitizeInput(body.location) : existing.location;
    const language = body.language !== undefined ? sanitizeInput(body.language) : existing.language;

    let currentSettings = {};
    try {
      currentSettings = existing.settings_json ? JSON.parse(existing.settings_json) : {};
    } catch {
      currentSettings = {};
    }
    const nextSettings =
      body.settings && typeof body.settings === "object"
        ? JSON.stringify({ ...currentSettings, ...body.settings })
        : existing.settings_json;

    await run(
      `UPDATE users SET name = $1, phone = $2, village = $3, state = $4, location = $5, language = $6, settings_json = $7 WHERE id = $8`,
      [name, phone, village, state, location, language, nextSettings, req.user.sub]
    );

    const updated = await one("SELECT * FROM users WHERE id = $1", [req.user.sub]);
    return res.json({ user: safeUser(updated) });
  } catch (e) {
    return res.status(500).json({ error: "Failed to update profile" });
  }
});

app.post("/api/auth/change-password", auth, async (req, res) => {
  try {
    const parsed = passwordChangeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Password must be 8–128 characters with uppercase, lowercase, a number, and a special character (@$!%*?&)" });
    }
    const { currentPassword, newPassword } = parsed.data;

    const existing = await one("SELECT * FROM users WHERE id = $1", [req.user.sub]);
    if (!existing) return res.status(404).json({ error: "Account not found" });

    const ok = await bcrypt.compare(String(currentPassword), existing.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const hash = await bcrypt.hash(String(newPassword), BCRYPT_COST);
    await run(
      "UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2",
      [hash, req.user.sub]
    );

    return res.json({ ok: true, message: "Password changed, please sign in again" });
  } catch (e) {
    console.error("Change password error:", e);
    return res.status(500).json({ error: "Failed to change password" });
  }
});

app.post("/api/auth/logout", auth, async (req, res) => {
  try {
    await run("UPDATE users SET token_version = token_version + 1 WHERE id = $1", [req.user.sub]);
    return res.json({ ok: true, message: "Logged out successfully" });
  } catch (e) {
    return res.status(500).json({ error: "Logout failed" });
  }
});

/* Delete the account and app records the user created. */
app.delete("/api/auth/account", auth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const existing = await one("SELECT id FROM users WHERE id = $1", [userId]);
    if (!existing) return res.status(404).json({ error: "Account not found" });

    const ownedTables = [
      "crops",
      "crop_tasks",
      "expenses",
      "notifications",
      "soil_reports",
      "soil_bookings",
      "scan_history",
      "community_likes",
      "community_comments",
      "ai_messages",
      "ai_conversations",
      "support_tickets",
    ];
    for (const table of ownedTables) {
      try {
        await run(`DELETE FROM ${table} WHERE user_id = $1`, [userId]);
      } catch (e) {
        if (!/no such column|undefined table|does not exist/i.test(e.message)) throw e;
      }
    }
    await run(
      "DELETE FROM community_comments WHERE post_id IN (SELECT id FROM community_posts WHERE user_id = $1)",
      [userId]
    );
    await run(
      "DELETE FROM community_likes WHERE post_id IN (SELECT id FROM community_posts WHERE user_id = $1)",
      [userId]
    );
    await run("DELETE FROM community_posts WHERE user_id = $1", [userId]);
    await run("DELETE FROM users WHERE id = $1", [userId]);

    return res.json({ ok: true, deleted: true });
  } catch (e) {
    console.error("Account delete error:", e);
    return res.status(500).json({ error: "Could not delete account" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// DASHBOARD SUMMARY
// ═══════════════════════════════════════════════════════════════════════
app.get("/api/dashboard/summary", auth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const [crops, tasks, soilReports, expenses, notifs] = await Promise.all([
      all("SELECT * FROM crops WHERE user_id = $1 ORDER BY created_at DESC", [userId]),
      all("SELECT * FROM crop_tasks WHERE user_id = $1 ORDER BY done ASC, created_at DESC", [userId]),
      all("SELECT * FROM soil_reports WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1", [userId]),
      all("SELECT amount, expense_date FROM expenses WHERE user_id = $1", [userId]),
      all("SELECT id, read FROM notifications WHERE user_id = $1 AND removed = 0", [userId]),
    ]);

    const totalAreaAcres = crops.reduce((acc, c) => {
      const a = Number(c.area || 0);
      return acc + (c.area_unit === "hectare" ? a * 2.471 : a);
    }, 0);

    const nowMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = expenses
      .filter((e) => String(e.expense_date || "").startsWith(nowMonth))
      .reduce((acc, e) => acc + Number(e.amount || 0), 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);

    const latestSoil = soilReports[0] || null;
    const pendingTasks = tasks.filter((t) => !t.done);

    return res.json({
      activeCropsCount: crops.length,
      pendingTasksCount: pendingTasks.length,
      totalAreaAcres: Math.round(totalAreaAcres * 10) / 10,
      latestSoilScore: latestSoil ? Number(latestSoil.health_score) : null,
      latestSoilStatus: latestSoil ? latestSoil.status : null,
      monthlyExpenses: Math.round(monthlyExpenses),
      totalExpenses: Math.round(totalExpenses),
      unreadNotificationsCount: notifs.filter((n) => !n.read).length,
      crops: crops.slice(0, 8),
      tasks: tasks.slice(0, 6),
    });
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch dashboard summary" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// MY CROPS
// ════════════════════════════════════════════════════════════════════════
function computeCropTimeline(sowingDateStr, cropName) {
  const durations = {
    rice: 130, wheat: 125, maize: 105, soybean: 100, cotton: 165,
    sugarcane: 330, tomato: 95, onion: 115, potato: 100, chilli: 120,
    groundnut: 115, mustard: 110,
  };
  const key = String(cropName || "").toLowerCase();
  const totalDays = Object.entries(durations).find(([k]) => key.includes(k))?.[1] || 110;
  const sown = new Date(sowingDateStr);
  if (Number.isNaN(sown.getTime())) {
    return { stage: "Vegetative", expectedHarvestDate: null };
  }
  const harvest = new Date(sown.getTime() + totalDays * 86400000);
  const daysElapsed = Math.max(0, Math.floor((Date.now() - sown.getTime()) / 86400000));
  const pct = daysElapsed / totalDays;
  let stage = "Seedling";
  if (pct >= 0.85) stage = "Harvest Ready";
  else if (pct >= 0.65) stage = "Maturity / Grain Filling";
  else if (pct >= 0.4) stage = "Flowering";
  else if (pct >= 0.15) stage = "Vegetative";

  return { stage, expectedHarvestDate: harvest.toISOString().slice(0, 10) };
}

app.get("/api/crops", auth, async (req, res) => {
  try {
    const rows = await all("SELECT * FROM crops WHERE user_id = $1 ORDER BY created_at DESC", [req.user.sub]);
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch crops" });
  }
});

app.post("/api/crops", auth, validate(cropSchema), async (req, res) => {
  try {
    const { name, variety, fieldName, area, areaUnit, sowingDate, expectedHarvestDate, irrigationType, stage, healthScore, status, notes, autoTasks } = req.body;
    if (!name || !sowingDate) {
      return res.status(400).json({ error: "Crop name and sowing date are required" });
    }
    const computed = computeCropTimeline(sowingDate, name);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      `INSERT INTO crops (id, user_id, name, variety, field_name, area, area_unit, sowing_date, expected_harvest_date, irrigation_type, stage, health_score, status, notes, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        id,
        req.user.sub,
        sanitizeInput(name),
        sanitizeInput(variety || ""),
        sanitizeInput(fieldName || "Main Field"),
        Number(area || 1),
        areaUnit === "hectare" ? "hectare" : "acre",
        sowingDate,
        expectedHarvestDate || computed.expectedHarvestDate,
        sanitizeInput(irrigationType || "Drip"),
        sanitizeInput(stage || computed.stage),
        Math.max(10, Math.min(100, Number(healthScore ?? 88))),
        sanitizeInput(status || "Healthy"),
        sanitizeInput(notes || ""),
        now,
        now,
      ]
    );

    if (autoTasks !== false) {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      await run(
        `INSERT INTO crop_tasks (id, user_id, crop_id, crop_name, title, task_type, due_date, priority, repeat_freq, done, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0, $10)`,
        [
          crypto.randomUUID(),
          req.user.sub,
          id,
          sanitizeInput(name),
          `Inspect moisture & irrigation for ${sanitizeInput(name)}`,
          "Watering",
          tomorrow,
          "High",
          "Weekly",
          now,
        ]
      );
    }

    const created = await one("SELECT * FROM crops WHERE id = $1", [id]);
    return res.status(201).json(created);
  } catch (e) {
    return res.status(500).json({ error: "Failed to create crop" });
  }
});

app.patch("/api/crops/:id", auth, async (req, res) => {
  try {
    const existing = await one("SELECT * FROM crops WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    if (!existing) return res.status(404).json({ error: "Crop not found" });

    const b = req.body || {};
    const now = new Date().toISOString();
    await run(
      `UPDATE crops SET variety = $1, field_name = $2, area = $3, area_unit = $4, irrigation_type = $5, stage = $6, health_score = $7, status = $8, notes = $9, updated_at = $10 WHERE id = $11 AND user_id = $12`,
      [
        b.variety !== undefined ? sanitizeInput(b.variety) : existing.variety,
        b.fieldName !== undefined ? sanitizeInput(b.fieldName) : existing.field_name,
        b.area !== undefined ? Number(b.area) : existing.area,
        b.areaUnit !== undefined ? sanitizeInput(b.areaUnit) : existing.area_unit,
        b.irrigationType !== undefined ? sanitizeInput(b.irrigationType) : existing.irrigation_type,
        b.stage !== undefined ? sanitizeInput(b.stage) : existing.stage,
        b.healthScore !== undefined ? Math.max(0, Math.min(100, Number(b.healthScore))) : existing.health_score,
        b.status !== undefined ? sanitizeInput(b.status) : existing.status,
        b.notes !== undefined ? sanitizeInput(b.notes) : existing.notes,
        now,
        req.params.id,
        req.user.sub,
      ]
    );
    const updated = await one("SELECT * FROM crops WHERE id = $1", [req.params.id]);
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ error: "Failed to update crop" });
  }
});

app.delete("/api/crops/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM crop_tasks WHERE crop_id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    await run("DELETE FROM crops WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete crop" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// CROP TASKS / CALENDAR REMINDERS
// ════════════════════════════════════════════════════════════════════════
app.get("/api/tasks", auth, async (req, res) => {
  try {
    const rows = await all("SELECT * FROM crop_tasks WHERE user_id = $1 ORDER BY done ASC, created_at DESC", [req.user.sub]);
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

app.post("/api/tasks", auth, validate(taskSchema), async (req, res) => {
  try {
    const { cropId, cropName, title, taskType, dueDate, priority, repeatFreq } = req.body;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      `INSERT INTO crop_tasks (id, user_id, crop_id, crop_name, title, task_type, due_date, priority, repeat_freq, done, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0, $10)`,
      [
        id,
        req.user.sub,
        cropId || null,
        sanitizeInput(cropName || "General"),
        sanitizeInput(title || `${taskType || "Task"} for ${cropName}`),
        sanitizeInput(taskType || "Watering"),
        dueDate || new Date().toISOString().slice(0, 10),
        sanitizeInput(priority || "Medium"),
        sanitizeInput(repeatFreq || "One-time"),
        now,
      ]
    );
    const created = await one("SELECT * FROM crop_tasks WHERE id = $1", [id]);
    return res.status(201).json(created);
  } catch (e) {
    return res.status(500).json({ error: "Failed to create task" });
  }
});

app.patch("/api/tasks/:id", auth, validate(taskUpdateSchema), async (req, res) => {
  try {
    const existing = await one("SELECT * FROM crop_tasks WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    if (!existing) return res.status(404).json({ error: "Task not found" });
    const done = req.body.done ? 1 : 0;
    await run("UPDATE crop_tasks SET done = $1 WHERE id = $2 AND user_id = $3", [done, req.params.id, req.user.sub]);
    const updated = await one("SELECT * FROM crop_tasks WHERE id = $1", [req.params.id]);
    return res.json(updated);
  } catch (e) {
    return res.status(500).json({ error: "Failed to update task" });
  }
});

app.delete("/api/tasks/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM crop_tasks WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete task" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// EXPENSES / FARM INPUT LOG
// ════════════════════════════════════════════════════════════════════════
app.get("/api/expenses", auth, async (req, res) => {
  try {
    const rows = await all("SELECT * FROM expenses WHERE user_id = $1 ORDER BY expense_date DESC, created_at DESC", [req.user.sub]);
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch expenses" });
  }
});

app.post("/api/expenses", auth, validate(expenseSchema), async (req, res) => {
  try {
    const { cropId, cropName, category, itemName, quantity, amount, vendor, expenseDate, notes } = req.body;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      `INSERT INTO expenses (id, user_id, crop_id, crop_name, category, item_name, quantity, amount, vendor, expense_date, notes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        id,
        req.user.sub,
        cropId || null,
        sanitizeInput(cropName || ""),
        sanitizeInput(category || "Seeds"),
        sanitizeInput(itemName),
        sanitizeInput(quantity || ""),
        Number(amount),
        sanitizeInput(vendor || ""),
        expenseDate || now.slice(0, 10),
        sanitizeInput(notes || ""),
        now,
      ]
    );
    const created = await one("SELECT * FROM expenses WHERE id = $1", [id]);
    return res.status(201).json(created);
  } catch (e) {
    return res.status(500).json({ error: "Failed to create expense" });
  }
});

app.delete("/api/expenses/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM expenses WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete expense" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// WEATHER — Visual Crossing forecasts, GPS coords, and location search
// ════════════════════════════════════════════════════════════════════════
app.get("/api/weather/search", async (req, res) => {
  try {
    const q = sanitizeInput(req.query.q || "", 100);
    if (q.length < 2) return res.json([]);
    const results = await searchLocations(q);
    return res.json(results);
  } catch (e) {
    return res.status(500).json({ error: "Failed to search locations" });
  }
});

/* Exact place name from GPS coordinates (works offline from browser CORS limits). */
app.get("/api/weather/geocode", async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.status(400).json({ error: "Valid lat and lon query params required" });
    }
    const place = await reverseGeocode(lat, lon);
    return res.json(place);
  } catch (e) {
    return res.status(500).json({ error: "Failed to geocode location" });
  }
});

app.get("/api/weather/coords", async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
      return res.status(400).json({ error: "Valid lat and lon query params required" });
    }
    const cityName = sanitizeInput(req.query.name || "My Location", 100);
    const region = sanitizeInput(req.query.region || "GPS Coordinates", 100);
    const result = await fetchWeatherByCoords(lat, lon, "gps", cityName, region);
    return res.json(result);
  } catch (e) {
    if (e?.name === "WeatherProviderError") {
      return res.status(503).json({
        error: "Weather service is temporarily rate-limited. Please try again later.",
        code: "WEATHER_PROVIDER_RATE_LIMITED",
        retryAt: e.retryAt ? new Date(e.retryAt).toISOString() : null,
      });
    }
    return res.status(500).json({ error: "Failed to fetch weather" });
  }
});

app.get("/api/weather/:locationId", async (req, res) => {
  try {
    const locationId = sanitizeInput(req.params.locationId, 50);
    const result = await fetchWeatherForLocationId(locationId);
    return res.json(result);
  } catch (e) {
    console.error(
      "[weather] location forecast failed:",
      e?.name || "Error",
      String(e?.message || "Unknown error").slice(0, 240)
    );
    if (e?.name === "WeatherProviderError") {
      return res.status(503).json({
        error: "Weather service is temporarily rate-limited. Please try again later.",
        code: "WEATHER_PROVIDER_RATE_LIMITED",
        retryAt: e.retryAt ? new Date(e.retryAt).toISOString() : null,
      });
    }
    return res.status(500).json({ error: "Failed to fetch weather" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// MANDI PRICES
// ═══════════════════════════════════════════════════════════════════════
app.get("/api/mandi", async (_req, res) => {
  try {
    const items = await getMandiPrices();
    return res.json(items);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch mandi prices" });
  }
});

app.post("/api/mandi/sync", auth, async (_req, res) => {
  try {
    const synced = await syncFromDataGovIfConfigured();
    const items = await getMandiPrices();
    return res.json({ synced, count: items.length, items });
  } catch (e) {
    return res.status(500).json({ error: "Failed to sync mandi prices" });
  }
});

app.post("/api/mandi/report", auth, async (req, res) => {
  try {
    const { crop, category, market, state, pricePerQuintal } = req.body || {};
    if (!crop || !market || !pricePerQuintal) {
      return res.status(400).json({ error: "Crop, market and price are required" });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const price = Number(pricePerQuintal);
    await run(
      `INSERT INTO mandi_prices (id, crop, category, market, state, price_per_quintal, change_percent, is_up, best_mandi, best_price, history_json, source, last_updated, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 0, 1, $7, $8, $9, $10, $11, $12)`,
      [
        id,
        sanitizeInput(crop),
        sanitizeInput(category || "Vegetables"),
        sanitizeInput(market),
        sanitizeInput(state || "Maharashtra"),
        price,
        sanitizeInput(market),
        price,
        JSON.stringify([price]),
        "Farmer Report",
        now,
        now,
      ]
    );
    return res.status(201).json({ ok: true, id });
  } catch (e) {
    return res.status(500).json({ error: "Failed to report mandi price" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS (Persisted per user + Live Weather Alert Sync)
// ════════════════════════════════════════════════════════════════════════
function formatNotifRow(r) {
  return {
    id: r.id,
    category: r.category,
    severity: r.severity,
    title: { en: r.title_en, hi: r.title_hi },
    body: { en: r.body_en, hi: r.body_hi },
    time: { en: r.time_en, hi: r.time_hi },
    group: r.group_tag,
    action: r.action_to ? { label: { en: r.action_label_en || "View", hi: r.action_label_hi || "देखें" }, to: r.action_to } : undefined,
    read: Boolean(r.read),
    createdAt: r.created_at,
  };
}

app.get("/api/notifications", auth, async (req, res) => {
  try {
    const rows = await all(
      `SELECT * FROM notifications WHERE user_id = $1 AND removed = 0 ORDER BY created_at DESC LIMIT 50`,
      [req.user.sub]
    );
    return res.json(rows.map(formatNotifRow));
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

app.post("/api/notifications/sync-weather", auth, async (req, res) => {
  try {
    const user = await one("SELECT location, settings_json FROM users WHERE id = $1", [req.user.sub]);
    let settings = {};
    try {
      settings = user?.settings_json ? JSON.parse(user.settings_json) : {};
    } catch {
      settings = {};
    }
    const notifPrefs = settings.notifications || {};
    const rainThreshold = Number(notifPrefs.heavyRainMm ?? 20);
    const heatThreshold = Number(notifPrefs.heatTempC ?? 40);
    const windThreshold = Number(notifPrefs.windKmh ?? 35);

    const weather = await fetchWeatherForLocationId(user?.location || "nashik");
    const todayPrefix = new Date().toISOString().slice(0, 10);
    const existingToday = await all(
      `SELECT title_en FROM notifications WHERE user_id = $1 AND created_at LIKE $2`,
      [req.user.sub, `${todayPrefix}%`]
    );
    const existingTitles = new Set(existingToday.map((r) => r.title_en));
    const now = new Date().toISOString();
    let added = 0;

    const addAlert = async (category, severity, titleEn, titleHi, bodyEn, bodyHi, actionLabelEn, actionLabelHi, actionTo) => {
      if (existingTitles.has(titleEn)) return;
      existingTitles.add(titleEn);
      added++;
      await run(
        `INSERT INTO notifications (id, user_id, category, severity, title_en, title_hi, body_en, body_hi, time_en, time_hi, group_tag, action_label_en, action_label_hi, action_to, read, removed, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Today', 'आज', 'today', $9, $10, $11, 0, 0, $12)`,
        [crypto.randomUUID(), req.user.sub, category, severity, titleEn, titleHi, bodyEn, bodyHi, actionLabelEn, actionLabelHi, actionTo, now]
      );
    };

    const maxRain = Math.max(...weather.daily.map((d) => d.rainMm || 0), 0);
    if (maxRain >= rainThreshold) {
      await addAlert(
        "weather",
        "critical",
        `Heavy rain alert (${maxRain} mm)`,
        `भारी बारिश चेतावनी (${maxRain} मिमी)`,
        `Up to ${maxRain} mm rain is forecast for ${weather.city.en}. Clear field drainage and postpone spraying.`,
        `${weather.city.hi} में ${maxRain} मिमी तक बारिश संभावित है। खेत की नाली साफ़ करें और छिड़काव टालें।`,
        "Open weather",
        "मौसम देखें",
        "/weather"
      );
    }

    const maxHeat = Math.max(...weather.daily.map((d) => d.high || 0), 0);
    if (maxHeat >= heatThreshold) {
      await addAlert(
        "weather",
        "warning",
        `Heat advisory (${maxHeat}°C)`,
        `गर्मी चेतावनी (${maxHeat}°C)`,
        `Daytime temperatures in ${weather.city.en} may reach ${maxHeat}°C. Irrigate in early morning or evening.`,
        `${weather.city.hi} में तापमान ${maxHeat}°C तक जा सकता है। सुबह या शाम को सिंचाई करें।`,
        "Open weather",
        "मौसम देखें",
        "/weather"
      );
    }

    const maxWind = Math.max(...weather.daily.map((d) => d.windSpeed || 0), 0);
    if (maxWind >= windThreshold) {
      await addAlert(
        "weather",
        "warning",
        `Strong wind alert (${maxWind} km/h)`,
        `तेज़ हवा चेतावनी (${maxWind} किमी/घंटा)`,
        `Winds up to ${maxWind} km/h forecast. Avoid pesticide spraying during gusty hours.`,
        `${maxWind} किमी/घंटा तक हवा चल सकती है। तेज़ हवा में दवा छिड़काव न करें।`,
        "Open weather",
        "मौसम देखें",
        "/weather"
      );
    }

    if (weather.current.humidity >= 80 && weather.current.temperature >= 20 && weather.current.temperature <= 32) {
      await addAlert(
        "crop",
        "warning",
        "High humidity — fungal watch",
        "ज़्यादा नमी — फफूंदी निगरानी",
        `Humidity is ${weather.current.humidity}% at ${weather.current.temperature}°C. Inspect leaves early for blight or rust.`,
        `नमी ${weather.current.humidity}% और तापमान ${weather.current.temperature}°C है। सुबह पत्तियों की जाँच करें।`,
        "Open Crop Doctor",
        "फसल डॉक्टर खोलें",
        "/crop-doctor"
      );
    }

    return res.json({ synced: true, added });
  } catch (e) {
    return res.status(500).json({ error: "Failed to sync weather notifications" });
  }
});

app.post("/api/notifications/:id/read", auth, async (req, res) => {
  try {
    await run("UPDATE notifications SET read = 1 WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to mark notification as read" });
  }
});

app.post("/api/notifications/:id/unread", auth, async (req, res) => {
  try {
    await run("UPDATE notifications SET read = 0 WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to mark notification as unread" });
  }
});

app.post("/api/notifications/read-all", auth, async (req, res) => {
  try {
    await run("UPDATE notifications SET read = 1 WHERE user_id = $1 AND removed = 0", [req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to mark all notifications as read" });
  }
});

app.delete("/api/notifications/read", auth, async (req, res) => {
  try {
    await run("UPDATE notifications SET removed = 1 WHERE user_id = $1 AND read = 1", [req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete read notifications" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// CROP DOCTOR — Real Gemini Vision Disease Diagnosis
// ═══════════════════════════════════════════════════════════════════════
app.post("/api/crop-doctor/diagnose", auth, validate(cropDoctorSchema), aiLimiter, async (req, res) => {
  try {
    const { crop, imageBase64, mimeType } = req.body;
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured on server." });
    }

    const cleanBase64 = String(imageBase64).replace(/^data:[^;]+;base64,/, "");
    const imageBytes = Buffer.from(cleanBase64, "base64");
    if (
      !cleanBase64 ||
      imageBytes.length > 5 * 1024 * 1024 ||
      imageBytes.toString("base64").replace(/=+$/, "") !== cleanBase64.replace(/=+$/, "")
    ) {
      return res.status(400).json({ error: "Image too large (max 5MB)" });
    }

    const prompt = `You are an expert Indian plant pathologist & agronomist.
Analyse the uploaded plant/leaf image${crop ? ` (farmer indicated crop: ${crop})` : ""}.
If the image is NOT a plant/crop/leaf, set "isPlant": false and explain politely in disease.en/hi.
Otherwise identify the most likely crop, disease/pest/deficiency (or "Healthy Crop" if healthy), scientific name, confidence (50-98), severity ("low" | "medium" | "high"), symptoms, 3-4 actionable treatment steps, chemical option (with India-available formulation & safe dosage), organic option, 3 things to avoid, and follow-up check.

Return STRICT JSON ONLY (no markdown code fences) matching this exact schema:
{
  "isPlant": true,
  "crop": { "en": "Tomato", "hi": "टमाटर" },
  "disease": { "en": "Early Blight", "hi": "अगेती झुलसा रोग" },
  "scientific": "Alternaria solani",
  "confidence": 87,
  "severity": "medium",
  "severityLabel": { "en": "Early stage · treatable", "hi": "शुरुआती अवस्था · इलाज संभव" },
  "symptoms": [{ "en": "...", "hi": "..." }],
  "steps": [{ "title": { "en": "...", "hi": "..." }, "detail": { "en": "...", "hi": "..." }, "tip": { "en": "...", "hi": "..." } }],
  "chemical": { "name": "...", "dose": { "en": "...", "hi": "..." }, "timing": { "en": "...", "hi": "..." } },
  "organic": { "en": "...", "hi": "..." },
  "donts": [{ "en": "...", "hi": "..." }],
  "followUp": { "en": "...", "hi": "..." }
}`;

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      }
    );

    if (!r.ok) {
      console.error("Gemini Vision upstream status:", r.status);
      const unavailable = r.status === 429 || r.status >= 500;
      return res.status(unavailable ? 503 : 502).json({
        error: unavailable
          ? "Crop diagnosis is temporarily busy. Please try again shortly."
          : "Crop diagnosis service could not process the image.",
      });
    }

    const gData = await r.json();
    const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const diagnosis = {
      id,
      crop: parsed.crop || { en: crop || "Crop", hi: crop || "फसल" },
      disease: parsed.disease || { en: "Unknown", hi: "अज्ञात" },
      scientific: parsed.scientific || "",
      confidence: Number(parsed.confidence || 75),
      severity: ["low", "medium", "high"].includes(parsed.severity) ? parsed.severity : "medium",
      severityLabel: parsed.severityLabel || { en: "Review closely", hi: "ध्यान से देखें" },
      symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      chemical: parsed.chemical || { name: "Consult KVK", dose: { en: "As per label", hi: "लेबल के अनुसार" }, timing: { en: "Morning/Evening", hi: "सुबह/शाम" } },
      organic: parsed.organic || { en: "Neem oil 3 ml/L preventive spray", hi: "नीम तेल 3 मिली/लीटर छिड़काव" },
      donts: Array.isArray(parsed.donts) ? parsed.donts : [],
      followUp: parsed.followUp || { en: "Re-check after 7 days", hi: "7 दिन बाद दोबारा जाँचें" },
      createdAt: now,
    };

    await run(
      `INSERT INTO scan_history (id, user_id, crop, disease_en, disease_hi, scientific, severity, confidence, diagnosis_json, image_url, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        id,
        req.user.sub,
        diagnosis.crop.en,
        diagnosis.disease.en,
        diagnosis.disease.hi,
        diagnosis.scientific,
        diagnosis.severity,
        diagnosis.confidence,
        JSON.stringify(diagnosis),
        null,
        now,
      ]
    );

    return res.json(diagnosis);
  } catch (e) {
    console.error("Crop Doctor error:", e);
    return res.status(500).json({ error: "Failed to diagnose crop" });
  }
});

app.get("/api/crop-doctor/history", auth, async (req, res) => {
  try {
    const rows = await all(
      `SELECT id, crop, disease_en, disease_hi, scientific, severity, confidence, diagnosis_json, created_at
       FROM scan_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [req.user.sub]
    );
    return res.json(
      rows.map((r) => {
        let full = null;
        try {
          full = JSON.parse(r.diagnosis_json);
        } catch {
          full = null;
        }
        return {
          id: r.id,
          crop: r.crop,
          disease: { en: r.disease_en, hi: r.disease_hi },
          scientific: r.scientific,
          severity: r.severity,
          confidence: Number(r.confidence),
          createdAt: r.created_at,
          diagnosis: full,
        };
      })
    );
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch diagnosis history" });
  }
});

app.delete("/api/crop-doctor/history/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM scan_history WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete diagnosis" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// AI KISAN ASSISTANT — Gemini Chat + Persisted History & Usage
// ═══════════════════════════════════════════════════════════════════════
app.get("/api/ai/conversations", auth, async (req, res) => {
  try {
    const conversations = await all(
      "SELECT id, title, created_at, updated_at FROM ai_conversations WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 15",
      [req.user.sub]
    );
    const monthPrefix = new Date().toISOString().slice(0, 7);
    const countRows = await all(
      "SELECT id FROM ai_messages WHERE user_id = $1 AND sender = 'user' AND created_at LIKE $2",
      [req.user.sub, `${monthPrefix}%`]
    );
    return res.json({
      conversations,
      usage: { used: countRows.length, limit: 100 },
    });
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

app.get("/api/ai/conversations/:id/messages", auth, async (req, res) => {
  try {
    const rows = await all(
      "SELECT id, sender, text, created_at FROM ai_messages WHERE conversation_id = $1 AND user_id = $2 ORDER BY created_at ASC",
      [req.params.id, req.user.sub]
    );
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch messages" });
  }
});

app.delete("/api/ai/conversations/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM ai_messages WHERE conversation_id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    await run("DELETE FROM ai_conversations WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete conversation" });
  }
});

app.post("/api/gemini/chat", auth, validate(chatSchema), aiLimiter, async (req, res) => {
  try {
    const { message, conversationId, lang } = req.body;
    if (!GEMINI_API_KEY) return res.status(500).json({ error: "GEMINI_API_KEY not configured" });

    const userId = req.user.sub;
    const now = new Date().toISOString();
    let convId = conversationId;
    let isNewConversation = false;
    let conversationTitle = "";

    if (!convId) {
      convId = crypto.randomUUID();
      conversationTitle = sanitizeInput(message, 60);
      isNewConversation = true;
    } else {
      const ownedConversation = await one(
        "SELECT id FROM ai_conversations WHERE id = $1 AND user_id = $2",
        [convId, userId]
      );
      if (!ownedConversation) return res.status(404).json({ error: "Conversation not found" });
      await run("UPDATE ai_conversations SET updated_at = $1 WHERE id = $2 AND user_id = $3", [now, convId, userId]);
    }

    const [priorMsgs, userRow, userCrops] = await Promise.all([
      all("SELECT sender, text FROM ai_messages WHERE conversation_id = $1 AND user_id = $2 ORDER BY created_at ASC LIMIT 12", [convId, userId]),
      one("SELECT language FROM users WHERE id = $1", [userId]),
      all("SELECT name, stage, area, area_unit, status FROM crops WHERE user_id = $1", [userId]),
    ]);

    const contents = priorMsgs.map((m) => ({
      role: m.sender === "assistant" ? "model" : "user",
      parts: [{ text: m.text }],
    }));
    contents.push({ role: "user", parts: [{ text: sanitizeInput(message) }] });

    const farmContext = [
      userCrops.length ? `Active crops: ${userCrops.map((c) => `${c.name} (${c.stage}, ${c.area} ${c.area_unit}, ${c.status})`).join("; ")}` : "",
      `Preferred language: ${lang || userRow?.language || "en"} (reply in the same language the user writes in: Hindi, Hinglish, or English).`,
    ]
      .filter(Boolean)
      .join("\n");

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [
              {
                text: `You are Kisan Care AI Assistant, a practical, accurate agricultural advisor for Indian farmers. Give clear, concise, actionable guidance with safe dosages and remind farmers to follow product labels.\n${farmContext}`,
              },
            ],
          },
        }),
      }
    );

    if (!r.ok) {
      console.error("Gemini chat upstream status:", r.status);
      const unavailable = r.status === 429 || r.status >= 500;
      return res.status(unavailable ? 503 : 502).json({
        error: unavailable
          ? "AI assistant is temporarily busy. Please try again shortly."
          : "AI assistant could not process the request.",
      });
    }

    const data = await r.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I could not generate a response.";

    if (isNewConversation) {
      await run(
        "INSERT INTO ai_conversations (id, user_id, title, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)",
        [convId, userId, conversationTitle, now, now]
      );
    }

    await run(
      "INSERT INTO ai_messages (id, conversation_id, user_id, sender, text, created_at) VALUES ($1, $2, $3, 'user', $4, $5)",
      [crypto.randomUUID(), convId, userId, sanitizeInput(message), now]
    );
    await run(
      "INSERT INTO ai_messages (id, conversation_id, user_id, sender, text, created_at) VALUES ($1, $2, $3, 'assistant', $4, $5)",
      [crypto.randomUUID(), convId, userId, reply, new Date().toISOString()]
    );

    const monthStart = now.slice(0, 7) + "-01T00:00:00.000Z";
    const usage = await one(
      "SELECT COUNT(*) AS count FROM ai_messages WHERE user_id = $1 AND sender = 'user' AND created_at >= $2",
      [userId, monthStart]
    );

    return res.json({ reply, conversationId: convId, usage: { used: Number(usage?.count || 0), limit: 100 } });
  } catch (e) {
    console.error("Gemini chat error:", e);
    return res.status(500).json({ error: "Failed to get AI response" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// SOIL HEALTH (Reports & Lab Visit Requests)
// ════════════════════════════════════════════════════════════════════════
app.get("/api/soil/reports", auth, async (req, res) => {
  try {
    const rows = await all("SELECT * FROM soil_reports WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20", [req.user.sub]);
    return res.json(
      rows.map((r) => ({
        id: r.id,
        plotName: r.plot_name,
        ph: Number(r.ph),
        nitrogen: Number(r.nitrogen),
        phosphorus: Number(r.phosphorus),
        potassium: Number(r.potassium),
        moisture: Number(r.moisture),
        healthScore: Number(r.health_score),
        status: r.status,
        verdict: r.verdict,
        recommendations: (() => {
          try {
            return JSON.parse(r.recommendations_json || "[]");
          } catch {
            return [];
          }
        })(),
        reportDate: r.report_date,
      }))
    );
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch soil reports" });
  }
});

const soilReportSchema = z.object({
  plotName: z.string().max(100).optional(),
  ph: z.number().min(0).max(14),
  nitrogen: z.number().min(0).max(1000),
  phosphorus: z.number().min(0).max(1000),
  potassium: z.number().min(0).max(1000),
  moisture: z.number().min(0).max(100).optional(),
  reportDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

app.post("/api/soil/reports", auth, validate(soilReportSchema), async (req, res) => {
  try {
    const { plotName, ph, nitrogen, phosphorus, potassium, moisture, reportDate } = req.body;
    const numPh = Number(ph);
    const numN = Number(nitrogen);
    const numP = Number(phosphorus);
    const numK = Number(potassium);
    const numM = Number(moisture ?? 40);

    if (!Number.isFinite(numPh) || !Number.isFinite(numN) || !Number.isFinite(numP) || !Number.isFinite(numK)) {
      return res.status(400).json({ error: "Valid pH, Nitrogen, Phosphorus, and Potassium values are required" });
    }

    const analysis = analyzeSoil({ ph: numPh, nitrogen: numN, phosphorus: numP, potassium: numK, moisture: numM });
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const dateStr = reportDate || now.slice(0, 10);

    await run(
      `INSERT INTO soil_reports (id, user_id, plot_name, ph, nitrogen, phosphorus, potassium, moisture, health_score, status, verdict, recommendations_json, report_date, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        id,
        req.user.sub,
        sanitizeInput(plotName || "Main Field"),
        numPh,
        numN,
        numP,
        numK,
        numM,
        analysis.healthScore,
        analysis.status,
        analysis.verdict,
        JSON.stringify(analysis.recommendations),
        dateStr,
        now,
      ]
    );

    return res.status(201).json({
      id,
      plotName: sanitizeInput(plotName || "Main Field"),
      ph: numPh,
      nitrogen: numN,
      phosphorus: numP,
      potassium: numK,
      moisture: numM,
      healthScore: analysis.healthScore,
      status: analysis.status,
      verdict: analysis.verdict,
      recommendations: analysis.recommendations,
      reportDate: dateStr,
    });
  } catch (e) {
    return res.status(500).json({ error: "Failed to create soil report" });
  }
});

app.delete("/api/soil/reports/:id", auth, async (req, res) => {
  try {
    await run("DELETE FROM soil_reports WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete soil report" });
  }
});

app.get("/api/soil/bookings", auth, async (req, res) => {
  try {
    const rows = await all("SELECT * FROM soil_bookings WHERE user_id = $1 ORDER BY created_at DESC", [req.user.sub]);
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch soil bookings" });
  }
});

const soilBookingSchema = z.object({
  farmerName: z.string().min(2).max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  village: z.string().min(1).max(100),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  labType: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
});

app.post("/api/soil/bookings", auth, validate(soilBookingSchema), async (req, res) => {
  try {
    const { farmerName, phone, village, preferredDate, labType, notes } = req.body;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      `INSERT INTO soil_bookings (id, user_id, farmer_name, phone, village, preferred_date, lab_type, notes, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Requested', $9)`,
      [
        id,
        req.user.sub,
        sanitizeInput(farmerName),
        sanitizeInput(phone),
        sanitizeInput(village),
        preferredDate || now.slice(0, 10),
        sanitizeInput(labType || "KVK / District Soil Testing Lab"),
        sanitizeInput(notes || ""),
        now,
      ]
    );
    const created = await one("SELECT * FROM soil_bookings WHERE id = $1", [id]);
    return res.status(201).json(created);
  } catch (e) {
    return res.status(500).json({ error: "Failed to create soil booking" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// COMMUNITY (Real Farmer Posts, Likes, Comments)
// ════════════════════════════════════════════════════════════════════════
app.get("/api/community/posts", optionalAuth, async (req, res) => {
  try {
    const posts = await all("SELECT * FROM community_posts ORDER BY created_at DESC LIMIT 50");
    let userLikes = new Set();
    if (req.user?.sub) {
      const likes = await all("SELECT post_id FROM community_likes WHERE user_id = $1", [req.user.sub]);
      userLikes = new Set(likes.map((l) => l.post_id));
    }
    return res.json(
      posts.map((p) => ({
        id: p.id,
        author: p.author_name,
        // Older posts may contain village-level locations; do not expose them.
        location: "",
        content: p.content,
        tags: (() => {
          try {
            return JSON.parse(p.tags_json || "[]");
          } catch {
            return [];
          }
        })(),
        likes: Number(p.likes_count || 0),
        comments: Number(p.comments_count || 0),
        likedByMe: userLikes.has(p.id),
        isOwner: req.user?.sub === p.user_id,
        createdAt: p.created_at,
      }))
    );
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch community posts" });
  }
});

app.post("/api/community/posts", auth, validate(communityPostSchema), async (req, res) => {
  try {
    const { content, tags } = req.body;
    const userRow = await one("SELECT name, village, state, location FROM users WHERE id = $1", [req.user.sub]);
    const authorName = userRow?.name || "Farmer";
    const authorLocation = "";
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const cleanTags = Array.isArray(tags) ? tags : [sanitizeInput(tags || "General")];

    await run(
      `INSERT INTO community_posts (id, user_id, author_name, author_location, content, tags_json, likes_count, comments_count, created_at, public_post_acknowledged_at)
       VALUES ($1, $2, $3, $4, $5, $6, 0, 0, $7, $8)`,
      [id, req.user.sub, authorName, authorLocation, sanitizeInput(content), JSON.stringify(cleanTags), now, now]
    );

    return res.status(201).json({
      id,
      author: authorName,
      location: authorLocation,
      content: sanitizeInput(content),
      tags: cleanTags,
      likes: 0,
      comments: 0,
      likedByMe: false,
      isOwner: true,
      createdAt: now,
    });
  } catch (e) {
    return res.status(500).json({ error: "Failed to create post" });
  }
});

app.post("/api/community/posts/:id/like", auth, async (req, res) => {
  try {
    const postId = req.params.id;
    const existing = await one("SELECT post_id FROM community_likes WHERE post_id = $1 AND user_id = $2", [postId, req.user.sub]);
    if (existing) {
      await run("DELETE FROM community_likes WHERE post_id = $1 AND user_id = $2", [postId, req.user.sub]);
      await run("UPDATE community_posts SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END WHERE id = $1", [postId]);
    } else {
      await run("INSERT INTO community_likes (post_id, user_id) VALUES ($1, $2)", [postId, req.user.sub]);
      await run("UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = $1", [postId]);
    }
    const post = await one("SELECT likes_count FROM community_posts WHERE id = $1", [postId]);
    return res.json({ likedByMe: !existing, likes: Number(post?.likes_count || 0) });
  } catch (e) {
    return res.status(500).json({ error: "Failed to like post" });
  }
});

app.get("/api/community/posts/:id/comments", async (req, res) => {
  try {
    const rows = await all(
      "SELECT id, author_name as author, content, created_at as createdAt FROM community_comments WHERE post_id = $1 ORDER BY created_at ASC",
      [req.params.id]
    );
    return res.json(rows);
  } catch (e) {
    return res.status(500).json({ error: "Failed to fetch comments" });
  }
});

const commentSchema = z.object({
  content: z.string().min(1).max(2000),
});

app.post("/api/community/posts/:id/comments", auth, validate(commentSchema), async (req, res) => {
  try {
    const parentPost = await one("SELECT id FROM community_posts WHERE id = $1", [req.params.id]);
    if (!parentPost) return res.status(404).json({ error: "Post not found" });
    const { content } = req.body;
    const userRow = await one("SELECT name FROM users WHERE id = $1", [req.user.sub]);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      "INSERT INTO community_comments (id, post_id, user_id, author_name, content, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
      [id, req.params.id, req.user.sub, userRow?.name || "Farmer", sanitizeInput(content), now]
    );
    await run("UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = $1", [req.params.id]);
    return res.status(201).json({ id, author: userRow?.name || "Farmer", content: sanitizeInput(content), createdAt: now });
  } catch (e) {
    return res.status(500).json({ error: "Failed to add comment" });
  }
});

app.delete("/api/community/posts/:id", auth, async (req, res) => {
  try {
    const ownedPost = await one(
      "SELECT id FROM community_posts WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.sub]
    );
    if (!ownedPost) return res.status(404).json({ error: "Post not found" });
    await run("DELETE FROM community_comments WHERE post_id = $1", [req.params.id]);
    await run("DELETE FROM community_likes WHERE post_id = $1", [req.params.id]);
    await run("DELETE FROM community_posts WHERE id = $1 AND user_id = $2", [req.params.id, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: "Failed to delete post" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// SUPPORT TICKETS
// ════════════════════════════════════════════════════════════════════════
const supportSchema = z.object({
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().min(10).max(5000),
});

app.post("/api/support", optionalAuth, validate(supportSchema), async (req, res) => {
  try {
    const { email, message } = req.body;
    if (!message || !sanitizeInput(message).trim()) {
      return res.status(400).json({ error: "Please enter a message" });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await run(
      "INSERT INTO support_tickets (id, user_id, email, message, status, created_at) VALUES ($1, $2, $3, $4, 'open', $5)",
      [id, req.user?.sub || null, sanitizeInput(email || ""), sanitizeInput(message), now]
    );
    return res.status(201).json({ ok: true, id });
  } catch (e) {
    return res.status(500).json({ error: "Failed to submit support ticket" });
  }
});

// ════════════════════════════════════════════════════════════════════════
// ERROR HANDLING
// ════════════════════════════════════════════════════════════════════════
app.use((err, req, res, next) => {
  if (err?.code === "CORS_ORIGIN_DENIED") {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  console.error("Unhandled error:", err?.message || "Unknown error");
  res.status(500).json({ error: "Internal server error" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Kisan Care API listening on http://localhost:${PORT} (db: ${isPostgres ? "Neon Postgres" : "SQLite dev"})`);
  });
}

module.exports = app;
