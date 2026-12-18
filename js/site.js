/* ==========================================================================
   site.js: one header and one next/back bar for every page of the kit's site.
   Each page sets <body data-step="build"> (or "start"), adds an empty
   <header id="site-head"></header> and, optionally, <nav id="next-bar"></nav>.
   Progress is kept in this browser only (localStorage).
   ========================================================================== */
(function () {
  "use strict";
  var STEPS = [
    { id: "check", label: "Check", href: "check.html", optional: true, next: "Check what you have" },
    { id: "build", label: "Build", href: "builder.html", next: "Build your tokens" },
    { id: "pick", label: "Pick", href: "interactions.html", next: "Pick your interactions" },
    { id: "get", label: "Get it", href: "kit.html", next: "Get your stylesheet" }
  ];
  /* The logo mark: braces around a swatch. Uses the page's accent token. */
  var MARK = '<svg class="site-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"/>' +
    '<g><path d="M11.5 8.5c-1.9 0-2.8.9-2.8 2.7v2.4c0 1.4-.8 2.4-2.3 2.4 1.5 0 2.3 1 2.3 2.4v2.4c0 1.8.9 2.7 2.8 2.7"/>' +
    '<path d="M20.5 8.5c1.9 0 2.8.9 2.8 2.7v2.4c0 1.4.8 2.4 2.3 2.4-1.5 0-2.3 1-2.3 2.4v2.4c0 1.8-.9 2.7-2.8 2.7"/></g>' +
    '<rect class="sw" x="13.1" y="13.1" width="5.8" height="5.8" rx="1.5"/></svg>';
  var GUIDE = "https://github.com/AnshTandon05/design-your-stylesheet/blob/main/guide/";

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var done = function () { return store.get("dys-done", []); };
  function markDone(id) { var d = done(); if (d.indexOf(id) < 0) { d.push(id); store.set("dys-done", d); } }

  var here = document.body.dataset.step || "start";

  var head = document.getElementById("site-head");
  if (head) {
    head.className = "site-head";
    head.innerHTML = '<div class="wrap"><a class="site-brand" href="index.html">' + MARK + '<span>Design your own stylesheet</span></a>' +
      '<ol class="stepper" aria-label="Your progress">' + STEPS.map(function (s, i) {
        var cls = done().indexOf(s.id) > -1 && s.id !== here ? " is-done" : "";
        var cur = s.id === here ? ' aria-current="step"' : "";
        var mark = cls ? "✓" : String(i + 1);
        return '<li><a class="' + cls.trim() + '" href="' + s.href + '"' + cur + '><span class="n" aria-hidden="true">' + mark + '</span><span class="lbl">' + s.label +
          (s.optional ? ' <span class="opt">(optional)</span>' : "") + '</span><span class="ds-sr">' + (cls ? ", done" : "") + "</span></a></li>";
      }).join("") + "</ol></div>";
  }

  var bar = document.getElementById("next-bar");
  if (bar) {
    var i = STEPS.map(function (s) { return s.id; }).indexOf(here);
    var prev = i > 0 ? STEPS[i - 1] : { href: "index.html", next: "Start" };
    var next = STEPS[i + 1];
    var label = bar.dataset.next || (next ? 'Next<span class="nb-long">: ' + next.next + "</span> →" : "");
    var note = bar.dataset.note || "";
    bar.className = "next-bar";
    bar.innerHTML = '<a class="ds-btn ds-btn--quiet" href="' + (i < 0 ? "index.html" : prev.href) + '">← <span class="nb-long">' + (i < 0 ? "Start" : prev.next) + '</span><span class="nb-short">Back</span></a>' +
      '<p id="next-note" aria-live="polite"><span class="nb-long">' + note + "</span></p>" +
      (next || bar.dataset.href ? '<a class="ds-btn ds-btn--primary" id="next-go" href="' + (bar.dataset.href || next.href) + '">' + label + "</a>" : "");
    var go = document.getElementById("next-go");
    if (go) go.addEventListener("click", function () { if (here !== "start") markDone(here); });
  }

  /* "Read the why" links point at the guide chapters on GitHub. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-guide]"), function (a) {
    a.href = GUIDE + a.dataset.guide;
    a.target = "_blank";
    a.rel = "noopener";
  });

  function setNote(html) { var n = document.getElementById("next-note"); if (n) n.innerHTML = html; }

  window.DSSite = { store: store, markDone: markDone, steps: STEPS, setNote: setNote };
})();
