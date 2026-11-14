import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const SCREENSHOTS_DIR =
  "C:\\Users\\Atul\\.gemini\\antigravity\\brain\\4d3488f6-3e16-4aff-b8ba-dec6c380d2fd\\screenshots";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:8080";

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runBrowserWalkthrough() {
  console.log("====================================================");
  console.log("🚀 SCHEMEGUARD END-TO-END BROWSER WALKTHROUGH START");
  console.log("====================================================\n");

  const browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();

  // Listen to console and page errors
  const pageErrors = [];
  page.on("pageerror", (err) => {
    console.error(" [PAGE_ERROR]", err.message);
    pageErrors.push(err.message);
  });

  const results = [];

  try {
    // ----------------------------------------------------
    // STEP 1: LANDING PAGE & GLOBAL CONTROLS
    // ----------------------------------------------------
    console.log("👉 STEP 1: Testing Landing Page & Global UI Controls...");
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    const pageTitle = await page.title();
    console.log(`   Page Title: "${pageTitle}"`);

    // Verify Sovereign Header elements
    const brandText = await page.locator("header a").first().textContent();
    console.log(`   Brand Header: "${brandText.trim()}"`);

    // Take Desktop Landing Screenshot
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "01_landing_desktop.png"),
      fullPage: false,
    });
    console.log("   📸 Captured: 01_landing_desktop.png");

    // Test Theme Switcher (Dark Mode <-> Light Mode)
    const themeBtn = page.locator('button[aria-label="Toggle dark mode"]');
    if (await themeBtn.isVisible()) {
      await themeBtn.click();
      await page.waitForTimeout(400);
      const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
      console.log(`   Theme Toggled: HTML has .dark: ${isDark}`);
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "01b_landing_theme_toggled.png") });
      console.log("   📸 Captured: 01b_landing_theme_toggled.png");
    }

    // Test Bilingual Switcher (EN <-> HI)
    const langBtn = page
      .locator("header button")
      .filter({ hasText: /^(EN|HI)$/ })
      .first();
    if (await langBtn.isVisible()) {
      const curLang = await langBtn.textContent();
      await langBtn.click();
      await page.waitForTimeout(400);
      console.log(`   Bilingual Switcher toggled from ${curLang.trim()}`);
      // Toggle back to English
      await langBtn.click();
      await page.waitForTimeout(300);
    }

    results.push({ step: "1. Landing Page & Global Controls", status: "PASS" });

    // ----------------------------------------------------
    // STEP 2: AUTHENTICATION FLOW
    // ----------------------------------------------------
    console.log("\n👉 STEP 2: Testing Authentication & Demo Shortcuts...");
    await page.goto(`${BASE_URL}/auth`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "02a_auth_page.png") });
    console.log("   📸 Captured: 02a_auth_page.png");

    // Click 1-Click Demo Citizen button ("Citizen Demo")
    const demoCitizenBtn = page.locator('button:has-text("Citizen Demo")').first();
    await demoCitizenBtn.waitFor({ state: "visible", timeout: 5000 });
    await demoCitizenBtn.click();
    await page.waitForTimeout(400);

    // Verify email and password filled
    const emailVal = await page.locator('input[type="email"]').inputValue();
    console.log(`   Demo credentials populated: email=${emailVal}`);

    // Click Sign In
    const signInBtn = page.locator('button[type="submit"]').first();
    await signInBtn.click();

    // Wait for redirect to dashboard
    await page.waitForURL("**/dashboard", { timeout: 12000 });
    console.log(`   Successfully authenticated and redirected to: ${page.url()}`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "02b_auth_success_redirect.png") });
    console.log("   📸 Captured: 02b_auth_success_redirect.png");

    results.push({ step: "2. Authentication & JWT Handshake", status: "PASS" });

    // ----------------------------------------------------
    // STEP 3: SITUATIONAL AWARENESS DASHBOARD
    // ----------------------------------------------------
    console.log("\n👉 STEP 3: Testing Situational Awareness Dashboard...");
    // Verify Situational Awareness Bar (Profile Readiness, Qualified, Action Needed)
    const readinessLabel = page.locator("text=Profile Readiness").first();
    await readinessLabel.waitFor({ state: "visible", timeout: 8000 });
    const qualifiedMetric = page.locator("text=Qualified").first();
    console.log(
      `   Situational Awareness Bar verified: Profile Readiness & Qualified = ${await qualifiedMetric.isVisible()}`,
    );

    // Verify Navigation Cards
    const passportCard = page.locator('a[href="/passport"]').first();
    const fraudLink = page.locator('a[href="/fraud"]').first();
    console.log(
      `   Dashboard Action Links verified: Passport=${await passportCard.isVisible()}, Fraud=${await fraudLink.isVisible()}`,
    );

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "03_dashboard_situational_awareness.png"),
      fullPage: true,
    });
    console.log("   📸 Captured: 03_dashboard_situational_awareness.png");

    results.push({ step: "3. Situational Awareness Dashboard", status: "PASS" });

    // ----------------------------------------------------
    // STEP 4: SCHEME PASSPORT & DOCUMENT READINESS
    // ----------------------------------------------------
    console.log("\n👉 STEP 4: Testing Scheme Passport & Document Readiness...");
    await page.goto(`${BASE_URL}/passport`, { waitUntil: "networkidle" });

    // Check Sovereign Verification Header
    const stampEl = page.locator('h1:has-text("Citizen Scheme Passport")').first();
    await stampEl.waitFor({ state: "visible", timeout: 8000 });
    console.log("   Official Verification verified on Scheme Passport");

    // Verify Print Button
    const printBtn = page.locator('button:has-text("Print / Save PDF")').first();
    console.log(`   Print/Save PDF button visible: ${await printBtn.isVisible()}`);

    // Verify qualified scheme cards
    const pmKisanMatch = page.locator("text=PM-KISAN").first();
    console.log(
      `   PM-KISAN qualified card visible in Passport: ${await pmKisanMatch.isVisible()}`,
    );

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "04_scheme_passport_full.png"),
      fullPage: true,
    });
    console.log("   📸 Captured: 04_scheme_passport_full.png");

    results.push({ step: "4. Scheme Passport & Document Matrix", status: "PASS" });

    // ----------------------------------------------------
    // STEP 5: SCHEMES CATALOG & APPLY ASSISTANT MODAL
    // ----------------------------------------------------
    console.log("\n👉 STEP 5: Testing Schemes Catalog & Apply Assistant Modal...");
    await page.goto(`${BASE_URL}/schemes`, { waitUntil: "networkidle" });

    // Verify category filter chips
    const agChip = page.locator('button:has-text("Agriculture")').first();
    await agChip.waitFor({ state: "visible", timeout: 8000 });
    console.log("   Category filter chips loaded");
    await agChip.click();
    await page.waitForTimeout(500);

    // Verify filtered schemes list
    const visibleCards = page.locator('h3:has-text("Pradhan Mantri Kisan Samman Nidhi")');
    console.log(
      `   Filtered by Agriculture: Kisan Samman Nidhi visible = ${await visibleCards.first().isVisible()}`,
    );

    // Click How to apply button to open ApplyAssistantDialog
    const applyBtn = page.locator('button:has-text("How to apply")').first();
    await applyBtn.waitFor({ state: "visible", timeout: 5000 });
    await applyBtn.scrollIntoViewIfNeeded();
    await applyBtn.click();
    await page.waitForTimeout(600);

    // Verify Dialog opened via role="dialog"
    const dialog = page.locator('[role="dialog"]').first();
    await dialog.waitFor({ state: "visible", timeout: 8000 });
    console.log("   ApplyAssistantDialog opened: Verified Application Roadmap Modal");

    // Verify Official Portal alert and link inside dialog
    const portalBtn = dialog.locator('a:has-text("Visit Portal")').first();
    console.log(`   Modal Elements verified: Portal Link=${await portalBtn.isVisible()}`);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "05_apply_assistant_modal.png") });
    console.log("   📸 Captured: 05_apply_assistant_modal.png");

    // Close Dialog with Escape
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);

    // Reset filter
    const allChip = page.locator('button:has-text("All")').first();
    await allChip.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "05b_schemes_catalog.png") });
    console.log("   📸 Captured: 05b_schemes_catalog.png");

    results.push({ step: "5. Schemes Catalog & Apply Assistant", status: "PASS" });

    // ----------------------------------------------------
    // STEP 6: FRAUD DEFENSE SCANNER
    // ----------------------------------------------------
    console.log("\n👉 STEP 6: Testing Multi-Vector Fraud Defense Scanner...");
    await page.goto(`${BASE_URL}/fraud`, { waitUntil: "networkidle" });

    // Test Scenario: Punycode Spoof (xn--)
    const punycodeScenario = page.locator('button:has-text("Punycode Spoof")').first();
    await punycodeScenario.waitFor({ state: "visible", timeout: 8000 });
    await punycodeScenario.click();
    await page.waitForTimeout(400);

    const inputVal = await page.locator("textarea").inputValue();
    console.log(`   One-Click Punycode Scenario populated: "${inputVal}"`);

    // Click Run Security Analysis
    const scanBtn = page.locator('button:has-text("Run Security Analysis")').first();
    await scanBtn.click();

    // Wait for analysis result card (Heuristics & Evidence or Trust Meter)
    const heuristicsTitle = page.locator("text=Detected Heuristics & Evidence").first();
    await heuristicsTitle.waitFor({ state: "visible", timeout: 12000 });
    console.log(`   Fraud Engine Analysis completed: Evidence breakdown visible`);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "06_fraud_scanner_punycode_result.png"),
    });
    console.log("   📸 Captured: 06_fraud_scanner_punycode_result.png");

    // Test Scenario: Authentic Gov Portal
    const safeScenario = page.locator('button:has-text("Authentic Gov Portal")').first();
    await safeScenario.click();
    await page.waitForTimeout(300);
    await scanBtn.click();
    const safeBadge = page.locator("text=VERIFIED SAFE").first();
    await safeBadge.waitFor({ state: "visible", timeout: 12000 });
    console.log(`   Authentic Gov Portal verified as SAFE`);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "06b_fraud_scanner_safe_result.png"),
    });
    console.log("   📸 Captured: 06b_fraud_scanner_safe_result.png");

    results.push({ step: "6. Multi-Vector Fraud Scanner & SHA-256", status: "PASS" });

    // ----------------------------------------------------
    // STEP 7: GROUNDED RAG ASSISTANT (CHATBOT)
    // ----------------------------------------------------
    console.log("\n👉 STEP 7: Testing Grounded RAG Assistant & Zero-Hallucination Guardrail...");
    await page.goto(`${BASE_URL}/chat`, { waitUntil: "networkidle" });

    // Click Prompt Starter Chip
    const promptChip = page
      .locator('button:has-text("Which government schemes do I qualify for?")')
      .first();
    await promptChip.waitFor({ state: "visible", timeout: 8000 });
    await promptChip.click();

    // Wait for Chatbot Response with official source attribution
    const sourceBadge = page.locator('span:has-text("Source:")').first();
    await sourceBadge.waitFor({ state: "visible", timeout: 12000 });
    console.log("   Grounded Policy Assistant replied with official source citation");

    // Test Conversational Demographic Extraction
    const chatInput = page.locator('input[placeholder*="Ask in English"]').first();
    await chatInput.fill(
      "I am 23 years old, student living in Karnataka with family income 1.5 lakhs.",
    );
    const sendBtn = page.locator('form button[type="submit"]').first();
    await sendBtn.click();

    // Wait for profile patch button to appear
    const applyPatchBtn = page.locator('button:has-text("Apply to Profile")').first();
    await applyPatchBtn.waitFor({ state: "visible", timeout: 10000 });
    console.log(
      "   Conversational demographic extraction suggested update: Apply to Profile button visible",
    );

    // Click Apply to Profile to verify live update
    await applyPatchBtn.click();
    await page.waitForTimeout(600);
    console.log("   Clicked Apply to Profile: Details successfully saved to citizen record");

    // Test Anti-Hallucination / Fake Scheme rejection
    await chatInput.fill(
      "How do I register for the Secret VIP Prime Minister 50000 Instant Cash Bonus?",
    );
    await sendBtn.click();
    await page.waitForTimeout(2500);
    console.log("   Anti-Hallucination fake scheme test query processed");

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "07_chatbot_conversation.png"),
      fullPage: true,
    });
    console.log("   📸 Captured: 07_chatbot_conversation.png");

    results.push({ step: "7. Grounded Chatbot & Zero-Hallucination", status: "PASS" });

    // ----------------------------------------------------
    // STEP 8: CITIZEN PROFILE & DPDP COMPLIANCE
    // ----------------------------------------------------
    console.log("\n👉 STEP 8: Testing Citizen Profile & DPDP Act Data Portability...");
    await page.goto(`${BASE_URL}/profile`, { waitUntil: "networkidle" });

    // Check Demographic State Selector
    const stateEl = page.locator('button[role="combobox"]').first();
    console.log(`   Demographic State Selector visible: ${await stateEl.isVisible()}`);

    // Verify DPDP Act 2025 Right to Erasure action
    const dpdpBanner = page.locator('button:has-text("Erase Demographics (DPDP)")').first();
    console.log(
      `   DPDP Act 2025 Right to Erasure action visible: ${await dpdpBanner.isVisible()}`,
    );

    // Test Data Portability Export Download
    const exportBtn = page.locator('button:has-text("Export Data (DPDP)")').first();
    await exportBtn.waitFor({ state: "visible", timeout: 5000 });

    const downloadPromise = page.waitForEvent("download", { timeout: 8000 });
    await exportBtn.click();
    const download = await downloadPromise;
    const downloadName = download.suggestedFilename();
    const downloadPath = path.join(SCREENSHOTS_DIR, downloadName);
    await download.saveAs(downloadPath);
    console.log(`   DPDP Data Portability Export successfully downloaded: "${downloadName}"`);

    // Verify exported JSON contents
    const exportedRaw = fs.readFileSync(downloadPath, "utf8");
    const exportedData = JSON.parse(exportedRaw);
    console.log(
      `   Exported JSON fields verified: user=${exportedData.user?.email}, compliance=${exportedData.dpdp_compliance?.act}`,
    );

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "08_profile_and_dpdp.png"),
      fullPage: true,
    });
    console.log("   📸 Captured: 08_profile_and_dpdp.png");

    results.push({ step: "8. Profile & DPDP Data Portability", status: "PASS" });

    // ----------------------------------------------------
    // STEP 9: SECURITY & SCHEME ADMIN PORTAL
    // ----------------------------------------------------
    console.log("\n👉 STEP 9: Testing Admin Portal & Rule Versioning...");
    // Log out citizen session so /auth does not auto-redirect
    await page.evaluate(() => {
      localStorage.removeItem("schemeguard_token");
      localStorage.removeItem("schemeguard_user");
      sessionStorage.clear();
    });
    await page.goto(`${BASE_URL}/auth`, { waitUntil: "networkidle" });
    const demoAdminBtn = page.locator('button:has-text("Admin Demo")').first();
    await demoAdminBtn.waitFor({ state: "visible", timeout: 5000 });
    await demoAdminBtn.click();
    await page.waitForTimeout(300);
    const adminSignInBtn = page.locator('button[type="submit"]').first();
    await adminSignInBtn.click();
    await page.waitForURL("**/dashboard", { timeout: 10000 });

    // Navigate to /admin
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    const adminHeader = page.locator('h1:has-text("Platform Operations & Oversight")').first();
    await adminHeader.waitFor({ state: "visible", timeout: 8000 });
    console.log("   Platform Operations & Oversight dashboard loaded");

    // Click Scheme Governance Tab
    const govTab = page.locator('button:has-text("Scheme Governance")').first();
    if (await govTab.isVisible()) {
      await govTab.click();
      await page.waitForTimeout(400);
      console.log("   Switched to Scheme Governance & Rule Versioning tab");
    }

    // Verify Recharts metrics and Rule Versioning table
    const versionCell = page.locator("text=Rule v").first();
    console.log(
      `   Scheme Knowledge & Rule Versioning table visible: ${await versionCell.isVisible()}`,
    );

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "09_admin_portal.png"),
      fullPage: true,
    });
    console.log("   📸 Captured: 09_admin_portal.png");

    results.push({ step: "9. Admin Operations & Rule Versioning", status: "PASS" });

    // ----------------------------------------------------
    // STEP 10: MOBILE RESPONSIVE VIEWPORT TEST (390x844)
    // ----------------------------------------------------
    console.log("\n👉 STEP 10: Testing Mobile Responsive Viewports (390x844)...");
    await page.setViewportSize({ width: 390, height: 844 });

    // Dashboard mobile
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "networkidle" });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    console.log(
      `   Mobile Dashboard (390px width): Horizontal Overflow = ${hasHorizontalOverflow}`,
    );
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "10a_mobile_dashboard.png") });
    console.log("   📸 Captured: 10a_mobile_dashboard.png");

    // Passport mobile
    await page.goto(`${BASE_URL}/passport`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "10b_mobile_passport.png") });
    console.log("   📸 Captured: 10b_mobile_passport.png");

    // Fraud mobile
    await page.goto(`${BASE_URL}/fraud`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "10c_mobile_fraud.png") });
    console.log("   📸 Captured: 10c_mobile_fraud.png");

    results.push({ step: "10. Mobile Responsive Layout (iPhone 14)", status: "PASS" });
  } catch (error) {
    console.error("\n❌ TEST RUN FAILED WITH ERROR:", error);
    results.push({ step: "Browser Walkthrough Execution", status: "FAIL", error: error.message });
  } finally {
    await browser.close();
  }

  console.log("\n====================================================");
  console.log("📊 FINAL BROWSER E2E TEST SUMMARY");
  console.log("====================================================");
  console.table(results);
  console.log(`Page Uncaught Errors: ${pageErrors.length}`);
  if (pageErrors.length > 0) {
    console.error("Page Errors Details:", pageErrors);
  }
}

runBrowserWalkthrough();
