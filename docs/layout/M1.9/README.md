# M1.9 responsive layout: before and after

Screenshots of the port at real device sizes, taken with the dark theme on the landing view and in the Faint meteors section. The fixes (L1–L9) are listed in `docs/DECISIONS.md` under "Layout deviations from the prototype".

| File | What it shows |
|---|---|
| `phones-before.png`, `phones-after.png` | 320×568, 360×640, and 390×844 phones: landing, then section, for each size. L1, L4, and L8: header band, object placement, and sheet height. |
| `tablets-before.png`, `tablets-after.png` | 768×1024 landing and section, 1024×768 section, 844×390 landscape landing and section, and an 800×600 window. L2 (tagline wraps inside the capped slip) and L3 (panel below the slip). These "after" shots predate L9, so the landscape section still shows the old cramped panel. |
| `landscape-and-2560-after.png` | 844×390 landscape section after L9 (footer hidden, taller panel), and 2560×1440 after L7 (capped, centred panel and capped print). |

At 1280×800 and 1440×900 nothing changed: those views remain pixel-identical to the prototype (`docs/parity/M1/`).
