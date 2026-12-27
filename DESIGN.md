# Sawab P Siddiq: portfolio design system

Feeling: light, soft, precise. A calm white page, one living pearl character, everything else made of the same material. Light comes first; dark is the same room in the evening (see Dark). Use token names, never raw values.

## Color

White stays the main colour. The sphere is the only strongly blue-violet thing on the page: everything else together stays under 10% of a screen.

| Token | Value | Use |
|---|---|---|
| `white` | #FFFFFF | page |
| `pearl` | #FAF7F2 | panels and tiles |
| `sand` | #ECE4D9 | dividers, edges (decoration only) |
| `line` | #8C8074 | control borders |
| `ink` | #2B2522 | headings, eyes, text icons, focus ring |
| `ink-soft` | #655B54 | body text |
| `action` | #B94A2C | primary button with white text, link underlines |
| `action-hover` | #97391F | hover and pressed |
| `coral` | #F4896B | lead accent |
| `butter` | #F7CF6B | accent |
| `sage` | #8DBF9A | accent, also "done" |
| `rose` | #F0A9B4 | accent |
| `sky` | #BFE0EA | map water and tiny details only |
| `error` | #A32035 | errors |

Small symbols on pearl tiles use darker versions so they stay readable: `coral-glyph` #D9603F, `butter-glyph` #B07A12, `sage-glyph` #4C8A5E, `rose-glyph` #CB5C74. The message symbol uses `ink-soft`.

Accents go on objects only, never on text, with at most two leading in a section. No gradient text or gradient buttons.

Section leads: opening pearl and coral, AIVA sage, WizHire AI butter and rose, Healthcare Network Finder AI a cream paper map with sage and a coral pin, ClaimCPU coral and sage, agent butter and coral, smaller projects pearl and butter, tools pearl, browser automation sage and butter, together rose and butter, work history butter and coral, skills one accent for each group, about all, contact coral. Company logos keep their own colours.

The sphere keeps its own colours: 75% aurora, 25% pearl (`MIX` in the code). Lights and surroundings are warm and neutral.

## Dark

The same room in the evening: warm, near-black brown, never navy or purple, no neon and no glowing outlines. Only the pearl and its aura are blue-violet, and only they give off light. Panels stand out by tone, not by shadow.

| Role | Light | Dark | Use |
|---|---|---|---|
| `page` | #FFFFFF | #1A1614 | page and the 3D background |
| `pearl` | #FAF7F2 | #26201C | panels |
| `card` | #FFFFFF | #342C27 | raised cards |
| `sand` | #ECE4D9 | #3B332D | dividers (decoration only) |
| `line` | #8C8074 | #8C8074 | control borders |
| `ink` | #2B2522 | #F6F0E8 | headings, icons, focus ring |
| `ink-soft` | #655B54 | #C6BAAE | body text |
| `action` | #B94A2C | #B94A2C | primary button, always with white text |
| `action-hover` | #97391F | #C25133 | hover and pressed |
| `link` | #B94A2C | #E8785A | link underlines |
| `badge` / `on-badge` | #2B2522 / #FFFFFF | #F6F0E8 / #1A1614 | tool name tag |
| `error` | #A32035 | #F2A7B0 | errors |

- Body text at least 4.5:1, controls and glyphs at least 3:1, on every surface they stand on.
- A first visit is light, whatever the device says. That is one word: `FIRST_VISIT` in `lib/mode.ts`. After that the visitor's own choice is kept.
- `data-mode="dark"` on `<html>` switches the page; light adds nothing. `--night` runs from 0 to 1 in 0.6s and the scene reads it, so page and objects change together. Reduced motion: at once.
- Objects keep their own fixed colours (`scene/helpers.js`); only the light changes (`scene/night.js`). A material that ignores the lights needs `dim()`. Nothing may shine but the pearl.
- Objects stand in a soft warm pool on the floor, with their shadow inside it.
- The stills in `public/still` and the pictures in `public/topics` have a dark copy. Take them again when the look of the scene changes.

## Type

