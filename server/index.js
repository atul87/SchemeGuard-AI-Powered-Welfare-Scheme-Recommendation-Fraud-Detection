import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { generateGroundedAssistantResponse } from "./services/chatbot.js";
import { evaluateSchemeEligibility, rankSchemesDeterministically } from "./services/eligibility.js";
import { runFraudIntelligencePipeline } from "./services/fraud.js";
import { generateSchemePassport } from "./services/passport.js";
import {
  addFraudCheck,
  addNotification,
  addReport,
  areDemoAccountsEnabled,
  countMatchingReports,
  createUser,
  deleteProfile,
  exportUserData,
  findSchemeById,
  findUserByEmail,
  findUserById,
  getProfile,
  getSchemeVersions,
  initStore,
  isMongoReady,
  listActivities,
  listFraudChecks,
  listNotifications,
  listReports,
  listSchemes,
  logActivity,
  markNotificationsRead,
  notifySchemeRuleUpdate,
  saveScheme,
  saveSchemeWithVersioning,
  updateReportStatus,
  upsertProfile,
  verifyUserPassword,
} from "./store.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1);

const PORT = Number(process.env.API_PORT || process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "schemeguard-dev-secret-change-me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  if (JWT_SECRET === "schemeguard-dev-secret-change-me" || JWT_SECRET.length < 32) {
    throw new Error(
      "[SECURITY] Strong JWT_SECRET (minimum 32 characters) is required in production.",
    );
  }
  if (!process.env.CLIENT_ORIGIN) {
    console.warn(
      "[api] Notice: CLIENT_ORIGIN is not set in production. Cross-origin requests will be rejected by CORS unless CLIENT_ORIGIN is configured.",
    );
  }
  if (!process.env.DEFAULT_ADMIN_EMAIL) {
    console.warn(
      "[api] Notice: DEFAULT_ADMIN_EMAIL is not set in production. New registrations default to standard user role.",
    );
  }
}

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Managed by Vite in dev/SSR
    crossOriginEmbedderPolicy: false,
  }),
);

// Payload parsers
app.use(express.json({ limit: "5mb" }));

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(",").map((item) => item.trim())
      : isProduction
        ? false
        : true,
    credentials: false,
  }),
);

// Rate limiters for security protection
function createRateLimiter({ windowMs, max, message, skip }) {
  return rateLimit({
    windowMs,
    max,
    message: { message },
    standardHeaders: true,
    legacyHeaders: false,
    skip,
  });
}

const apiLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 300,
  message: "Too many API requests. Please slow down and try again shortly.",
  skip: (req) => req.path === "/health",
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many authentication requests. Please try again after 15 minutes.",
});

const fraudLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 40,
  message: "Analysis rate limit reached. Please wait a minute before submitting again.",
});

const chatLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: "Assistant rate limit reached. Please wait a minute before sending more messages.",
});

const reportLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Report submission rate limit reached. Please try again shortly.",
});

const adminLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 120,
  message: "Admin endpoint rate limit reached. Please try again shortly.",
});

app.use("/api", apiLimiter);

// Idempotency Middleware for preventing duplicate critical transactions (scoped by user/IP, method, and route)
const idempotencyCache = new Map();
const IDEMPOTENCY_TTL_MS = 5 * 60 * 1000;
const MAX_IDEMPOTENCY_ENTRIES = 1000;

function pruneIdempotencyCache(now) {
  for (const [entryKey, entry] of idempotencyCache.entries()) {
    if (now - entry.timestamp >= IDEMPOTENCY_TTL_MS) {
      idempotencyCache.delete(entryKey);
    }
  }
  while (idempotencyCache.size >= MAX_IDEMPOTENCY_ENTRIES) {
    const oldestKey = idempotencyCache.keys().next().value;
    if (!oldestKey) break;
    idempotencyCache.delete(oldestKey);
  }
}

function idempotencyMiddleware(req, res, next) {
  const key = req.get("Idempotency-Key");
  if (!key || req.method === "GET") return next();

  const now = Date.now();
  const scope = req.user?.id || req.ip || "anonymous";
  const cacheKey = `${scope}:${req.method}:${req.baseUrl}${req.path}:${key}`;

  const cached = idempotencyCache.get(cacheKey);
  if (cached && now - cached.timestamp < IDEMPOTENCY_TTL_MS) {
    res.setHeader("X-Cache-Lookup", "HIT-IDEMPOTENT");
    return res.status(cached.status).json(cached.body);
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const timestamp = Date.now();
    pruneIdempotencyCache(timestamp);
    idempotencyCache.set(cacheKey, {
      status: res.statusCode || 200,
      body,
      timestamp,
    });
    return originalJson(body);
  };
  next();
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    environment: process.env.NODE_ENV || "development",
    database: isMongoReady() ? "mongodb" : "memory",
    demoAccounts: areDemoAccountsEnabled(),
    service: "SchemeGuard Citizen Welfare & Fraud Intelligence API",
    version: "2.5.0-enterprise",
    timestamp: new Date().toISOString(),
  });
});

