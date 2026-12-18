#!/usr/bin/env python3
"""Build js/library.js, the data behind the "Get it" page (kit.html).

It reads three files you already edit by hand:
  css/base.css          always included
  css/interactions.css  split into one block per "/* Name: ... */" header
  interactions.html     each <article data-id> card gives the HTML example

and writes js/library.js, so kit.html can put together one stylesheet that
holds only the interactions a person picked. Run it after changing any of
the three:

    python3 tools/build-library.py

Needs Python 3.8+ and BeautifulSoup (pip install beautifulsoup4).
"""
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent

# Which CSS block (by the start of its header comment) belongs to which card.
# A card can use more than one block; classes it uses are added automatically.
BLOCKS = {
    "pulse": ["Pulse to confirm"],
    "crossfade": ["Icon crossfade"],
    "check": ["Checkmark draw"],
    "toast": ["Toast stack"],
    "livedot": ["Live dot"],
    "optimistic": ["Doherty threshold"],
    "handoff": ["Skeleton handoff"],
    "progress": ["Button to progress"],
    "heart": ["Liquid heart"],
    "toggle": ["Toggle squash"],
    "hold": ["Hold to confirm"],
    "magnet": ["Magnetic button"],
    "segment": ["Tap pill glide"],
    "search": ["Search expand"],
    "tilt": ["Velocity tilt"],
    "expand": ["Expand the same element"],
    "reveal": ["Reveal with masks"],
    "stage": ["Stage the focus"],
    "wipe": ["Dark mode wipe", "Page-level version"],
    "carousel": ["Carousel depth"],
    "delete": ["Delete collapse"],
    "band": ["Rubber band"],
    "drag": ["Drag lift"],
    "swipe": ["Swipe actions"],
    "avatars": ["Avatar fan-out"],
    "lift": ["Hover lift"],
    "nudge": ["Row nudge"],
    "odometer": ["Number odometer"],
    "decode": ["Text decode"],
    "bars": ["Bar fill"],
    "count": ["Count-up"],
    "flow": ["Flow lines"],
    "marquee": ["Marquee"],
    "dropdown": ["Dropdown reveal"],
    "omenu": ["Origin-aware menu"],
    "accordion": ["Accordion"],
    "tabs": ["Accent tabs"],
    "fitts": ["Fitts's law"],
    "hick": ["Hick's law"],
    "doherty": ["Doherty threshold"],
}

# Pure CSS: these work without js/interactions.js.
CSS_ONLY = {"livedot", "lift", "nudge", "flow", "marquee", "fitts", "avatars", "dropdown"}

STARTER = ["pulse", "toast", "handoff", "progress", "toggle", "omenu", "delete", "accordion"]


def split_blocks(css):
    """Return {header text: css text} for each named block in interactions.css."""
    blocks, name, buf = {}, None, []
    for line in css.splitlines():
        header = re.match(r"^/\* (?!-)(.+?)\s*\*/\s*$", line)
        divider = line.startswith("/* ---") or line.startswith("/* ===")
        if header or divider:
            if name:
                blocks[name] = "\n".join(buf).strip() + "\n"
            name, buf = (header.group(1), [line]) if header else (None, [])
            continue
        if name:
            buf.append(line)
    if name:
        blocks[name] = "\n".join(buf).strip() + "\n"
    return blocks


def take_keyframes(css):
    """Pull every @keyframes rule out of a block. Returns (css without them, {name: rule})."""
    found, out, i = {}, [], 0
    for m in re.finditer(r"@keyframes\s+([\w-]+)\s*\{", css):
        if m.start() < i:
            continue
        depth, j = 1, m.end()
        while depth:
            depth += {"{": 1, "}": -1}.get(css[j], 0)
            j += 1
        out.append(css[i:m.start()])
        found[m.group(1)] = css[m.start():j].strip() + "\n"
        i = j
    out.append(css[i:])
    return re.sub(r"\n{3,}", "\n\n", "".join(out)), found


# The gallery page has its own layout helpers. Swap them for stylesheet classes
# so a copied snippet looks the same on someone else's page.
HELPERS = {"tile": "ds-card ds-card--tight", "card-mini": "ds-row ds-row--between", "row": "ds-row"}


def rename_helpers(html):
    def fix(m):
        out = []
        for c in m.group(1).split():
            out += HELPERS.get(c, c).split()
        return 'class="' + " ".join(dict.fromkeys(out)) + '"'
    return re.sub(r'class="([^"]+)"', fix, html)


def main():
    css = (ROOT / "css/interactions.css").read_text()
    raw = split_blocks(css)

    blocks, keyframes = {}, {}
    for name, text in raw.items():
        text, kf = take_keyframes(text)
        keyframes.update(kf)
        blocks[name] = {"css": text}
    for b in blocks.values():
        b["keyframes"] = sorted(k for k in keyframes if re.search(r"\b" + re.escape(k) + r"\b", b["css"]))

    # Which block first defines each .ds- class, so a card's markup pulls in what it uses.
    owner = {}
    for name, b in blocks.items():
        for cls in re.findall(r"\.(ds-[\w-]+)", b["css"]):
            owner.setdefault(cls, name)
    base_classes = set(re.findall(r"\.(ds-[\w-]+)", (ROOT / "css/base.css").read_text()))

    def find(prefix):
        hits = [n for n in blocks if n.startswith(prefix)]
        if not hits:
            raise SystemExit(f"No CSS block starts with '{prefix}'. Rename it in BLOCKS.")
        return hits[0]

    soup = BeautifulSoup((ROOT / "interactions.html").read_text(), "html.parser")
    items = []
    for card in soup.select("article.demo[data-id]"):
        cid = card["data-id"]
        stage = card.select_one(".stage")
        for el in stage.select("[data-demo]"):
            el.decompose()
        html = "".join(str(c) for c in stage.contents).strip()
        html = re.sub(r"\n\s+", "\n", html)
        html = rename_helpers(html)
        names = [find(p) for p in BLOCKS[cid]]
        for cls in sorted(set(re.findall(r'class="([^"]+)"', html))):
            for c in cls.split():
                n = owner.get(c)
                if c.startswith("ds-") and c not in base_classes and n and n not in names:
                    names.append(n)
        section = card.find_parent("section")
        items.append({
            "id": cid,
            "title": card.select_one("h3").get_text(strip=True),
            "group": section.select_one(".sec-head .ds-meta").get_text(strip=True),
            "desc": card.select_one(".info p").get_text(" ", strip=True),
            "blocks": names,
            "js": cid not in CSS_ONLY,
            "html": html,
        })

    missing = set(BLOCKS) - {i["id"] for i in items}
    if missing:
        raise SystemExit(f"Cards missing from interactions.html: {sorted(missing)}")

    data = {
        "base": (ROOT / "css/base.css").read_text(),
        "blocks": blocks,
        "keyframes": keyframes,
        "items": items,
        "starter": STARTER,
    }
    out = ("/* Generated by tools/build-library.py. Do not edit by hand. */\n"
           "window.DSLibrary = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    (ROOT / "js/library.js").write_text(out)
    print(f"js/library.js: {len(items)} interactions, {len(blocks)} CSS blocks, {len(keyframes)} keyframes")


if __name__ == "__main__":
    main()
