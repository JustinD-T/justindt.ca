// Pointer, keyboard and timing constants (02-SPEC.md sections 4, 5 and 8). Final values.

// A body counts as hovered within its screen radius plus this (px)
export const HOVER_PAD_PX = 14;
// Drag distance across empty space before aiming starts (px)
export const AIM_START_PX = 12;
// Shortest aim that throws a comet on release (px)
export const THROW_MIN_PX = 20;
// Longest pointer travel that still counts as a click or tap (px)
export const TAP_MAX_PX = 8;
// Seconds on the landing view without pointer movement before the hint fades in (s)
export const HINT_DELAY = 6;
// Seconds after first arriving before the comet hint may show; it shows on returning to the landing view from a
// section if no comet has been thrown yet (owner request, 2026-11-26) (s)
export const COMET_HINT_DELAY = 20;
// Object rotation per pixel of drag in a section (rad/px)
export const ROTATE_PER_PX = 0.008;
// Automatic rotation of the section object about its vertical axis (rad/s)
export const AUTO_ROTATE_SPEED = 0.22;
// Initial tilt of the section object about its horizontal axis (rad)
export const INITIAL_TILT = -0.4;
// Delay before a logbook entry from the URL is scrolled into view, after the panel starts opening (ms)
export const LOG_SCROLL_DELAY_MS = 450;
// Delay before the name slip and nav start their fade-in sequence (ms)
export const READY_DELAY_MS = 50;
