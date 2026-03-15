import { Page } from "playwright";
import { AgentAction } from "../agent/schemas";

export async function executeAction(page: Page, action: AgentAction) {
  switch (action.action) {
    case "click":
      if (action.targetText) {
        try {
          await page.getByText(action.targetText, { exact: false }).first().click();
        } catch {
          console.log("Click target not found:", action.targetText);
        }
      }
      break;

    case "type":
      if (
        action.targetText?.includes("username") ||
        action.targetText?.includes("User")
      ) {
        await page
          .locator('input[placeholder="Enter your username"]')
          .fill(action.value);
      } else if (
        action.targetText?.includes("password") ||
        action.targetText?.includes("Password")
      ) {
        await page
          .locator('input[placeholder="Enter your password"]')
          .fill(action.value);
      }
      break;

    case "scroll":
      await page.mouse.wheel(0, 700);
      break;

    case "finish":
      return;
  }
}