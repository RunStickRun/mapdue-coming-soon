(function () {
  "use strict";
  var CONTACT_EMAIL = "info@mapdue.com";

  /* Early-access form: validate, then open a mailto with the fields filled in. No backend.
     If no mail app is set up, an inline panel lets people copy the address and the request. */
  var f = document.getElementById("ea-form");
  if (!f) return;
  var ok = document.getElementById("ea-ok");
  var requestBox = document.getElementById("ea-request");
  var copyAddressBtn = document.getElementById("ea-copy-address");
  var copyRequestBtn = document.getElementById("ea-copy-request");
  var copiedLive = document.getElementById("ea-copied");
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function field(name) {
    var el = f.elements.namedItem(name);
    return el ? (el.value || "").trim() : "";
  }
  function announceCopied(btn) {
    var label = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", label);
    btn.textContent = "Copied";
    if (copiedLive) copiedLive.textContent = "Copied";
    if (btn._copiedTimer) clearTimeout(btn._copiedTimer);
    btn._copiedTimer = setTimeout(function () {
      btn.textContent = label;
      if (copiedLive && copiedLive.textContent === "Copied") copiedLive.textContent = "";
    }, 2000);
  }
  function copyViaSelect(el) {
    el.focus();
    el.select();
    if (typeof el.setSelectionRange === "function") el.setSelectionRange(0, el.value.length);
    try { return document.execCommand("copy"); } catch (err) { return false; }
  }
  function copyText(text, btn, sourceEl) {
    function fallback() {
      var el = sourceEl;
      var temp = null;
      if (!el) {
        temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        el = temp;
      }
      var copied = copyViaSelect(el);
      if (temp) document.body.removeChild(temp);
      if (copied) announceCopied(btn);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { announceCopied(btn); }).catch(fallback);
    } else {
      fallback();
    }
  }
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", function () {
      copyText(CONTACT_EMAIL, copyAddressBtn);
    });
  }
  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", function () {
      copyText(requestBox ? requestBox.value : "", copyRequestBtn, requestBox);
    });
  }
  var heardSelect = document.getElementById("f-heard");
  var heardOtherWrap = document.getElementById("f-heard-other-wrap");
  var heardOther = document.getElementById("f-heard-other");
  function syncHeardOther() {
    var show = heardSelect && heardSelect.value === "Other";
    if (heardOtherWrap) heardOtherWrap.hidden = !show;
    if (heardOther) {
      heardOther.disabled = !show;
      if (!show) heardOther.value = "";
    }
  }
  if (heardSelect) heardSelect.addEventListener("change", syncHeardOther);
  syncHeardOther();
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var first = null;
    f.querySelectorAll(".f").forEach(function (w) {
      var el = w.querySelector("input,select");
      var v = (el.value || "").trim();
      var bad = false;
      if (el.required && !v) bad = true;
      if (el.type === "email" && v && !emailRe.test(v)) bad = true;
      if (el.type === "tel" && v && v.replace(/\D/g, "").length < 7) bad = true;
      w.classList.toggle("invalid", bad);
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !first) first = el;
    });
    if (first) { first.focus(); return; }
    var subject = "MapDue early access request";
    var lines = [
      "Name: " + field("name"),
      "Company: " + field("company"),
      "Role: " + field("role"),
      "Number of properties: " + field("properties")
    ];
    if (field("email")) lines.push("Work email: " + field("email"));
    if (field("phone")) lines.push("Phone: " + field("phone"));
    if (field("machines")) lines.push("Roughly how many machines: " + field("machines"));
    var heard = field("heard");
    if (heard) {
      var heardValue = heard;
      if (heard === "Other" && field("heard_other")) heardValue = "Other: " + field("heard_other");
      lines.push("Heard about us: " + heardValue);
    }
    var body = lines.join("\n");
    var requestText = "Subject: " + subject + "\n\n" + body;
    if (requestBox) requestBox.value = requestText;
    var href = "mailto:" + CONTACT_EMAIL
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(body);
    window.location.href = href;
    ok.classList.add("show");
    if (requestBox) {
      var borders = 0;
      if (window.getComputedStyle) {
        var cs = window.getComputedStyle(requestBox);
        borders = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
      }
      requestBox.style.height = "0px";
      requestBox.style.height = (requestBox.scrollHeight + borders) + "px";
    }
    ok.focus();
  });

  var details = document.getElementById("early-access-form");
  if (details) details.hidden = false;
})();

(function () {
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("site-menu");
  if (!toggle || !menu) return;
  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  }
  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setOpen(false); });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") setOpen(false);
  });
})();

(function () {
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest("a[href]");
    if (!link) return;
    var menu = document.getElementById("site-menu");
    var toggle = document.querySelector(".nav-toggle");
    if (menu && menu.classList.contains("is-open")) {
      menu.classList.remove("is-open");
      document.body.classList.remove("nav-open");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    }
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !url.hash) return;
    var normalize = function (p) { return p.replace(/\/index\.html$/, "/"); };
    if (normalize(url.pathname) !== normalize(window.location.pathname)) return;
    var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    ev.preventDefault();
    if (window.location.hash !== url.hash) history.pushState(null, "", url.pathname + url.search + url.hash);
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  });
})();
