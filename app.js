(function () {
  "use strict";

  const IMG = "assets/img/";
  const CLUSTER_MEDIA = {
    "Industry & Construction": ["readymix-plant.webp", "Ready-mix batch plant with yellow and green silos"],
    "Logistics & Trade": ["shipping-port.webp", "Container port with gantry cranes and a tugboat"],
    "Agro & Food": ["agro-wetland.webp", "Wooden boats on a flooded wetland among green paddy fields"],
    "Technology & Services": ["nature-city.webp", "Dense city skyline with apartment buildings"],
    "Health & Lifestyle": ["nature-lake.webp", "Dark blue lake edged by green shoreline"],
    "Community": ["agro-fields.webp", "Farmers carrying fishing nets through a green paddy field"],
    "Group": ["bridge-river.webp", "Red steel truss bridge on brick piers beside a green steel bridge"]
  };

  const SBU_MEDIA = {
    ACCL: ["cement-plant.webp", "Cement plant with preheater tower and stack"],
    ARMCL: ["readymix-plant.webp", "Ready-mix batch plant with yellow and green silos"],
    ABSL: ["readymix-plant.webp", "Ready-mix batch plant with yellow and green silos"],
    iBOS: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    AAFL: ["agro-fields.webp", "Farmers carrying fishing nets through a green paddy field"],
    AEL: ["agro-wetland.webp", "Wooden boats on a flooded wetland among green paddy fields"],
    SFUWT: ["agro-fisherman.webp", "Fisherman holding a freshly caught fish beside his net in a pond"],
    ASLL: ["shipping-barges.webp", "Fleet of blue cargo barges on a river"],
    "ASLL-1": ["shipping-barges.webp", "Fleet of blue cargo barges on a river"],
    AIL: ["bridge-aerial.webp", "Red steel rail bridge and road bridge crossing a wide river"],
    ACL: ["shipping-boats.webp", "Traditional boats on a wide river near a sandbank"],
    ALL: ["shipping-port.webp", "Container port with gantry cranes and a tugboat"],
    AITL: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    BPL: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    ATL: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    NJL: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    AECL: ["nature-city.webp", "Dense city skyline with apartment buildings"],
    SATHS: ["nature-mountains.webp", "Mountain lake and green hills under a blue sky"],
    AMXL: ["bridge-river.webp", "Red steel truss bridge on brick piers beside a green steel bridge"],
    ALML: ["bridge-aerial.webp", "Red steel rail bridge and road bridge crossing a wide river"],
    AMPL: ["nature-lake.webp", "Dark blue lake edged by green shoreline"],
    FAL: ["nature-patchwork.webp", "Green patchwork of paddy fields around a village and pond"],
    HRML: ["nature-fields.webp", "Lush green fields and trees with a narrow water channel"]
  };

  const SBU_DESC = {
    ACCL: "Cement manufacturing. The corporate site notes sustainability practices including slag use; a full KPI baseline is in preparation.",
    ARMCL: "Ready-mix concrete. IMS ISO certificates were handed over by TUV AUSTRIA in November 2026; standard numbers are to be confirmed from certificate copies.",
    ABSL: "Building solutions. IMS ISO certificates were handed over via GSCS in November 2026; standard numbers are to be confirmed from certificate copies.",
    iBOS: "Software and IT services. ISO 27001:2022 certified (Bureau Veritas-UKAS), announced March 2025.",
    AAFL: "Animal feed. ISO 22000:2018, GMP and HACCP certified by Intertek (presented November 2026).",
    SFUWT: "The group's CSR arm: education, healthcare, housing, Zakat and relief programmes delivered through the Sheikh Fariq Uddin Welfare Trust.",
    ASLL: "Shipping and marine logistics. An IFC-supported fleet-renewal and decarbonisation roadmap is in progress toward IFC Performance Standards.",
    AIL: "Steel manufacturing. The Ispat FY2023-24 sustainability report is under internal review and is not published.",
    AEL: "Consumer essentials and food brands. Recognised at the ESG Excellence Awards 2026 for ESG Technology and Digital Innovation.",
    APFIL: "Polypropylene and packaging fibre manufacturing. Proposed material topics include recycled content, plastic leakage and chemical safety.",
    ACL: "Commodities trading and sourcing. Proposed material topics include responsible sourcing, logistics emissions and anti-corruption.",
    ALL: "Logistics and transport. Proposed material topics include fleet emissions, driver welfare and road safety."
  };

  const SBU_ROWS = [
    ["AAFL", "Akij Agro Feed", "Agro & Food"], ["AAIL", "AKIJ Automobile Industries", "Industry & Construction"],
    ["AALL", "AKIJ AgriLife", "Agro & Food"], ["AASL", "Akij Air Service", "Logistics & Trade"],
    ["ABL", "Akij Breeders", "Agro & Food"], ["ABM", "Akij Broadcast Media", "Technology & Services"],
    ["ABSL", "Akij Building Solutions", "Industry & Construction"], ["ACCL", "Akij Cement", "Industry & Construction"],
    ["ACEL", "AKIJ Consumer Electronics", "Health & Lifestyle"], ["ACL", "Akij Commodities", "Logistics & Trade"],
    ["AECL", "AKIJ E-Commerce", "Technology & Services"], ["AEFL", "Akij Electrofab", "Industry & Construction"],
    ["AEL", "Akij Essentials", "Agro & Food"], ["AENL", "Akij Engineering", "Industry & Construction"],
    ["AFL", "AKIJ Fisheries", "Agro & Food"], ["AHBL", "AKIJ Health & Beauty", "Health & Lifestyle"],
    ["AIL", "Akij Ispat", "Industry & Construction"], ["AITL", "Akij InfoTech", "Technology & Services"],
    ["ALEL", "Akij Light Engineering", "Industry & Construction"], ["ALL", "Akij Logistics", "Logistics & Trade"],
    ["AMPL", "Akij Mediplex", "Health & Lifestyle"], ["AMQL", "AKIJ Mediquip", "Health & Lifestyle"],
    ["AMXL", "AKIJ MoveX", "Logistics & Trade"], ["APFIL", "Akij Poly Fibre Industries", "Industry & Construction"],
    ["ARL", "Akij Resources (group)", "Group"], ["ARMCL", "Akij Ready Mix Concrete", "Industry & Construction"],
    ["ASLL", "Akij Shipping Line", "Logistics & Trade"], ["ASLL-1", "AKIJ Shipping Lines PTE (Singapore)", "Logistics & Trade"],
    ["ATL", "AKIJ Telecom", "Technology & Services"], ["BPL", "Blue Pill", "Health & Lifestyle"],
    ["BTL", "Bongo Traders", "Logistics & Trade"], ["BaTL", "Batayon Traders", "Logistics & Trade"],
    ["DiTCL", "Direct Trading", "Logistics & Trade"], ["DyTCL", "Daily Trading", "Logistics & Trade"],
    ["FAL", "Fariq Agro", "Agro & Food"], ["HRML", "Hashem Rice Mills", "Agro & Food"],
    ["MSIL", "Magnum Steel Industries", "Industry & Construction"], ["MTS", "M/S The Successors", "Logistics & Trade"],
    ["NJL", "Nextjobz", "Technology & Services"], ["NTL", "Nobayon Traders", "Logistics & Trade"],
    ["SATHS", "South Asia Travel & Hajj Service", "Technology & Services"], ["SFUWT", "Sheikh Fariq Uddin Welfare Trust (CSR)", "Community"],
    ["iBOS", "iBOS Limited", "Technology & Services"], ["ALML", "Akij Landmark", "Industry & Construction"]
  ];

  const ACTIVE = ["ACCL", "iBOS", "AAFL", "SFUWT"];

  const SBUS = SBU_ROWS.map(function (r) {
    const code = r[0], name = r[1], cluster = r[2];
    const media = SBU_MEDIA[code] || CLUSTER_MEDIA[cluster] || CLUSTER_MEDIA["Group"];
    return {
      code: code, name: name, cluster: cluster,
      description: SBU_DESC[code] || "ESG profile in preparation. Every SBU publishes the same profile structure: operations, material topics, initiatives, certifications and KPI data with stated boundaries.",
      status: ACTIVE.indexOf(code) >= 0 ? "Active" : "Profile in preparation",
      image: IMG + media[0], alt: media[1]
    };
  });

  const TOPICS = [
    ["GHG & process emissions (cement, steel, shipping)", "Environment"],
    ["Occupational health & safety", "Social"],
    ["Energy cost & transition", "Environment"],
    ["Air emissions, dust, community health", "Environment"],
    ["Water use & effluent", "Environment"],
    ["Waste, circularity, plastic leakage (Poly Fibre)", "Environment"],
    ["Human rights & labour rights (incl. supply chain)", "Social"],
    ["Food/feed safety & product safety", "Social"],
    ["Anti-corruption & ethics", "Governance"],
    ["Data privacy & cybersecurity (ISMS)", "Governance"],
    ["Biodiversity, land, quarrying, deforestation risk", "Environment"],
    ["Marine pollution, ballast water, spills", "Environment"],
    ["Diversity, inclusion, talent", "Social"],
    ["Community development & CSR outcomes", "Social"],
    ["Customer affordability & access", "Social"],
    ["AI ethics, e-waste (ICT SBUs)", "Governance"]
  ];

  const EVIDENCED = [
    ["ISO 22000:2018 + GMP + HACCP (Intertek)", "Akij Agro Feed only - presented 10 Nov 2026. Do not transfer to Essentials."],
    ["ISO 27001:2022 (Bureau Veritas-UKAS)", "iBOS Limited - announced 9 Mar 2025, valid to February 2028 per company."],
    ["IMS ISO certificates (TUV AUSTRIA)", "Akij Ready-Mix Concrete - handed over 21 Nov 2026; standard numbers to be confirmed from certificate copies."],
    ["IMS ISO certificates (GSCS)", "Akij Building Solutions - handed over 21 Nov 2026; standard numbers to be confirmed."],
    ["Highest Donor Organization 2025", "Akij Resource - Sheikh Fariq Uddin Welfare Trust, honoured by the Ministry of Social Welfare in 2025 for regular medical assistance through government hospital Patient Welfare Associations."],
    ["ESG Excellence Awards 2026", "Akij Essentials (ESG Technology and Digital Innovation) and Akij Agro Feed (External Supply Chain Collaboration) - UN Global Compact Network Bangladesh and ESG Institute."],
    ["National Livestock Awards 2026 - silver", "Akij Agro Feed - recognition reported in the press; final source URL to be verified before publication."],
    ["SDG Brand Champion Award 2025", "Akij Resource - Industry, Innovation and Infrastructure, Bangladesh Brand Forum."]
  ];
  const TARGETS = [
    ["ISO 14001 Environmental Management", "Cement, steel, ready-mix, feed, poly fibre - recommended target, not yet certified at group level."],
    ["ISO 45001 Occupational Health & Safety", "High-risk operations - recommended target."],
    ["ISO 50001 Energy Management", "Energy-intensive SBUs - recommended target."],
    ["ISO 14064 GHG quantification & verification", "Group GHG inventory - foundation for IFRS S2, CDP and SBTi."],
    ["SBTi science-based targets", "Only after a verified GHG baseline exists."],
    ["CDP disclosure", "Not yet disclosed; no score claimed."],
    ["EcoVadis rating", "Score only if assessed and shareable."]
  ];

  const NEWS = [
    { title: "Akij Shipping advances IFC-supported decarbonisation roadmap", date: "13 Dec 2026", category: "News", img: "akij-barge.webp", alt: "Akij Logistics barge at the cement plant jetty", summary: "The environmental and social gap analysis and fleet-renewal roadmap toward IFC Performance Standards are in progress. This is not a statement of compliance." },
    { title: "Ready-Mix and Building Solutions receive IMS ISO certificates", date: "21 Nov 2026", category: "Certification", img: "readymix-plant.webp", alt: "Ready-mix batch plant with yellow and green silos", summary: "Certificates handed over by TUV AUSTRIA and GSCS. Standard numbers will be published only after certificate copies are verified." },
    { title: "Akij Agro Feed receives ISO 22000, GMP and HACCP certifications", date: "10 Nov 2026", category: "Certification", img: "agro-fields.webp", alt: "Farmers carrying fishing nets through a green paddy field", summary: "Three food and feed-safety certifications presented by Intertek Bangladesh, scoped to Akij Agro Feed." },
    { title: "Sheikh Fariq Uddin Welfare Trust honoured as Highest Donor Organization 2025", date: "2025", category: "Award", img: "sfuwt-nitor-certificate.webp", alt: "Certificate of appreciation presented to Sheikh Fariq Uddin Welfare Trust - Akij Resource by NITOR", summary: "The Ministry of Social Welfare recognised Akij Resource - Sheikh Fariq Uddin Welfare Trust in 2025 for regular medical assistance to underprivileged patients through government hospital Patient Welfare Associations." },
    { title: "In 2025, SFUWT supported 3,700+ patients and 1,200 students", date: "2025", category: "Community", img: "csr-ration-bags.webp", alt: "Ration packs being distributed to women at a community programme", summary: "The Trust's 2025 activities also included food for 3,500+ people every month at four Dhaka locations, monthly medicine for 119 elderly residents and support for 10 autism schools." },
    { title: "Winter clothing and flood relief reach thousands across Bangladesh", date: "2025", category: "Community", img: "csr-uniforms.webp", alt: "Students in red uniforms with new school bags at an autism school", summary: "Winter clothing reached 4,981 people including 981 students at 9 autism schools in 9 districts; flood relief reached 10,000 beneficiaries and 25 ongoing welfare initiatives continue." },
    { title: "ESG Excellence Awards 2026 for Essentials and Agro Feed", date: "2026", category: "Award", img: "esg-award-2026.webp", alt: "Akij Resource team receiving an ESG Excellence Award 2026 certificate on stage", summary: "Akij Essentials (ESG Technology and Digital Innovation) and Akij Agro Feed (External Supply Chain Collaboration) recognised by UN Global Compact Network Bangladesh and the ESG Institute." },
    { title: "SDG Brand Champion Award 2025", date: "2025", category: "Award", img: "sdg-trophy.webp", alt: "SDG Brand Champion Awards trophy recognising Akij Resource", summary: "AKIJ Resource recognised in Industry, Innovation and Infrastructure by Bangladesh Brand Forum. An award is recognition, not an SDG performance claim." },
    { title: "iBOS Limited ISO 27001:2022 certified", date: "09 Mar 2025", category: "Certification", img: "nature-city.webp", alt: "Dense city skyline with apartment buildings", summary: "Information security management certification by Bureau Veritas-UKAS, valid to February 2028." }
  ];

  const REPORTS = window.AKIJ_REPORTS || [];

  const KPIS = [
    ["Scope 1 GHG emissions", "tCO2e"], ["Scope 2 GHG emissions (location-based)", "tCO2e"],
    ["Energy consumption", "MWh"], ["Water withdrawal", "m3"], ["Waste diverted from disposal", "%"],
    ["Lost-time injury frequency rate (LTIFR)", "per 1M hours"], ["Women in workforce", "%"],
    ["Training hours per employee", "hours"], ["Community investment", "BDT"]
  ];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; }

  /* ---------- render content ---------- */
  function renderNews() {
    const home = $("#home-news");
    if (home) {
      home.innerHTML = NEWS.slice(0, 3).map(newsCard).join("");
    }
    const grid = $("#news-grid");
    const filter = $("#news-filter");
    if (grid && filter) {
      const cats = ["All"].concat(Array.from(new Set(NEWS.map(function (n) { return n.category; }))));
      let active = "All";
      function paint() {
        const list = NEWS.filter(function (n) { return active === "All" || n.category === active; });
        grid.innerHTML = list.map(newsCard).join("");
        filter.innerHTML = cats.map(function (c) {
          return '<button type="button" class="' + (c === active ? "is-active" : "") + '" data-cat="' + c + '" aria-pressed="' + (c === active) + '">' + c + "</button>";
        }).join("");
      }
      filter.addEventListener("click", function (e) {
        const b = e.target.closest("button[data-cat]");
        if (!b) return; active = b.dataset.cat; paint();
      });
      paint();
    }
    function newsCard(n) {
      return '<article class="news-card reveal">' +
        '<div class="news-img"><img src="' + IMG + n.img + '" alt="' + n.alt + '" loading="lazy" /></div>' +
        '<div class="news-body"><div class="news-meta"><span class="tag">' + n.category + '</span><span class="news-date">' + n.date + '</span></div>' +
        '<h3>' + n.title + '</h3><p>' + n.summary + '</p></div></article>';
    }
  }

  function renderTopics() {
    const wrap = $("#material-topics");
    if (!wrap) return;
    wrap.innerHTML = TOPICS.map(function (t) {
      const cat = t[1].toLowerCase();
      return '<div class="topic-item reveal"><span class="topic-dot ' + cat + '" aria-hidden="true"></span><div><strong>' + t[0] + '</strong><span>' + t[1] + ' · PROPOSED</span></div></div>';
    }).join("");
  }

  function renderCerts() {
    const ev = $("#cert-evidenced"), tg = $("#cert-targets");
    if (ev) ev.innerHTML = EVIDENCED.map(function (c) { return "<li><strong>" + c[0] + "</strong><span>" + c[1] + "</span></li>"; }).join("");
    if (tg) tg.innerHTML = TARGETS.map(function (c) { return "<li><strong>" + c[0] + "</strong><span>" + c[1] + "</span></li>"; }).join("");
  }

  function renderImpact() {
    const hi = $("#impact-highlights");
    if (hi) {
      hi.innerHTML = EVIDENCED.map(function (c) {
        return '<article class="highlight-card reveal"><span class="tag">Evidenced</span><h3>' + c[0] + '</h3><p class="scope">' + c[1].split(" - ")[0] + '</p><p>' + c[1] + '</p></article>';
      }).join("");
    }
    const kp = $("#impact-kpis");
    const rk = $("#reports-kpis");
    const html = KPIS.map(function (k) {
      return '<article class="kpi-card"><div class="kpi-label">' + k[0] + '</div><div class="kpi-value">Baseline in preparation</div><p>Unit: ' + k[1] + '. Published only with source, period and boundary once assured.</p></article>';
    }).join("");
    if (kp) kp.innerHTML = html;
    if (rk) rk.innerHTML = html;
  }

  function renderReports() {
    const list = $("#reports-list");
    if (list && window.AKIJ_RENDER_REPORTS) window.AKIJ_RENDER_REPORTS(list);
  }

  function renderSbus() {
    const grid = $("#sbu-grid"), clusterSel = $("#sbu-cluster"), search = $("#sbu-search"), count = $("#sbu-count"), dlg = $("#sbu-dialog");
    if (!grid) return;
    const clusters = ["All"].concat(Array.from(new Set(SBUS.map(function (s) { return s.cluster; }))));
    clusterSel.innerHTML = clusters.map(function (c) { return '<option value="' + c + '">' + (c === "All" ? "All clusters" : c) + "</option>"; }).join("");
    let q = "", cluster = "All";
    function paint() {
      const list = SBUS.filter(function (s) {
        return (cluster === "All" || s.cluster === cluster) &&
          (s.name.toLowerCase().indexOf(q) >= 0 || s.code.toLowerCase().indexOf(q) >= 0);
      });
      count.textContent = list.length + " of " + SBUS.length + " SBUs shown";
      grid.innerHTML = list.map(function (s, i) {
        return '<button type="button" class="sbu-card" data-code="' + s.code + '" aria-label="Open ' + s.name + ' profile">' +
          '<span class="sbu-img"><img src="' + s.image + '" alt="' + s.alt + '" loading="lazy" /></span>' +
          '<span class="sbu-body"><span class="sbu-code">' + s.code + '</span><h3>' + s.name + '</h3><p>' + s.cluster + '</p>' +
          '<span class="sbu-status ' + (s.status === "Active" ? "active" : "") + '">' + s.status + '</span></span></button>';
      }).join("");
    }
    search.addEventListener("input", function (e) { q = e.target.value.trim().toLowerCase(); paint(); });
    clusterSel.addEventListener("change", function (e) { cluster = e.target.value; paint(); });
    grid.addEventListener("click", function (e) {
      const btn = e.target.closest(".sbu-card"); if (!btn) return;
      const s = SBUS.find(function (x) { return x.code === btn.dataset.code; }); if (!s) return;
      $("#dlg-img").src = s.image; $("#dlg-img").alt = s.alt;
      $("#dlg-kicker").textContent = s.code + " · " + s.cluster;
      $("#dlg-title").textContent = s.name;
      $("#dlg-desc").textContent = s.description;
      $("#dlg-meta").innerHTML = '<span class="tag">' + s.status + '</span><span class="tag">Same profile template for every SBU</span>';
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    });
    $("#dlg-close").addEventListener("click", function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    paint();
  }

  /* ---------- router ---------- */
  const ROUTES = ["home", "about", "sustainability", "impact", "reports", "newsroom", "contact"];
  function currentRoute() {
    const h = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    return ROUTES.indexOf(h) >= 0 ? h : "home";
  }
  function setRoute(route, anchor) {
    $all(".page").forEach(function (p) { p.hidden = p.dataset.page !== route; });
    const activePage = document.querySelector('.page[data-page="' + route + '"]');
    if (activePage) {
      activePage.classList.remove("page-entering");
      void activePage.offsetWidth;
      activePage.classList.add("page-entering");
    }
    $all(".desktop-nav > a[data-route]").forEach(function (a) { a.classList.toggle("is-active", a.dataset.route === route); });
    document.querySelectorAll(".mobile-nav a").forEach(function (a) { if (a.dataset.route === route) a.classList.add("is-active"); else a.classList.remove("is-active"); });
    document.body.dataset.route = route;
    if (!anchor) window.scrollTo({ top: 0, behavior: "auto" });
    setTimeout(function () {
      if (anchor) {
        const target = document.getElementById(anchor);
        if (target) target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }
      observeReveals();
    }, 30);
  }
  function navigate() {
    const raw = window.location.hash.replace(/^#\/?/, "");
    const route = currentRoute();
    setRoute(route);
  }

  document.addEventListener("click", function (e) {
    const a = e.target.closest("a[data-route]");
    if (!a) return;
    const route = a.dataset.route, anchor = a.dataset.anchor;
    e.preventDefault();
    closeMobile();
    const targetHash = "#/" + route;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
      if (anchor) setTimeout(function () { setRoute(route, anchor); }, 40);
    } else {
      setRoute(route, anchor);
    }
  });
  window.addEventListener("hashchange", navigate);

  /* ---------- mobile menu ---------- */
  const toggle = $("#menu-toggle"), mobileNav = $("#mobile-nav");
  function closeMobile() { if (!mobileNav || mobileNav.hidden) return; mobileNav.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open menu"); }
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  /* ---------- hero slider ---------- */
  function initHero() {
    const slides = $all(".slide"), dots = $all(".hero-dot");
    if (!slides.length) return;
    let idx = 0, timer = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === idx);
        s.setAttribute("aria-hidden", String(i !== idx));
      });
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === idx);
        d.setAttribute("aria-selected", String(i === idx));
      });
      const activeSlide = slides[idx];
      activeSlide.classList.remove("slide-enter");
      void activeSlide.offsetWidth;
      activeSlide.classList.add("slide-enter");
      const count = $("#hero-count");
      if (count) count.textContent = "0" + (idx + 1) + " / 0" + slides.length;
    }
    function start() { if (reduced) return; stop(); timer = window.setInterval(function () { show(idx + 1); }, 6500); }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    const prev = $("#hero-prev"), next = $("#hero-next");
    if (prev) prev.addEventListener("click", function () { show(idx - 1); start(); });
    if (next) next.addEventListener("click", function () { show(idx + 1); start(); });
    dots.forEach(function (d) { d.addEventListener("click", function () { show(Number(d.dataset.goto)); start(); }); });
    const slider = $("#hero-slider");
    if (slider) {
      slider.addEventListener("mouseenter", stop);
      slider.addEventListener("mouseleave", start);
      slider.addEventListener("focusin", stop);
      slider.addEventListener("focusout", start);
    }
    show(0); start();
  }

  /* ---------- reveal ---------- */
  let io = null;
  function observeReveals() {
    const els = $all(".page:not([hidden]) .reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(function (e) { e.classList.add("in"); e.style.removeProperty("--reveal-delay"); });
      return;
    }
    if (io) io.disconnect();
    els.forEach(function (e) {
      const parent = e.parentElement;
      let index = 0;
      if (parent) {
        const siblings = Array.prototype.filter.call(parent.children, function (child) { return child.classList.contains("reveal"); });
        index = Math.max(0, siblings.indexOf(e));
      }
      e.style.setProperty("--reveal-delay", Math.min(index * 70, 350) + "ms");
      e.classList.remove("in");
    });
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  }

    /* ---------- init ---------- */
  renderNews(); renderTopics(); renderCerts(); renderImpact(); renderReports();
  initHero();
  navigate();
  observeReveals();
})();
