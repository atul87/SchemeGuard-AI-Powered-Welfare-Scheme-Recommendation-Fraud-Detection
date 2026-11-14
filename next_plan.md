# SchemeGuard — Master Engineering Roadmap & Next Implementation Plan

**Document Version**: 2.0.0-PROD-PLAN  
**Date of Ratification**: November 2026  
**Classification**: CivicTech / GovTech Architecture Blueprint & Engineering Roadmap  
**Status**: APPROVED BASELINE — PENDING IMPLEMENTATION PHASE  
**Target Delivery Standard**: ISO/IEC/IEEE 29148:2018 Compliant Specification & Production Implementation

---

## Executive Summary & Baseline Shift

This document establishes the official engineering roadmap for **SchemeGuard** following the successful implementation and audit of the core full-stack system.

### The New SchemeGuard Baseline

SchemeGuard has evolved from an exploratory concept into a robust, working GovTech platform. As verified by independent automated testing, the existing codebase establishes a fully functional foundation:

- **85 / 85 Automated Vitest Unit & Integration Tests Passing (100% Green)** across 7 suites covering authentication, RBAC, deterministic eligibility, heuristic fraud detection, and RAG retrieval.
- **10 / 10 Playwright Chrome Browser End-to-End Workflows Passing (100% Green)** with 16 captured photographic UI proofs and zero browser console errors.
- **Unified Modular Monolith Architecture** operating on Node.js 24, Express 5, React 19, TanStack Router, Vite, Tailwind CSS, and MongoDB.

### Baseline Shift Principle

