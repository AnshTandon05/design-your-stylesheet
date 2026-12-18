# 5. Space, shape and depth

## Space: one scale on a 4px base

```
4 · 8 · 12 · 16 · 24 · 32 · 48 · 72
```

Pick from the list. If a design asks for 20px, it almost always wants 16 or 24. The audit (step 1) will show how far the current site is from a scale; snapping to one is usually the biggest single improvement to how "designed" a site looks.

**Density** scales the whole list: compact (×0.875) for data-heavy tools, airy (×1.125) for pages people read. The builder applies this for you.

### How to use the scale

| Gap | Use |
|---|---|
| 4–8 | Inside a component: icon to label, label to field |
| 12–16 | Between related items: rows in a list, fields in a form |
| 24–32 | Between groups: card padding, sections of a form |
| 48–72 | Between sections of a page |

The rule underneath it: **things that belong together sit closer together than things that don't.** If spacing is consistent, people read the structure without any borders.

### Layout

- Content up to about 1240px wide, with at least 16px of gutter on a phone.
- Use `minmax(0, 1fr)` grid tracks so long words and numbers can't push the page wider than the screen.
- Design at 390px wide as well as on desktop. Most pages are read on a phone.

## Shape: one radius family

Corner radius sets the personality faster than almost anything else:

| Family | sm · md · lg · xl | Reads as |
|---|---|---|
| Sharp | 2 · 4 · 6 · 8 | Precise, technical |
| Soft | 6 · 10 · 14 · 20 | Balanced, modern |
| Round | 8 · 14 · 20 · 28 | Friendly, consumer |

Use **md** for controls (buttons, inputs), **lg** for cards, **xl** for large panels and dialogs, and **full** for pills and avatars. A nested element should have a smaller radius than its container: inner radius = outer radius minus the padding between them.

Mixed corner styles look accidental. Pick one family.

## Depth: shadows mean height

Three shadows are enough:

| Token | Means | Use |
|---|---|---|
| `shadow-sm` | Resting on the page | Buttons, pills |
| `shadow-md` | Lifted | Hovered cards, toasts |
| `shadow-lg` | Floating above everything | Menus, dialogs, popovers |

Elevation should mean something: the higher an element, the more temporary it is. A dropdown floats because it will close. A card doesn't need a big shadow, because it isn't going anywhere; a border usually does the job better.

In dark mode, shadows need more opacity. A shadow at 8% black disappears on a near-black page.

## Borders

One border colour (`--ds-line`), one width (1px). Use a border or a shadow to separate a surface, rarely both.

## Checklist

- [ ] Every gap comes from the scale
- [ ] Related items are closer than unrelated ones
- [ ] One radius family; nested radii get smaller
- [ ] Three shadows, each with a meaning
- [ ] Nothing widens the page at 390px
