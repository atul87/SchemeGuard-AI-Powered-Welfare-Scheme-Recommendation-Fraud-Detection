import { describe, it, expect } from "vitest";
import {
  evaluateCondition,
  evaluateSchemeEligibility,
  rankSchemesDeterministically,
} from "../server/services/eligibility.js";

describe("Policy-as-Code Deterministic Eligibility Engine", () => {
  const sampleScheme = {
    id: "test-scheme",
    name: "National Agricultural Grant",
    short_name: "NAG",
    department: "Ministry of Agriculture",
    mandatory_rules: [
      {
        id: "r1",
        label: "Occupation must be Farmer",
        field: "occupation",
        operator: "eq",
        value: "farmer",
        failure_message: "Applicant must be a registered farmer.",
        missing_message: "Occupation required.",
      },
      {
        id: "r2",
        label: "Age 18 to 65 years",
        field: "age",
        operator: "between",
        value: [18, 65],
        failure_message: "Age must be between 18 and 65.",
        missing_message: "Age required.",
      },
      {
        id: "r3",
        label: "Annual Income under ₹2,00,000",
        field: "income",
        operator: "lte",
        value: 200000,
        failure_message: "Income exceeds ₹2,00,000 threshold.",
        missing_message: "Annual income required.",
      },
      {
        id: "r4",
        label: "Resident of Punjab or Haryana",
        field: "state",
        operator: "in",
        value: ["Punjab", "Haryana"],
        failure_message: "Only available to Punjab or Haryana residents.",
        missing_message: "State of residence required.",
      },
    ],
  };

  it("evaluates to 'eligible' when all mandatory conditions are strictly satisfied", () => {
    const profile = {
      occupation: "farmer",
      age: 35,
      income: 150000,
      state: "Punjab",
    };

    const result = evaluateSchemeEligibility(profile, sampleScheme);
    expect(result.status).toBe("eligible");
    expect(result.failed_conditions.length).toBe(0);
    expect(result.missing_information.length).toBe(0);
    expect(result.satisfied_conditions.length).toBe(4);
    expect(result.relevance_score).toBeGreaterThanOrEqual(80);
  });

  it("evaluates to 'not_eligible' when a mandatory condition is violated", () => {
    const profile = {
      occupation: "farmer",
      age: 35,
      income: 300000, // Exceeds 200,000
      state: "Punjab",
    };

    const result = evaluateSchemeEligibility(profile, sampleScheme);
    expect(result.status).toBe("not_eligible");
    expect(result.failed_conditions.length).toBe(1);
    expect(result.failed_conditions[0]).toContain("Income exceeds");
    expect(result.next_step_summary.toLowerCase()).toContain("ineligible");
  });

  it("evaluates to 'insufficient_information' when mandatory profile data is missing", () => {
    const profile = {
      occupation: "farmer",
      age: 35,
      income: null, // Unknown income
      state: "Punjab",
    };

    const result = evaluateSchemeEligibility(profile, sampleScheme);
    expect(result.status).toBe("insufficient_information");
    expect(result.failed_conditions.length).toBe(0);
    expect(result.missing_information.length).toBe(1);
    expect(result.missing_information[0]).toContain("Annual income required");
    expect(result.next_step_summary).toContain("Action required: Update your profile");
  });

  it("prioritizes violation over missing information if any condition is proven failed", () => {
    const profile = {
      occupation: "student", // VIOLATION (requires farmer)
      age: 20,
      income: null, // MISSING
      state: "Punjab",
    };

    const result = evaluateSchemeEligibility(profile, sampleScheme);
    expect(result.status).toBe("not_eligible");
    expect(result.failed_conditions.length).toBe(1);
  });

  it("ranks eligible schemes above insufficient_information and ineligible schemes", () => {
    const schemeA = { ...sampleScheme, id: "a", name: "A" };
    const schemeB = {
      id: "b",
      name: "B",
      mandatory_rules: [
        {
          id: "b1",
          label: "Age 60+",
          field: "age",
          operator: "gte",
          value: 60,
          failure_message: "Must be senior",
        },
      ],
    };
    const schemeC = {
      id: "c",
      name: "C",
      mandatory_rules: [
        {
          id: "c1",
          label: "Income under 1L",
          field: "income",
          operator: "lte",
          value: 100000,
          missing_message: "Need income",
        },
      ],
    };

    const profile = {
      occupation: "farmer",
      age: 30,
      income: 120000, // Eligible for A, Ineligible for B (age 30 < 60), Ineligible for C (120k > 100k)
      state: "Punjab",
    };

    const ranked = rankSchemesDeterministically(profile, [schemeB, schemeA, schemeC]);
    expect(ranked[0].scheme_id).toBe("a");
    expect(ranked[0].status).toBe("eligible");
  });
});
