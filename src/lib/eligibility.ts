/**
 * Policy-as-Code Deterministic Eligibility Definitions & Engine
 * SchemeGuard Frontend & Shared Type Layer
 */

export type CitizenProfile = {
  full_name?: string | null;
  age?: number | null;
  gender?: "male" | "female" | "transgender" | "other" | "any" | null;
  income?: number | null;
  category?: "general" | "obc" | "sc" | "st" | "minority" | "other" | null;
  occupation?:
    | "student"
    | "farmer"
    | "salaried"
    | "self-employed"
    | "unemployed"
    | "homemaker"
    | "retired"
    | "artisan"
    | "worker"
    | null;
  state?: string | null;
  disability?: boolean | null;
  marital_status?: "single" | "married" | "widowed" | "divorced" | null;
};

export type RuleCondition = {
  id: string;
  label: string;
  field:
    | "age"
    | "income"
    | "gender"
    | "state"
    | "category"
    | "occupation"
    | "disability"
    | "marital_status";
  operator: "eq" | "neq" | "lte" | "gte" | "between" | "in" | "is_true";
  value: unknown;
  failure_message: string;
  missing_message: string;
  is_mandatory?: boolean;
};

export type SchemeDocument = {
  name: string;
  purpose: string;
  where_to_get: string;
  alternatives?: string[];
  is_mandatory: boolean;
};

export type SchemeApplicationStep = {
  step_number: number;
  title: string;
  instruction: string;
  is_portal_step: boolean;
  portal_url?: string;
};

export type SchemeRuleVersion = {
  version: string;
  effective_date: string;
  source_notification: string;
  summary_of_changes: string;
};

export type Scheme = {
  id: string;
  slug?: string;
  name: string;
  short_name: string;
  department: string;
  ministry?: string;
  category:
    | "Agriculture"
    | "Education"
    | "Health"
    | "Housing"
    | "Social Welfare"
    | "Employment & MSME"
    | "Women & Child";
  level: "Central" | "State";
  brief: string;
  benefits: string;
  official_portal: string;
  source_document_url: string;
  min_age?: number | null;
  max_age?: number | null;
  max_income?: number | null;
  rule_version: string;
  rule_history?: SchemeRuleVersion[];
  effective_date: string;
  last_verified_date: string;
  verification_status: "verified" | "review_required" | "expired";
  verifier_remarks?: string;
  tags: string[];

  // Deterministic Policy Rules
  mandatory_rules: RuleCondition[];
  conditional_rules?: RuleCondition[];

  // Verified Documents & Application Guide
  documents_required: SchemeDocument[];
  application_steps: SchemeApplicationStep[];
  fraud_warnings: string[];

  // Backward compatibility fields for UI
  description?: string;
  official_link?: string;
  status?: string;
  category_tags?: string[];
};

export type EligibilityStatus = "eligible" | "not_eligible" | "insufficient_information";

export type ConditionResult = {
  rule_id: string;
  label: string;
  status: "satisfied" | "violated" | "missing_data";
  reason: string;
  is_mandatory: boolean;
};

export type EligibilityEvaluation = {
  scheme_id: string;
  scheme_name: string;
  short_name: string;
  department?: string;
  status: EligibilityStatus;
  satisfied_conditions: string[];
  failed_conditions: string[];
  missing_information: string[];
  conditions: ConditionResult[];
  next_step_summary: string;
  relevance_score: number;
  scheme: Scheme;
};

export function evaluateCondition(
  condition: RuleCondition,
  profile: CitizenProfile | null,
): ConditionResult {
  const {
    id,
    label,
    field,
    operator,
    value,
    failure_message,
    missing_message,
    is_mandatory = true,
  } = condition;
  const citizenVal = profile ? (profile as Record<string, unknown>)[field] : undefined;

  if (citizenVal === undefined || citizenVal === null || citizenVal === "") {
    return {
      rule_id: id,
      label,
      status: "missing_data",
      reason: missing_message || `Missing profile information: ${field}`,
      is_mandatory,
    };
  }

  let satisfied = false;

  switch (operator) {
    case "gte": {
      const num = Number(citizenVal);
      satisfied = Number.isFinite(num) && num >= Number(value);
      break;
    }
    case "lte": {
      const num = Number(citizenVal);
      satisfied = Number.isFinite(num) && num <= Number(value);
      break;
    }
    case "between": {
      const num = Number(citizenVal);
      const [min, max] = Array.isArray(value) ? (value as [number, number]) : [0, Infinity];
      satisfied = Number.isFinite(num) && num >= min && num <= max;
      break;
    }
    case "eq": {
      if (typeof value === "string") {
        satisfied = String(citizenVal).toLowerCase().trim() === String(value).toLowerCase().trim();
      } else {
        satisfied = citizenVal === value;
      }
      break;
    }
    case "neq": {
      if (typeof value === "string") {
        satisfied = String(citizenVal).toLowerCase().trim() !== String(value).toLowerCase().trim();
      } else {
        satisfied = citizenVal !== value;
      }
      break;
    }
    case "in": {
      const list = Array.isArray(value) ? value.map((v) => String(v).toLowerCase().trim()) : [];
      if (list.length === 0) {
        satisfied = true;
      } else {
        satisfied = list.includes(String(citizenVal).toLowerCase().trim());
      }
      break;
    }
    case "is_true": {
      satisfied = Boolean(citizenVal) === true;
      break;
    }
    default:
      satisfied = false;
  }

  return {
    rule_id: id,
    label,
    status: satisfied ? "satisfied" : "violated",
    reason: satisfied
      ? `Satisfies: ${label}`
      : failure_message || `Did not meet condition: ${label}`,
    is_mandatory,
  };
}

