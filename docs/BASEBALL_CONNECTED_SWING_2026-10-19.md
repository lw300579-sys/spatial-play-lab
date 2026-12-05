# Baseball connected swing — October 19, 2026

**October 20 phone feedback: rejected.** The user reports severe delay and poor overall feel after phone play. The desktop checks below did not establish satisfactory phone feel. See `docs/BASEBALL_DIRECT_CONTROL_2026-10-20.md` for the replacement experiment; neither this preview nor its replacement is phone-approved production.

Phone preview: [https://ar-baseball-2fkk5dcfx-nms-projects-e9ba3578.vercel.app/](https://ar-baseball-2fkk5dcfx-nms-projects-e9ba3578.vercel.app/). Deployment `dpl_Zu9RXxTdhsGwYn2DEeBy9aP1G7qf`. Anonymous HTTPS access and all 14 compiled files are verified (13 byte-exact files; index HTML differs only by Vercel's documented feedback script). A fresh mobile-viewport Chrome session passes the live camera/model/controller smoke check with no page errors. This is not physical iPhone acceptance. Both production aliases, the positively reviewed baseball parent and the accepted boxing preview remain unchanged.

The user reported that the previous phone preview “works pretty well” but the swing still felt delayed and incompletely attached to their movement. The parent is preserved at <https://ar-baseball-1ebd85whs-nms-projects-e9ba3578.vercel.app/>. Its exact identity and qualitative feedback are in `sports-lab/BASEBALL_PREFERRED_BASELINE.md`.

The supplied 45.79-second AR screen recording shows successful warm-up contacts, transition into the match and further hits. It does not show the player's physical hands. No physical motion-to-display latency or recognition accuracy was inferred from it. The private recording hash and provenance are in `.artifacts/sports-lab/baseball-connected-2026-10-19/parent.json`.

## Candidate

- ID: `baseball-connected-2026-10-19-r1`.
- Source: `.artifacts/sports-lab/baseball-connected-2026-10-19/candidate`.
- Source SHA-256: `85f160989986b3b772ed974996cf5a823840b83d0212c21c83d6c27d10caf207`.
- Dist SHA-256: `d19d6711308809852ba98cfc983f678d426784b1fda4eb1de712f9ad7fd0babc`.
- Exact evidence, publication and recovery: `checkpoint.json` in that evidence directory; current pointer: `sports-lab/baseball-candidate.json`.
- Recovery: `baseball-connected-source-and-dist.tar.gz`, verified by independent extraction into `recovery-held-final/`. Dependencies are omitted from the archive and supplied by the unchanged approved dependency copy when checking the source fingerprint.

## Changes

The old control path waited for complete swing recognition before substantially turning the barrel, then began a separate 55 ms takeaway. Early deliberate movement now drives a bounded, non-scoring portion of that takeaway. Recognition carries the already displayed preparation into the committed curve instead of restarting it. Both arms and the batter's preparatory torso movement use the actual rendered bat transform.

Partial preparation is limited to 65% of the takeaway. It cannot cross the contact phase, play attack audio, consume a pitch, or create a score. The detector's recognition thresholds, return values, cooldown and settled reload rules remain unchanged. Pitch grading, timing assistance and the plate/contact point are unchanged; every accepted timing plan still reaches the contact age at its original planned contact time.

Meaningful grip movement uses a faster, bounded filter gain. Small errors below 3 mm retain the exact parent filter. This is interpolation toward measured input, with no future-motion extrapolation. Handedness/session resets also clear the complete animation clock so a partial swing cannot survive a hand change.

A first prototype relaxed its visual preparation when the rolling speed window became stationary. Two new tests reproduced that failure. The final visual preparation instead retains its measured load reference while valid input remains armed: a held partial movement stays held, and a real return unwinds it. Suspension clears this visual reference. It cannot retain an attack through tracking loss. The failed no-hold source/dist, checkpoint, deployment metadata and failing test log remain recoverable under `prototypes/` and `partial-hold-before.log`.

Only three gameplay source files and one new test file changed relative to the positively reviewed parent. Camera/model selection, resolution, sensing thresholds and graphics quality were not retuned.

## Verification and observed response

- **124 tests** pass, along with TypeScript and production build. Lint has zero errors and the same 11 inherited warnings.
- **654 approved/candidate replay pairs** report zero implementation failures/regressions. All **146 baseball event streams are byte-identical to the positively reviewed parent** under the same corpus, harness, seeds and schedules. This is engineered regression evidence, not human recognition accuracy.
- The required rendered continuity, visible response, tracking loss, contact and cue checks pass. Both known-bug mutations are rejected for the expected delayed-takeaway and missing-depth failures.
- A real-controller safety test exercises partial lateral/depth movement, sustained holds, body translation, noise, loss/reacquisition, a genuine following contact and a handedness reset. Partial movement holds its displayed position without committing or scoring; recovery still supports a real hit.
- The exact compiled files complete three genuinely earned warm-up contacts, preserve progress across Help, enter the match and resume Help in the match. All 14 static responses match the build locally. The exact compiled camera/model path also passes its desktop archived-pixel smoke check.
- Eight paired rendered probes cover both hands, lateral/depth movement and 15/30 sensor rates. In the final four depth cases, first visible barrel response improves by **34.8–54.2 ms**. Lateral differences are **−12.2 to +2.1 ms**. Preparation-to-commit transitions remain inside the existing movement-continuity bounds.

The response probe injects the same private pre-frame input hook into the actual parent and candidate controllers. It measures scene transforms on a desktop clock, not physical phone latency. Earlier probe versions suffered independent sensor/RAF ordering differences; those traces remain saved and are not the authoritative paired comparison. No private hook is included in the deployed build.

One concurrent compiled-flow run missed its first scripted pitch; its trace is retained. The same exact build passed a serial playthrough. One held-pose safety run timed out waiting for the script's narrow pitch window; the unchanged safety assertions and following real contact passed on serial rerun. These fixed wall-clock/scheduling limitations are retained as limitations, not erased or relabeled as phone acceptance.

The aggregate lab gate remains **BLOCKED**, with zero implementation failures and 28 missing-evidence items. There are no new independent human holdouts, reviewed negative windows or physical latency/device measurements in this work. The public version is a phone-test preview; the prior positively reviewed preview and October 15 production baseline remain independently preserved.

## Phone comparison

Use the new HTTPS preview recorded in the checkpoint/current pointer. Compare compact and forward swings, stopping briefly in a partial position, natural reload and brief wrist loss against the parent. The user's real-phone judgment is still required to decide whether this feels more attached. Publish to the two synchronized production projects only after an explicit promotion decision; this refinement does not promote production.
