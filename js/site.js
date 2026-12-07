(function () {
  "use strict";

  var EMAIL = "cordellbenb@gmail.com";
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initYear() {
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("hidden", !open);
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    }

    toggle.addEventListener("click", function () {
      setOpen(menu.hidden);
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });
  }

  function initCopyEmail() {
    var copyBtn = document.getElementById("copy-email");
    if (!copyBtn) return;

    var email = copyBtn.getAttribute("data-email") || EMAIL;
    var original = copyBtn.textContent;

    function markDone() {
      copyBtn.textContent = "Copied";
      setTimeout(function () {
        copyBtn.textContent = original;
      }, 1600);
    }

    function fallbackCopy() {
      var input = document.createElement("textarea");
      input.value = email;
      input.setAttribute("readonly", "");
      input.style.position = "absolute";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
      } catch (err) {
        window.prompt("Copy this email:", email);
      }
      document.body.removeChild(input);
      markDone();
    }

    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markDone).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }

  function initFaqAccordion() {
    var TRANSITION_MS = 400;

    document.querySelectorAll("#faq details").forEach(function (details) {
      var summary = details.querySelector("summary");
      var panel = details.querySelector(".faq-panel");
      if (!summary || !panel) return;

      var animating = false;
      var finishTimer = null;

      function clearFinishTimer() {
        if (finishTimer) {
          window.clearTimeout(finishTimer);
          finishTimer = null;
        }
      }

      function afterHeightTransition(done) {
        var finished = false;
        var complete = function () {
          if (finished) return;
          finished = true;
          clearFinishTimer();
          panel.removeEventListener("transitionend", onEnd);
          done();
          animating = false;
        };
        var onEnd = function (e) {
          if (e.target !== panel || e.propertyName !== "height") return;
          complete();
        };
        panel.addEventListener("transitionend", onEnd);
        finishTimer = window.setTimeout(complete, TRANSITION_MS);
      }

      summary.addEventListener("click", function (event) {
        event.preventDefault();
        if (animating) return;

        if (prefersReducedMotion) {
          details.open = !details.open;
          panel.classList.toggle("is-open", details.open);
          panel.style.height = details.open ? "auto" : "0px";
          return;
        }

        animating = true;

        if (details.open) {
          panel.style.height = panel.scrollHeight + "px";
          panel.classList.remove("is-open");
          requestAnimationFrame(function () {
            panel.style.height = "0px";
          });
          afterHeightTransition(function () {
            details.open = false;
            panel.style.height = "";
          });
        } else {
          details.open = true;
          panel.style.height = "0px";
          panel.classList.add("is-open");
          requestAnimationFrame(function () {
            panel.style.height = panel.scrollHeight + "px";
          });
          afterHeightTransition(function () {
            panel.style.height = "auto";
          });
        }
      });
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  initYear();
  initMobileMenu();
  initCopyEmail();
  initFaqAccordion();
  initHeaderScroll();
})();
