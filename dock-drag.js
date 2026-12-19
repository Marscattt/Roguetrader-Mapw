/* 右上角工具条：半透明浮层，可独立拖动，位置按页面记住。 */
(() => {
  "use strict";

  const dock = document.querySelector(".tool-dock");
  const stage = dock && dock.closest(".canvas-stage");
  if (!dock || !stage) return;

  const KEY = `koronus:tool-dock-pos:v1:${location.pathname}`;
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let lastX = 0;
  let lastY = 0;

  function scale() {
    const rect = dock.getBoundingClientRect();
    return dock.offsetWidth ? rect.width / dock.offsetWidth : 1;
  }

  function placeVisual(x, y) {
    const sr = stage.getBoundingClientRect();
    const dr = dock.getBoundingClientRect();
    const s = scale() || 1;
    const maxX = Math.max(0, sr.width - dr.width);
    const maxY = Math.max(0, sr.height - dr.height);
    lastX = clamp(x, 0, maxX);
    lastY = clamp(y, 0, maxY);
    dock.style.right = "auto";
    dock.style.bottom = "auto";
    // 工具条用了 zoom 缩小 30%，left/top 需要按缩放比换回布局坐标。
    dock.style.left = `${lastX / s}px`;
    dock.style.top = `${lastY / s}px`;
  }

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        placeVisual(saved.x, saved.y);
      }
    } catch { /* 没存过位置就保持 CSS 的右上角 */ }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ x: Math.round(lastX), y: Math.round(lastY) }));
    } catch { /* 本地存储不可用时只影响下次打开 */ }
  }

  dock.addEventListener("pointerdown", (event) => {
    // 按钮仍然是点击；从空白、标签或分隔线开始拖。
    if (event.button !== 0 || event.target.closest("button")) return;
    event.preventDefault();
    event.stopPropagation();

    const dr = dock.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const offsetX = event.clientX - dr.left;
    const offsetY = event.clientY - dr.top;
    dock.classList.add("dragging");
    dock.setPointerCapture?.(event.pointerId);

    const move = (ev) => {
      placeVisual(ev.clientX - offsetX - sr.left, ev.clientY - offsetY - sr.top);
    };
    const end = () => {
      dock.classList.remove("dragging");
      dock.removeEventListener("pointermove", move);
      dock.removeEventListener("pointerup", end);
      dock.removeEventListener("pointercancel", end);
      save();
    };

    dock.addEventListener("pointermove", move);
    dock.addEventListener("pointerup", end);
    dock.addEventListener("pointercancel", end);
  });

  window.addEventListener("resize", () => {
    if (dock.style.left) placeVisual(lastX, lastY);
  });

  restore();
})();
