// The Research dropdown: opens on hover (CSS, hover-capable devices) and on click or tap everywhere (spec 5).
import type { SkyDom } from "./dom.ts";

// Close the menu. If the keyboard was inside it, focus goes back to the Research button rather than being lost.
export function closeMenu(dom: SkyDom): void {
	if (dom.researchMenu.contains(document.activeElement)) dom.researchButton.focus();
	dom.researchMenu.classList.remove("open");
	dom.researchButton.setAttribute("aria-expanded", "false");
}

export function initMenu(dom: SkyDom): void {
	const drop = dom.researchButton.closest<HTMLElement>(".drop");
	// L5 (docs/DECISIONS.md): once an item is chosen, hover may not reopen the menu until the pointer leaves
	for (const item of dom.researchMenu.querySelectorAll("a")) {
		item.addEventListener("click", () => {
			closeMenu(dom);
			drop?.classList.add("suppress");
		});
	}
	drop?.addEventListener("pointerleave", () => drop.classList.remove("suppress"));
	dom.researchButton.addEventListener("click", (e) => {
		e.stopPropagation();
		const open = dom.researchMenu.classList.toggle("open");
		dom.researchButton.setAttribute("aria-expanded", String(open));
	});
	// tabbing out of the dropdown closes it
	drop?.addEventListener("focusout", (e) => {
		const next = e.relatedTarget;
		if (dom.researchMenu.classList.contains("open") && !(next instanceof Node && drop.contains(next)))
			closeMenu(dom);
	});
	// a click anywhere outside the dropdown closes it
	document.addEventListener("click", (e) => {
		if (!(e.target instanceof Element) || !e.target.closest(".drop")) closeMenu(dom);
	});
}
