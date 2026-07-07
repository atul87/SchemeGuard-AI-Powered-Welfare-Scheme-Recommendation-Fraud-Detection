# 🛡️ SchemeGuard: AI-Powered Welfare Scheme Recommendation & Fraud Detection

SchemeGuard is a unified final-year project designed to bridge the awareness gap for government welfare schemes while providing a robust cybersecurity layer. It matches citizens to authentic state and central schemes based on their profile criteria, while actively screening suspicious text, phishing links, and fake job scams with an explainable trust scoring engine.

---

## 🏗️ System Architecture & Data Flow

```mermaid
graph TD
    User["User Browser UI (React + TS)"]
    API["Express REST API (Node.js)"]
    DB[("MongoDB (Mongoose Schema)")]
    Mem[("In-Memory Object Store (Fallback)")]
    
    User -->|Authentication / JWT| API
    User -->|Profile Data / Custom Heuristics| API
    User -->|Fraud Checks / Reports| API
    
    API -->|Persists User, Profile, Logs, Reports| DB
    API -->|In-memory storage during local demo| Mem
```

* **Frontend**: Powered by React 19, Vite, and TanStack Start, providing a file-based, type-safe router system.
* **Backend**: Express API server managing JWT authentication, rule checking, fraud scoring, and SIEM logging.
* **Database Layer**: Seamlessly connects to MongoDB via Mongoose. If MongoDB is offline, it automatically falls back to an in-memory object store (`memory`) to keep the demo operational.

---

## 🌟 Core Features & Modules

### 1. Smart Eligibility & Ranking Engine ([server/services/eligibility.js](file:///E:/Final/server/services/eligibility.js))
* **Hard Rule Filters**: Verifies age bounds, annual income limits, gender, and state of residence against scheme criteria.
* **Category Match**: Computes tags overlap matching score based on user category, gender, occupation, and age parameters.
* **Ranking**: Displays verified schemes sorted by eligibility and matched relevance.

### 2. Multi-Layer Fraud Detection System ([server/services/fraud.js](file:///E:/Final/server/services/fraud.js))
* **Fake Scheme Text NLP (Heuristics)**: Regular expressions scan for money requests (e.g. "processing fee"), high pressure, and document requests.
* **Phishing URL Scanner**: Flags look-alike government links (e.g., `g0v.in`, `pmkisan-reg`), suspicious TLDs (`.xyz`, `.zip`), URL shorteners, and blacklisted domains.
* **Fake Job Detector**: Identifies unrealistic "work from home" claims, laptop upfront payments, and WhatsApp/Telegram redirect traps.
* **Deepfake Video Scanner (Prototype)**: Incorporates numeric liveness confidence input parameters to flag low-confidence verification attempts.

### 3. Trust Score Decision Engine ([server/services/fraud.js](file:///E:/Final/server/services/fraud.js))
Calculates an explainable rating from `0` to `100` by subtracting weighted penalties from matched sub-models. Verdicts are classified as:
* **Safe** (Score $\ge 75$)
* **Suspicious** (Score $40 - 74$)
* **Fraud** (Score $< 40$)

### 4. Interactive Grounded Chatbot ([server/services/chatbot.js](file:///E:/Final/server/services/chatbot.js))
Handles conversational inputs in natural language. Uses intent routing to detect whether the user is querying eligibility, searching for scheme details, checking for fraud, or filing crowd reports.

### 5. Crowd Reporting System
Allows citizens to flag scam links or suspicious SMS texts. Administrators can verify or dismiss these reports inside the admin dashboard, feeding directly back into the phishing blacklist.

### 6. Mini SIEM Threat Detection ([server/store.js](file:///E:/Final/store.js))
Tracks user activity bursts. If a user breaches rate limits (e.g. 8+ check actions or login requests within 60 seconds), it flags the transaction as an `anomaly` with a calculated `threat_score`, generating real-time notifications and logs for the admin review panel.

---

## 🛠️ Technical Stacks

* **Frontend**: React 19, TypeScript, TanStack Start, Tailwind CSS, Shadcn UI, Recharts, Lucide React.
* **Backend**: Node.js, Express, JSON Web Token (JWT), Mongoose, bcryptjs.
* **Database**: MongoDB (or automatic in-memory object store fallback).

---

## ⚙️ Core Technical Functions

* **Authentication & Profile** ([server/store.js](file:///E:/Final/server/store.js)):
  * `createUser({ full_name, email, password })`: Creates user, hashes password via `bcrypt`, and initializes profile.
  * `verifyUserPassword(email, password)`: Authenticates user credentials.
  * `upsertProfile(userId, patch)`: Saves profile demographics.
* **Eligibility & Score** ([server/services/eligibility.js](file:///E:/Final/server/services/eligibility.js)):
  * `checkEligibility(profile, scheme)`: Performs rule constraints matching and computes matching score.
  * `rankSchemes(profile, schemes)`: Sorts and ranks schemes list.
* **Fraud Analysis** ([server/services/fraud.js](file:///E:/Final/server/services/fraud.js)):
  * `analyzeFraudInput({ text, inputType, mediaMeta, reportHits })`: Aggregates signals and generates explainable Trust Score.
  * `predictFraudText(text)`: Scans for scam keyword weights.
  * `analyzeURL(text, blacklist)`: Performs phishing checks on URLs.
* **SIEM Logging** ([server/store.js](file:///E:/Final/server/store.js)):
  * `logActivity(userId, action, metadata)`: Logs activity bursts and flags anomalies.

---

## 🚀 Running Locally

### 1. Installation
Install project dependencies for the backend and frontend:
```bash
npm install
```

### 2. Configure Environment
Create a `.env` file in the root directory. You can copy the structure from `.env.example`:
```env
API_PORT=4000
JWT_SECRET=schemeguard-dev-secret-change-me
JWT_EXPIRES_IN=7d
MONGODB_URI=mongodb://127.0.0.1:27017/schemeguard
VITE_API_URL=http://localhost:4000/api
```
*Note: If `MONGODB_URI` is omitted, the project runs in-memory immediately.*

### 3. Launch Development Servers
Start both the Express API server and Vite frontend concurrently:
```bash
npm run dev
```
* **Frontend Portal**: `http://localhost:8080/` (or `http://localhost:5173/` if port 8080 is occupied)
* **Backend API**: `http://localhost:4000/api`

---

## 👤 Seeded Demo Accounts

You can use the following default seeded credentials to log in:

### **Administrator Account**
* **Email**: `admin@schemeguard.test`
* **Password**: `admin123`
* *Provides access to the Admin Dashboard metrics, moderation charts, and threat logs.*

### **Standard User Account**
* **Email**: `user@schemeguard.test`
* **Password**: `user123`
* *Provides access to profile setup, matched schemes, eligibility guides, chatbot, and fraud checks.*
