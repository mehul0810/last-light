# Three-chapter campaign

All three chapters take place in the existing Blackwater district. They introduce new wave compositions and behaviors; this release does not claim three new maps.

| Chapter | Five wave totals | Boss in wave five | Total |
| --- | --- | --- | --- |
| 1 · Blackwater | 10 / 16 / 20 / 24 / 30 | 1 Warden | 100 |
| 2 · Containment | 20 / 24 / 28 / 32 / 36 | 2 Wardens | 140 |
| 3 · Last Light | 26 / 30 / 34 / 38 / 42 | 3 Wardens | 170 |

410 infected overall. Mixtures include shamblers, runners, hounds and brutes; each fifth wave contains Wardens equal to its chapter number, spaced through the queue. Wardens reuse the existing boss archetype; original armored vests distinguish the heavy variant. Exact compositions, health/speed multipliers, caps and intervals are exported from chapter.js. Desktop peaks at 18 active wave enemies and touch at 14; the global safety caps remain 25/15.

## Progression contract

- The player chooses START CHAPTER 1 after the briefing. A visible, accessible 3 → 2 → 1 countdown precedes its first wave.
- Every wave requires an empty spawn queue and zero live wave enemies. Failed spawns retry without consuming the queue; duplicate kills cannot advance progress.
- Each non-final wave clear gives +25 health (capped), full stamina, firearm reserves and one belt blade. Magazines top up from reserves. Rewards can be claimed only once.
- Within a chapter, the next wave starts automatically after three active simulation seconds. The player retains movement, weapons and pointer capture during this short breather. Enter cannot skip it. Pausing, focus loss and hidden tabs stop the countdown.
- After waves 5 and 10, the simulation pauses in a chapter completion screen. Neither time nor Enter's old intermission shortcut starts the next chapter. The focused native START CHAPTER button is the deliberate action. Confirmation starts a fresh three-second countdown. Duplicate actions are ignored.
- Wave 15 clears the campaign once, displays the final narrative/result screen and sends exactly one score result with 15 completed waves and three chapters. It does not award an extra health buff before scoring. Zero health still ends a run immediately.
- Esc and touch pause work during countdowns. Existing controls, movement speed, ammo/knife limits, backpack and cover/door/brace mechanics remain.

## Behavior and presentation

The original first-chapter search, flank, shared sightings and capped visible-motion prediction remain. Later chapters use observed-position encirclement lanes for shamblers/brutes; close enemies commit directly instead of orbiting outside melee range. No prediction/encirclement uses a currently unseen player position. Memory/search/perception increase within bounded limits.

Hounds use their actual 0.8m clearance and explicit approach/entry waypoints through all four low hatches, without opening/breaking their closed doors. Navigation grids are prepared during loading and rebuilt on door changes. Portals are selected from the remembered target's room, not an unknown current hidden position.

A new production Canvas HUD draws health/stamina arcs, ammunition ticks, chapter marks, wave pips, kill tally and countdown ring. DOM text remains available to assistive technology, and native weapon/throw/pause/touch controls remain. A missing 2D context falls back to the previous DOM stat presentation. The canvas is updated with the existing 10Hz HUD schedule, at capped DPR 1.5. It is a visual layer, not a new WebGL compositor.

Skin-only vertex color variation and observed-position head tracking refine the retained credited zombie asset. Textures, geometry cache limits and draw counts remain bounded. Attack contact timing is unchanged. No new third-party models, images or reference-game assets were copied.

Scoring season is blackwater-wardens-v1; older score rows remain. The result validator checks completed-wave kill prefixes, the next wave's maximum, all 410 kills for victory and all 15 waves. The existing database columns support these counts, so no schema migration/access change is required. Scores remain client-reported prototype results.

## Evidence limits

The Node integration fixture executes real game logic and the real GLB with DOM/audio/network/WebGL adapters. The full campaign test uses injected lethal scenario damage to check exact compositions, countdowns, rewards, chapter gates and one-time victory/save. It is not a normal-input combat playthrough or difficulty sign-off.

Offline HUD studies render the actual production Canvas drawing code at desktop, countdown, touch portrait and landscape sizes using a temporary isolated native Canvas package. They exposed portrait title/kill and landscape countdown overlaps which were corrected. They do not show the DOM map/buttons, actual scene background, browser font/compositing, or touch feel. Offline skinned-geometry/24-pose studies remain geometry inspection only. Browser/desktop automation stays paused; actual WebGL materials/shaders, final full HUD layout/contrast, GPU frame pacing, physical mobile and human 15-wave difficulty remain unverified.

Current environment transitions, exact Warden/hound/armored compositions and source/verification details are in [CHAPTER-ENVIRONMENTS.md](CHAPTER-ENVIRONMENTS.md). The district retains its footprint and evolves through lab, workshop containment and dawn siege states.
