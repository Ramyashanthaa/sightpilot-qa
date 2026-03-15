import { launchBrowser } from "../browser/playwrightManager";
import { captureScreenshot } from "../browser/screenshot";
import { getDomHints } from "../browser/domHints";
import { planNextAction } from "./planner";
import { executeAction } from "../browser/executor";
import { reportVisualIssue } from "../qa/reporter";
import { checkPerformance } from "../performance/checkPerformance";
import { finalReport } from "../qa/finalReport";
import { checkAccessibility } from "../qa/checkAccessibility";

export async function runAgent() {
  console.log("runAgent started");

  const { browser, page } = await launchBrowser();

  // Open Folio Books app
  await page.goto("https://folio-books-a84d4.web.app/");

  let previousAction = "none";
  let reportedIssues = new Set<string>();

  let businessStatus = "Pending";
  let performanceStatus = "Acceptable";

  let findings: any[] = [];

  for (let step = 1; step <= 5; step++) {
    console.log("\n==============================");
    console.log(`STEP ${step}`);
    console.log("==============================");

    const screenshotPath = `screenshots/step${step}.png`;

    // Capture screenshot
    await captureScreenshot(page, screenshotPath);
    console.log("📸 Screenshot:", screenshotPath);

    // Extract DOM hints
    const hints = await getDomHints(page);
    console.log("🧩 DOM hints:", hints);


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
    }

    // Ask Gemini next action
    const action = await planNextAction(screenshotPath, hints, previousAction);
    let finalAction = action;

    const usernameLocator = page.locator('input[placeholder="Enter your username"]');
    const passwordLocator = page.locator('input[placeholder="Enter your password"]');

    let usernameValue = "";
    let passwordValue = "";

    if (await usernameLocator.count()) {
      usernameValue = await usernameLocator.inputValue();
    }

    if (await passwordLocator.count()) {
      passwordValue = await passwordLocator.inputValue();
    }

    if (
      action.action !== "finish" &&
      usernameValue === "reader" &&
      passwordValue === "books2024"
    ) {
      finalAction = {
        ...action,
        action: "click" as const,
        targetText: "Enter the Library",
        reason: "credentials complete, proceed to library"
      };
    }
    console.log("🤖 Planned action:", finalAction);

    // Finish if Gemini decides done
    if (action.action === "finish") {
      console.log("Agent finished");
      businessStatus = "Navigation completed";
      break;
    }

    // Visual issue reporting
    if (
      action.visualIssue &&
      action.visualIssue !== "none" &&
      !reportedIssues.has(action.visualIssue)
    ) {
      reportVisualIssue(action.visualIssue);
      reportedIssues.add(action.visualIssue);

      const uiIssue = {
        category: "UI",
        severity: "Major",
        element: "Folio Books page",
        issue: action.visualIssue,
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

    checkPerformance(start, end, action.reason || action.action);

    if (end - start > 2000) {
      performanceStatus = "Slow response";
    }

    // Simple business validation for Folio Books
    const currentUrl = page.url();

    if (currentUrl.includes("folio-books")) {
      businessStatus = "Navigation active";
    }

    const pageText = await page.textContent("body");

    if (
      pageText?.includes("Science") ||
      pageText?.includes("Fiction")
    ) {
      businessStatus = "Library loaded successfully";
    }

    // Save previous action
    previousAction = JSON.stringify(finalAction);

    await page.waitForTimeout(1500);
  }

  // Final structured report
  finalReport(
    findings,
    businessStatus,
    performanceStatus
  );

  await browser.close();
}