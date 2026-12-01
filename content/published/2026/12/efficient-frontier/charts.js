/* Charts for "Efficient frontiers for an insurance portfolio" (uses d3 v7, /js/d3.v7.9.0.min.js) */
(function () {
"use strict";
var D = JSON.parse(document.getElementById("data").textContent);
if (!window.d3) {
  document.querySelectorAll(".chart").forEach(function (el) { el.innerHTML = '<p class="msg">Charts need the D3 library, which didn’t load. Check your connection and reload the page.</p>'; });
  return;
}
var KEYS = ["CORP", "ABS", "CLO", "BOND", "EQUITY"];
var SHORT = {CORP: "Corporate", ABS: "ABS", CLO: "CLO", BOND: "Bond fund", EQUITY: "Equity fund"};
var STEP = Math.round(1 / D.meta.step);
var W = D.grid.map(function (r) { return r.map(function (v) { return v / STEP; }); });
var N = W.length, ALL = d3.range(N);
function findW(target) { return D.grid.findIndex(function (r) { return r.every(function (v, j) { return v === target[j]; }); }); }
var FRN100 = findW([STEP, 0, 0, 0, 0]), ABS100 = findW([0, STEP, 0, 0, 0]);
var H = D.history, P = D.projection, A = D.alm, TH = D.theory, S = D.search, SC = D.scenario, CU = D.curves;
var RF = D.rf, NAMES = D.meta.sert_names;
var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// colours are defined on the article wrapper (.ef), so they don't leak into the rest of the site
var ROOT = document.querySelector(".ef") || document.documentElement;
function cssv(n) { return getComputedStyle(ROOT).getPropertyValue(n).trim(); }
var T;
function readTheme() {
  T = {ink: cssv("--ink"), body: cssv("--body"), ink2: cssv("--ink-2"), ink3: cssv("--ink-3"), grid: cssv("--grid"), rule: cssv("--rule"), dot: cssv("--dot"),
       front: cssv("--frontier"), prior: cssv("--prior") || "#1F6FD1", surface: cssv("--surface"),
       a: {CORP: cssv("--c-frn"), ABS: cssv("--c-abs"), CLO: cssv("--c-clo"), BOND: cssv("--c-bond"), EQUITY: cssv("--c-equity")}};
}
readTheme();
function pct(x, d) { return (x * 100).toFixed(d == null ? 2 : d) + "%"; }
function tickPct(dom) { var st = d3.tickStep(dom[0] * 100, dom[1] * 100, 10); var dd = Math.max(0, d3.precisionFixed(st)); return function (v) { return (v * 100).toFixed(dd) + "%"; }; }
function tickPct0(dom) { return dom ? tickPct(dom) : function (v) { return (v * 100).toFixed(0) + "%"; }; }
function sname(k) { return "Scenario " + k + ": " + NAMES[String(k)]; }

// ---------------------------------------------------------------- pin state
var pin = {i: null}, subs = [], chipOpen = false;
function setPin(i) { pin.i = i; subs.forEach(function (f) { f(); }); renderChip(); }
function weightsHTML(i) {
  return '<div class="w">' + KEYS.map(function (k, j) {
    return '<span class="k">' + SHORT[k] + '</span><span class="bar" style="width:' + Math.max(W[i][j] * 100, 0.5) + "%;background:" + T.a[k] + ";opacity:" + (W[i][j] > 0 ? 1 : 0.25) + '"></span><span>' + (W[i][j] * 100).toFixed(1) + "%</span>";
  }).join("") + "</div>";
}
function row(k, v) { return '<div class="row"><span class="k">' + k + "</span><span>" + v + "</span></div>"; }
function portTip(i, extra) { return weightsHTML(i) + (extra || "") + '<div class="row k" style="margin-top:.25rem"><span>Portfolio #' + i + "</span><span>click to pin</span></div>"; }

// ---------------------------------------------------------------- registry
var charts = [];
function chart(el, draw) {
  var c = {el: el, draw: draw, w: 0};
  charts.push(c);
  new ResizeObserver(function (es) { var w = Math.round(es[0].contentRect.width); if (w && w !== c.w) { c.w = w; draw(); } }).observe(el);
  return c;
}
function redrawAll() { readTheme(); charts.forEach(function (c) { c.draw(); }); renderChip(); legends(); }
if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redrawAll);
new MutationObserver(redrawAll).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});

