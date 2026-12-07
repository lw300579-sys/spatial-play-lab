import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";
const routes = ["/", "/evidence", "/privacy", "/resume", "/work/jiku", "/work/jiku-tennis", "/work/jiku-baseball", "/work/baseline-os"];
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
];

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (error) {
    if (!String(error).includes("Executable doesn't exist")) throw error;
    return chromium.launch({ channel: "chrome", headless: true });
  }
}

const browser = await launchBrowser();
const results = [];

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport });

    for (const path of routes) {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !/favicon|Failed to load resource.*404/i.test(message.text())) errors.push(message.text());
      });

      const response = await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded", timeout: 60_000 });
      const inspection = await page.evaluate(() => {
        const visible = (element) => {
          const style = getComputedStyle(element);
          return style.display !== "none" && style.visibility !== "hidden" && element.getAttribute("aria-hidden") !== "true";
        };
        const labelText = (element) => {
          const labelledBy = element.getAttribute("aria-labelledby");
          const fromIds = labelledBy
            ? labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ")
            : "";
          return [
            element.getAttribute("aria-label"),
            fromIds,
            element.textContent,
            element.getAttribute("title"),
            element.querySelector("img")?.getAttribute("alt"),
          ].filter(Boolean).join(" ").trim();
        };
        const interactive = [...document.querySelectorAll("a[href], button, input, select, textarea")].filter(visible);
        const ids = [...document.querySelectorAll("[id]")].map((element) => element.id).filter(Boolean);
        const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
        const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((heading) => Number(heading.tagName.slice(1)));
        const headingJumps = headings.filter((level, index) => index > 0 && level - headings[index - 1] > 1);
        const unnamed = interactive.filter((element) => !labelText(element)).map((element) => element.outerHTML.slice(0, 160));
        const unsafeTargets = [...document.querySelectorAll('a[target="_blank"]')]
          .filter((anchor) => !/\bnoopener\b/.test(anchor.getAttribute("rel") ?? ""))
          .map((anchor) => anchor.outerHTML.slice(0, 160));

        return {
          lang: document.documentElement.lang,
          title: document.title,
          mains: document.querySelectorAll("main").length,
          h1s: document.querySelectorAll("h1").length,
          duplicateIds: [...new Set(duplicates)],
          imagesWithoutAlt: [...document.querySelectorAll("img:not([alt])")].length,
          unnamed,
          unsafeTargets,
          headingJumps: headingJumps.length,
          horizontalOverflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth,
        };
      });

      const passed = Boolean(
        response?.ok() &&
          inspection.lang === "en" &&
          inspection.title &&
          inspection.mains === 1 &&
          inspection.h1s === 1 &&
          inspection.duplicateIds.length === 0 &&
          inspection.imagesWithoutAlt === 0 &&
          inspection.unnamed.length === 0 &&
          inspection.unsafeTargets.length === 0 &&
          inspection.headingJumps === 0 &&
          inspection.horizontalOverflow <= 1 &&
          errors.length === 0
      );

      results.push({ name: `${viewport.name} ${path}`, category: "semantic-route", passed, ...inspection, errors: errors.slice(0, 3) });
      await page.close();
    }
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "domcontentloaded" });

  await page.keyboard.press("Tab");
  const skipLink = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute("href") }));
  await page.keyboard.press("Enter");
  const skipLanded = await page.evaluate(() => window.location.hash === "#flagships");
  results.push({ name: "Keyboard skip link", category: "keyboard", passed: skipLink.href === "#flagships" && skipLanded, skipLink, skipLanded });

  const breakdown = page.locator('button[aria-expanded]').first();
  await breakdown.click();
  const breakdownExpanded = await breakdown.getAttribute("aria-expanded");
  await page.keyboard.press("Enter");
  const breakdownCollapsed = await breakdown.getAttribute("aria-expanded");
  results.push({ name: "Keyboard project disclosure", category: "keyboard", passed: breakdownExpanded === "true" && breakdownCollapsed === "false", breakdownExpanded, breakdownCollapsed });

  const qrTrigger = page.getByRole("button", { name: "Open phone QR" }).first();
  if (await qrTrigger.count()) {
    await qrTrigger.focus();
    await qrTrigger.press("Enter");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ state: "visible" });
    await page
      .waitForFunction(() => Boolean(document.activeElement?.closest('[role="dialog"]')), undefined, { timeout: 1_000 })
      .catch(() => undefined);
    const focusedInDialog = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
    await page.keyboard.press("Escape");
    const dialogClosed = await dialog.isHidden();
    const focusReturned = await qrTrigger.evaluate((element) => document.activeElement === element);
    const bodyUnlocked = await page.evaluate(() => document.body.style.overflow === "");
    results.push({ name: "QR dialog focus and Escape", category: "keyboard", passed: focusedInDialog && dialogClosed && focusReturned && bodyUnlocked, focusedInDialog, dialogClosed, focusReturned, bodyUnlocked });
  } else {
    results.push({ name: "QR dialog focus and Escape", category: "keyboard", passed: false, error: "QR trigger missing on desktop" });
  }

  await page.goto(new URL("/evidence", base).href, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const zoomOverflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth);
  results.push({ name: "Evidence at 200% text", category: "reflow", passed: zoomOverflow <= 1, horizontalOverflow: zoomOverflow });

  await page.goto(base, { waitUntil: "domcontentloaded" });
  const reducedMotion = await page.evaluate(() => ({
    media: matchMedia("(prefers-reduced-motion: reduce)").matches,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  results.push({ name: "Reduced-motion contract", category: "motion", passed: reducedMotion.media && reducedMotion.scrollBehavior === "auto", ...reducedMotion });
  await context.close();
} finally {
  await browser.close();
}

const report = {
  generatedAt: new Date().toISOString(),
  passed: results.filter((result) => result.passed).length,
  total: results.length,
  results,
};

await mkdir(".artifacts", { recursive: true });
await writeFile(".artifacts/accessibility-gate.json", `${JSON.stringify(report, null, 2)}\n`);

for (const result of results) console.log(`${result.passed ? "PASS" : "FAIL"}  ${result.name}`);
if (report.passed !== report.total) {
  console.error(JSON.stringify(results.filter((result) => !result.passed), null, 2));
  process.exitCode = 1;
} else {
  console.log(`\n${report.total}/${report.total} accessibility checks passed.`);
}
