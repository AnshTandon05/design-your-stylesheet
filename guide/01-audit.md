# 1. Audit: measure before you design

You can't decide what your stylesheet should be until you know what it already is. Most sites have never been designed as a system; they've been built page by page. The result is usually 20 or more greys, a dozen font sizes, and spacing values nobody chose.

The audit turns that into numbers.

## Run it

1. Open a page of your site in Chrome, Edge or Firefox.
2. Open the console: right-click → Inspect → Console.
3. Paste the contents of [`tools/audit.js`](../tools/audit.js) and press Enter.

You'll get a summary table and a section for each kind of value: text colours, backgrounds, borders, font families, sizes, weights, line heights, spacing, radii, shadows and durations. Each is sorted by how often it's used. The full result is copied to your clipboard as JSON.

Run it on three or four page types: home, a content page, a form and a dashboard if you have one. A value that appears on only one page type is a local decision; one that appears everywhere is your system.

## Read it

| What you see | What it means | What to do |
|---|---|---|
| A value used hundreds of times | Your real system | Keep it. It becomes a token. |
| A value used once or twice | An accident or a one-off | Replace it with the nearest common value |
| Two colours flagged as near-duplicates | One decision made twice | Pick one |
| Font sizes like 13, 13.5, 14, 14.4 | No scale | Choose a ratio in step 4 and snap to it |
| Spacing like 10, 12, 14, 15, 18, 20 | No grid | Snap to a 4px scale in step 5 |
| Durations like 0.2s, 0.25s, 0.3s, 300ms | Motion added by hand | Five tokens in step 6 |

## How many is right?

These are the ranges the script compares against. They're guidance, not law.

| Kind | A system needs |
|---|---|
| Text colours | 4–8, counting status colours |
| Background colours | 3–8 |
| Font families | 1–3 |
| Font sizes | 6–9 |
| Font weights | 2–4 |
| Spacing values | 6–10 |
| Corner radii | 3–5 |
| Shadows | 2–4 |
| Durations | 4–6 |

## Write down what you keep

End the audit with a short list:

- **Keep:** the values that are clearly the system (your brand colour, the body size, the main radius).
- **Merge:** near-duplicates, and which one wins.
- **Drop:** the one-offs.
- **Missing:** decisions nobody made yet, such as there being no warning colour or no dark mode.

That list is the brief for steps 3 to 6.

## Checklist

- [ ] Audited at least three page types
- [ ] Listed the values to keep, merge and drop
- [ ] Noted what's missing
- [ ] Saved the JSON output so you can compare after the rebuild