function frame(el, spec) {
  el.innerHTML = "";
  var width = el.clientWidth || 640;
  var m = {t: spec.title ? 30 : 16, r: spec.mr || 18, b: 46, l: spec.ml || 56};
  var height = spec.square ? Math.round(width - m.l - m.r + m.t + m.b)      // square plotting area
    : spec.height ? spec.height(width) : Math.round(Math.max(280, Math.min(470, width * 0.56)));
  var svg = d3.select(el).append("svg").attr("viewBox", "0 0 " + width + " " + height).attr("role", "img").attr("aria-label", spec.aria || "Chart");
  var tip = d3.select(el).append("div").attr("class", "tip");
  var iw = width - m.l - m.r, ih = height - m.t - m.b;
  var g = svg.append("g").attr("transform", "translate(" + m.l + "," + m.t + ")");
  var cid = "c" + Math.random().toString(36).slice(2);
  svg.append("defs").append("clipPath").attr("id", cid).append("rect").attr("width", iw).attr("height", ih);
  if (spec.title) {
    var tt = svg.append("text").attr("x", m.l).attr("y", 19).attr("fill", T.ink).attr("font-size", 12.5).attr("font-weight", 700).text(spec.title);
    var avail = width - m.l - 6, len = tt.node().getComputedTextLength();   // shrink long titles to fit narrow panels
    if (len > avail) tt.attr("font-size", (12.5 * avail / len).toFixed(2));
  }
  return {svg: svg, g: g, tip: tip, iw: iw, ih: ih, m: m, width: width, height: height, clip: "url(#" + cid + ")"};
}
function axes(f, x, y, spec) {
  var nx = Math.max(3, Math.round(f.iw / 95)), ny = Math.max(3, Math.round(f.ih / 55));
  f.g.append("g").selectAll("line").data(y.ticks(ny)).join("line").attr("x1", 0).attr("x2", f.iw).attr("y1", y).attr("y2", y).attr("stroke", T.grid);
  var ax = f.g.append("g").attr("transform", "translate(0," + f.ih + ")").call((spec.xAxis || d3.axisBottom(x).ticks(nx).tickFormat(spec.xTick)).tickSizeOuter(0));
  var ay = f.g.append("g").call(d3.axisLeft(y).ticks(ny).tickFormat(spec.yTick).tickSizeOuter(0));
  [ax, ay].forEach(function (a) { a.selectAll("text").attr("fill", T.ink2).attr("font-size", 11); a.selectAll("line,path").attr("stroke", T.rule); });
  if (spec.xLabel) f.g.append("text").attr("x", f.iw).attr("y", f.ih + 38).attr("text-anchor", "end").attr("fill", T.ink2).attr("font-size", 11.5).text(spec.xLabel);
  if (spec.yLabel) f.g.append("text").attr("transform", "rotate(-90)").attr("x", 0).attr("y", -42).attr("text-anchor", "end").attr("fill", T.ink2).attr("font-size", 11.5).text(spec.yLabel);
}
function showTip(f, html, px, py) {
  var node = f.tip.node(); f.tip.html(html).classed("on", true);
  var bw = node.offsetWidth, bh = node.offsetHeight, x = f.m.l + px + 14, y = f.m.t + py - bh - 10;
  if (x + bw > f.width - 4) x = f.m.l + px - bw - 14;
  if (x < 4) x = 4;
  if (y < 4) y = f.m.t + py + 14;
  f.tip.style("left", x + "px").style("top", y + "px");
}
function hideTip(f) { f.tip.classed("on", false); }
function dom(vals, pad, zero) { var lo = d3.min(vals), hi = d3.max(vals), s = (hi - lo) || Math.abs(hi) || 1; return [zero ? Math.min(0, lo) : lo - s * pad, hi + s * pad]; }
function cloudPath(ids, fx, fy, r) {
  var s = "";
  ids.forEach(function (i) { var cx = fx(i), cy = fy(i); s += "M" + (cx - r).toFixed(1) + "," + cy.toFixed(1) + "a" + r + "," + r + " 0 1,0 " + 2 * r + ",0a" + r + "," + r + " 0 1,0 " + -2 * r + ",0"; });
  return s;
}