// Auth Routes
app.post(
  "/api/auth/register",
  authLimiter,
  idempotencyMiddleware,
  asyncHandler(async (req, res) => {
    const { full_name, name, email, password } = req.body ?? {};
    if (!email || !password || String(password).length < 6) {
      return res.status(400).json({ message: "Email and a 6+ character password are required" });
    }

    const user = await createUser({
      full_name: full_name || name,
      email,
      password,
    });

    await logActivity(user.id, "register", { email: user.email });
    res.status(201).json({ user, token: signToken(user) });
  }),
);

app.post(
  "/api/auth/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};

    const existingUser = await findUserByEmail(email);
    const targetUserId = existingUser ? existingUser.id : "anonymous";

    const user = await verifyUserPassword(email, password);
    if (!user) {
      const activity = await logActivity(targetUserId, "login_failed", {
        email,
        ip: req.ip,
        userAgent: req.get("user-agent") || "",
      });

      if (activity.anomaly && existingUser) {
        await addNotification({
          user_id: existingUser.id,
          title: "Brute-force login warning",
          message: "Multiple failed login attempts detected on your account.",
          kind: "threat",
        });
      }

      return res.status(401).json({ message: "Invalid email or password" });
    }

    const activity = await logActivity(user.id, "login", {
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
    });
    if (activity.anomaly) {
      await addNotification({
        user_id: user.id,
        title: "Suspicious login activity",
        message: "Multiple login events were detected in a short time.",
        kind: "threat",
      });
    }

    res.json({ user, token: signToken(user) });
  }),
);

app.get(
  "/api/auth/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  }),
);

// Profile Routes
app.get(
  "/api/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = await getProfile(req.user.id);
    res.json({ profile });
  }),
);

app.put(
  "/api/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = await upsertProfile(req.user.id, req.body ?? {});
    await logActivity(req.user.id, "profile_update");
    res.json({ profile });
  }),
);

// DPDP Act 2025: Right to Erasure
app.delete(
  "/api/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    await deleteProfile(req.user.id);
    await logActivity(req.user.id, "dpdp_profile_erasure", {
      reason: "Citizen requested profile data erasure under DPDP Act 2025",
    });
    res.json({
      ok: true,
      message: "Demographic profile data successfully erased under DPDP Act 2025.",
    });
  }),
);

// DPDP Act 2025: Right to Data Portability
app.get(
  "/api/profile/export",
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await exportUserData(req.user.id);
    await logActivity(req.user.id, "dpdp_data_export");
    res.json(data);
  }),
);

// Schemes Knowledge Engine Routes
app.get(
  "/api/schemes",
  requireAuth,
  asyncHandler(async (req, res) => {
    const schemes = await listSchemes({ status: req.query.status || "active" });
    res.json({ schemes });
  }),
);

app.get(
  "/api/schemes/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const scheme = await findSchemeById(req.params.id);
    if (!scheme) return res.status(404).json({ message: "Scheme not found" });
    res.json({ scheme });
  }),
);

// Statutory Rule Version History & Gazette Provenance
app.get(
  "/api/schemes/:id/versions",
  requireAuth,
  asyncHandler(async (req, res) => {
    const versions = await getSchemeVersions(req.params.id);
    if (!versions) return res.status(404).json({ message: "Scheme not found" });
    res.json({ versions });
  }),
);

// Deterministic Policy-as-Code Eligibility Engine Routes
app.post(
  "/api/eligibility/check",
  requireAuth,
  asyncHandler(async (req, res) => {
    const schemes = await listSchemes({ status: "active" });
    const profile = req.body?.profile || (await getProfile(req.user.id));
    if (!profile) return res.status(400).json({ message: "Complete your profile first" });

    if (req.body?.schemeId) {
      const scheme = schemes.find((item) => item.id === req.body.schemeId);
      if (!scheme) return res.status(404).json({ message: "Scheme not found" });
      return res.json({ result: evaluateSchemeEligibility(profile, scheme) });
    }

    res.json({ results: rankSchemesDeterministically(profile, schemes) });
  }),
);

app.get(
  "/api/recommendations",
  requireAuth,
  asyncHandler(async (req, res) => {
    const [profile, schemes] = await Promise.all([
      getProfile(req.user.id),
      listSchemes({ status: "active" }),
    ]);
    if (!profile) return res.json({ recommendations: [] });

    const evaluations = rankSchemesDeterministically(profile, schemes);
    const recommendations = evaluations.slice(0, clampLimit(req.query.limit, 12, 100));
    await logActivity(req.user.id, "recommendations_view");
    res.json({ recommendations });
  }),
);

