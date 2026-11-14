/**
 * Policy-as-Code Deterministic Eligibility Engine for SchemeGuard
 *
 * CORE PRINCIPLE:
 * Never use ML or probabilistic heuristics to decide whether a citizen qualifies
 * for an authentic government welfare scheme. Eligibility is strictly deterministic,
 * evaluated against officially verified and versioned policy rules.
 *
 * 3 DETERMINISTIC OUTCOMES:
 * 1. "eligible"                 - Every mandatory policy condition is proven satisfied.
 * 2. "not_eligible"             - At least one mandatory policy condition is proven violated.
 * 3. "insufficient_information" - One or more mandatory profile attributes are missing.
 *                                 SchemeGuard never guesses or assumes missing data!
 */

/**
 * Evaluates a single rule condition against the citizen's profile.
 * @param {object} condition
 * @param {object} profile
 * @returns {object} { rule_id, label, status: "satisfied"|"violated"|"missing_data", reason, is_mandatory }
 */
export function evaluateCondition(condition, profile) {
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
  const citizenVal = profile ? profile[field] : undefined;

  // Handle missing profile data explicitly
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
      const [min, max] = Array.isArray(value) ? value : [0, Infinity];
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
        satisfied = true; // empty allowed list means unrestricted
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

/**
 * Deterministically evaluates a scheme's policy-as-code rules against a citizen profile.
 * @param {object} profile Citizen profile object
 * @param {object} scheme Verified scheme record
 * @returns {object} Detailed deterministic evaluation
 */
export function evaluateSchemeEligibility(profile, scheme) {
  const mandatoryRules = Array.isArray(scheme.mandatory_rules) ? scheme.mandatory_rules : [];
  const conditionalRules = Array.isArray(scheme.conditional_rules) ? scheme.conditional_rules : [];

  const results = [];
  const satisfied = [];
  const failed = [];
  const missing = [];

  // Evaluate all mandatory conditions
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

  // Determine the 3-state deterministic outcome
  let status = "eligible";
  let nextStep =
    "You meet all mandatory published conditions. Prepare the required documents to apply.";

  if (failed.length > 0) {
    status = "not_eligible";
    nextStep = `Currently ineligible based on published policy: ${failed[0]}`;
  } else if (missing.length > 0) {
    status = "insufficient_information";
    nextStep = `Action required: Update your profile with missing information (${missing.length} field${missing.length > 1 ? "s" : ""}) to verify qualification.`;
  }

  // Calculate an objective relevance score for sorting (0 - 100)
  // NOTE: Relevance does not alter the deterministic status. It only provides a sensible display order.
  let relevanceScore = 0;
  if (status === "eligible") {
    relevanceScore = 80;
    // Extra sector or keyword affinity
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
    status, // "eligible" | "not_eligible" | "insufficient_information"
    satisfied_conditions: satisfied,
    failed_conditions: failed,
    missing_information: missing,
    conditions: results,
    next_step_summary: nextStep,
    relevance_score: Math.min(100, Math.max(0, relevanceScore)),
    scheme,
  };
}

/**
 * Evaluates an entire catalog of verified schemes for a citizen and ranks them deterministically.
 * @param {object} profile Citizen profile
 * @param {Array<object>} schemes List of verified schemes
 * @returns {Array<object>} Ranked evaluation results
 */
export function rankSchemesDeterministically(profile, schemes) {
  const evaluations = (schemes || []).map((scheme) => evaluateSchemeEligibility(profile, scheme));

  // Sort order:
  // 1. Eligible first (ordered by relevance score)
  // 2. Insufficient information second (actionable for the citizen)
  // 3. Ineligible last
  const priority = {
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
