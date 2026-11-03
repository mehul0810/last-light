# 0.15.1-candidate.1 — startup scheduler repair

The reported live Site remains **private v17 / 0.15.0-candidate.1**. This is a tested source fix, not a published loading-resolution claim. No browser/desktop QA was resumed and no new source credential was created.

## Confirmed code fault

The new `OpeningMenu` copied native `requestAnimationFrame` and `cancelAnimationFrame` into object properties and invoked them as `this.raf(...)` / `this.caf(...)`. That changes their receiver to `OpeningMenu`. Native animation APIs operate on their Window/AnimationFrameProvider receiver; a receiver check can throw `TypeError: Illegal invocation`. See the [HTML animation frame API contract](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames).

Crucially, construction occurred immediately before `loadGame()`, outside its error handler. A constructor exception therefore prevented the district loading routine from ever starting, leaving Start disabled and the initial loading text in place. The prior runtime fixture substituted the entire opening class and its unit fixture injected arrow schedulers, so both missed this boundary.

The new regression failed on the old code at the first scheduled frame with `Illegal invocation`. It uses strict receiver-checking API adapters; this is deterministic source-level reproduction, not an observation from the user's browser.

## Repair

- Default scheduling functions now call `globalThis.requestAnimationFrame(...)` and `globalThis.cancelAnimationFrame(...)`, preserving the native receiver on construction, repaint and shutdown.
- An opening-construction exception falls back to native menu controls and continues district loading. A source integration test injects that exception, reaches the ready menu and enters the Chapter 1 countdown.
- Real district/asset errors now show their reason alongside Retry Loading instead of only a generic message.
- An unrelated existing Warden HUD test's hard-coded aim height could randomly miss the posed head/body. Its fixture now aims at the actual body bounds and asserts the selected Warden before checking the HUD; gameplay targeting is unchanged.

## Verification

**134/134 tests pass**, including both new startup regressions; syntax and production build pass. Final package checks match 25 runtime source/build files, the menu/armor art and sampled licensed assets. No runtime dependency, wave balance, access, schema or scoring-season change.

Read-only v17 server diagnosis found no Worker crash in the available error log window; its sole error-filter event was the expected identity-free `/api/player` 401. The root returned its expected 307 redirect. A broader HTTP audit verified all **251 canonical non-HTML shipped files** byte for byte; all 26 JavaScript files returned 200 and JavaScript MIME, with revalidation headers. Canonical `/play/` returned 200 and retained the title, import map and game module plus hosting insertion, without a CSP header. The audit also encountered 196 locally duplicated, unreferenced filenames containing numeric suffixes; their 404s are not game dependencies. No production profile/score fixtures were created.

These checks support the code repair and rule out missing canonical assets in that audit. They do not establish the precise screen seen by the user, native browser recovery, WebGL compilation, visual composition, audio, physical touch, FPS or encounter balance. Browser QA remains paused.

## Publication dependency

`get_site` confirmed project `appgprj_6ac92b328c6c819197ecc4107bfd97cd`, active private v17, and returned service-read access but **no source repository write credential**. The canonical checkout remains clean at published source `7d143573542e831409aabbaa1106028ba41c270e`; its helper used ephemeral authorization and retained no reusable token. Service access does not authorize a Git source push.

The current request explicitly prohibits creating a new credential. Consequently the supported canonical-source synchronization, saved version and deployment of this fix are **blocked pending valid existing source-write access**. No new credential, canonical write, saved Site version, deployment, rollback or access change was attempted in this repair pass. Site v16 remains saved for rollback; this pass does not silently replace the user's latest content with it.

Ignored evidence: `output/qa/startup-fix-{targeted,tests-final,check,build}.txt` and `site-015-startup-audit.json`. The first full suite exposed the fixture aim flake (133/134); after correcting that fixture, the final full suite passed 134/134.
