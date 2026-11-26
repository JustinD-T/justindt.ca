// Colour arithmetic on "r, g, b" triplet strings read from CSS custom properties.

// Mix triplet a toward triplet b by fraction f, rounding each channel (matches the prototype exactly)
export function mix(a: string, b: string, f: number): string {
	const x = a.split(",").map(Number);
	const y = b.split(",").map(Number);
	return x.map((v, i) => Math.round(v + (y[i]! - v) * f)).join(",");
}
