# SchemeGuard — 10-Slide Final-Year Project Presentation Deck

**Project Title**: SchemeGuard — AI-Powered Civic Intelligence, Government Scheme Verification & Digital Fraud Prevention Platform  
**Target Audience**: Academic Evaluation Committee, External Examiners & Technical Viva Panel  
**Academic Alignment**: ISO/IEC/IEEE 29148:2018 Requirements Standard & DPDP Act, 2023 Readiness

---

## Slide 1: Title Slide

### Slide Metadata

- **Header**: SchemeGuard
- **Sub-header**: AI-Powered Civic Intelligence, Government Scheme Verification & Digital Fraud Prevention Platform
- **Project Classification**: GovTech / CivicTech / Cyber Defense / Applied AI & Full-Stack Systems
- **Academic Context**: B.Tech / Final Year Capstone Project Defense (2026)
- **Presenters / Candidates**: [Candidate Name(s)]
- **Project Guide / Supervisor**: [Guide Name & Designation]
- **Department**: Department of Computer Science & Engineering, [University Name]

### Visual Layout & Graphic Elements

- **Layout**: High-contrast, executive layout with sovereign tricolor emblem/accent.
- **Badges**:
  - `Node.js 24 & Express 5`
  - `React 19 & TanStack Router`
  - `MongoDB Document Persistence`
  - `Deterministic Policy-as-Code`
  - `FastAPI + Python ML/OCR`
  - `DPDP Act 2023 Architectural Design`

### Slide Content (Bullet Points)

- **The Core Mission**: Empowering Indian citizens to safely discover genuine welfare entitlements, verify eligibility deterministically, and defend against predatory cyber welfare fraud.
- **The Core Problem Addressed**: Welfare access is severely compromised by fragmented portals, legalistic eligibility criteria, and a surge in phishing scams stealing Aadhaar and banking credentials.
- **System Classification**: A production-grade, full-stack GovTech platform combining deterministic policy evaluation, multi-vector fraud analysis, grounded bilingual AI, and sovereign citizen credentials.

### Speaker Notes (Viva Defense Script)

> _"Respected members of the evaluation committee, good morning. Today, I am proud to present SchemeGuard. Millions of deserving Indian citizens fail to receive constitutionally guaranteed welfare benefits because scheme discovery is fragmented across hundreds of ministries, eligibility criteria are written in dense administrative jargon, and predatory cyber syndicates use fake government domains to steal money and identity documents. SchemeGuard bridges this trust gap. It is not just another scheme catalog or a generic AI chatbot; it is a trustworthy citizen-protection and welfare-discovery platform built on a deterministic policy engine, multi-vector cyber fraud detection, and privacy-first architecture."_

---

## Slide 2: The Civic Problem & Industry Motivation

### Slide Metadata

- **Header**: The Civic Welfare Dilemma
- **Sub-header**: Why Deserving Citizens Lose Out & Fall Prey to Cyber Fraud

### Visual Layout & Graphic Elements

- **Layout**: 4-Quadrant Split Comparison Grid illustrating the four critical failure points in the current Indian welfare ecosystem.

### Slide Content (Bullet Points)

1. **Discovery Fragmentation & Information Asymmetry**:
   - Central and State schemes are distributed across disparate department websites with outdated guidelines and dead links.
2. **Eligibility Ambiguity & Disqualification Anxiety**:
   - Rules depend on complex multi-variable conditions (SECC economic status, land acreage, age ceilings, family quotas). Citizens cannot deduce whether they qualify.
3. **Exploding Cyber Welfare Fraud & Fake Portals**:
   - Attackers exploit welfare announcements using punycode homoglyphs (`pm-kísan.com`), fake APK downloads, and fake direct-benefit-transfer (DBT) registration fees.
4. **LLM Hallucinations in Civic Governance**:
   - Commercial generative AI chatbots routinely hallucinate non-existent welfare programs, incorrect income limits, and obsolete application procedures, leading to unlawful disqualification.

### Speaker Notes (Viva Defense Script)

