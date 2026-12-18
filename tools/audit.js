/* ==========================================================================
   audit.js: what is this site actually using?
   Paste into the browser console (DevTools → Console) on any page you own.
   It reads the computed styles of every visible element and reports the
   colours, type sizes, spacing, radii, shadows and durations in use, how
   often each appears, and which ones are probably the same decision made twice.
   Nothing is sent anywhere. The full result is copied to your clipboard as JSON.
   ========================================================================== */
(function audit() {
  var LIMIT = 6000;
  var els = Array.prototype.slice.call(document.querySelectorAll("body *")).slice(0, LIMIT);
  var bins = { textColor: {}, background: {}, border: {}, fontFamily: {}, fontSize: {}, fontWeight: {}, lineHeight: {}, spacing: {}, radius: {}, shadow: {}, duration: {} };
  var add = function (bin, key, el) { if (!key) return; var b = bins[bin]; (b[key] = b[key] || { n: 0, example: el }).n++; };

  function toHex(c) {
    var m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
    if (p.length > 3 && p[3] === 0) return null;
    var hex = "#" + p.slice(0, 3).map(function (v) { var h = Math.round(v).toString(16); return h.length < 2 ? "0" + h : h; }).join("");
    return p.length > 3 && p[3] < 1 ? hex + " @" + Math.round(p[3] * 100) + "%" : hex;
  }
  var visible = function (el, cs) { return cs.display !== "none" && cs.visibility !== "hidden" && (el.offsetWidth || el.offsetHeight); };
  var ownText = function (el) { return Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); };

  els.forEach(function (el) {
    var cs = getComputedStyle(el);
    if (!visible(el, cs)) return;
    if (ownText(el)) {
      add("textColor", toHex(cs.color), el);
      add("fontFamily", cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), el);
      add("fontSize", cs.fontSize, el);
      add("fontWeight", cs.fontWeight, el);
      add("lineHeight", cs.lineHeight === "normal" ? "normal" : (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2), el);
    }
    add("background", toHex(cs.backgroundColor), el);
    if (parseFloat(cs.borderTopWidth) > 0) add("border", toHex(cs.borderTopColor), el);
    ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginBottom", "rowGap", "columnGap"].forEach(function (p) {
      var v = parseFloat(cs[p]); if (v > 0) add("spacing", Math.round(v) + "px", el);
    });
    if (parseFloat(cs.borderTopLeftRadius) > 0) add("radius", cs.borderTopLeftRadius, el);
    if (cs.boxShadow && cs.boxShadow !== "none") add("shadow", cs.boxShadow, el);
    (cs.transitionDuration + "," + cs.animationDuration).split(",").forEach(function (d) {
      d = d.trim(); if (d && parseFloat(d) > 0) add("duration", d, el);
    });
  });

  /* Colours closer than this (in RGB distance) are flagged as probably the same decision. */
  function near(bin, tol) {
    var keys = Object.keys(bins[bin]).filter(function (k) { return k.indexOf("@") < 0; });
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
    var groups = [], used = {};
    keys.forEach(function (a) {
      if (used[a]) return;
      var g = keys.filter(function (b) {
        if (used[b] || a === b) return false;
        var x = rgb(a), y = rgb(b);
        return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < tol;
      });
      if (g.length) { g.unshift(a); g.forEach(function (k) { used[k] = true; }); groups.push(g); }
    });
    return groups;
  }

  var targets = { textColor: [4, 8], background: [3, 8], border: [1, 3], fontFamily: [1, 3], fontSize: [6, 9], fontWeight: [2, 4], spacing: [6, 10], radius: [3, 5], shadow: [2, 4], duration: [4, 6] };
  var labels = { textColor: "Text colours", background: "Background colours", border: "Border colours", fontFamily: "Font families", fontSize: "Font sizes", fontWeight: "Font weights", lineHeight: "Line heights", spacing: "Spacing values", radius: "Corner radii", shadow: "Shadows", duration: "Durations" };

  var summary = [], result = {};
  Object.keys(bins).forEach(function (k) {
    var rows = Object.keys(bins[k]).map(function (v) { return { value: v, uses: bins[k][v].n }; }).sort(function (a, b) { return b.uses - a.uses; });
    result[k] = rows;
    var t = targets[k], verdict = !t ? "" : rows.length > t[1] * 2 ? "far too many" : rows.length > t[1] ? "more than a system needs" : "fine";
    summary.push({ what: labels[k], found: rows.length, "a system needs": t ? t[0] + "–" + t[1] : "–", verdict: verdict });
  });

  console.log("%cStylesheet audit · " + location.hostname, "font: 600 16px system-ui");
  console.log("Scanned " + els.length + " elements. Values used once or twice are usually accidents; values used hundreds of times are your real system.");
  console.table(summary);
  Object.keys(result).forEach(function (k) {
    console.groupCollapsed(labels[k] + " (" + result[k].length + ")");
    console.table(result[k].slice(0, 40));
    console.groupEnd();
  });
  var dupes = near("textColor", 18).concat(near("background", 12));
  if (dupes.length) {
    console.log("%cProbably the same colour, defined more than once:", "font-weight:600");
    dupes.forEach(function (g) { console.log("  " + g.join("  ·  ")); });
  }
  var out = { site: location.href, scanned: els.length, summary: summary, values: result, nearDuplicates: dupes };
  try { if (typeof copy === "function") { copy(JSON.stringify(out, null, 2)); console.log("Full result copied to your clipboard as JSON."); } } catch (e) {}
  return out;
})();
