# 0.11.0-candidate.1 — unpublished follow-through

Branch: `candidate/0.11-follow-through`. Base: published v0.10.0 plus receipt commit `93a104d`. The live owner-private Site remains version 9; this candidate has not been sent to the Site source repository or deployed. `DEPLOYMENTS.json` still records 0.10.0 as current.

## Reconciliation against the approved recommendations

| Recommendation | Implementation and boundary |
| --- | --- |
| Meaningful noise and distractions | v0.10.0 already has walking/running/ducking noise, gunshots, hinges, glass and physical knife-impact distractions. Kept intact. |
| Readable civilian flight, hiding and rescue consequences | v0.10.0 has articulated people/dogs, visible infection countdowns, 15-second cures and unique first-rescue rewards. The candidate varies their starting positions and fills deeper hiding spots before people wait in the larger front room. No escort mission system added. |
| Alternative exits and temporary hiding tradeoffs | Existing low hatches and one-use bracing remain. One of three entrances may start jammed (or all start clear); its visible bar can be released only from inside after using the hatch. Civilians route to the remaining rooms with enough distinct hiding positions. |
| Pursuit using sight, hearing and memory | Existing line-of-sight, sound investigation, last-known target memory, loss of pursuit and door breaking remain. A forced door break also clears a jammed bar. |
| Quiet risky melee, recoverable throws, loud limited-ammunition guns | Existing stamina, range, wall collision, knife retrieval, belt/backpack limits and gun noise remain. No new weapon class or paid asset. |
| Distinct five-round pressures | Lab outbreak escape stays intact. Repairing the clinic starts a bounded two-infected crossing surge. The watch round makes the existing rescue/supply tradeoff explicit. The radio round gains a physical fallen-gate detour plus its existing 35-second defence. The final round keeps its fast escalating escape pressure. The five mandatory tasks are preserved. |
| Brief refuges | Each closed room grants at most eight cumulative seconds delaying new ambient street spawns while the player is crouched and unseen, before the radio round. Existing infected, bites, conversion clocks and radio/final pressure continue. This benefit cannot be reset by leaving/re-entering. |
| Varied entrances, people and supplies | An eight-digit layout code controls bounded civilian offsets, district supply offsets and the initial entrance variant. `?seed=00000001` repeats that layout; combat randomness is not claimed to be fully replayable. Patient zero, starter supplies, quest positions and all cure rules remain reliable. |
| Concise run recap | Adds the layout code, completed rounds, supplies gathered and refuges used alongside existing kills, rescues, conversions, broken doors and time. |

## Non-browser evidence

- 40 automated tests pass, including the prior 33 tests and seven new run-director/runtime cases.
- The real district and GLB geometry are loaded by the existing Node adapter. New cases verify blocked-entrance hatch traversal and release, fourteen-person evacuation with jammed rooms, finite refuge budgets, continued infection/pursuit during a refuge, bounded crossing surges, and physical access around the radio obstruction.
- A supplemental seed matrix covers layouts `00000004` through `0000000b`; combined with runtime layouts 0–3, all twelve tested layouts placed all fourteen civilians in hiding. The supplemental cases used 47–56 navigation searches each during 70 simulated seconds. These are simulation checks, not GPU frame-rate results.
- Production build and syntax checks passed. Twelve deployed gameplay files, including the new run-director module, match their source bytes. Existing framework warnings are retained in the build log; no new dependency versions were introduced.
- The remaining map routes include the open north lane and another route around the east fence. The gate blocks the former direct entrance; tests do not falsely require the pathfinder to choose the north lane exclusively.
- Evidence logs: `output/qa/candidate-tests.txt`, `candidate-check.txt`, `candidate-build.txt` and `candidate-seed-matrix.json` (ignored local QA artifacts).

## Visual dependency before publication

Browser control remains paused pending the user's answer in the parent task. Resume only the approved built-in/Aside workflow after that approval; never Brave or a replacement automation route. Then play an outbreak/cure encounter, each entrance variant, crowd congestion and hiding, the radio detour/defence and final extraction. Verify first-person knife feel, readable jam/hatch cues, camera/animation, frame pacing and touch layout. Node fixtures do not establish those outcomes. The published v0.10.0 remains the playable baseline until a publication decision is supported by that evidence.

## Library attachment

Saved successfully in the user's Library:

- Filename: `Last-Light-v0.10.0-offline-character-motion.mp4`
- `library_file_id`: `libfile_f771ec84d4f08191801e1e52162b0d55`
- `file_id`: `file_000000008f9881fd807cd61e00f79a20`
- Library version: 0; MIME: video/mp4; size: 52,625 bytes.
- Three seconds, H.264, 1380×600 at 12 FPS. It is an offline CPU projection of the actual procedural people/dog geometry and joint poses, not recorded browser/GPU gameplay.

The Library create returned success and the current metadata helper completed with the installed Python 3.13 runtime. No sharing grants were added.
