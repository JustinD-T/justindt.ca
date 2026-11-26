# Palette switch check (M2.5)

`baltic.png` shows the site after setting `"activePalette": "baltic"` in `design/tokens.json` and rebuilding, with no other change. Left to right: landing (dark), Faint meteors (dark), landing (light), Faint meteors (light), all at 1440×900 on the same frozen frames. The page, name slip, nav, bodies, grid, section animation, and panel all follow the palette.

The palette was then set back to `violet`. Afterwards the desktop parity test was pixel-identical to the prototype again, so the switch leaves nothing behind.

As `tokens.json` notes, the baltic and khaki light palettes predate the final ink tuning. In light mode the bodies read darker than in violet. Retune those palettes before using one.