export function evaluateSchemeEligibility(
  profile: CitizenProfile | null,
  scheme: Scheme,
): EligibilityEvaluation {
  const mandatoryRules = scheme.mandatory_rules || [];
  const results: ConditionResult[] = [];
  const satisfied: string[] = [];
  const failed: string[] = [];
  const missing: string[] = [];

  for (const rule of mandatoryRules) {
    const res = evaluateCondition(rule, profile);
    results.push(res);

    if (res.status === "satisfied") {
      satisfied.push(res.reason);
    } else if (res.status === "violated") {
      failed.push(res.reason);
    } else if (res.status === "missing_data") {
      missing.push(res.reason);
    }
  }

  let status: EligibilityStatus = "eligible";
  let nextStep =
    "You meet all mandatory published conditions. Prepare the required documents to apply.";

  if (failed.length > 0) {
    status = "not_eligible";
    nextStep = `Currently ineligible based on published policy: ${failed[0]}`;
  } else if (missing.length > 0) {
    status = "insufficient_information";
    nextStep = `Action required: Update your profile with missing information (${missing.length} field${missing.length > 1 ? "s" : ""}) to verify qualification.`;
  }

  let relevanceScore = 0;
  if (status === "eligible") {
    relevanceScore = 80;
    if (
      profile?.occupation &&
      scheme.tags?.some((t) => String(t).toLowerCase() === String(profile.occupation).toLowerCase())
    ) {
      relevanceScore += 10;
    }
    if (
      profile?.state &&
      scheme.mandatory_rules?.some(
        (r) => r.field === "state" && Array.isArray(r.value) && r.value.includes(profile.state),
      )
    ) {
      relevanceScore += 10;
    }
  } else if (status === "insufficient_information") {
    const completeness =
      mandatoryRules.length > 0 ? Math.round((satisfied.length / mandatoryRules.length) * 60) : 30;
    relevanceScore = completeness;
  } else {
    relevanceScore = Math.max(0, 20 - failed.length * 5);
  }

  return {
    scheme_id: scheme.id,
    scheme_name: scheme.name,
    short_name: scheme.short_name || scheme.name,
    department: scheme.department,
    status,
    satisfied_conditions: satisfied,
    failed_conditions: failed,
    missing_information: missing,
    conditions: results,
    next_step_summary: nextStep,
    relevance_score: Math.min(100, Math.max(0, relevanceScore)),
    scheme,
  };
}

export function rankSchemesDeterministically(
  profile: CitizenProfile | null,
  schemes: Scheme[],
): EligibilityEvaluation[] {
  const evaluations = (schemes || []).map((scheme) => evaluateSchemeEligibility(profile, scheme));

  const priority: Record<EligibilityStatus, number> = {
    eligible: 3,
    insufficient_information: 2,
    not_eligible: 1,
  };

  return evaluations.sort((a, b) => {
    const pDiff = (priority[b.status] || 0) - (priority[a.status] || 0);
    if (pDiff !== 0) return pDiff;
    const rDiff = (b.relevance_score || 0) - (a.relevance_score || 0);
    if (rDiff !== 0) return rDiff;
    return a.scheme_name.localeCompare(b.scheme_name);
  });
}

// Backward compatibility helper
export const checkEligibility = (profile: CitizenProfile, scheme: Scheme) => {
  const evalResult = evaluateSchemeEligibility(profile, scheme);
  return {
    scheme,
    eligible: evalResult.status === "eligible",
    status: evalResult.status,
    reasons:
      evalResult.status === "eligible"
        ? evalResult.satisfied_conditions
        : evalResult.failed_conditions.concat(evalResult.missing_information),
    score: evalResult.relevance_score,
  };
};

export const rankSchemes = (profile: CitizenProfile, schemes: Scheme[]) => {
  return rankSchemesDeterministically(profile, schemes).map((item) => ({
    scheme: item.scheme,
    eligible: item.status === "eligible",
    status: item.status,
    reasons:
      item.status === "eligible"
        ? item.satisfied_conditions
        : item.failed_conditions.concat(item.missing_information),
    score: item.relevance_score,
  }));
};

export const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
];
