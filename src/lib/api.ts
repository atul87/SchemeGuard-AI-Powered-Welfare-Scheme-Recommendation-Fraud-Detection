import type {
  CitizenProfile,
  Scheme,
  EligibilityStatus,
  SchemeDocument,
  SchemeApplicationStep,
} from "@/lib/eligibility";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:4000/api";
const TOKEN_KEY = "schemeguard_token";
const USER_KEY = "schemeguard_user";

export type AppUser = {
  id: string;
  full_name: string;
  email: string;
  role: "user" | "admin";
};

export type AuthResponse = {
  token: string;
  user: AppUser;
};

export type Recommendation = {
  scheme: Scheme;
  scheme_id?: string;
  scheme_name?: string;
  short_name?: string;
  department?: string;
  status: EligibilityStatus;
  eligible: boolean;
  reasons: string[];
  satisfied_conditions?: string[];
  failed_conditions?: string[];
  missing_information?: string[];
  next_step_summary?: string;
  score: number;
  relevance_score?: number;
};

export type SchemePassport = {
  passport_id: string;
  generated_at: string;
  citizen: {
    name: string;
    age: number | null;
    gender: string | null;
    income: number | null;
    formatted_income: string;
    category: string;
    occupation: string;
    state: string;
    readiness_percentage: number;
    missing_fields: string[];
  };
  summary_metrics: {
    total_schemes_evaluated: number;
    eligible_count: number;
    insufficient_info_count: number;
    ineligible_count: number;
    unique_documents_required: number;
  };
  eligible_schemes: Array<{
    scheme_id: string;
    name: string;
    short_name: string;
    department: string;
    benefits: string;
    official_portal: string;
    rule_version: string;
    source_document_url: string;
    last_verified_date: string;
    satisfied_conditions: string[];
    documents_required: SchemeDocument[];
    application_steps: SchemeApplicationStep[];
    fraud_warnings: string[];
  }>;
  actionable_review_schemes: Array<{
    scheme_id: string;
    name: string;
    short_name: string;
    department: string;
    missing_information: string[];
    next_step: string;
  }>;
  unified_document_checklist: Array<{
    name: string;
    purpose: string;
    where_to_get: string;
    alternatives: string[];
    is_mandatory: boolean;
    applicable_schemes: string[];
  }>;
  action_checklist: Array<{
    id: string;
    title: string;
    status: string;
    instruction: string;
  }>;
  trust_guarantee: {
    is_official_sources_only: boolean;
    last_catalog_audit: string;
    notice: string;
  };
};

export type FraudResult = {
  id?: string;
  label: "safe" | "suspicious" | "fraud";
  trustScore: number;
  reasons: string[];
  urls?: string[];
  url_details?: Array<{
    url: string;
    hostname: string;
    is_authentic_gov: boolean;
    signals: Array<{ type: string; reason: string; penalty: number }>;
  }>;
  detected_scam_categories?: string[];
  file_inspection?: {
    file_name: string;
    file_size_bytes: number;
    sha256?: string | null;
    sha256_hash: string | null;
    signals: Array<{ type: string; reason: string; penalty: number }>;
  } | null;
  recommended_precautions?: string[];
};

export type FraudHistoryRow = {
  id: string;
  input_text: string;
  input_type?: string;
  label: string;
  trust_score: number;
  reasons?: string[];
  created_at: string;
};

export type ReportRow = {
  id: string;
  target_type: string;
  content: string;
  reason: string;
  status: string;
  votes?: number;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  title: string;
  message: string;
  kind: string;
  read: boolean;
  created_at: string;
};

export type ApplicationGuide = {
  steps: string[];
  documents: string[];
  tips: string[];
  coverLetter: string;
  schemeName: string;
  shortName?: string;
  officialLink?: string | null;
  ruleVersion?: string;
};

export type AdminDashboard = {
  fraudChecks: FraudHistoryRow[];
  reports: ReportRow[];
  schemes?: Scheme[];
  schemesCount: number;
  usersCount: number;
  threatLogs: Array<{
    id: string;
    action: string;
    threat_score: number;
    anomaly: boolean;
    metadata?: Record<string, unknown>;
    created_at: string;
  }>;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AppUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AppUser;
  } catch {
    return null;
  }
}

export function setSession(session: AuthResponse) {
  window.localStorage.setItem(TOKEN_KEY, session.token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  window.dispatchEvent(new Event("schemeguard-auth"));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("schemeguard-auth"));
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};

  if (!response.ok) {
    if (response.status === 401) clearSession();
    throw new ApiError(payload?.message || `Request failed (${response.status})`, response.status);
  }

  return payload as T;
}

export const api = {
  register(input: { full_name: string; email: string; password: string }) {
    return apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  login(input: { email: string; password: string }) {
    return apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  me() {
    return apiFetch<{ user: AppUser }>("/auth/me");
  },

  profile() {
    return apiFetch<{ profile: (CitizenProfile & { full_name?: string | null }) | null }>(
      "/profile",
    );
  },

  updateProfile(input: Record<string, unknown>) {
    return apiFetch<{ profile: (CitizenProfile & { full_name?: string | null }) | null }>(
      "/profile",
      {
        method: "PUT",
        body: JSON.stringify(input),
      },
    );
  },

  eraseProfileData() {
    return apiFetch<{ ok: boolean; message: string }>("/profile", {
      method: "DELETE",
    });
  },

  exportProfileData() {
    return apiFetch<Record<string, unknown>>("/profile/export");
  },

  schemes() {
    return apiFetch<{ schemes: Scheme[] }>("/schemes");
  },

  schemeVersions(schemeId: string) {
    return apiFetch<{ versions: Record<string, unknown> }>(
      `/schemes/${encodeURIComponent(schemeId)}/versions`,
    );
  },

  recommendations(limit = 12) {
    return apiFetch<{ recommendations: Recommendation[] }>(`/recommendations?limit=${limit}`);
  },

  passport() {
    return apiFetch<{ passport: SchemePassport }>("/passport");
  },

  checkFraud(input: {
    text: string;
    inputType: string;
    fileMeta?: Record<string, unknown> | null;
  }) {
    return apiFetch<FraudResult>("/fraud/check", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  fraudHistory(limit = 15) {
    return apiFetch<{ checks: FraudHistoryRow[] }>(`/fraud/history?limit=${limit}`);
  },

  submitReport(input: { target_type: string; content: string; reason: string }) {
    return apiFetch<{ report: ReportRow }>("/reports", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  myReports(limit = 20) {
    return apiFetch<{ reports: ReportRow[] }>(`/reports/mine?limit=${limit}`);
  },

  notifications() {
    return apiFetch<{ notifications: NotificationRow[] }>("/notifications");
  },

  markNotificationsRead() {
    return apiFetch<{ ok: true }>("/notifications/read-all", { method: "PATCH" });
  },

  chat(messages: Array<{ role: "user" | "assistant"; content: string }>) {
    return apiFetch<{
      reply: string;
      intent?: string;
      grounded_source?: string;
      scheme_id?: string;
      suggested_profile_patch?: Record<string, unknown> | null;
    }>("/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
    });
  },

  applicationGuide(schemeId: string) {
    return apiFetch<ApplicationGuide>(`/application/${encodeURIComponent(schemeId)}`);
  },

  adminDashboard() {
    return apiFetch<AdminDashboard>("/admin/dashboard");
  },

  updateReport(id: string, status: string) {
    return apiFetch<{ report: ReportRow }>(`/admin/reports/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};
