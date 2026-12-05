import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import { schemesSeed } from "./data/schemes.js";

const timestamps = {
  timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  versionKey: false,
};

let mongoReady = false;
const memory = {
  users: [],
  profiles: [],
  schemes: [],
  fraudChecks: [],
  reports: [],
  notifications: [],
  activities: [],
};

const userSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    full_name: String,
    email: { type: String, unique: true, index: true },
    passwordHash: String,
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  timestamps,
);

const profileSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, unique: true, index: true },
    full_name: String,
    age: Number,
    gender: String,
    income: Number,
    category: String,
    occupation: String,
    state: String,
  },
  timestamps,
);

const schemeSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    slug: String,
    name: String,
    short_name: String,
    department: String,
    ministry: String,
    category: String,
    level: String,
    brief: String,
    description: String,
    benefits: String,
    category_tags: [String],
    tags: [String],
    min_age: Number,
    max_age: Number,
    max_income: Number,
    states: [String],
    gender: String,
    official_portal: String,
    official_link: String,
    source_document_url: String,
    rule_version: { type: String, default: "v1.0" },
    rule_history: [mongoose.Schema.Types.Mixed],
    effective_date: String,
    last_verified_date: String,
    verification_status: { type: String, default: "verified" },
    verifier_remarks: String,
    mandatory_rules: [mongoose.Schema.Types.Mixed],
    conditional_rules: [mongoose.Schema.Types.Mixed],
    documents_required: [mongoose.Schema.Types.Mixed],
    application_steps: [mongoose.Schema.Types.Mixed],
    fraud_warnings: [String],
    status: { type: String, default: "active" },
  },
  timestamps,
);

schemeSchema.index({ status: 1, category: 1 });
schemeSchema.index({ level: 1 });
profileSchema.index({ state: 1, category: 1, occupation: 1 });

const fraudCheckSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, index: true },
    input_text: String,
    input_type: String,
    label: String,
    trust_score: Number,
    reasons: [String],
    urls: [mongoose.Schema.Types.Mixed],
    breakdown: mongoose.Schema.Types.Mixed,
  },
  timestamps,
);
fraudCheckSchema.index({ created_at: -1 });
fraudCheckSchema.index({ user_id: 1, created_at: -1 });
fraudCheckSchema.index({ trust_score: 1, label: 1 });

const reportSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, index: true },
    target_type: String,
    content: String,
    reason: String,
    status: { type: String, default: "pending" },
    votes: { type: Number, default: 1 },
  },
  timestamps,
);
reportSchema.index({ status: 1, created_at: -1 });
reportSchema.index({ target_type: 1 });

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, index: true },
    title: String,
    message: String,
    kind: String,
    read: { type: Boolean, default: false },
  },
  timestamps,
);
notificationSchema.index({ user_id: 1, read: 1, created_at: -1 });

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, index: true },
    action: String,
    metadata: mongoose.Schema.Types.Mixed,
    threat_score: { type: Number, default: 0 },
    anomaly: { type: Boolean, default: false },
  },
  timestamps,
);
activitySchema.index({ created_at: -1 });
activitySchema.index({ user_id: 1, created_at: -1 });
activitySchema.index({ action: 1, anomaly: 1 });

const models = {
  User: mongoose.models.User || mongoose.model("User", userSchema),
  Profile: mongoose.models.Profile || mongoose.model("Profile", profileSchema),
  Scheme: mongoose.models.Scheme || mongoose.model("Scheme", schemeSchema),
  FraudCheck: mongoose.models.FraudCheck || mongoose.model("FraudCheck", fraudCheckSchema),
  Report: mongoose.models.Report || mongoose.model("Report", reportSchema),
  Notification: mongoose.models.Notification || mongoose.model("Notification", notificationSchema),
  Activity: mongoose.models.Activity || mongoose.model("Activity", activitySchema),
};

