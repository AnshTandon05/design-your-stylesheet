# 8. Interactions: the details people feel

Generated interfaces fade everything in at the same speed and animate nothing on interaction. The interactions in this kit are the ones that are easy to leave out and quick to notice when they're missing. All 40 are live on [interactions.html](../interactions.html).

**Pick the ones your product needs, not all of them.** A system with 12 interactions people actually use beats one with 40 that nobody remembers. Delete the rest from `css/interactions.css`.

Legend: **CSS** works with classes alone. **JS** needs `js/interactions.js` and a single `DS.init()` call.

## Feedback

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Pulse to confirm | A save or submit has no other visible result | The page navigates away anyway | JS: `.ds-pulse` + `data-ds="pulse"` |
| Crossfade icons with blur | An icon flips between two states (copy → copied) | The two icons mean unrelated things | CSS: `.ds-swap`; JS: `data-ds="swap"` |
| Checkmark draw | A task or upload completes | Routine saves (too much ceremony) | CSS: `.ds-check.is-drawn` |
| Toast stack | Background jobs finish while people keep working | The message needs a decision; use a dialog | JS: `DS.toast(stack, text)` |
| Live dot | Something is live right now | Decoration. One per area. | CSS: `.ds-live` |
| Optimistic update | A toggle (save, star, follow) can be undone if the server fails | Payments, deletes, anything that can't be quietly undone | JS: `data-ds="optimistic"` |
| Skeleton handoff | A load takes longer than 400ms | Loads under 400ms (it only adds flicker) | CSS: `.ds-handoff`; JS: `DS.handoff(el)` |
| Button to progress | A job started by a button takes a few seconds | Instant actions | JS: `DS.progress(btn, promise)` |
| Liquid heart | The one emotional action on a screen (like, favourite) | Functional toggles | JS: `data-ds="heart"` |

## Controls

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Toggle squash | On/off settings that apply immediately | Settings saved later with a form button; use a checkbox | CSS: `.ds-toggle[role=switch]` |
| Hold to confirm | Destructive actions that would otherwise need an "are you sure?" | Anything people do often, or that's easy to undo | JS: `.ds-hold` |
| Magnetic button | The single main call to action on a marketing page | Product UI, touch screens, more than one per page | JS: `.ds-magnet` |
| Tap pill glide | Two to five mutually exclusive views (day, week, month) | More than five options; use a select | JS: `.ds-segment` |
| Search expand | Search is useful but not the main task of the page | Search-led pages; show the full field | JS: `.ds-search` |
| Velocity tilt | Sliders where the value matters (volume, price range) | Dense forms with many sliders | JS: `.ds-tilt` |

## Transitions

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Expand the same element | Details belong to the card they're about | The detail is a whole new page | CSS: `.ds-expand[data-open]`; JS: `data-ds="expand"` |
| Reveal with masks | Images or media load in | Text: it makes reading wait | CSS: `.ds-reveal.is-in` |
| Stage the focus | One item is selected, previewed or explained | Several items need comparing side by side | CSS: `.ds-stage` + `.is-focus` |
| Dark mode wipe | Switching theme | Any other toggle | JS: `DS.wipe(box, e)` or `DS.wipePage(e)` |
| Carousel depth | Browsing a small set of visual items | More than about 10 items, or text-heavy cards | JS: `.ds-carousel` |
| Delete collapse | Removing an item from a list | Bulk deletes; collapse them all at once instead | CSS: `.ds-collapse.is-gone` |

## Direct manipulation

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Rubber band past the edge | Scrollers and draggable strips hit their limit | Vertical page scroll (the browser already does it) | JS: `[data-ds-band]` |
| Drag lift | Reordering a short list | Lists longer than a screen; add "move to" buttons | JS: `.ds-sortable` |
| Swipe actions | Rows with two or three quick actions, mostly on touch | The actions are the main task; show them | JS: `.ds-swipe` |
| Avatar fan-out | Showing who's on something in little space | More than about six people; show "+n" | CSS: `.ds-avatars` |
| Hover lift | A whole card is a link | The card isn't clickable | CSS: `.ds-lift` |
| Row nudge | List rows that navigate | Rows with inline controls | CSS: `.ds-nudge` |

## Data and numbers

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Number odometer | A live total changes while someone watches | Numbers that don't change on screen | JS: `DS.odometer(el, n)` |
| Text decode | Short status lines and reveals | Body copy, or anything people need to read fast | JS: `DS.decode(el, text)` |
| Bar fill | Comparing a few values | Dense dashboards (it delays reading) | CSS: `.ds-bar` + `--v` |
| Count-up | One headline proof number per page | Every number on the page | JS: `.ds-count[data-to]` |
| Flow lines | Showing which way data or work moves | Static relationships | CSS: `.ds-flow` |
| Marquee | A light stream of updates | Anything people must read in full | CSS: `.ds-marquee` |

## Navigation and disclosure

| Interaction | Use when | Avoid when | Hook |
|---|---|---|---|
| Dropdown reveal | Site navigation menus | Menus used dozens of times a minute; make them instant | CSS: `.ds-menu` |
| Origin-aware menu | Action menus opened from a button (⋯) | Navigation menus | JS: `.ds-omenu` |
| Accordion | FAQs, settings groups | Content most people need; show it open | CSS: `details.ds-accordion` |
| Accent tabs | Categories that each have their own colour | Tabs that aren't categories | JS: `.ds-tabs` + `data-accent` |

## UX laws

| Law | The rule to check |
|---|---|
| Fitts's law | Main actions at least 44 × 44px, close to where the hand already is. `.ds-hit` grows small hit areas. |
| Hick's law | Three to five visible choices; the rest behind "More". `.ds-more-list` + `data-ds="more"`. |
| Doherty threshold | Respond in under 100ms and finish in under 400ms; otherwise show progress. |

## Keyboard and screen readers

- **Toggle:** a real `<button role="switch">`, so Space and Enter work.
- **Hold to confirm:** hold Space or Enter.
- **Tap pill glide, accent tabs:** arrow keys move between options.
- **Drag lift:** Space picks up, the arrow keys move, Space drops. Moves are announced.
- **Swipe actions:** the ⋯ button opens the same actions.
- **Origin-aware menu:** the arrow keys move, Escape closes and returns focus.
- **Search expand:** focus lands in the field; Escape closes it.
- **Odometer and decode:** `aria-label` always holds the final value, so screen readers never hear the scramble.

## Reduced motion

Every duration token drops to 1ms under `prefers-reduced-motion: reduce`, and every JS interaction jumps straight to its end state. Nothing stops working; it just stops moving. The magnetic button and velocity tilt turn off entirely.
