/* ==========================================================================
   builder.js: turns a handful of decisions into a full tokens.css.
   Colour work happens in OKLCH, so lightness steps look even to the eye and
   hue stays put when a colour is lightened or darkened for contrast.
   No dependencies.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Colour maths: sRGB <-> OKLab <-> OKLCH ---------- */
  var toLin = function (c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  var fromLin = function (c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };

  function hexToRgb(hex) {
    hex = hex.replace("#", "");
    if (hex.length === 3) hex = hex.split("").map(function (x) { return x + x; }).join("");
    return [0, 2, 4].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; });
  }
  function rgbToHex(rgb) {
    return "#" + rgb.map(function (c) {
      var v = Math.round(Math.max(0, Math.min(1, c)) * 255);
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function hexToOklch(hex) {
    var c = hexToRgb(hex).map(toLin), r = c[0], g = c[1], b = c[2];
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    var H = Math.atan2(B, A) * 180 / Math.PI;
    return [L, Math.sqrt(A * A + B * B), H < 0 ? H + 360 : H];
  }
  function oklchToLinear(L, C, H) {
    var a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    var m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    var s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    ];
  }
  var inGamut = function (lin) { return lin.every(function (c) { return c >= -0.0001 && c <= 1.0001; }); };
  /* OKLCH to hex, pulling chroma back until the colour exists on screen. */
  function oklch(L, C, H) {
    L = Math.max(0, Math.min(1, L));
    var lo = 0, hi = C, lin = oklchToLinear(L, C, H);
    if (!inGamut(lin)) {
      for (var i = 0; i < 24; i++) { var mid = (lo + hi) / 2; if (inGamut(oklchToLinear(L, mid, H))) lo = mid; else hi = mid; }
      lin = oklchToLinear(L, lo, H);
    }
    return rgbToHex(lin.map(fromLin));
  }

  /* ---------- Contrast (WCAG 2) ---------- */
  function lum(hex) { var c = hexToRgb(hex).map(toLin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }

  /* Move lightness (keeping hue and chroma) until the colour passes on every background given. */
  function solve(L, C, H, bgs, ratio, dir) {
    var hex = oklch(L, C, H);
    for (var i = 0; i < 120; i++) {
      var ok = bgs.every(function (bg) { return contrast(hex, bg) >= ratio; });
      if (ok) return { hex: hex, L: L };
      L += dir * 0.005;
      if (L <= 0 || L >= 1) break;
      hex = oklch(L, C, H);
    }
    return { hex: hex, L: L };
  }

  /* ---------- Presets ---------- */
  var FONTS = {
    product: { gf: "Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500", label: "Inter Tight + Inter", display: '"Inter Tight", "Inter", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', note: "Neutral and dense. Good for products and dashboards." },
    technical: { gf: "Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500", label: "Space Grotesk + Inter", display: '"Space Grotesk", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', note: "Engineered character in the headings, plain body." },
    editorial: { gf: "Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500", label: "Fraunces + Inter", display: '"Fraunces", Georgia, serif', body: '"Inter", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', note: "A serif headline for long reads and stories." },
    friendly: { gf: "Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500", label: "Plus Jakarta Sans", display: '"Plus Jakarta Sans", system-ui, sans-serif', body: '"Plus Jakarta Sans", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', note: "Round and warm. One family keeps it simple." },
    corporate: { gf: "IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500", label: "IBM Plex Sans + Plex Mono", display: '"IBM Plex Sans", system-ui, sans-serif', body: '"IBM Plex Sans", system-ui, sans-serif', mono: '"IBM Plex Mono", ui-monospace, monospace', note: "Sober and trustworthy. Plex Mono matches it." }
  };
  var NEUTRALS = { cool: [250, 0.012], neutral: [0, 0], warm: [70, 0.012], brand: [null, 0.016] };
  var RADIUS = { sharp: [2, 4, 6, 8], soft: [6, 10, 14, 20], round: [8, 14, 20, 28] };
  var DENSITY = { compact: 0.875, regular: 1, airy: 1.125 };
  var MOTION = { calm: 1.3, standard: 1, snappy: 0.75 };
  var SPACE = [4, 8, 12, 16, 24, 32, 48, 72];
  var DUR = { instant: 90, fast: 160, base: 240, slow: 400, story: 900 };
  var STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  var STEP_L = [0.97, 0.93, 0.87, 0.78, 0.69, 0.6, 0.52, 0.44, 0.36, 0.28];

  /* ---------- Build: decisions in, tokens out ---------- */
  function build(o) {
    var brand = hexToOklch(o.accent), bH = brand[2], bC = brand[1], notes = [];
    var n = NEUTRALS[o.neutral], nH = n[0] === null ? bH : n[0], nC = n[1];

    var ramp = STEP_L.map(function (L, i) {
      var c = bC * (1 - Math.min(0.85, Math.abs(L - 0.6) * 1.4));
      return { step: STEPS[i], hex: oklch(L, Math.max(0.01, c), bH) };
    });
    var gray = STEP_L.map(function (L, i) { return { step: STEPS[i], hex: oklch(L, nC, nH) }; });

    var light = {
      bg: oklch(0.985, nC * 0.6, nH), surface: "#ffffff", surface2: oklch(0.962, nC, nH), line: oklch(0.905, nC, nH),
      ink: oklch(0.2, nC * 1.2, nH), ink2: oklch(0.42, nC, nH)
    };
    light.ink3 = solve(0.58, nC, nH, [light.surface, light.surface2], 4.5, -1).hex;
    var la = solve(brand[0], bC, bH, [light.surface, light.surface2], 4.5, -1);
    light.accent = la.hex;
    if (light.accent.toLowerCase() !== o.accent.toLowerCase()) notes.push("Your brand colour was darkened from " + o.accent.toUpperCase() + " to " + light.accent.toUpperCase() + " in light mode, so text and buttons in it stay readable (4.5:1).");
    light.accentInk = contrast("#ffffff", light.accent) >= 4.5 ? "#ffffff" : light.ink;
    var status = { ok: [150, 0.16], warn: [75, 0.15], bad: [27, 0.19] };
    var names = { ok: "success green", warn: "warning amber", bad: "error red" };
    Object.keys(status).forEach(function (k) {
      var d = Math.abs(((bH - status[k][0]) + 540) % 360 - 180);
      if (d < 25 && bC > 0.06) notes.push("Your brand hue sits close to the " + names[k] + ". People will read your accent as a status. Consider a different accent, or keep status colours for status and use the brand mostly in logos and illustration.");
    });
    Object.keys(status).forEach(function (k) {
      var s = status[k], soft = mix(light.surface, oklch(0.6, s[1], s[0]), 0.12);
      light[k] = solve(0.6, s[1], s[0], [light.surface, light.surface2, soft], 4.5, -1).hex;
    });

    var dark = {
      bg: oklch(0.16, nC, nH), surface: oklch(0.2, nC, nH), surface2: oklch(0.24, nC, nH), line: oklch(0.32, nC, nH),
      ink: oklch(0.95, nC * 0.5, nH), ink2: oklch(0.78, nC, nH)
    };
    dark.ink3 = solve(0.6, nC, nH, [dark.surface, dark.surface2], 4.5, 1).hex;
    dark.accent = solve(Math.max(brand[0], 0.68), bC, bH, [dark.surface, dark.surface2], 4.5, 1).hex;
    dark.accentInk = contrast(dark.bg, dark.accent) >= 4.5 ? dark.bg : "#ffffff";
    Object.keys(status).forEach(function (k) {
      var s = status[k], soft = mix(dark.surface, oklch(0.78, s[1], s[0]), 0.14);
      dark[k] = solve(0.78, s[1], s[0], [dark.surface, dark.surface2, soft], 4.5, 1).hex;
    });

    var base = o.base, r = o.ratio;
    var px = function (v) { return Math.round(v * 2) / 2; };
    var rem = function (v) { return +(v / 16).toFixed(4) + "rem"; };
    var type = {
      xs: rem(px(base / r / r)), sm: rem(px(base / r)), md: rem(base), lg: rem(px(base * r)), xl: rem(px(base * r * r)),
      "2xl": "clamp(" + rem(px(base * Math.pow(r, 3) * 0.82)) + ", 1rem + 1.6vw, " + rem(px(base * Math.pow(r, 3))) + ")",
      "3xl": "clamp(" + rem(px(base * Math.pow(r, 4) * 0.7)) + ", 1rem + 3vw, " + rem(px(base * Math.pow(r, 4))) + ")"
    };
    var space = SPACE.map(function (s) { return Math.round(s * DENSITY[o.density]); });
    var dur = {}; Object.keys(DUR).forEach(function (k) { dur[k] = Math.round(DUR[k] * MOTION[o.motion]); });

    return { o: o, ramp: ramp, gray: gray, light: light, dark: dark, type: type, space: space, radius: RADIUS[o.radius], dur: dur, font: FONTS[o.font], notes: notes };
  }

  /* ---------- Report: every text pairing that matters, both themes ---------- */
  function report(t) {
    var rows = [];
    [["Light", t.light], ["Dark", t.dark]].forEach(function (pair) {
      var th = pair[0], c = pair[1];
      [["Body text", c.ink, c.surface], ["Secondary text", c.ink2, c.surface], ["Metadata", c.ink3, c.surface2],
       ["Link / accent text", c.accent, c.surface], ["Text on accent button", c.accentInk, c.accent],
       ["Success text", c.ok, c.surface], ["Warning text", c.warn, c.surface], ["Error text", c.bad, c.surface]
      ].forEach(function (row) { rows.push({ theme: th, name: row[0], fg: row[1], bg: row[2], ratio: contrast(row[1], row[2]) }); });
    });
    return rows;
  }

  /* ---------- Variables, as applied to a preview and as written to the file ---------- */
  function vars(t, theme) {
    var c = theme === "dark" ? t.dark : t.light, sh = theme === "dark" ? "0 0 0" : "18 21 27";
    var v = {
      "--ds-bg": c.bg, "--ds-surface": c.surface, "--ds-surface-2": c.surface2, "--ds-line": c.line,
      "--ds-ink": c.ink, "--ds-ink-2": c.ink2, "--ds-ink-3": c.ink3,
      "--ds-accent": c.accent, "--ds-accent-ink": c.accentInk,
      "--ds-ok": c.ok, "--ds-warn": c.warn, "--ds-bad": c.bad,
      "--ds-shadow-sm": "0 1px 2px rgb(" + sh + " / " + (theme === "dark" ? 0.4 : 0.06) + ")",
      "--ds-shadow-md": "0 6px 16px rgb(" + sh + " / " + (theme === "dark" ? 0.4 : 0.08) + ")",
      "--ds-shadow-lg": "0 18px 44px rgb(" + sh + " / " + (theme === "dark" ? 0.55 : 0.14) + ")",
      "--ds-scrim": theme === "dark" ? "rgb(0 0 0 / 0.55)" : "rgb(18 21 27 / 0.45)"
    };
    return v;
  }
  function sharedVars(t) {
    var v = {
      "--ds-font-display": t.font.display, "--ds-font-body": t.font.body, "--ds-font-mono": t.font.mono
    };
    Object.keys(t.type).forEach(function (k) { v["--ds-text-" + k] = t.type[k]; });
    t.space.forEach(function (s, i) { v["--ds-space-" + (i + 1)] = s + "px"; });
    ["sm", "md", "lg", "xl"].forEach(function (k, i) { v["--ds-radius-" + k] = t.radius[i] + "px"; });
    v["--ds-radius-full"] = "999px";
    Object.keys(t.dur).forEach(function (k) { v["--ds-dur-" + k] = t.dur[k] + "ms"; });
    return v;
  }
  function cssBlock(obj, indent) {
    return Object.keys(obj).map(function (k) { return indent + k + ": " + obj[k] + ";"; }).join("\n");
  }

  function toCSS(t) {
    var o = t.o, L = vars(t, "light"), D = vars(t, "dark"), S = sharedVars(t);
    var rampLines = t.ramp.map(function (r) { return "  --ds-brand-" + r.step + ": " + r.hex + ";"; }).join("\n");
    var grayLines = t.gray.map(function (r) { return "  --ds-gray-" + r.step + ": " + r.hex + ";"; }).join("\n");
    var soft = [
      "  --ds-accent-soft: color-mix(in srgb, var(--ds-accent) 12%, transparent);",
      "  --ds-ok-soft: color-mix(in srgb, var(--ds-ok) 12%, transparent);",
      "  --ds-warn-soft: color-mix(in srgb, var(--ds-warn) 14%, transparent);",
      "  --ds-bad-soft: color-mix(in srgb, var(--ds-bad) 12%, transparent);",
      "  --ds-ring: 0 0 0 3px color-mix(in srgb, var(--ds-accent) 35%, transparent);",
      "  --ds-on-color: #ffffff;"
    ].join("\n");
    var ease = [
      "  --ds-ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);",
      "  --ds-ease-in: cubic-bezier(0.5, 0, 0.75, 0);",
      "  --ds-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);",
      "  --ds-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);",
      "  --ds-stagger: " + Math.round(25 * ({ calm: 1.3, standard: 1, snappy: 0.75 })[t.o.motion]) + "ms;",
      "  --ds-hold: 1200ms;"
    ].join("\n");
    return [
      "/* tokens.css, generated by the stylesheet builder",
      "   Brand " + o.accent.toUpperCase() + " · neutrals " + o.neutral + " · " + t.font.label + " · base " + o.base + "px, ratio " + o.ratio,
      "   radius " + o.radius + " · density " + o.density + " · motion " + o.motion,
      "   Every text pairing below passes WCAG AA (4.5:1) in both themes. */",
      "",
      ":root {",
      "  color-scheme: light dark;",
      "",
      "  /* Raw ramps: reference these only from the semantic layer below */",
      "  --ds-brand: " + o.accent + ";",
      rampLines, grayLines, "",
      "  /* Semantic roles (light) */",
      cssBlock(L, "  "), soft, "",
      "  /* Type */",
      cssBlock({ "--ds-font-display": S["--ds-font-display"], "--ds-font-body": S["--ds-font-body"], "--ds-font-mono": S["--ds-font-mono"] }, "  "),
      Object.keys(t.type).map(function (k) { return "  --ds-text-" + k + ": " + t.type[k] + ";"; }).join("\n"), "",
      "  /* Space */",
      t.space.map(function (s, i) { return "  --ds-space-" + (i + 1) + ": " + s + "px;"; }).join("\n"), "",
      "  /* Shape */",
      ["sm", "md", "lg", "xl"].map(function (k, i) { return "  --ds-radius-" + k + ": " + t.radius[i] + "px;"; }).join("\n"),
      "  --ds-radius-full: 999px;", "",
      "  /* Motion */",
      Object.keys(t.dur).map(function (k) { return "  --ds-dur-" + k + ": " + t.dur[k] + "ms;"; }).join("\n"),
      ease,
      "}", "",
      "/* Semantic roles (dark): same names, new values */",
      ":root[data-theme=\"dark\"], [data-theme=\"dark\"] {", "  color-scheme: dark;", cssBlock(D, "  "), "}", "",
      "@media (prefers-color-scheme: dark) {", "  :root:not([data-theme=\"light\"]) {", "    color-scheme: dark;", cssBlock(D, "    "), "  }", "}", "",
      "[data-theme=\"light\"] {", "  color-scheme: light;", cssBlock(L, "  "), "}", "",
      "@media (prefers-reduced-motion: reduce) {", "  :root {",
      Object.keys(t.dur).map(function (k) { return "    --ds-dur-" + k + ": 1ms;"; }).join("\n"), "  }", "}", ""
    ].join("\n");
  }

  /* Design tokens JSON (W3C Design Tokens format), for Figma plugins and other tools. */
  function toJSON(t) {
    var col = function (c) {
      return { bg: c.bg, surface: c.surface, "surface-2": c.surface2, line: c.line, ink: c.ink, "ink-2": c.ink2, "ink-3": c.ink3, accent: c.accent, "accent-ink": c.accentInk, ok: c.ok, warn: c.warn, bad: c.bad };
    };
    var wrap = function (obj, type) { var o = {}; Object.keys(obj).forEach(function (k) { o[k] = { $value: obj[k], $type: type }; }); return o; };
    return JSON.stringify({
      color: { light: wrap(col(t.light), "color"), dark: wrap(col(t.dark), "color") },
      font: wrap({ display: t.font.display, body: t.font.body, mono: t.font.mono }, "fontFamily"),
      size: wrap(t.type, "dimension"),
      space: wrap(t.space.reduce(function (o, s, i) { o[i + 1] = s + "px"; return o; }, {}), "dimension"),
      radius: wrap({ sm: t.radius[0] + "px", md: t.radius[1] + "px", lg: t.radius[2] + "px", xl: t.radius[3] + "px" }, "dimension"),
      duration: wrap(Object.keys(t.dur).reduce(function (o, k) { o[k] = t.dur[k] + "ms"; return o; }, {}), "duration")
    }, null, 2);
  }

  window.DSBuilder = { build: build, report: report, vars: vars, sharedVars: sharedVars, toCSS: toCSS, toJSON: toJSON, contrast: contrast, hexToOklch: hexToOklch, oklch: oklch, FONTS: FONTS };
})();
