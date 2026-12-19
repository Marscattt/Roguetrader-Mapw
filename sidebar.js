/* Shared sidebar width controller.
 *
 * Every sidebar in the app (sector map #sidebar, location map .location-sidebar,
 * merchant .merchant-sidebar, catalog #catalogSidebar, quests #filterSidebar)
 * shares one default width, one drag minimum and one persisted value, so
 * resizing any of them resizes all of them. The width is published as the CSS
 * custom property --sidebar-width on :root; each sidebar's own stylesheet rule
 * consumes it.
 *
 * Usage:
 *   KoronusSidebar.init()                  // once, publishes the stored width
 *   KoronusSidebar.attach(el, { resizer }) // per sidebar
 */
(function () {
  "use strict";

  const DEFAULT_WIDTH = 175;   // was 350 (location) / 300 (sector) before the halving
  const MIN_WIDTH = 175;       // narrower than this breaks the panel contents
  const MAX_WIDTH = 560;
  const STORAGE_KEY = "koronus-sidebar-width";
  // The old per-feature key is read once so an existing preference is not lost.
  const LEGACY_KEYS = ["koronus-location-sidebar-width"];
  const CSS_VAR = "--sidebar-width";

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const targets = [];          // { el, resizer }
  let width = DEFAULT_WIDTH;

  function readStored() {
    const sources = [STORAGE_KEY, ...LEGACY_KEYS];
    for (const key of sources) {
      let raw = null;
      try {
        raw = localStorage.getItem(key);
      } catch {
        continue;
      }
      const n = Number(raw);
      if (Number.isFinite(n) && n >= MIN_WIDTH && n <= MAX_WIDTH) return Math.round(n);
    }
    return DEFAULT_WIDTH;
  }

  function persist(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Resizing still works when storage is unavailable.
    }
  }

  function apply(value, { save = false } = {}) {
    width = Math.round(clamp(value, MIN_WIDTH, MAX_WIDTH));
    document.documentElement.style.setProperty(CSS_VAR, width + "px");
    for (const { el, resizer } of targets) {
      if (el) el.style.setProperty("--sidebar-width", width + "px");
      if (resizer) {
        resizer.setAttribute("aria-valuemin", String(MIN_WIDTH));
        resizer.setAttribute("aria-valuemax", String(MAX_WIDTH));
        resizer.setAttribute("aria-valuenow", String(width));
      }
    }
    if (save) persist(width);
    // Let canvases re-fit against the new layout box.
    window.dispatchEvent(new CustomEvent("koronus:sidebar-width", { detail: { width } }));
    return width;
  }

  function init() {
    return apply(readStored());
  }

  /* Wire one sidebar element. Idempotent: re-attaching the same element just
   * updates its resizer reference. */
  function attach(el, { resizer = null } = {}) {
    if (!el) return null;
    const existing = targets.find((t) => t.el === el);
    if (existing) {
      existing.resizer = resizer;
    } else {
      targets.push({ el, resizer });
    }
    el.style.setProperty("--sidebar-width", width + "px");
    if (resizer) {
      resizer.setAttribute("aria-valuemin", String(MIN_WIDTH));
      resizer.setAttribute("aria-valuemax", String(MAX_WIDTH));
      resizer.setAttribute("aria-valuenow", String(width));
      bindResizer(resizer, el);
    }
    return {
      get width() { return width; },
      set: (v, save = false) => apply(v, { save }),
    };
  }

  function bindResizer(resizer, el) {
    if (resizer.dataset.sidebarResizerBound === "true") return;
    resizer.dataset.sidebarResizerBound = "true";

    let drag = null;

    const start = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      drag = { pointerId: event.pointerId, startX: event.clientX, startWidth: el.getBoundingClientRect().width };
      document.body.classList.add("sidebar-resizing");
      try {
        resizer.setPointerCapture(event.pointerId);
      } catch {
        // Window listeners still finish the drag without pointer capture.
      }
    };

    const move = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      event.preventDefault();
      apply(drag.startWidth + event.clientX - drag.startX);
    };

    const end = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      event.preventDefault();
      const changed = Math.abs(event.clientX - drag.startX) > 0;
      drag = null;
      document.body.classList.remove("sidebar-resizing");
      try {
        resizer.releasePointerCapture(event.pointerId);
      } catch {
        // Already released by the browser.
      }
      if (changed) apply(width, { save: true });
    };

    const key = (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? MIN_WIDTH
        : event.key === "End" ? MAX_WIDTH
          : width + (event.key === "ArrowRight" ? 16 : -16);
      apply(next, { save: true });
    };

    resizer.addEventListener("pointerdown", start);
    resizer.addEventListener("keydown", key);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  window.KoronusSidebar = {
    init,
    attach,
    apply: (v, save = false) => apply(v, { save }),
    get width() { return width; },
    DEFAULT_WIDTH,
    MIN_WIDTH,
    MAX_WIDTH,
    STORAGE_KEY,
  };
})();
