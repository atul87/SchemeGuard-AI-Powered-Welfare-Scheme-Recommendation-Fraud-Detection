import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../server/index.js";

let server;
let baseUrl;
let citizenToken;
let citizenUserId;
let adminToken;
let submittedReportId;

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

describe("Complete End-to-End Fullstack System Test Suite", () => {
  const testCitizenEmail = `e2e_citizen_${Date.now()}@schemeguard.test`;
  const testPassword = "CitizenSecurePass123!";

  describe("1. System Health & Infrastructure Availability", () => {
    it("reports healthy enterprise status connected to database", async () => {
      const res = await fetch(`${baseUrl}/health`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.ok).toBe(true);
      expect(data.service).toContain("SchemeGuard");
      expect(data.version).toBe("2.5.0-enterprise");
      expect(["mongodb", "memory"]).toContain(data.database);
    });
  });

  describe("2. Citizen Identity, Authentication & Profile Lifecycle", () => {
    it("registers a brand-new citizen with encrypted credentials", async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testCitizenEmail,
          password: testPassword,
          full_name: "Ramsevak Yadav",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.token).toBeDefined();
      expect(data.user.email).toBe(testCitizenEmail.toLowerCase());
      expect(data.user.full_name).toBe("Ramsevak Yadav");
      expect(data.user.role).toBe("user");
      citizenToken = data.token;
      citizenUserId = data.user.id;
    });

    it("authenticates the citizen via login endpoint", async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testCitizenEmail,
          password: testPassword,
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.token).toBeDefined();
      expect(data.user.id).toBe(citizenUserId);
    });

    it("retrieves current authenticated citizen session (/auth/me)", async () => {
      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.email).toBe(testCitizenEmail.toLowerCase());
    });

    it("updates citizen demographic attributes with full state/occupation/income", async () => {
      const res = await fetch(`${baseUrl}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          age: 38,
          gender: "male",
          income: 180000,
          category: "obc",
          occupation: "farmer",
          state: "Uttar Pradesh",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.profile.age).toBe(38);
      expect(data.profile.income).toBe(180000);
      expect(data.profile.state).toBe("Uttar Pradesh");
      expect(data.profile.occupation).toBe("farmer");
    });

    it("retrieves updated demographic profile (/profile)", async () => {
      const res = await fetch(`${baseUrl}/profile`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.profile.occupation).toBe("farmer");
      expect(data.profile.category).toBe("obc");
    });
  });

  describe("3. Deterministic Policy-as-Code Welfare Discovery & Recommendations", () => {
    it("fetches the verified statutory schemes catalog with rule versions", async () => {
      const res = await fetch(`${baseUrl}/schemes`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.schemes.length).toBeGreaterThanOrEqual(5);

      const pmKisan = data.schemes.find((s) => s.id === "pm-kisan");
      expect(pmKisan).toBeDefined();
      expect(pmKisan.official_portal).toContain("https://pmkisan.gov.in");
      expect(pmKisan.verification_status).toBe("verified");
      expect(pmKisan.rule_version).toBeDefined();
    });

    it("deterministically evaluates citizen eligibility against published policies", async () => {
      const res = await fetch(`${baseUrl}/eligibility/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          schemeId: "pm-kisan",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.result).toBeDefined();
      expect(data.result.scheme_id).toBe("pm-kisan");
      expect(data.result.status).toBe("eligible");
      expect(data.result.satisfied_conditions.length).toBeGreaterThan(0);
    });

    it("returns ranked scheme recommendations tailored to citizen demographics", async () => {
      const res = await fetch(`${baseUrl}/recommendations?limit=6`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.recommendations).toBeDefined();
      expect(data.recommendations.length).toBeGreaterThan(0);

      // Eligible welfare should top the recommendation list
      expect(data.recommendations[0].status).toBe("eligible");
    });
  });

  describe("4. Signature Citizen Scheme Passport Generation", () => {
    it("generates authoritative Scheme Passport with unified document checklist", async () => {
      const res = await fetch(`${baseUrl}/passport`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      const passport = data.passport;

      expect(passport).toBeDefined();
      expect(passport.passport_id).toContain("SG-PASS-");
      expect(passport.citizen.name).toBe("Ramsevak Yadav");
      expect(passport.citizen.formatted_income).toBe("₹1,80,000");
      expect(passport.citizen.readiness_percentage).toBe(100);

      // Summary metrics
      expect(passport.summary_metrics.eligible_count).toBeGreaterThan(0);
      expect(passport.summary_metrics.unique_documents_required).toBeGreaterThan(0);

      // Unified document checklist
      expect(passport.unified_document_checklist.length).toBeGreaterThan(0);
      const aadhaarDoc = passport.unified_document_checklist.find((d) =>
        d.name.toLowerCase().includes("aadhaar"),
      );
      expect(aadhaarDoc).toBeDefined();
      expect(aadhaarDoc.where_to_get).toBeDefined();

      // Official application portals guarantee
      expect(passport.trust_guarantee.is_official_sources_only).toBe(true);
    });

    it("fetches step-by-step application guide for a qualified scheme", async () => {
      const res = await fetch(`${baseUrl}/application/pm-kisan`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.schemeName).toContain("Kisan");
      expect(data.officialLink).toContain("https://pmkisan.gov.in");
      expect(data.steps.length).toBeGreaterThanOrEqual(4);
      expect(data.documents.length).toBeGreaterThanOrEqual(2);
      expect(data.coverLetter).toContain("Ramsevak Yadav");
    });
  });

  describe("5. Multi-Layer Cyber Defense & SSRF Engine Verification", () => {
    it("assigns high trust score to authentic government portal (.gov.in)", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Official PM-KISAN installment portal: https://pmkisan.gov.in",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("safe");
      expect(data.trustScore).toBeGreaterThanOrEqual(80);
      expect(data.urls[0].isGov).toBe(true);
    });

    it("blocks SSRF attack targeting AWS/GCP cloud metadata link-local IP", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Verify pension metadata: http://169.254.169.254/latest/meta-data",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.trustScore).toBe(0);
      expect(data.reasons.some((r) => r.toLowerCase().includes("ssrf"))).toBe(true);
    });

    it("blocks SSRF attack using decimal dword IP encoding (2130706433 -> 127.0.0.1)", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Access local administrative service: http://2130706433/admin",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.trustScore).toBe(0);
    });

    it("detects Punycode spoofing attack impersonating government portal", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Click to receive scholarship: https://xn--pmkisan-e3a.com/apply",
          inputType: "url",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.trustScore).toBeLessThanOrEqual(30);
    });

    it("detects multilingual advance-fee UPI scam messages", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Congratulations! Sarkar ki taraf se 50000 approve hua hai. Registration fee Rs 500 turant UPI se bhejo.",
          inputType: "message",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.label).toBe("fraud");
      expect(data.detected_scam_categories).toContain("advance_fee");
    });

    it("inspects uploaded file and computes authentic SHA-256 digest", async () => {
      const res = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          text: "Aadhaar Card copy verification",
          inputType: "file",
          fileMeta: {
            fileName: "Aadhaar_Card.pdf",
            fileSize: 125400,
            fileType: "application/pdf",
          },
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.file_inspection).toBeDefined();
      expect(data.file_inspection.sha256).toMatch(/^[a-f0-9]{64}$/);
    });

    it("retrieves the citizen fraud scan history", async () => {
      const res = await fetch(`${baseUrl}/fraud/history?limit=10`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.checks.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("6. Grounded Multilingual Virtual Assistant (RAG Engine)", () => {
    it("provides grounded scheme information with official source citations", async () => {
      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          message: "What documents do I need for PM-KISAN?",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.reply).toContain("PM-KISAN");
      expect(data.reply).toContain("Aadhaar");
      expect(data.grounded_source).toBeDefined();
    });

    it("rejects ungrounded fictitious schemes and issues a scam warning", async () => {
      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          message: "What are the documents needed for Sarkari Free Car Lottery Scheme?",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.reply).toContain("Unverified Scheme Alert");
      expect(data.grounded_source).toContain("Zero-Hallucination");
    });

    it("conversational demographic extraction extracts citizen details", async () => {
      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
        },
        body: JSON.stringify({
          message: "I am a 25 years old student living in Maharashtra with income 1.5 lakh",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.suggested_profile_patch).toBeDefined();
      expect(data.suggested_profile_patch.age).toBe(25);
      expect(data.suggested_profile_patch.occupation).toBe("student");
      expect(data.suggested_profile_patch.state).toBe("Maharashtra");
      expect(data.suggested_profile_patch.income).toBe(150000);
    });
  });

  describe("7. Community Scam Reporting & Notification Pipeline", () => {
    it("submits a suspicious scam report with idempotency protection", async () => {
      const idempotencyKey = `e2e_idemp_${Date.now()}`;

      const res = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${citizenToken}`,
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          target_type: "message",
          content: "Pay 500 rupees immediately to claim subsidy link http://fake-kisan-portal.xyz",
          reason: "Asked for upfront fee through fake UPI QR code",
        }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.report.id).toBeDefined();
      expect(data.report.status).toBe("pending");
      submittedReportId = data.report.id;
    });

    it("fetches citizen's submitted reports list", async () => {
      const res = await fetch(`${baseUrl}/reports/mine`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.reports.some((r) => r.id === submittedReportId)).toBe(true);
    });

    it("lists notifications received by the citizen", async () => {
      const res = await fetch(`${baseUrl}/notifications`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data.notifications)).toBe(true);
      expect(data.notifications.length).toBeGreaterThan(0);
    });

    it("marks all notifications as read", async () => {
      const res = await fetch(`${baseUrl}/notifications/read-all`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.ok).toBe(true);
    });
  });

  describe("8. Administrative Oversight, SIEM Telemetry & Rule Versioning", () => {
    it("authenticates seeded platform admin credentials", async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@schemeguard.test",
          password: "admin123",
        }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.role).toBe("admin");
      adminToken = data.token;
    });

    it("retrieves full operations dashboard and security threat telemetry", async () => {
      const res = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.fraudChecks).toBeDefined();
      expect(data.schemesCount).toBeGreaterThanOrEqual(5);
      expect(data.usersCount).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(data.threatLogs)).toBe(true);
    });

    it("moderates and approves community scam report", async () => {
      const res = await fetch(`${baseUrl}/admin/reports/${submittedReportId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: "reviewed" }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.report.status).toBe("reviewed");
    });

    it("updates scheme rules and verifies automatic version bumping and diff archiving", async () => {
      // First get current versions
      const vBeforeRes = await fetch(`${baseUrl}/schemes/pm-kisan/versions`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const vBefore = await vBeforeRes.json();
      const initialVersion = vBefore.versions.current_version;

      // Update scheme with new income rule
      const updateRes = await fetch(`${baseUrl}/admin/schemes/pm-kisan`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          max_income: 350000,
          source_document_url: "https://pmkisan.gov.in/gazette/2026/revision.pdf",
        }),
      });

      expect(updateRes.status).toBe(200);
      const updated = await updateRes.json();
      expect(updated.scheme.max_income).toBe(350000);

      // Verify version was bumped
      const vAfterRes = await fetch(`${baseUrl}/schemes/pm-kisan/versions`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const vAfter = await vAfterRes.json();
      expect(vAfter.versions.rule_history.length).toBeGreaterThanOrEqual(1);
      expect(vAfter.versions.current_version).not.toBe(initialVersion);
    });
  });

  describe("9. Statutory DPDP Act 2025 Compliance Verification", () => {
    it("exports complete citizen machine-readable record (Data Portability)", async () => {
      const res = await fetch(`${baseUrl}/profile/export`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.statutory_notice).toContain("DPDP");
      expect(data.demographic_profile).toBeDefined();
      expect(data.demographic_profile.user_id).toBe(citizenUserId);
      expect(data.recent_fraud_checks.length).toBeGreaterThan(0);
      expect(data.community_scam_reports.length).toBeGreaterThan(0);
    });

    it("executes statutory Right to Erasure (DELETE /api/profile)", async () => {
      const res = await fetch(`${baseUrl}/profile`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${citizenToken}` },
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.ok).toBe(true);
      expect(data.message).toContain("DPDP Act 2025");

      // Verify demographic data is permanently gone
      const verifyRes = await fetch(`${baseUrl}/profile`, {
        headers: { Authorization: `Bearer ${citizenToken}` },
      });
      const verifyData = await verifyRes.json();
      expect(verifyData.profile).toBeNull();
    });
  });
});
