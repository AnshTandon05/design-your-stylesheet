# 6. Motion: every animation needs a reason

Motion in an interface does one of three jobs:

1. **Answer**: confirm that an action worked (pulse, checkmark, toast).
2. **Explain**: show where something came from or went (expand in place, delete collapse, theme wipe).
3. **Direct**: point the eye at the one thing that matters (count-up, stage the focus).

If an animation does none of these, cut it.

## Motion tokens

All durations and easings live in `tokens.css`. No component types its own `300ms ease`, and the lint config (step 9) rejects one that does. The builder's motion setting (calm, standard or snappy) scales every duration at once.

| Token | Value | Use for |
|---|---|---|
| `--ds-dur-instant` | 90ms | Press, toggle, colour change |
| `--ds-dur-fast` | 160ms | Hover, small state changes, dropdowns |
| `--ds-dur-base` | 240ms | Enter, exit, expand, tab change |
| `--ds-dur-slow` | 400ms | Large surfaces, reveals, confirmations |
| `--ds-dur-story` | 900ms | Numbers and bars that tell a story |
| `--ds-stagger` | 25ms | Delay between items in a group (avatars, list rows) |
| `--ds-hold` | 1200ms | How long a hold-to-confirm takes |

| Easing | Use for |
|---|---|
| `--ds-ease-out` | Things arriving (most UI) |
| `--ds-ease-in` | Things leaving |
| `--ds-ease-in-out` | Things moving from one place to another |
| `--ds-ease-spring` | A small overshoot for physical feedback. Use sparingly. |

## Rules

- **Respond under 100ms, finish under 400ms.** Anything slower than 400ms that the user waits on needs a skeleton or progress, not a longer animation.
- **Animate transform and opacity.** They're cheap. Avoid animating width, height, top and left on large elements; for height, use the `grid-template-rows: 0fr → 1fr` trick in this kit.
- **Exit faster than you enter.** People wait for things to arrive, not to leave.
- **One moving number per view.** A page of count-ups is noise.
- **Ambient motion is rare.** The live dot, flow lines and the marquee loop forever, so use them only where something is genuinely live or flowing.
- **Reduced motion is not optional.** The kit sets every duration to 1ms under `prefers-reduced-motion: reduce`, and every JS animation jumps to its end state. Nothing is lost except the movement.

## Choosing a duration

Bigger things move slower. A checkbox tick can be instant; a sheet sliding over half the screen needs the slow token. Distance matters too: a menu dropping 6px needs less time than a panel crossing the screen.

## Where AI-generated UI usually falls short

Generated interfaces tend to fade everything in at the same speed and animate nothing on interaction. The interactions in this kit are the ones that are easy to leave out and quick to notice when they're missing: the button that confirms itself, the list that makes room, the row that collapses instead of vanishing.
