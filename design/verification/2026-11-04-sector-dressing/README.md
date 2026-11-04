# Sector dressing candidate 0.16.1

The four PNGs show the packaged build at the arrival/countdown viewpoint in Underground (5), Ashfall (8), Outskirts (9) and Signal Nine (10). A local headless Chromium instance with software WebGL and low settings loaded the actual Story mode. A test-only browser injection selected each chapter and invoked the normal sector transition; these captures do not show normal playthrough or enemy combat. Browser console page errors: none.

Per-view renderer measurements (not frame rates): Underground 44 draw calls / 14,892 triangles, Ashfall 40 / 411,248, Outskirts 37 / 8,340, Signal Nine 40 / 317,592. These totals depend on visibility and do not include a representative active enemy crowd. CPU software rendering does not establish performance on a player's device.

Ashfall and Outskirts now have different chapter skies; the previous shared-sky rendering was caused by a stale cached equirectangular cubemap. The camera views still show simple building masses, repeating facades and sparse street clutter. Pitched roofs, the distant tree silhouettes and the signal mast are especially simplified; the railway cars, generators, flames and other dressing are early original geometry, not finished realistic assets. Direct comparison against the inaccessible approved HUD/modal and six-enemy lineup remains unverified.

The full test suite exercises the actual runtime through 60 waves with injected enemy damage and checkpoint restores, not a human-speed playthrough. Browser checkpoint verification likewise clears chapter one with injected damage. Actual Computer Use, real-device frame rate, human balance, speaker output and mobile Safari remain unverified. Private Site publishing is coordinated separately by the parent.

The packaged browser accepted real menu and mouse/keyboard input: Story started with pistol and knife, a mouse click reduced revolver ammunition 6 to 5, and Escape displayed pause, without page errors. With an explicitly resumed audio context and simulated playback, the analyser detected nonzero digital signal for both pistols, SMG, Hound warning and explosion; this does not verify autoplay activation or audible speaker output.
