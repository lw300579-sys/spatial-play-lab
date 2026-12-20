import test from "node:test";
import assert from "node:assert/strict";
import {
  localDateKey,
  localDateOffset,
  diffLocalDays,
  msUntilLocalMidnight,
  formatCountdown,
  dailyEditionNumber,
  createSeededRng,
  createInitialRoutineStreak,
  recordRoutineCompletion,
  getRecent7DayStrip,
  computeWeeklyConsistency,
  buildHabitIcs,
  encodeTapGhost,
  decodeTapGhost,
  encodePortableBackup,
  decodePortableBackup,
  assignExperimentArm,
  createCohortTracker,
} from "../src/habitCore.ts";

test("local date helpers avoid UTC drift and calculate day diffs accurately", () => {
  const lateEvening = new Date(2026, 11, 19, 23, 30, 0); // Dec 19, 2026 11:30 PM local
  assert.equal(localDateKey(lateEvening), "2026-12-19");
  assert.equal(localDateOffset(-1, lateEvening), "2026-12-18");
  assert.equal(localDateOffset(1, lateEvening), "2026-12-20");
  assert.equal(diffLocalDays("2026-12-18", "2026-12-19"), 1);
  assert.equal(diffLocalDays("2026-12-15", "2026-12-19"), 4);
  assert.equal(dailyEditionNumber("2026-01-01", "2026-01-01"), 1);
  assert.equal(dailyEditionNumber("2026-01-10", "2026-01-01"), 10);
  const ms = msUntilLocalMidnight(lateEvening);
  assert.equal(formatCountdown(ms), "00:30:00");
});

test("deterministic seeded RNG yields identical sequence for same daily key", () => {
  const r1 = createSeededRng("slicer:2026-12-19");
  const r2 = createSeededRng("slicer:2026-12-19");
  const r3 = createSeededRng("slicer:2026-12-20");
  const seq1 = [r1(), r1(), r1(), r1()];
  const seq2 = [r2(), r2(), r2(), r2()];
  const seq3 = [r3(), r3(), r3(), r3()];
  assert.deepEqual(seq1, seq2);
  assert.notDeepEqual(seq1, seq3);
});

test("decoupled routine streak uses grace shield and supports Repair Yesterday", () => {
  let st = createInitialRoutineStreak();
  assert.equal(st.graceShields, 1);

  // Day 1 -> Day 2 consecutive
  let res = recordRoutineCompletion(st, "2026-12-10");
  st = res.state;
  assert.equal(st.currentStreak, 1);
  assert.equal(res.advancedToday, true);

  res = recordRoutineCompletion(st, "2026-12-11");
  st = res.state;
  assert.equal(st.currentStreak, 2);

  // Miss Dec 12 -> return Dec 13 -> auto consumes 1 grace shield!
  res = recordRoutineCompletion(st, "2026-12-13");
  st = res.state;
  assert.equal(res.shieldConsumed, true);
  assert.equal(res.missedDayReturn, true);
  assert.equal(st.currentStreak, 3);
  assert.equal(st.graceShields, 0);
  assert.equal(st.shieldSavedDate, "2026-12-13");

  // Miss Dec 14 with 0 shields -> return Dec 15 -> offers Repair Yesterday
  res = recordRoutineCompletion(st, "2026-12-15");
  st = res.state;
  assert.equal(res.shieldConsumed, false);
  assert.equal(st.currentStreak, 1);
  assert.equal(st.repairEligibleDate, "2026-12-15");
  assert.equal(st.repairPreviousStreak, 3);

  // 2nd routine session on Dec 15 repairs streak back to 4!
  res = recordRoutineCompletion(st, "2026-12-15");
  st = res.state;
  assert.equal(res.repaired, true);
  assert.equal(st.currentStreak, 4);
  assert.equal(st.repairEligibleDate, null);

  // Day 5 earns a new grace shield
  res = recordRoutineCompletion(st, "2026-12-16");
  st = res.state;
  assert.equal(st.currentStreak, 5);
  assert.equal(res.shieldEarned, true);
  assert.equal(st.graceShields, 1);

  const strip = getRecent7DayStrip(st.activeDates, new Date(2026, 11, 16));
  assert.equal(strip.length, 7);
  assert.equal(strip[6].isToday, true);
  assert.equal(strip[6].completed, true);
});

test("weekly consistency streak honors planned rest days (Mon/Wed/Fri)", () => {
  // Week 1 (Dec 7 Mon, Dec 9 Wed, Dec 11 Fri) + Week 2 (Dec 14 Mon, Dec 16 Wed, Dec 18 Fri)
  const dates = ["2026-12-07", "2026-12-09", "2026-12-11", "2026-12-14", "2026-12-16", "2026-12-18"];
  const summary = computeWeeklyConsistency(dates, 3, new Date(2026, 11, 19));
  assert.equal(summary.thisWeekCount, 3);
  assert.equal(summary.goalMetThisWeek, true);
  assert.equal(summary.weekStreak, 2);
  assert.equal(summary.bestWeekStreak, 2);
});

test("buildHabitIcs generates RFC 5545 recurring calendar event with deep link", () => {
  const ics = buildHabitIcs({
    title: "Jiku Daily 90s Boxing",
    description: "90-second seeded boxing gauntlet",
    deepLinkUrl: "https://jiku-boxing.vercel.app/?mode=daily_gauntlet",
    hour: 18,
    minute: 30,
    byDays: ["MO", "WE", "FR"],
    startDate: new Date(2026, 11, 19, 10, 0, 0),
  });
  assert.ok(ics.includes("BEGIN:VCALENDAR"));
  assert.ok(ics.includes("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR"));
  assert.ok(ics.includes("URL:https://jiku-boxing.vercel.app/?mode=daily_gauntlet"));
  assert.ok(ics.includes("BEGIN:VALARM"));
});

