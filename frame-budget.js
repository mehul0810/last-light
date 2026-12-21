// Separate presentation cadence from the fixed gameplay and perception clocks.
export function poseDelta(enemy, distanceSq, dt) {
  const interval = enemy.dead || enemy.type === 'boss' || distanceSq < 18*18
    ? 0 : distanceSq < 34*34 ? 1/30 : 1/18;
  const elapsed = (enemy.poseCarry || 0) + dt;
  if (elapsed + 1e-8 < interval) {
    enemy.poseCarry = elapsed;
    return 0;
  }
  enemy.poseCarry = 0;
  return elapsed;
}

export class FrameBudget {
  constructor() {
    this.samples = new Float32Array(600);
    this.reset(1);
  }
  reset(ceiling) {
    this.ceiling = this.ratio = ceiling;
    this.cursor = this.size = this.stable = this.slow = this.count = this.total = 0;
    this.shadowPeriod = 31;
  }
  sample(ms) {
    if (!(ms > 0 && ms < 1000)) return;
    this.samples[this.cursor] = ms;
    this.cursor = (this.cursor + 1) % this.samples.length;
    this.size = Math.min(this.size + 1, this.samples.length);
    // A single chapter upload shouldn't cause a drawing-buffer reallocation.
    this.total += Math.min(ms, 64);
    if (ms > 23) this.slow++;
    if (++this.count < 36) return;
    const mean = this.total / this.count;
    if (mean > 20 && this.slow >= 5 || mean > 21.5) {
      this.ratio = Math.max(this.ceiling * .60, this.ratio * Math.max(.8, Math.sqrt(17/mean)));
      this.shadowPeriod = mean > 28 ? 80 : 48;
      this.stable = 0;
    } else if (mean < 17.5 && this.slow < 2) {
      if (++this.stable >= 3) {
        this.ratio = Math.min(this.ceiling, this.ratio + this.ceiling * .05);
        this.shadowPeriod = 31;
        this.stable = 0;
      }
    } else this.stable = 0;
    this.count = this.slow = this.total = 0;
  }
  report() {
    const sorted = this.samples.slice(0, this.size).sort();
    return {frames:this.size, medianMs:sorted[Math.floor(this.size*.5)] ?? null,
      p95Ms:sorted[Math.ceil(this.size*.95)-1] ?? null, shadowMs:this.shadowPeriod};
  }
}
