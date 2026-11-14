# 🛡️ SchemeGuard: Sovereign Citizen Protection & Statutory Welfare Discovery Platform

SchemeGuard is a production-engineered civic-technology and cybersecurity platform designed to protect Indian citizens from welfare fraud, predatory job scams, and phishing attacks while providing deterministic, verifiable access to state and central government entitlements.

Instead of an ungrounded listing site with a probabilistic chatbot, SchemeGuard answers the **four vital citizen questions**:

1. **Which government schemes might I qualify for?**
2. **Why do I qualify, and what exact criteria could make me ineligible?**
3. **Is this website, SMS message, job offer, or application link genuine?**
4. **What exactly should I do next to receive the benefit?**

---

## 🏛️ Core Architectural Pillars

```mermaid
flowchart TD
    Citizen["Citizen / User"] --> Discovery["Pillar 1 & 2: Policy-as-Code & Scheme Knowledge"]
    Citizen --> CyberDefense["Pillar 3: Multi-Layer Fraud & SSRF Guard"]
    Citizen --> Passport["Signature Feature: Citizen Scheme Passport"]
    Citizen --> Assistant["Grounded RAG Assistant (DPDP 2025)"]

    subgraph KnowledgeEngine["Statutory Knowledge & Rule Versioning"]
        Gazettes["Official Gazette Source (Gazette of India / State Notifications)"]
        RuleVersion["Semantic Rule Versioning (v2.1, v1.8, etc.)"]
        VerificationStatus["Status: Verified | Review Required | Expired"]
        Documents["Verified Document Catalog + Acceptable Alternatives"]
    end

    subgraph PolicyAsCode["Deterministic Eligibility Engine"]
        Demographics["Citizen Demographics (Age, Income, Gender, State, Occupation, Category)"]
        ThreeStates["3 Discrete Outcomes: Eligible | Not Eligible | Insufficient Information"]
        ZeroML["Strict Determinism: Never Guess Welfare Eligibility with ML"]
    end

    subgraph CyberEngine["Multi-Layer Cyber Defense Pipeline"]
        SSRF["SSRF Guard (Blocks 127.0.0.1, RFC1918, 169.254.169.254)"]
        Punycode["IDN Punycode & Homoglyph Spoof Detection (xn--, Cyrillic/Greek)"]
        Levenshtein["Levenshtein Distance against Canonical *.gov.in Portals"]
        NLP["Multilingual Scam NLP (English, Hindi Devanagari, Hinglish)"]
        FileCheck["Authentic File Validator (SHA-256 + Magic Bytes Signature)"]
        TrustMeter["Calibrated Trust Score (0 - 100) + Explainable Evidence"]
    end

    Discovery --> KnowledgeEngine
    Discovery --> PolicyAsCode
    CyberDefense --> CyberEngine
```

---

## 🌟 Key Product Capabilities

### 1. Statutory Scheme Knowledge & Rule Versioning Engine

- **Source of Truth**: Every scheme is anchored to official government portals (`*.gov.in`, `*.nic.in`) and gazette notifications.
- **Rule Version Provenance**: Maintains explicit rule versions (e.g., `v2.1`, `v1.8`), tracking when eligibility criteria change (such as income ceiling updates or new age caps).
- **Document Requirement Verification**: Every required document includes its specific purpose, the authentic issuing authority (e.g., Tehsil Office, Sub-Divisional Magistrate), and legally recognized alternatives (e.g., Ration Card, Bank Passbook, Voter ID).
- **Step-by-Step Portals**: Provides step-by-step pathways for applying directly on sovereign portals without middlemen.

### 2. Deterministic Policy-as-Code Eligibility Engine

- **No Black-Box Probabilistic Guessing**: In accordance with administrative justice principles, welfare eligibility is calculated using deterministic constraint satisfaction.
- **Three Discrete States**:
  - `eligible`: All statutory criteria are satisfied.
  - `not_eligible`: At least one mandatory condition (age, income ceiling, occupation) failed.
  - `insufficient_information`: Missing required profile information. The system never assumes ineligibility when data is unknown.
- **Explainable Reasoning**: Detailed lists of satisfied conditions, failed conditions, and missing fields.

### 3. Multi-Layer Fraud Intelligence & Cyber Defense Pipeline

- **SSRF & Cloud Metadata Shield**: Automatically sanitizes extracted URLs and blocks Server-Side Request Forgery attempts targeting loopback (`127.0.0.1`), private RFC1918 subnets, and cloud instance metadata (`169.254.169.254`).
- **Punycode & Homoglyph Detection**: Detects internationalized domain name (IDN) spoofing attacks using `xn--` prefixes or Cyrillic/Greek Unicode homoglyphs (e.g., Cyrillic 'о' in `gоv.in`).
- **Levenshtein Distance Analysis**: Measures edit distance against authentic central/state portals (`pmkisan.gov.in`, `scholarships.gov.in`, `samagra.gov.in`, etc.) to detect typo-squatting domains (`pmkisam.gov.in`).
- **Multilingual Scam Classifier**: Trained across English, Hindi (Devanagari), and Hinglish (Romanized Hindi) to catch advance-fee scams, registration fees, UPI fraud, credential harvesting, fake job offers, and impersonation.
- **Authentic File Verification**: Computes SHA-256 cryptographic hashes and validates magic byte headers for uploaded documents (`%PDF`, `JPEG`, `PNG`), blocking executable vectors (`.exe`, `.apk`, `.bat`).
- **Calibrated XAI Trust Meter**: Yields a transparent score from `0` to `100` with actionable citizen precautions.

### 4. Signature Feature: Citizen Scheme Passport

