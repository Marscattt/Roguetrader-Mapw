/* OmniFish author card for the sector map.
 *
 * Two behaviours, both driven by the same block:
 *   1. Hover shows a rice-bowl cursor (CSS) and clicking the artwork bounces it
 *      then opens the info popover.
 *   2. The corner badge tucks the whole block against the right screen edge;
 *      clicking it again pulls it back out.
 *
 * The popover itself is static markup (avatar / credit / roadmap / donate QR).
 */
(() => {
  "use strict";

  const COLLAPSE_KEY = "koronus-omnifish-collapsed-v1";

  const block = document.getElementById("omnifishBlock");
  if (!block) return;

  const trigger = document.getElementById("omnifishTrigger");
  const popover = document.getElementById("omnifishPopover");
  const badge = document.getElementById("omnifishBadge");
  const closeButton = document.getElementById("omnifishClose");

  /* ---------- collapsed state ---------- */

  function readCollapsed() {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function setCollapsed(collapsed, persist = true) {
    block.dataset.collapsed = collapsed ? "true" : "false";
    // The badge is an <img>; only the label text changes with state.
    badge.title = collapsed ? "向欧姆鱼塞亚祈祷" : "驱赶欧姆鱼塞亚";
    badge.setAttribute("aria-expanded", collapsed ? "false" : "true");
    if (collapsed) closePopover();
    if (persist) {
      try {
        localStorage.setItem(COLLAPSE_KEY, collapsed ? "true" : "false");
      } catch {
        // Session-only when storage is blocked.
      }
    }
  }

  setCollapsed(readCollapsed(), false);

  badge.addEventListener("click", (event) => {
    event.stopPropagation();
    setCollapsed(block.dataset.collapsed !== "true");
  });

  /* ---------- popover ---------- */

  function openPopover() {
    popover.hidden = false;
    block.dataset.open = "true";
    trigger.setAttribute("aria-expanded", "true");
  }

  function closePopover() {
    popover.hidden = true;
    block.dataset.open = "false";
    trigger.setAttribute("aria-expanded", "false");
  }

  function bounce() {
    trigger.classList.remove("bouncing");
    // Force a reflow so the animation restarts on rapid repeat clicks.
    void trigger.offsetWidth;
    trigger.classList.add("bouncing");
  }

  trigger.addEventListener("animationend", () => trigger.classList.remove("bouncing"));

  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    if (block.dataset.collapsed === "true") {
      setCollapsed(false);
      return;
    }
    const willOpen = popover.hidden;
    bounce();
    if (willOpen) openPopover();
    else closePopover();
  });

  closeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    closePopover();
  });

  document.addEventListener("pointerdown", (event) => {
    if (popover.hidden) return;
    const target = event.target;
    if (popover.contains(target)) return;
    if (block.contains(target)) return;
    // mod 面板的确认框、语言选择框是挂在 body 上的，点它们不算「点了外面」，
    // 否则每确认一次，设置框和 mod 面板就一起收起来，看着像窗口自己关了
    if (target && target.closest && target.closest(".mod-confirm-mask")) return;
    closePopover();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popover.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closePopover();
    }
  });
})();
