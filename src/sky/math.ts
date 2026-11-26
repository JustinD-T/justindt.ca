// Small numeric helpers shared by the canvas modules.

// Frame-rate independent exponential ease of cur toward target at the given rate (1/s)
export function ease(cur: number, target: number, dt: number, rate: number): number {
	return cur + (target - cur) * (1 - Math.exp(-dt * rate));
}

export function clamp(v: number, lo: number, hi: number): number {
	return Math.min(hi, Math.max(lo, v));
}
