import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [out, ex, w, h, touch, cardName] = process.argv.slice(2);
const org = JSON.parse(readFileSync("src/data/examples/" + ex + ".json", "utf8"));
const walk = o => { if (o && typeof o === "object") { if (Array.isArray(o.expenses) && Array.isArray(o.requirements)) return o; for (const v of Object.values(o)) { const r = walk(v); if (r) return r; } } return null; };
const le = walk(org); if (process.env.UNVAT) le.tax.consumptionTaxStatus = "no";

const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await (await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: touch === "1", isMobile: touch === "1", deviceScaleFactor: 1 })).newPage();
page.on("pageerror", e => console.log("ERR", e.message));
await page.goto("http://localhost:1420/");
await page.evaluate(o => { localStorage.setItem("northstardust-theme", "light"); localStorage.setItem("northstardust-organization-" + o.id, JSON.stringify(o)); localStorage.setItem("northstardust-organizations", JSON.stringify([{ id: o.id, name: o.name, createdAt: o.createdAt }])); localStorage.setItem("northstardust-selected-organization", o.id); }, org);
await page.goto("http://localhost:1420/assistant"); await page.waitForTimeout(1000);
await page.getByText("Foundation", { exact: true }).first().click(); await page.waitForTimeout(300); await page.keyboard.press("Escape");
await page.evaluate(async () => { const cap = [...document.querySelectorAll(".capability-tiles .section-tile")].find(t => (t.closest(".section-tile-slot")?.textContent ?? "").includes("Foundation")); cap?.click(); await new Promise(d => setTimeout(d, 500)); [...document.querySelectorAll(".capability-system-slot .section-tile")].find(t => (t.getAttribute("aria-label") ?? "").includes("Identity"))?.click(); });
await page.waitForTimeout(1500);
await page.locator("[data-tile=legal-entity-registrations]").first().evaluate(n => n.click()); await page.waitForTimeout(1500);
await page.mouse.move(1, +h - 1);
console.log(await page.evaluate(() => [...document.querySelectorAll("[data-tile=legal-entity-registrations] , .card-box, [class*=card-box]")].map(e=>e.innerText.replace(/\n+/g," | ")).filter(t=>/VAT|Sales Tax/.test(t)).slice(0,3).join("\n")));
if (cardName) {
  await page.getByText(new RegExp("^\\d+\\.\\s*" + cardName.replace(/[()]/g, "\\$&"))).first().evaluate(n => n.click()); await page.waitForTimeout(1500);
  await page.mouse.move(1, +h - 1);
  await page.screenshot({ path: out });
}
await b.close();
