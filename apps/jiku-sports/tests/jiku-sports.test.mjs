import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  createInitialJikuPassport,
  recordPassportSportCompletion,
  computeAthleteIndex,
  encodeJikuPassport,
  decodeJikuPassport,
  buildRevengeChallengeUrl,
  parseRevengeChallenge,
} from "../src/lib/habitCore.ts";
import { JIKU_SPORTS, getSportMeta } from "../src/lib/sportsRegistry.ts";
import { buildPassportSyncPayload, PASSPORT_SYNC_ENDPOINT } from "../src/lib/passportStore.ts";
import { buildSportChallengeTweet, buildXShareIntentUrl } from "../src/lib/shareIntents.ts";

test("Jiku Sports registry covers all 3 flagship arcade sports with daily deep-links", () => {
  assert.equal(JIKU_SPORTS.length, 3);
  assert.deepEqual(
    JIKU_SPORTS.map((s) => s.id),
    ["boxing", "tennis", "baseball"],
  );
  assert.ok(getSportMeta("boxing").externalUrl.includes("daily_gauntlet"));
  assert.ok(getSportMeta("tennis").externalUrl.includes("gauntlet"));
  assert.ok(getSportMeta("baseball").externalUrl.includes("daily_derby"));
});

test("Daily 3-Sport Kinetic Ring closes after Boxing, Tennis, and Baseball & round-trips passport", () => {
  let p = createInitialJikuPassport("Ari");
  p = recordPassportSportCompletion(p, { sport: "boxing", score: 12000, metricLabel: "12,000 PTS", dateKey: "2026-12-19" }).passport;
  p = recordPassportSportCompletion(p, { sport: "tennis", score: 118, metricLabel: "118 MPH", dateKey: "2026-12-19" }).passport;
  const third = recordPassportSportCompletion(p, { sport: "baseball", score: 452, metricLabel: "452 FT HR", dateKey: "2026-12-19" });
  assert.equal(third.ringJustClosed, true);
  assert.equal(third.triathlon.ringClosed, true);
  assert.ok(computeAthleteIndex(third.passport) > 20);

  const restored = decodeJikuPassport(encodeJikuPassport(third.passport));
  assert.ok(restored);
  assert.equal(restored.triathlonRingsClosed, 1);
});

test("Revenge challenge round-trips cleanly and manifest includes all 4 shortcuts", () => {
  const url = buildRevengeChallengeUrl("https://jiku-boxing.vercel.app/?mode=daily_gauntlet", {
    appId: "boxing",
    dateKey: "2026-12-19",
    fromName: "Ari",
    targetScore: 18450,
    metricLabel: "18,450 PTS",
  });
  const parsed = parseRevengeChallenge(url);
  assert.equal(parsed?.targetScore, 18450);

  const manifest = JSON.parse(
    fs.readFileSync(path.resolve(import.meta.dirname, "../public/manifest.webmanifest"), "utf8"),
  );
  assert.equal(manifest.shortcuts.length, 4);
});

test("buildPassportSyncPayload produces a valid passport-sync Edge Function body", () => {
  let p = createInitialJikuPassport("Ari");
  p = recordPassportSportCompletion(p, { sport: "boxing", score: 15000, metricLabel: "15,000 PTS", dateKey: "2026-12-19" }).passport;
  const payload = buildPassportSyncPayload(p);
  assert.ok(PASSPORT_SYNC_ENDPOINT.endsWith("/functions/v1/passport-sync"));
  assert.equal(payload.passportId, p.passportId);
  assert.equal(payload.displayName, "Ari");
  assert.equal(payload.currentStreak, p.streak.currentStreak);
  assert.equal(typeof payload.athleteIndex, "number");
  assert.equal(payload.state, p);
});

test("buildXShareIntentUrl & buildSportChallengeTweet produce valid viral share URLs", () => {
  const pbTweet = buildSportChallengeTweet({
    sportTitle: "Jiku Baseball",
    metricLabel: "489 FT HR",
    hasPersonalBest: true,
  });
  assert.ok(pbTweet.includes("489 FT HR"));
  const intentUrl = buildXShareIntentUrl(pbTweet, "https://jiku-sports.vercel.app/?sport=baseball");
  assert.ok(intentUrl.startsWith("https://x.com/intent/tweet?"));
  const parsed = new URL(intentUrl);
  assert.equal(parsed.searchParams.get("url"), "https://jiku-sports.vercel.app/?sport=baseball");
});

test("Viral X launch assets exist: OG card, Twitter meta tags, and all 3 arena thumbnails", () => {
  const publicDir = path.resolve(import.meta.dirname, "../public");
  assert.ok(fs.existsSync(path.join(publicDir, "og-card.png")), "og-card.png missing");

  for (const sport of JIKU_SPORTS) {
    assert.ok(sport.thumbUrl.startsWith("/thumbs/"), `${sport.id} missing thumbUrl`);
    const filePath = path.join(publicDir, sport.thumbUrl.replace(/^\//, ""));
    assert.ok(fs.existsSync(filePath), `Thumbnail missing for ${sport.id}: ${filePath}`);
  }

  const html = fs.readFileSync(path.resolve(import.meta.dirname, "../index.html"), "utf8");
  assert.ok(html.includes('property="og:image"'), "Missing og:image meta tag");
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'), "Missing summary_large_image twitter card");
  assert.ok(fs.existsSync(path.join(publicDir, "icon.svg")), "icon.svg missing");
  assert.ok(html.includes('href="/icon.svg"'), "Missing icon.svg link tag");
});
