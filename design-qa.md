# Opening design QA — browser gate blocked

Source truth: `/Users/mehulgohil/Documents/Codex/2026-10-15/task-3/last-light/output/reference/menu-approved/last-light-opening-scene.png` (1672×941). Viewed actual pixels; SHA-256 is recorded in assets/menu/PROVENANCE.md.

Implementation browser screenshot: unavailable. Existing explicit user pause prohibits automated browser/desktop QA. No browser was opened, clicked or substituted, and no Brave was used.

Permitted evidence: production `paintOpening` Canvas studies at 1672×941, 1280×720, 390×844, 320×568, 320×480, 844×390 and 640×360; separate keyboard-focus and failure/retry states. `output/qa/opening-study/comparison.png` combines the approved source and actual offline production Canvas at equal 1672×941 density 1. It is explicitly labeled as offline, not a browser screenshot. No browser normalization/compositing evidence exists.

Offline observations: stacked distressed serif wordmark, blue-grey city/river/crossing and warm fire accents follow the approved composition; controls are live labels/native buttons over separate unlettered plates. Status/correct candidate version are deliberate additions. Secondary menu icons and the mock volume slider are omitted; sound retains the existing persistent on/off behavior. The foreground figure is a separate non-graphic original sprite rather than the mock's more damaged figure. Short landscape uses two secondary columns; portrait uses a narrower single column. Bounds, 44px targets, error CTA separation and resize state are checked by code tests. Button fitting and short-screen status placement were adjusted before final offline renders.

Required surfaces: title/assets were visually inspected; layout/color/copy were inspected in offline studies. Browser typography/fallback/antialiasing, actual DOM/Canvas alignment, contrast over animation, pointer/keyboard focus, physical touch and GPU frame pacing remain unverified. Native interaction tests use adapters and cannot establish those results. No console/browser primary-interaction check was performed.

The [design-qa skill](skill://Plugin_fa77aec24fc08191bc6e57f377126d76/design-qa/SKILL.md) says: “If browser-rendered evidence is missing, `final result` is `blocked`.” The user's explicit hold takes precedence over its browser-capture steps. Independent implementation/testing is complete within the authorized scope; visual sign-off is not claimed.

final result: blocked

Chapter/encounter extension: approved chapter pixels were viewed (paths/hashes in CHAPTER-ENVIRONMENTS.md). Production tactical maps and CPU skin/armor poses were inspected. The original oversized box vest was replaced by smaller beveled, textured plates/straps before final inspection. Actual 3D environments, lighting, multi-Warden HUD composition and audible hound warning have no browser-rendered evidence under the continuing hold. This extends the blocked scope without changing the final result.

The final loopback build is HTTP-verified at 0.15.0-candidate.1 and available for the user's own test. No automated browser interaction, console capture or visual screenshot was performed. Accessible HTTP/build/source evidence does not change the browser visual QA result.
