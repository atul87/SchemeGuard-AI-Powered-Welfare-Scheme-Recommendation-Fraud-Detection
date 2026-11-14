import { describe, it, expect } from "vitest";
import { generateSchemePassport } from "../server/services/passport.js";

describe("Citizen Scheme Passport Generator", () => {
  const mockSchemes = [
    {
      id: "sch-1",
      name: "Scheme One",
      short_name: "S1",
      department: "Dept A",
      benefits: "₹5000",
      official_portal: "https://s1.gov.in",
      rule_version: "v1.0",
      last_verified_date: "2026-11-14",
      mandatory_rules: [
        {
          id: "m1",
          label: "Age 18+",
          field: "age",
          operator: "gte",
          value: 18,
          failure_message: "Must be adult",
        },
      ],
      documents_required: [
        { name: "Aadhaar Card", purpose: "ID", where_to_get: "UIDAI", is_mandatory: true },
        { name: "Bank Passbook", purpose: "DBT", where_to_get: "Bank", is_mandatory: true },
      ],
      application_steps: [
        { step_number: 1, title: "Register", instruction: "Visit portal", is_portal_step: true },
      ],
      fraud_warnings: ["Never pay cash"],
    },
    {
      id: "sch-2",
      name: "Scheme Two",
      short_name: "S2",
      department: "Dept B",
      benefits: "₹10000",
      official_portal: "https://s2.gov.in",
      rule_version: "v2.0",
      last_verified_date: "2026-11-14",
      mandatory_rules: [
        {
          id: "m2",
          label: "Income under 2L",
          field: "income",
          operator: "lte",
          value: 200000,
          missing_message: "Income needed",
        },
      ],
      documents_required: [
        { name: "Aadhaar Card", purpose: "ID", where_to_get: "UIDAI", is_mandatory: true },
        {
          name: "Income Certificate",
          purpose: "Income verification",
          where_to_get: "Tehsil",
          is_mandatory: true,
        },
      ],
      application_steps: [],
      fraud_warnings: [],
    },
  ];

  it("compiles citizen demographic snapshot and readiness percentage", () => {
    const profile = {
      full_name: "Ramesh Kumar",
      age: 28,
      gender: "male",
      income: 180000,
      category: "obc",
      occupation: "farmer",
      state: "Maharashtra",
    };

    const passport = generateSchemePassport(profile, mockSchemes);
    expect(passport.passport_id).toBeDefined();
    expect(passport.citizen.name).toBe("Ramesh Kumar");
    expect(passport.citizen.readiness_percentage).toBe(100);
    expect(passport.citizen.missing_fields.length).toBe(0);
    expect(passport.summary_metrics.eligible_count).toBe(2);
  });

  it("deduplicates documents into a unified checklist across matching schemes", () => {
    const profile = {
      full_name: "Ramesh Kumar",
      age: 28,
      gender: "male",
      income: 180000,
      category: "obc",
      occupation: "farmer",
      state: "Maharashtra",
    };

    const passport = generateSchemePassport(profile, mockSchemes);
    // Aadhaar is common to both sch-1 and sch-2. Bank Passbook and Income Cert are unique.
    // Total unique documents = 3
    expect(passport.unified_document_checklist.length).toBe(3);
    const aadhaarDoc = passport.unified_document_checklist.find((d) => d.name === "Aadhaar Card");
    expect(aadhaarDoc).toBeDefined();
    expect(aadhaarDoc.applicable_schemes).toContain("S1");
    expect(aadhaarDoc.applicable_schemes).toContain("S2");
  });

  it("separates schemes needing citizen action into actionable_review_schemes", () => {
    const profile = {
      full_name: "Anita Sharma",
      age: 25,
      income: null, // Income missing -> sch-2 becomes insufficient_information
    };

    const passport = generateSchemePassport(profile, mockSchemes);
    expect(passport.summary_metrics.eligible_count).toBe(1); // sch-1
    expect(passport.summary_metrics.insufficient_info_count).toBe(1); // sch-2
    expect(passport.actionable_review_schemes.length).toBe(1);
    expect(passport.actionable_review_schemes[0].short_name).toBe("S2");
  });
});
