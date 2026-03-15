import { Page } from "playwright";

export async function captureScreenshot(page: Page, path: string) {
  await page.screenshot({
    path,
    fullPage: true
  });

  return path;
}
