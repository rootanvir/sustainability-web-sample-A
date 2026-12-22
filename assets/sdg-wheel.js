/* Interactive SDG wheel built over the supplied Sus.svg artwork.
   Shared by Sample A and Sample B. No dependencies. */
(function () {
  "use strict";

  var GOALS = [
    { n: 1, title: "No Poverty", short: "End poverty in all its forms everywhere.", color: "#e5243b" },
    { n: 2, title: "Zero Hunger", short: "End hunger, achieve food security and improve nutrition.", color: "#dda63a" },
    { n: 3, title: "Good Health and Well-being", short: "Ensure healthy lives and promote well-being for all ages.", color: "#4c9f38" },
    { n: 4, title: "Quality Education", short: "Ensure inclusive, equitable quality education for all.", color: "#c5192d" },
    { n: 5, title: "Gender Equality", short: "Achieve gender equality and empower all women and girls.", color: "#ff3a21" },
    { n: 6, title: "Clean Water and Sanitation", short: "Ensure safe water and sanitation for all.", color: "#26bde2" },
    { n: 7, title: "Affordable and Clean Energy", short: "Ensure affordable, reliable, clean energy for all.", color: "#fcc30b" },
    { n: 8, title: "Decent Work and Economic Growth", short: "Promote inclusive growth and decent work for all.", color: "#a21942" },
    { n: 9, title: "Industry, Innovation and Infrastructure", short: "Build resilient infrastructure and foster innovation.", color: "#fd6925" },
    { n: 10, title: "Reduced Inequalities", short: "Reduce inequality within and among countries.", color: "#dd1367" },
    { n: 11, title: "Sustainable Cities and Communities", short: "Make cities inclusive, safe, resilient and sustainable.", color: "#fd9d24" },
    { n: 12, title: "Responsible Consumption and Production", short: "Ensure sustainable consumption and production patterns.", color: "#bf8b2e" },
    { n: 13, title: "Climate Action", short: "Take urgent action to combat climate change and its impacts.", color: "#3f7e44" },
    { n: 14, title: "Life Below Water", short: "Conserve and sustainably use oceans, seas and marine resources.", color: "#0a97d9" },
    { n: 15, title: "Life on Land", short: "Protect land ecosystems, forests and biodiversity.", color: "#56c02b" },
    { n: 16, title: "Peace, Justice and Strong Institutions", short: "Promote peace, justice and strong institutions.", color: "#00689d" },
    { n: 17, title: "Partnerships for the Goals", short: "Strengthen global partnerships for sustainable development.", color: "#19486a" }
  ];

  /* Geometry measured from the supplied 1892 x 1887 artwork. */
  var CX = 925, CY = 925;
  var INNER = 326, OUTER = 637;
  var BADGE_R = 93;

  /* Outer icon centre points (same clockwise order as the source wheel). */
  var BADGE_POS = {
    17: [910, 117], 1: [1201, 169], 2: [1453, 321], 3: [1633, 554],
    4: [1717, 837], 5: [1693, 1132], 6: [1564, 1398], 7: [1348, 1599],
    8: [1073, 1708], 9: [779, 1711], 10: [502, 1608], 11: [282, 1411],
    12: [148, 1148], 13: [117, 854], 14: [195, 567], 15: [371, 333],
    16: [621, 174]
  };

  var RING_ORDER = [17, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

  function byNumber(n) {
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].n === n) return GOALS[i];
    return GOALS[0];
  }

  function polar(r, deg) {
    var a = deg * Math.PI / 180;
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
  }

  function fmt(p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }

  function wedgePath(centerDeg, inner, outer, gapDeg) {
    var half = (360 / 17) / 2 - (gapDeg || 0);
    var a0 = centerDeg - half, a1 = centerDeg + half;
    var os = polar(outer, a0), oe = polar(outer, a1);
    var ie = polar(inner, a1), is = polar(inner, a0);
    return "M " + fmt(os) + " A " + outer + " " + outer + " 0 0 1 " + fmt(oe) +
      " L " + fmt(ie) + " A " + inner + " " + inner + " 0 0 0 " + fmt(is) + " Z";
  }

  function buildGoalMarkup() {
    var sectors = "";
    var badges = "";
    RING_ORDER.forEach(function (n) {
      var g = byNumber(n);
      var angle = n === 17 ? 0 : n * (360 / 17);
      var hit = wedgePath(angle, INNER, OUTER, 0);
      var fill = wedgePath(angle, INNER + 2, OUTER - 2, 0.35);
      sectors += '<g class="sdg-sector" data-goal="' + n + '" role="button" tabindex="' +
        (n === 1 ? "0" : "-1") + '" aria-label="Goal ' + n + ", " + g.title + ". " + g.short +
        '">' +
        '<path class="sdg-sector-hit" d="' + hit + '"></path>' +
        '<path class="sdg-sector-fill" d="' + fill + '"></path></g>';

      var pos = BADGE_POS[n];
      badges += '<g class="sdg-badge" data-goal="' + n + '">' +
        '<circle class="sdg-badge-hit" cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + BADGE_R + '"></circle>' +
        '<circle class="sdg-badge-ring" cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + (BADGE_R - 2) + '"></circle></g>';
    });
    return { sectors: sectors, badges: badges };
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function defaultMarkup() {
    return '<span class="sdg-center-label">UN SDG wheel</span>' +
      '<span class="sdg-center-big" aria-hidden="true">17</span>' +
      '<span class="sdg-center-sub">Global Goals</span>' +
      '<span class="sdg-center-hint">Hover, tap or use arrow keys</span>';
  }

  function goalMarkup(g) {
    return '<span class="sdg-center-num"><i aria-hidden="true"></i>Goal ' + pad(g.n) + '</span>' +
      '<h3>' + g.title + '</h3>' +
      '<p>' + g.short + '</p>';
  }

  function init(root) {
    if (!root || root.getAttribute("data-sdg-ready") === "true") return;
    root.setAttribute("data-sdg-ready", "true");

    var parts = buildGoalMarkup();
    root.innerHTML =
      '<div class="sdg-viewport">' +
        '<div class="sdg-art">' +
          '<img class="sdg-art-img" src="assets/img/sdg-wheel.webp" width="1892" height="1887" alt="" aria-hidden="true" draggable="false" />' +
          '<svg class="sdg-overlay" viewBox="0 0 1892 1887" role="group" aria-label="The 17 UN Sustainable Development Goals. Use arrow keys to move between goals.">' +
            '<circle class="sdg-orbit-base" cx="925" cy="925" r="694"></circle>' +
            '<circle class="sdg-orbit" cx="925" cy="925" r="694"></circle>' +
            '<g class="sdg-sectors">' + parts.sectors + '</g>' +
            '<g class="sdg-badges">' + parts.badges + '</g>' +
          '</svg>' +
          '<div class="sdg-center" aria-hidden="true"><div class="sdg-center-inner" data-sdg-center></div></div>' +
        '</div>' +
      '</div>';

    var goalNodes = root.querySelectorAll(".sdg-sector, .sdg-badge");
    Array.prototype.forEach.call(goalNodes, function (node) {
      node.style.setProperty("--sdg-goal", byNumber(Number(node.dataset.goal)).color);
    });

    var art = root.querySelector(".sdg-art");
    var overlay = root.querySelector(".sdg-overlay");
    var center = root.querySelector("[data-sdg-center]");
    var sectors = Array.prototype.slice.call(root.querySelectorAll(".sdg-sector"));
    var badges = Array.prototype.slice.call(root.querySelectorAll(".sdg-badge"));
    var active = null;
    var pinned = null;
    var preview = null;
    var tabGoal = 1;
    var lastPointerType = "mouse";

    function paintCenter(goal) {
      center.innerHTML = goal ? goalMarkup(goal) : defaultMarkup();
      center.classList.remove("sdg-swap");
      void center.offsetWidth;
      center.classList.add("sdg-swap");
    }

    function updateTabindex() {
      sectors.forEach(function (s) {
        s.setAttribute("tabindex", Number(s.dataset.goal) === tabGoal ? "0" : "-1");
      });
    }

    function setActive(n, refocus) {
      var goal = n ? byNumber(n) : null;
      active = goal ? goal.n : null;
      root.classList.toggle("has-active", !!goal);
      if (goal) {
        root.style.setProperty("--sdg-goal", goal.color);
        root.setAttribute("data-active-goal", String(goal.n));
      } else {
        root.style.removeProperty("--sdg-goal");
        root.removeAttribute("data-active-goal");
      }
      sectors.forEach(function (s) {
        var on = Number(s.dataset.goal) === active;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-pressed", String(on));
      });
      badges.forEach(function (b) {
        b.classList.toggle("is-active", Number(b.dataset.goal) === active);
      });
      if (refocus) tabGoal = refocus;
      updateTabindex();
      paintCenter(goal);
    }

    function itemGoal(target) {
      var item = target && target.closest ? target.closest(".sdg-sector, .sdg-badge") : null;
      return item && overlay.contains(item) ? Number(item.dataset.goal) : null;
    }

    function focusGoal(n) {
      tabGoal = n;
      var s = sectors.filter(function (x) { return Number(x.dataset.goal) === n; })[0];
      if (s) s.focus();
      setActive(n, n);
    }

    overlay.addEventListener("pointerdown", function (e) {
      lastPointerType = e.pointerType || "mouse";
    });

    overlay.addEventListener("pointerover", function (e) {
      if (e.pointerType === "touch") return;
      var n = itemGoal(e.target);
      if (!n || preview === n) return;
      preview = n;
      setActive(n);
    });

    overlay.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      /* Moving from a badge ring across transparent hit areas keeps the wheel responsive. */
      var n = itemGoal(e.target);
      if (n && preview !== n) {
        preview = n;
        setActive(n);
      }
    });

    art.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      preview = null;
      if (document.activeElement && art.contains(document.activeElement)) return;
      setActive(pinned);
    });

    overlay.addEventListener("click", function (e) {
      var n = itemGoal(e.target);
      if (!n) return;
      if (pinned === n) {
        pinned = null;
        preview = null;
        if (document.activeElement && overlay.contains(document.activeElement)) document.activeElement.blur();
        if (lastPointerType === "mouse" && art.matches(":hover")) {
          preview = n;
          setActive(n);
        } else {
          setActive(null);
        }
      } else {
        pinned = n;
        preview = n;
        setActive(n, n);
      }
    });

    overlay.addEventListener("focusin", function (e) {
      var sec = e.target.closest ? e.target.closest(".sdg-sector") : null;
      if (!sec) return;
      var n = Number(sec.dataset.goal);
      if (tabGoal !== n) {
        tabGoal = n;
        updateTabindex();
      }
      if (active !== n) setActive(n);
    });

    overlay.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (art.contains(document.activeElement)) return;
        preview = null;
        setActive(pinned);
      }, 0);
    });

    overlay.addEventListener("keydown", function (e) {
      var sec = e.target.closest ? e.target.closest(".sdg-sector") : null;
      if (!sec) return;
      var n = Number(sec.dataset.goal);
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = n === 17 ? 1 : n + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = n === 1 ? 17 : n - 1;
      else if (e.key === "Home") next = 1;
      else if (e.key === "End") next = 17;
      else if (e.key === "Escape") {
        pinned = null;
        preview = null;
        setActive(null);
        sec.blur();
        return;
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        pinned = pinned === n ? null : n;
        preview = pinned;
        setActive(pinned || n, n);
        return;
      }
      if (next !== null) {
        e.preventDefault();
        focusGoal(next);
      }
    });

    paintCenter(null);
    updateTabindex();
  }

  function boot() {
    var nodes = document.querySelectorAll("[data-sdg-wheel]");
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.AkijSDG = { init: init, goals: GOALS };
})();
