import { launchBrowser } from "../browser/playwrightManager";
import { captureScreenshot } from "../browser/screenshot";
import { getDomHints } from "../browser/domHints";
import { planNextAction } from "./planner";
import { executeAction } from "../browser/executor";
import { reportVisualIssue } from "../qa/reporter";
import { loginFlow } from "../business/flows";
import { checkPerformance } from "../performance/checkPerformance";
import { finalReport } from "../qa/finalReport";
import { checkAccessibility } from "../qa/checkAccessibility";

export async function runAgent() {
  console.log("runAgent started");

  const { browser, page } = await launchBrowser();

  await page.goto("https://www.saucedemo.com/");

  // Inject intentional visual defect for demo
  await page.evaluate(() => {
    const loginButton = document.querySelector("#login-button") as HTMLElement;
    const username = document.querySelector("#user-name") as HTMLElement;

    if (loginButton) {
      loginButton.style.position = "absolute";
      loginButton.style.top = "420px";
      loginButton.style.left = "250px";
      loginButton.style.width = "220px";
      loginButton.style.backgroundColor = "red";
    }

    if (username) {
      username.style.width = "120px";
    }
  });

  let previousAction = "none";
  let reportedIssues = new Set<string>();

  let uiStatus = "No issue detected";
  let accessibilityStatus = "No warning";
  let businessStatus = "Pending";
  let performanceStatus = "Acceptable";

  let findings: any[] = [];

  for (let step = 1; step <= 5; step++) {
    const screenshotPath = `screenshots/step${step}.png`;

    // Capture screenshot
    await captureScreenshot(page, screenshotPath);
    console.log("Screenshot saved:", screenshotPath);

    // DOM extraction
    const hints = await getDomHints(page);
    console.log("DOM hints:", hints);

    // Accessibility check
    const accessibilityWarnings = checkAccessibility(hints);

    if (accessibilityWarnings.length > 0) {
      console.log("ACCESSIBILITY FINDINGS:");

      accessibilityWarnings.forEach(issue => {
        const duplicate = findings.some(
          f =>
            f.category === issue.category &&
            f.issue === issue.issue &&
            f.element === issue.element
        );

        if (!duplicate) {
          findings.push(issue);
          console.log(`[${issue.severity}] ${issue.element} → ${issue.issue}`);
        }
      });

      accessibilityStatus = accessibilityWarnings
        .map(issue => `[${issue.severity}] ${issue.element}: ${issue.issue}`)
        .join("; ");
    }

    // Ask Gemini for next action
    const action = await planNextAction(screenshotPath, hints, previousAction);

    // Finish if Gemini says done
    if (action.action === "finish") {
      console.log("Agent finished");
      businessStatus = "Passed";
      break;
    }

    // Read login fields only if they exist
    let usernameValue = "";
    let passwordValue = "";

    const usernameLocator = page.locator('[data-test="username"]');
    const passwordLocator = page.locator('[data-test="password"]');

    if (await usernameLocator.count()) {
      usernameValue = await usernameLocator.inputValue();
    }

    if (await passwordLocator.count()) {
      passwordValue = await passwordLocator.inputValue();
    }

    let finalAction = action;

    // Force login click when credentials complete
    if (
      usernameValue === "standard_user" &&
      passwordValue === "secret_sauce"
    ) {
      finalAction = {
        ...action,
        action: "click" as const,
        targetText: "Login",
        reason: "credentials complete, proceed to login"
      };
    }

    console.log("planned action:", finalAction);

    // Visual issue reporting
    // Visual issue reporting
    if (
      finalAction.visualIssue &&
      finalAction.visualIssue !== "none" &&
      !reportedIssues.has(finalAction.visualIssue)
    ) {
      reportVisualIssue(finalAction.visualIssue);

      uiStatus = finalAction.visualIssue;
      reportedIssues.add(finalAction.visualIssue);

      const uiIssue = {
        category: "UI",
        severity: "Major",
        element: "Login page",
        issue: finalAction.visualIssue,
        impact: "Visual usability affected",
        recommendation: "Fix layout alignment or overlapping element"
      };

      const duplicate = findings.some(
        f =>
          f.category === uiIssue.category &&
          f.issue === uiIssue.issue
      );

      if (!duplicate) {
        findings.push(uiIssue);
      }
    }

    // Performance timing
    const start = Date.now();

    await executeAction(page, finalAction);

    if (finalAction.action === "click") {
      await page.waitForLoadState("networkidle");
    }

    const end = Date.now();

    checkPerformance(start, end, finalAction.reason || finalAction.action);

    if (end - start > 2000) {
      performanceStatus = "Slow response";
    }

    // Business validation
    const currentUrl = page.url();

    if (
      finalAction.action === "click" &&
      finalAction.targetText === "Login"
    ) {
      if (!currentUrl.includes(loginFlow.expectedUrlContains)) {
        businessStatus = "Failed login flow";

        const functionalIssue = {
          category: "Functionality",
          severity: "Critical",
          element: "Login flow",
          issue: "Inventory page not reached after login",
          impact: "User cannot complete authentication",
          recommendation: "Verify login submit action and post-login navigation"
        };

        const duplicate = findings.some(
          f =>
            f.category === functionalIssue.category &&
            f.issue === functionalIssue.issue
        );

        if (!duplicate) {
          findings.push(functionalIssue);
        }

        console.log("FUNCTIONAL ISSUE:", functionalIssue);
      } else {
        businessStatus = "Passed";
      }
    }

    // Business text validation
    const pageText = await page.textContent("body");

    if (
      finalAction.action === "click" &&
      finalAction.targetText === "Login" &&
      !pageText?.includes(loginFlow.successText)
    ) {
      console.log("BUSINESS FLOW WARNING: expected Products text missing");
    }

    // Save previous action
    previousAction = JSON.stringify(finalAction);

    await page.waitForTimeout(1500);
  }

  // Final summary
  finalReport(
    findings,
    businessStatus,
    performanceStatus
  );

  await browser.close();
}