<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
  <img src="assets/logo.svg" alt="Design your own stylesheet" height="40">
</picture>

# Design your own stylesheet

A method for designing a CSS stylesheet from scratch: one that you, your team and your AI tools can all follow. It comes with an interactive builder that turns eight decisions into a full set of tokens, a library of 40 micro-interactions, and a lint config that stops the system drifting.

**Live site:** https://anshtandon05.github.io/design-your-stylesheet/

No framework and no build step.

## Use it in four steps

You don't need to read anything first. Open the [live site](https://anshtandon05.github.io/design-your-stylesheet/) and press **Start**. The same four-step tracker sits at the top of every page, and one Next button at the bottom always says where you go next.

| Step | What you do | Time |
|---|---|---|
| 1. Check *(optional)* | Run a small script on your current site to see which colours, fonts and spacing it really uses. It finds your brand colour for you. | 2 min |
| 2. Build | Eight choices, one per screen: brand colour, neutrals, fonts, text size, scale, corners, density, motion. Every colour is checked for readability. | 5 min |
| 3. Pick | Try the 40 interactions and press **＋ Add** on the ones you want, or add the starter set of 8. | 3 min |
| 4. Get it | Download one `stylesheet.css` with your tokens, the base styles and only the interactions you picked, plus copy-paste HTML for each. | 2 min |

Your choices are saved in your browser, so you can close the tab and come back.

The rest of this README is for people who want the method behind it.

## Why

Most stylesheets aren't designed; they pile up. Values get typed straight into components, every page adds its own grey, and motion gets added (or forgotten) one screen at a time. Run an audit on almost any site and you'll find 20+ colours, a dozen font sizes and spacing values nobody chose.

This repo is the opposite approach: decide every value once, write it down as a token, build everything from tokens, and make the wrong thing hard to do.

It grew out of running one design system across a marketing site, sales collateral and an operations console as a one-person team.

## The method

The four steps above are the short version of a nine-step method. Each step has a chapter in [`guide/`](guide/).

| Step | What you do | Tool |
|---|---|---|
| 1. Audit | Measure the colours, type, spacing and motion you already use | [`tools/audit.js`](tools/audit.js) |
| 2. Principles | Write 3–5 rules that settle arguments | [Chapter 2](guide/02-principles.md) |
| 3. Colour | Brand and neutral ramps in OKLCH, semantic roles, contrast, dark mode | [Builder](builder.html) |
| 4. Type | Two families, one ratio, a 16px floor | [Builder](builder.html) |
| 5. Space, shape, depth | A 4px scale, one radius family, three shadows | [Builder](builder.html) |
| 6. Motion | Five durations, four easings, reduced motion | [Builder](builder.html) |
| 7. Components | Every state, built from tokens only | [`css/base.css`](css/base.css) |
| 8. Interactions | Pick the details your product needs | [Interactions](interactions.html) |
| 9. Document and govern | Reference page, lint, versioning, AI instruction | [`.stylelintrc.json`](.stylelintrc.json) |

## The builder

[`builder.html`](builder.html) asks for eight decisions: brand colour, neutral temperature, type pairing, body size, type scale, corners, density and motion speed. It then:

- builds brand and neutral ramps in OKLCH, so lightness steps look even;
- maps them to semantic roles for light and dark themes;
- checks every text pairing against WCAG AA (4.5:1) and **fixes failures by adjusting lightness, keeping your hue**;
- warns when your brand colour is close enough to a status colour to be confused with it;
- previews real components in both themes;
- exports them on the [Get it](kit.html) page, inside `stylesheet.css`.

To use the builder's colour engine in your own code, `js/builder.js` also exports `tokens.json` in the W3C design tokens format (`DSBuilder.toJSON`).

## What's inside

```
index.html            Start page
check.html            Step 1: check what your site uses today
builder.html          Step 2: build your tokens, one choice per screen
interactions.html     Step 3: pick from 40 live micro-interactions
kit.html              Step 4: download one stylesheet.css
css/site.css          Styles for this site only (header, steps, next bar)
js/site.js            The shared header and next bar
js/library.js         Generated: each interaction's CSS and HTML, for kit.html
tools/build-library.py  Rebuilds js/library.js after you edit an interaction
css/tokens.css        Every decision, as variables. The only file you edit.
css/base.css          Reset, type, buttons, cards, inputs, pills, states.
css/interactions.css  The interaction library, timed from motion tokens.
js/interactions.js    Stateful interactions. No dependencies.
js/builder.js         Colour engine: OKLCH, contrast solving, export.
tools/audit.js        Paste into the console to inventory any page.
.stylelintrc.json     Rejects raw colours, fonts and durations.
guide/                Nine chapters, one per step.
assets/               Logo (light and dark), mark, social preview image.
favicon.svg           The mark, as the site icon.
```

## Quick start

The easiest way is the [Get it](kit.html) page, which writes these lines for you. By hand, using the whole kit:

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/interactions.css">
<script src="js/interactions.js"></script>
<script>DS.init();</script>

<button class="ds-btn ds-btn--primary ds-pulse" data-ds="pulse">
  <span class="ds-swap"><span>Save</span><span>Saved</span></span>
</button>
```

To lint your own CSS against the system:

```bash
npm install
npm run lint
```

If you change an interaction's CSS or its card in `interactions.html`, rebuild the data behind the Get it page:

```bash
npm run build:library
```

## The interactions

| Group | Interactions |
|---|---|
| Feedback | Pulse to confirm · Crossfade icons · Checkmark draw · Toast stack · Live dot · Optimistic update · Skeleton handoff · Button to progress · Liquid heart |
| Controls | Toggle squash · Hold to confirm · Magnetic button · Tap pill glide · Search expand · Velocity tilt |
| Transitions | Expand in place · Reveal with masks · Stage the focus · Dark mode wipe · Carousel depth · Delete collapse |
| Direct manipulation | Rubber band · Drag lift · Swipe actions · Avatar fan-out · Hover lift · Row nudge |
| Data and numbers | Odometer · Text decode · Bar fill · Count-up · Flow lines · Marquee |
| Navigation | Dropdown reveal · Origin-aware menu · Accordion · Accent tabs |
| UX laws | Fitts's law · Hick's law · Doherty threshold |

Every one reads its timing from the motion tokens, works from the keyboard, and stops moving for people who ask for less motion. When to use each one, and when not to, is in [Chapter 8](guide/08-interactions.md).

## Principles this kit follows

1. **Name colours by job, not by hue.** `--ds-accent`, not `--ds-blue`.
2. **Colour means state.** Green, amber and red are for status only.
3. **Light first, dark derived.** Dark mode re-points the same roles; no component is styled twice.
4. **Every text pairing passes 4.5:1,** in both themes.
5. **Every animation answers, explains or directs.** Otherwise it goes.
6. **Respond under 100ms, finish under 400ms.**

## Browser support

Current Chrome, Edge, Safari and Firefox. The page-level theme wipe uses the View Transitions API and falls back to an instant switch. The accordion animates its height where `interpolate-size` is supported and opens normally everywhere else.

## Credits

Several interaction ideas were inspired by short-form design videos by @theecommguy. All code here is original.

## Licence

MIT. See [LICENSE](LICENSE).