// Signature Feature: Citizen Scheme Passport
app.get(
  "/api/passport",
  requireAuth,
  asyncHandler(async (req, res) => {
    const [profile, schemes] = await Promise.all([
      getProfile(req.user.id),
      listSchemes({ status: "active" }),
    ]);
    const passport = generateSchemePassport(profile, schemes);
    await logActivity(req.user.id, "passport_view");
    res.json({ passport });
  }),
);

// Advanced Multi-Layer Fraud Intelligence Route
app.post(
  "/api/fraud/check",
  requireAuth,
  fraudLimiter,
  idempotencyMiddleware,
  asyncHandler(async (req, res) => {
    const text = String(req.body?.text ?? "").trim();
    if (text.length < 5)
      return res.status(400).json({ message: "Enter at least 5 characters to analyze" });

    const reportHits = await countMatchingReports(text);
    const result = runFraudIntelligencePipeline({
      text,
      inputType: req.body?.inputType || "scheme",
      fileMeta: req.body?.fileMeta || null,
      reportHits,
    });

    const row = await addFraudCheck({
      user_id: req.user.id,
      input_text: text,
      input_type: req.body?.inputType || "scheme",
      label: result.label,
      trust_score: result.trustScore,
      reasons: result.reasons,
      urls: result.urls,
      breakdown: {
        detected_scam_categories: result.detected_scam_categories,
        url_details: result.url_details,
        file_inspection: result.file_inspection,
      },
    });

    const activity = await logActivity(req.user.id, "fraud_check", {
      label: result.label,
      trustScore: result.trustScore,
    });

    if (result.label !== "safe") {
      await addNotification({
        user_id: req.user.id,
        title: result.label === "fraud" ? "Fraud detected" : "Suspicious content",
        message: `Trust score ${result.trustScore}/100. ${result.reasons.slice(0, 2).join("; ") || "Review precautions before acting."}`,
        kind: "fraud",
      });
    }

    if (activity.anomaly) {
      await addNotification({
        user_id: req.user.id,
        title: "Activity spike detected",
        message: "A high number of fraud checks were submitted in a short time.",
        kind: "threat",
      });
    }

    res.status(201).json({ ...result, id: row.id });
  }),
);

app.get(
  "/api/fraud/history",
  requireAuth,
  asyncHandler(async (req, res) => {
    const checks = await listFraudChecks({
      userId: req.user.id,
      limit: clampLimit(req.query.limit, 15, 100),
    });
    res.json({ checks });
  }),
);

// Community Scam Reporting Routes
app.post(
  "/api/reports",
  requireAuth,
  reportLimiter,
  idempotencyMiddleware,
  asyncHandler(async (req, res) => {
    const { target_type, content, reason } = req.body ?? {};
    if (
      !content ||
      String(content).trim().length < 5 ||
      !reason ||
      String(reason).trim().length < 3
    ) {
      return res.status(400).json({ message: "Content and reason are required" });
    }

    const report = await addReport({
      user_id: req.user.id,
      target_type: target_type || "message",
      content: String(content).trim(),
      reason: String(reason).trim(),
    });

    await logActivity(req.user.id, "report_submit", { target_type: report.target_type });
    res.status(201).json({ report });
  }),
);

app.get(
  "/api/reports/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const reports = await listReports({
      userId: req.user.id,
      limit: clampLimit(req.query.limit, 20, 100),
    });
    res.json({ reports });
  }),
);

// Notifications Routes
app.get(
  "/api/notifications",
  requireAuth,
  asyncHandler(async (req, res) => {
    const notifications = await listNotifications(req.user.id);
    res.json({ notifications });
  }),
);

app.patch(
  "/api/notifications/read-all",
  requireAuth,
  asyncHandler(async (req, res) => {
    await markNotificationsRead(req.user.id);
    res.json({ ok: true });
  }),
);

// Grounded Multilingual Virtual Assistant Route
app.post(
  "/api/chat",
  requireAuth,
  chatLimiter,
  asyncHandler(async (req, res) => {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const last = messages[messages.length - 1]?.content || req.body?.message || "";
    if (!String(last).trim()) return res.status(400).json({ message: "Message is required" });

    const [profile, schemes, reportHits] = await Promise.all([
      getProfile(req.user.id),
      listSchemes({ status: "active" }),
      countMatchingReports(last),
    ]);

    const assistantResult = generateGroundedAssistantResponse({
      message: last,
      profile,
      schemes,
      reportHits,
    });

    await logActivity(req.user.id, "chat_message");
    res.json(assistantResult);
  }),
);

