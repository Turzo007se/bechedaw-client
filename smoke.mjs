import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 940 },
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().endsWith("auth/token"))
      console.log(r.status(), r.url());
  });
  const url = "http://localhost:3000";
  await page.goto(url);
  await page.locator("article").first().waitFor();
  for (const width of [1400, 390]) {
    await page.setViewportSize({ width, height: 940 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: "../screen" + width + ".png" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.goto(url + "/listings");
  await page.getByText("2", { exact: true }).click();
  await page.locator("article").first().waitFor();
  await page.goto(url + "/login");
  await page.fill("[name=email]", "buyer@example.com");
  await page.fill("[name=password]", "Market123");
  await page.locator("main form button").click();
  await page.waitForURL("**/dashboard/user");
  await page.reload();
  await page.getByText("Recent orders").waitFor();
  await page.goto(url + "/dashboard/admin");
  await page.getByText("Access denied").waitFor();
  await page.goto(url + "/dashboard/user/profile");
  await page.locator("input[name=name]").waitFor();
  await page.goto(url + "/listings?q=backpack");
  await page.locator("article a").first().click();
  await page.getByText("Buy now").click();
  await page.fill("textarea[name=address]", "Dhaka, Bangladesh");
  await page.getByText("Simulate payment locally").click();
  await page.getByText("PDF receipt").first().waitFor();
  const download = page.waitForEvent("download");
  await page.getByText("PDF receipt").first().click();
  assert.match((await download).suggestedFilename(), /\.pdf$/);
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
