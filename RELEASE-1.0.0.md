# Last Light 1.0.0

The story continues across 12 chapters and 60 waves. Existing checkpoints,
loadouts, difficulty, leaderboard season and private account scope are retained.

- One 512-square RGBA ground map per active district captures contact shadows
  and colored light spill. The wet-film shader uses it for grazing reflections.
  This adds one MiB and one ground texture sample, with no new scene passes.
- Infected use a world-oriented sky key, warm edge light at close range,
  and denim, workwear and checked clothing on the existing rig.
- Facade and road textures load concurrently. Far skeletal poses run at up
  to 30 or 18 updates per second. Bosses and enemies within 18 metres retain
  full pose cadence. Navigation and damage still run every simulation tick.
- Sustained frame pressure reduces resolution and sun-shadow refresh frequency.
  Three stable windows precede a quality increase. Read-only diagnostics
  expose median and p95 frame time over up to 600 active samples.

The renderer remains Three.js WebGL. A WebGPU backend would require porting
the GLSL material patches and validating visual parity. No device frame-rate,
photorealism, startup time or complete campaign playtest claim is made here.