// ---------------------------------------------------------------- scatter engine
function scatter(el, spec) {
  var f = frame(el, spec), ids = spec.ids;
  var xs = ids.map(spec.x), ys = ids.map(spec.y);
  var xd = spec.xDom || dom(xs.concat(spec.extraX || []), 0.05, spec.xZero), yd = spec.yDom || dom(ys.concat(spec.extraY || []), 0.07);
  var x = d3.scaleLinear().domain(xd).range([0, f.iw]), y = d3.scaleLinear().domain(yd).range([f.ih, 0]);
  axes(f, x, y, {xTick: spec.xTick ? spec.xTick(xd) : null, yTick: spec.yTick ? spec.yTick(yd) : null, xLabel: spec.xLabel, yLabel: spec.yLabel});
  var plot = f.g.append("g").attr("clip-path", f.clip);
  var r = spec.dotR || (f.iw < 360 ? 1.7 : 2.1);
  plot.append("path").attr("d", cloudPath(ids, function (i) { return x(spec.x(i)); }, function (i) { return y(spec.y(i)); }, r)).attr("fill", T.dot).attr("opacity", spec.cloudOp || 0.75);
  (spec.curves || []).forEach(function (c) {
    plot.append("path").attr("d", d3.line().x(function (p) { return x(p[0]); }).y(function (p) { return y(p[1]); })(c.pts)).attr("fill", "none").attr("stroke", c.color)
      .attr("stroke-width", c.w || 1.6).attr("stroke-dasharray", c.dash || null).attr("opacity", c.op == null ? 1 : c.op);
  });
  if (spec.prior && spec.prior.length) {     // portfolios efficient on another frontier, for comparison
    plot.append("g").selectAll("circle").data(spec.prior).join("circle").attr("cx", function (i) { return x(spec.x(i)); }).attr("cy", function (i) { return y(spec.y(i)); })
      .attr("r", r + 2.6).attr("fill", T.prior);
  }
  if (spec.front && spec.front.length) {
    var fp = plot.append("path").attr("d", d3.line().x(function (i) { return x(spec.x(i)); }).y(function (i) { return y(spec.y(i)); })(spec.front)).attr("fill", "none").attr("stroke", T.front).attr("stroke-width", 2);
    plot.append("g").selectAll("circle").data(spec.front).join("circle").attr("cx", function (i) { return x(spec.x(i)); }).attr("cy", function (i) { return y(spec.y(i)); }).attr("r", r + 1.1).attr("fill", T.front);
    if (spec.animate && !reduced) {
      var len = fp.node().getTotalLength();
      fp.attr("stroke-dasharray", len + " " + len).attr("stroke-dashoffset", len).transition().duration(1300).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0).on("end", function () { d3.select(this).attr("stroke-dasharray", null); });
    }
  }
  var mk = f.g.append("g");
  (spec.marks || []).forEach(function (q) {
    var cx = x(q.x), cy = y(q.y);
    if (cx < -2 || cx > f.iw + 2 || cy < -2 || cy > f.ih + 2) return;
    if (q.ring) mk.append("circle").attr("cx", cx).attr("cy", cy).attr("r", q.size || 6).attr("fill", "none").attr("stroke", q.color).attr("stroke-width", 2);
    else mk.append("circle").attr("cx", cx).attr("cy", cy).attr("r", q.size || 4.5).attr("fill", q.color).attr("stroke", T.surface).attr("stroke-width", 1.4);
    if (q.label) mk.append("text").attr("x", cx + (q.dx == null ? 8 : q.dx)).attr("y", cy + (q.dy == null ? 4 : q.dy)).attr("text-anchor", q.anchor || "start").attr("fill", T.ink)
      .attr("font-size", 11).attr("paint-order", "stroke").attr("stroke", T.surface).attr("stroke-width", 3).text(q.label);
  });
  var pinLayer = f.g.append("g"), hov = f.g.append("g"), idset = new Set(ids);
  function drawPin() {
    pinLayer.selectAll("*").remove();
    if (pin.i == null || !idset.has(pin.i)) return;
    var cx = x(spec.x(pin.i)), cy = y(spec.y(pin.i));
    pinLayer.append("circle").attr("cx", cx).attr("cy", cy).attr("r", 7.5).attr("fill", "none").attr("stroke", T.surface).attr("stroke-width", 4.5);
    pinLayer.append("circle").attr("cx", cx).attr("cy", cy).attr("r", 7.5).attr("fill", "none").attr("stroke", T.ink).attr("stroke-width", 2);
    pinLayer.append("line").attr("x1", cx).attr("x2", cx).attr("y1", cy + 9).attr("y2", f.ih).attr("stroke", T.ink).attr("stroke-dasharray", "2 3").attr("opacity", 0.5);
    pinLayer.append("line").attr("x1", 0).attr("x2", cx - 9).attr("y1", cy).attr("y2", cy).attr("stroke", T.ink).attr("stroke-dasharray", "2 3").attr("opacity", 0.5);
  }
  drawPin();
  var pts = ids.map(function (i) { return [x(spec.x(i)), y(spec.y(i))]; }), del = d3.Delaunay.from(pts);
  function nearest(ev) { var p = d3.pointer(ev, f.g.node()), k = del.find(p[0], p[1]), dx = pts[k][0] - p[0], dy = pts[k][1] - p[1]; return {k: k, d: Math.sqrt(dx * dx + dy * dy)}; }
  if (spec.tip) {
    f.g.append("rect").attr("width", f.iw).attr("height", f.ih).attr("fill", "transparent").style("cursor", "crosshair")
      .on("pointermove", function (ev) {
        var n = nearest(ev); hov.selectAll("*").remove();
        if (n.d > 22) { hideTip(f); return; }
        hov.append("circle").attr("cx", pts[n.k][0]).attr("cy", pts[n.k][1]).attr("r", 5.5).attr("fill", "none").attr("stroke", T.ink).attr("stroke-width", 1.5);
        showTip(f, spec.tip(ids[n.k]), pts[n.k][0], pts[n.k][1]);
      })
      .on("pointerleave", function () { hov.selectAll("*").remove(); hideTip(f); })
      .on("click", function (ev) { var n = nearest(ev); if (n.d <= 26) setPin(ids[n.k]); });
  }
  return {drawPin: drawPin};
}
function registerScatter(el, specFn) {
  var inst = null;
  chart(el, function () { var sp = specFn(); sp.square = true; inst = scatter(el, sp); });
  subs.push(function () { if (inst) inst.drawPin(); });
}
function sortBy(ids, arr) { return ids.slice().sort(function (a, b) { return arr[a] - arr[b]; }); }
function corners(xf, yf, extra) {
  var out = [];                  // single-asset reference marks, only if those portfolios are in the sample
  if (FRN100 >= 0) out.push({x: xf(FRN100), y: yf(FRN100), label: "100% corporate", color: T.a.CORP});
  if (ABS100 >= 0) out.push({x: xf(ABS100), y: yf(ABS100), label: "100% ABS", color: T.a.ABS});
  (extra || []).forEach(function (e) { var q = out.find(function (o) { return o.label === e.label; }); if (q) { Object.assign(q, e); } });
  return out;
}