- **Comprehensive Benefit Discovery**: Compiles all qualified central and state schemes into a single sovereign dashboard.
- **Demographic Snapshot**: Shows current profile readiness, active attributes, and any missing fields needed for further entitlement discovery.
- **Unified Document Checklist**: Automatically aggregates and deduplicates all required documents across eligible schemes, showing their purpose, issuing office, and verified alternatives.
- **Actionable Execution Plan**: Step-by-step preparation list before visiting official portals or Common Service Centres (CSC).
- **Print & Offline Ready**: CSS print layout optimized for citizen physical records.

### 5. Grounded Multilingual Virtual Assistant

- **Zero Hallucination Guarantee**: Grounded RAG architecture ensuring responses only cite verified schemes and official guidelines.
- **Conversational Profile Completion**: Automatically extracts demographic entities (age, occupation, income, state) from natural dialogue and provides a 1-click `Apply to Profile` suggestion chip.
- **Traceable Citations**: Always embeds direct links to authentic government gazettes and portals.

### 6. DPDP Act 2025 Privacy Compliance

- **Data Minimization**: Collects only attributes essential for welfare matching.
- **Statutory Right to Erasure**: Citizens can wipe all demographic attributes with one click.
- **Zero PII Telemetry**: Threat logs and SIEM telemetry record only anonymized event types, threat scores, and security anomalies without leaking personal citizen data.

### 7. Administrative Oversight & SIEM Security Operations Center

- **Intelligence Overview**: Real-time KPI cards, safe vs fraud disposition charts, and 14-day trending volumes.
- **Scheme Knowledge Registry**: Audit view of rule versions, last verified dates, and gazette links.
- **Community Scam Queue**: Citizen-submitted scam reports with one-click verification/dismissal feeding back into threat blacklists.
- **SIEM Threat Telemetry**: Autonomous anomaly detection flagging brute-force login attempts, SSRF blocks, and abnormal scan bursts.

---

## 💻 Tech Stack & System Architecture

| Tier                 | Technologies                                                                                           |
| :------------------- | :----------------------------------------------------------------------------------------------------- |
| **Frontend UI/UX**   | React 19, TanStack Start, TanStack Router, TypeScript, Tailwind CSS, Shadcn UI, Recharts, Lucide React |
| **Backend API**      | Node.js (v24), Express 5, JSON Web Token (JWT), Helmet, Express Rate Limit, bcryptjs                   |
| **Database**         | MongoDB with Mongoose (with in-memory development fallback for resilient local operation)              |
| **Testing**          | Vitest (Unit tests for Policy Engine, Fraud Pipeline, Scheme Passport, and API Integration Suite)      |
| **Design Standards** | Hallmark Anti-AI-Slop, WCAG 2.2 AA Accessibility, Sovereign Brand Identity                             |

---

## 🧪 Comprehensive Verification Suite

SchemeGuard includes a comprehensive test suite covering the entire engineering lifecycle:

```bash
# Run full Vitest suite (36 tests across 4 test suites)
npm test
```

### Verified Test Suites:

1. `tests/eligibility.test.js`:
   - Validates deterministic 3-state policy resolution (`eligible`, `not_eligible`, `insufficient_information`).
   - Verifies age bounds, income ceilings, occupation constraints, and state filters.
2. `tests/fraud.test.js`:
   - Validates SSRF IP filters against loopback, private subnets, and cloud metadata (`169.254.169.254`).
   - Validates Punycode `xn--` and Cyrillic homoglyph detection.
   - Tests Levenshtein distance typo-squatting detection on `.gov.in` portals.
   - Tests multilingual NLP scam detection (English, Hindi, Hinglish).
   - Validates authentic file inspection (SHA-256 and executable blocking).
3. `tests/passport.test.js`:
   - Verifies Citizen Scheme Passport compilation, readiness metrics, and unified deduplicated document checklist.
4. `tests/api.test.js`:
   - End-to-end integration tests for authentication, profile updates, scheme catalog, eligibility check, Scheme Passport generation, SSRF attack blocking, multilingual scam detection, grounded chatbot responses, and admin operations.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (tested on Node.js 24)
- npm 10+
- (Optional) MongoDB running locally on port 27017

### 1. Installation

```bash
git clone <repository_url>
cd Final
npm install
```

### 2. Environment Configuration

Create or verify `.env`:

```env
PORT=4000
API_PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/schemeguard
JWT_SECRET=schemeguard-super-secure-production-key-2026
JWT_EXPIRES_IN=7d
VITE_API_URL=http://localhost:4000/api
```

### 3. Running Development Servers

Run both backend API (port 4000) and frontend (port 5173/3000):

```bash
npm run dev
```

Or run them individually:

```bash
npm run dev:api    # Starts Express backend on http://localhost:4000
npm run dev:web    # Starts TanStack Start frontend
```

### 4. Running Production Build

```bash
npm run build      # Produces client bundle, SSR bundle, and Nitro server assets
npm run lint       # Runs ESLint code quality checks
npm run format     # Formats codebase with Prettier
```

### 5. Default Accounts (Seeded)

- **Citizen Account**: Register a new account or use `citizen@schemeguard.test` / `citizen123`.
- **Administrative Account**: `admin@schemeguard.test` / `admin123` (provides full access to Platform Operations & Oversight dashboard at `/admin`).

---

## 🔒 Security & Indian Regulatory Alignment

- **Digital Personal Data Protection (DPDP) Act, 2025**: Incorporates data minimization, explicit purpose limitation, and citizen right-to-erasure.
- **Cyber Defense & Anti-Phishing**: Protects vulnerable citizens from advance-fee welfare fraud, fake government appointment letters, and malicious phishing portals.
- **Web Content Accessibility Guidelines (WCAG) 2.2 AA**: High contrast, accessible forms, keyboard navigable, and screen-reader compatible.
