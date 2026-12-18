# 2. Principles: rules that settle arguments

A design principle is only useful if it decides something. "Clean and modern" decides nothing, because every option is clean and modern to the person proposing it. "Colour means state" decides a lot: it rules out a green "New" badge, a red decorative stripe, and an amber chart series.

Write three to five. More than that and nobody remembers them.

## How to write one

A good principle has three parts:

1. **The rule**, short enough to say in a design review.
2. **What it forbids**, because that's where it does its work.
3. **How to check it**, so it isn't a matter of taste.

## Examples to adapt

| Principle | Forbids | Check |
|---|---|---|
| Colour means state | Green, amber or red used for decoration or branding | Every use of `--ds-ok`, `--ds-warn` and `--ds-bad` maps to a status |
| One accent | A second brand colour competing for attention | Only `--ds-accent` marks primary actions and links |
| Light first, dark derived | Components styled twice for two themes | No component has a `[data-theme=dark]` rule |
| Motion answers, explains or directs | Decorative animation | Every animation is in the catalogue with a "use when" |
| Nothing important hides behind hover | Actions or information only visible on hover | Everything works on touch and keyboard |
| Numbers line up | Proportional digits in tables and metrics | `font-variant-numeric: tabular-nums` wherever numbers change or compare |
| Sample data is labelled | Made-up figures that look real | Every mock-up with invented numbers says so |

## Where principles come from

- **The audit.** If it found six reds, one principle is probably about what red is for.
- **Your product.** A monitoring tool needs "colour means state" far more than a blog does.
- **Your arguments.** Any debate your team has had twice deserves a principle so it doesn't happen a third time.

## Put them where people will see them

Principles that live in a slide deck get forgotten. Put them:

- at the top of your reference page (step 9);
- in the AI instruction you give to code and design tools (step 9);
- in the lint config, where a rule can be enforced by a machine.

## Checklist

- [ ] Three to five principles
- [ ] Each one names what it forbids
- [ ] Each one has a check
- [ ] They appear on the reference page and in the AI instruction
