# Changelog

## 1.1.0

- One guided path in four steps: Check, Build, Pick, Get it. The same step tracker appears on every page, and a sticky Next button shows where to go.
- Check step: copy the audit script, paste the result back, and the page finds your brand colour and carries it into the builder.
- Builder is now a wizard: one choice per screen, a review screen, and the colour ramps and contrast table tucked behind "See the details".
- Interactions page: "＋ Add to my stylesheet" on every card, a starter set of 8, and a running count.
- New Get it page: downloads one stylesheet.css with tokens, base styles and only the picked interactions, plus the HTML for each and a prompt for AI tools.
- `tools/build-library.py` generates `js/library.js` from the CSS and the cards, so the two can't drift.
- A logo: curly braces around a colour swatch. Logo files, favicon and a GitHub social preview image are in `assets/`.
- Base styles gain `.ds-row`, `.ds-row--between` and `.ds-card--tight`.

## 1.0.0

- The nine-step method, with a guide chapter for each step.
- Stylesheet builder: OKLCH ramps, semantic roles for light and dark, automatic contrast fixing, CSS and JSON export.
- Audit script for inventorying any page's styles.
- 40 micro-interactions in six groups, plus three UX laws.
- Stylelint config that rejects raw colours, fonts, font sizes and durations outside the tokens.
