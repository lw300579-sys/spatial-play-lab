# Boxing candidate phone preview — October 17, 2026

The earlier `127.0.0.1:5188` link addresses the device opening it and cannot reach the Mac from a phone. A separate HTTPS deployment now serves the frozen tested candidate for phone testing:

https://posture-6i21nq91b-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo

Deployment: `dpl_GwDZ1zyLdy7isPWfiXR7xqDa2M5u`, target **preview**, existing user-controlled `posture-app` project. No production promotion or production alias assignment occurred. The approved live homepage still matches its frozen October 15 hash.

Candidate commit: `6220c4f074fd52542070ab52cb0a4b95dd489883`.
Source SHA-256: `399715c307caebf9315d8cdec6cdb60f8d54181db4a6435a48b0261c178caab2`.
Static build SHA-256: `5bd5e2f4708eeb353e735bd99d684d0c649067415b92f3a5a865c893d88b6305`.

The exact tested prebuilt static tree was staged and uploaded without rebuilding. Anonymous HTTPS returned 200, with `Permissions-Policy: camera=(self), microphone=(), geolocation=()`. All 26 non-HTML files match their local hashes. Each of the three HTML files is the exact local HTML plus Vercel's single preview feedback-script tag; this host injection is explicitly recorded rather than described as byte-identical HTML.

Deployment and verification records: `.artifacts/sports-lab/boxing-fix-2026-10-16/phone-preview-2026-10-17/`. The earlier completion evidence remains a historical record of the locally tested candidate; this document records the subsequent phone-test preview publication. Physical phone gameplay and physical latency remain unverified until the user plays it.

Open the link directly in the phone's browser, allow the camera, complete the normal boxing setup, and start the round. The preview is independent of the Mac's local server. It remains a candidate and does not replace the approved live game.
