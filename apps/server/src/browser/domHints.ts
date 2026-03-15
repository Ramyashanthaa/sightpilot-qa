import { Page } from "playwright";

export async function getDomHints(page: Page) {
return await page.evaluate(() => {
    const buttons = Array.from(
      document.querySelectorAll('button, input[type="submit"]')
    ).map(b => ({
      text:
        (b as HTMLElement).textContent ||
        (b as HTMLInputElement).value,
      aria: b.getAttribute("aria-label")
    }));

    const inputs = Array.from(document.querySelectorAll("input")).map(i => ({
      placeholder: i.getAttribute("placeholder"),
      aria: i.getAttribute("aria-label")
    }));

    return {
      title: document.title,
      url: location.href,
      buttons,
      inputs
    };
  });
}