// ---------------------------------------------------------------- line engines
function lineChart(el, spec) {
  var f = frame(el, spec), allx = [], ally = [];
  spec.series.forEach(function (s) { s.pts.forEach(function (p) { allx.push(p[0]); ally.push(p[1]); }); });
  (spec.points || []).forEach(function (p) { ally.push(p[1]); });
  var xd = spec.xDom || d3.extent(allx), yd = spec.yDom || dom(ally, 0.08, spec.yZero);
  var x = (spec.xLog ? d3.scaleLog() : d3.scaleLinear()).domain(xd).range([0, f.iw]), y = d3.scaleLinear().domain(yd).range([f.ih, 0]);
  axes(f, x, y, {xAxis: spec.xAxis ? spec.xAxis(x, f) : null, xTick: spec.xTick, yTick: spec.yTick ? spec.yTick(yd) : null, xLabel: spec.xLabel, yLabel: spec.yLabel});
  var plot = f.g.append("g").attr("clip-path", f.clip);
  (spec.points || []).forEach(function (p) { plot.append("circle").attr("cx", x(p[0])).attr("cy", y(p[1])).attr("r", 2.4).attr("fill", T.dot).attr("opacity", 0.9); });
  spec.series.forEach(function (s) {
    plot.append("path").attr("d", d3.line().x(function (p) { return x(p[0]); }).y(function (p) { return y(p[1]); })(s.pts)).attr("fill", "none").attr("stroke", s.color)
      .attr("stroke-width", s.w || 2).attr("stroke-dasharray", s.dash || null).attr("opacity", s.op == null ? 1 : s.op);
    if (s.dots) plot.append("g").selectAll("circle").data(s.pts).join("circle").attr("cx", function (p) { return x(p[0]); }).attr("cy", function (p) { return y(p[1]); })
      .attr("r", s.r || 3.2).attr("fill", s.color).attr("stroke", T.surface).attr("stroke-width", 1.2);
  });
  (spec.marks || []).forEach(function (q) {
    f.g.append("circle").attr("cx", x(q.x)).attr("cy", y(q.y)).attr("r", q.size || 5).attr("fill", q.color).attr("stroke", T.surface).attr("stroke-width", 1.5);
    if (q.label) f.g.append("text").attr("x", x(q.x) + (q.dx || 8)).attr("y", y(q.y) + (q.dy || 4)).attr("fill", T.ink).attr("font-size", 11).attr("text-anchor", q.anchor || "start")
      .attr("paint-order", "stroke").attr("stroke", T.surface).attr("stroke-width", 3).text(q.label);
  });
  if (spec.hover) {
    var xsAll = Array.from(new Set(allx)).sort(function (a, b) { return a - b; });
    var rule = f.g.append("line").attr("y1", 0).attr("y2", f.ih).attr("stroke", T.ink3).attr("opacity", 0);
    f.g.append("rect").attr("width", f.iw).attr("height", f.ih).attr("fill", "transparent").on("pointermove", function (ev) {
      var xx = xsAll[d3.bisectCenter(xsAll, x.invert(d3.pointer(ev, f.g.node())[0]))];
      rule.attr("x1", x(xx)).attr("x2", x(xx)).attr("opacity", 1); showTip(f, spec.hover(xx), x(xx), f.ih * 0.25);
    }).on("pointerleave", function () { rule.attr("opacity", 0); hideTip(f); });
  }
}
function fanChart(el, spec) {           // 16 scenario lines, DR highlighted, hover identifies a line
  var f = frame(el, spec), sids = Object.keys(spec.data).map(Number).sort(function (a, b) { return a - b; });
  var months = d3.range(spec.data[sids[0]].length), all = [];
  sids.forEach(function (k) { all = all.concat(spec.data[k]); });
  var x = d3.scaleLinear().domain([0, (months.length - 1) / 12]).range([0, f.iw]), y = d3.scaleLinear().domain(dom(all, 0.06, spec.yZero)).range([f.ih, 0]);
  axes(f, x, y, {xAxis: d3.axisBottom(x).ticks(5).tickFormat(function (v) { return String(2025 + v); }), yTick: spec.yTick(y.domain()), yLabel: spec.yLabel});
  var plot = f.g.append("g").attr("clip-path", f.clip);
  var line = function (k) { return d3.line().x(function (v, m) { return x(m / 12); }).y(function (v) { return y(v); })(spec.data[k]); };
  sids.forEach(function (k) { if (k !== 12) plot.append("path").attr("d", line(k)).attr("fill", "none").attr("stroke", T.ink3).attr("stroke-width", 1.1).attr("opacity", 0.75); });
  plot.append("path").attr("d", line(12)).attr("fill", "none").attr("stroke", T.front).attr("stroke-width", 2.6);
  var hl = plot.append("path").attr("fill", "none").attr("stroke", T.ink).attr("stroke-width", 2).attr("opacity", 0);
  f.g.append("rect").attr("width", f.iw).attr("height", f.ih).attr("fill", "transparent").on("pointermove", function (ev) {
    var p = d3.pointer(ev, f.g.node()), m = Math.max(0, Math.min(months.length - 1, Math.round(x.invert(p[0]) * 12)));
    var best = sids[0], bd = Infinity;
    sids.forEach(function (k) { var dd = Math.abs(y(spec.data[k][m]) - p[1]); if (dd < bd) { bd = dd; best = k; } });
    hl.attr("d", line(best)).attr("opacity", best === 12 ? 0 : 1);
    var same = sids.filter(function (k) { return Math.abs(spec.data[k][m] - spec.data[best][m]) < 1e-9; });
    showTip(f, "<b>" + sname(best) + "</b>" + (same.length > 1 ? '<div class="k">Same path: ' + same.filter(function (k) { return k !== best; }).join(", ") + "</div>" : "") +
      row(spec.valueLabel + ", " + monthLabel(m), spec.fmt(spec.data[best][m])), x(m / 12), y(spec.data[best][m]));
  }).on("pointerleave", function () { hl.attr("opacity", 0); hideTip(f); });
}
function monthLabel(m) { var mo = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]; return mo[m % 12] + " " + (m === 0 ? 2025 : 2025 + Math.floor((m + 11) / 12)); }
function legend(id, items) {
  var el = document.getElementById(id); if (!el) return;
  el.innerHTML = items.map(function (it) {
    var st = it.line ? 'class="line" style="background:' + (it.dash ? "repeating-linear-gradient(90deg," + it.color + " 0 4px,transparent 4px 7px)" : it.color) + '"' :
      'class="' + (it.dot ? "dot" : "") + '" style="' + (it.ring ? "border:2px solid " + it.color + ";border-radius:50%" : "background:" + it.color) + '"';
    return "<span><i " + st + "></i>" + it.label + "</span>";
  }).join("");
}

