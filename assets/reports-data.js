/* Shared report library data and card markup for Sample A and Sample B. */
(function () {
  "use strict";

  var REPORTS = [
    {
      id: "esg-overview",
      title: "ESG & Sustainability Overview",
      category: "Reference briefing",
      meta: "Group - December 2026",
      note: "A plain-language briefing on Planet, People and Profit, the 16 proposed material topics, evidence status and reporting direction. Compiled summary, not an assured sustainability report.",
      cover: "report-esg-cover.webp",
      alt: "Cover of the ESG & Sustainability Overview briefing",
      href: "assets/docs/Akij-Resource-ESG-Overview-2026.pdf",
      filename: "Akij-Resource-ESG-Overview-2026.pdf",
      size: "447 KB",
      pages: 6,
      badge: "Download PDF",
      available: true
    },
    {
      id: "community-impact",
      title: "Community Impact Summary 2025",
      category: "Community report",
      meta: "Sheikh Fariq Uddin Welfare Trust - 2025",
      note: "Healthcare, food, education, winter clothing and emergency relief highlights compiled from SFUWT Activities 2025.",
      cover: "report-community-cover.webp",
      alt: "Cover of the Community Impact Summary 2025",
      href: "assets/docs/Community-Impact-Summary-2025.pdf",
      filename: "Community-Impact-Summary-2025.pdf",
      size: "916 KB",
      pages: 3,
      badge: "Download PDF",
      available: true
    },
    {
      id: "corporate-profile",
      title: "Corporate Profile Summary 2025",
      category: "Company profile",
      meta: "Group - April 2025 reference facts",
      note: "A concise summary of the group, portfolio shape, values, certifications and recognition facts. Compiled summary, not the official corporate profile.",
      cover: "report-corporate-cover.webp",
      alt: "Cover of the Corporate Profile Summary 2025",
      href: "assets/docs/Corporate-Profile-Summary-2025.pdf",
      filename: "Corporate-Profile-Summary-2025.pdf",
      size: "379 KB",
      pages: 3,
      badge: "Download PDF",
      available: true
    },
    {
      id: "sfuwt-activities",
      title: "SFUWT Activities 2025",
      category: "Source report",
      meta: "Sheikh Fariq Uddin Welfare Trust - 2025",
      note: "The full 12-slide 2025 activities report prepared by the SFUWT team. Source for the community figures used on this site.",
      cover: "report-sfuwt-cover.webp",
      alt: "Cover of the SFUWT Activities 2025 source report",
      href: "assets/docs/SFUWT-Activities-2025.pdf",
      filename: "SFUWT-Activities-2025.pdf",
      size: "3.9 MB",
      pages: 12,
      badge: "Download PDF",
      available: true
    }
  ];

  var PIPELINE = [
    {
      title: "Group Sustainability / ESG Report",
      meta: "Group - in preparation",
      note: "The first group report is being aligned to GRI with IFRS S1/S2 climate disclosure direction. No publication date is claimed.",
      badge: "In preparation"
    },
    {
      title: "AKIJ Cement ESG Report 2023-24",
      meta: "Akij Cement - 2023-24",
      note: "Exists internally. Publication approval and a web-optimised PDF are required before it can be released here.",
      badge: "Not yet published"
    },
    {
      title: "Supplier Code of Conduct",
      meta: "Group - version to be confirmed",
      note: "Ethical and sustainable sourcing expectations. The final approved version is to be located and published here.",
      badge: "In preparation"
    }
  ];

  var ICON_DOWNLOAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"></path><path d="M7 10l5 5 5-5"></path><path d="M4 20h16"></path></svg>';
  var ICON_EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"></path><circle cx="12" cy="12" r="2.6"></circle></svg>';

  function cardHtml(r, index) {
    return '<article class="report-card reveal" data-report="' + r.id + '">' +
      '<div class="report-cover">' +
        '<img src="assets/img/' + r.cover + '" alt="' + r.alt + '" loading="lazy" decoding="async" />' +
        '<span class="report-pages">' + r.pages + ' pages</span>' +
      '</div>' +
      '<div class="report-body">' +
        '<span class="report-tag">' + r.category + '</span>' +
        '<p class="report-meta">' + r.meta + ' <span>PDF &middot; ' + r.size + '</span></p>' +
        '<h3 class="report-title">' + r.title + '</h3>' +
        '<p class="report-desc">' + r.note + '</p>' +
        '<div class="report-actions">' +
          '<a class="report-download" href="' + r.href + '" download="' + r.filename + '" data-download="' + r.filename + '">' + ICON_DOWNLOAD + '<span>' + r.badge + '</span></a>' +
          '<a class="report-view" href="' + r.href + '" target="_blank" rel="noreferrer">' + ICON_EYE + '<span>Preview</span></a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function pipelineHtml(item) {
    return '<div class="pipeline-item">' +
      '<div><h3>' + item.title + '</h3><p><strong>' + item.meta + '</strong> ' + item.note + '</p></div>' +
      '<span class="pipeline-badge"><i aria-hidden="true"></i>' + item.badge + '</span>' +
    '</div>';
  }

  window.AKIJ_REPORTS = REPORTS;
  window.AKIJ_REPORT_PIPELINE = PIPELINE;
  window.AKIJ_RENDER_REPORTS = function (container) {
    if (!container) return;
    var cards = REPORTS.filter(function (r) { return r.available; }).map(cardHtml).join("");
    var pipeline = PIPELINE.map(pipelineHtml).join("");
    container.innerHTML =
      '<div class="report-grid">' + cards + '</div>' +
      '<div class="report-pipeline-wrap">' +
        '<div class="report-pipeline-head"><span class="pipeline-kicker">Reporting pipeline</span><h3>In preparation or not yet published</h3><p>These documents are shown for transparency only. They become downloadable once approved and publication-ready.</p></div>' +
        '<div class="report-pipeline">' + pipeline + '</div>' +
      '</div>';
    container.setAttribute("data-reports-ready", "true");
    if (window.AkijMotion && typeof window.AkijMotion.refresh === "function") window.AkijMotion.refresh();
    document.dispatchEvent(new CustomEvent("akij:reports-rendered", { detail: { container: container } }));
  };
})();
