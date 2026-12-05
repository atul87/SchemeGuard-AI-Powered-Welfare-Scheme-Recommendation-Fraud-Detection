import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../server/index.js";
import { areDemoAccountsEnabled } from "../server/store.js";

let server;
let baseUrl;
let userAToken;
let userBToken;
let adminToken;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve(null);
    });
  });

  const ts = Date.now();
  const resA = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `sec_user_a_${ts}@schemeguard.test`,
      password: "StrongPassword123!",
      full_name: "Security User A",
    }),
  });
  userAToken = (await resA.json()).token;

  const resB = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `sec_user_b_${ts}@schemeguard.test`,
      password: "StrongPassword123!",
      full_name: "Security User B",
    }),
  });
  userBToken = (await resB.json()).token;

  const resAdmin = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@schemeguard.test",
      password: "admin123",
    }),
  });
  adminToken = (await resAdmin.json()).token;
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("Production Security Hardening Suite", () => {
  describe("Demo account gating", () => {
    it("disables demo accounts by default when NODE_ENV is production", () => {
      const prevEnv = process.env.NODE_ENV;
      const prevFlag = process.env.ENABLE_DEMO_ACCOUNTS;
      try {
        process.env.NODE_ENV = "production";
        delete process.env.ENABLE_DEMO_ACCOUNTS;
        expect(areDemoAccountsEnabled()).toBe(false);

        process.env.ENABLE_DEMO_ACCOUNTS = "true";
        expect(areDemoAccountsEnabled()).toBe(true);

        process.env.NODE_ENV = "test";
        process.env.ENABLE_DEMO_ACCOUNTS = "false";
        expect(areDemoAccountsEnabled()).toBe(false);
      } finally {
        process.env.NODE_ENV = prevEnv;
        if (prevFlag === undefined) delete process.env.ENABLE_DEMO_ACCOUNTS;
        else process.env.ENABLE_DEMO_ACCOUNTS = prevFlag;
      }
    });
  });

  describe("Proxy trust & route-specific rate limiting", () => {
    it("sets trust proxy and accepts X-Forwarded-For without validation errors", async () => {
      expect(app.get("trust proxy")).toBe(1);

      const res = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
          "X-Forwarded-For": "203.0.113.42",
        },
        body: JSON.stringify({ message: "What is PM-KISAN?" }),
      });

      expect(res.status).toBe(200);
      expect(res.headers.get("ratelimit-limit")).toBe("30");
    });

    it("enforces rate-limit headers on report and admin endpoints", async () => {
      const reportRes = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
        },
        body: JSON.stringify({
          target_type: "url",
          content: "https://fake-welfare-bonus.example/claim",
          reason: "Suspected phishing domain",
        }),
      });
      expect(reportRes.status).toBe(201);
      expect(reportRes.headers.get("ratelimit-limit")).toBe("20");

      const adminRes = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(adminRes.status).toBe(200);
      expect(adminRes.headers.get("ratelimit-limit")).toBe("120");
    });
  });

  describe("Scoped idempotency cache", () => {
    it("replays same user + route idempotency key and isolates across users and routes", async () => {
      const sharedKey = `idem-key-${Date.now()}`;

      const firstA = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
          "Idempotency-Key": sharedKey,
        },
        body: JSON.stringify({
          target_type: "message",
          content: "User A unique scam report payload",
          reason: "Advance fee fraud",
        }),
      });
      expect(firstA.status).toBe(201);
      const dataA1 = await firstA.json();

      // Same user, same route, same key -> HIT-IDEMPOTENT
      const replayA = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
          "Idempotency-Key": sharedKey,
        },
        body: JSON.stringify({
          target_type: "message",
          content: "User A unique scam report payload",
          reason: "Advance fee fraud",
        }),
      });
      expect(replayA.status).toBe(201);
      expect(replayA.headers.get("X-Cache-Lookup")).toBe("HIT-IDEMPOTENT");
      const dataA2 = await replayA.json();
      expect(dataA2.report.id).toBe(dataA1.report.id);

      // Different user, same route, same key -> MUST NOT leak User A's report
      const userBRes = await fetch(`${baseUrl}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userBToken}`,
          "Idempotency-Key": sharedKey,
        },
        body: JSON.stringify({
          target_type: "message",
          content: "User B distinct scam report payload",
          reason: "Phishing link",
        }),
      });
      expect(userBRes.status).toBe(201);
      expect(userBRes.headers.get("X-Cache-Lookup")).toBeNull();
      const dataB = await userBRes.json();
      expect(dataB.report.id).not.toBe(dataA1.report.id);
      expect(dataB.report.content).toBe("User B distinct scam report payload");

      // Same user, different route, same key -> MUST NOT replay /api/reports payload
      const fraudRes = await fetch(`${baseUrl}/fraud/check`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
          "Idempotency-Key": sharedKey,
        },
        body: JSON.stringify({
          text: "https://pmkisan.gov.in/",
          inputType: "url",
        }),
      });
      expect(fraudRes.status).toBe(201);
      expect(fraudRes.headers.get("X-Cache-Lookup")).toBeNull();
      const fraudData = await fraudRes.json();
      expect(fraudData.trustScore).toBeDefined();
    });
  });

  describe("Query limit clamping & health telemetry", () => {
    it("clamps invalid/oversized limit query params safely", async () => {
      const res = await fetch(`${baseUrl}/fraud/history?limit=-50`, {
        headers: { Authorization: `Bearer ${userAToken}` },
      });
      expect(res.status).toBe(200);

      const healthRes = await fetch(`${baseUrl}/health`);
      expect(healthRes.status).toBe(200);
      const health = await healthRes.json();
      expect(health.demoAccounts).toBe(true);
    });
  });
});
