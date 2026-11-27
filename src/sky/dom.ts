// The page elements the canvas app works with, looked up once. Ids are set in src/components and layouts.

export interface SkyDom {
	canvas: HTMLCanvasElement;
	header: HTMLElement;
	slip: HTMLElement;
	nav: HTMLElement;
	footer: HTMLElement;
	hint: HTMLElement;
	// Shown on returning to the landing view if no comet has been thrown yet (not on phones)
	cometHint: HTMLElement;
	panel: HTMLElement;
	themeButton: HTMLButtonElement;
	researchButton: HTMLButtonElement;
	researchMenu: HTMLElement;
	// Present in the markup everywhere, but only displayed on phones with a coarse pointer
	touchSwitch: HTMLElement;
}

function need<T extends HTMLElement>(id: string): T {
	const el = document.getElementById(id);
	if (!el) throw new Error(`sky: missing #${id} in the page`);
	return el as T;
}

export function getDom(): SkyDom {
	return {
		canvas: need<HTMLCanvasElement>("sky"),
		header: need("site-header"),
		slip: need("slip"),
		nav: need("nav"),
		footer: need("site-footer"),
		hint: need("hint"),
		cometHint: need("comet-hint"),
		panel: need("panel"),
		themeButton: need<HTMLButtonElement>("theme-button"),
		researchButton: need<HTMLButtonElement>("research-button"),
		researchMenu: need("research-menu"),
		touchSwitch: need("touch-switch"),
	};
}
