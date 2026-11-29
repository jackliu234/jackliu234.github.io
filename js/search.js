// Inline search: the magnifier in the header opens a search field to its right;
// results replace the page content until the field is cleared or closed.
(function () {
  "use strict";
  var box = document.getElementById("search-box");
  var toggle = document.getElementById("search-toggle");
  var input = document.getElementById("search-input");
  var panel = document.getElementById("search-panel");
  var status = document.getElementById("search-status");
  var list = document.getElementById("search-results");
  var main = document.getElementById("main");
  if (!box || !input || !panel) return;

  var docs = null, loading = null;

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function snippet(text, terms) {
    var lower = text.toLowerCase(), at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = lower.indexOf(terms[i]);
    var start = Math.max(0, at - 80);
    var out = (start > 0 ? "… " : "") + text.slice(start, start + 240) + (start + 240 < text.length ? " …" : "");
    var html = esc(out);
    var re = new RegExp("(" + terms.map(function (t) { return reEsc(esc(t)); }).join("|") + ")", "gi");
    return html.replace(re, "<mark>$1</mark>");
  }

  function load() {
    if (!loading) {
      loading = fetch("/search.json").then(function (r) { return r.json(); }).then(function (data) {
        docs = data;
      }).catch(function () {
        loading = null;
        status.textContent = "Search index failed to load.";
      });
    }
    return loading;
  }

  function showResults(on) {
    panel.hidden = !on;
    main.classList.toggle("searching", on);
  }

  function run() {
    var q = input.value.trim().toLowerCase();
    if (!q) { showResults(false); list.innerHTML = ""; return; }
    showResults(true);
    if (!docs) { status.textContent = "Loading…"; load().then(run); return; }
    var terms = q.split(/\s+/).filter(Boolean);
    var hits = [];
    docs.forEach(function (d) {
      var title = d.t.toLowerCase(), body = d.b.toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        if (title.indexOf(t) >= 0) s += 10;
        var n = body.split(t).length - 1;
        if (n) s += Math.min(n, 20);
        if (!s) return;  // every term must match somewhere
        score += s;
      }
      hits.push({ d: d, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score || (a.d.d < b.d.d ? 1 : -1); });
    status.textContent = hits.length ? hits.length + (hits.length === 1 ? " result" : " results") : "No results.";
    list.innerHTML = hits.slice(0, 40).map(function (h) {
      return '<li><a href="' + h.d.u + '">' + esc(h.d.t) + '</a><span class="result-date">' + h.d.d +
        "</span><p>" + snippet(h.d.b, terms) + "</p></li>";
    }).join("");
  }

  function open() {
    box.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
    input.tabIndex = 0;
    input.focus();
    load();
  }
  function close() {
    box.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    input.tabIndex = -1;
    input.value = "";
    input.blur();
    run();
  }

  toggle.addEventListener("click", function () {
    if (!box.classList.contains("open")) open();
    else if (input.value.trim()) input.focus();
    else close();
  });
  var timer;
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  input.addEventListener("blur", function () {
    // fold the empty field away when focus leaves it (but not when clicking the magnifier itself)
    setTimeout(function () {
      if (!input.value.trim() && document.activeElement !== input && document.activeElement !== toggle) close();
    }, 150);
  });
  box.addEventListener("submit", function (e) { e.preventDefault(); clearTimeout(timer); run(); });

  // keyboard shortcut: "/" opens search
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !box.classList.contains("open") &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault();
      open();
    }
  });

  // old /search/?q= links redirect to "/", so also honour ?q= here
  var q = new URLSearchParams(location.search).get("q");
  if (q) { open(); input.value = q; run(); }
})();
