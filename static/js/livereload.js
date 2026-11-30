// Development only: reload the page when the dev server finishes a rebuild.
(function () {
  var version = null;
  setInterval(function () {
    fetch("/__version", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (v) {
      if (version === null) version = v;
      else if (v !== version) location.reload();
    }).catch(function () {});
  }, 1000);
})();
