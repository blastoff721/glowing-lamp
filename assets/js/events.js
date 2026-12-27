// Upcoming online events: region switcher and registration form.
(function () {
  // Google Apps Script web app that saves registrations to the Google Sheet.
  var SHEET_URL = "https://script.google.com/macros/s/AKfycby5wcUTHETfNqVAG7fMSG6ayrGUz7sq1xSt9oXEBkHSF8xjdXdlw8zzWadX0D35fkXqTw/exec";

  // ---------- Regions ----------
  var regions = document.querySelectorAll(".zones button");
  regions.forEach(function (button, index) {
    button.addEventListener("click", function () {
      regions.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      document.getElementById("zone-name").textContent = button.dataset.name;
      document.getElementById("cet-schedule").hidden = index !== 0;
      document.getElementById("zone-soon").hidden = index === 0;
    });
  });

  // ---------- Registration ----------
  var form = document.getElementById("register-form");
  if (!form) return;
  var done = document.getElementById("form-done");
  var error = document.getElementById("form-error");
  var submit = form.querySelector("button[type=submit]");
  var phone = form.elements.whatsapp;

  document.querySelectorAll("a[data-plan]").forEach(function (a) {
    a.addEventListener("click", function () {
      form.elements.plan.value = a.dataset.plan;
      form.hidden = false;
      done.hidden = true;
    });
  });

  phone.addEventListener("input", function () {
    var ok = /^(\+|00)[\d\s().\/-]+$/.test(phone.value.trim()) && /^\d{8,17}$/.test(phone.value.replace(/\D/g, ""));
    phone.setCustomValidity(ok || !phone.value ? "" : "Enter the full number with country code, for example +49 151 23456789.");
  });

  function fail() {
    error.textContent = "Your registration was not saved. Please try again, or write to team.itihaasa@gmail.com or WhatsApp +91 74984 21623.";
    error.classList.add("show");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.classList.remove("show");
    var plan = form.elements.plan.value;
    submit.disabled = true;
    submit.textContent = "Submitting...";
    fetch(SHEET_URL, { method: "POST", body: new URLSearchParams(new FormData(form)) })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result.ok) throw new Error(result.error);
        // Saved in the sheet: move on to the payment step.
        done.querySelectorAll("[data-for]").forEach(function (el) { el.hidden = el.dataset.for !== plan; });
        document.getElementById("done-title").textContent = plan === "free" ? "You are registered" : "Details received";
        form.reset();
        form.hidden = true;
        done.hidden = false;
        done.focus();
      })
      .catch(fail)
      .finally(function () { submit.disabled = false; submit.textContent = "Submit"; });
  });
})();
