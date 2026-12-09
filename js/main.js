/**
 * Linkers India — Lightweight Vanilla JS
 * Handles mobile nav, carousels (with touch swipe), accordions, interactive hotspots, and spec table filter.
 */
(function () {
  "use strict";

  /* --------------------------------------------------------------------------
     Mobile Navigation & Dropdown Toggle
     -------------------------------------------------------------------------- */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const primaryNav = document.querySelector("[data-primary-nav]");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });
  }

  const dropdownTriggers = document.querySelectorAll("[data-dropdown-trigger]");
  dropdownTriggers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (window.innerWidth <= 767) {
        e.preventDefault();
        const item = btn.closest(".has-dropdown");
        if (item) {
          item.classList.toggle("is-open");
        }
      }
    });
  });

  /* --------------------------------------------------------------------------
     Accessible Carousels (Autoplay, Controls, Dots, Touch Swipe)
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    if (slides.length <= 1) return;

    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");
    const dotsContainer = carousel.querySelector("[data-carousel-dots]");
    const intervalMs = Number(carousel.getAttribute("data-interval")) || 4000;

    let current = slides.findIndex((s) => s.classList.contains("is-active"));
    if (current < 0) current = 0;

    let timer = null;
    const dots = [];

    if (dotsContainer) {
      slides.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot" + (idx === current ? " is-active" : "");
        dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
        dot.addEventListener("click", () => {
          goTo(idx);
          restart();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
      });
    }

    function goTo(index) {
      slides[current].classList.remove("is-active");
      if (dots[current]) dots[current].classList.remove("is-active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      if (dots[current]) dots[current].classList.add("is-active");
    }

    function start() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      stop();
      timer = window.setInterval(() => goTo(current + 1), intervalMs);
    }

    function stop() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function restart() {
      stop();
      start();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goTo(current - 1);
        restart();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goTo(current + 1);
        restart();
      });
    }

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);

    // Touch swipe
    let touchStartX = 0;
    carousel.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    carousel.addEventListener(
      "touchend",
      (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          goTo(deltaX < 0 ? current + 1 : current - 1);
          restart();
        }
      },
      { passive: true }
    );

    start();
  });

  /* --------------------------------------------------------------------------
     Accessible Accordions (Profile Page)
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-accordion]").forEach((accordion) => {
    const triggers = Array.from(accordion.querySelectorAll(".accordion-trigger"));
    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const isExpanded = trigger.getAttribute("aria-expanded") === "true";
        // Close others for clean single-open behavior
        triggers.forEach((other) => {
          const panelId = other.getAttribute("aria-controls");
          const panel = panelId ? document.getElementById(panelId) : null;
          other.setAttribute("aria-expanded", "false");
          if (panel) panel.hidden = true;
        });

        if (!isExpanded) {
          const panelId = trigger.getAttribute("aria-controls");
          const panel = panelId ? document.getElementById(panelId) : null;
          trigger.setAttribute("aria-expanded", "true");
          if (panel) panel.hidden = false;
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     Interactive Drill Bit Anatomy Hotspots
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-hotspot-widget]").forEach((widget) => {
    const pins = Array.from(widget.querySelectorAll("[data-hotspot-id]"));
    const pills = Array.from(widget.querySelectorAll("[data-hotspot-pill]"));
    const titleEl = widget.querySelector("[data-hotspot-title]");
    const descEl = widget.querySelector("[data-hotspot-desc]");

    function selectHotspot(id) {
      const targetPin = pins.find((p) => p.getAttribute("data-hotspot-id") === id);
      if (!targetPin) return;

      pins.forEach((p) => p.classList.toggle("is-active", p === targetPin));
      pills.forEach((pill) =>
        pill.classList.toggle("is-active", pill.getAttribute("data-hotspot-pill") === id)
      );

      if (titleEl) titleEl.textContent = targetPin.getAttribute("data-title") || "";
      if (descEl) descEl.textContent = targetPin.getAttribute("data-desc") || "";
    }

    pins.forEach((pin) => {
      const id = pin.getAttribute("data-hotspot-id");
      pin.addEventListener("mouseenter", () => selectHotspot(id));
      pin.addEventListener("focus", () => selectHotspot(id));
      pin.addEventListener("click", () => selectHotspot(id));
    });

    pills.forEach((pill) => {
      const id = pill.getAttribute("data-hotspot-pill");
      pill.addEventListener("click", () => selectHotspot(id));
    });

    if (pins.length > 0) {
      selectHotspot(pins[0].getAttribute("data-hotspot-id"));
    }
  });

  /* --------------------------------------------------------------------------
     Specification Table Quick Filter
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-table-filter]").forEach((input) => {
    const targetSelector = input.getAttribute("data-table-filter");
    const table = targetSelector ? document.querySelector(targetSelector) : null;
    if (!table) return;

    const rows = Array.from(table.querySelectorAll("tbody tr"));
    input.addEventListener("input", () => {
      const query = input.value.trim().toLowerCase();
      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? "" : "none";
      });
    });
  });
})();