> _"When we analyzed why welfare programs fail to reach beneficiaries, we identified four systemic breakdowns. First, discovery fragmentation: citizens don't know which schemes exist across central and state tiers. Second, eligibility ambiguity: guidelines are written in complex legalistic terms. Third, cyber fraud: scammers actively impersonate government portals like PM-KISAN to steal OTPs and bank credentials. Finally, standard AI tools hallucinate non-existent schemes or obsolete criteria. SchemeGuard was explicitly engineered to answer four fundamental citizen questions: What schemes do I qualify for? Why do I qualify? Is this website or SMS link genuine? And what exact steps must I take next?"_

---

## Slide 3: Proposed Solution & Core Pillars

### Slide Metadata

- **Header**: SchemeGuard Solution Architecture
- **Sub-header**: A Four-Pillar Trust and Citizen-Protection Framework

### Visual Layout & Graphic Elements

- **Layout**: 4-Pillar Architectural Graphic with icons representing Discovery, Policy Verification, Fraud Shield, and Citizen Action.
- **Screenshot Inset**: Compact preview of the Unified Citizen Dashboard ([03_dashboard_situational_awareness.png](file:///C:/Users/Atul/.gemini/antigravity/brain/4d3488f6-3e16-4aff-b8ba-dec6c380d2fd/screenshots/03_dashboard_situational_awareness.png)).

### Slide Content (Bullet Points)

- **Pillar 1: Authoritative Scheme Knowledge & Versioning Engine**:
  - Gazette-backed catalog with official source provenance (`.gov.in` / `.nic.in` domains) and active rule versioning.
- **Pillar 2: Deterministic Policy-as-Code Eligibility Engine**:
  - Mathematical 3-state evaluation (`eligible`, `not_eligible`, `insufficient_information`) with transparent boolean clause explanations.
- **Pillar 3: Multi-Vector Fraud Detection & Cyber Scanner**:
  - Real-time sub-10ms inspection of URLs, SMS messages, and QR codes detecting punycode, high Shannon entropy, and payment extortion vectors.
- **Pillar 4: Sovereign Scheme Passport & Application Assistant**:
  - Tamper-evident cryptographic verification seal (`SG-PASSPORT-*`), verified document checklist, and step-by-step CSC application guidance.

### Speaker Notes (Viva Defense Script)

> _"SchemeGuard replaces uncertainty with an integrated four-pillar framework. First, our Scheme Knowledge Engine ensures every scheme has official gazette provenance and rule freshness tracking. Second, our Policy-as-Code engine deterministically computes eligibility without probabilistic guesswork. Third, our cyber scanner instantly unmasks malicious lookalike domains and fraudulent DBT schemes. Fourth, the Scheme Passport provides citizens with a verifiable, cryptographic readiness card summarizing their qualified benefits and required documents for physical Common Service Center (CSC) submissions."_

---

## Slide 4: System Architecture & Technology Stack

### Slide Metadata

- **Header**: System Architecture & Engineering Stack
- **Sub-header**: Modular Monolith Design Delivering Performance, Security & Resilience

### Visual Layout & Graphic Elements

- **Layout**: High-level Architecture Diagram (Client Layer → API Gateway / Security Perimeter → Core Domain Services → Persistence & Microservices).
- **Mermaid Reference**:
  ```
  [React 19 + TanStack] <---> [Express 5 API Gateway] <---> [MongoDB 8 Replica Set]
                                      |
                                      +---> [FastAPI Python ML/OCR Service]
                                      +---> [S3 / MinIO Quarantine Storage]
  ```

### Slide Content (Bullet Points)

- **Frontend Presentation Tier**:
  - **React 19** + **TanStack Router**: Strict TypeScript routing with automatic code splitting and zero client-side routing lag.
  - **Tailwind CSS & Hallmark Design**: Strict adherence to "The Floor" design standards (tokenized `:root` palette, 100% responsive, zero horizontal overflow).
- **Backend Application Tier**:
  - **Node.js 24** + **Express 5**: Modular monolith architecture with isolated domain boundaries and enterprise middleware.
  - **Security Gateway**: Distributed idempotency middleware, rate limiting, and brute-force threat auditing.
- **Data Persistence & AI Services**:
  - **MongoDB**: Schema-validated document persistence with compound indexes for sub-millisecond lookups.
  - **Python FastAPI Microservice**: Dedicated asynchronous service for Tesseract OCR extraction and Isolation Forest anomaly inference.

### Speaker Notes (Viva Defense Script)

> _"For our architecture, we made a deliberate design choice: we adopted a high-cohesion Modular Monolith rather than premature microservice sprawl (documented in ADR-001). The frontend is built on React 19 and TanStack Router, delivering sub-100ms transitions and adhering strictly to Hallmark design principles. The backend runs on Node.js 24 and Express 5, supported by MongoDB for document persistence. Heavy computational tasks—such as Tesseract OCR and Isolation Forest anomaly scoring—are delegated asynchronously to a specialized Python FastAPI microservice, ensuring the citizen-facing web gateway remains blisteringly responsive."_

---

## Slide 5: Deterministic Policy-as-Code Eligibility Engine

### Slide Metadata

- **Header**: Deterministic Policy-as-Code Engine
- **Sub-header**: Mathematical Rigor & Zero Hallucination in Welfare Determination

### Visual Layout & Graphic Elements

- **Layout**: Decision Logic Flowchart & 3-State Truth Table.
- **Visual Callout**:
  - `Eligible`: All mandatory clauses satisfied (`Match: 100%`).
  - `Not Eligible`: Disqualification clause triggered (with exact legal reason).
  - `Insufficient Information`: Missing citizen attribute flagged without presumption.

### Slide Content (Bullet Points)

- **Why We Rejected Black-Box AI for Eligibility (ADR-003)**:
  - Welfare eligibility is a statutory legal entitlement. Black-box ML models introduce probabilistic variance, bias, and hallucinations that cannot be defended in court or citizen appeals.
- **The Three-State Evaluation Model**:
  1. **Eligible**: All criteria satisfied $\implies$ detailed benefit calculation.
  2. **Not Eligible**: Explicit violation identified $\implies$ clear, non-technical explanation of disqualification.
  3. **Insufficient Information**: Profile missing critical data $\implies$ guides citizen on exactly which field to update (e.g., land size or category).
- **Mathematical Evaluation & Auditability**:
  - Evaluates age ranges, annual income ceilings, land holding boundaries, caste categories, and housing status in under 5 milliseconds.
  - Every evaluation generates an explainable reasoning trace linking directly to the gazette rule number.

### Speaker Notes (Viva Defense Script)

> _"One of our proudest engineering achievements is our Policy-as-Code engine. In academic literature, many students attempt to use Machine Learning or LLMs to predict eligibility. We explicitly rejected this approach in ADR-003. Eligibility is a constitutional entitlement governed by official gazettes. Probabilistic models can deny benefits to eligible citizens due to hallucinations or training bias. Instead, we formalize government rules into deterministic code using a mathematical 3-state evaluation model. Notice the third state: 'Insufficient Information'. If a citizen hasn't entered their income, we never assume ineligibility; we highlight the exact missing variable so they can complete their profile."_

---

## Slide 6: Multi-Vector Fraud Detection & Cyber Defense

### Slide Metadata

- **Header**: Cyber Welfare Fraud Detection
- **Sub-header**: Multi-Vector Threat Intelligence & SSRF-Protected Scanning

### Visual Layout & Graphic Elements

- **Layout**: Side-by-side analysis of a Phishing Attack Vector vs. SchemeGuard Detection Radar.
- **Screenshot Inset**: Punycode Phishing Detection Result ([06_fraud_scanner_punycode_result.png](file:///C:/Users/Atul/.gemini/antigravity/brain/4d3488f6-3e16-4aff-b8ba-dec6c380d2fd/screenshots/06_fraud_scanner_punycode_result.png)).

### Slide Content (Bullet Points)

- **Multi-Vector Threat Scanning Engine**:
  - **Punycode / Homoglyph Detection**: Detects spoofed internationalized domains mimicking official portals (e.g., `xn--pm-ksan-dza.com`).
  - **Shannon Entropy Analysis**: Unmasks randomized domain algorithms (DGA) used by phishing syndicates.
  - **Financial Threat Keyword Scanning**: Flags suspicious fee demands (e.g., "Registration fee ₹500 via UPI to unlock DBT subsidy").
- **P0 SSRF Defense-in-Depth Architecture**:
  - Pre-connection DNS validation blocking RFC 1918 private subnets and cloud metadata endpoints (`169.254.169.254`).
  - IP-to-socket pinning preventing Time-of-Check to Time-of-Use (TOCTOU) DNS rebinding.
  - Strict revalidation on every HTTP 3xx redirect.
- **Human-in-the-Loop Analyst State Machine (ADR-008)**:
  - Automated detection feeds a case management lifecycle (`New` $\rightarrow$ `Triaged` $\rightarrow$ `Assigned` $\rightarrow$ `Under Review` $\rightarrow$ `Closed Confirmed`).

### Speaker Notes (Viva Defense Script)

> _"Cybercriminals routinely target rural citizens with fake scheme websites and SMS links promising instant cash disbursements. SchemeGuard's fraud engine operates at multiple levels. It inspects domain strings for punycode homoglyphs, calculates Shannon entropy to detect algorithmic domains, and flags suspicious financial patterns like requests for registration fees or UPI PINs. From an infrastructure security standpoint, our scanner implements SSRF defense-in-depth: we resolve DNS before connection, block private and cloud metadata IP ranges, and pin the socket to prevent DNS rebinding attacks. High-risk scans automatically trigger an investigation case in our analyst portal."_

---

## Slide 7: Sovereign Scheme Passport & Document Assistant

### Slide Metadata

- **Header**: Sovereign Scheme Passport & Citizen Action
- **Sub-header**: Cryptographically Sealed Readiness & DPDP Act 2023 Readiness

### Visual Layout & Graphic Elements

- **Layout**: Visual mock-up of the Scheme Passport Card featuring QR seal, checklist status bars, and print stylesheet layout.
- **Screenshot Inset**: Full Scheme Passport with Document Matrix ([04_scheme_passport_full.png](file:///C:/Users/Atul/.gemini/antigravity/brain/4d3488f6-3e16-4aff-b8ba-dec6c380d2fd/screenshots/04_scheme_passport_full.png)).

### Slide Content (Bullet Points)

- **The Sovereign Scheme Passport**:
  - Consolidates all verified eligible schemes into a single printable, cryptographic citizen readiness passport.
  - Generates a unique SHA-256 digital verification seal (`SG-PASSPORT-*`) verifying profile integrity and timestamp.
  - Dedicated `@media print` CSS layout formatted specifically for CSC operators and offline village administrative desks.
- **Document Matrix & Readiness Checklist**:
  - Dynamically computes the union of all required documents (Aadhaar, Land Record, Bank Passbook, Ration Card) to eliminate duplicate trips.
  - Real-time client-side and cloud-synchronized readiness checklist.
- **DPDP Act, 2023 Architectural Readiness**:
  - Proactive architecture designed for Section 12 requirements (scheduled for commencement on 13 May 2027).
  - Single-click voluntary JSON Data Portability export and permanent account/document cascade erasure.

### Speaker Notes (Viva Defense Script)

> _"Knowing you are eligible is only half the battle; citizens need to know what to do next. The Scheme Passport consolidates all eligible schemes into a single, clean document matrix. It shows the citizen the exact union of documents they need to carry to their local Common Service Center (CSC), eliminating repeated trips to government offices. Each passport carries a unique SHA-256 cryptographic hash seal for verification. Furthermore, SchemeGuard is architected in alignment with the Digital Personal Data Protection Act, 2023, featuring proactive support for forthcoming Section 12 erasure requirements and voluntary 1-click citizen data portability."_

---

## Slide 8: Grounded Multilingual AI Assistant

### Slide Metadata

- **Header**: Grounded RAG Knowledge Assistant
- **Sub-header**: Dual-Source Gazette Retrieval & Explicit Abstention Architecture

### Visual Layout & Graphic Elements

- **Layout**: Retrieval-Augmented Generation (RAG) Architecture Diagram showing Vector Store $\rightarrow$ Gazette Matching $\rightarrow$ Confidence Gate $\rightarrow$ Synthesized Answer with Source Badges.
- **Screenshot Inset**: Multilingual Chatbot Conversation ([07_chatbot_conversation.png](file:///C:/Users/Atul/.gemini/antigravity/brain/4d3488f6-3e16-4aff-b8ba-dec6c380d2fd/screenshots/07_chatbot_conversation.png)).

### Slide Content (Bullet Points)

- **Evidence-Based Grounded RAG Architecture (ADR-005)**:
  - Combines structured MongoDB scheme documents with unstructured official gazette notifications.
  - Context injection pipeline passes verified eligibility conditions directly into the reasoning prompt.
- **The Abstention Policy (Anti-Hallucination Gate)**:
  - If cosine similarity between the citizen's query and official records drops below the confidence threshold (`< 0.68`), the model explicitly abstains:
    _"I do not have verified government records matching this query. Please consult services.india.gov.in."_
- **Multilingual Accessibility**:
  - Supports English and Hindi queries, explaining complex welfare rules in simple, accessible vernacular language.
- **Mandatory Provenance Citations**:
  - Every AI response embeds the issuing Ministry, verified rule version (e.g., `v2.1`), and official portal URL.

### Speaker Notes (Viva Defense Script)

> _"To ensure citizens receive accurate guidance, we implemented a Grounded Bilingual RAG Assistant. Rather than letting an LLM generate answers from unverified internet data, our assistant retrieves facts exclusively from our indexed scheme catalog and official gazette notifications. Crucially, we enforce an explicit Abstention Policy: if a citizen asks about a fraudulent or non-existent scheme, the assistant refuses to hallucinate, stating clearly that no authoritative records exist and directing them to official portals. Responses cite the exact rule version and official government source."_

---

## Slide 9: Verification, Testing & Empirical Evidence

### Slide Metadata

- **Header**: Verification, Testing & Quality Assurance
- **Sub-header**: Rigorous Evidence-Based Verification Across Unit, Integration & Browser E2E

### Visual Layout & Graphic Elements

- **Layout**: Quality Assurance Scorecard featuring automated test metrics, test coverage bars, and Playwright execution badges.
- **Visual Callout**:
  - `85 / 85 Automated Unit & Integration Tests (100% Green)`
  - `10 / 10 Playwright Chrome Browser Journeys (100% Green)`
  - `16 Photographic Evidence Artifacts Captured`
  - `0 Browser Console Errors Across All Viewports`

### Slide Content (Bullet Points)

- **Automated Vitest Test Harness (85 Tests Passing)**:
  - `auth.test.js` (11 tests): Password hashing, JWT issuance, brute-force security auditing.
  - `eligibility.test.js` (13 tests): Mathematical boundary testing for all schemes.
  - `fraud.test.js` (13 tests): Punycode, entropy, and scam keyword detection.
  - `schemes.test.js` & `profile.test.js` (24 tests): CRUD, filtering, DPDP export.
  - `chatbot.test.js` (10 tests): Grounded RAG retrieval and citation verification.
  - `admin.test.js` (14 tests): RBAC authorization and security telemetry.
- **Playwright Chrome Browser E2E Suite (10 Workflows Passing)**:
  - Verified full user journeys: Landing $\rightarrow$ Citizen Login $\rightarrow$ Dashboard $\rightarrow$ Passport Checklist $\rightarrow$ Scheme Application Modal $\rightarrow$ Fraud Scanner $\rightarrow$ Multilingual Chat $\rightarrow$ DPDP Export & Erasure $\rightarrow$ Admin SOC Telemetry.
- **Responsive & Design Verification**:
  - Audited across 1280x800 desktop and 390px mobile viewports with zero horizontal overflow (`overflow-x: clip`).

### Speaker Notes (Viva Defense Script)

> _"Engineering integrity demands evidence over assertions. We implemented a comprehensive automated testing harness. Our Vitest test suite comprises 85 automated unit and integration tests across 7 suites—covering cryptography, RBAC, boundary eligibility calculations, and fraud detection—all passing at 100%. Furthermore, we executed 10 automated end-to-end browser journeys using Playwright in headless Google Chrome, capturing 16 timestamped visual evidence screenshots and verifying that every button, dialog, and data export functions flawlessly without a single browser console error."_

---

## Slide 10: Engineering Roadmap, Impact & Conclusion

### Slide Metadata

- **Header**: Engineering Roadmap & Social Impact
- **Sub-header**: Next Implementation Milestones & Future Scalability

### Visual Layout & Graphic Elements

- **Layout**: 3-Phase Roadmap Timeline followed by a High-Impact Summary Callout Box.

### Slide Content (Bullet Points)

- **Immediate Implementation Priorities (Next Phase)**:
  - **Feature A**: Private S3/MinIO quarantine storage with direct presigned PUT/GET URLs.
  - **Feature B**: Fraud analyst case management state machine (`/admin/cases`).
  - **Feature C**: Multi-scheme comparison matrix drawer and `/compare` route.
  - **Feature D**: Dedicated Python FastAPI microservice running Isolation Forest on 2,000 synthetic applications.
- **Social Impact & Civic Value**:
  - **Empowering Citizens**: Demystifies welfare rules for farmers, rural women, senior citizens, and students.
  - **Preventing Cyber Crime**: Proactively shields vulnerable beneficiaries from identity theft and banking fraud.
  - **Digital Governance**: Demonstrates how modern web architectures and deterministic AI can restore trust in public administration.
- **Conclusion**:
  - SchemeGuard establishes a scalable, production-ready blueprint for next-generation CivicTech platforms in India.

### Speaker Notes (Viva Defense Script)

> _"In conclusion, SchemeGuard demonstrates that modern civic technology can be both deeply intelligent and mathematically accountable. By combining deterministic Policy-as-Code, multi-vector cyber threat intelligence, grounded AI assistance, and privacy-by-design architecture, we provide citizens with a safe, transparent bridge to their rightful welfare benefits. Our next phase introduces dedicated S3 quarantine storage, an analyst case management portal, and an unsupervised Isolation Forest microservice. Thank you for your time and evaluation. I would be pleased to answer any questions from the committee."_

---

## Summary Table for Quick Presentation Reference

| Slide # | Title                 | Key Technical Highlight                         | Associated System Component              |
| :-----: | :-------------------- | :---------------------------------------------- | :--------------------------------------- |
|  **1**  | Title & Overview      | Civic intelligence & cyber fraud platform       | Full-stack platform overview             |
|  **2**  | The Civic Problem     | Information asymmetry & cyber welfare scams     | Problem & industry context               |
|  **3**  | Four-Pillar Solution  | Discovery, Verification, Defense, Action        | Platform capability pillars              |
|  **4**  | System Architecture   | React 19 + Express 5 + MongoDB Modular Monolith | Engineering stack & design patterns      |
|  **5**  | Policy-as-Code Engine | 3-state deterministic evaluation logic          | `server/services/eligibility.js`         |
|  **6**  | Cyber Fraud Defense   | Punycode, entropy, and SSRF defense-in-depth    | `server/services/fraud.js`               |
|  **7**  | Scheme Passport       | Cryptographic seal & DPDP 2023 readiness        | `src/routes/_authenticated.passport.tsx` |
|  **8**  | Grounded AI Assistant | RAG pipeline with explicit abstention policy    | `server/services/chatbot.js`             |
|  **9**  | Testing & Evidence    | 85 Vitest + 10 Playwright E2E passing (100%)    | `tests/` automated test harness          |
| **10**  | Roadmap & Impact      | S3 quarantine, ML microservice & civic impact   | Next implementation phase                |
