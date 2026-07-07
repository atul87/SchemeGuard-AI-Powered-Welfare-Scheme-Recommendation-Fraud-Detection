import { rankSchemes } from "./eligibility.js";
import { analyzeFraudInput } from "./fraud.js";

export function detectIntent(message) {
  const text = String(message ?? "").toLowerCase();
  if (/fraud|fake|scam|phishing|safe|otp|link|url|job|internship/.test(text)) return "fraud_check";
  if (/eligible|eligibility|qualify|apply for/.test(text)) return "eligibility";
  if (/suggest|recommend|scheme|yojana|scholarship|benefit/.test(text)) return "recommendation";
  if (/document|docs|how to apply|application|steps/.test(text)) return "application";
  if (/profile|income|age|category|state/.test(text)) return "profile";
  return "general";
}

export function extractEntities(message, schemes) {
  const text = String(message ?? "").toLowerCase();
  const scheme = schemes.find((item) => {
    const name = item.name.toLowerCase();
    return (
      text.includes(name) ||
      name.split(/\s+/).some((part) => part.length > 5 && text.includes(part))
    );
  });

  const incomeMatch = text.match(/(?:income|salary).{0,12}?(\d+(?:\.\d+)?)/);
  const ageMatch = text.match(/(?:age|aged).{0,12}?(\d{1,3})/);
  return {
    scheme,
    income: incomeMatch ? Number(incomeMatch[1]) : null,
    age: ageMatch ? Number(ageMatch[1]) : null,
  };
}

export function generateResponse({ message, profile, schemes, reportsCount = 0 }) {
  const intent = detectIntent(message);
  const entities = extractEntities(message, schemes);
  const effectiveProfile = {
    ...(profile ?? {}),
    ...(entities.age ? { age: entities.age } : {}),
    ...(entities.income ? { income: entities.income } : {}),
  };

  if (intent === "fraud_check") {
    const result = analyzeFraudInput({
      text: message,
      inputType: /job|internship/i.test(message) ? "job" : "scheme",
      reportHits: reportsCount,
    });
    const reasonText = result.reasons.length
      ? ` Reasons: ${result.reasons.slice(0, 3).join("; ")}.`
      : "";
    return `Trust score: ${result.trustScore}/100. Verdict: ${result.label.toUpperCase()}.${reasonText} Do not share OTP, Aadhaar, bank details, or any fee unless you are on an official portal.`;
  }

  if (intent === "application") {
    const scheme =
      entities.scheme ??
      rankSchemes(effectiveProfile, schemes).find((item) => item.eligible)?.scheme ??
      schemes[0];
    if (!scheme)
      return "I could not find a matching scheme yet. Add schemes in the admin panel first.";
    return [
      `For ${scheme.name}, prepare: ${scheme.documents_required.join(", ") || "basic identity and income documents"}.`,
      `Apply only through: ${scheme.official_link || "the official department portal"}.`,
      "Keep copies of acknowledgement numbers and never pay unofficial processing fees.",
    ].join(" ");
  }

  if (intent === "eligibility" || intent === "recommendation") {
    if (!profile && !entities.age && !entities.income) {
      return "Please complete your profile with age, income, category, occupation, and state. Then I can show accurate eligible schemes and reasons.";
    }

    const ranked = rankSchemes(effectiveProfile, schemes).slice(0, 5);
    if (ranked.length === 0) return "No schemes are available in the database yet.";

    const lines = ranked.map((item, index) => {
      const verdict = item.eligible
        ? "eligible"
        : `not eligible (${item.reasons.join(", ") || "profile mismatch"})`;
      return `${index + 1}. ${item.scheme.name}: ${verdict}, match ${item.score}/100`;
    });
    return `Top matches:\n${lines.join("\n")}`;
  }

  if (intent === "profile") {
    return "Your profile drives eligibility and ranking. The most important fields are age, annual income, category, occupation, gender, and state.";
  }

  return "I can help you find eligible government schemes, explain application documents, check suspicious messages or URLs, and guide you through reporting scams.";
}
