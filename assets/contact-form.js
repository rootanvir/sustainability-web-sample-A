/* Shared contact form handler. Posts validated JSON to the local server inbox. */
(function () {
  "use strict";

  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form || form.getAttribute("data-contact-ready") === "true") return;
    form.setAttribute("data-contact-ready", "true");

    var ok = document.getElementById("form-success");
    var err = document.getElementById("form-error");
    var button = form.querySelector('button[type="submit"]');
    var originalLabel = button ? button.textContent : "";

    function show(el, text) {
      if (!el) return;
      el.textContent = text;
      el.hidden = false;
      if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function setBusy(busy) {
      if (!button) return;
      button.disabled = busy;
      button.setAttribute("aria-busy", busy ? "true" : "false");
      button.textContent = busy ? "Sending..." : originalLabel;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (ok) ok.hidden = true;
      if (err) err.hidden = true;

      var messageField = document.getElementById("c-msg");
      var message = messageField ? messageField.value.trim() : "";
      if (message.length < 10) {
        show(err, "Please include a message of at least 10 characters.");
        if (messageField) messageField.focus();
        return;
      }

      var payload = {
        name: document.getElementById("c-name") ? document.getElementById("c-name").value : "",
        contact: document.getElementById("c-contact") ? document.getElementById("c-contact").value : "",
        category: document.getElementById("c-cat") ? document.getElementById("c-cat").value : "General enquiry",
        message: message,
        website: document.getElementById("c-website") ? document.getElementById("c-website").value : ""
      };

      setBusy(true);
      fetch("/api/contact", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          return { ok: response.ok && data && data.ok === true, status: response.status };
        });
      }).then(function (result) {
        if (result.ok) {
          show(ok, "Thank you. Your message has been saved to the ESG contact inbox.");
          form.reset();
        } else if (result.status === 429) {
          show(err, "Too many messages sent from this device. Please wait a few minutes and try again.");
        } else if (result.status === 400) {
          show(err, "Please check the message length and try again.");
        } else {
          show(err, "Your message could not be sent. Please try again later.");
        }
      }).catch(function () {
        show(err, "Your message could not be sent. Please check your connection and try again.");
      }).then(function () {
        setBusy(false);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initContactForm);
  else initContactForm();
})();