// ================================================================ figures
var sq = function (w) { return Math.round(Math.max(250, Math.min(350, w * 0.9))); };
var heroDone = false;
function heroSpec(kind) {
  var anim = !heroDone; if (kind === "c") heroDone = true;
  if (kind === "a") return {height: sq, title: "Historical, 2021–2025", ids: ALL, x: function (i) { return H.port_sd[i]; }, y: function (i) { return H.port_mean[i]; },
    xTick: tickPct, yTick: tickPct, xLabel: "Volatility", yLabel: "Average return", front: sortBy(H.pareto, H.port_sd), animate: anim, aria: "Historical mean–standard deviation frontier",
    tip: function (i) { return portTip(i, row("Average return", pct(H.port_mean[i])) + row("Volatility", pct(H.port_sd[i]))); }};
  if (kind === "b") return {height: sq, title: "Projected, 16 SERT scenarios", ids: ALL, x: function (i) { return P.port_sd[i]; }, y: function (i) { return P.port_mean[i]; },
    xTick: tickPct, yTick: tickPct, xLabel: "Std. dev. across scenarios", yLabel: "Mean return", front: sortBy(P.pareto, P.port_sd), animate: anim, aria: "Projected frontier across SERT scenarios",
    tip: function (i) { return portTip(i, row("Mean return", pct(P.port_mean[i])) + row("Std. dev. across scenarios", pct(P.port_sd[i]))); }};
  return {height: sq, title: "With liability: worst TAR, SERT", ids: ALL, x: function (i) { return A.tar[i]; }, y: function (i) { return P.port_mean[i]; },
    xTick: tickPct0, yTick: tickPct, xLabel: "Worst-case TAR", yLabel: "Mean return", front: sortBy(A.pareto, A.tar), animate: anim, aria: "Mean–TAR frontier",
    tip: function (i) { return portTip(i, row("Mean return", pct(P.port_mean[i])) + row("Worst-case TAR", pct(A.tar[i], 1)) + row("Binding scenario", "S" + A.tar_sid[i])); }};
}
["a", "b", "c"].forEach(function (k) { registerScatter(document.getElementById("hero-" + k), function () { return heroSpec(k); }); });

