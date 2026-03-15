import { chromium } from "playwright";

async function test() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto("https://www.saucedemo.com");

  await page.waitForTimeout(5000);

  await browser.close();
}

test();
