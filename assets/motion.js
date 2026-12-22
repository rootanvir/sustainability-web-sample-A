/* Shared motion helpers: scroll progress, back to top, count-up stats, download feedback. */
(function () {
  "use strict";

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var docEl = document.documentElement;
  var progressBar = null;
  var topButton = null;
  var topRing = null;
  var toast = null;
  var toastTimer = null;
  var ticking = false;
  var counterObserver = null;
  var COUNTER_SELECTOR = ".stat-grid strong, .stat-box strong, .hero-stats strong, .community-stats strong, .comm-stats strong, .facts-grid strong, .fact-card strong, .sustain-stat strong, .home-comm-stats strong";
  var RING_LENGTH = 131.95;
  var finePointer = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  var cursorGlow = null;
  var glowX = 0, glowY = 0, glowTX = 0, glowTY = 0, glowRaf = 0;
  var SPOT_SELECTOR = ".biz-card, .news-card, .community-card, .plain-card, .report-card, .biz-tile, .stat-box, .sustain-stat, .focus-tile, .plain-tile, .comm-card, .value-tile, .kpi-card";
  var MAGNET_SELECTOR = ".pill-btn, .btn, .report-download, .arrow-link";

  function buildUi() {
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.className = "akij-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.appendChild(progressBar);
    }
    if (!topButton) {
      topButton = document.createElement("button");
      topButton.type = "button";
      topButton.className = "akij-top";
      topButton.setAttribute("aria-label", "Back to top");
      topButton.innerHTML =
        '<svg class="akij-top-ring" viewBox="0 0 48 48" aria-hidden="true">' +
          '<circle class="akij-top-track" cx="24" cy="24" r="21"></circle>' +
          '<circle class="akij-top-prog" cx="24" cy="24" r="21"></circle>' +
        '</svg>' +
        '<svg class="akij-top-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"></path><path d="M6 11l6-6 6 6"></path></svg>';
      topButton.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      });
      document.body.appendChild(topButton);
      topRing = topButton.querySelector(".akij-top-prog");
    }
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "akij-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.innerHTML =
        '<span class="akij-toast-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"></path></svg></span>' +
        '<div><strong data-toast-title>Download started</strong><span data-toast-detail></span></div>';
      document.body.appendChild(toast);
    }
  }

  function updateScroll() {
    ticking = false;
    var sc = window.pageYOffset || docEl.scrollTop || 0;
    var max = Math.max(1, docEl.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, sc / max));
    if (progressBar) progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (topButton) topButton.classList.toggle("is-visible", sc > 620);
    if (topRing) topRing.style.strokeDashoffset = (RING_LENGTH * (1 - p)).toFixed(2);
  }

  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScroll);
  }

  function showToast(title, detail) {
    if (!toast) buildUi();
    if (!toast) return;
    var t = toast.querySelector("[data-toast-title]");
    var d = toast.querySelector("[data-toast-detail]");
    if (t) t.textContent = title;
    if (d) d.textContent = detail;
    toast.classList.remove("is-visible");
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 3600);
  }

  function formatCounter(value, decimals, comma) {
    if (decimals > 0) return value.toFixed(decimals);
    var rounded = Math.round(value);
    if (comma) return rounded.toLocaleString("en-US");
    return String(rounded);
  }

  function animateCounter(el) {
    if (el.dataset.countDone === "1") return;
    el.dataset.countDone = "1";
    var target = parseFloat(el.dataset.countTarget || "0");
    var prefix = el.dataset.countPrefix || "";
    var suffix = el.dataset.countSuffix || "";
    var comma = el.dataset.countComma === "1";
    var decimals = parseInt(el.dataset.countDec || "0", 10);
    var duration = 1250;
    var started = null;
    function step(ts) {
      if (started === null) started = ts;
      var p = Math.min(1, (ts - started) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + formatCounter(target * eased, decimals, comma) + suffix;
      if (p < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = el.dataset.countText || (prefix + formatCounter(target, decimals, comma) + suffix);
      }
    }
    window.requestAnimationFrame(step);
  }

  function initCounters(root) {
    if (reduce || !("IntersectionObserver" in window)) return;
    if (!counterObserver) {
      counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            counterObserver.unobserve(entry.target);
            animateCounter(entry.target);
          }
        });
      }, { threshold: 0.35 });
    }
    var scope = root || document;
    var els = scope.querySelectorAll(COUNTER_SELECTOR);
    Array.prototype.forEach.call(els, function (el) {
      if (el.dataset.countReady === "1") return;
      var text = (el.textContent || "").trim();
      var m = text.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/);
      if (!m) return;
      var num = parseFloat(m[2].replace(/,/g, ""));
      if (!isFinite(num)) return;
      el.dataset.countReady = "1";
      el.dataset.countText = text;
      el.dataset.countTarget = String(num);
      el.dataset.countPrefix = m[1];
      el.dataset.countSuffix = m[3];
      el.dataset.countComma = m[2].indexOf(",") >= 0 ? "1" : "0";
      el.dataset.countDec = String((m[2].split(".")[1] || "").length);
      el.setAttribute("aria-label", text);
      el.textContent = m[1] + "0" + m[3];
      counterObserver.observe(el);
    });
  }

  function initCursorGlow() {
    if (reduce || !finePointer || cursorGlow) return;
    cursorGlow = document.createElement("div");
    cursorGlow.className = "akij-cursor-glow";
    cursorGlow.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursorGlow);
    glowX = glowTX = window.innerWidth / 2;
    glowY = glowTY = window.innerHeight / 2;

    function tickGlow() {
      glowX += (glowTX - glowX) * 0.14;
      glowY += (glowTY - glowY) * 0.14;
      cursorGlow.style.transform = "translate3d(" + glowX.toFixed(1) + "px," + glowY.toFixed(1) + "px,0)";
      if (Math.abs(glowTX - glowX) > 0.4 || Math.abs(glowTY - glowY) > 0.4) {
        glowRaf = window.requestAnimationFrame(tickGlow);
      } else {
        glowRaf = 0;
      }
    }

    document.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      glowTX = e.clientX;
      glowTY = e.clientY;
      if (!cursorGlow.classList.contains("is-visible")) {
        glowX = glowTX;
        glowY = glowTY;
        cursorGlow.classList.add("is-visible");
      }
      if (!glowRaf) glowRaf = window.requestAnimationFrame(tickGlow);
    }, { passive: true });
    document.addEventListener("mouseleave", function () { cursorGlow.classList.remove("is-visible"); });
    window.addEventListener("blur", function () { cursorGlow.classList.remove("is-visible"); });
  }

  function initHeroFlares(root) {
    if (reduce || !finePointer) return;
    var heroes = (root || document).querySelectorAll(".hero-slider, .hero-video");
    Array.prototype.forEach.call(heroes, function (hero) {
      if (hero.dataset.flaresReady === "1") return;
      hero.dataset.flaresReady = "1";
      var targets = [];
      if (hero.classList.contains("hero-slider")) {
        Array.prototype.forEach.call(hero.querySelectorAll(".slide"), function (slide) {
          var flare = slide.querySelector(".akij-hero-flare");
          if (!flare) {
            flare = document.createElement("span");
            flare.className = "akij-hero-flare";
            flare.setAttribute("aria-hidden", "true");
            var content = slide.querySelector(".slide-content");
            if (content) slide.insertBefore(flare, content);
            else slide.appendChild(flare);
          }
          targets.push(flare);
        });
      } else {
        var videoFlare = hero.querySelector(".akij-hero-flare");
        if (!videoFlare) {
          videoFlare = document.createElement("span");
          videoFlare.className = "akij-hero-flare";
          videoFlare.setAttribute("aria-hidden", "true");
          hero.appendChild(videoFlare);
        }
        targets.push(videoFlare);
      }
      hero.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var rect = hero.getBoundingClientRect();
        var px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        var py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
        targets.forEach(function (flare) {
          flare.style.setProperty("--fx", px.toFixed(1) + "%");
          flare.style.setProperty("--fy", py.toFixed(1) + "%");
        });
        hero.classList.add("is-hero-hover");
      }, { passive: true });
      hero.addEventListener("pointerleave", function () { hero.classList.remove("is-hero-hover"); });
    });
  }

  function initMagnetic(root) {
    if (reduce || !finePointer) return;
    var els = (root || document).querySelectorAll(MAGNET_SELECTOR);
    Array.prototype.forEach.call(els, function (el) {
      if (el.dataset.magnetReady === "1" || el.disabled) return;
      el.dataset.magnetReady = "1";
      el.classList.add("akij-magnetic");
      el.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var r = el.getBoundingClientRect();
        var dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 5.5;
        var dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 3.5;
        dx = Math.max(-5.5, Math.min(5.5, dx));
        dy = Math.max(-3.5, Math.min(3.5, dy));
        el.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0)";
      });
      function resetMagnet() { el.style.transform = ""; }
      el.addEventListener("pointerleave", resetMagnet);
      el.addEventListener("blur", resetMagnet);
    });
  }

  function initSpotlights(root) {
    if (reduce || !finePointer) return;
    var hosts = (root || document).querySelectorAll(SPOT_SELECTOR);
    Array.prototype.forEach.call(hosts, function (host) {
      if (host.dataset.spotReady === "1") return;
      host.dataset.spotReady = "1";
      host.classList.add("akij-spot-host");
      var spot = document.createElement("span");
      spot.className = "akij-spot";
      spot.setAttribute("aria-hidden", "true");
      host.appendChild(spot);
      host.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var r = host.getBoundingClientRect();
        var x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
        var y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
        spot.style.setProperty("--sx", x.toFixed(1) + "%");
        spot.style.setProperty("--sy", y.toFixed(1) + "%");
      }, { passive: true });
    });
  }

  function initTiltCards(root) {
    if (reduce || !finePointer) return;
    var cards = (root || document).querySelectorAll(".report-card");
    Array.prototype.forEach.call(cards, function (card) {
      if (card.dataset.tiltReady === "1") return;
      card.dataset.tiltReady = "1";
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var r = card.getBoundingClientRect();
        var nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        var ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        card.style.setProperty("--cover-tx", (nx * 6).toFixed(1) + "px");
        card.style.setProperty("--cover-ty", (ny * 4).toFixed(1) + "px");
        card.style.setProperty("--gx", (50 + nx * 44).toFixed(1) + "%");
        card.style.setProperty("--gy", (50 + ny * 44).toFixed(1) + "%");
      }, { passive: true });
      function resetTilt() {
        card.style.setProperty("--cover-tx", "0px");
        card.style.setProperty("--cover-ty", "0px");
        card.style.setProperty("--gx", "50%");
        card.style.setProperty("--gy", "50%");
      }
      card.addEventListener("pointerleave", resetTilt);
    });

    var wheel = (root || document).querySelector(".sdg-wheel");
    if (wheel && wheel.dataset.wheelTilt !== "1") {
      wheel.dataset.wheelTilt = "1";
      var wheelZone = wheel.closest(".sdg-wheel-block") || wheel;
      wheelZone.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var r = wheel.getBoundingClientRect();
        var nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        var ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        wheel.style.setProperty("--sdg-ry", (nx * 3.2).toFixed(2) + "deg");
        wheel.style.setProperty("--sdg-rx", (-ny * 2.4).toFixed(2) + "deg");
      }, { passive: true });
      wheelZone.addEventListener("pointerleave", function () {
        wheel.style.setProperty("--sdg-ry", "0deg");
        wheel.style.setProperty("--sdg-rx", "0deg");
      });
    }
  }

  function initMouseMotion(root) {
    if (reduce || !finePointer) return;
    initCursorGlow();
    initHeroFlares(root);
    initMagnetic(root);
    initSpotlights(root);
    initTiltCards(root);
  }

  function bindRipples() {
    if (reduce || !finePointer) return;
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      var target = e.target && e.target.closest ? e.target.closest(".pill-btn, .btn, .report-download, .akij-top") : null;
      if (!target || target.disabled) return;
      var r = target.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 1.5;
      var ripple = document.createElement("span");
      ripple.className = "akij-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.width = size + "px";
      ripple.style.height = size + "px";
      ripple.style.left = (e.clientX - r.left - size / 2) + "px";
      ripple.style.top = (e.clientY - r.top - size / 2) + "px";
      target.classList.add("akij-ripple-host");
      target.appendChild(ripple);
      window.setTimeout(function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 680);
    }, { passive: true });
  }

  function refresh() {
    if (document.readyState === "loading") return;
    initCounters(document);
    initMouseMotion(document);
    requestScrollUpdate();
  }

  function bindEvents() {
    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    window.addEventListener("resize", requestScrollUpdate, { passive: true });

    document.addEventListener("click", function (e) {
      var link = e.target && e.target.closest ? e.target.closest("a[download]") : null;
      if (!link) return;
      var file = link.getAttribute("download") || link.getAttribute("data-download") || "Report PDF";
      link.classList.remove("is-downloading");
      void link.offsetWidth;
      link.classList.add("is-downloading");
      window.setTimeout(function () { link.classList.remove("is-downloading"); }, 900);
      showToast("Download started", file);
    });

    if ("MutationObserver" in window) {
      var main = document.getElementById("app") || document.querySelector("main");
      if (main) {
        var mo = new MutationObserver(function () { window.setTimeout(refresh, 40); });
        mo.observe(main, { attributes: true, attributeFilter: ["hidden"], subtree: true });
      }
    }
    document.addEventListener("akij:reports-rendered", function () { window.setTimeout(refresh, 20); });
  }

  function boot() {
    buildUi();
    bindEvents();
    bindRipples();
    refresh();
    window.addEventListener("load", refresh);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.AkijMotion = {
    refresh: refresh,
    toast: showToast,
    reduceMotion: reduce
  };
})();
