# Moonie English design system (v0)

Original visual identity for Moonie English. The feel is a playful, game-like learning app
(flat saturated colors, chunky 3D buttons, instant feedback, a reacting mascot), but the palette,
type and mascot are Moonie's own. Do not reuse other brands' mascots, logos, fonts or exact palettes.

## Palette: "Đêm trăng và heo hồng"

| Token | Color | Shade (3D bottom edge) | Use |
| --- | --- | --- | --- |
| `--brand-600` (pig) | #D93D78 | #8F244D | Primary buttons, mascot, progress |
| `--night` | #3D3A8C | #2A2766 | Header mark, map, IELTS track, grammar |
| `--moon` / `--sun` | #FFC23D | #E09A00 | Streak, rewards (dark text #5A3D00) |
| `--teal` (mint) | #0F8F6F | #0A6B53 | Correct, done, reading |
| `--error-btn` (tomato) | #D9452B | #A8321E | Wrong, warnings (always with text) |
| `--sky` | #1F86D1 | #17649C | Listening, speaking, info |
| `--tangerine` | #E07A16 | #A95A0C | Writing / cloze |
| background / ink | #FFF9F4 / #2B2340 | | Warm page, main text; secondary #6E6680 |

Skill colors: vocab pink, grammar night, cloze/writing orange, reading mint, listening/speaking sky, review moon.
White text on colored buttons only at bold 16px or larger.

## Type, shape, motion

- Nunito (Vietnamese support), headings 800–900, body 600, minimum 16px for reading text.
- Radius 16px cards, 14px buttons; buttons carry a 4px bottom edge in the shade color and sink 4px when pressed. Spacing on a 4px grid.
- Motion 150–300ms: bounce on correct, small shake on wrong, confetti on lesson complete. Respect `prefers-reduced-motion`.

## Mascot: heo Lém

Cheeky chubby piglet ("láu lém"): coral-pink body, one ear up and one folded, golden crescent birthmark on
the left cheek, question-mark curly tail, navy scarf with small stars; signature expressions are a raised
eyebrow, a wink and a side-eye. `scripts/build-mascot.mjs` draws placeholder SVG poses
(`src/mascot/lem-*.svg`: welcome, study, correct, try-again, rest, listening) until the generated artwork
from the asset backlog replaces them.

## Rewards

Blind bags and scratch cards (original designs) reveal a food reward; bag tier follows task difficulty
(bronze card, silver, gold, diamond bag). Rewards enter a parent-approved "owed rewards" ledger.
