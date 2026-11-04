# Windowed controls and repeatable checks

For windowed keyboard/mouse use, open **Settings** and enable **Windowed controls · arrow keys look**. The choice is stored with the existing browser preferences and is off by default. WASD moves; tap or hold the arrow keys to look horizontally or vertically. Left click fires toward the center crosshair, and right-drag aims. The pointer stays available for HUD and menu controls. Escape pauses; returning to the district resumes without acquiring pointer lock. A browser blur still pauses the game. Existing normal mouse-lock controls and the U cursor toggle are unchanged when this option is off.

A short genuine run starts at chapter one, wave one, with 10 Shamblers. A URL query such as `?seed=1` repeats the wave-queue shuffle for the same chapter and seed; positions and other behavior can still vary. It does not skip waves or change difficulty, health, scoring, records, or online rules. Completing or losing a run still creates the normal local record and may use the existing private board when configured. Do not clear an existing browser's saved data merely to test.

The windowed option is a player control preference, not a debug endpoint. There is no new mechanism to spawn enemies, skip encounters, change damage or bypass scoring. Automated fixture/in-memory browser instrumentation used for testing is not shipped in the playable game.

This cloud environment has no available Computer Use controller and uses slow software WebGL. Browser automation and runtime tests can verify input events and behavior, but they do not prove efficient real-time play through Computer Use, acceptable frame rate, or mobile behavior. A real Computer Use session on a suitably accelerated target remains necessary.