Nunito only (variable, Google Fonts), fallback `ui-rounded, "SF Pro Rounded", system-ui, sans-serif`. Sentence case.

| Token | Phone / desktop | Line height | Weight |
|---|---|---|---|
| `display` | 34 / 68 | 1.05 | 800 |
| `h1` | 32 / 52 | 1.1 | 800 |
| `h2` | 24 / 32 | 1.2 | 700 |
| `h3` | 19 / 22 | 1.3 | 700 |
| `lead` | 18 / 21 | 1.5 | 500 |
| `body` | 16 / 17 | 1.6 | 500 |
| `small` | 14 / 15 | 1.45 | 600 |

Letter spacing -0.02em on display and h1 only. Lines up to 62 characters. Headlines balanced, at most three lines on a phone. Sizes between phone and desktop scale with the window.

## Space

4, 8, 12, 16, 24, 32, 48, 64, 96. Content 1200 wide. Side margin 20 on phones, 6% above 900px. Text and 3D zones never overlap, at least 16 apart. Headline to text 12, text to buttons 24.

- Phones: words and object are one group. The words start 40 below the menu (92 from the top, 84 on screens under 700 high). The object stands 40 below their last line (32 under 700), wherever that is, at most 42% of the height, and at least 8% stays free under it. Long lists fade out above an object of 19%, an opened project above one of 26%. Between the last word of a section and the first of the next: 38% of the height, at most 230, so there is always something to read. The numbers are in the phone block of `app/home.css` and at the top of `scene/stage.js`.
- One scale inside every section on phones: label 4, headline to text 12, text to buttons 24 (16 under 700), links and notes 8.
- Tools on phones: six at first, then the view pulls back with the scroll until all 66 are there, 60% of the height at most. A tool's name stands below all the tiles.
- Changes between sections: the old picture stays until the new one is there. What lies on the body (steps, map, board, window) rides along with it (`ride` in `scene/morph.js`), so no bare board ever travels, and nothing shrinks to a speck in open space: small things go into or behind something, or become part of the next shape. The tools close up into an even grid, turn over one by one into the browser window, and eight stay in it as small icons. On phones there is always a line of text on screen; the tools' heading stays until the next one is there.
- One pearl: only one sphere on a page has the pearl's colours, glow and aura. Everybody else is matte, in one plain colour, and wears clothes (`plainOf` in `scene/orb.js`).

## Shape

Radius 12 controls, 20 panels and tiles, full for choice pills. One shadow: `0 10px 30px rgb(92 62 40 / .12)`; 3D contact shadows in the same tint. 3D material: satin pearl, soft highlight, fine lit rim, no mirror reflections, no visible insides.

## Components

- Primary button: `action`, white text, 52 tall, radius 12, weight 700, hover `action-hover`, one per screen.
- Secondary: `ink` text with a 2px `action` underline.
- Choice pill: white, 1.5px `line` border, 44 tall; selected `ink` fill, white text.
- Focus: 3px `ink` ring, 3px offset.
- Disabled: `sand` fill, `ink-soft` text.
- App tile: pearl squircle with one raised glyph in an accent colour, darkened enough to read at 3:1.
- Icons: one rounded, filled family matching Nunito's round ends.

## Motion

Everything moves as if it has weight, with damped springs; one feel for all objects: soft, quick to respond, settles without bouncing on. Continuous flows keep one steady speed. One big transformation per section, then rest. Reduced motion: composed stills, no physics.

## Voice

Plain, short, the reader's problem first. "I" for Sawab, "we" with the reader, "my team and I" only near the end.

## Adjusted after seeing it on the page

- `display` on phones is 34, not 38. At 38 the opening headline breaks into three lines and squeezes the sphere; at 34 it stays on two.
- The check mark on the `sage` tile is `ink`, not white. White on sage is too faint to read.

## Company logos

Each tile shows the company's current logo, from its own files and in its own colours, on pearl, with clear space around it. Never redraw, recolour or stretch a logo. If no current file can be had, show the plain name in Nunito 800, ink. Always keep the line "Logos belong to their owners." and never suggest a partnership. Checked on 27 December 2026.
