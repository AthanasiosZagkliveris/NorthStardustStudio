import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { seedExample } from "./layout-check/run.mjs";
const base = "http://localhost:1420";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const [name, w, h] of [["laptop", 1440, 4200], ["phone", 390, 7000]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await seedExample(page, base, readFileSync("src/data/examples/lumen-and-loom-studio.json", "utf8"));
  await page.waitForTimeout(1500);
  await page.evaluate(() => { history.pushState({ usr: { tab: "taskbook" } }, "", "/workbook"); dispatchEvent(new PopStateEvent("popstate", { state: history.state })); });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `/tmp/shots/p2-${name}.png` });
  await page.getByRole("button", { name: "Maximise Opening Hours & Sessions" }).click();
  await page.waitForTimeout(500);
  await page.locator(".taskbook-opening-hours").evaluate(el => el.scrollIntoView());
  await page.waitForTimeout(300);
  await page.locator(".taskbook-opening-hours").screenshot({ path: `/tmp/shots/p2-${name}-hours.png` });
  await page.close();
}
await browser.close();
