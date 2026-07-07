export function checkEligibility(profile, scheme) {
  const reasons = [];
  let eligible = true;

  const age = numberOrNull(profile?.age);
  const income = numberOrNull(profile?.income);

  if (age != null) {
    if (scheme.min_age != null && age < scheme.min_age) {
      eligible = false;
      reasons.push(`Minimum age ${scheme.min_age}`);
    }
    if (scheme.max_age != null && age > scheme.max_age) {
      eligible = false;
      reasons.push(`Maximum age ${scheme.max_age}`);
    }
  }

  if (income != null && scheme.max_income != null && income > scheme.max_income) {
    eligible = false;
    reasons.push(`Income must be <= Rs. ${Number(scheme.max_income).toLocaleString("en-IN")}`);
  }

  if (Array.isArray(scheme.states) && scheme.states.length > 0 && profile?.state) {
    if (!scheme.states.includes(profile.state)) {
      eligible = false;
      reasons.push(`Only for: ${scheme.states.join(", ")}`);
    }
  }

  if (scheme.gender && scheme.gender !== "any" && profile?.gender) {
    if (String(profile.gender).toLowerCase() !== String(scheme.gender).toLowerCase()) {
      eligible = false;
      reasons.push(`Only for ${scheme.gender}`);
    }
  }

  let score = eligible ? 20 : 0;
  const profileTokens = [
    profile?.category,
    profile?.occupation,
    profile?.gender === "female" ? "woman" : null,
    age != null && age >= 60 ? "senior" : null,
  ]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());

  for (const tag of scheme.category_tags ?? []) {
    const tagText = String(tag).toLowerCase();
    if (profileTokens.some((token) => tagText.includes(token) || token.includes(tagText))) {
      score += 14;
    }
  }

  if (
    Array.isArray(scheme.states) &&
    scheme.states.length > 0 &&
    profile?.state &&
    scheme.states.includes(profile.state)
  ) {
    score += 10;
  }
  if (scheme.max_income != null && income != null && income <= scheme.max_income) {
    score += 6;
  }
  if (scheme.min_age != null && age != null && age >= scheme.min_age) {
    score += 4;
  }

  return {
    scheme,
    eligible,
    reasons,
    score: Math.max(0, Math.min(100, score)),
  };
}

export function rankSchemes(profile, schemes) {
  return schemes
    .map((scheme) => checkEligibility(profile, scheme))
    .sort(
      (a, b) =>
        Number(b.eligible) - Number(a.eligible) ||
        b.score - a.score ||
        a.scheme.name.localeCompare(b.scheme.name),
    );
}

function numberOrNull(value) {
  if (value === "" || value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