// Application Guide Route
app.get(
  "/api/application/:schemeId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const [profile, scheme] = await Promise.all([
      getProfile(req.user.id),
      findSchemeById(req.params.schemeId),
    ]);
    if (!scheme) return res.status(404).json({ message: "Scheme not found" });

    const applicantName = profile?.full_name || "Applicant";
    const docs = Array.isArray(scheme.documents_required)
      ? scheme.documents_required.map((d) => (typeof d === "string" ? d : d.name))
      : [];

    const steps =
      Array.isArray(scheme.application_steps) && scheme.application_steps.length > 0
        ? scheme.application_steps.map((s) => `${s.step_number}. ${s.title}: ${s.instruction}`)
        : [
            "Open the official portal and search for the scheme by name.",
            "Read the eligibility conditions and confirm your details match.",
            "Prepare clear scans or photos of every required document.",
            "Fill the application form with the same details used in your documents.",
            "Submit the form and save the acknowledgement number.",
            "Track the application only through the official portal.",
          ];

    res.json({
      schemeName: scheme.name,
      shortName: scheme.short_name || scheme.name,
      officialLink: scheme.official_portal || scheme.official_link,
      ruleVersion: scheme.rule_version || "v1.0",
      steps,
      documents: docs,
      tips: [
        "Do not pay unofficial processing fees; legitimate welfare registration is free.",
        "Do not share OTP, PIN, CVV, or full bank credentials with anyone.",
        "Use the official portal link verified here rather than links received on social media.",
      ],
      coverLetter: [
        `To the concerned officer,`,
        ``,
        `I, ${applicantName}, request consideration for ${scheme.name}.`,
        `I meet the eligibility conditions to the best of my knowledge and have attached the required documents.`,
        `Kindly process my application and inform me if any further information is needed.`,
        ``,
        `Thank you.`,
      ].join("\n"),
    });
  }),
);

// Admin Oversight Routes
app.use("/api/admin", adminLimiter);

app.get(
  "/api/admin/dashboard",
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [fraudChecks, reports, schemes, activities] = await Promise.all([
      listFraudChecks({ limit: 500 }),
      listReports({ limit: 100 }),
      listSchemes(),
      listActivities({ limit: 200 }),
    ]);

    const { countUsers } = await import("./store.js");
    const users = await countUsers();

    res.json({
      fraudChecks,
      reports,
      schemes,
      schemesCount: schemes.length,
      usersCount: users,
      threatLogs: activities.filter((item) => item.anomaly || item.threat_score >= 40),
    });
  }),
);

app.patch(
  "/api/admin/reports/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = ["pending", "reviewed", "dismissed"].includes(req.body?.status)
      ? req.body.status
      : "pending";
    const report = await updateReportStatus(req.params.id, status);
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json({ report });
  }),
);

app.post(
  "/api/admin/schemes",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    if (!req.body?.name || !req.body?.description) {
      return res.status(400).json({ message: "Name and description are required" });
    }
    const scheme = await saveScheme(req.body);
    res.status(201).json({ scheme });
  }),
);

app.put(
  "/api/admin/schemes/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await findSchemeById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Scheme not found" });
    const scheme = await saveSchemeWithVersioning(
      { ...existing, ...req.body, id: req.params.id },
      req.user.email,
    );
    if (existing.rule_version !== scheme.rule_version) {
      await notifySchemeRuleUpdate(scheme, existing.rule_version, scheme.rule_version);
    }
    res.json({ scheme });
  }),
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

// Centralized error handler
app.use((error, req, res, _next) => {
  const status = error.status || error.statusCode || 500;
  console.error("[api error]", {
    status,
    method: req.method,
    path: req.path,
    message: error?.message,
    ...(isProduction ? {} : { stack: error?.stack }),
  });
  const safeMessage =
    isProduction && status >= 500
      ? "Internal server error"
      : error.message || "Internal server error";
  res.status(status).json({ message: safeMessage });
});

await initStore();
let server = null;
if (process.env.NODE_ENV !== "test") {
  server = app.listen(PORT, () => {
    console.log(`[api] SchemeGuard API listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`[api] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      if (isMongoReady()) {
        await mongoose.disconnect().catch(() => {});
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("unhandledRejection", (reason) => {
    console.error("[api] Unhandled promise rejection:", reason);
  });
}

export { app, server };

function clampLimit(value, fallback, max) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!token) return res.status(401).json({ message: "Missing bearer token" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    findUserById(payload.sub)
      .then((user) => {
        if (!user) return res.status(401).json({ message: "Invalid token user" });
        req.user = user;
        next();
      })
      .catch(next);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
