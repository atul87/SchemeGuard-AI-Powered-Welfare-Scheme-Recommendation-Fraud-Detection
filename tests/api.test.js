import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../server/index.js";

let server;
let baseUrl;
let citizenToken;
let citizenId;
let adminToken;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve(null);
    });
  });
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("SchemeGuard End-to-End API Integration Suite", () => {
  const testEmail = `citizen_${Date.now()}@test.gov`;
  const testPassword = "ValidPassword123!";

  it("registers a new citizen user", async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        full_name: "Rameshwar Prasad",
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.token).toBeDefined();
    expect(data.user.email).toBe(testEmail);
    expect(data.user.full_name).toBe("Rameshwar Prasad");
    citizenToken = data.token;
    citizenId = data.user.id;
  });

  it("authenticates the citizen via login", async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.token).toBeDefined();
    expect(data.user.id).toBe(citizenId);
  });

  it("updates and retrieves citizen profile with DPDP 2025 compliance fields", async () => {
    const profilePayload = {
      full_name: "Rameshwar Prasad",
      age: 42,
      gender: "male",
      income: 180000,
      state: "Bihar",
      occupation: "farmer",
      category: "OBC",
    };

    const updateRes = await fetch(`${baseUrl}/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${citizenToken}`,
      },
      body: JSON.stringify(profilePayload),
    });

    expect(updateRes.status).toBe(200);
    const updateData = await updateRes.json();
    expect(updateData.profile.occupation).toBe("farmer");
    expect(updateData.profile.income).toBe(180000);

    const getRes = await fetch(`${baseUrl}/profile`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    expect(getRes.status).toBe(200);
    const getData = await getRes.json();
    expect(getData.profile.state).toBe("Bihar");
    expect(getData.profile.age).toBe(42);
  });

  it("fetches verified statutory schemes catalog with rule versions and sources", async () => {
    const res = await fetch(`${baseUrl}/schemes`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.schemes)).toBe(true);
    expect(data.schemes.length).toBeGreaterThan(0);

    const pmKisan = data.schemes.find((s) => s.id === "pm-kisan");
    expect(pmKisan).toBeDefined();
    expect(pmKisan.rule_version).toBeDefined();
    expect(pmKisan.official_portal).toContain("pmkisan.gov.in");
    expect(pmKisan.documents_required.length).toBeGreaterThan(0);
  });

  it("evaluates deterministic policy-as-code eligibility", async () => {
    const res = await fetch(`${baseUrl}/eligibility/check`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${citizenToken}`,
      },
      body: JSON.stringify({ schemeId: "pm-kisan" }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.result).toBeDefined();
    // Rameshwar is a 42-year old farmer earning 180,000 -> eligible for PM-KISAN
    expect(data.result.status).toBe("eligible");
    expect(data.result.satisfied_conditions.length).toBeGreaterThan(0);
  });

  it("generates the signature Citizen Scheme Passport", async () => {
    const res = await fetch(`${baseUrl}/passport`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.passport).toBeDefined();
    expect(data.passport.passport_id).toContain("SG-");
    expect(data.passport.citizen.name).toBe("Rameshwar Prasad");
    expect(data.passport.citizen.readiness_percentage).toBe(100);

    // Summary metrics
    expect(data.passport.summary_metrics.eligible_count).toBeGreaterThan(0);
    expect(Array.isArray(data.passport.eligible_schemes)).toBe(true);
    expect(Array.isArray(data.passport.unified_document_checklist)).toBe(true);
    expect(data.passport.unified_document_checklist.length).toBeGreaterThan(0);
    expect(Array.isArray(data.passport.action_checklist)).toBe(true);
  });

  describe("Multi-Layer Fraud & SSRF Guard Intelligence", () => {
    it("confirms genuine official government portal with high trust score", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Check your PM-KISAN installment status on https://pmkisan.gov.in official portal",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("safe");
      expect(data.trustScore).toBeGreaterThanOrEqual(80);
      expect(data.urls[0].isGov).toBe(true);
    });

    it("blocks SSRF attack targeting internal IP / cloud metadata", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Login to verify your pension http://169.254.169.254/latest/meta-data/credentials",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.trustScore).toBe(0);
      expect(
        data.reasons.some(
          (r) => r.toLowerCase().includes("ssrf") || r.toLowerCase().includes("internal"),
        ),
      ).toBe(true);
    });

    it("flags Punycode and homoglyph spoofing attempts", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Register for free laptop scheme: https://xn--pmkisan-e3a.com/apply",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.trustScore).toBeLessThanOrEqual(30);
      expect(
        data.reasons.some(
          (r) => r.toLowerCase().includes("punycode") || r.toLowerCase().includes("impersonat"),
        ),
      ).toBe(true);
    });

    it("detects multilingual advance-fee UPI scam messages", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Congratulations! Aapko Sarkar ki taraf se 50000 approve hua hai. Registration fee Rs 500 turant UPI se bhejo.",
          inputType: "message",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.detected_scam_categories).toContain("advance_fee");
    });

    it("validates authentic file inspection via SHA-256 calculation", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Government Sanction Letter Verification",
          inputType: "file",
          fileMeta: {
            fileName: "Sanction_Order.pdf",
            fileSize: 45020,
            fileType: "application/pdf",
          },
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.file_inspection).toBeDefined();
      expect(data.file_inspection.sha256).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  describe("Grounded Multilingual Chatbot Assistant", () => {
    it("provides grounded scheme information with official source citation", async () => {
      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          message: "Tell me about PM KISAN scheme benefits and documents required",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.reply).toBeDefined();
      expect(data.scheme_id).toBe("pm-kisan");
      expect(data.grounded_source).toContain("pmkisan.gov.in");
    });

    it("extracts citizen demographic attributes into suggested profile patches", async () => {
      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          message: "I am a 21 years old student living in Uttar Pradesh",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.suggested_profile_patch).toBeDefined();
      expect(data.suggested_profile_patch.age).toBe(21);
      expect(data.suggested_profile_patch.occupation).toBe("student");
      expect(data.suggested_profile_patch.state).toBe("Uttar Pradesh");
    });
  });

  describe("Community Scam Reporting", () => {
    it("submits a scam report and lists citizen reports", async () => {
      const postRes = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          target_type: "message",
          content: "Received fake SMS offering free scooters for women, asking for Aadhaar OTP",
          reason: "Suspected credential harvesting scam",
        }),
      });

      expect(postRes.status).toBe(201);
      const postData = await postRes.json();
      expect(postData.report.id).toBeDefined();

      const getRes = await fetch(`${baseUrl}/reports/mine`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });
      expect(getRes.status).toBe(200);
      const getData = await getRes.json();
      expect(getData.reports.some((r) => r.id === postData.report.id)).toBe(true);
    });
  });

  describe("Administrative Oversight & Governance", () => {
    it("logs in with seeded admin credentials and retrieves system telemetry", async () => {
      const loginRes = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@schemeguard.test",
          password: "admin123",
        }),
      });

      expect(loginRes.status).toBe(200);
      const loginData = await loginRes.json();
      expect(loginData.user.role).toBe("admin");
      adminToken = loginData.token;

      const dashRes = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      expect(dashRes.status).toBe(200);
      const dashData = await dashRes.json();
      expect(dashData.schemesCount).toBeGreaterThan(0);
      expect(Array.isArray(dashData.schemes)).toBe(true);
      expect(Array.isArray(dashData.fraudChecks)).toBe(true);
      expect(Array.isArray(dashData.reports)).toBe(true);
      expect(Array.isArray(dashData.threatLogs)).toBe(true);
    });

    it("rejects unauthorized non-admin access to admin dashboard", async () => {
      const res = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(403);
    });
  });
});