export async function initStore() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  const isProduction = process.env.NODE_ENV === "production";
  if (uri) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 3500,
        dbName: process.env.MONGODB_DB || undefined,
      });
      mongoReady = true;
      console.log("[api] MongoDB connected");
    } catch (error) {
      mongoReady = false;
      if (isProduction) {
        console.error(`[api] MongoDB connection failed in production: ${error.message}`);
        throw error;
      }
      console.warn(`[api] MongoDB unavailable, using in-memory store: ${error.message}`);
    }
  } else {
    if (isProduction) {
      const error = new Error("MONGODB_URI is required in production");
      console.error(`[api] MONGODB_URI not set in production: ${error.message}`);
      throw error;
    }
    console.warn("[api] MONGODB_URI not set, using in-memory store");
  }

  await seedStore();
}

export function isMongoReady() {
  return mongoReady;
}

export function areDemoAccountsEnabled() {
  const raw = String(process.env.ENABLE_DEMO_ACCOUNTS ?? "")
    .trim()
    .toLowerCase();
  if (raw === "true") return true;
  if (raw === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export async function createUser({ full_name, email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    const error = new Error("Email already registered");
    error.status = 409;
    throw error;
  }

  const usersCount = await countUsers();
  const adminEmail = normalizeEmail(process.env.DEFAULT_ADMIN_EMAIL || "");
  const isFirstNonProdAdmin = process.env.NODE_ENV !== "production" && usersCount === 0;
  const role =
    (adminEmail && normalizedEmail === adminEmail) || isFirstNonProdAdmin ? "admin" : "user";
  const user = {
    id: randomUUID(),
    full_name: full_name || normalizedEmail.split("@")[0],
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    created_at: new Date(),
    updated_at: new Date(),
  };

  if (mongoReady) {
    await models.User.create(user);
  } else {
    memory.users.push(user);
  }

  await upsertProfile(user.id, { full_name: user.full_name });
  return safeUser(user);
}

export async function verifyUserPassword(email, password) {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? safeUser(user) : null;
}

export async function findUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  if (mongoReady) return plain(await models.User.findOne({ email: normalizedEmail }));
  return memory.users.find((user) => user.email === normalizedEmail) ?? null;
}

export async function findUserById(id) {
  if (mongoReady) return safeUser(await models.User.findOne({ id }));
  return safeUser(memory.users.find((user) => user.id === id));
}

export async function countUsers() {
  if (mongoReady) return models.User.countDocuments();
  return memory.users.length;
}

export async function getProfile(userId) {
  if (mongoReady) return plain(await models.Profile.findOne({ user_id: userId }));
  return memory.profiles.find((profile) => profile.user_id === userId) ?? null;
}

export async function upsertProfile(userId, patch) {
  const existing = await getProfile(userId);
  const user = existing?.full_name ? null : await findUserById(userId);
  const fullNameToUse =
    patch.full_name !== undefined
      ? patch.full_name
      : existing?.full_name || user?.full_name || null;

  const merged = {
    ...(existing || {}),
    ...patch,
    full_name: fullNameToUse,
    user_id: userId,
  };
  const cleaned = cleanProfile(merged);
  if (mongoReady) {
    const profile = await models.Profile.findOneAndUpdate(
      { user_id: userId },
      {
        $set: { ...cleaned, updated_at: new Date() },
        $setOnInsert: { id: randomUUID(), created_at: new Date() },
      },
      { upsert: true, returnDocument: "after" },
    );
    return plain(profile);
  }

  const memExisting = memory.profiles.find((profile) => profile.user_id === userId);
  if (memExisting) {
    Object.assign(memExisting, cleaned, { updated_at: new Date() });
    return memExisting;
  }
  const profile = { id: randomUUID(), ...cleaned, created_at: new Date(), updated_at: new Date() };
  memory.profiles.push(profile);
  return profile;
}

/**
 * DPDP Act 2025 Right to Erasure: Permanently removes a citizen's profile and sensitive logs.
 */
export async function deleteProfile(userId) {
  if (mongoReady) {
    await models.Profile.deleteOne({ user_id: userId });
    await models.FraudCheck.deleteMany({ user_id: userId });
    await models.Notification.deleteMany({ user_id: userId });
  } else {
    memory.profiles = memory.profiles.filter((p) => p.user_id !== userId);
    memory.fraudChecks = memory.fraudChecks.filter((f) => f.user_id !== userId);
    memory.notifications = memory.notifications.filter((n) => n.user_id !== userId);
  }
  return true;
}

/**
 * DPDP Act 2025 Data Portability: Exports all held personal records in machine-readable JSON.
 */
export async function exportUserData(userId) {
  const profile = await getProfile(userId);
  const fraudChecks = await listFraudChecks({ userId, limit: 100 });
  const reports = await listReports({ userId, limit: 100 });
  const notifications = await listNotifications(userId);

  return {
    statutory_notice: "Digital Personal Data Protection Act (DPDP) 2025 Data Portability Export",
    exported_at: new Date().toISOString(),
    user_id: userId,
    demographic_profile: profile,
    fraud_checks_count: fraudChecks.length,
    recent_fraud_checks: fraudChecks,
    community_scam_reports: reports,
    unread_notifications_count: notifications.filter((n) => !n.read).length,
    notifications,
  };
}

export async function listSchemes({ status } = {}) {
  if (mongoReady) {
    const filter = status ? { status } : {};
    return (await models.Scheme.find(filter).sort({ name: 1 })).map(plain);
  }
  return memory.schemes
    .filter((scheme) => !status || scheme.status === status)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function findSchemeById(id) {
  if (mongoReady) return plain(await models.Scheme.findOne({ id }));
  return memory.schemes.find((scheme) => scheme.id === id) ?? null;
}

export async function saveScheme(data) {
  const payload = cleanScheme(data);
  const id = payload.id || slugify(payload.name) || randomUUID();
  if (mongoReady) {
    const scheme = await models.Scheme.findOneAndUpdate(
      { id },
      {
        $set: { ...payload, id, updated_at: new Date() },
        $setOnInsert: { created_at: new Date() },
      },
      { upsert: true, returnDocument: "after" },
    );
    return plain(scheme);
  }
  const existing = memory.schemes.find((scheme) => scheme.id === id);
  if (existing) {
    Object.assign(existing, payload, { id, updated_at: new Date() });
    return existing;
  }
  const scheme = { ...payload, id, created_at: new Date(), updated_at: new Date() };
  memory.schemes.push(scheme);
  return scheme;
}

/**
 * Retrieves the full rule version history and statutory gazette provenance for a scheme.
 */
export async function getSchemeVersions(schemeId) {
  const scheme = await findSchemeById(schemeId);
  if (!scheme) return null;

  return {
    scheme_id: scheme.id,
    scheme_name: scheme.name,
    current_version: scheme.rule_version || "v1.0",
    effective_date: scheme.effective_date,
    last_verified_date: scheme.last_verified_date,
    verification_status: scheme.verification_status,
    source_document_url: scheme.source_document_url,
    rule_history: scheme.rule_history || [],
  };
}

/**
 * Updates a scheme with automatic rule change detection, diff computation, and version bump.
 */
export async function saveSchemeWithVersioning(data, adminUser = "System Admin") {
  const payload = cleanScheme(data);
  const id = payload.id || slugify(payload.name) || randomUUID();
  const existing = await findSchemeById(id);

  if (existing) {
    const ruleKeys = [
      "max_income",
      "min_age",
      "max_age",
      "states",
      "gender",
      "mandatory_rules",
      "conditional_rules",
      "documents_required",
    ];

    const changes = [];
    for (const key of ruleKeys) {
      const oldVal = JSON.stringify(existing[key] ?? null);
      const newVal = JSON.stringify(payload[key] ?? null);
      if (oldVal !== newVal) {
        changes.push(
          `${key}: changed from ${typeof existing[key] === "object" ? JSON.stringify(existing[key]) : existing[key]} to ${typeof payload[key] === "object" ? JSON.stringify(payload[key]) : payload[key]}`,
        );
      }
    }

    if (changes.length > 0) {
      const prevVersion = existing.rule_version || "v1.0";
      let newVersion = payload.rule_version;
      if (!newVersion || newVersion === prevVersion) {
        const vMatch = prevVersion.match(/^v?(\d+)\.(\d+)$/);
        if (vMatch) {
          newVersion = `v${vMatch[1]}.${parseInt(vMatch[2], 10) + 1}`;
        } else {
          newVersion = "v1.1";
        }
      }

      const versionRecord = {
        version: prevVersion,
        superseded_at: new Date().toISOString(),
        effective_until: new Date().toISOString().slice(0, 10),
        changed_by: adminUser,
        change_summary: changes.join("; "),
        source_notification:
          payload.source_document_url || existing.source_document_url || "Gazette Notification",
        previous_rules: {
          max_income: existing.max_income,
          min_age: existing.min_age,
          max_age: existing.max_age,
          states: existing.states,
          mandatory_rules: existing.mandatory_rules,
          documents_required: existing.documents_required,
        },
      };

      payload.rule_version = newVersion;
      payload.rule_history = [...(existing.rule_history || []), versionRecord];
      payload.last_verified_date = new Date().toISOString().slice(0, 10);
    } else {
      payload.rule_version = existing.rule_version || "v1.0";
      payload.rule_history = existing.rule_history || [];
    }
  }

  return saveScheme(payload);
}

/**
 * Notifies all registered citizens about a statutory policy rule update.
 */
export async function notifySchemeRuleUpdate(scheme, prevVersion, newVersion) {
  const notif = {
    title: `Policy Rule Update: ${scheme.short_name || scheme.name}`,
    message: `Statutory eligibility rules were officially updated to version ${newVersion} (previously ${prevVersion}). Check your Scheme Passport for refreshed eligibility.`,
    kind: "scheme_update",
  };

  if (mongoReady) {
    const users = await models.User.find({ role: "user" }).limit(100);
    for (const u of users) {
      await addNotification({ ...notif, user_id: u.id });
    }
  } else {
    for (const u of memory.users) {
      if (u.role === "user") {
        await addNotification({ ...notif, user_id: u.id });
      }
    }
  }
}

export async function addFraudCheck(data) {
  const item = { id: randomUUID(), ...data, created_at: new Date(), updated_at: new Date() };
  if (mongoReady) return plain(await models.FraudCheck.create(item));
  memory.fraudChecks.unshift(item);
  return item;
}

export async function listFraudChecks({ userId, limit = 50 } = {}) {
  if (mongoReady) {
    const filter = userId ? { user_id: userId } : {};
    return (await models.FraudCheck.find(filter).sort({ created_at: -1 }).limit(limit)).map(plain);
  }
  return memory.fraudChecks
    .filter((item) => !userId || item.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
}

export async function addReport(data) {
  const item = {
    id: randomUUID(),
    status: "pending",
    votes: 1,
    ...data,
    created_at: new Date(),
    updated_at: new Date(),
  };
  if (mongoReady) return plain(await models.Report.create(item));
  memory.reports.unshift(item);
  return item;
}

export async function listReports({ userId, limit = 100 } = {}) {
  if (mongoReady) {
    const filter = userId ? { user_id: userId } : {};
    return (await models.Report.find(filter).sort({ created_at: -1 }).limit(limit)).map(plain);
  }
  return memory.reports
    .filter((item) => !userId || item.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
}

export async function updateReportStatus(id, status) {
  if (mongoReady) {
    return plain(
      await models.Report.findOneAndUpdate(
        { id },
        { $set: { status, updated_at: new Date() } },
        { returnDocument: "after" },
      ),
    );
  }
  const report = memory.reports.find((item) => item.id === id);
  if (!report) return null;
  report.status = status;
  report.updated_at = new Date();
  return report;
}

export async function countMatchingReports(text) {
  const clean = normalizeComparable(text);
  if (!clean) return 0;
  const reports = await listReports({ limit: 500 });
  return reports.filter((report) => normalizeComparable(report.content) === clean).length;
}

export async function addNotification(data) {
  const item = {
    id: randomUUID(),
    read: false,
    ...data,
    created_at: new Date(),
    updated_at: new Date(),
  };
  if (mongoReady) return plain(await models.Notification.create(item));
  memory.notifications.unshift(item);
  return item;
}

export async function listNotifications(userId) {
  if (mongoReady) {
    return (
      await models.Notification.find({ user_id: userId }).sort({ created_at: -1 }).limit(30)
    ).map(plain);
  }
  return memory.notifications
    .filter((item) => item.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 30);
}

export async function markNotificationsRead(userId) {
  if (mongoReady) {
    await models.Notification.updateMany(
      { user_id: userId, read: false },
      { $set: { read: true, updated_at: new Date() } },
    );
    return;
  }
  for (const notification of memory.notifications) {
    if (notification.user_id === userId) {
      notification.read = true;
      notification.updated_at = new Date();
    }
  }
}

export async function logActivity(userId, action, metadata = {}) {
  const recent = await listActivities({ userId, sinceMs: 60_000, limit: 30 });
  const burstCount = recent.filter((item) => item.action === action).length;
  const anomaly = burstCount >= 8;
  const threat_score = anomaly ? Math.min(100, 50 + burstCount * 5) : Math.min(40, burstCount * 4);
  const item = {
    id: randomUUID(),
    user_id: userId,
    action,
    metadata,
    threat_score,
    anomaly,
    created_at: new Date(),
    updated_at: new Date(),
  };
  if (mongoReady) await models.Activity.create(item);
  else memory.activities.unshift(item);
  return item;
}

export async function listActivities({ userId, sinceMs, limit = 100 } = {}) {
  const since = sinceMs ? new Date(Date.now() - sinceMs) : null;
  if (mongoReady) {
    const filter = {
      ...(userId ? { user_id: userId } : {}),
      ...(since ? { created_at: { $gte: since } } : {}),
    };
    return (await models.Activity.find(filter).sort({ created_at: -1 }).limit(limit)).map(plain);
  }
  return memory.activities
    .filter(
      (item) =>
        (!userId || item.user_id === userId) && (!since || new Date(item.created_at) >= since),
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
}

async function seedStore() {
  for (const item of schemesSeed) {
    await saveScheme(item);
  }

  if (!areDemoAccountsEnabled()) {
    console.log("[api] Demo account seeding disabled");
    return;
  }

  const citizenUser = await findUserByEmail("citizen@schemeguard.test");
  if (!citizenUser) {
    await createDemoUser({
      full_name: "Ramesh Kumar",
      email: "citizen@schemeguard.test",
      password: "citizen123",
      role: "user",
      profile: {
        age: 42,
        gender: "male",
        income: 120000,
        category: "OBC",
        occupation: "Farmer",
        state: "Uttar Pradesh",
      },
    });
  } else {
    // Ensure profile is complete
    await upsertProfile(citizenUser.id, {
      full_name: "Ramesh Kumar",
      age: 42,
      gender: "male",
      income: 120000,
      category: "OBC",
      occupation: "Farmer",
      state: "Uttar Pradesh",
    });
  }

  const adminUser = await findUserByEmail("admin@schemeguard.test");
  if (!adminUser) {
    await createDemoUser({
      full_name: "Priya Sharma",
      email: "admin@schemeguard.test",
      password: "admin123",
      role: "admin",
      profile: {
        age: 32,
        gender: "female",
        income: 600000,
        category: "General",
        occupation: "Security Officer",
        state: "Delhi",
      },
    });
  }
}

async function createDemoUser({ full_name, email, password, role, profile }) {
  const user = {
    id: randomUUID(),
    full_name,
    email: normalizeEmail(email),
    passwordHash: await bcrypt.hash(password, 10),
    role,
    created_at: new Date(),
    updated_at: new Date(),
  };
  if (mongoReady) await models.User.create(user);
  else memory.users.push(user);
  await upsertProfile(user.id, { full_name, ...profile });
}

function safeUser(user) {
  const item = plain(user);
  if (!item) return null;
  const { passwordHash, _id, ...safe } = item;
  return safe;
}

function plain(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return rest;
}

function normalizeEmail(email) {
  return String(email ?? "")
    .trim()
    .toLowerCase();
}

function cleanProfile(profile) {
  return {
    user_id: profile.user_id,
    full_name: stringOrNull(profile.full_name),
    age: numberOrNull(profile.age),
    gender: stringOrNull(profile.gender) || "any",
    income: numberOrNull(profile.income),
    category: stringOrNull(profile.category) || "general",
    occupation: stringOrNull(profile.occupation) || "student",
    state: stringOrNull(profile.state),
  };
}

function cleanScheme(scheme) {
  const brief = stringOrNull(scheme.brief) || stringOrNull(scheme.description) || "";
  const portal = stringOrNull(scheme.official_portal) || stringOrNull(scheme.official_link);
  const tags = arrayOfStrings(scheme.tags?.length ? scheme.tags : scheme.category_tags);

  return {
    id: scheme.id,
    slug: stringOrNull(scheme.slug) || slugify(scheme.name),
    name: String(scheme.name ?? "").trim(),
    short_name: stringOrNull(scheme.short_name) || String(scheme.name ?? "").trim(),
    department: stringOrNull(scheme.department) || "Government Department",
    ministry: stringOrNull(scheme.ministry) || stringOrNull(scheme.department),
    category: stringOrNull(scheme.category) || "Social Welfare",
    level: stringOrNull(scheme.level) || "Central",
    brief,
    description: brief,
    benefits: stringOrNull(scheme.benefits),
    tags,
    category_tags: tags,
    min_age: numberOrNull(scheme.min_age),
    max_age: numberOrNull(scheme.max_age),
    max_income: numberOrNull(scheme.max_income),
    states: arrayOfStrings(scheme.states),
    gender: stringOrNull(scheme.gender) || "any",
    official_portal: portal,
    official_link: portal,
    source_document_url: stringOrNull(scheme.source_document_url) || portal,
    rule_version: stringOrNull(scheme.rule_version) || "v1.0",
    rule_history: Array.isArray(scheme.rule_history) ? scheme.rule_history : [],
    effective_date: stringOrNull(scheme.effective_date) || "2024-01-01",
    last_verified_date: stringOrNull(scheme.last_verified_date) || "2026-11-14",
    verification_status: stringOrNull(scheme.verification_status) || "verified",
    verifier_remarks: stringOrNull(scheme.verifier_remarks),
    mandatory_rules: Array.isArray(scheme.mandatory_rules) ? scheme.mandatory_rules : [],
    conditional_rules: Array.isArray(scheme.conditional_rules) ? scheme.conditional_rules : [],
    documents_required: Array.isArray(scheme.documents_required) ? scheme.documents_required : [],
    application_steps: Array.isArray(scheme.application_steps) ? scheme.application_steps : [],
    fraud_warnings: arrayOfStrings(scheme.fraud_warnings),
    status: stringOrNull(scheme.status) || "active",
  };
}

function stringOrNull(value) {
  const text = String(value ?? "").trim();
  return text ? text : null;
}

function numberOrNull(value) {
  if (value === "" || value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function arrayOfStrings(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === "string")
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  return [];
}

function normalizeComparable(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
