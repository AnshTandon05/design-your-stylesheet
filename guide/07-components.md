# 7. Components: every state, from tokens only

A component is finished when every state is designed, not when the default looks good. Most "it looks off" bugs are states nobody drew: the disabled button that looks clickable, the input with no error style, the card that jumps when its content loads.

## Rule 1: components read roles only

```css
/* Good: reads roles */
.ds-btn--primary { background: var(--ds-accent); color: var(--ds-accent-ink); }

/* Bad: reads a ramp or a raw value */
.ds-btn--primary { background: var(--ds-brand-600); color: #fff; }
```

The lint config enforces this for colours, fonts, font sizes and durations.

## Rule 2: design the whole state matrix

Every interactive component needs all of these:

| State | What it tells people | Typical treatment |
|---|---|---|
| Default | It's here and you can use it | Base style |
| Hover | It responds to the pointer | Border or background shift, `dur-fast` |
| Active (pressed) | Your press registered | `scale(0.97)`, `dur-instant` |
| Focus (keyboard) | This is where you are | The `--ds-ring` shadow, keyboard only (`:focus-visible`) |
| Disabled | Not available right now, and why | 45% opacity, no pointer, and a reason nearby |
| Loading | Working on it | Button to progress, or a skeleton for content |
| Error | Something's wrong, and how to fix it | `--ds-bad` border and a message under the field |
| Success | It worked | Pulse to confirm, or a toast |
| Empty | Nothing here yet, and what to do | A line of help and the first action |

Copy the table into your reference page and tick off each component.

## Rule 3: one way to do each thing

Before adding a component, check that nothing existing does the job. Two button styles that differ by 2px of padding are worse than one, because people will pick at random.

## Naming

Prefix everything (`ds-` in this kit) so your classes never collide with a framework's.

```
.ds-btn              component
.ds-btn--primary     variant
.ds-btn.is-busy      state, set by JS
.ds-btn > span       part
```

Use `--_name` (with an underscore) for private variables a component sets for itself, such as `--_bg` in `.ds-btn`. Variants change the private variables instead of re-declaring every property:

```css
.ds-btn { --_bg: var(--ds-surface); background: var(--_bg); }
.ds-btn--primary { --_bg: var(--ds-accent); }
```

## Sizing

- Every control is at least **44 × 44px** (Fitts's law). Use `.ds-hit` to grow a small icon's hit area without growing the icon.
- Inputs use **16px text**, or iOS zooms the page when they're focused.
- Use `min-height`, not `height`, so text can wrap without overflowing.

## Accessibility is part of the component

- **Native elements first:** `<button>`, `<details>`, `<input type="range">`. They come with keyboard support for free.
- **ARIA only to fill gaps:** `role="switch"` and `aria-checked` on a toggle, `aria-expanded` on a disclosure, `aria-live` on toasts.
- **Never remove a focus style without replacing it.** Keyboard users need to see where they are.
- **Colour is never the only signal.** Error fields get a message as well as a red border; status pills carry a word as well as a colour.

## What's in `base.css`

Buttons (default, primary, quiet, block), cards, inputs, status pills, the metadata label, the focus ring and a screen-reader-only helper. Extend it with your own components using the same rules.

## Checklist

- [ ] No raw colours, fonts, sizes or durations in component CSS
- [ ] Every state in the matrix is designed
- [ ] Every control is at least 44px
- [ ] Keyboard and screen reader checked
- [ ] Each component appears on the reference page with a usage line
