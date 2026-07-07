import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";

import { generateResponse } from "./services/chatbot.js";
import { checkEligibility, rankSchemes } from "./services/eligibility.js";
import { analyzeFraudInput } from "./services/fraud.js";
import {
  addFraudCheck,
  addNotification,
  addReport,
  countMatchingReports,
  createUser,
  findSchemeById,
  findUserById,
  getProfile,
  initStore,
  isMongoReady,
  listActivities,
  listFraudChecks,
  listNotifications,
  listReports,
  listSchemes,
  logActivity,
  markNotificationsRead,
  saveScheme,
  updateReportStatus,
  upsertProfile,
  verifyUserPassword,
} from "./store.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.API_PORT || process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "schemeguard-dev-secret-change-me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

app.use(express.json({ limit: "2mb" }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(",").map((item) => item.trim())
      : true,
    credentials: false,
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    database: isMongoReady() ? "mongodb" : "memory",
    service: "SchemeGuard API",
  });
});

app.post(
  "/api/auth/register",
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
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    const user = await verifyUserPassword(email, password);
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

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
      return res.json({ result: checkEligibility(profile, scheme) });
    }

    res.json({ results: rankSchemes(profile, schemes) });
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

    const recommendations = rankSchemes(profile, schemes).slice(0, Number(req.query.limit || 10));
    await logActivity(req.user.id, "recommendations_view");
    res.json({ recommendations });
  }),
);

app.post(
  "/api/fraud/check",
  requireAuth,
  asyncHandler(async (req, res) => {
    const text = String(req.body?.text ?? "").trim();
    if (text.length < 5) return res.status(400).json({ message: "Enter at least 5 characters" });

    const reportHits = await countMatchingReports(text);
    const result = analyzeFraudInput({
      text,
      inputType: req.body?.inputType || "scheme",
      mediaMeta: req.body?.mediaMeta || {},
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
      breakdown: result.breakdown,
    });

    const activity = await logActivity(req.user.id, "fraud_check", {
      label: result.label,
      trustScore: result.trustScore,
    });

    if (result.label !== "safe") {
      await addNotification({
        user_id: req.user.id,
        title: result.label === "fraud" ? "Fraud detected" : "Suspicious content",
        message: `Trust score ${result.trustScore}/100. ${result.reasons.slice(0, 2).join("; ") || "Review before acting."}`,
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
      limit: Number(req.query.limit || 10),
    });
    res.json({ checks });
  }),
);

app.post(
  "/api/reports",
  requireAuth,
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
      limit: Number(req.query.limit || 20),
    });
    res.json({ reports });
  }),
);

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

app.post(
  "/api/chat",
  requireAuth,
  asyncHandler(async (req, res) => {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const last = messages[messages.length - 1]?.content || req.body?.message || "";
    if (!String(last).trim()) return res.status(400).json({ message: "Message is required" });

    const [profile, schemes, reportHits] = await Promise.all([
      getProfile(req.user.id),
      listSchemes({ status: "active" }),
      countMatchingReports(last),
    ]);
    const reply = generateResponse({ message: last, profile, schemes, reportsCount: reportHits });
    await logActivity(req.user.id, "chat_message");
    res.json({ reply });
  }),
);

app.get(
  "/api/application/:schemeId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const [profile, scheme] = await Promise.all([
      getProfile(req.user.id),
      findSchemeById(req.params.schemeId),
    ]);
    if (!scheme) return res.status(404).json({ message: "Scheme not found" });

    const guide = buildApplicationGuide(scheme, profile);
    res.json(guide);
  }),
);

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

    const users = await countUsersForAdmin();
    res.json({
      fraudChecks,
      reports,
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
    const scheme = await saveScheme({ ...existing, ...req.body, id: req.params.id });
    res.json({ scheme });
  }),
);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || "Internal server error" });
});

await initStore();
app.listen(PORT, () => {
  console.log(`[api] SchemeGuard API listening on http://localhost:${PORT}`);
});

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

async function countUsersForAdmin() {
  const { countUsers } = await import("./store.js");
  return countUsers();
}

function buildApplicationGuide(scheme, profile) {
  const applicantName = profile?.full_name || "Applicant";
  return {
    steps: [
      "Open the official portal and search for the scheme by name.",
      "Read the eligibility conditions and confirm your details match.",
      "Prepare clear scans or photos of every required document.",
      "Fill the application form with the same details used in your documents.",
      "Submit the form and save the acknowledgement number.",
      "Track the application only through the official portal or department helpdesk.",
    ],
    documents: scheme.documents_required ?? [],
    tips: [
      "Do not pay unofficial processing fees.",
      "Do not share OTP, PIN, CVV, or full bank credentials with anyone.",
      "Use the official link shown here instead of links received on social media.",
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
    schemeName: scheme.name,
    officialLink: scheme.official_link,
  };
}
