// Plain Fibonacci sphere: About, CV, and logbook entries without a special animation.
import { SPHERE_ALPHA } from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { dots, type ObjectFrame } from "./draw3d.ts";

export function drawSphere(f: ObjectFrame, sphere: readonly Vec3[]): void {
	dots(f, sphere, f.A * SPHERE_ALPHA, 1, 1);
}
