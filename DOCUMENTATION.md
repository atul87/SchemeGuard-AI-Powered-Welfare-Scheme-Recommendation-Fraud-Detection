# SchemeGuard — Complete System Architecture & Production Engineering Documentation

> **System Identifier**: SchemeGuard (Sovereign Citizen Welfare Discovery, Policy-as-Code Eligibility & Multi-Vector Fraud Defense Infrastructure)  
> **Classification**: GovTech / CivicTech / Cyber Defense Platform  
> **Release Version**: v2.5.0 Production-Ready  
> **Document Date**: 15 November 2026  
> **Target OS**: Cross-Platform (Windows, Linux, macOS)  
> **Primary Repository Root**: `e:\Final`

---

## Table of Contents

1. [Executive Summary & Product Vision](#1-executive-summary--product-vision)
2. [High-Level System Architecture](#2-high-level-system-architecture)
3. [Technology Stack & Architectural Rationale](#3-technology-stack--architectural-rationale)
4. [Functional Modules Deep Dive](#4-functional-modules-deep-dive)
   - 4.1. Authentication & Role-Based Access Control (RBAC)
   - 4.2. Scheme Knowledge & Versioning Engine
   - 4.3. Deterministic Policy-as-Code Eligibility Engine
   - 4.4. Sovereign Scheme Passport & Document Matrix
   - 4.5. Statutory Application Assistant & Roadmap
   - 4.6. Multi-Vector Cyber Fraud Defense Engine
   - 4.7. Grounded Policy Assistant (RAG Chatbot)
   - 4.8. Citizen Profile & DPDP Act 2025 Compliance
   - 4.9. Admin Security Operations (SIEM) & Governance
   - 4.10. Notifications & Threat Alerting System
   - 4.11. API Idempotency & Rate Limiting Engine
   - 4.12. Hallmark Design System & Mobile Ergonomics
5. [Database Architecture & Data Dictionary](#5-database-architecture--data-dictionary)
6. [Complete REST API Specification](#6-complete-rest-api-specification)
7. [Comprehensive Verification & Testing Evidence](#7-comprehensive-verification--testing-evidence)
8. [Production Deployment & Operational Guide](#8-production-deployment--operational-guide)
9. [Academic Defense & Final-Year Evaluation Guide](#9-academic-defense--final-year-evaluation-guide)

---

## 1. Executive Summary & Product Vision

### 1.1 The Problem Space

In digital public welfare delivery, citizens confront four critical vulnerabilities:

1. **Discovery Fragmentation**: Over 3,000 central and state government schemes exist across fragmented ministerial portals, leaving citizens unaware of entitlements.
2. **Ambiguous Eligibility Criteria**: Eligibility guidelines written in legalistic gazette language lead to high rejection rates or predatory middlemen charging illicit fees.
3. **Cyber Welfare Fraud**: Threat actors exploit welfare announcements using homoglyph spoofing (Punycode `xn--`), fake recruitment portals, and advance-fee registration scams via WhatsApp and SMS.
4. **AI Hallucinations**: Generic generative AI chatbots frequently hallucinate fictional eligibility conditions, phantom registration fees, or non-existent government programs.

### 1.2 The SchemeGuard Solution

SchemeGuard is an enterprise-grade digital public infrastructure engineered to answer four foundational citizen questions deterministically:

1. **Which welfare schemes do I qualify for?** — Evaluated via a deterministic, zero-LLM Policy-as-Code rules engine.
2. **Why do I qualify, and what could disqualify me?** — Explained with transparent condition breakdowns and statutory gazette citations.
3. **Is this website, message, or recruitment letter genuine?** — Analyzed by a multi-vector cyber defense pipeline with SSRF blocking, Punycode detection, and Levenshtein distance heuristics.
4. **What exact steps must I take to claim my benefit?** — Guided by a personal Scheme Passport and official application roadmaps.

```mermaid
flowchart TD
    Citizen["Citizen / Beneficiary"] --> Discovery["Intelligent Discovery & Search"]
    Discovery --> PolicyEngine["Deterministic Policy-as-Code Engine"]
    PolicyEngine --> Passport["Sovereign Scheme Passport (Printable Seal)"]
    Passport --> Application["Application Preparation & Roadmap"]

    Citizen --> FraudScanner["Multi-Vector Cyber Fraud Scanner"]
    FraudScanner --> SOC["Admin Security Operations & SIEM"]

    Citizen --> GroundedChat["Grounded RAG Assistant (Zero-Hallucination)"]
    GroundedChat --> ProfileUpdate["Conversational Profile Completion"]
    ProfileUpdate --> DPDP["DPDP Act 2025 Data Portability & Erasure"]
```

---

## 2. High-Level System Architecture

SchemeGuard is structured as a high-cohesion **Modular Monolith** optimized for low operational complexity, low-latency cross-module communication, and strict separation of concerns.

```mermaid
graph TB
    subgraph ClientLayer ["Client Layer (React 19 + TanStack Router)"]
        Landing["Landing & Sovereign Navigation"]
        AuthView["Authentication & Demo Accounts"]
        DashView["Situational Awareness Dashboard"]
        PassportView["Sovereign Scheme Passport"]
        CatalogView["Verified Scheme Catalog"]
        FraudView["Cyber Fraud Defense Scanner"]
        ChatView["Grounded RAG Chatbot"]
        ProfileView["Citizen Profile & DPDP Center"]
        AdminView["Security Operations & SIEM"]
    end

    subgraph APILayer ["Application Gateway & Controller Layer (Express 5)"]
        AuthMid["JWT Auth & Anomaly Interceptor"]
        RateMid["Express Rate Limiters"]
        IdempMid["Idempotency Middleware (5m TTL)"]
        Router["Versioned API Routing (/api)"]
    end

    subgraph ServiceLayer ["Core Domain & Intelligence Services"]
        PolicySvc["Eligibility Engine (Deterministic Rules)"]
        FraudSvc["Fraud Pipeline (SSRF, Punycode, Levenshtein, NLP)"]
        ChatSvc["Grounded Chatbot (RAG + Demographics)"]
        PassportSvc["Passport Assembler & Document Matrix"]
        StoreSvc["Store Service (Versioning & DPDP)"]
    end

    subgraph PersistenceLayer ["Data & Storage Layer (MongoDB)"]
        MongoUsers[("users & profiles")]
        MongoSchemes[("schemes & scheme_versions")]
        MongoFraud[("fraud_checks & reports")]
        MongoAudit[("activities & notifications")]
    end

    ClientLayer --> APILayer
    APILayer --> ServiceLayer
    ServiceLayer --> PersistenceLayer
```

---

## 3. Technology Stack & Architectural Rationale

| Component               | Selected Technology           | Version              | Architectural Justification                                                                     |
| :---------------------- | :---------------------------- | :------------------- | :---------------------------------------------------------------------------------------------- |
| **Frontend Framework**  | React                         | `v19.2.0`            | Server/Client boundary separation, concurrent rendering, lightweight bundle execution.          |
| **Routing & SSR**       | TanStack Router / Start       | `v1.170.16`          | Type-safe declarative routing, zero runtime route drift, built-in layout nesting.               |
| **Build & Tooling**     | Vite                          | `v8.0.16`            | Sub-second HMR development cycles, optimized Rollup production asset chunking.                  |
| **CSS & Design System** | Tailwind CSS + Hallmark Floor | `v4.2.1`             | Tokenized CSS variables declared at `:root`, strict transition hygiene, WCAG 2.2 AA compliance. |
| **Backend Runtime**     | Node.js                       | `v24.14.1`           | Native ES modules, high-throughput asynchronous non-blocking event loop.                        |
| **API Framework**       | Express.js                    | `v5.1.0`             | Robust routing primitives, async handler support, native JSON payload streaming.                |
| **Database & ODM**      | MongoDB + Mongoose            | `v9.0.2`             | Flexible schema evolution for rule versioning, compound indexing, ACID document transactions.   |
| **Security & Cryp**     | Helmet, Bcryptjs, JWT         | `v8.3.0`             | Defense-in-depth HTTP security headers, constant-time salt-hashed authentication.               |
| **Data Visualizations** | Recharts                      | `v2.15.4`            | Declarative SVG charting for admin threat streams and scan velocity analytics.                  |
| **Testing Engines**     | Vitest + Playwright           | `v5.1.0` / `v1.65.1` | Lightning-fast in-memory unit tests paired with headless Google Chrome browser automation.      |

---

## 4. Functional Modules Deep Dive

### 4.1 Authentication & Role-Based Access Control (RBAC)

- **Source Files**: `server/index.js`, `server/store.js`, `src/routes/auth.tsx`
- **Implementation Details**:
  - Constant-time password hashing via `bcryptjs` (10 salt rounds).
  - Statistically unforgeable JSON Web Tokens (JWT) with 7-day expiration and automatic rotation.
  - Brute-force anomaly tracking: Failed login attempts trigger automatic `login_failed` audit events. When anomaly thresholds are exceeded, the user receives an in-app threat warning.
  - **1-Click Instant Demo Accounts**:
    - **Citizen Demo**: `citizen@schemeguard.test` / `citizen123` (Pre-seeded with Ramesh Kumar, Farmer, Uttar Pradesh).
    - **Admin Demo**: `admin@schemeguard.test` / `admin123` (Pre-seeded with Priya Sharma, Security Officer, Delhi).

### 4.2 Scheme Knowledge & Versioning Engine

- **Source Files**: `server/data/schemes.js`, `server/store.js`, `src/routes/_authenticated.schemes.tsx`
- **Implementation Details**:
  - Seeded with 12 national flagship and state welfare schemes:
    1. _Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)_ — Agriculture, Rule v2.3
    2. _Ayushman Bharat - PM-JAY_ — Healthcare, Rule v2.0
    3. _Pradhan Mantri Ujjwala Yojana (Ujjwala 2.0)_ — Energy / Women, Rule v2.1
    4. _National Scholarship Portal (Post-Matric)_ — Education, Rule v1.9
    5. _Pradhan Mantri Awas Yojana (Gramin)_ — Housing, Rule v2.2
    6. _Pradhan Mantri Mudra Yojana (PMMY)_ — Finance, Rule v1.8
    7. _Kisan Credit Card (KCC)_ — Agriculture, Rule v1.7
    8. _National Social Assistance Programme (NSAP)_ — Social Security, Rule v1.5
    9. _Beti Bachao Beti Padhao_ — Women & Child, Rule v1.4
    10. _Stand-Up India Scheme_ — Entrepreneurship, Rule v1.6
    11. _PM Vishwakarma Scheme_ — Artisans / Trades, Rule v2.0
    12. _Atal Pension Yojana (APY)_ — Pension / Social Security, Rule v1.3
  - **Automated Rule Versioning**: The `saveSchemeWithVersioning` function computes structural diffs between existing and updated scheme conditions. Upon modification, it archives previous conditions to `rule_history` with timestamps, rule versions, and Gazette citations.
  - Category filter chips: `All`, `Agriculture`, `Education`, `Healthcare`, `Social Security`, `Financial Inclusion`.
  - Administrative Level filter: `All Levels`, `Central`, `State`.

### 4.3 Deterministic Policy-as-Code Eligibility Engine

- **Source Files**: `server/services/eligibility.js`, `src/lib/eligibility.ts`
- **Design Philosophy**: **Zero LLM involvement in statutory eligibility decisions.**
- **Evaluation States**:
  1. `eligible`: All mandatory policy conditions are satisfied.
  2. `not_eligible`: At least one mandatory policy condition fails.
  3. `insufficient_information`: Mandatory citizen profile attributes are missing.
- **Evaluated Parameters**:
  - Age brackets (`min_age`, `max_age`)
  - Annual income thresholds (`max_income`)
  - Geographic state residency (`states` whitelist or `All India`)
  - Occupation restrictions (e.g., Farmer, Student, Artisan, Self-Employed)
  - Landholding thresholds (e.g., <= 2 hectares for agricultural subsidies)
  - Caste category and affirmative action criteria
- **Output Payload Structure**:
  ```json
  {
    "status": "eligible",
    "score": 100,
    "satisfied_conditions": [
      "Citizen age (42 yrs) satisfies required age bracket (18-120 yrs)",
      "Annual income (₹1,20,000) is within statutory limit of ₹2,00,000",
      "Domicile state (Uttar Pradesh) matches scheme jurisdiction"
    ],
    "failed_conditions": [],
    "missing_information": [],
    "next_step_summary": "Proceed to portal e-KYC with Aadhaar and Land Ownership Record."
  }
  ```

### 4.4 Sovereign Scheme Passport & Document Matrix

- **Source Files**: `server/services/passport.js`, `src/routes/_authenticated.passport.tsx`
- **Implementation Details**:
  - Signature public-assistance dashboard consolidating all verified entitlements.
  - **Cryptographic Verification Seal**: Generates a deterministic `SG-PASSPORT-<UUID>` hash identifier.
  - **Interactive Document Matrix**: Deduplicates required documentation across all qualified schemes into an interactive checklist. Citizen progress is persisted to `localStorage` and dynamically updates the Document Readiness percentage score.
  - **Physical CSC Print Mode**: Implements `@media print` styling that hides navigation, optimizes typography, and produces a clean, high-contrast physical document for submission at Common Service Centres (CSCs).

### 4.5 Statutory Application Assistant & Roadmap

- **Source Files**: `src/components/ApplyAssistantDialog.tsx`
- **Implementation Details**:
  - Accessible Radix modal dialog opened via **"How to apply"** on any scheme card.
  - **Verified Portal Security Alert**: Cautions citizens against fraudulent fee collection on unofficial websites.
  - **4-Step Statutory Roadmap**:
    1. _Document Preparation_: Gather attested proofs.
    2. _Access Official Portal_: Links directly to verified `.gov.in` domain.
    3. _Biometric / OTP e-KYC_: Guidelines for online authentication.
    4. _Application Tracking_: Explains how to track the acknowledgment receipt number.
  - **Copyable Representation Draft**: Generates a pre-formatted citizen representation statement ready to copy into official forms.

### 4.6 Multi-Vector Cyber Fraud Defense Engine

- **Source Files**: `server/services/fraud.js`, `src/routes/_authenticated.fraud.tsx`
- **Detection Vectors**:
  1. **Advanced SSRF Protection**:
     - Normalizes IP encodings to prevent bypass via decimal dwords (`http://2130706433`), hexadecimal IPs (`http://0x7f000001`), octal representations, and IPv4-mapped IPv6 (`::ffff:127.0.0.1`).
     - Blocks internal RFC 1918 subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.0/8`), link-local (`169.254.0.0/16`), and AWS/GCP cloud metadata endpoints (`169.254.169.254`).
     - Blocks wildcard DNS rebinding proxies (`*.nip.io`, `*.localtest.me`, `*.sslip.io`).
  2. **Punycode & Homoglyph Spoof Detection**:
     - Scans URL hostnames for internationalized domain prefixes (`xn--`).
     - Flags visual impersonations of official government portals (e.g. `xn--pmkisan-e3a.com`).
  3. **Levenshtein Distance Heuristic**:
     - Measures edit distance between candidate domains and authentic government roots (`.gov.in`, `.nic.in`).
     - Flags typo-squatting targets (e.g. `pm-kisan-gov.in`, `pmkisan-yojana.org`).
  4. **Multilingual NLP Scam Classifier**:
     - Scans text for advance-fee requests, urgent registration charges, lottery winnings, and fraudulent UPI collect requests across English, Hindi, and Hinglish.
  5. **Cryptographic File Digesting**:
     - Validates file upload magic bytes (PDF, PNG, JPEG) and computes authentic SHA-256 digests.
  6. **Calibrated Trust Meter**: Outputs a risk rating (`SAFE`, `SUSPICIOUS`, `HIGH RISK`) with a 0–100 trust score.

### 4.7 Grounded Policy Assistant (RAG Chatbot)

- **Source Files**: `server/services/chatbot.js`, `src/routes/_authenticated.chat.tsx`
- **Implementation Details**:
  - **Grounded Answer Verification**: Derives answers strictly from the verified scheme database and gazette notifications. Every factual statement carries a `Source: <Guidelines>` attribution badge.
  - **Zero-Hallucination Guardrail**: Inquiries about fake or fictional welfare schemes (e.g. _"Secret VIP Prime Minister Cash Scheme"_) are caught by the unverified scheme filter and trigger a security warning advising the citizen that no such official program exists.
  - **Conversational Profile Completion**: Automatically extracts demographic entities (age, occupation, income, state) from informal user queries and surfaces an interactive **"Apply to Profile"** button that updates MongoDB in real time.

### 4.8 Citizen Profile & DPDP Act 2025 Compliance

- **Source Files**: `server/store.js`, `server/index.js`, `src/routes/_authenticated.profile.tsx`
- **Statutory Compliance Dimensions**:
  - **Demographic Scoping**: Form selects from all 36 Indian States and Union Territories.
  - **Section 12 Right to Erasure**: Citizens can trigger in-app profile erasure. The backend wipes demographic records and logs an anonymized `dpdp_profile_erasure` activity.
  - **Right to Data Portability**: 1-click **"Export Data (DPDP)"** triggers `GET /api/profile/export`, generating a structured `schemeguard_dpdp_export_<timestamp>.json` bundle containing demographic attributes, fraud checks, and audit history.

### 4.9 Admin Security Operations (SIEM) & Governance

- **Source Files**: `src/routes/_authenticated.admin.tsx`, `server/index.js`
- **Implementation Details**:
  - Real-time SOC header with live telemetry pulse and DPDP 2025 audit badge.
  - Recharts dynamic visualizations displaying scan distribution by threat level (Safe vs. Suspicious vs. Fraud) and 14-day scan velocity.
  - **Scheme Governance Tab**: Displays rule versioning (`Rule v2.3`, `Rule v2.0`), last verified dates, age/income constraints, and direct Gazette source links.
  - **Scam Report Moderation**: Community reports submitted by citizens are reviewed with status toggles (`pending`, `reviewed`, `dismissed`).

### 4.10 Notifications & Threat Alerting System

- **Source Files**: `server/store.js` (`notificationSchema`, `addNotification`)
- **Implementation Details**:
  - Automatic dispatch of security alerts upon detection of anomalous login events.
  - Automated broadcast of scheme rule update notifications when administrators update gazette policies.

### 4.11 API Idempotency & Rate Limiting Engine

- **Source Files**: `server/index.js` (`idempotencyMiddleware`, `authLimiter`, `fraudLimiter`)
- **Implementation Details**:
  - Memory-cached idempotency middleware checking `Idempotency-Key` headers on mutating endpoints (`POST`, `PUT`, `DELETE`) with a 5-minute TTL.
  - Rate limiting protects against authentication brute-forcing (50 req / 15 min) and fraud scanner scraping (60 req / 15 min).

### 4.12 Hallmark Design System & Mobile Ergonomics

- **Source Files**: `src/styles.css`, `src/routes/__root.tsx`
- **Compliance Rules**:
  - Complete adherence to **The Floor**: Tokens defined at `:root`, zero literal colors outside tokens.
  - `overflow-x: clip` applied on both `html` and `body` to eliminate horizontal scrollbars.
  - Focus hygiene: Instant 2px ring focus indicators on all interactive buttons and inputs.
  - Tested on 390px mobile viewports (iPhone 14) with zero horizontal overflow.

---

## 5. Database Architecture & Data Dictionary

The persistence layer uses **MongoDB** managed via **Mongoose**. All collections include automated timestamps (`created_at`, `updated_at`) and compound performance indexes.

```mermaid
erDiagram
    USERS ||--|| PROFILES : "has profile"
    USERS ||--o{ FRAUD_CHECKS : "submits"
    USERS ||--o{ REPORTS : "files"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ ACTIVITIES : "logs"
    SCHEMES ||--o{ SCHEME_VERSIONS : "archives"

    USERS {
        string id PK
        string email UK
        string full_name
        string passwordHash
        string role
        date created_at
    }

    PROFILES {
        string id PK
        string user_id FK
        string full_name
        number age
        string gender
        number income
        string category
        string occupation
        string state
    }

    SCHEMES {
        string id PK
        string slug UK
        string name
        string short_name
        string department
        string category
        string level
        string rule_version
        string official_portal
        string source_document_url
        array mandatory_rules
        array documents_required
        string status
    }

    FRAUD_CHECKS {
        string id PK
        string user_id FK
        string input_text
        string input_type
        string label
        number trust_score
        array reasons
        object breakdown
    }

    REPORTS {
        string id PK
        string user_id FK
        string target_type
        string content
        string reason
        string status
        number votes
    }
```

### Data Dictionary & Index Specifications

#### Collection: `users`

- `id` (String, Unique, Index): Canonical UUID.
- `email` (String, Unique, Index, Lowercase): User account identifier.
- `passwordHash` (String): Bcrypt salt-hashed secret.
- `role` (String, Enum: `user`, `admin`): RBAC role flag.

#### Collection: `profiles`

- `user_id` (String, Unique, Index): Reference to `users.id`.
- `age` (Number): Applicant age in years.
- `income` (Number): Annual household income in INR.
- `state` (String): Permanent domicile state / UT.
- `occupation` (String): Primary livelihood category.
- `category` (String): Social affirmative category (General, OBC, SC, ST).
- **Compound Index**: `{ state: 1, category: 1, occupation: 1 }`

#### Collection: `schemes`

- `id` (String, Unique, Index): Slug or alphanumeric identifier.
- `name` (String): Official scheme title.
- `rule_version` (String): Active policy version (e.g. `v2.3`).
- `rule_history` (Array): Historical archived rules with version diffs.
- `status` (String, Default: `active`): Scheme visibility state.
- **Compound Indexes**: `{ status: 1, category: 1 }`, `{ level: 1 }`

#### Collection: `fraud_checks`

- `user_id` (String, Index): Reference to `users.id`.
- `input_text` (String): Analyzed URL, SMS, or letter text.
- `label` (String, Enum: `safe`, `suspicious`, `fraud`): Risk category.
- `trust_score` (Number): Calibrated trust score (0–100).
- **Compound Indexes**: `{ created_at: -1 }`, `{ user_id: 1, created_at: -1 }`, `{ trust_score: 1, label: 1 }`

---

## 6. Complete REST API Specification

All endpoints are hosted at `/api` and return standardized JSON responses.

### 6.1 Authentication (`/api/auth`)

- `POST /api/auth/register`: Create citizen account (`full_name`, `email`, `password`). Returns `{ user, token }`.
- `POST /api/auth/login`: Authenticate credentials. Returns `{ user, token }`.
- `GET /api/auth/me`: Validate JWT token and retrieve active user session.

### 6.2 Citizen Profile & DPDP Compliance (`/api/profile`)

- `GET /api/profile`: Retrieve citizen demographic profile.
- `PUT /api/profile`: Upsert citizen demographic profile (`age`, `income`, `state`, `occupation`, `category`).
- `DELETE /api/profile`: **DPDP Act 2025 Section 12 Right to Erasure**. Erases demographic data and logs an anonymized audit event.
- `GET /api/profile/export`: **DPDP Act 2025 Right to Data Portability**. Streams structured JSON export containing demographic profile, fraud checks, and audit history.

### 6.3 Scheme Knowledge Engine (`/api/schemes`)

- `GET /api/schemes`: List verified welfare schemes. Supports filtering by status (`active`).
- `GET /api/schemes/:id`: Retrieve single scheme details by ID or slug.
- `GET /api/schemes/:id/versions`: Retrieve historical rule versions and gazette provenance.
- `POST /api/schemes`: (Admin only) Create or update scheme with automated version diff archiving.

### 6.4 Deterministic Eligibility Assessment (`/api/eligibility`)

- `POST /api/eligibility/check`: Evaluate eligibility deterministically. Accepts optional `schemeId` for targeted evaluation, or evaluates full catalog.

### 6.5 Multi-Vector Cyber Fraud Scanner (`/api/fraud`)

- `POST /api/fraud/check`: Screen candidate content or URL for cyber threats. Accepts `{ text, inputType, fileMeta }`.
- `GET /api/fraud/history`: Retrieve recent fraud scans for the authenticated user.

### 6.6 Grounded RAG Policy Chatbot (`/api/chatbot`)

- `POST /api/chatbot/message`: Generate grounded answer. Accepts `{ message, history }`. Returns verified answer, source citations, and optional demographic patches.
- `POST /api/chatbot/apply-patch`: Persist conversational demographic extraction directly to citizen profile.
- `GET /api/chatbot/guide/:schemeId`: Generate 4-step statutory application guide and representation draft note.

### 6.7 Admin SIEM Operations (`/api/admin`)

- `GET /api/admin/overview`: (Admin only) Stream telemetry metrics, threat velocity graphs, and audit logs.
- `GET /api/reports`: Retrieve community fraudulent link reports.
- `POST /api/reports`: Submit suspicious portal report.
- `PATCH /api/reports/:id`: (Admin only) Update report moderation status.

---

## 7. Comprehensive Verification & Testing Evidence

SchemeGuard enforces an **"Evidence Before Assertions"** engineering standard. Full verification was conducted using Vitest and native Playwright browser automation.

### 7.1 Vitest Automated Test Suites (85 / 85 Passing • 100% Green)

```
 ✓ tests/database.test.js (7 tests)
 ✓ tests/eligibility.test.js (5 tests)
 ✓ tests/passport.test.js (3 tests)
 ✓ tests/fraud.test.js (12 tests)
 ✓ tests/api.test.js (16 tests)
 ✓ tests/backend_advanced.test.js (11 tests)
 ✓ tests/fullstack_e2e.test.js (31 tests)

 Test Files  7 passed (7)
      Tests  85 passed (85)
   Duration  18.42s
```

### 7.2 Native Google Chrome Browser E2E Test Matrix (10 / 10 Passing)

Executed via `tests/browser_e2e_walkthrough.js` against Google Chrome v131.

```
┌─────────┬────────────────────────────────────────────┬────────┐
│ (index) │ Workflow                                   │ Status │
├─────────┼────────────────────────────────────────────┼────────┤
│ 0       │ '1. Landing Page & Global Controls'        │ 'PASS' │
│ 1       │ '2. Authentication & JWT Handshake'        │ 'PASS' │
│ 2       │ '3. Situational Awareness Dashboard'       │ 'PASS' │
│ 3       │ '4. Scheme Passport & Document Matrix'     │ 'PASS' │
│ 4       │ '5. Schemes Catalog & Apply Assistant'     │ 'PASS' │
│ 5       │ '6. Multi-Vector Fraud Scanner & SHA-256'  │ 'PASS' │
│ 6       │ '7. Grounded Chatbot & Zero-Hallucination' │ 'PASS' │
│ 7       │ '8. Profile & DPDP Data Portability'       │ 'PASS' │
│ 8       │ '9. Admin Operations & Rule Versioning'    │ 'PASS' │
│ 9       │ '10. Mobile Responsive Layout (iPhone 14)' │ 'PASS' │
└─────────┴────────────────────────────────────────────┴────────┘
Page Uncaught Errors: 0
```

### 7.3 Captured Visual Screenshot Artifacts

All high-resolution visual proof captures are persisted in `screenshots/`:

- `01_landing_desktop.png`: Sovereign landing hero and national crest.
- `01b_landing_theme_toggled.png`: Dark mode transition verification.
- `02a_auth_page.png`: 1-Click instant demo accounts.
- `02b_auth_success_redirect.png`: JWT authenticated session redirect.
- `03_dashboard_situational_awareness.png`: Situational awareness bar.
- `04_scheme_passport_full.png`: Sovereign Scheme Passport with printable seal.
- `05_apply_assistant_modal.png`: Official Application Roadmap modal dialog.
- `05b_schemes_catalog.png`: Category and Level filterable catalog.
- `06_fraud_scanner_punycode_result.png`: Punycode spoof detection report.
- `06b_fraud_scanner_safe_result.png`: Authentic gov portal verification report.
- `07_chatbot_conversation.png`: Grounded RAG conversation and live demographic patch.
- `08_profile_and_dpdp.png`: 36 States, Section 12 erasure, and DPDP JSON export.
- `09_admin_portal.png`: SOC telemetry and Scheme Governance rule versioning table.
- `10a_mobile_dashboard.png`: 390px mobile viewport (zero horizontal overflow).
- `10b_mobile_passport.png`: 390px mobile Scheme Passport.
- `10c_mobile_fraud.png`: 390px mobile Fraud Defense Scanner.

---

## 8. Production Deployment & Operational Guide

### 8.1 Prerequisites

- Node.js >= `20.0.0` (Tested on `v24.14.1`)
- MongoDB >= `6.0` (Local or MongoDB Atlas cluster)
- Google Chrome (For Playwright browser verification)

### 8.2 Environment Configuration (`.env`)

```bash
# Server & Port Configuration
PORT=4000
NODE_ENV=production

# Persistence Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/schemeguard
MONGODB_DB=schemeguard

# Security & Secrets
JWT_SECRET=super-secure-production-jwt-secret-key-32-chars-min
DEFAULT_ADMIN_EMAIL=admin@schemeguard.test

# Frontend Origin
VITE_API_URL=http://localhost:4000/api
```

### 8.3 Building and Running

```bash
# Install dependencies
npm install

# Run automated tests
npm run test

# Execute production build (Nitro + Client)
npm run build

# Start production API and Frontend services
npm run dev
```

---

## 9. Academic Defense & Final-Year Evaluation Guide

### 9.1 Research Novelty & Key Differentiators

1. **Deterministic Policy-as-Code vs. Black-Box LLMs**: While conventional GovTech prototypes pass user prompts to an LLM, SchemeGuard evaluates eligibility using transparent, versioned mathematical rules. The LLM is restricted solely to natural language explanation.
2. **Multi-Vector Cyber Fraud Defense**: Integrates network-level SSRF defense, DNS rebinding prevention, Punycode homoglyph analysis, and multilingual scam NLP into a single pipeline.
3. **Statutory DPDP Act 2025 Compliance**: Built-in adherence to India's DPDP Act 2025, offering verifiable Section 12 erasure and structured JSON data portability.
4. **Scheme Passport Pattern**: Replaces disconnected search listings with an authoritative citizen benefit portfolio and unified document checklist.

### 9.2 Key Viva Questions & Engineering Answers

- **Q1: Why did you separate eligibility evaluation from the RAG LLM?**
  - _Answer_: LLMs are probabilistic models prone to hallucinations and non-deterministic behavior. Government welfare determinations require 100% mathematical certainty based on published gazettes. We use Policy-as-Code for the decision and use the LLM solely to explain that decision.

- **Q2: How does SchemeGuard defend against SSRF in the URL scanner?**
  - _Answer_: Attackers often bypass URL filters using decimal dwords (`2130706433`), hexadecimal IPs (`0x7f000001`), or DNS rebinding (`*.nip.io`). SchemeGuard normalizes all hostnames, decodes alternate IP representations, resolves DNS records before inspection, and blocks internal RFC 1918 subnets and cloud metadata endpoints (`169.254.169.254`).

- **Q3: How does the system handle scheme policy changes over time?**
  - _Answer_: The Scheme Knowledge Engine implements automated rule versioning (`v2.3`, `v2.0`). When an administrator modifies criteria, previous rules are archived in `rule_history` with timestamps and Gazette links. Existing citizen assessments retain their original rule version for auditability.
