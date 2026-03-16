export async function executeAction(page: any, action: any) {
  console.log("Executing action:", action);

  try {
    if (action.action === "click") {
      const locator = page.locator(`button:has-text("${action.targetText}")`).first();

      if (await locator.count()) {
        const visible = await locator.isVisible();

        if (visible) {
          await locator.click();
        } else {
          console.log(`Skipping hidden click target: ${action.targetText}`);
        }
      }
    }

    if (action.action === "type") {
      const locator = page.locator(
        `input[placeholder="${action.targetText}"]:visible`
      ).first();

      if (await locator.count()) {
        await locator.click();
        await locator.fill(action.value || "");
      } else {
        console.log(`Skipping hidden input: ${action.targetText}`);
      }
    }

    if (action.action === "scroll") {
      await page.mouse.wheel(0, 500);
    }

  } catch (error: any) {
    console.log("action skipped:", error.message);
  }
}