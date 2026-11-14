import { describe, it, expect } from "vitest";
import {
  isPrivateOrReservedIP,
  levenshteinDistance,
  inspectHomoglyphs,
  analyzeURLs,
  classifyTextContent,
  runFraudIntelligencePipeline,
} from "../server/services/fraud.js";

describe("Fraud Intelligence & Cybersecurity Pipeline", () => {
  describe("SSRF Protection & IP Filters", () => {
    it("flags internal loopback, private RFC1918, and AWS/GCP metadata IPs", () => {
      expect(isPrivateOrReservedIP("127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIP("localhost")).toBe(true);
      expect(isPrivateOrReservedIP("10.0.0.5")).toBe(true);
      expect(isPrivateOrReservedIP("192.168.1.1")).toBe(true);
      expect(isPrivateOrReservedIP("172.16.0.1")).toBe(true);
      expect(isPrivateOrReservedIP("169.254.169.254")).toBe(true); // Cloud metadata
      expect(isPrivateOrReservedIP("::1")).toBe(true);

      // Public IPs should not be flagged as private
      expect(isPrivateOrReservedIP("8.8.8.8")).toBe(false);
      expect(isPrivateOrReservedIP("pmkisan.gov.in")).toBe(false);
    });

    it("triggers ssrf_block penalty when internal IP is in URL", () => {
      const result = analyzeURLs(["http://169.254.169.254/latest/meta-data"]);
      expect(result.length).toBe(1);
      expect(result[0].signals.some((s) => s.type === "ssrf_block")).toBe(true);
    });
  });

  describe("Punycode & Homoglyph Spoof Detection", () => {
    it("flags Punycode xn-- domains", () => {
      const homoglyphs = inspectHomoglyphs("xn--pmkisan-e3a.com");
      expect(homoglyphs.some((h) => h.type === "punycode")).toBe(true);
    });

    it("detects Cyrillic character substitution mimicking Latin", () => {
      // Cyrillic 'о' (\u043E) in 'gоv.in'
      const homoglyphs = inspectHomoglyphs("g\u043Ev.in");
      expect(homoglyphs.some((h) => h.type === "homoglyph")).toBe(true);
    });
  });

  describe("Levenshtein Distance Typo-Squatting", () => {
    it("calculates exact edit distance", () => {
      expect(levenshteinDistance("kitten", "sitting")).toBe(3);
      expect(levenshteinDistance("pmkisan.gov.in", "pmkisan.gov.in")).toBe(0);
      expect(levenshteinDistance("pmkisam.gov.in", "pmkisan.gov.in")).toBe(1); // 1 typo
    });

    it("flags typo-squatted gov portal", () => {
      const urls = analyzeURLs(["http://pmkisam.gov.in/claim"]);
      expect(urls[0].signals.some((s) => s.type === "typosquatting")).toBe(true);
    });
  });

  describe("Multilingual Scam Pattern NLP", () => {
    it("detects advance-fee scam in English", () => {
      const res = classifyTextContent(
        "Congratulations! Pay Rs. 499 processing fee to claim PM-KISAN.",
      );
      expect(res.matched_categories).toContain("advance_fee");
    });

    it("detects advance-fee scam in Devanagari Hindi", () => {
      const res = classifyTextContent(
        "बधाई हो! अपनी योजना पाने के लिए 500 रुपये पंजीकरण शुल्क जमा करें।",
      );
      expect(res.matched_categories).toContain("advance_fee");
    });

    it("detects OTP harvesting in Hinglish", () => {
      const res = classifyTextContent("Dear citizen, verification ke liye turant apna OTP bhejo.");
      expect(res.matched_categories).toContain("credential_harvesting");
    });

    it("detects fake recruitment scam", () => {
      const res = classifyTextContent(
        "Direct joining letter today with no interview, laptop security fee required.",
      );
      expect(res.matched_categories).toContain("fake_employment");
    });
  });

  describe("End-to-End Pipeline & Trust Score", () => {
    it("assigns 'fraud' verdict (score < 40) to high-risk malicious inputs", () => {
      const malicious =
        "Claim Rs. 50000 free loan immediately! Pay Rs. 999 registration fee at http://pm-kisan-portal.xyz/apply and share OTP.";
      const report = runFraudIntelligencePipeline({ text: malicious });

      expect(report.label).toBe("fraud");
      expect(report.trustScore).toBeLessThan(40);
      expect(report.reasons.length).toBeGreaterThanOrEqual(2);
      expect(report.recommended_precautions.length).toBeGreaterThan(0);
    });

    it("assigns 'safe' verdict (score >= 75) to legitimate informative text", () => {
      const safe =
        "Read official guidelines about PM-KISAN Samman Nidhi on https://pmkisan.gov.in/ for eligible farmers.";
      const report = runFraudIntelligencePipeline({ text: safe });

      expect(report.label).toBe("safe");
      expect(report.trustScore).toBeGreaterThanOrEqual(75);
    });
  });
});
