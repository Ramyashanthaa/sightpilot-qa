import { launchBrowser } from "../browser/playwrightManager";
import { captureScreenshot } from "../browser/screenshot";
import { getDomHints } from "../browser/domHints";
import { planNextAction } from "./planner";
import { executeAction } from "../browser/executor";
import { reportVisualIssue } from "../qa/reporter";

export async function runAgent() {
  console.log("runAgent started");

  const { browser, page } = await launchBrowser();

  await page.goto("https://www.saucedemo.com");
  await page.evaluate(() => {
    const loginButton = document.querySelector("#login-button") as HTMLElement;
    const username = document.querySelector("#user-name") as HTMLElement;
    if (loginButton) {
      loginButton.style.position = "absolute";
      loginButton.style.top = "420px";
      loginButton.style.left = "250px";
      loginButton.style.width = "300px";
      loginButton.style.backgroundColor = "red";
    }

    if (username) {
      username.style.width = "50px";
    }
  });


  let previousAction = "none";
  let reportedIssues = new Set<string>();
  for (let step = 1; step <= 3; step++) {
    const screenshotPath = `screenshots/step${step}.png`;

    await captureScreenshot(page, screenshotPath);
    console.log("Screenshot saved:", screenshotPath);

    const hints = await getDomHints(page);

    console.log("DOM hints:", hints);

    const action = await planNextAction(screenshotPath, hints, previousAction);

    console.log("planned action:", action);

    if (
      action.visualIssue &&
      action.visualIssue !== "none" &&
      !reportedIssues.has(action.visualIssue)
    ) {
      reportVisualIssue(action.visualIssue);
      reportedIssues.add(action.visualIssue);
    }

    if (action.action === "finish") {
      console.log("Agent finished");
      break;
    }

    await executeAction(page, action);
    previousAction = JSON.stringify(action);

    await page.waitForTimeout(1500);
  }

  await browser.close();
}