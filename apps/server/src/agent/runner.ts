import { launchBrowser } from "../browser/playwrightManager";
import { captureScreenshot } from "../browser/screenshot";
import { getDomHints } from "../browser/domHints";
import { planNextAction } from "./planner";
import { executeAction } from "../browser/executor";
import { reportVisualIssue } from "../qa/reporter";
import { checkPerformance } from "../performance/checkPerformance";
import { checkAccessibility } from "../qa/checkAccessibility";
import { finalReport } from "../qa/finalReport";
import AxeBuilder from "@axe-core/playwright";

type RunConfig = {
  url: string;
  username: string;
  password: string;
  steps: number;
};

export async function runAgent(config: RunConfig) {
  console.log("agent starting");

  const { browser, page } = await launchBrowser();

  await page.goto(config.url);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);

  let previousAction = "page loaded after login";
  let findings: any[] = [];
  let timings: any[] = [];
  let reportedIssues = new Set<string>();

  let businessStatus = "Pending";
  let performanceStatus = "Acceptable";

  const usernameLocator = page.locator('input[placeholder="Enter your username"]').first();
  const passwordLocator = page.locator('input[placeholder="Enter your password"]').first();

  if (await usernameLocator.count()) {
    await usernameLocator.fill(config.username);
  }

  if (await passwordLocator.count()) {
    await passwordLocator.fill(config.password);
  }

  const loginButton = page.locator('button:has-text("Enter the Library")').first();

  if (await loginButton.count()) {
    await loginButton.click();
    await page.waitForLoadState("networkidle");
  }

  for (let step = 1; step <= config.steps; step++) {
    console.log(`STEP ${step}`);

    const screenshotPath = `screenshots/step${step}.png`;

    await captureScreenshot(page, screenshotPath);

    const hints = await getDomHints(page);

    const accessibilityWarnings = checkAccessibility(hints);
    findings.push(...accessibilityWarnings);

    try {
      const axeResults = await new AxeBuilder({ page }).analyze();
      const axeFindings = axeResults.violations
        .filter(v => v.impact === "critical" || v.impact === "serious")
        .map(v => ({
          category: "Accessibility" as const,
          severity: v.impact === "critical" ? "Critical" : "Major" as "Critical" | "Major",
          element: v.nodes[0]?.target?.join(", ") || "Page",
          issue: v.description,
          impact: v.help,
          recommendation: v.helpUrl
        }));
      findings.push(...axeFindings);
    } catch (axeError: any) {
      console.log("Axe scan skipped:", axeError.message);
    }

    const action = await planNextAction(screenshotPath, hints, previousAction);

    if (
      action.visualIssue &&
      action.visualIssue !== "none" &&
      !reportedIssues.has(action.visualIssue)
    ) {
      reportVisualIssue(action.visualIssue);

      findings.push({
        category: "UI",
        severity: "Major",
        element: "Visual element",
        issue: action.visualIssue,
        impact: "Visual defect may affect user experience",
        recommendation: "Investigate and fix layout/visual rendering issue"
      });

      reportedIssues.add(action.visualIssue);
    }

    if (action.action === "finish" && step >= config.steps) {
      businessStatus = "Navigation completed";
      break;
    }

    const start = Date.now();

    await executeAction(page, action);

    const end = Date.now();

    timings.push({
      action: action.action,
      latencyMs: end - start
    });

    checkPerformance(start, end, action.action);

    if (end - start > 2000) {
      performanceStatus = "Slow response";
    }

    previousAction = JSON.stringify(action);

    await page.waitForTimeout(1500);
  }

  await browser.close();

  if (businessStatus === "Pending") {
    businessStatus = "Navigation completed";
  }

  const uniqueFindings = findings.filter(
    (issue, index, self) =>
      index ===
      self.findIndex(
        f =>
          f.category === issue.category &&
          f.element === issue.element &&
          f.issue === issue.issue
      )
  );

  finalReport(uniqueFindings, businessStatus, performanceStatus);

  return {
    summary: "run complete",
    accessibility: uniqueFindings.filter(f => f.category !== "UI"),
    uiDefects: uniqueFindings.filter(f => f.category === "UI"),
    businessFlow: {
      success: true,
      message: businessStatus
    },
    performance: {
      averageLatencyMs:
        timings.reduce((a, b) => a + b.latencyMs, 0) / Math.max(timings.length, 1),
      rating: performanceStatus,
      metrics: timings
    }
  };
}