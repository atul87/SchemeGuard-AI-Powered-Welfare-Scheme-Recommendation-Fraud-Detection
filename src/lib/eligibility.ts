export type Profile = {
  age: number | null;
  gender: string | null;
  income: number | null;
  category: string | null;
  occupation: string | null;
  state: string | null;
};

export type Scheme = {
  id: string;
  name: string;
  description: string;
  benefits: string | null;
  category_tags: string[];
  min_age: number | null;
  max_age: number | null;
  max_income: number | null;
  states: string[];
  gender: string;
  documents_required: string[];
  official_link: string | null;
  status: string;
};

export type EligibilityResult = {
  scheme: Scheme;
  eligible: boolean;
  reasons: string[];
  score: number;
};

export function checkEligibility(profile: Profile, scheme: Scheme): EligibilityResult {
  const reasons: string[] = [];
  let eligible = true;

  if (profile.age != null) {
    if (scheme.min_age != null && profile.age < scheme.min_age) {
      eligible = false;
      reasons.push(`Minimum age ${scheme.min_age}`);
    }
    if (scheme.max_age != null && profile.age > scheme.max_age) {
      eligible = false;
      reasons.push(`Maximum age ${scheme.max_age}`);
    }
  }

  if (profile.income != null && scheme.max_income != null && profile.income > scheme.max_income) {
    eligible = false;
    reasons.push(`Income must be <= Rs. ${scheme.max_income.toLocaleString("en-IN")}`);
  }

  if (scheme.states.length > 0 && profile.state && !scheme.states.includes(profile.state)) {
    eligible = false;
    reasons.push(`Only for: ${scheme.states.join(", ")}`);
  }

  if (
    scheme.gender !== "any" &&
    profile.gender &&
    profile.gender.toLowerCase() !== scheme.gender.toLowerCase()
  ) {
    eligible = false;
    reasons.push(`Only for ${scheme.gender}`);
  }

  // Recommendation score: category tag overlap + occupation match
  let score = 0;
  const profileTokens = [profile.category, profile.occupation]
    .filter(Boolean)
    .map((s) => s!.toLowerCase());
  for (const tag of scheme.category_tags) {
    if (profileTokens.some((t) => tag.toLowerCase().includes(t) || t.includes(tag.toLowerCase()))) {
      score += 10;
    }
  }
  if (scheme.states.length > 0 && profile.state && scheme.states.includes(profile.state))
    score += 5;
  if (eligible) score += 3;

  return { scheme, eligible, reasons, score };
}

export function rankSchemes(profile: Profile, schemes: Scheme[]): EligibilityResult[] {
  return schemes
    .map((s) => checkEligibility(profile, s))
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score);
}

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
];
