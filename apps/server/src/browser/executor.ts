import { Page } from "playwright";
import { AgentAction } from "../agent/schemas";

export async function executeAction(page: Page, action: AgentAction) {
  switch (action.action) {
    case "click":
      if (action.targetText) {
        try {
          await page.getByText(action.targetText).click();
        } catch {
          console.log("Click target not found:", action.targetText);
        }
      }
      break;

    case "type":
      if (action.targetText?.includes("User")) {
        action.targetText = "Username";
      }

      if (action.targetText === "Username") {
        await page.locator('[data-test="username"]').fill(action.value);
      } else if (action.targetText === "Password") {
        await page.locator('[data-test="password"]').fill(action.value);
      }
      break;

    case "scroll":
      await page.mouse.wheel(0, 700);
      break;

    case "finish":
      return;
  }
}