Effective immediately, the implementation baseline documented in [DOCUMENTATION.md](file:///e:/Final/DOCUMENTATION.md) and evaluated in [compare.md](file:///e:/Final/compare.md) supersedes all earlier generic blueprints.

Future development will **not** involve generic UI redesigns or rewriting proven core modules. Instead, engineering efforts are strictly focused on:

1. **Critical Infrastructure Hardening (P0)**: Eliminating production attack vectors (SSRF defense-in-depth, distributed MongoDB idempotency, demo account isolation).
2. **Four Major Advanced Features (P1)**:
   - **Feature A**: Private Object Storage & Processing Pipeline (S3/MinIO quarantine, presigned URLs, SHA-256 integrity).
   - **Feature B**: Dedicated Fraud Analyst Case Management Workflow (full investigation state machine, audit logs, analyst notes).
   - **Feature C**: Multi-Scheme Comparison Matrix UI (2–3 scheme side-by-side comparison drawer and `/compare` route).
   - **Feature D**: Dedicated Python ML & OCR Microservice (`ml-service/`, FastAPI, Tesseract OCR, Isolation Forest anomaly scoring on 2,000 synthetic applications).
3. **Academic Deliverables & Defense Artifacts (P2)**: ISO/IEC/IEEE 29148:2018 SRS, UML engineering diagrams, Architecture Decision Records (ADR-001 through ADR-008), and Viva defense preparation.
4. **Final Defensible 100% Verification (P3)**: Expanded automated test suites, WCAG 2.2 AA accessibility audit, and performance stress testing.

---

## 1. Statutory, Legal & Academic Governance Corrections

To ensure SchemeGuard is technically defensible, compliant with Indian statutory law, and academically rigorous for final-year thesis defense, the following governance corrections are formally adopted.

### 1.1 Digital Personal Data Protection (DPDP) Statutory Framework

Earlier project documentation loosely cited "DPDP Act 2025 Compliance". The project formally corrects its terminology and legal basis:

| Governance Dimension        | Correct Legal Basis                                                                                                                                                                         | Operational Implementation in SchemeGuard                                                                                                                                                                                                                                                 |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Enactment Name**          | **Digital Personal Data Protection Act, 2023** (Act No. 22 of 2023)                                                                                                                         | Primary statutory reference in all citizen-facing consents and audit logs.                                                                                                                                                                                                                |
| **Subordinate Rules**       | **Digital Personal Data Protection Rules, 2025**                                                                                                                                            | Governs data processor standards, grievance mechanisms, and audit formats.                                                                                                                                                                                                                |
| **Commencement Timeline**   | Ministry of Electronics and Information Technology (MeitY) Notification dated **13 November 2025** schedules Sections 3–17 to commence **18 months after publication**, on **13 May 2027**. | As of November 2026, Section 12 has not yet formally commenced. SchemeGuard's account erasure and document scrubbing are classified as **proactive architectural readiness for forthcoming Section 12 requirements**, rather than mandatory compliance with an active enforcement regime. |
| **Data Portability Status** | The DPDP Act, 2023 explicitly governs rights of access, correction, completion, and erasure (Section 12). It **does not** enact a GDPR-style statutory right to data portability.           | SchemeGuard's 1-click JSON export feature is classified as an **Advanced Voluntary Citizen Transparency & Data Sovereignty Capability**, rather than a statutory entitlement.                                                                                                             |
| **Right to Erasure**        | Section 12(2)(b) — Erasure of personal data upon withdrawal of consent or purpose completion.                                                                                               | SchemeGuard implements irreversible cascade deletion: User credentials, citizen profile, document hashes, and application passports are scrubbed; security anomaly logs are anonymized (`userId` replaced with hash).                                                                     |

### 1.2 Academic Standard Alignment

Earlier outlines referenced the obsolete IEEE 830 standard for Software Requirements Specifications (SRS).

- **Correct Standard**: **ISO/IEC/IEEE 29148:2018** (_Systems and software engineering — Life cycle processes — Requirements engineering_).
- **Rationale**: IEEE 830 was officially superseded and withdrawn in favor of ISO/IEC/IEEE 29148, which emphasizes stakeholder requirements, verifiable system constraints, non-functional security metrics, and traceability matrices. All thesis submission documents will adhere strictly to ISO/IEC/IEEE 29148:2018 conventions.

### 1.3 Terminology & Architectural Framing Corrections

To maintain absolute intellectual honesty during viva examinations:

1. **Chatbot Hallucination Mitigation**: Retitled from "Zero Hallucination Chatbot" to **"Evidence-Based Grounded Response and Abstention Architecture"**. The system relies on semantic RAG and gazette metadata retrieval, with explicit fallback to safe abstention ("I do not have verified official government records regarding this query...") when cosine similarity drops below threshold.
2. **Admin Telemetry vs. Enterprise SIEM**: Retitled from "Enterprise SIEM" to **"Security Operations & Threat Intelligence Governance Dashboard"**. It provides real-time security telemetry, scan velocity charts, and anomaly monitoring within the application boundary without claiming full enterprise SIEM log ingestion across cloud fleets.
3. **Passport Offline vs. Synchronized State**: The Scheme Passport client-side checklist currently persists to browser `localStorage`. It will be augmented with server-side synchronization for authenticated citizens to enable seamless multi-device continuity.

---

## 2. P0 Technical Hardening & Threat Defense Architecture

Before deploying advanced features, five critical technical hardening priorities must be addressed across existing endpoints.

```mermaid
flowchart TD
    subgraph Client ["Client Browser"]
        Req["User Request / URL Scan Input"]
    end

    subgraph Defense ["P0 Security Defense Layers"]
        SSRF["SSRF Defense-in-Depth<br/>• DNS pre-lookup & IP check<br/>• Block private/loopback/cloud CIDRs<br/>• Pin resolved IP to socket<br/>• Re-verify on 3xx redirects"]
        Idem["Distributed MongoDB Idempotency<br/>• Idempotency-Key validation<br/>• SHA-256 payload hash match<br/>• Atomic upsert with TTL index"]
        Demo["Demo Account Isolation<br/>• Gated by ENABLE_DEMO_ACCOUNTS=true<br/>• Read-only audit simulation<br/>• Blocked in production mode"]
    end

    subgraph Storage ["Persistence & Execution"]
        CoreAPI["Express 5 Core Engine"]
        MongoDB[("MongoDB Replica Set")]
    end

    Req --> SSRF
    SSRF --> Idem
    Idem --> Demo
    Demo --> CoreAPI
    CoreAPI --> MongoDB
```

### 2.1 SSRF (Server-Side Request Forgery) Defense-in-Depth

The existing fraud scanner inspects URL syntax, punycode, TLD reputation, and suspicious keywords. However, network-level URL scanning introduces SSRF vulnerabilities if the server performs HTTP probes. The upgraded defense enforces multi-layered network controls:

1. **DNS Resolution Before Connection**:
   - Resolve hostname via system DNS before initiating any outbound HTTP handshake.
   - Inspect every returned IPv4 and IPv6 address against forbidden subnet ranges.
2. **Strict IP Subnet Blacklisting**:
   - `127.0.0.0/8` (IPv4 Loopback) and `::1` (IPv6 Loopback).
   - `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (RFC 1918 Private Networks).
   - `169.254.0.0/16` and `fe80::/10` (Link-Local & Cloud Instance Metadata, e.g., AWS/GCP `169.254.169.254`).
   - `100.64.0.0/10` (Carrier-Grade NAT) and `0.0.0.0/8`.
3. **DNS Rebinding Mitigation**:
   - Prevent Time-of-Check to Time-of-Use (TOCTOU) DNS rebinding attacks by binding the outbound TCP socket directly to the validated IP address rather than re-resolving the hostname.
   - Enforce SNI (Server Name Indication) matching the original domain name for TLS validation.
4. **Redirect Revalidation**:
   - Intercept all HTTP 301, 302, 307, 308 redirects.
   - Re-run the full DNS and IP validation pipeline on the target `Location` header before following. Limit redirects to a maximum of 3 hops.
5. **Connection & Payload Bounds**:
   - Connect timeout: 3,000 ms.
   - Read timeout: 5,000 ms.
   - Max response payload: 1 MB (abort connection if `Content-Length` or streamed bytes exceed 1 MB to prevent decompression bombs).
6. **Gov.in Domain Allowlist**:
   - Automatic fast-path trust for verified sovereign domains (`.gov.in`, `.nic.in`, `.ac.in`).

### 2.2 Distributed MongoDB-Backed Idempotency

The current 5-minute in-memory cache is vulnerable to server restarts and cannot coordinate across multi-instance clusters. The upgraded engine introduces distributed persistence:

- **Collection**: `idempotency_keys`
- **Schema**:
  ```json
  {
    "_id": "ObjectId",
    "key": "String (indexed, unique)",
    "userId": "ObjectId (indexed)",
    "route": "String (/api/profile, /api/fraud/scan)",
    "requestHash": "String (SHA-256 of request body)",
    "status": "String (processing | completed | failed)",
    "statusCode": "Number",
    "responseHeaders": "Object",
    "responseBody": "Object",
    "createdAt": "Date (indexed, TTL 86400s - 24 hours)",
    "updatedAt": "Date"
  }
  ```
- **Execution Flow**:
  1. Client sends `Idempotency-Key: <UUIDv4>`.
  2. Middleware attempts an atomic MongoDB `findOneAndUpdate` with `{ $setOnInsert: { status: 'processing', requestHash } }` and `upsert: true`.
  3. If document exists with `status: 'completed'` and matching `requestHash`, immediately return cached `statusCode` and `responseBody` with header `X-Cache: IDEMPOTENT-HIT`.
  4. If document exists with different `requestHash`, reject with `422 Unprocessable Entity` (Idempotency Key Conflict).
  5. If new insert succeeds, execute route handler; upon completion, update document with `status: 'completed'` and response payload.

### 2.3 Demo Account Production Isolation

To eliminate authentication backdoors in production:

- Demo login endpoint (`POST /api/auth/demo-login`) will check `process.env.ENABLE_DEMO_ACCOUNTS === 'true'`.
- In production (`NODE_ENV === 'production'`), the endpoint returns `403 Forbidden` (`{"error": "Demo mode is disabled in production environment"}`).
- The frontend Demo Login buttons will conditionally render only when Vite runtime config indicates `VITE_ENABLE_DEMO=true`.
- Automated test fixtures will explicitly inject mock tokens without relying on hardcoded demo state.

### 2.4 Scheme Passport Server-Side Synchronization

Currently, user checklist state (`checkedDocuments`) lives in browser `localStorage`. To provide true multi-device citizen mobility:

- Add MongoDB field to `profiles` collection:
  ```json
  {
    "passportChecklist": [
      {
        "schemeId": "pm-kisan",
        "documentCode": "AADHAAR_CARD",
        "status": "ready",
        "updatedAt": "2026-11-15T04:30:00Z"
      }
    ]
  }
  ```
- Expose REST endpoints:
  - `GET /api/profile/passport/checklist` — Fetch synced checklist.
  - `PUT /api/profile/passport/checklist` — Merge local checklist with cloud state using timestamp-based last-write-wins resolution.

### 2.5 Grounded RAG Abstention Architecture

To guarantee zero fabrication of government benefits:

- Replace fallback guessing with an explicit **Abstention Policy**:
  - The vector retrieval pipeline queries the verified scheme catalog and gazette index.
  - If the top cosine similarity score is below `0.68` (calibrated on official scheme embeddings), the LLM prompt injects a strict instruction:
    _"No authoritative government records match this specific inquiry. State clearly that the requested benefit or program is not found in the verified knowledge base and provide direct links to the official National Government Services Portal (services.india.gov.in)."_
  - Responses citing schemes must include the immutable `schemeId`, `ruleVersion`, and official `sourceUrl`.

---

## 3. Deep Architectural Design of the Four Remaining Features

The core differentiator of SchemeGuard's final milestone is the completion of four production-grade architectural components.

---

### Feature A: Private Document Storage & Processing Pipeline

```mermaid
sequenceDiagram
    autonumber
    participant Citizen as Citizen Browser
    participant Express as Express API Server
    participant S3 as S3 / MinIO Quarantine Bucket
    participant Python as Python OCR Microservice
    participant DB as MongoDB Persistence

    Citizen->>Express: POST /api/documents/upload-intent<br/>(filename, mimeType, byteSize, sha256)
    Note over Express: Validate MIME, size (<=10MB), & rate limits
    Express->>S3: Generate Presigned PUT URL<br/>(Bucket: schemeguard-quarantine, Expire: 300s)
    Express-->>Citizen: 200 OK { uploadUrl, documentId, s3Key }

    Citizen->>S3: PUT /schemeguard-quarantine/{s3Key}<br/>(Direct Binary Stream with SHA-256 header)
    S3-->>Citizen: 200 OK (ETag returned)

    Citizen->>Express: POST /api/documents/confirm-upload<br/>{ documentId, s3Key, sha256 }
    Express->>S3: HeadObject (Verify byte size & ETag)
    Express->>DB: Insert document metadata (status: 'quarantined')
    Express->>Python: POST /api/v1/ocr/extract<br/>{ s3Key, documentType }

    activate Python
    Python->>S3: Read quarantined stream
    Python->>Python: OCR extraction & field parsing
    Python-->>Express: 200 OK { extractedFields, confidence, ocrText }
    deactivate Python

    Express->>DB: Update document (status: 'processed', extractedFields)
    Express-->>Citizen: 200 OK { status: 'processed', verificationReady: true }
```

#### Technical Design Specifications

1. **Direct-to-Object-Storage Upload Architecture**:
   - The Express application server never handles multi-part binary file buffers directly, protecting server memory from buffer overflow or DoS attacks.
   - MinIO (local dev / self-hosted S3) or AWS S3 is configured with a dedicated private bucket: `schemeguard-quarantine`.
   - Access is mediated exclusively via AWS Signature Version 4 presigned URLs.
2. **Presigned URL Lifecycle**:
   - **Presigned PUT**: Generated on demand via `POST /api/documents/upload-intent`. Strict 5-minute (300 seconds) expiration. Restricted to declared `Content-Type` (`application/pdf`, `image/jpeg`, `image/png`).
   - **Presigned GET**: Documents are strictly private. The Express server generates presigned GET URLs with a 60-second validity window only for authenticated users requesting access to their own files.
3. **Cryptographic Integrity & Tamper Protection**:
   - Client calculates client-side SHA-256 digest before initiating upload.
   - S3 verifies payload checksum during upload (`Content-SHA256`).
   - Server registers SHA-256 digest in MongoDB `documents` collection for audit verification.
4. **Quarantine & OCR Event Pipeline**:
   - Files remain in `quarantined` state until the Python OCR microservice validates file headers, performs optical text recognition, and extracts structured identifiers (Aadhaar last 4 digits, PAN, land holding numbers).
   - Upon successful parsing, document state transitions to `verified` or `review_required`.
5. **DPDP Section 12 Proactive Erasure Lifecycle**:
   - When a citizen triggers account deletion or document removal (`DELETE /api/profile/documents/:id`), the Express server:
     1. Issues `DeleteObjectCommand` to S3 bucket.
     2. Scrubs document record from MongoDB.
     3. Invalidates any cached OCR outputs.
     4. Records an anonymized audit log event.

---

### Feature B: Dedicated Fraud Analyst Case Management Workflow

```mermaid
stateDiagram-v2
    [*] --> New: Fraud Scanner / High Risk Report
    New --> Triaged: Automated Risk Score >= 65
    Triaged --> Assigned: Senior Analyst Allocation
    Assigned --> UnderReview: Analyst Opens Case & Inspects Evidence

    UnderReview --> Escalated: Complex / Multi-Victim Syndicate
    Escalated --> UnderReview: Senior Review Complete

    UnderReview --> InsufficientEvidence: Cannot Confirm Malice
    InsufficientEvidence --> ClosedBenign: Cleared by Analyst

    UnderReview --> ClosedConfirmed: Confirmed Scam Domain / APK
    ClosedConfirmed --> [*]: Blocklist Updated & Advisory Published
    ClosedBenign --> [*]: Archived to Audit Trail
```

#### Data Schemas for Investigation

1. **`fraud_cases` Collection**:
   ```json
   {
     "_id": "ObjectId",
     "caseId": "CASE-2026-0042",
     "sourceType": "url_scanner | citizen_report | application_anomaly",
     "sourceReferenceId": "ObjectId (fraud_checks or reports)",
     "targetUrlOrEntity": "https://pm-kisan-gov-in-update.site/login",
     "riskScore": 88,
     "severity": "critical",
     "status": "under_review",
     "assignedTo": "ObjectId (users: role=analyst)",
     "assignedBy": "ObjectId (users: role=admin)",
     "threatCategory": "punycode_phishing | fake_apk | payment_extortion",
     "indicators": [
       "punycode_homoglyph_detected",
       "impersonates_pm_kisan",
       "asks_upi_pin_for_disbursement"
     ],
     "evidenceReferences": [
       { "type": "screenshot", "s3Key": "cases/CASE-0042/evidence_1.png" },
       { "type": "whois_dump", "registrar": "NameCheap", "creationDays": 3 }
     ],
     "createdAt": "2026-11-15T04:15:00Z",
     "triagedAt": "2026-11-15T04:18:00Z",
     "reviewedAt": "2026-11-15T04:25:00Z",
     "resolvedAt": null,
     "resolutionSummary": null
   }
   ```
2. **`fraud_case_notes` Collection**:
   - Internal, role-restricted comments for investigative team members.
   - Fields: `_id`, `caseId`, `authorId`, `noteText`, `isInternalOnly: true`, `createdAt`.
3. **`fraud_case_events` Collection**:
   - Append-only immutable audit log tracking every transition.
   - Fields: `_id`, `caseId`, `action: "status_changed | assigned | note_added"`, `fromStatus`, `toStatus`, `performedBy`, `ipAddress`, `timestamp`.

#### Analyst Portal UX & Operational Controls

- **Analyst Workstation Route**: `/admin/cases` and `/admin/cases/:caseId`.
- **Filtering & Queues**: By Severity (`critical`, `high`, `medium`, `low`), Status, and Assigned Analyst.
- **Evidence Workbench**: Side-by-side inspection of scanned URL, WHOIS details, DNS resolutions, threat flags, and community victim reports.
- **Enforcement Action**: Single-click escalation to push confirmed malicious domains directly to the system-wide blocklist and generate an urgent citizen notification advisory.

---

### Feature C: Multi-Scheme Comparison Matrix UI

```mermaid
flowchart LR
    Catalog["Scheme Catalog (/schemes)"]
    Select["Citizen selects 2 or 3 schemes<br/>(Checkboxes on SchemeCard)"]
    Drawer["Floating Comparison Drawer<br/>• Badges: Selected (2/3)<br/>• Clear All button<br/>• 'Compare Schemes' CTA"]
    Route["Dedicated Matrix Route<br/>(/compare?ids=pm-kisan,pmsym)"]

    Catalog --> Select
    Select --> Drawer
    Drawer --> Route
```

#### Comparison Parameters & Data Grid

The comparison grid evaluates schemes across 10 critical civic parameters:

| Parameter                   | Scheme 1 (e.g., PM-KISAN)            | Scheme 2 (e.g., PM-SYM)             | Scheme 3 (e.g., PMAY-G)             |
| :-------------------------- | :----------------------------------- | :---------------------------------- | :---------------------------------- |
| **Department / Ministry**   | Ministry of Agriculture              | Ministry of Labour & Employment     | Ministry of Rural Development       |
| **Direct Benefit**          | ₹6,000 / year (3 equal tranches)     | ₹3,000 / month pension after age 60 | ₹1,20,000 construction grant        |
| **Target Citizen Group**    | Small & Marginal Farmers             | Unorganized Workers                 | Rural Homeless / Kutcha Households  |
| **Age Requirement**         | 18 – 65 years                        | 18 – 40 years at enrollment         | 18+ years                           |
| **Income Threshold**        | No explicit cap; excludes tax payers | Monthly income ≤ ₹15,000            | Socio-Economic Caste Census (SECC)  |
| **Land Holding Limit**      | Up to 2 hectares cultivable land     | None                                | Non-pucca house ownership           |
| **Required Documents**      | Aadhaar, Land Record, Bank Passbook  | Aadhaar, Savings Bank, Jan Dhan     | Aadhaar, MGNREGA Job Card, Bank     |
| **Application Mode**        | Online Portal / CSC Center           | Common Service Center (CSC)         | Gram Panchayat / Block Office       |
| **Verified Gazette Status** | Verified (Rule v2.1 — Nov 2026)      | Verified (Rule v1.4 — Oct 2026)     | Verified (Rule v2.0 — Aug 2026)     |
| **User Eligibility Match**  | **ELIGIBLE (100% Match)**            | **INSUFFICIENT INFO (Need Income)** | **NOT ELIGIBLE (Owns Pucca House)** |

#### UI/UX & Hallmark Floor Compliance

- **Selection Ceiling**: Enforce hard limit of maximum 3 schemes. Attempting to select a 4th triggers a subtle toast notification.
- **Missing Data Handling**: Never interpret missing profile or scheme fields as negative ineligibility. Render missing parameters as `"Not Specified in Gazette"` or `"Requires Additional Citizen Input"` with a neutral amber indicator.
- **Hallmark Floor Adherence**: Zero card-inside-a-card antipatterns. Styled using clean CSS table layouts with sticky column headers, CSS grid alignment, high-contrast badges, and complete keyboard focus states.

---

### Feature D: Dedicated Python ML & OCR Microservice

```mermaid
flowchart TD
    subgraph Express ["Node.js Express API"]
        Req["Incoming Verification Request"]
        Proxy["HTTP Client (timeout=10s, retry=1)"]
    end

    subgraph FastAPIService ["FastAPI ML/OCR Microservice (Port 8000)"]
        Router["FastAPI Application Router (/api/v1)"]
        OCRMod["Tesseract / PaddleOCR Engine<br/>• Document text extraction<br/>• Regex field parsing (Aadhaar, PAN)<br/>• Confidence scoring"]
        AnomalyMod["Isolation Forest Anomaly Engine<br/>• Trained on 2,000 synthetic applications<br/>• Feature scaling & vectorization<br/>• Output: Anomaly Score (-1 to 1)"]
        EvalMod["Evaluation & Metrics Module<br/>• Precision, Recall, F1, PR-AUC<br/>• Calibration vs. heuristic baseline"]
    end

    Req --> Proxy
    Proxy --> Router
    Router --> OCRMod
    Router --> AnomalyMod
    AnomalyMod --> EvalMod
```

#### Microservice Architecture & Directory Layout

```
ml-service/
├── app/
│   ├── main.py                     # FastAPI application entrypoint & middleware
│   ├── api/
│   │   ├── ocr.py                  # POST /api/v1/ocr/extract
│   │   ├── classify.py             # POST /api/v1/documents/classify
│   │   └── fraud.py                # POST /api/v1/fraud/analyze
│   ├── services/
│   │   ├── ocr_service.py          # Image preprocessing & OCR extraction
│   │   ├── extraction_service.py   # Named entity & regex field parsers
│   │   └── anomaly_service.py      # Feature engineering & Isolation Forest inference
│   ├── models/
│   │   ├── isolation_forest.py     # Model training, hyperparameter tuning & scoring
│   │   └── model_loader.py         # Thread-safe model artifact loader
│   ├── schemas/
│   │   ├── document.py             # Pydantic models for OCR input/output
│   │   └── anomaly.py              # Pydantic models for application features & scores
│   └── evaluation/
│       ├── metrics.py              # Precision, Recall, F1, ROC-AUC, PR-AUC calculators
│       └── evaluate.py             # Benchmark script against synthetic ground truth
├── datasets/
│   ├── synthetic_applications.csv  # 2,000 synthetic welfare applications (curated)
│   └── ground_truth_labels.csv     # Controlled test evaluation set
├── artifacts/
│   ├── isolation_forest_v1.pkl     # Serialized scikit-learn pipeline
│   └── model_metadata.json         # Training date, feature list, and evaluation metrics
├── Dockerfile                      # Python 3.11 slim, Tesseract OCR runtime
└── requirements.txt                # FastAPI, uvicorn, scikit-learn, pytesseract, pandas
```

#### Isolation Forest Anomaly Detection Engine

- **Purpose**: Detect anomalous welfare applications exhibiting statistical outlier combinations (e.g., mismatched land ownership vs. claimed agrarian income, impossible age vs. pension tenure, synthetic identity clusters).
- **Dataset**: Curated dataset of 2,000 synthetic applications representing diverse socio-economic demographics with 5% injected synthetic fraud archetypes (income underreporting, phantom land parcels, identity duplication).
- **Honest Academic Disclaimer**: Isolation Forest generates an _unsupervised anomaly score_, not an absolute fraud probability. The model outputs:
  1. `raw_anomaly_score`: Float between -1.0 (highly anomalous) and 1.0 (normal).
  2. `calibrated_risk_score`: Calibrated percentile ranking (0 to 100).
  3. `contributing_features`: Top 3 features driving the outlier decision.
     In all academic evaluations, performance will be benchmarked against a baseline rule heuristic, explicitly disclosing the synthetic data limitation in thesis deliverables.

---

## 4. Comprehensive Quality Assurance & Expanded Testing Matrix

The current test baseline of 85 Vitest unit tests and 10 Playwright browser workflows establishes basic system integrity. To attain genuine 100% production readiness, testing will expand into a rigorous multi-tier verification harness.

```mermaid
flowchart TD
    subgraph TestHarness ["SchemeGuard Comprehensive Test Harness"]
        T1["Tier 1: Unit & Integration (Vitest)<br/>Target: 120+ tests<br/>• SSRF IP filtering<br/>• Distributed idempotency<br/>• State machine transitions"]
        T2["Tier 2: Browser E2E (Playwright)<br/>Target: 15 complete journeys<br/>• Comparison matrix flow<br/>• Analyst case lifecycle<br/>• Presigned document upload"]
        T3["Tier 3: Security & Fuzzing<br/>• DNS rebinding simulation<br/>• JWT tamper & IDOR testing<br/>• Presigned URL expiry checks"]
        T4["Tier 4: ML & OCR Benchmarks<br/>• 2,000 synthetic sample suite<br/>• Precision, Recall, PR-AUC<br/>• OCR text extraction accuracy"]
        T5["Tier 5: Accessibility & Perf<br/>• WCAG 2.2 AA (axe-core)<br/>• Lighthouse 95+ desktop/mobile<br/>• Concurrent load testing (k6)"]
    end
```

### Expanded Testing Commitments

1. **SSRF Attack Suite**: 25 specialized unit tests passing private IPs, decimal IP encodings (`http://2130706433`), IPv6 bracketed notations, AWS metadata domains, and redirection loops.
2. **Idempotency Stress Tests**: Concurrent HTTP request bursts verifying that duplicate parallel submissions return identical responses without creating duplicate database records.
3. **Investigation Workflow E2E**: Playwright test logging in as `analyst`, claiming a `New` case, entering investigative notes, escalating to `Under Review`, and closing as `Closed Confirmed`, verifying that the domain appears on the public scanner blocklist.
4. **Comparison Drawer E2E**: Playwright test navigating `/schemes`, selecting PM-KISAN and PM-SYM, asserting drawer visibility, navigating to `/compare`, verifying side-by-side criteria, and deselecting cards.
5. **Accessibility Audit**: Automated `axe-core` sweeps ensuring zero critical or serious WCAG 2.2 AA violations across all 8 major application screens.

---

## 5. Academic Documentation & Viva Defense Deliverables

To ensure maximum academic distinction, documentation will be packaged according to formal university engineering standards.

```mermaid
flowchart LR
    A["ISO/IEC/IEEE 29148:2018 SRS"] --> D["System Architecture & UML"]
    D --> E["Database & Data Dictionary"]
    E --> F["AI/ML Evaluation Report"]
    F --> G["Security & Threat Model"]
    G --> H["Final Thesis & Viva Deck"]
```

### 5.1 Architecture Decision Records (ADRs)

The project formalizes 8 foundational architectural decisions:

- **ADR-001: Modular Monolith vs. Microservice Sprawl**
  - _Context_: Initial prototype considered microservices for every feature.
  - _Decision_: Adopted a clean Modular Monolith in Node.js/Express with isolated domain modules.
  - _Consequences_: Eliminates network latency, simplifies distributed transactions, and eases local reproducibility.
- **ADR-002: MongoDB Document Persistence & Compound Indexing**
  - _Context_: Citizen profiles and scheme eligibility criteria have dynamic schemas.
  - _Decision_: Selected MongoDB with JSON Schema validation and compound indexing (`userId + createdAt`, `domain + createdAt`).
  - _Consequences_: Flexible schema evolution while retaining fast B-tree query times.
- **ADR-003: Deterministic Policy-as-Code vs. Black-Box ML Eligibility**
  - _Context_: Many GovTech proposals use LLMs or random forests for eligibility.
  - _Decision_: Strictly enforce deterministic boolean predicate logic for eligibility decisions.
  - _Consequences_: Eliminates hallucinations, provides mathematically explainable reasons, and prevents unlawful denials.
- **ADR-004: Multi-Vector Heuristic & Anomaly Fraud Scoring**
  - _Context_: Fraud URLs and scam messages exploit social engineering and punycode obfuscation.
  - _Decision_: Multi-layered scoring combining Shannon entropy, homoglyph detection, TLD reputation, and suspicious payment intent.
  - _Consequences_: Instantaneous sub-10ms scanning without external API dependencies.
- **ADR-005: Grounded RAG Assistant with Explicit Abstention**
  - _Context_: Citizens require reliable advice without LLM hallucinations.
  - _Decision_: Grounded retrieval over official gazette notifications; explicit abstention below confidence threshold.
  - _Consequences_: Defensible advice with direct links to official `.gov.in` source portals.
- **ADR-006: S3-Compatible Private Quarantine Object Storage**
  - _Context_: Handling citizen identity documents securely.
  - _Decision_: Direct-to-storage presigned uploads with private quarantine bucket and short-lived presigned GET links.
  - _Consequences_: Express server is decoupled from large file streams; citizen documents are protected against unauthorized access.
- **ADR-007: Python FastAPI Microservice for OCR & Unsupervised ML**
  - _Context_: Node.js ecosystem lacks mature, performant ML and computer vision libraries.
  - _Decision_: Dedicated Python 3.11 service exposing FastAPI endpoints for Tesseract OCR and Isolation Forest.
  - _Consequences_: Clear separation of concerns; high-performance scientific Python runtimes.
- **ADR-008: Human-in-the-Loop Analyst Investigation State Machine**
  - _Context_: Automated scanning cannot unilaterally censor or block citizen domains without oversight.
  - _Decision_: State-machine-driven case management workflow with mandatory analyst review and immutable audit trails.
  - _Consequences_: Ensures accountability, procedural fairness, and defense-in-depth against false positives.

### 5.2 Viva Defense Strategy & Tough Examiner FAQ

The final report will include a dedicated Viva Preparation Guide addressing anticipated examiner scrutiny:

1. _Examiner Question_: "Why didn't you use deep learning or an LLM to decide eligibility?"
   - _Defense_: Government benefits are statutory entitlements governed by published legal notifications. Using probabilistic ML introduces stochastic variance and hallucinations, which are legally and ethically unacceptable for citizen welfare. Deterministic Policy-as-Code guarantees 100% explainability, zero false disqualifications, and direct traceability to the official gazette clause.
2. _Examiner Question_: "How do you defend against an attacker tricking your URL scanner via DNS rebinding?"
   - _Defense_: SchemeGuard performs pre-connection DNS resolution, validates the resolved IP against an RFC 1918/link-local blacklist, and pins the outbound socket connection directly to the verified IP, preventing TOCTOU rebinding.
3. _Examiner Question_: "How does your system comply with the DPDP Act, 2023?"
   - _Defense_: SchemeGuard implements privacy-by-design: purpose-limited consent banners, isolated citizen vaults, voluntary data export, and proactive architectural support for forthcoming Section 12 erasure requirements (scheduled to commence 13 May 2027).

---

## 6. Phased Implementation Roadmap & Definition of Done

To execute the remaining engineering milestones systematically, work is structured into five distinct phases.

```mermaid
gantt
    title SchemeGuard Engineering Execution Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Hardening
    SSRF Defense-in-Depth          :p1a, 2026-11-15, 2d
    Distributed Idempotency (Mongo) :p1b, after p1a, 2d
    Demo Isolation & Passport Sync :p1c, after p1b, 1d
    section Phase 2: Core UX & Storage
    Feature A: Private S3 Storage  :p2a, after p1c, 3d
    Feature C: Comparison Matrix   :p2b, after p1c, 2d
    section Phase 3: Investigation
    Feature B: Analyst Case Mgmt   :p3a, after p2a, 3d
    section Phase 4: AI/ML Service
    Feature D: FastAPI ML & OCR    :p4a, after p3a, 4d
    Isolation Forest Benchmark     :p4b, after p4a, 2d
    section Phase 5: Verification & Thesis
    Comprehensive Test Harness    :p5a, after p4b, 3d
    ISO 29148 SRS & Final Thesis   :p5b, after p5a, 3d
```

### Workstream Breakdown

| Phase       | Milestone Name                    | Key Engineering Deliverables                                                                                        | Target Artifacts                                                    |
| :---------- | :-------------------------------- | :------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------ |
| **Phase 1** | **P0 Foundation Hardening**       | SSRF DNS-pinning filter; MongoDB `idempotency_keys` collection; production demo gate; server-side passport sync.    | `server/services/ssrfService.js`, `server/models/IdempotencyKey.js` |
| **Phase 2** | **Storage & Comparison Matrix**   | MinIO/S3 presigned PUT/GET handlers; SHA-256 validation; floating scheme comparison drawer; `/compare` route.       | `server/services/storageService.js`, `src/pages/ComparePage.tsx`    |
| **Phase 3** | **Analyst Case Management**       | `fraud_cases` state machine; analyst notes and assignment; audit event logging; `/admin/cases` portal.              | `server/services/caseService.js`, `src/pages/AdminCasesPage.tsx`    |
| **Phase 4** | **Dedicated Python ML/OCR**       | FastAPI service; Tesseract OCR document parsing; Isolation Forest anomaly scoring on 2,000 synthetic applications.  | `ml-service/app/main.py`, `ml-service/datasets/`                    |
| **Phase 5** | **Academic Deliverables & Audit** | ISO/IEC/IEEE 29148:2018 SRS; UML diagram package; final thesis report; WCAG 2.2 AA audit; k6 performance benchmark. | `docs/SRS_ISO_29148.md`, `docs/THESIS_FINAL.md`                     |

---

## 7. Strict 100% Definition of Done (DoD)

SchemeGuard will be declared 100% production- and academic-ready only when every condition below is demonstrably verified:

- [ ] **Functional Completeness**: All 12 core modules plus Features A, B, C, and D are fully implemented and connected.
- [ ] **Security Defense**: SSRF defense-in-depth validated against private IP bypasses, DNS rebinding, and redirect chaining.
- [ ] **Data Persistence & Distributed State**: Idempotency records stored in MongoDB; citizen passport checklist synchronized between cloud and local state.
- [ ] **Document Sovereignty**: Presigned upload pipeline operational; files quarantined and shredded upon citizen account erasure.
- [ ] **Investigation State Machine**: End-to-end case lifecycle (New → Triaged → Assigned → Under Review → Closed) operational with immutable audit logging.
- [ ] **Citizen Comparison Experience**: Up to 3 schemes comparable side-by-side on `/compare` with full responsive fidelity and missing data handling.
- [ ] **Reproducible ML Evaluation**: Isolation Forest anomaly engine benchmarked on 2,000 synthetic applications with disclosed precision/recall and synthetic limitations.
- [ ] **Automated Test Quality Gate**: Expanded Vitest suite (120+ tests) and Playwright E2E suite (15+ browser journeys) passing with 100% green exit codes.
- [ ] **Accessibility Compliance**: Clean WCAG 2.2 AA audit with zero critical accessibility violations.
- [ ] **Academic Delivery**: ISO/IEC/IEEE 29148:2018 SRS, UML diagrams, Architecture Decision Records (ADR-001 through ADR-008), and Viva defense presentation compiled.