function frontierCurve(curve, gmvMean) {
  return [{pts: curve.filter(function (c) { return c.m <= gmvMean + 1e-12; }).map(function (c) { return [c.s, c.m]; }), color: T.front, w: 1.4, dash: "4 4", op: 0.8},
          {pts: curve.filter(function (c) { return c.m >= gmvMean - 1e-12; }).map(function (c) { return [c.s, c.m]; }), color: T.front, w: 1.8, op: 0.6}];
}
registerScatter(document.getElementById("hist"), function () {
  return {ids: ALL, x: function (i) { return H.port_sd[i]; }, y: function (i) { return H.port_mean[i]; }, xTick: tickPct, yTick: tickPct,
    xLabel: "Volatility of annual returns, 2021–2025", yLabel: "Average annual return", front: sortBy(H.pareto, H.port_sd), curves: frontierCurve(H.curve, H.gmv.mean).slice(1), extraX: H.curve.filter(function (c) { return c.m >= H.gmv.mean - 1e-12; }).map(function (c) { return c.s; }), extraY: H.curve.filter(function (c) { return c.m >= H.gmv.mean - 1e-12; }).map(function (c) { return c.m; }), aria: "Historical frontier",
    marks: corners(function (i) { return H.port_sd[i]; }, function (i) { return H.port_mean[i]; }, [{label: "100% corporate", dy: 18}]),
    tip: function (i) { return portTip(i, row("Average return", pct(H.port_mean[i])) + row("Volatility", pct(H.port_sd[i]))); }};
});
registerScatter(document.getElementById("proj"), function () {
  return {ids: ALL, x: function (i) { return P.port_sd[i]; }, y: function (i) { return P.port_mean[i]; }, xTick: tickPct, yTick: tickPct,
    xLabel: "Std. dev. of 2026–2030 average return across 16 scenarios", yLabel: "Mean across scenarios", front: sortBy(P.pareto, P.port_sd), curves: frontierCurve(P.curve, P.gmv.mean), extraX: P.curve.map(function (c) { return c.s; }), extraY: P.curve.map(function (c) { return c.m; }),
    aria: "Projected frontier", marks: corners(function (i) { return P.port_sd[i]; }, function (i) { return P.port_mean[i]; }, [{label: "100% corporate", dx: -8, anchor: "end"}]),
    tip: function (i) { return portTip(i, row("Mean return", pct(P.port_mean[i])) + row("Std. dev.", pct(P.port_sd[i]))); }};
});
registerScatter(document.getElementById("tar"), function () {
  var fr = sortBy(A.pareto, A.tar), lo = fr[0], hi = fr[fr.length - 1];
  return {ids: ALL, x: function (i) { return A.tar[i]; }, y: function (i) { return P.port_mean[i]; }, xTick: tickPct0, yTick: tickPct,
    xLabel: "Worst-case TAR across the 16 SERT scenarios (% of premium)", yLabel: "Projected mean return", front: fr, aria: "Mean–TAR efficient frontier",
    marks: corners(function (i) { return A.tar[i]; }, function (i) { return P.port_mean[i]; }, [{label: "100% corporate", dx: -8, anchor: "end"}, {label: "100% ABS", dx: -8, anchor: "end"}]).concat([
      {x: A.tar[lo], y: P.port_mean[lo], label: "Lowest TAR", color: T.ink, ring: true, size: 7, dx: 6, dy: 20},
      {x: A.tar[hi], y: P.port_mean[hi], label: "Highest return", color: T.ink, ring: true, size: 7, dx: -12, dy: -10, anchor: "end"}]),
    tip: function (i) { return portTip(i, row("Projected mean", pct(P.port_mean[i])) + row("Std. dev. across scenarios", pct(P.port_sd[i])) + row("Binding scenario", "S" + A.tar_sid[i]) + row("TAR", pct(A.tar[i], 1))); }};
});

