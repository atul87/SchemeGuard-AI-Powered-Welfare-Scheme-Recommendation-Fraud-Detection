import { describe, it, expect, beforeAll } from "vitest";
import {
  initStore,
  createUser,
  findUserByEmail,
  upsertProfile,
  getProfile,
  deleteProfile,
  exportUserData,
  saveScheme,
  findSchemeById,
  saveSchemeWithVersioning,
  getSchemeVersions,
  logActivity,
  listActivities,
  isMongoReady,
} from "../server/store.js";

describe("Database & Policy Storage Engine Suite", () => {
  beforeAll(async () => {
    await initStore();
  });

  describe("DPDP Act 2025: Data Minimization & Right to Erasure", () => {
    const testEmail = `dpdp_citizen_${Date.now()}@test.gov`;

    it("creates a citizen and stores demographic attributes", async () => {
      const user = await createUser({
        email: testEmail,
        password: "ValidPassword123!",
        full_name: "Kailash Satyarthi",
      });

      expect(user.id).toBeDefined();
      expect(user.email).toBe(testEmail.toLowerCase());

      const profile = await upsertProfile(user.id, {
        age: 35,
        income: 300000,
        state: "Madhya Pradesh",
        occupation: "social_worker",
        category: "general",
      });

      expect(profile.age).toBe(35);
      expect(profile.income).toBe(300000);
      expect(profile.state).toBe("Madhya Pradesh");
    });

    it("exports all personal citizen data in compliance with DPDP data portability", async () => {
      const user = await findUserByEmail(testEmail);
      expect(user).toBeDefined();

      const exportData = await exportUserData(user.id);
      expect(exportData.statutory_notice).toContain("DPDP");
      expect(exportData.user_id).toBe(user.id);
      expect(exportData.demographic_profile.state).toBe("Madhya Pradesh");
      expect(exportData.demographic_profile.age).toBe(35);
    });

    it("permanently erases citizen demographic profile under statutory Right to Erasure", async () => {
      const user = await findUserByEmail(testEmail);
      expect(user).toBeDefined();

      const erased = await deleteProfile(user.id);
      expect(erased).toBe(true);

      const afterErase = await getProfile(user.id);
      expect(afterErase).toBeNull();
    });
  });

  describe("Scheme Knowledge Engine: Rule Versioning & Gazette Provenance", () => {
    const testSchemeId = `test_scheme_versioning_${Date.now()}`;

    it("saves initial scheme at version v1.0", async () => {
      const scheme = await saveScheme({
        id: testSchemeId,
        name: "Test Solar Pump Subsidy",
        description: "Statutory solar pump subsidy for smallholders",
        min_age: 18,
        max_income: 200000,
        states: ["Rajasthan", "Gujarat"],
        rule_version: "v1.0",
        source_document_url: "https://raj.gov.in/gazette/2026/solar_pump.pdf",
      });

      expect(scheme.id).toBe(testSchemeId);
      expect(scheme.rule_version).toBe("v1.0");
      expect(scheme.rule_history).toEqual([]);
    });

    it("automatically detects rule changes, archives diffs, and bumps version to v1.1", async () => {
      const updated = await saveSchemeWithVersioning(
        {
          id: testSchemeId,
          name: "Test Solar Pump Subsidy",
          description: "Statutory solar pump subsidy for smallholders",
          min_age: 21, // changed from 18
          max_income: 300000, // changed from 200000
          states: ["Rajasthan", "Gujarat", "Haryana"], // added Haryana
          source_document_url: "https://raj.gov.in/gazette/2026/solar_pump_amendment_v2.pdf",
        },
        "admin@schemeguard.test",
      );

      expect(updated.rule_version).toBe("v1.1");
      expect(updated.rule_history.length).toBe(1);

      const archived = updated.rule_history[0];
      expect(archived.version).toBe("v1.0");
      expect(archived.changed_by).toBe("admin@schemeguard.test");
      expect(archived.change_summary).toContain("max_income");
      expect(archived.change_summary).toContain("min_age");
      expect(archived.previous_rules.max_income).toBe(200000);
      expect(archived.previous_rules.min_age).toBe(18);
    });

    it("retrieves complete statutory version timeline via getSchemeVersions", async () => {
      const versions = await getSchemeVersions(testSchemeId);
      expect(versions).toBeDefined();
      expect(versions.scheme_id).toBe(testSchemeId);
      expect(versions.current_version).toBe("v1.1");
      expect(versions.rule_history.length).toBe(1);
      expect(versions.rule_history[0].version).toBe("v1.0");
    });
  });

  describe("Security Anomaly & SIEM Burst Detection", () => {
    it("flags activity anomalies when threshold is exceeded", async () => {
      const testUserId = `anomaly_user_${Date.now()}`;

      // Simulate rapid burst of 9 events within a window
      let lastActivity;
      for (let i = 0; i < 9; i++) {
        lastActivity = await logActivity(testUserId, "rapid_query");
      }

      expect(lastActivity.anomaly).toBe(true);
      expect(lastActivity.threat_score).toBeGreaterThanOrEqual(50);

      const recentActivities = await listActivities({ userId: testUserId, limit: 10 });
      expect(recentActivities.length).toBe(9);
    });
  });
});
