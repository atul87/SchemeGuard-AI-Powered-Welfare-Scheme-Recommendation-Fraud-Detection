const TEXT_HEURISTICS = [
  {
    pattern:
      /pay\s*(a\s*)?(fee|processing|charge|amount)|registration\s*fee|processing\s*fee|security\s*deposit/i,
    reason: "Text: asks for money or processing fee",
    weight: 14,
  },
  {
    pattern: /share\s*(your\s*)?otp|send\s*otp|one\s*time\s*password/i,
    reason: "Text: requests OTP",
    weight: 22,
  },
  {
    pattern: /aadhaar\s*(number|card|no)|pan\s*(number|card)/i,
    reason: "Text: requests sensitive identity details",
    weight: 12,
  },
  {
    pattern: /bank\s*(account|details)|debit\s*card|credit\s*card|cvv|\bpin\b/i,
    reason: "Text: requests banking details",
    weight: 20,
  },
  {
    pattern: /urgent|immediately|limited\s*time|expires?\s*(soon|today)|last\s*day/i,
    reason: "Text: urgency or time pressure",
    weight: 8,
  },
  {
    pattern: /congrat(s|ulations)|you\s*(have\s*)?won|winner|lucky\s*draw/i,
    reason: "Text: prize or winner bait",
    weight: 10,
  },
  {
    pattern: /guarantee(d)?\s*(job|selection|approval|loan|benefit)/i,
    reason: "Text: unrealistic guarantee",
    weight: 10,
  },
  {
    pattern: /whats?app\s*(me\s*on|number|\+?\d)|telegram/i,
    reason: "Text: asks to move to private chat",
    weight: 8,
  },
  {
    pattern: /gov\.?in|sarkari|pradhan\s*mantri|pm[-\s]?kisan|yojana/i,
    reason: "Text: uses government branding",
    weight: 4,
  },
];

const JOB_HEURISTICS = [
  {
    pattern: /no\s*interview|direct\s*joining|joining\s*letter\s*today/i,
    reason: "Job: promises direct joining without verification",
    weight: 14,
  },
  {
    pattern: /work\s*from\s*home.*(earn|salary)|earn\s*(\d|rs|inr).*(daily|per\s*day)/i,
    reason: "Job: unrealistic earning claim",
    weight: 12,
  },
  {
    pattern: /training\s*fee|uniform\s*fee|laptop\s*fee|refundable\s*deposit/i,
    reason: "Job: asks for upfront payment",
    weight: 22,
  },
  {
    pattern: /send\s*(documents|aadhaar|pan).*(whatsapp|telegram)/i,
    reason: "Job: asks for documents on private chat",
    weight: 14,
  },
];

const SUSPICIOUS_TLDS = /\.(xyz|top|club|tk|ml|ga|cf|gq|buzz|click|link|work|zip|mov)(\b|\/)/i;
const URL_SHORTENERS =
  /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|rebrand\.ly|is\.gd|cutt\.ly|shorturl\.at|rb\.gy)\b/i;
const LOOKALIKE_GOV =
  /(g0v|gov[-_.]?india|india[-_.]?gov|sarkari[-_.]?yojana|pmyojana|pm-?kisan[-_.]?(help|apply|reg)|yojana[-_.]?help)/i;

