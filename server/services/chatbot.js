/**
 * SchemeGuard Grounded Multilingual Virtual Assistant & RAG Engine
 *
 * CORE ARCHITECTURAL PRINCIPLES:
 * 1. Grounded Answer Verification: Never hallucinate eligibility rules or document lists.
 *    Every factual statement must be grounded in verified scheme records.
 * 2. Conversational Profile Completion: Extracts missing profile attributes from chat
 *    and prompts the citizen to confirm updates, moving schemes from
 *    "insufficient_information" to "eligible".
 * 3. Traceable Provenance: Every guidance answer includes official source citations.
 * 4. Bilingual Support: Handles English, Hindi (Devanagari), and Hinglish queries seamlessly.
 */

import { evaluateSchemeEligibility, rankSchemesDeterministically } from "./eligibility.js";
import { runFraudIntelligencePipeline } from "./fraud.js";

const INTENT_PATTERNS = {
  fraud: [
    /fraud|fake|scam|phishing|safe|suspicious|real\s*or\s*fake|is\s*this\s*link|verify\s*link/i,
    /फर्जी|धोखा|फ्रॉड|नकली|स्कैम|सच्चा\s*है\s*या\s*झूठा|लिंक\s*सुरक्षित/u,
    /scam\s*hai\s*kya|fake\s*hai|asli\s*hai|paisa\s*mang\s*raha/i,
  ],
  documents: [
    /document|documents|paper|docs|certificate|proof|what\s*to\s*bring|required/i,
    /दस्तावेज|कागजात|डॉक्यूमेंट|प्रमाण\s*पत्र|क्या\s*चाहिए/u,
    /kya\s*kagaj\s*chahiye|documents\s*kya\s*lagega|certificate\s*kaha\s*se\s*milega/i,
  ],
  application: [
    /how\s*to\s*apply|application\s*step|process|portal|register|procedure/i,
    /आवेदन\s*कैसे\s*करें|फॉर्म\s*कैसे\s*भरें|पंजीकरण\s*प्रक्रिया/u,
    /kaise\s*apply\s*kare|form\s*kaise\s*bhare|portal\s*par\s*kya\s*karna\s*hai/i,
  ],
  eligibility: [
    /eligible|eligibility|qualify|can\s*i\s*get|am\s*i\s*eligible|qualifications/i,
    /पात्रता|योग्य|क्या\s*मुझे\s*मिलेगा|कौन\s*पात्र\s*है/u,
    /kya\s*main\s*eligible\s*hu|mujhe\s*mil\s*sakta\s*hai|patrata\s*kya\s*hai/i,
  ],
  profile_completion: [
    /i\s*am\s*(\d{1,3})\s*(years?\s*old)?|my\s*income\s*is|i\s*live\s*in|i\s*am\s*a\s*(student|farmer|woman)/i,
    /मेरी\s*उम्र|मेरी\s*आय|मैं\s*रहता\s*हूँ|मैं\s*छात्र\s*हूँ|मैं\s*किसान/u,
    /meri\s*age|income\s*hai|main\s*rahta\s*hu|main\s*student\s*hu/i,
  ],
};

/**
 * Detects citizen intent from natural language query.
 */
export function detectCitizenIntent(message) {
  const text = String(message || "").trim();
  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    if (patterns.some((p) => p.test(text))) {
      return intent;
    }
  }
  return "general_guidance";
}

/**
 * Extracts demographic entities from message for conversational profile completion.
 */