registerScatter(document.getElementById("adj"), function () {
  var fr = sortBy(A.adj_pareto, A.adj), lo = fr[0], hi = fr[fr.length - 1];
  return {ids: ALL, x: function (i) { return A.adj[i]; }, y: function (i) { return P.port_mean[i]; }, xTick: tickPct0, yTick: tickPct,
    xLabel: "Worst-case TAR plus RBC C-1 capital (% of premium)", yLabel: "Projected mean return", front: fr, prior: sortBy(A.pareto, A.adj), aria: "Mean–adjusted TAR efficient frontier",
    marks: corners(function (i) { return A.adj[i]; }, function (i) { return P.port_mean[i]; }, [{label: "100% corporate", dx: -8, anchor: "end"}, {label: "100% ABS", dy: 16}]).concat([
      {x: A.adj[lo], y: P.port_mean[lo], label: "Lowest adjusted TAR", color: T.ink, ring: true, size: 7, dx: 6, dy: 20},
      {x: A.adj[hi], y: P.port_mean[hi], label: "Highest return", color: T.ink, ring: true, size: 7, dx: -12, dy: -10, anchor: "end"}]),
    tip: function (i) { return portTip(i, row("Projected mean", pct(P.port_mean[i])) + row("Worst-case TAR", pct(A.tar[i], 1)) + row("C-1 capital", pct(A.c1_port[i] * A.tar[i], 1)) + row("Adjusted TAR", pct(A.adj[i], 1)) + (A.pareto.indexOf(i) >= 0 ? row("Efficient in Figure 4", "yes") : "")); }};
});
// Figure 9: adaptive search
var EV = S.evaluated, NR = d3.max(EV.round);
var KEY_ROUNDS = [0, 1, 2, NR];
function roundColors() {          // light-to-dark shades of the frontier colour, readable in light and dark mode
  var bg = cssv("--surface") || "#fff";
  return [0.28, 0.5, 0.75, 1].map(function (t) { return d3.interpolateRgb(bg, T.front)(t); });
}
function runsAfter(r) { return S.trace_adaptive[Math.min(r, S.trace_adaptive.length - 1)][0]; }
function frontierUpTo(r) {
  var ids = d3.range(EV.round.length).filter(function (k) { return EV.round[k] <= r; });
  var o = ids.slice().sort(function (a, b) { return (EV.tar[a] - EV.tar[b]) || (EV.ret[b] - EV.ret[a]); }), fr = [], best = -Infinity;
  o.forEach(function (k) { if (EV.ret[k] > best + 1e-12) { fr.push(k); best = EV.ret[k]; } });
  return fr;
}
function drawSearch() {
  var el = document.getElementById("search"), cols = roundColors();
  var f = frame(el, {title: "Frontier found as the search proceeds", square: true, aria: "Adaptive search progress"});
  var x = d3.scaleLinear().domain(dom(A.adj.concat(EV.tar), 0.03)).range([0, f.iw]), y = d3.scaleLinear().domain(dom(P.port_mean.concat(EV.ret), 0.06)).range([f.ih, 0]);
  axes(f, x, y, {xTick: tickPct(x.domain()), yTick: tickPct(y.domain()), xLabel: "Adjusted worst-case TAR (TAR plus C-1 capital)", yLabel: "Projected mean return"});
  var g = f.g.append("g").attr("clip-path", f.clip);
  g.append("path").attr("d", cloudPath(ALL, function (i) { return x(A.adj[i]); }, function (i) { return y(P.port_mean[i]); }, 1.5)).attr("fill", T.dot).attr("opacity", 0.45);
  var rfr = S.reference_front;
  g.append("path").attr("d", d3.line().x(function (k) { return x(rfr.tar[k]); }).y(function (k) { return y(rfr.ret[k]); })(d3.range(rfr.tar.length))).attr("fill", "none").attr("stroke", T.ink2).attr("stroke-dasharray", "3 3");
  var hover = [];
  KEY_ROUNDS.forEach(function (r, n) {
    var fr = frontierUpTo(r), last = n === KEY_ROUNDS.length - 1;
    g.append("path").attr("d", d3.line().x(function (k) { return x(EV.tar[k]); }).y(function (k) { return y(EV.ret[k]); })(fr))
      .attr("fill", "none").attr("stroke", cols[n]).attr("stroke-width", last ? 2.4 : 1.8);
    g.append("g").selectAll("circle").data(fr).join("circle").attr("cx", function (k) { return x(EV.tar[k]); }).attr("cy", function (k) { return y(EV.ret[k]); })
      .attr("r", last ? 3.2 : 2.6).attr("fill", cols[n]);
    fr.forEach(function (k) { hover.push([k, r]); });
  });
  var pts = hover.map(function (h) { return [x(EV.tar[h[0]]), y(EV.ret[h[0]])]; }), del = d3.Delaunay.from(pts);
  f.g.append("rect").attr("width", f.iw).attr("height", f.ih).attr("fill", "transparent").on("pointermove", function (ev) {
    var p = d3.pointer(ev, f.g.node()), j = del.find(p[0], p[1]), k = hover[j][0], dx = pts[j][0] - p[0], dy = pts[j][1] - p[1];
    if (Math.sqrt(dx * dx + dy * dy) > 20) { hideTip(f); return; }
    showTip(f, "<b>Found " + (EV.round[k] === 0 ? "in the initial set" : "in round " + EV.round[k]) + "</b>" + KEYS.map(function (kk, jj) { return row(SHORT[kk], (EV.w[k][jj] * 100).toFixed(1) + "%"); }).join("") +
      row("Adjusted TAR", pct(EV.tar[k], 2)) + row("Projected mean", pct(EV.ret[k])), pts[j][0], pts[j][1]);
  }).on("pointerleave", function () { hideTip(f); });
  var ad = S.trace_adaptive.map(function (p) { return [p[0], p[1] / S.hv_ref]; }), rd = S.trace_random.map(function (p) { return [p[0], p[1] / S.hv_ref]; });
  lineChart(document.getElementById("hv"), {title: "Share of the best-known frontier found", square: true, xLog: true, xDom: [80, 6000],
    xAxis: function (xs) { return d3.axisBottom(xs).tickValues([100, 200, 500, 1000, 2000, N]).tickFormat(d3.format(",")); },
    series: [{pts: ad, color: T.ink3, w: 1.6}, {pts: rd, color: T.ink3, w: 1.6, dash: "4 3", dots: true, r: 2.4}],
    marks: [{x: N, y: S.hv_grid / S.hv_ref, color: T.ink, label: "All " + N.toLocaleString() + " portfolios", dx: -9, dy: -10, anchor: "end"}]
      .concat(KEY_ROUNDS.map(function (r, n) { var q = ad[Math.min(r, ad.length - 1)]; return {x: q[0], y: q[1], color: cols[n], size: 5.5, label: n === 0 || n === KEY_ROUNDS.length - 1 ? pct(q[1], 1) : null, dx: 9, dy: n === 0 ? 4 : 16}; })),
    yDom: [Math.min(0.7, d3.min(rd, function (p) { return p[1]; }) - 0.02), 1.02], yTick: tickPct0, xLabel: "Worst-case TAR evaluations (log scale)", yLabel: "Share of frontier area", aria: "Search convergence"});
}
chart(document.getElementById("search"), drawSearch);

