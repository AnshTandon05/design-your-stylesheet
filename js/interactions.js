/* ==========================================================================
   interactions.js: the stateful half of the micro-interaction set.
   No dependencies. Add the markup, then call DS.init() once.
   Every function respects prefers-reduced-motion: it jumps to the end state.
   ========================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var restart = function (el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  var onView = function (els, fn) {
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    els.forEach(function (el) { io.observe(el); });
  };

  /* Pulse to confirm */
  function pulse(btn) {
    btn.classList.remove("is-confirmed");
    void btn.offsetWidth;
    btn.classList.add("is-confirmed");
    var swap = $(".ds-swap", btn);
    if (swap) swap.classList.add("is-swapped");
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      btn.classList.remove("is-confirmed");
      if (swap) swap.classList.remove("is-swapped");
    }, 1800);
  }

  /* Icon crossfade */
  function swap(el) {
    var on = el.classList.toggle("is-swapped");
    var host = el.closest("button");
    if (host) host.setAttribute("aria-pressed", String(on));
    if (el.dataset.revert) {
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.classList.remove("is-swapped"); if (host) host.setAttribute("aria-pressed", "false"); }, +el.dataset.revert);
    }
  }

  /* Toast stack */
  function toast(stack, text, ms) {
    var t = document.createElement("div");
    t.className = "ds-toast";
    t.setAttribute("role", "status");
    t.innerHTML = '<span class="ds-live" aria-hidden="true"></span><span></span>';
    t.lastChild.textContent = text;
    stack.prepend(t);
    var all = $$(".ds-toast:not(.is-leaving)", stack);
    all.forEach(function (el, i) { el.style.setProperty("--i", i); });
    if (all.length > 3) dismiss(all[all.length - 1]);
    setTimeout(function () { dismiss(t); }, ms || 4000);
    function dismiss(el) {
      if (el.classList.contains("is-leaving")) return;
      el.classList.add("is-leaving");
      setTimeout(function () {
        el.remove();
        $$(".ds-toast:not(.is-leaving)", stack).forEach(function (x, i) { x.style.setProperty("--i", i); });
      }, reduced ? 0 : 180);
    }
  }

  /* Optimistic toggle (Doherty threshold) */
  function optimistic(btn) {
    var on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(on));
    var n = $(".ds-n", btn);
    if (n) n.textContent = String(+n.textContent + (on ? 1 : -1));
    btn.classList.add("is-syncing");
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.classList.remove("is-syncing"); }, 900);
  }

  /* Expand in place */
  function expand(box, force) {
    var open = typeof force === "boolean" ? force : box.dataset.open !== "true";
    box.dataset.open = String(open);
    var t = $("[data-ds='expand']", box);
    if (t) t.setAttribute("aria-expanded", String(open));
  }

  /* Stage the focus */
  function stage(root) {
    root.addEventListener("click", function (e) {
      var item = e.target.closest(".ds-stage > *");
      if (!item || item.parentElement !== root) return;
      var was = item.classList.contains("is-focus");
      $$(".is-focus", root).forEach(function (x) { x.classList.remove("is-focus"); x.setAttribute("aria-pressed", "false"); });
      if (!was) { item.classList.add("is-focus"); item.setAttribute("aria-pressed", "true"); }
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") $$(".is-focus", root).forEach(function (x) { x.classList.remove("is-focus"); x.setAttribute("aria-pressed", "false"); });
    });
  }

  /* Theme wipe (scoped to a container) */
  function wipe(box, evt) {
    var current = box.getAttribute("data-theme") || "light";
    var next = current === "dark" ? "light" : "dark";
    if (reduced) { box.setAttribute("data-theme", next); return; }
    var r = box.getBoundingClientRect();
    var x = evt && evt.clientX ? evt.clientX - r.left : r.width / 2;
    var y = evt && evt.clientY ? evt.clientY - r.top : r.height / 2;
    var layer = document.createElement("div");
    layer.className = "ds-wipe-layer";
    layer.setAttribute("data-theme", next);
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "--x:" + x + "px;--y:" + y + "px;background:var(--ds-surface);color:var(--ds-ink);padding:inherit;border-radius:inherit";
    var inner = $(".ds-wipe-content", box);
    if (inner) layer.appendChild(inner.cloneNode(true));
    box.appendChild(layer);
    layer.addEventListener("animationend", function () {
      box.setAttribute("data-theme", next);
      layer.remove();
    }, { once: true });
  }
  /* Page-level version: call DS.wipePage(event) from your theme toggle. */
  function wipePage(evt) {
    var root = document.documentElement;
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || reduced) { root.dataset.theme = next; return; }
    var x = evt ? evt.clientX : innerWidth / 2, y = evt ? evt.clientY : innerHeight / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { root.dataset.theme = next; }).ready.then(function () {
      root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
        { duration: 600, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" });
    });
  }

  /* Delete collapse */
  function collapse(row, keep) {
    row.classList.add("is-gone");
    var done = function () { if (!keep) row.remove(); };
    if (reduced) { done(); return; }
    setTimeout(done, 420);
  }

  /* Carousel depth */
  function carousel(track) {
    var cards = Array.prototype.slice.call(track.children);
    var frame = 0;
    function paint() {
      frame = 0;
      var mid = track.scrollLeft + track.clientWidth / 2;
      cards.forEach(function (c) {
        var center = c.offsetLeft + c.offsetWidth / 2;
        var d = clamp((center - mid) / (c.offsetWidth + 12), -1, 1);
        c.style.setProperty("--d", d.toFixed(3));
        c.style.setProperty("--a", Math.abs(d).toFixed(3));
      });
    }
    track.addEventListener("scroll", function () { if (!frame) frame = requestAnimationFrame(paint); }, { passive: true });
    var middle = cards[Math.floor(cards.length / 2)];
    if (middle) track.scrollLeft = middle.offsetLeft + middle.offsetWidth / 2 - track.clientWidth / 2;
    paint();
    track.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      track.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * (cards[0].offsetWidth + 12), behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* Rubber band past the edge */
  function band(win) {
    var strip = win.firstElementChild;
    var x = 0, startX = 0, startPos = 0, dragging = false;
    var limits = function () { return [Math.min(0, win.clientWidth - strip.scrollWidth), 0]; };
    var resist = function (over, dim) { var s = Math.sign(over), a = Math.abs(over); return s * dim * (1 - 1 / (a * 0.55 / dim + 1)); };
    var set = function (v) { x = v; strip.style.transform = "translateX(" + v + "px)"; };
    strip.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; startPos = x;
      strip.classList.remove("is-releasing"); strip.classList.add("is-dragging");
      strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var lim = limits(), v = startPos + (e.clientX - startX);
      if (v > lim[1]) v = lim[1] + resist(v - lim[1], win.clientWidth);
      if (v < lim[0]) v = lim[0] + resist(v - lim[0], win.clientWidth);
      set(v);
    });
    var end = function () {
      if (!dragging) return;
      dragging = false;
      strip.classList.remove("is-dragging"); strip.classList.add("is-releasing");
      var lim = limits(); set(clamp(x, lim[0], lim[1]));
    };
    strip.addEventListener("pointerup", end);
    strip.addEventListener("pointercancel", end);
    win.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      var lim = limits();
      strip.classList.add("is-releasing");
      set(clamp(x + (e.key === "ArrowLeft" ? 80 : -80), lim[0], lim[1]));
    });
  }

  /* Drag lift (sortable list) */
  function sortable(list) {
    var live = document.createElement("p");
    live.className = "ds-sr"; live.setAttribute("aria-live", "polite");
    list.after(live);
    var drag = null;
    function items() { return Array.prototype.slice.call(list.children); }
    list.addEventListener("pointerdown", function (e) {
      var it = e.target.closest(".ds-sortable > *");
      if (!it || e.button > 0) return;
      var all = items();
      drag = { el: it, startY: e.clientY, from: all.indexOf(it), to: all.indexOf(it), h: it.offsetHeight + parseFloat(getComputedStyle(list).rowGap || 8), boxes: all.map(function (x) { return x.getBoundingClientRect(); }) };
      it.classList.add("is-lifted");
      it.setPointerCapture(e.pointerId);
    });
    list.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.startY;
      drag.el.style.transform = "translateY(" + dy + "px)";
      var all = items(), mid = drag.boxes[drag.from].top + drag.boxes[drag.from].height / 2 + dy;
      var to = 0;
      drag.boxes.forEach(function (b, i) { if (i !== drag.from && mid > b.top + b.height / 2) to++; });
      drag.to = to;
      all.forEach(function (x, i) {
        if (x === drag.el) return;
        var shift = 0;
        if (drag.from < drag.to && i > drag.from && i <= drag.to) shift = -drag.h;
        if (drag.from > drag.to && i < drag.from && i >= drag.to) shift = drag.h;
        x.style.transform = shift ? "translateY(" + shift + "px)" : "";
      });
    });
    var drop = function () {
      if (!drag) return;
      var all = items(), el = drag.el;
      all.forEach(function (x) { x.style.transition = "none"; x.style.transform = ""; });
      if (drag.to !== drag.from) {
        var ref = items().filter(function (x) { return x !== el; })[drag.to];
        list.insertBefore(el, ref || null);
        live.textContent = (el.dataset.label || el.textContent.trim()) + ", moved to position " + (drag.to + 1);
      }
      el.classList.remove("is-lifted");
      void list.offsetWidth;
      all.forEach(function (x) { x.style.transition = ""; });
      drag = null;
    };
    list.addEventListener("pointerup", drop);
    list.addEventListener("pointercancel", drop);
    /* Keyboard: Space picks up, arrows move, Space drops. */
    list.addEventListener("keydown", function (e) {
      var it = e.target.closest(".ds-sortable > *");
      if (!it) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        var on = it.classList.toggle("is-lifted");
        it.setAttribute("aria-pressed", String(on));
        live.textContent = (it.dataset.label || it.textContent.trim()) + (on ? ", picked up. Use arrow keys to move." : ", dropped.");
      } else if (it.classList.contains("is-lifted") && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        if (e.key === "ArrowUp" && it.previousElementSibling) list.insertBefore(it, it.previousElementSibling);
        if (e.key === "ArrowDown" && it.nextElementSibling) list.insertBefore(it.nextElementSibling, it);
        it.focus();
        live.textContent = "Position " + (items().indexOf(it) + 1) + " of " + items().length;
      }
    });
  }

  /* Swipe actions */
  function swipe(box) {
    var row = $(".ds-swipe-row", box), acts = $(".ds-swipe-actions", box);
    var w = function () { return acts.offsetWidth; };
    var x = 0, sx = 0, base = 0, dragging = false;
    var set = function (v) { x = v; row.style.transform = "translateX(" + v + "px)"; };
    var open = function (on) { set(on ? -w() : 0); box.dataset.open = String(on); };
    row.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      dragging = true; sx = e.clientX; base = x; row.classList.add("is-dragging"); row.setPointerCapture(e.pointerId);
    });
    row.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var v = base + e.clientX - sx;
      if (v > 0) v = v * 0.2;
      if (v < -w()) v = -w() + (v + w()) * 0.3;
      set(v);
    });
    var end = function () { if (!dragging) return; dragging = false; row.classList.remove("is-dragging"); open(x < -w() / 2); };
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    var more = $("[data-ds='swipe-toggle']", box);
    if (more) more.addEventListener("click", function () { open(box.dataset.open !== "true"); });
  }

  /* Number odometer */
  function odometer(el, value) {
    var text = (el.dataset.locale ? Number(value).toLocaleString(el.dataset.locale) : String(value));
    if (!el._built || el._built.length !== text.length) {
      el.innerHTML = "";
      el._built = text;
      text.split("").forEach(function (ch) {
        if (/\d/.test(ch)) {
          var col = document.createElement("span"); col.className = "ds-odo-col";
          var strip = document.createElement("span");
          for (var d = 0; d <= 9; d++) { var s = document.createElement("span"); s.textContent = d; strip.appendChild(s); }
          col.appendChild(strip); el.appendChild(col);
        } else {
          var sep = document.createElement("span"); sep.textContent = ch; el.appendChild(sep);
        }
      });
      el.setAttribute("aria-label", text);
      void el.offsetWidth;
    }
    var digits = text.replace(/\D/g, "").split("");
    $$(".ds-odo-col > span", el).forEach(function (strip, i) {
      strip.style.transform = "translateY(" + (-(+digits[i]) * 1.1) + "em)";
    });
    el.setAttribute("aria-label", text);
  }

  /* Text decode */
  function decode(el, text, ms) {
    text = text || el.dataset.text || el.textContent;
    el.setAttribute("aria-label", text);
    if (reduced) { el.textContent = text; return; }
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$", start = performance.now(), dur = ms || 900;
    cancelAnimationFrame(el._raf);
    (function tick(now) {
      var p = clamp((now - start) / dur, 0, 1), fixed = Math.floor(p * text.length), out = "";
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        out += i < fixed || ch === " " ? ch : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.innerHTML = "";
      el.appendChild(document.createTextNode(out.slice(0, fixed)));
      if (fixed < text.length) { var s = document.createElement("span"); s.className = "is-scrambled"; s.textContent = out.slice(fixed); el.appendChild(s); }
      if (p < 1) el._raf = requestAnimationFrame(tick);
    })(start);
  }

  /* 25 · Count-up ------------------------------------------------------------ */
  function count(el) {
    var to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suffix = el.dataset.suffix || "", loc = el.dataset.locale || "en-US";
    var fmt = function (v) { return v.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix; };
    if (reduced) { el.textContent = fmt(to); return; }
    var start = performance.now(), dur = +(el.dataset.ms || 1200);
    (function tick(now) {
      var p = clamp((now - start) / dur, 0, 1);
      el.textContent = fmt(to * easeOut(p));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* Accent tabs */
  function tabs(root) {
    var list = $(".ds-tablist", root), btns = $$("[role='tab']", list), ind = $(".ds-tab-indicator", list);
    function select(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (b.dataset.accent) root.style.setProperty("--accent", b.dataset.accent);
      if (ind) { ind.style.setProperty("--x", b.offsetLeft + "px"); ind.style.setProperty("--w", b.offsetWidth + "px"); }
      if (focus) b.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) { e.preventDefault(); select(btns[(i + n + btns.length) % btns.length], true); }
      });
    });
    select(btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0] || btns[0]);
    window.addEventListener("resize", function () { select($("[aria-selected='true']", list)); });
  }

  /* Toggle squash: the stretch is pure CSS, this just flips the state */
  function toggle(btn) {
    btn.setAttribute("aria-checked", String(btn.getAttribute("aria-checked") !== "true"));
  }

  /* Hold to confirm */
  function hold(btn) {
    var ms = +(btn.dataset.hold || 1200), timer = 0;
    btn.style.setProperty("--hold", ms + "ms");
    var label = $(".ds-hold-label", btn), idle = label ? label.textContent : "";
    var start = function (e) {
      if (btn.classList.contains("is-done") || (e && e.button > 0)) return;
      btn.classList.add("is-holding");
      timer = setTimeout(function () {
        btn.classList.remove("is-holding");
        btn.classList.add("is-done");
        if (label) label.textContent = btn.dataset.done || "Done";
        btn.dispatchEvent(new CustomEvent("ds:confirmed", { bubbles: true }));
        setTimeout(function () { btn.classList.remove("is-done"); if (label) label.textContent = idle; }, 1800);
      }, reduced ? 0 : ms);
    };
    var stop = function () { clearTimeout(timer); btn.classList.remove("is-holding"); };
    btn.addEventListener("pointerdown", start);
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { btn.addEventListener(ev, stop); });
    btn.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } });
    btn.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") stop(); });
  }

  /* Magnetic button: mouse only; touch screens have nothing to be attracted to */
  function magnet(zone) {
    if (reduced || !matchMedia("(pointer: fine)").matches) return;
    var btn = zone.firstElementChild, label = btn && btn.firstElementChild, k = +(zone.dataset.strength || 0.35);
    zone.addEventListener("pointermove", function (e) {
      var r = btn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      zone.classList.add("is-near");
      btn.style.transform = "translate(" + dx * k + "px," + dy * k + "px)";
      if (label) label.style.transform = "translate(" + dx * k * 0.5 + "px," + dy * k * 0.5 + "px)";
    });
    zone.addEventListener("pointerleave", function () {
      zone.classList.remove("is-near");
      btn.style.transform = ""; if (label) label.style.transform = "";
    });
  }

  /* Tap pill glide (segmented control) */
  function segment(root) {
    var btns = $$("button", root), pill = $(".ds-segment-pill", root);
    function select(b, focus) {
      btns.forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", String(on)); x.tabIndex = on ? 0 : -1; });
      pill.style.setProperty("--x", b.offsetLeft + "px");
      pill.style.setProperty("--w", b.offsetWidth + "px");
      if (focus) b.focus();
      root.dispatchEvent(new CustomEvent("ds:change", { bubbles: true, detail: b.dataset.value || b.textContent.trim() }));
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) { e.preventDefault(); select(btns[(i + n + btns.length) % btns.length], true); }
      });
    });
    select(btns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0] || btns[0]);
  }

  /* Search expand */
  function search(box) {
    var btn = $("button", box), input = $("input", box);
    var set = function (open) {
      box.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      input.tabIndex = open ? 0 : -1;
      if (open) setTimeout(function () { input.focus(); }, reduced ? 0 : 160);
    };
    input.tabIndex = -1;
    btn.addEventListener("click", function () { set(!box.classList.contains("is-open")); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; set(false); btn.focus(); } });
    input.addEventListener("blur", function () { if (!input.value) set(false); });
  }

  /* Velocity tilt */
  function tilt(box) {
    var input = $("input", box), out = $("output", box);
    var last = +input.value, lastT = performance.now(), rot = 0, raf = 0;
    function place() {
      var min = +input.min || 0, max = +input.max || 100, p = (input.value - min) / (max - min);
      out.textContent = input.value;
      out.style.setProperty("--p", "calc(" + (p * 100) + "% + " + (8 - p * 16) + "px)");
    }
    function settle() {
      rot *= 0.85;
      out.style.setProperty("--r", rot.toFixed(2) + "deg");
      raf = Math.abs(rot) > 0.2 ? requestAnimationFrame(settle) : 0;
      if (!raf) out.style.setProperty("--r", "0deg");
    }
    input.addEventListener("input", function () {
      var now = performance.now(), v = (input.value - last) / Math.max(8, now - lastT);
      last = +input.value; lastT = now;
      place();
      if (reduced) return;
      rot = clamp(rot * 0.5 + v * -120, -24, 24);
      if (!raf) raf = requestAnimationFrame(settle);
    });
    place();
  }

  /* Button to progress: pass a promise, or let it simulate one */
  function progress(btn, job) {
    if (btn.classList.contains("is-busy")) return;
    var label = $("span", btn), idle = label.textContent;
    btn.classList.add("is-busy");
    btn.setAttribute("aria-busy", "true");
    var p = 0, done = function () {
      btn.style.setProperty("--p", 1);
      label.textContent = btn.dataset.done || "Done";
      setTimeout(function () { btn.classList.remove("is-busy"); btn.removeAttribute("aria-busy"); btn.style.setProperty("--p", 0); label.textContent = idle; }, 1400);
    };
    label.textContent = btn.dataset.busy || "Working";
    if (job && job.then) { btn.style.setProperty("--p", 0.3); job.then(done, done); return; }
    var iv = setInterval(function () {
      p = Math.min(1, p + Math.random() * 0.18);
      btn.style.setProperty("--p", p.toFixed(3));
      label.textContent = (btn.dataset.busy || "Working") + " " + Math.round(p * 100) + "%";
      if (p >= 1) { clearInterval(iv); done(); }
    }, reduced ? 1 : 180);
  }

  /* Skeleton handoff */
  function handoff(box) {
    box.classList.remove("is-loaded");
    box.setAttribute("aria-busy", "true");
    setTimeout(function () { box.classList.add("is-loaded"); box.removeAttribute("aria-busy"); }, +(box.dataset.wait || 1100));
  }

  /* Liquid heart */
  function heart(btn) {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));
  }

  /* Origin-aware menu: opens toward the free space and grows from the trigger's corner */
  function omenu(root) {
    var trigger = $("[aria-haspopup]", root), panel = $(".ds-omenu-panel", root), items = $$("button", panel);
    function open(on) {
      if (on) {
        var r = trigger.getBoundingClientRect(), side = r.left + r.width / 2 > innerWidth / 2 ? "right" : "left";
        panel.dataset.side = side;
        panel.style.setProperty("--origin", "top " + side);
      }
      root.classList.toggle("is-open", on);
      trigger.setAttribute("aria-expanded", String(on));
      if (on && items[0]) setTimeout(function () { items[0].focus(); }, 30);
    }
    trigger.addEventListener("click", function () { open(!root.classList.contains("is-open")); });
    panel.addEventListener("click", function (e) { if (e.target.closest("button")) { open(false); trigger.focus(); } });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { open(false); trigger.focus(); }
      var i = items.indexOf(document.activeElement);
      if (i > -1 && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus(); }
    });
    document.addEventListener("click", function (e) { if (!root.contains(e.target)) open(false); });
  }

  /* Wiring: data-ds attributes ------------------------------------------------ */
  function init(root) {
    root = root || document;
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-ds]");
      if (!t) return;
      var k = t.dataset.ds, target = t.dataset.target ? $(t.dataset.target) : null;
      if (k === "pulse") pulse(t);
      else if (k === "swap") swap(target || $(".ds-swap", t) || t);
      else if (k === "check") restart(target || $(".ds-check", t), "is-drawn");
      else if (k === "toast") toast(target, t.dataset.text || "Saved");
      else if (k === "optimistic") optimistic(t);
      else if (k === "expand") expand(t.closest(".ds-expand"));
      else if (k === "wipe") wipe(t.closest(".ds-wipe"), e);
      else if (k === "delete") collapse(t.closest(".ds-collapse"));
      else if (k === "replay") restart(target, "is-in");
      else if (k === "odometer") odometer(target, Math.floor(Math.random() * 90000) + 1000);
      else if (k === "decode") decode(target, t.dataset.text);
      else if (k === "toggle") toggle(t);
      else if (k === "heart") heart(t);
      else if (k === "progress") progress(t);
      else if (k === "handoff") handoff(target);
      else if (k === "more") {
        var open = target.classList.toggle("is-open");
        t.setAttribute("aria-expanded", String(open));
        t.textContent = open ? "Fewer options" : "More options";
      }
    });
    $$(".ds-stage", root).forEach(stage);
    $$(".ds-carousel", root).forEach(carousel);
    $$("[data-ds-band]", root).forEach(band);
    $$(".ds-sortable", root).forEach(sortable);
    $$(".ds-swipe", root).forEach(swipe);
    $$(".ds-tabs", root).forEach(tabs);
    $$(".ds-hold", root).forEach(hold);
    $$(".ds-magnet", root).forEach(magnet);
    $$(".ds-segment", root).forEach(segment);
    $$(".ds-search", root).forEach(search);
    $$(".ds-tilt", root).forEach(tilt);
    $$(".ds-omenu", root).forEach(omenu);
    $$(".ds-handoff[data-auto]", root).forEach(function (el) { onView([el], handoff); });
    $$(".ds-odo[data-value]", root).forEach(function (el) { odometer(el, el.dataset.value); });
    onView($$(".ds-bar", root), function (el) { el.classList.add("is-in"); });
    /* A fully clipped element never reports as visible, so watch its parent instead. */
    onView($$(".ds-reveal", root).map(function (el) { el.parentElement._reveal = el; return el.parentElement; }), function (p) { p._reveal.classList.add("is-in"); });
    onView($$(".ds-count[data-to]", root), count);
    onView($$(".ds-decode[data-auto]", root), function (el) { decode(el); });
  }

  window.DS = {
    init: init, pulse: pulse, swap: swap, toast: toast, optimistic: optimistic, expand: expand,
    wipe: wipe, wipePage: wipePage, collapse: collapse, odometer: odometer, decode: decode, count: count,
    toggle: toggle, progress: progress, handoff: handoff, heart: heart,
    reduced: reduced
  };
})();