export function extractCitizenEntities(message, schemes = []) {
  const text = String(message || "");
  const extracted = {};

  // Age extraction (e.g. "22 years old", "age 25", "28 saal")
  const ageMatch =
    text.match(/\b(?:age|aged|am)\s*[:=]?\s*(\d{1,2})\b/i) ||
    text.match(/\b(\d{1,2})\s*(?:years?\s*old|yrs?\s*old|saal)\b/i);
  if (ageMatch) {
    const ageNum = parseInt(ageMatch[1], 10);
    if (ageNum >= 5 && ageNum <= 100) extracted.age = ageNum;
  }

  // Income extraction (e.g. "income 2.5 lakh", "250000 per year", "income 200000")
  const lakhMatch = text.match(
    /(?:income|salary|kamai|aay)\s*(?:is|of|hai)?\s*[:=]?\s*₹?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)/i,
  );
  if (lakhMatch) {
    extracted.income = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else {
    const directIncomeMatch = text.match(
      /(?:income|salary|kamai|aay)\s*(?:is|of|hai)?\s*[:=]?\s*₹?\s*(\d{4,8})\b/i,
    );
    if (directIncomeMatch) {
      extracted.income = parseInt(directIncomeMatch[1], 10);
    }
  }

  // Occupation extraction
  if (/\b(?:farmer|kisan|agricultur(?:e|ist))\b/i.test(text)) extracted.occupation = "farmer";
  else if (/\b(?:student|padhai|college|school|university|studying)\b/i.test(text))
    extracted.occupation = "student";
  else if (/\b(?:self-employed|businessman|dukan|vyapar|shopkeeper)\b/i.test(text))
    extracted.occupation = "self-employed";
  else if (/\b(?:artisan|karigar|craftsperson|weaver)\b/i.test(text))
    extracted.occupation = "artisan";
  else if (/\b(?:worker|labour|majdoor|daily\s*wage)\b/i.test(text))
    extracted.occupation = "worker";

  // Gender extraction
  if (/\b(?:woman|female|mahila|aurat|girl)\b/i.test(text)) extracted.gender = "female";
  else if (/\b(?:man|male|purush|boy)\b/i.test(text)) extracted.gender = "male";

  // Category extraction
  if (/\b(?:sc|scheduled\s*caste)\b/i.test(text)) extracted.category = "sc";
  else if (/\b(?:st|scheduled\s*tribe)\b/i.test(text)) extracted.category = "st";
  else if (/\b(?:obc|backward\s*class)\b/i.test(text)) extracted.category = "obc";

  // State extraction
  const STATES = [
    "Andhra Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Delhi",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Tamil Nadu",
    "Telangana",
    "Uttar Pradesh",
    "West Bengal",
  ];
  for (const st of STATES) {
    const rx = new RegExp(`\\b${st}\\b`, "i");
    if (rx.test(text)) {
      extracted.state = st;
      break;
    }
  }

  // Scheme entity matching
  const query = text.toLowerCase();
  const normalizedQuery = query.replace(/[-_]/g, " ");

  const matchedScheme = schemes.find((s) => {
    const nameLower = (s.name || "").toLowerCase();
    const shortLower = (s.short_name || "").toLowerCase();
    const slugLower = (s.slug || s.id || "").toLowerCase();

    if (shortLower && shortLower.length >= 2 && query.includes(shortLower)) return true;
    if (
      shortLower &&
      shortLower.length >= 2 &&
      normalizedQuery.includes(shortLower.replace(/[-_]/g, " "))
    )
      return true;

    if (slugLower && slugLower.length >= 3 && query.includes(slugLower)) return true;
    if (
      slugLower &&
      slugLower.length >= 3 &&
      normalizedQuery.includes(slugLower.replace(/[-_]/g, " "))
    )
      return true;

    if (nameLower && nameLower.length >= 4 && query.includes(nameLower)) return true;
    if (
      nameLower &&
      nameLower.length >= 4 &&
      normalizedQuery.includes(nameLower.replace(/[-_]/g, " "))
    )
      return true;

    return false;
  });

  return {
    extracted_demographics: extracted,
    matched_scheme: matchedScheme || null,
  };
}

/**
 * Generates an authoritative, source-grounded response.
 */