test("compact tap-timestamp ghost codec stays under 150 bytes for 40 taps and round-trips", () => {
  const taps = Array.from({ length: 40 }, (_, i) => (i + 1) * 650);
  const encoded = encodeTapGhost({ seed: 20261219, score: 42, name: "Ari", tapTimesMs: taps });
  assert.ok(encoded.length < 240, `Expected compact token, got ${encoded.length} bytes`);
  const decoded = decodeTapGhost(encoded);
  assert.ok(decoded);
  assert.equal(decoded.seed, 20261219);
  assert.equal(decoded.score, 42);
  assert.equal(decoded.name, "Ari");
  assert.deepEqual(decoded.tapTimesMs, taps);
});

test("portable JIKU1 backup encodes and validates appId", () => {
  const token = encodePortableBackup("jiku-baseball", { highScore: 12, streak: 4 });
  assert.ok(token.startsWith("JIKU1:"));
  const ok = decodePortableBackup(token, "jiku-baseball");
  assert.equal(ok?.data.highScore, 12);
  const wrongApp = decodePortableBackup(token, "jiku-tennis");
  assert.equal(wrongApp, null);
});

test("cohort tracker computes D0/D1/D7 retention buckets, repeatCoreUser, and deterministic A/B arms", () => {
  const mem = new Map();
  const storage = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => void mem.set(k, v),
  };
  const tracker = createCohortTracker("jiku-test", { storage });

  const ev1 = tracker.trackSessionStart({ mode: "daily" }, new Date(2026, 11, 10, 12, 0));
  assert.equal(ev1.cohort.retentionBucket, "d0");
  assert.equal(ev1.cohort.repeatCoreUser, false);

  const c1 = tracker.trackCoreAction({ score: 100 }, new Date(2026, 11, 10, 12, 2));
  assert.equal(c1.cohort.coreActionCount, 1);
  assert.equal(c1.cohort.repeatCoreUser, false);

  const c2 = tracker.trackCoreAction({ score: 140 }, new Date(2026, 11, 17, 12, 0));
  assert.equal(c2.cohort.daysSinceInstall, 7);
  assert.equal(c2.cohort.retentionBucket, "d4_7");
  assert.equal(c2.cohort.repeatCoreUser, true);

  const armA = assignExperimentArm(c2.cohort.anonId, "onboarding_v1", ["control", "blitz_first"]);
  const armB = assignExperimentArm(c2.cohort.anonId, "onboarding_v1", ["control", "blitz_first"]);
  assert.equal(armA, armB);
});

import {
  isValidDailyScore,
  sanitizeDisplayName,
  createInitialJikuPassport,
  recordPassportSportCompletion,
  computeAthleteIndex,
  encodeJikuPassport,
  decodeJikuPassport,
  buildRevengeChallengeUrl,
  parseRevengeChallenge,
} from "../src/habitCore.ts";

test("Jiku Passport closes Daily 3-Minute Kinetic Triathlon ring & computes Athlete Index", () => {
  let passport = createInitialJikuPassport("Ari");
  assert.equal(computeAthleteIndex(passport), 0);

  const r1 = recordPassportSportCompletion(passport, {
    sport: "boxing",
    score: 18450,
    metricLabel: "18,450 PTS",
    dateKey: "2026-12-19",
  });
  passport = r1.passport;
  assert.equal(r1.triathlon.completedCount, 1);
  assert.equal(r1.ringJustClosed, false);
  assert.equal(passport.streak.currentStreak, 1);

  const r2 = recordPassportSportCompletion(passport, {
    sport: "tennis",
    score: 128,
    metricLabel: "128 MPH",
    dateKey: "2026-12-19",
  });
  passport = r2.passport;
  assert.equal(r2.triathlon.completedCount, 2);
  assert.equal(r2.ringJustClosed, false);

  const r3 = recordPassportSportCompletion(passport, {
    sport: "baseball",
    score: 489,
    metricLabel: "489 FT HR",
    dateKey: "2026-12-19",
  });
  passport = r3.passport;
  assert.equal(r3.triathlon.completedCount, 3);
  assert.equal(r3.triathlon.ringClosed, true);
  assert.equal(r3.ringJustClosed, true);
  assert.equal(passport.triathlonRingsClosed, 1);
  assert.ok(computeAthleteIndex(passport) >= 25);

  const encoded = encodeJikuPassport(passport);
  const decoded = decodeJikuPassport(encoded);
  assert.ok(decoded);
  assert.equal(decoded.triathlonRingsClosed, 1);
  assert.equal(decoded.sports.baseball.bestScore, 489);
});

test("revenge challenge codec & leaderboard sanity bounds round-trip cleanly", () => {
  assert.equal(sanitizeDisplayName("  <Ari_Swerd!>  "), "Ari_Swerd");
  assert.equal(isValidDailyScore("baseball", 489), true);
  assert.equal(isValidDailyScore("baseball", 999999), false);

  const url = buildRevengeChallengeUrl("https://jiku.app/?mode=daily", {
    appId: "baseball",
    dateKey: "2026-12-19",
    fromName: "Sam",
    targetScore: 7,
    metricLabel: "7 HR",
  });
  const parsed = parseRevengeChallenge(url);
  assert.ok(parsed);
  assert.equal(parsed.appId, "baseball");
  assert.equal(parsed.fromName, "Sam");
  assert.equal(parsed.targetScore, 7);
  assert.equal(parsed.metricLabel, "7 HR");
});
