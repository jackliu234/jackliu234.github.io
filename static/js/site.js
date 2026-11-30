(function () {
  "use strict";

  // ---- dark mode toggle (follows the OS until the visitor picks one)
  var root = document.documentElement;
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = root.dataset.theme ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var next = current === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // ---- click-to-zoom for images inside posts
  var mask = document.getElementById("mask");
  var maskImg = document.getElementById("mask-image");
  document.querySelectorAll(".post-content img").forEach(function (img) {
    if (img.closest("a")) return;
    img.addEventListener("click", function () {
      maskImg.src = img.currentSrc || img.src;
      maskImg.alt = img.alt;
      mask.hidden = false;
      document.body.classList.add("no-scroll");
    });
  });
  function closeMask() { mask.hidden = true; document.body.classList.remove("no-scroll"); }
  if (mask) mask.addEventListener("click", closeMask);

  // ---- album lightbox with previous / next
  var gallery = document.querySelector("[data-gallery]");
  var lb = document.getElementById("lightbox");
  if (gallery && lb) {
    var links = Array.prototype.slice.call(gallery.querySelectorAll("a"));
    var lbImg = lb.querySelector(".lb-image");
    var count = lb.querySelector(".lb-count");
    var index = 0;

    var show = function (i) {
      index = (i + links.length) % links.length;
      lbImg.src = links[index].href;
      lbImg.alt = links[index].querySelector("img").alt;
      count.textContent = (index + 1) + " / " + links.length;
      [index + 1, index - 1].forEach(function (j) {  // preload neighbours
        var n = links[(j + links.length) % links.length];
        if (n) new Image().src = n.href;
      });
    };
    var open = function (i) { show(i); lb.hidden = false; document.body.classList.add("no-scroll"); };
    var close = function () { lb.hidden = true; lbImg.removeAttribute("src"); document.body.classList.remove("no-scroll"); };

    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) { e.preventDefault(); open(i); });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); show(index - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); show(index + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });

    var startX = null;
    lb.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "ArrowRight") show(index + 1);
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "Escape") close();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mask && !mask.hidden) closeMask();
  });
})();