function legends() {
  legend("hist-legend", [{label: "Efficient portfolios", color: T.front, dot: true}, {label: "Exact frontier", color: T.front, line: true}, {label: "Other portfolios", color: T.dot, dot: true}]);
  legend("adj-legend", [{label: "Efficient portfolios", color: T.front, dot: true}, {label: "Efficient on the mean–TAR frontier (Figure 4)", color: T.prior, dot: true}, {label: "Other portfolios", color: T.dot, dot: true}]);
  legend("proj-legend", [{label: "Efficient portfolios", color: T.front, dot: true}, {label: "Exact frontier", color: T.front, line: true}, {label: "Other portfolios", color: T.dot, dot: true}]);
  legend("tar-legend", [{label: "Efficient portfolios", color: T.front, dot: true}, {label: "Other portfolios", color: T.dot, dot: true}]);
  var rc = roundColors();
  legend("search-legend", KEY_ROUNDS.map(function (r, n) { return {label: (r === 0 ? "Initial set" : "After round " + r) + " (" + runsAfter(r) + " evaluations)", color: rc[n], line: true}; })
    .concat([{label: "Random sampling, same budget", color: T.ink3, line: true, dash: true}, {label: "Best-known frontier", color: T.ink2, line: true, dash: true}]));
}
legends();

function renderChip() {
  var el = document.getElementById("chip"); if (!el) return;
  if (pin.i == null) { el.classList.remove("on"); el.innerHTML = ""; return; }
  var i = pin.i;
  var stack = '<span class="stack" aria-hidden="true">' + KEYS.map(function (k, j) { return W[i][j] > 0 ? '<span style="width:' + W[i][j] * 100 + "%;background:" + T.a[k] + '"></span>' : ""; }).join("") + "</span>";
  var html = '<div class="chip-row">' + stack + '<span class="chip-t"><b>Pinned #' + i + "</b> TAR " + pct(A.tar[i], 1) + '</span><button type="button" id="chip-more" aria-expanded="' + chipOpen + '">' +
    (chipOpen ? "Less" : "Details") + '</button><button type="button" id="chip-clear" aria-label="Clear pinned portfolio">Clear</button></div>';
  if (chipOpen) html += '<div class="wl">' + KEYS.map(function (k, j) { return '<span><span class="swatch" style="background:' + T.a[k] + '"></span>' + SHORT[k] + " " + (W[i][j] * 100).toFixed(1) + "%</span>"; }).join("") + "</div>" +
    '<div class="grid"><span>Historical return, volatility</span><span>' + pct(H.port_mean[i]) + ", " + pct(H.port_sd[i]) + "</span><span>Projected mean, std. dev.</span><span>" +
    pct(P.port_mean[i]) + ", " + pct(P.port_sd[i]) + "</span><span>Worst-case TAR, SERT</span><span>" + pct(A.tar[i], 1) + "</span><span>Adjusted TAR (with C-1)</span><span>" + pct(A.adj[i], 1) + "</span></div>";
  el.innerHTML = html; el.classList.add("on");
  document.getElementById("chip-clear").addEventListener("click", function () { setPin(null); });
  document.getElementById("chip-more").addEventListener("click", function () { chipOpen = !chipOpen; renderChip(); });
}
window.__ef = {setPin: setPin};
})();

// Tables: give every body row in a table the height of its tallest row
function equalRows() {
  document.querySelectorAll(".table-wrap table").forEach(function (tb) {
    var rows = tb.querySelectorAll("tbody tr");
    rows.forEach(function (r) { r.style.height = ""; });
    var h = 0;
    rows.forEach(function (r) { h = Math.max(h, r.getBoundingClientRect().height); });
    rows.forEach(function (r) { r.style.height = Math.ceil(h) + "px"; });
  });
}
equalRows();
var eqT; window.addEventListener("resize", function () { clearTimeout(eqT); eqT = setTimeout(equalRows, 150); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalRows);

