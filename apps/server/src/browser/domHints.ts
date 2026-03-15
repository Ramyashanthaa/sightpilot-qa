import { Page } from "playwright";

export async function getDomHints(page: Page) {
  const title = await page.title();
  const url = page.url();

  return {
    title,
    url
  };
}
