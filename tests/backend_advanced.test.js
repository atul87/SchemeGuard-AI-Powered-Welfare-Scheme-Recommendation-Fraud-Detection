import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../server/index.js";
import { isPrivateOrReservedIP, normalizeIPString } from "../server/services/fraud.js";
import { generateGroundedAssistantResponse } from "../server/services/chatbot.js";

let server;
let baseUrl;
let citizenToken;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve(null);
    });
  });

  // Register a citizen for authenticated testing
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `adv_citizen_${Date.now()}@test.gov`,
      password: "TestPassword123!",
      full_name: "Surendra Kumar",
    }),
  });
  const data = await res.json();
  citizenToken = data.token;
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("Advanced Backend Security & Intelligence Engine Suite", () => {
  describe("Advanced SSRF, Hex/Decimal & DNS Rebinding Defenses", () => {
    it("normalizes hex and dword decimal IP encodings correctly", () => {
      expect(normalizeIPString("0x7f000001")).toBe("127.0.0.1");
      expect(normalizeIPString("2130706433")).toBe("127.0.0.1");
      expect(normalizeIPString("::ffff:127.0.0.1")).toBe("127.0.0.1");
    });

    it("flags hex, decimal, and IPv4-mapped loopbacks as private/reserved", () => {
      expect(isPrivateOrReservedIP("0x7f000001")).toBe(true);
      expect(isPrivateOrReservedIP("2130706433")).toBe(true);
      expect(isPrivateOrReservedIP("::ffff:127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIP("::ffff:169.254.169.254")).toBe(true);
    });

    it("detects and blocks DNS rebinding proxy domains (e.g. nip.io, sslip.io)", () => {
      expect(isPrivateOrReservedIP("127.0.0.1.nip.io")).toBe(true);
      expect(isPrivateOrReservedIP("169.254.169.254.nip.io")).toBe(true);
      expect(isPrivateOrReservedIP("192-168-1-1.sslip.io")).toBe(true);
      expect(isPrivateOrReservedIP("app.localtest.me")).toBe(true);
    });

    it("blocks internal and cloud network TLDs", () => {
      expect(isPrivateOrReservedIP("metadata.google.internal")).toBe(true);
      expect(isPrivateOrReservedIP("kubernetes.default.svc.cluster.local")).toBe(true);
      expect(isPrivateOrReservedIP("router.lan")).toBe(true);
      expect(isPrivateOrReservedIP("gateway.corp")).toBe(true);
    });
  });

  describe("Grounded RAG Chatbot: Hallucination & Fake Scheme Rejection", () => {
    const mockSchemes = [
      {
        id: "pm-kisan",
        name: "Pradhan Mantri Kisan Samman Nidhi",
        short_name: "PM-KISAN",
        official_portal: "https://pmkisan.gov.in",
        last_verified_date: "2026-11-14",
        documents_required: [
          {
            name: "Aadhaar Card",
            purpose: "Identity",
            where_to_get: "UIDAI",
            is_mandatory: true,
          },
        ],
        application_steps: [{ step_number: 1, title: "Registration", instruction: "Apply online" }],
      },
    ];

    it("rejects ungrounded scheme document inquiry and issues citizen scam warning", () => {
      const response = generateGroundedAssistantResponse({
        message: "What documents do I need for PM Free Laptop Prize Scheme 2026?",
        schemes: mockSchemes,
      });

      expect(response.reply).toContain("Unverified Scheme Alert");
      expect(response.reply).toContain("No authentic Central or State Government Gazette record");
      expect(response.grounded_source).toContain("Zero-Hallucination");
    });

    it("rejects ungrounded scheme application guide and warns citizen", () => {
      const response = generateGroundedAssistantResponse({
        message: "How to apply for Sarkari iPhone Lottery Scheme?",
        schemes: mockSchemes,
      });

      expect(response.reply).toContain("Unverified Scheme Alert");
      expect(response.reply).toContain("No authentic government application portal was found");
    });

    it("does not hallucinate when citizen asks general document question without naming a scheme", () => {
      const response = generateGroundedAssistantResponse({
        message: "What documents do I need to prepare?",
        schemes: mockSchemes,
      });

      expect(response.reply).toContain("Which verified government scheme would you like to know");
    });
  });

  describe("Idempotency Middleware Protection", () => {
    it("returns cached idempotent response for repeated Idempotency-Key", async () => {
      const idempotencyKey = `idemp_${Date.now()}_${Math.random()}`;

      // First call
      const res1 = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          target_type: "url",
          content: "http://phishing-scheme-check.com/apply",
          reason: "Suspicious lookalike scheme domain",
        }),
      });

      expect(res1.status).toBe(201);
      const data1 = await res1.json();
      expect(data1.report).toBeDefined();

      // Second call with same idempotency key
      const res2 = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          target_type: "url",
          content: "http://phishing-scheme-check.com/apply",
          reason: "Suspicious lookalike scheme domain",
        }),
      });

      expect(res2.status).toBe(201);
      expect(res2.headers.get("X-Cache-Lookup")).toBe("HIT-IDEMPOTENT");
      const data2 = await res2.json();
      expect(data2.report.id).toBe(data1.report.id);
    });
  });

  describe("DPDP Act 2025 REST Endpoints", () => {
    it("exports citizen data via GET /api/profile/export", async () => {
      const res = await fetch(`${baseUrl}/profile/export`, {
        method: "GET",
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.statutory_notice).toContain("DPDP");
      expect(data.user_id).toBeDefined();
    });

    it("erases citizen demographic data via DELETE /api/profile", async () => {
      const res = await fetch(`${baseUrl}/profile`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.ok).toBe(true);
      expect(data.message).toContain("DPDP Act 2025");
    });
  });

  describe("Scheme Rule Versioning REST Endpoints", () => {
    it("retrieves version history and gazette provenance via GET /api/schemes/:id/versions", async () => {
      const res = await fetch(`${baseUrl}/schemes/pm-kisan/versions`, {
        method: "GET",
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.versions).toBeDefined();
      expect(data.versions.scheme_id).toBe("pm-kisan");
      expect(data.versions.current_version).toBeDefined();
      expect(data.versions.last_verified_date).toBeDefined();
    });
  });
});