export function generateGroundedAssistantResponse({
  message,
  profile,
  schemes = [],
  reportHits = 0,
}) {
  const intent = detectCitizenIntent(message);
  const { extracted_demographics, matched_scheme } = extractCitizenEntities(message, schemes);

  // Merge conversational extraction into effective profile
  const effectiveProfile = {
    ...(profile || {}),
    ...extracted_demographics,
  };

  // Case 1: Fraud or Scam Check query
  if (intent === "fraud") {
    const fraudReport = runFraudIntelligencePipeline({
      text: message,
      inputType: /job|recruitment/i.test(message) ? "job" : "scheme",
      reportHits,
    });

    const isFraud = fraudReport.label === "fraud";
    const isSuspicious = fraudReport.label === "suspicious";

    const statusBadge = isFraud
      ? "🚨 HIGH RISK: LIKELY FRAUD"
      : isSuspicious
        ? "⚠️ CAUTION: SUSPICIOUS SIGNALS DETECTED"
        : "✅ NO OBVIOUS FRAUD DETECTED";

    const reasonsList =
      fraudReport.reasons.length > 0
        ? `\nEvidence:\n• ${fraudReport.reasons.slice(0, 3).join("\n• ")}`
        : "";

    const precautions = `\nPrecautions:\n• ${fraudReport.recommended_precautions.slice(0, 2).join("\n• ")}`;

    return {
      reply: `${statusBadge} (Trust Score: ${fraudReport.trustScore}/100)${reasonsList}${precautions}\n\nRemember: Genuine government schemes never charge processing fees or ask for OTPs over message.`,
      intent,
      grounded_source: "SchemeGuard Fraud Intelligence Engine v2.5",
      detected_entities: extracted_demographics,
    };
  }

  // Case 2: Document requirements inquiry
  if (intent === "documents") {
    const hasSchemeKeyword =
      /(scheme|yojana|yojna|kisan|loan|scholarship|pension|awas|bima|vima)/i.test(message);
    if (!matched_scheme && hasSchemeKeyword) {
      return {
        reply:
          "⚠️ **Unverified Scheme Alert**: No authentic Central or State Government Gazette record was found matching this scheme name in SchemeGuard.\n\nWe do not provide document checklists for unverified programs to protect citizens from credential theft. Please verify authentic welfare on the official myScheme portal (https://myscheme.gov.in) or scan the suspicious message using our Fraud Scanner.",
        intent,
        grounded_source: "SchemeGuard Zero-Hallucination Grounding Engine",
      };
    }

    const targetScheme = matched_scheme;
    if (!targetScheme) {
      return {
        reply:
          "Which verified government scheme would you like to know the required documents for? (e.g., PM-KISAN, Ayushman Bharat, PM Ujjwala, Post-Matric Scholarship).",
        intent,
      };
    }

    const docs = targetScheme.documents_required || [];
    const docLines = docs
      .map((d, i) => {
        const altText = d.alternatives?.length
          ? ` [Alternatives: ${d.alternatives.join(", ")}]`
          : "";
        return `${i + 1}. **${d.name}**\n   - Purpose: ${d.purpose}\n   - Where to get: ${d.where_to_get}${altText}`;
      })
      .join("\n\n");

    return {
      reply: `Here are the verified document requirements for **${targetScheme.name}** (${targetScheme.short_name}):\n\n${docLines}\n\n*Source: Official guidelines verified on ${targetScheme.last_verified_date} (${targetScheme.official_portal})*`,
      intent,
      grounded_source: targetScheme.source_document_url || targetScheme.official_portal,
      scheme_id: targetScheme.id,
    };
  }

  // Case 3: Application process inquiry
  if (intent === "application") {
    const hasSchemeKeyword =
      /(scheme|yojana|yojna|kisan|loan|scholarship|pension|awas|bima|vima)/i.test(message);
    if (!matched_scheme && hasSchemeKeyword) {
      return {
        reply:
          "⚠️ **Unverified Scheme Alert**: No authentic government application portal was found for this scheme name. Never submit applications or pay processing fees on unverified websites.",
        intent,
        grounded_source: "SchemeGuard Zero-Hallucination Grounding Engine",
      };
    }

    const targetScheme = matched_scheme;
    if (!targetScheme) {
      return {
        reply:
          "Please specify which verified scheme you want to apply for (e.g., PM Ujjwala, PM SVANidhi, Mudra Loan).",
        intent,
      };
    }

    const steps = targetScheme.application_steps || [];
    const stepLines = steps
      .map((s) => `${s.step_number}. **${s.title}**: ${s.instruction}`)
      .join("\n");

    return {
      reply: `Here is the official step-by-step application guide for **${targetScheme.name}**:\n\n${stepLines}\n\nOfficial Application Portal: [${targetScheme.official_portal}](${targetScheme.official_portal})\n\n⚠️ **Safety rule**: Complete your application only on the official government portal. Never pay unofficial third-party agents.`,
      intent,
      grounded_source: targetScheme.official_portal,
      scheme_id: targetScheme.id,
    };
  }

  // Case 4: Eligibility / Recommendation inquiry
  if (intent === "eligibility" || Object.keys(extracted_demographics).length > 0) {
    // If specific scheme mentioned
    if (matched_scheme) {
      const evalResult = evaluateSchemeEligibility(effectiveProfile, matched_scheme);
      let answer = "";

      if (evalResult.status === "eligible") {
        answer = `✅ **You qualify for ${matched_scheme.name}** based on your profile!\n\nSatisfied conditions:\n• ${evalResult.satisfied_conditions.join("\n• ")}\n\nNext step: ${evalResult.next_step_summary}`;
      } else if (evalResult.status === "insufficient_information") {
        answer = `ℹ️ **Information needed for ${matched_scheme.name}**:\n\nTo confirm your eligibility, we need the following details:\n• ${evalResult.missing_information.join("\n• ")}\n\nWould you like to provide these details now?`;
      } else {
        answer = `❌ **You are currently not eligible for ${matched_scheme.name}** under official policy:\n\nReason:\n• ${evalResult.failed_conditions.join("\n• ")}`;
      }

      return {
        reply: `${answer}\n\nOfficial Guidelines: [${matched_scheme.short_name} Portal](${matched_scheme.official_portal})`,
        intent,
        grounded_source: matched_scheme.official_portal,
        scheme_id: matched_scheme.id,
        suggested_profile_patch:
          Object.keys(extracted_demographics).length > 0 ? extracted_demographics : null,
      };
    }

    // Rank across all schemes
    const ranked = rankSchemesDeterministically(effectiveProfile, schemes);
    const eligibleMatches = ranked.filter((r) => r.status === "eligible");
    const pendingMatches = ranked.filter((r) => r.status === "insufficient_information");

    let replyText = "";
    if (eligibleMatches.length > 0) {
      const topList = eligibleMatches
        .slice(0, 3)
        .map((r, i) => `${i + 1}. **${r.short_name}**: ${r.scheme.brief}`)
        .join("\n\n");
      replyText += `Found **${eligibleMatches.length} verified schemes** you qualify for:\n\n${topList}\n\n`;
    }

    if (pendingMatches.length > 0) {
      replyText += `There are also **${pendingMatches.length} potential schemes** waiting for verification. Provide missing details like annual income or category to unlock them.`;
    }

    if (!replyText) {
      replyText =
        "Based on your current demographic parameters, no active central or state schemes directly match. You can adjust your profile details or browse the full Scheme Catalog.";
    }

    return {
      reply: replyText,
      intent,
      grounded_source: "Verified SchemeGuard Policy-as-Code Engine",
      suggested_profile_patch:
        Object.keys(extracted_demographics).length > 0 ? extracted_demographics : null,
    };
  }

  // Fallback general guidance
  return {
    reply:
      "Hello! I am your SchemeGuard Citizen Welfare Assistant. I can help you:\n1. Check which government schemes you qualify for\n2. Explain required documents and official application steps\n3. Scan suspicious SMS messages, WhatsApp job offers, and URLs for fraud\n4. Generate your personalized Scheme Passport.\n\nWhat would you like assistance with today?",
    intent: "general_guidance",
    grounded_source: "SchemeGuard Knowledge Engine",
  };
}
