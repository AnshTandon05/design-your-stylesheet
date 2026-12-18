# 4. Type: two families, one scale

## Choose families by job

| Job | What to look for |
|---|---|
| Headings (display) | Character. It sets the tone in the first second. |
| Body | Readability at 16px for long stretches. Open shapes, clear numerals. |
| Mono | Only for numbers that line up, IDs, timestamps and code. |

Use two families at most. One family in two weights is often enough. Every extra family is another thing to load, and another way for pages to drift apart.

The builder offers five starting pairs:

| Pair | Reads as |
|---|---|
| Inter Tight + Inter | Neutral, dense: products and dashboards |
| Space Grotesk + Inter | Engineered character, plain body |
| Fraunces + Inter | Editorial: long reads and stories |
| Plus Jakarta Sans | Friendly and round, one family |
| IBM Plex Sans + Plex Mono | Sober and trustworthy |

## Pick one ratio

A type scale is a base size multiplied by a ratio, again and again. Pick one ratio and every size follows from it.

| Ratio | Suits | From a 16px base |
|---|---|---|
| 1.2 | Dense tools | 11 · 13 · 16 · 19 · 23 · 28 · 33 |
| 1.25 | Most products | 10 · 13 · 16 · 20 · 25 · 31 · 39 |
| 1.333 | Marketing, big headlines | 9 · 12 · 16 · 21 · 28 · 38 · 51 |

Seven sizes (xs to 3xl) cover almost everything. If a design needs an eighth, it usually needs a different weight instead.

Let only the top two sizes scale with the screen, using `clamp()`. Body text stays fixed: readers don't want it changing as the window moves.

## Rules

- **Body at 16px or more.** Use 15 only in dense tools; 17 suits long reading.
- **Nothing below 12px**, including labels and metadata.
- **Line length under 70 characters.** Set `max-width: 68ch` on paragraphs.
- **Line height:** 1.5–1.6 for body, 1.05–1.2 for headings.
- **Tabular numbers** (`font-variant-numeric: tabular-nums`) anywhere numbers change or line up in columns.
- **Sentence case** for headings, labels and buttons. All-caps tracking tricks age badly and are harder to read.
- **Two or three weights:** regular for body, semibold for emphasis and headings, bold only if headings need it.

## Checklist

- [ ] Two families at most, plus a mono if you show data or code
- [ ] One ratio, seven sizes
- [ ] Body 16px or more, nothing under 12px
- [ ] Paragraphs capped at about 70 characters
- [ ] Tabular numbers in tables and metrics
