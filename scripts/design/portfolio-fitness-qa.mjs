import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const portfolio = process.env.PORTFOLIO_URL ?? "http://localhost:5619";
const fitness = process.env.JIKU_URL ?? "http://localhost:5601";
const output = process.env.PORTFOLIO_FITNESS_QA_OUT ?? ".artifacts/ar-implementation/evidence/portfolio-fitness";
const browser = await chromium.launch({ channel: "chrome" });

async function assertFits(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
}
async function usable(locator) {
  await locator.waitFor();
  const box = await locator.boundingBox();
  assert(box && box.height >= 44, `Expected a 44 px control: ${locator}`);
}

try {
  await mkdir(output, { recursive: true });
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
    const errors = [];
    const clips = new Set();
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      if (request.url().includes("/gameplay/") && request.url().endsWith(".mp4")) clips.add(request.url());
    });
    await page.goto(portfolio);
    await assertFits(page);
    const hero = page.locator(".product-viewer");
    const wrap = hero.getByRole("button", { name: "Watch clip" });
    await usable(wrap);
    assert.equal(clips.size, 0, "The poster view should not fetch video");
    assert.equal(await hero.getByRole("link", { name: /Play Jiku Baseball/ }).getAttribute("href"), "https://ar-baseball.vercel.app/");
    assert.equal(await hero.locator(".viewer-qr").isVisible(), width > 700);
    await page.screenshot({ path: `${output}/home-${width}.png` });
    await wrap.focus();
    await wrap.press("Enter");
    await page.waitForFunction(() => document.querySelector(".gameplay-frame video")?.readyState >= 2);
    assert.equal(clips.size, 1);
    await hero.getByRole("button", { name: "Close clip" }).click();
    await page.waitForFunction(() => document.activeElement?.textContent.includes("Watch clip"));
    await hero.getByRole("button", { name: "Jiku Boxing" }).click();
    assert.equal(await hero.getByRole("link", { name: /Play Boxing/ }).getAttribute("href"), "https://posture-app-six.vercel.app/#dojo");
    await hero.getByText(/iPhone gameplay/).waitFor();
    await hero.getByRole("button", { name: "Watch clip" }).press("Enter");
    const boxingVideo = hero.locator("video");
    await page.waitForFunction(() => document.querySelector(".gameplay-frame video")?.readyState >= 2);
    const clipInfo = await boxingVideo.evaluate(video => ({ src: video.currentSrc, duration: video.duration }));
    assert.match(clipInfo.src, /boxing-iphone\.mp4$/);
    assert(Math.abs(clipInfo.duration - 7) < 0.1);
    await hero.getByRole("button", { name: "Watch the slip and counter" }).click();
    await page.waitForFunction(() => document.querySelector(".gameplay-frame video")?.currentTime >= 2.5);
    assert.match(await hero.getByRole("link", { name: "Full-size video" }).getAttribute("href"), /boxing-iphone\.mp4$/);
    await hero.getByRole("button", { name: "Close clip" }).click();
    assert.equal(clips.size, 2);
    await hero.getByRole("link", { name: /^Read the (?:Jiku Boxing case study|case study for Jiku Boxing)$/ }).click();
    await page.getByRole("heading", { name: "Score the contact the player sees." }).waitFor();
    await page.getByRole("link", { name: "See the engineering evidence" }).click();
    await page.waitForURL("**/work/jiku#evidence");
    await assertFits(page);
    assert.deepEqual(errors, []);

    await page.goto(`${fitness}/#progress`);
    await page.getByRole("heading", { name: "Plan & history" }).waitFor();
    const nextWorkout = page.getByRole("button", { name: /Set up 1-minute boxing/ }).first();
    await usable(nextWorkout);
    assert.equal(await page.getByRole("list", { name: "Weekly schedule" }).locator("li").count(), 7);
    await assertFits(page);
    await page.screenshot({ path: `${output}/fitness-plan-${width}.png` });
    await page.getByText("Coaching", { exact: true }).first().click();
    await page.getByRole("button", { name: "Pocket Coach", exact: true }).first().waitFor();
    await page.getByRole("button", { name: "Adjust my plan" }).first().click();
    await page.getByRole("heading", { name: "Make it fit your week" }).waitFor();
    await page.getByRole("button", { name: "Done", exact: true }).first().click();
    await nextWorkout.click();
    await page.getByRole("heading", { name: "Fight Setup" }).waitFor();
    await page.goto(`${fitness}/#dashboard`);
    await page.getByRole("heading", { name: "Posture assessment" }).waitFor();
    await usable(page.getByRole("button", { name: "Take front photo", exact: true }));
    assert.equal(await page.getByLabel("Choose front photo from library", { exact: true }).count(), 1);
    await assertFits(page);
    await page.screenshot({ path: `${output}/fitness-assessment-${width}.png` });
    await page.getByText("Photo setup and reference views", { exact: true }).click();
    await page.getByRole("button", { name: "Take side photo", exact: true }).waitFor();
    await usable(page.getByRole("button", { name: "Set up live check" }));
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`${width}px · media, keyboard, case study, plan, and assessment passed`);
  }
} finally {
  await browser.close();
}
