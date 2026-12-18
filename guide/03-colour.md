# 3. Colour: ramps, then roles

Colour is where most stylesheets go wrong first, because it's the easiest thing to add by hand. The fix is two layers.

| Layer | Example | Who uses it |
|---|---|---|
| Ramps | `--ds-brand-600`, `--ds-gray-200` | Only the role layer |
| Roles | `--ds-accent`, `--ds-ink-2`, `--ds-surface` | Every component |

Components never read a ramp directly. That one rule is what makes dark mode, rebrands and accessibility fixes a one-file change.

The [builder](../builder.html) does everything in this chapter for you. Read on to know why it makes the choices it does.

## Step 1: make ramps in OKLCH

A ramp is one hue at ten lightness steps (50 to 900). Make it in **OKLCH**, not HSL. HSL's "50% lightness" yellow is far brighter than its "50% lightness" blue, so HSL ramps look uneven. OKLCH lightness matches what the eye sees, so step 500 of every hue looks equally heavy.

The builder uses these lightness stops: 0.97, 0.93, 0.87, 0.78, 0.69, 0.60, 0.52, 0.44, 0.36, 0.28. It pulls chroma down where a colour can't exist on screen.

You need two ramps: your **brand** and a **neutral**. The neutral is a grey with a hint of temperature:

- **Cool** (a touch of blue) reads technical.
- **Pure** (no hue) reads clinical.
- **Warm** (a touch of yellow) reads human.
- **Brand-tinted** makes the whole palette feel like one family.

## Step 2: name roles by job, not by hue

Call it `--ds-accent`, not `--ds-blue`. When the brand moves from blue to green, `--ds-blue: green` is a lie you'll live with forever.

| Role | Job |
|---|---|
| `bg` | The page behind everything |
| `surface`, `surface-2` | Cards, and sunken areas inside them |
| `line` | Dividers and borders |
| `ink`, `ink-2`, `ink-3` | Primary text, secondary text, metadata |
| `accent`, `accent-ink` | The brand colour, and the text that sits on it |
| `ok`, `warn`, `bad` | Status, and nothing else |
| `on-color` | Text and marks on saturated fills |

## Step 3: contrast is part of the token

Check every text role against every surface it sits on, at **4.5:1** for normal text (WCAG AA):

- body, secondary and metadata text on surface and surface-2;
- accent text on surface, and accent-ink on accent;
- status text on surface and inside its own tinted pill.

If a pairing fails, move the colour's **lightness** and keep its hue and chroma. Your brand colour still looks like your brand, just darker or lighter. The builder does this automatically and tells you when it has. Yellow, orange and light green brands almost always need darkening for text in light mode.

Metadata (`ink-3`) needs 4.5:1 as much as body text does. It's small, which makes contrast matter more, not less.

## Step 4: status colours mean status

Green, amber and red carry meaning that people learn from every other product they use. If green also decorates a "New" badge, people stop trusting green to mean "healthy".

If your brand colour is itself green, amber or red, you have two options:

- Keep the brand for the logo and illustration, and choose a different accent for the interface.
- Shift the status hue far enough from the brand that they can't be confused. The builder warns when they're within about 25°.

## Step 5: dark mode is derived

Light comes first. Dark re-points the same roles to new values in one block:

```css
[data-theme="dark"] {
  --ds-bg: #0e1015;
  --ds-ink: #eef0f4;
  --ds-accent: #8b7bff;   /* lighter, so it passes on dark surfaces */
}
```

No component gets a second style. Three things change beyond swapping light and dark:

- **The accent gets lighter**, so it still passes 4.5:1 on dark surfaces.
- **Shadows get stronger**, because a soft shadow vanishes on a dark page.
- **Status colours get lighter and slightly less saturated**, so they don't glow.

## Checklist

- [ ] Brand and neutral ramps made in OKLCH
- [ ] Components use roles only, never ramps or hex
- [ ] Every text pairing passes 4.5:1, in both themes
- [ ] Status colours are used only for status
- [ ] Dark mode is one block that re-points roles
