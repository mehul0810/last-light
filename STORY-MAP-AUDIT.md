# Story map audit and rollout

**Scope:** the map inventory below was measured on the separate canonical Sites v30 candidate, not this older GitHub runtime. The Story-only entry was ported here independently; the authored route overhaul is not in this checkout.

A stage is a Story chapter. Each chapter still runs its existing five waves,
and passing its existing gate opens the next chapter. The change does not
reinterpret waves as separate maps, remove stored records, or add a new score
season. Direct `/play/index.html` opens the Story menu; the old Classic and
Signal practice implementations are retained internally, not launchable
from the menu.

## Baseline before the topology increments

Measured in the actual game source and collision/navigation, starting Story
and entering each active map. The renderer/DOM are adapted for tests here:
this is not a human run or visual proof. The guard envelope is shared across
the twelve maps (67 × 82 m). The collision silhouettes are already distinct
at a 2 m grid, but different fingerprints alone do not make their routes feel
different. Map focus points are navigation references, not physical exits:
the existing five-wave checkpoint transition is the exit.

| Ch | Map and functional shape | Entry to map focus (x,z metres) | Standing spawns reachable | Route note |
|---|---|---|---|---|
| 1 | Mercer Lab: exterior checkpoint, research wing, street exits | (0,-32) → (0,-36) | 4/4 | Authored lab exterior |
| 2 | Blackwater Streets: apartments and abandoned traffic | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 3 | Containment: Motor Works, quarantine barriers, service doors | (0,-20) → (6,-26) | 4/5 | Authored yards |
| 4 | Silent District: residential cover and four shelters | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 5 | Underground: branches, cross-link, tunnels around solid mass | (0,-36) → (0,22) | 8/8 | Authored fork/switchbacks; no straight path |
| 6 | Floodline: pump gantries and wet approach | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 7 | Dead Station: three platforms, trains, three cross-track cuts | (0,-36) → (0,22) | 8/8 | Authored platform lanes; no side shortcut through trains |
| 8 | Ashfall: foundry, chimney landmarks and rubble | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 9 | Outskirts: rural dressing and evacuation road | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 10 | Signal Nine: transmitter ring, three relay yards, Warden | (0,-36) → (0,15) | 8/8 | Authored ring and relay interactions |
| 11 | Siege: defensive line and tower | (0,-36) → (0,20) | 8/8 | Straight avenue footprint |
| 12 | Last Light: river gate, extraction yard and crossing silhouette | (0,8) → (14,27) | 5/6 | Authored river gate |

All 12 entry, focus and 48 shelter approaches connect in the baseline
navigation graph. Containment and River Gate each have one blocked
authored standing spawn hint, not a stalled wave: the runtime filters them
and has alternatives. Current automated campaign proof covers all 60 wave
queues, same-map waves, transitions and sampled saved checkpoint restores.

## Implementation order

1. Blackwater Streets: opposing apartment fronts bend the avenue into an
   east-to-west dog-leg, with visible side alley escapes.
2. Silent District: a residential courtyard and narrow perimeter passages.
   Floodline: wide pump yards joined by raised service crossings above
   separated wet basins.
3. Ashfall: work bays in a sawtooth foundry layout. Outskirts: a long road
   with open fields and an offset evacuation checkpoint. Siege: sequential
   defensive crosslines with staggered breach slots.
4. Recheck existing authored layouts against the redesigned maps; improve
   Mercer entry framing, and fix any blocked spawn hints or weak approach
   outline without changing chapter counts or renumbering saves.

A chapter is not complete from colors alone. Require a visibly different
path through solid geometry, a recognizable sector landmark, connected
entry, viable enemy approaches and supplies, preserved shelter movement
and chapter recovery, and a playable before/after from the field camera.
