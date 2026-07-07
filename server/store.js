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
    name: String,
    description: String,
    benefits: String,
    category_tags: [String],
    min_age: Number,
    max_age: Number,
    max_income: Number,
    states: [String],
    gender: String,
    documents_required: [String],
    official_link: String,
    status: { type: String, default: "active" },
  },
  timestamps,
);

const fraudCheckSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    user_id: { type: String, index: true },
    input_text: String,
    input_type: String,
    label: String,
    trust_score: Number,
    reasons: [String],
    urls: [String],
    breakdown: mongoose.Schema.Types.Mixed,
  },
  timestamps,
);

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
      console.warn(`[api] MongoDB unavailable, using in-memory store: ${error.message}`);
    }
  } else {
    console.warn("[api] MONGODB_URI not set, using in-memory store");
  }

  await seedStore();
}

export function isMongoReady() {
  return mongoReady;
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
  const role =
    usersCount === 0 || (adminEmail && normalizedEmail === adminEmail) ? "admin" : "user";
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
  const cleaned = cleanProfile({ ...patch, user_id: userId });
  if (mongoReady) {
    const profile = await models.Profile.findOneAndUpdate(
      { user_id: userId },
      {
        $set: { ...cleaned, updated_at: new Date() },
        $setOnInsert: { id: randomUUID(), created_at: new Date() },
      },
      { upsert: true, new: true },
    );
    return plain(profile);
  }

  const existing = memory.profiles.find((profile) => profile.user_id === userId);
  if (existing) {
    Object.assign(existing, cleaned, { updated_at: new Date() });
    return existing;
  }
  const profile = { id: randomUUID(), ...cleaned, created_at: new Date(), updated_at: new Date() };
  memory.profiles.push(profile);
  return profile;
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
      { upsert: true, new: true },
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
        { new: true },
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
  const schemeCount = mongoReady ? await models.Scheme.countDocuments() : memory.schemes.length;
  if (schemeCount === 0) {
    if (mongoReady) await models.Scheme.insertMany(schemesSeed);
    else
      memory.schemes.push(
        ...schemesSeed.map((scheme) => ({
          ...scheme,
          created_at: new Date(),
          updated_at: new Date(),
        })),
      );
  }

  const userCount = await countUsers();
  if (userCount === 0) {
    await createDemoUser({
      full_name: "Demo Admin",
      email: "admin@schemeguard.test",
      password: "admin123",
      role: "admin",
      profile: {
        age: 28,
        gender: "female",
        income: 240000,
        category: "woman",
        occupation: "self-employed",
        state: "Delhi",
      },
    });
    await createDemoUser({
      full_name: "Demo User",
      email: "user@schemeguard.test",
      password: "user123",
      role: "user",
      profile: {
        age: 22,
        gender: "male",
        income: 180000,
        category: "student",
        occupation: "student",
        state: "Maharashtra",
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
  return {
    id: scheme.id,
    name: String(scheme.name ?? "").trim(),
    description: String(scheme.description ?? "").trim(),
    benefits: stringOrNull(scheme.benefits),
    category_tags: arrayOfStrings(scheme.category_tags),
    min_age: numberOrNull(scheme.min_age),
    max_age: numberOrNull(scheme.max_age),
    max_income: numberOrNull(scheme.max_income),
    states: arrayOfStrings(scheme.states),
    gender: stringOrNull(scheme.gender) || "any",
    documents_required: arrayOfStrings(scheme.documents_required),
    official_link: stringOrNull(scheme.official_link),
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
