# 9. Document and govern: keep it from drifting

A stylesheet starts drifting the day after it ships. Someone needs a slightly different blue for one banner. An AI tool invents a shadow. A contractor copies a component and changes the padding. Governance is the small set of habits that stops this without slowing anyone down.

## 1. A reference page people can see

If people can't see a pattern, they rebuild it slightly differently. Keep one page that shows:

- **Principles** (step 2), at the top.
- **Tokens, rendered from the CSS itself.** If a value on the page could disagree with the stylesheet, eventually it will.
- **Every component, live,** in every state. Screenshots go stale; live components can't.
- **One usage line per pattern:** when to use it, and the class.
- **Sample data, labelled.** Never invent results that look real.

This repo's pages are a starting template: `builder.html` for tokens, `interactions.html` for patterns.

## 2. A lint rule that says no

People forget rules; linters don't. The included `.stylelintrc.json` rejects, anywhere outside `css/tokens.css`:

- hex colours, named colours, and `rgb()`, `hsl()` or `oklch()`;
- font families that aren't `var(--ds-font-*)`;
- font sizes in px (use a type token or rem);
- hard-coded transition durations (use a motion token).

```bash
npm install
npm run lint
```

Run it in CI on every pull request. When it fails, the fix is either "use the token" or "we need a new token", and the second one is a conversation worth having.

## 3. Adding a token is a decision, not a fix

When someone needs a value that isn't in the system:

1. Check whether an existing token is close enough. It usually is.
2. If not, add it to `tokens.css` with a comment saying what it's for.
3. Add it to the reference page.
4. Note it in the changelog.

Never add a token for one screen. If only one place needs it, it's a one-off, and a one-off can live in that component's private variables.

## 4. Version it

Treat the stylesheet like a library:

- **Patch** (1.0.1): a fix that changes nothing on purpose, such as a contrast correction.
- **Minor** (1.1.0): a new token, component or interaction.
- **Major** (2.0.0): a renamed or removed token. Anything that breaks existing pages.

Keep a `CHANGELOG.md` with one line per change. When people can see what changed, they trust updating.

## 5. Keep AI tools inside the system

AI tools are now the fastest-growing source of drift. Give them the stylesheet and this instruction every time:

```
Build this using only the attached stylesheet.

- Use only classes from base.css and interactions.css, and only var(--ds-*) tokens from tokens.css.
- Don't add colours, fonts, font sizes, shadows, radii or durations. If something is missing, tell me which token you'd add.
- Colour means state: use ok, warn and bad only for status.
- Use an interaction from interactions.css only where its "use when" applies, and nowhere else.
- Every control needs hover, focus, disabled and loading states.
- Check text contrast is at least 4.5:1 in light and dark.
```

Then run the lint over what it produced. This combination removes most of the generated look: random gradients, five shades of the same blue, and a fade on everything.

## 6. Audit again

Run `tools/audit.js` again a month after launch and compare it with the first audit. The number of colours, sizes and spacing values should have dropped, and stayed down. If they're creeping back up, find out which pages are drifting and why.

## Checklist

- [ ] Reference page with principles, live tokens and every component
- [ ] Lint running in CI
- [ ] A process for adding tokens
- [ ] Version number and changelog
- [ ] AI instruction saved where your team will use it
- [ ] Re-audit scheduled