export function preprocessText(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[^\w\s:/.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractUrls(text) {
  const rx = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?)/gi;
  return Array.from(new Set((String(text).match(rx) ?? []).map((url) => url.toLowerCase())));
}

export function detectPhishingPattern(url) {
  const host = String(url)
    .replace(/^https?:\/\//, "")
    .split("/")[0];
  const signals = [];

  if (/^http:\/\//i.test(url)) {
    signals.push({ reason: `URL: insecure http link (${host})`, weight: 12 });
  }
  if (!/^https?:\/\//i.test(url)) {
    signals.push({ reason: `URL: missing visible protocol (${host})`, weight: 3 });
  }
  if (SUSPICIOUS_TLDS.test(url)) {
    signals.push({ reason: `URL: suspicious domain suffix (${host})`, weight: 16 });
  }
  if (URL_SHORTENERS.test(url)) {
    signals.push({ reason: `URL: shortened link hides destination (${host})`, weight: 12 });
  }
  if (LOOKALIKE_GOV.test(url)) {
    signals.push({ reason: `URL: look-alike government domain (${host})`, weight: 22 });
  }
  if (/^\d+\.\d+\.\d+\.\d+/.test(host)) {
    signals.push({ reason: `URL: raw IP address instead of domain (${host})`, weight: 16 });
  }
  if ((host.match(/-/g) ?? []).length >= 3) {
    signals.push({ reason: `URL: unusually hyphenated domain (${host})`, weight: 8 });
  }

  return signals;
}

export function checkBlacklist(url, blacklist = []) {
  const normalized = String(url).toLowerCase();
  return blacklist.some((item) => normalized.includes(String(item).toLowerCase()));
}

export function analyzeURL(text, blacklist = []) {
  const urls = extractUrls(text);
  const signals = [];
  for (const url of urls) {
    signals.push(...detectPhishingPattern(url));
    if (checkBlacklist(url, blacklist)) {
      signals.push({ reason: `URL: domain appears in community blacklist (${url})`, weight: 20 });
    }
  }
  return { urls, signals };
}

export function predictFraudText(text) {
  const clean = preprocessText(text);
  const signals = TEXT_HEURISTICS.filter((item) => item.pattern.test(clean));
  const weight = signals.reduce((sum, item) => sum + item.weight, 0);
  const confidence = Math.max(0.1, Math.min(0.98, weight / 70));
  const label = weight >= 46 ? "fraud" : weight >= 18 ? "suspicious" : "safe";
  return { label, confidence, signals };
}

export function analyzeJobText(text) {
  const clean = preprocessText(text);
  const signals = JOB_HEURISTICS.filter((item) => item.pattern.test(clean));
  const weight = signals.reduce((sum, item) => sum + item.weight, 0);
  const label = weight >= 30 ? "fraud" : weight >= 12 ? "suspicious" : "safe";
  return { label, confidence: Math.max(0.1, Math.min(0.95, weight / 52)), signals };
}

export function predictDeepfake({ inputType, mediaMeta }) {
  if (inputType !== "video") {
    return { label: "not_applicable", confidence: 0, signals: [] };
  }

  const confidence = Number(mediaMeta?.livenessConfidence);
  if (Number.isFinite(confidence)) {
    if (confidence < 45) {
      return {
        label: "fraud",
        confidence: 0.82,
        signals: [{ reason: "Video: low liveness confidence", weight: 24 }],
      };
    }
    if (confidence < 70) {
      return {
        label: "suspicious",
        confidence: 0.62,
        signals: [{ reason: "Video: medium liveness confidence", weight: 12 }],
      };
    }
  }

  return {
    label: "safe",
    confidence: 0.55,
    signals: [{ reason: "Video: no deepfake signal detected in prototype check", weight: 0 }],
  };
}

export function aggregateSignals(groups) {
  const flattened = groups.flatMap((group) => group ?? []);
  const byReason = new Map();
  for (const signal of flattened) {
    if (!signal?.reason) continue;
    const previous = byReason.get(signal.reason);
    if (!previous || previous.weight < signal.weight) {
      byReason.set(signal.reason, signal);
    }
  }
  return Array.from(byReason.values());
}

export function calculateTrustScore({ signals, reportHits = 0 }) {
  const signalPenalty = signals.reduce((sum, signal) => sum + (Number(signal.weight) || 0), 0);
  const reportPenalty = Math.min(18, reportHits * 6);
  const score = Math.round(Math.max(0, Math.min(100, 100 - signalPenalty - reportPenalty)));
  const label = score >= 75 ? "safe" : score >= 40 ? "suspicious" : "fraud";
  return { trustScore: score, label };
}

export function analyzeFraudInput({
  text,
  inputType = "scheme",
  mediaMeta = {},
  reportHits = 0,
  blacklist = [],
}) {
  const textResult = predictFraudText(text);
  const urlResult = analyzeURL(text, blacklist);
  const jobResult =
    inputType === "job"
      ? analyzeJobText(text)
      : { label: "not_applicable", confidence: 0, signals: [] };
  const videoResult = predictDeepfake({ inputType, mediaMeta });

  const reportSignals =
    reportHits > 0
      ? [
          {
            reason: `Crowd: ${reportHits} matching community report(s)`,
            weight: Math.min(18, reportHits * 6),
          },
        ]
      : [];

  const signals = aggregateSignals([
    textResult.signals,
    urlResult.signals,
    jobResult.signals,
    videoResult.signals.filter((signal) => signal.weight > 0),
    reportSignals,
  ]);

  const { trustScore, label } = calculateTrustScore({ signals, reportHits: 0 });
  return {
    label,
    trustScore,
    reasons: signals.map((signal) => signal.reason),
    urls: urlResult.urls,
    breakdown: {
      text: {
        label: textResult.label,
        confidence: textResult.confidence,
        reasons: textResult.signals.map((signal) => signal.reason),
      },
      url: {
        label:
          urlResult.signals.length >= 2
            ? "suspicious"
            : urlResult.signals.length === 0
              ? "safe"
              : "suspicious",
        confidence: Math.min(
          0.95,
          urlResult.signals.reduce((sum, signal) => sum + signal.weight, 0) / 60,
        ),
        reasons: urlResult.signals.map((signal) => signal.reason),
      },
      job: {
        label: jobResult.label,
        confidence: jobResult.confidence,
        reasons: jobResult.signals.map((signal) => signal.reason),
      },
      video: {
        label: videoResult.label,
        confidence: videoResult.confidence,
        reasons: videoResult.signals.map((signal) => signal.reason),
      },
    },
  };
}
