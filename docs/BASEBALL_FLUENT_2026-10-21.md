# Baseball stroke and play-loop revision — October 21, 2026

Preview: https://ar-baseball-2f7c8as0k-nms-projects-e9ba3578.vercel.app/

The user's latest recording shows successful registration and contact, but repeated large bat reversals and resets. They rate the overall game 4/10. This revision addresses control continuity and the readability/cadence of an at-bat. It was experimental at publication. The user subsequently approved this exact version on October 21 as “MUCH better” and “solid now”; its protected source, dependencies, recording and recovery are recorded in `sports-lab/baseball-preferred-baseline.json`. This approval is not proof of Wii Sports parity or a production promotion.

## Control

Each stroke owns one motion axis. Depth fluctuations cannot repeatedly take over a lateral stroke. Small corrections hold the finish; an observed return brings the bat back. Missing depth holds the measured phase rather than decaying it into an invented reload. A recognized depth crossing bypasses the visual spike filter so that recognition is not delayed a second time.

Uncommitted corrections can prepare the bat without generating a full follow-through. Committed follow-through is bounded at phase .36 instead of .50. The mesh uses a faster bound for a real drive and a quieter bound during preparation/return. Isolated implausible pose jumps are discarded without erasing the stroke's reference. Scoring displacement, speed, coherence and contact-time windows remain intact.

The old proportional reload threshold could grow too large after an oversized stroke. Reload now has an absolute cap. A real-camera test then caught the opposite problem: requiring an exact return position could block subsequent pitches. Between pitches only, 180 ms of a steady shoulder-side ready stance establishes the player's current load without scoring. The wind-up latches once started; preparation movement does not repeatedly cancel it. This re-anchor is unavailable during an incoming pitch.

## Play loop and presentation

The next pitch waits for a ready stance. Ready, watch and swing prompts share the plate marker's .30-second cue clock. The layout uses the available mobile viewport height, and projected contact labels are clamped inside the screen. The warm-up still requires one earned hit. Help and sustained tracking loss still pause play.

Batted balls remain legible in the outfield, with a shorter warm trail and an actual path/distance card. Result subtitles explain the drive and runners; floating contact labels no longer mix arcade points with baseball runs. The camera remains fixed. No batted-ball or scoring physics were rebalanced.

## Verification and limits

- 181 tests, TypeScript and production build pass. Lint has zero errors and 11 inherited warnings. The inherited large-chunk warning remains.
- All 160 replay cases pass without required scoring failures. These are engineered fixtures and archived proxies, not independently labeled human accuracy.
- Twenty compiled visual cases cover both handedness settings, 15/30 Hz input, depth gaps, repeated reloads and hand swaps. Swap cases verify bounded motion, not perfect occlusion reconstruction.
- Six fresh neutral-start cases at 15/30/60 Hz respond in approximately one desktop render frame after the first observed synthetic input. This excludes physical camera exposure, model inference and iPhone display latency.
- The latest compressed camera inset passes automatic calibration, repeated detected strokes, eight pitch releases, earned flight feedback and cue bounds in a 390×680 viewport through actual vision.
- The same extracted observations drive both actual compiled meshes. Both show 13 detected strokes. Parent/candidate p95 angular frame changes are .3984/.2880 radians; maximum changes are .4416/.3636; total angular travel is 124.22/89.82 radians. The follow-through range is deliberately smaller, so these numbers cannot be interpreted as tracking accuracy. The replay is compressed, cropped, unmirrored and resampled, not original phone landmarks.
- Warm-up, partial/full holds, repeat contact, Help and tracking-loss recovery pass in the final compiled game. The final contact-label clamp is verified visually. Earlier full-camera/motion measurements differ only by that label clamp; `validation-bindings.json` proves all control/vision files are identical.
- The anonymous HTTPS preview passes real camera/model registration with video callbacks disabled. Fourteen static assets match the staged build (HTML after removal of Vercel's feedback-script injection); camera permission policy is correct. Eight prior public pages remain byte-identical.

The unchanged camera scheduler retains the hand-registration recovery. The original approved baseball source/build, both synchronized production aliases, earlier previews and preferred boxing reference remain preserved. The user subsequently recorded qualitative phone-play approval. No production promotion, quantitative physical latency/accuracy/thermal validation, or claim of perfect body tracking is recorded.

Source SHA-256: `f13e5cc70166f2f7c1b2bf4968868775d0887bb42176d31bbe365a8ac53274dd`. Dist SHA-256: `1f1d38cf426e98c6ab5e5990ade561679bbb7aebca704572e9ac1f12597f5a60`. Deployment: `dpl_BdkwDmRoyonWun4fhsgYzign2UKs`. Evidence, patch, exact source/dist archive, independently extracted recovery and checkpoint are in `.artifacts/sports-lab/baseball-fluent-2026-10-21/`.
