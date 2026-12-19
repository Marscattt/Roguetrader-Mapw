/* 剧情线画布编辑器：连线端点拖拽、右键增删改、框体/连线改色。
   与 romance-editor.js 的 localStorage 补丁层共用，所有写入都走 KoronusRomanceEdit。 */
(function () {
  "use strict";

  const PINK = "#ff7fb6";
  const BAD_RED = "#e5484d";
  const GOLD = "#c7a76a";
  const CYAN = "#7fd4e8";
  const PRESETS = [PINK, BAD_RED, GOLD, CYAN, "#b78cd8", "#7fa7b8"];
  const LINK_KINDS = ["main", "row", "spine", "cross", "fan", "trig", "dash", "wrap", "merge", "down"];

  let open = false;
  let overlay = null;
  let menu = null;
  let colorPop = null;
  let dialogMask = null;
  let hint = null;
  let hintTimer = 0;
  let selectedLink = null;          // {a, b}
  let hoverLink = null;             // {a, b} 光标悬停的连线
  let connectingFrom = null;
  let drag = null;
  let raf = 0;
  let hoverRaf = 0;
  let hoverPt = null;
  let hitLayer = null;
  let hitIndex = new Map();          // "a|b" -> [源 path]
  let hovKey = "";
  let selKey = "";
  let snapLayer = null;
  let snapInfo = null;
  let oldPanelHint = "";

  const $ = (sel) => document.querySelector(sel);
  const edit = () => window.KoronusRomanceEdit;
  const rom = () => window.KoronusRomance;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function info() {
    const E = edit();
    if (!E) return null;
    const data = E.data();
    if (!data) return null;
    return data;
  }
  function nodeOf(id) {
    const data = info();
    return (data && (data.nodes || []).find((n) => n.id === id)) || null;
  }
  function findLink(a, b) {
    const data = info();
    const real = ((data && data.links) || []).find((l) => l[0] === a && l[1] === b);
    if (real) return real;
    const src = nodeOf(a);
    if (src && (src.choices || []).some((c) => c.to === b)) return [a, b, "row", ""];
    return null;
  }
  function realLink(a, b) {
    const data = info();
    return ((data && data.links) || []).find((l) => l[0] === a && l[1] === b) || null;
  }
  function ensureLink(a, b) {
    const real = realLink(a, b);
    if (real) return real;
    if (!findLink(a, b)) return null;
    const E = edit();
    if (!E) return null;
    E.addLinkBetween(a, b, "row", "");
    return realLink(a, b);
  }
  function linkMeta(l) {
    return l && l[4] && typeof l[4] === "object" ? l[4] : {};
  }
  function hasPorts(l) {
    const m = linkMeta(l);
    return Array.isArray(m.from) || Array.isArray(m.to);
  }
  function isImplicit(l) {
    return !!(l && !realLink(l[0], l[1]));
  }

  /* ------------------------------------------------------------ 画布 overlay */
  function ensureOverlay() {
    const canvas = $("#canvas");
    if (!canvas) return null;
    let svg = canvas.querySelector(".ge-overlay");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "ge-overlay");
      svg.setAttribute("aria-hidden", "true");
      svg.addEventListener("pointerdown", onHandleDown);
      canvas.appendChild(svg);
    }
    overlay = svg;
    svg.style.width = Math.max(1, canvas.offsetWidth) + "px";
    svg.style.height = Math.max(1, canvas.offsetHeight) + "px";
    svg.setAttribute("width", Math.max(1, canvas.offsetWidth));
    svg.setAttribute("height", Math.max(1, canvas.offsetHeight));
    svg.setAttribute("viewBox", "0 0 " + Math.max(1, canvas.offsetWidth) + " " + Math.max(1, canvas.offsetHeight));
    return svg;
  }

  function clearOverlay() {
    if (overlay) overlay.innerHTML = "";
  }

  /* 透明加粗命中层：细线也能点中；不参与 #links > path 的绘制查询 */
  function makeHit(p) {
    const h = document.createElementNS("http://www.w3.org/2000/svg", "path");
    h.setAttribute("d", p.getAttribute("d") || "");
    h.setAttribute("class", "ge-hit");
    h.setAttribute("fill", "none");
    h.setAttribute("stroke", "transparent");
    h.setAttribute("stroke-width", "18");
    h.setAttribute("stroke-linecap", "round");
    h.setAttribute("pointer-events", "stroke");
    h.dataset.a = p.dataset.a;
    h.dataset.b = p.dataset.b;
    return h;
  }
  function syncHits(force) {
    const svg = $("#links");
    if (!svg) return;
    const src = Array.from(svg.querySelectorAll(":scope > path")).filter((p) => p.dataset.a && p.dataset.b);
    if (!hitLayer || hitLayer.parentNode !== svg) {
      hitLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      hitLayer.setAttribute("class", "ge-hits");
      svg.appendChild(hitLayer);
      force = true;
    }
    let same = !force && hitLayer.childElementCount === src.length;
    if (same) {
      for (let i = 0; i < src.length; i++) {
        const h = hitLayer.children[i];
        if (h.dataset.a !== src[i].dataset.a || h.dataset.b !== src[i].dataset.b) { same = false; break; }
      }
    }
    if (!same) {
      hitLayer.innerHTML = "";
      const frag = document.createDocumentFragment();
      src.forEach((p) => frag.appendChild(makeHit(p)));
      hitLayer.appendChild(frag);
      hovKey = "";
      selKey = "";
    } else {
      // 只同步 d，避免每次悬停都重建几十个 SVG 节点
      src.forEach((p, i) => {
        const h = hitLayer.children[i];
        const d = p.getAttribute("d") || "";
        if (h.getAttribute("d") !== d) h.setAttribute("d", d);
      });
    }
    hitIndex = new Map();
    src.forEach((p) => {
      const k = p.dataset.a + "|" + p.dataset.b;
      if (!hitIndex.has(k)) hitIndex.set(k, []);
      hitIndex.get(k).push(p);
    });
  }
  function dropHits() {
    if (hitLayer) hitLayer.remove();
    hitLayer = null;
    hitIndex = new Map();
    hovKey = "";
    selKey = "";
  }

  function markPaths(key, cls, prevKey) {
    if (prevKey && prevKey !== key) {
      (hitIndex.get(prevKey) || []).forEach((p) => p.classList.remove(cls));
    }
    if (key) (hitIndex.get(key) || []).forEach((p) => p.classList.add(cls));
  }
  function highlightSelected(l) {
    const key = l ? l[0] + "|" + l[1] : "";
    if (key === selKey) return;
    markPaths(key, "ge-sel", selKey);
    selKey = key;
  }
  function highlightHover(l) {
    const key = l ? l[0] + "|" + l[1] : "";
    if (key === hovKey) return;
    markPaths(key, "ge-hover", hovKey);
    hovKey = key;
  }

  function drawHandles(l, withVia) {
    const svg = overlay;
    if (!svg || !l) return;
    const color = rom().linkColor(l);
    ["from", "to"].forEach((port) => {
      const p = rom().linkPoint(l, port);
      if (!p) return;
      const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      halo.setAttribute("cx", p.x);
      halo.setAttribute("cy", p.y);
      halo.setAttribute("r", 12);
      halo.setAttribute("class", "ge-handle-halo");
      halo.dataset.port = port;
      svg.appendChild(halo);
      const h = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      h.setAttribute("cx", p.x);
      h.setAttribute("cy", p.y);
      h.setAttribute("r", 8.5);
      h.setAttribute("class", "ge-handle");
      h.setAttribute("stroke", color);
      h.dataset.port = port;
      h.dataset.a = l[0];
      h.dataset.b = l[1];
      const core = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      core.setAttribute("cx", p.x);
      core.setAttribute("cy", p.y);
      core.setAttribute("r", 3);
      core.setAttribute("fill", color);
      core.setAttribute("class", "ge-handle-core");
      core.dataset.port = port;
      svg.appendChild(h);
      svg.appendChild(core);
      const lip = document.createElementNS("http://www.w3.org/2000/svg", "text");
      lip.setAttribute("x", p.x + 9);
      lip.setAttribute("y", p.y - 7);
      lip.setAttribute("class", "ge-handle-label");
      lip.dataset.port = port;
      lip.textContent = port === "from" ? "起" : "终";
      svg.appendChild(lip);
    });
    /* 选中连线时，显示它的中间拐点（可拖动、右键删除） */
    if (withVia) {
      (rom().linkVia ? rom().linkVia(l) : []).forEach((p, idx) => {
        const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        halo.setAttribute("cx", p.x); halo.setAttribute("cy", p.y); halo.setAttribute("r", 9);
        halo.setAttribute("class", "ge-via-halo");
        halo.dataset.port = "via:" + idx;
        svg.appendChild(halo);
        const v = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        v.setAttribute("cx", p.x); v.setAttribute("cy", p.y); v.setAttribute("r", 5.5);
        v.setAttribute("class", "ge-via");
        v.setAttribute("stroke", color);
        v.dataset.a = l[0]; v.dataset.b = l[1]; v.dataset.idx = String(idx);
        v.dataset.port = "via:" + idx;
        svg.appendChild(v);
      });
    }
  }

  /* 拖动中只挪端点，不重建 overlay */
  function moveHandleTo(port, p) {
    if (!overlay) return;
    overlay.querySelectorAll('[data-port="' + port + '"]').forEach((n) => {
      if (n.tagName === "text") {
        n.setAttribute("x", p.x + 9);
        n.setAttribute("y", p.y - 7);
      } else {
        n.setAttribute("cx", p.x);
        n.setAttribute("cy", p.y);
      }
    });
  }

  function refresh(opts) {
    if (!open || !edit() || !edit().isOpen()) {
      clearOverlay();
      dropHits();
      return;
    }
    const canvas = $("#canvas");
    const state = rom() && rom().state;
    if (!canvas || !state) return;
    if (state.view !== "flow" && state.view !== "causal") {
      clearOverlay();
      dropHits();
      return;
    }
    ensureOverlay();
    ensureBuildTag();
    if (!opts || !opts.overlayOnly) syncHits(opts && opts.forceHits);
    refreshOverlay();
  }

  /* 只画端点与高亮：悬停、选中走这里，不碰命中层 */
  function refreshOverlay() {
    if (!overlay) return;
    overlay.innerHTML = "";
    snapLayer = null;
    let sel = null, hov = null;
    if (selectedLink) {
      sel = findLink(selectedLink.a, selectedLink.b);
      if (!sel) selectedLink = null;
    }
    if (hoverLink) {
      hov = findLink(hoverLink.a, hoverLink.b);
      if (!hov) hoverLink = null;
    }
    highlightSelected(sel);
    highlightHover(hov);
    drawHandles(hov || sel, !!sel);
  }

  function schedule() {
    if (!open) return;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      refresh();
    });
  }

  function pointerWorld(e) {
    const canvas = $("#canvas");
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const z = (rom() && rom().state && rom().state.zoom) || 1;
    return { x: (e.clientX - rect.left) / z, y: (e.clientY - rect.top) / z };
  }

  /* ------------------------------------------------------------ 端点拖拽 */
  function onHandleDown(e) {
    if (!open || !edit() || !edit().isOpen()) return;
    const via = e.target && e.target.closest && e.target.closest(".ge-via");
    if (via) {
      const a = via.dataset.a, b = via.dataset.b;
      if (!a || !b || !findLink(a, b)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!realLink(a, b)) {
        if (!ensureLink(a, b)) return;
      }
      drag = { mode: "via", a, b, idx: Number(via.dataset.idx) || 0, port: "via:" + via.dataset.idx, link: findLink(a, b) };
      document.addEventListener("pointermove", onDragMove, true);
      document.addEventListener("pointerup", onDragUp, true);
      document.addEventListener("pointercancel", onDragUp, true);
      document.body.style.cursor = "grabbing";
      return;
    }
    const h = e.target && e.target.closest && e.target.closest(".ge-handle");
    if (!h) return;
    const a = h.dataset.a, b = h.dataset.b, port = h.dataset.port;
    if (!a || !b || !findLink(a, b)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!realLink(a, b)) {
      if (!ensureLink(a, b)) return;
    }
    drag = { a, b, port, link: findLink(a, b) };
    document.addEventListener("pointermove", onDragMove, true);
    document.addEventListener("pointerup", onDragUp, true);
    document.addEventListener("pointercancel", onDragUp, true);
    document.body.style.cursor = "grabbing";
  }

  function onDragMove(e) {
    if (!drag) return;
    e.preventDefault();
    drag.ev = { clientX: e.clientX, clientY: e.clientY, altKey: e.altKey };
    if (drag.raf) return;
    drag.raf = requestAnimationFrame(() => {
      drag.raf = 0;
      if (drag && drag.ev) applyDrag(drag.ev);
    });
  }

  function applyDrag(e) {
    if (!drag) return;
    const l = drag.link || findLink(drag.a, drag.b);
    if (!l) return;
    drag.link = l;
    const target = drag.port === "from" ? drag.a : drag.b;
    const rect = rom() && rom().nodeRect(target);
    if (!rect) return;
    const z = (rom().state && rom().state.zoom) || 1;
    const p = pointerWorld(e);
    if (!l[4] || typeof l[4] !== "object") l[4] = {};

    /* 拖中间拐点：坐标存成相对起点卡的偏移 */
    if (drag.mode === "via") {
      const A = rom().nodeRect(drag.a);
      if (!A) return;
      const via = Array.isArray(l[4].via) ? l[4].via.slice() : [];
      via[drag.idx] = [Math.round(p.x - A.x), Math.round(p.y - A.y)];
      l[4].via = via;
      if (!drag.normalized) {
        if (rom().redrawLinks) rom().redrawLinks();
        syncHits(true);
        refreshOverlay();
        drag.els = dragPathsFor(l);
        drag.normalized = true;
      }
      paintDrag(l);
      moveHandleTo(drag.port, { x: p.x, y: p.y });
      return;
    }

    /* 自动吸附：先吸四边中点（20px 内），再吸到最近的卡片边缘（12px 内）；Alt 关闭 */
    let snapped = null;
    if (!e.altKey) snapped = snapBorder(rect, p, z);
    const px = snapped ? snapped.x : p.x;
    const py = snapped ? snapped.y : p.y;
    l[4][drag.port] = [Math.round(px - rect.x), Math.round(py - rect.y)];

    if (!drag.normalized) {
      // 第一次移动：让 romance.js 把这条线切成“自定义端点”形态，之后只改这一条的 d
      if (rom().redrawLinks) rom().redrawLinks();
      syncHits(true);
      refreshOverlay();
      drag.els = dragPathsFor(l);
      drag.normalized = true;
    }
    paintDrag(l);
    if (snapped) drawSnap(rect, snapped);
    else clearSnap();
  }

  /* 端点吸附：先四边中点，再最近边缘点 */
  function snapBorder(rect, p, z) {
    const mids = [
      { x: rect.x, y: rect.y + rect.h / 2 },
      { x: rect.x + rect.w, y: rect.y + rect.h / 2 },
      { x: rect.x + rect.w / 2, y: rect.y },
      { x: rect.x + rect.w / 2, y: rect.y + rect.h }
    ];
    let best = null;
    const rMid = 20 / z;
    mids.forEach((a) => {
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      if (d <= rMid && (!best || d < best.dist)) best = { x: a.x, y: a.y, dist: d };
    });
    if (best) return best;
    const rEdge = 12 / z;
    const edges = [
      { x1: rect.x, y1: rect.y, x2: rect.x, y2: rect.y + rect.h },
      { x1: rect.x + rect.w, y1: rect.y, x2: rect.x + rect.w, y2: rect.y + rect.h },
      { x1: rect.x, y1: rect.y, x2: rect.x + rect.w, y2: rect.y },
      { x1: rect.x, y1: rect.y + rect.h, x2: rect.x + rect.w, y2: rect.y + rect.h }
    ];
    edges.forEach((s) => {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const l2 = dx * dx + dy * dy || 1;
      let t = ((p.x - s.x1) * dx + (p.y - s.y1) * dy) / l2;
      t = Math.max(0, Math.min(1, t));
      const x = s.x1 + t * dx, y = s.y1 + t * dy;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d <= rEdge && (!best || d < best.dist)) best = { x, y, dist: d };
    });
    return best;
  }

  function manualD(p1, p2) {
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const k = Math.max(24, Math.abs(dx) * 0.35);
      return `M ${p1.x} ${p1.y} C ${p1.x + (dx >= 0 ? k : -k)} ${p1.y}, ${p2.x - (dx >= 0 ? k : -k)} ${p2.y}, ${p2.x} ${p2.y}`;
    }
    const k = Math.max(20, Math.abs(dy) * 0.35);
    return `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + (dy >= 0 ? k : -k)}, ${p2.x} ${p2.y - (dy >= 0 ? k : -k)}, ${p2.x} ${p2.y}`;
  }
  function dragPathsFor(l) {
    const svg = $("#links");
    if (!svg) return [];
    return Array.from(svg.querySelectorAll(":scope > path")).filter((p) => p.dataset.a === l[0] && p.dataset.b === l[1]);
  }
  function paintDrag(l) {
    const p1 = rom().linkPoint(l, "from");
    const p2 = rom().linkPoint(l, "to");
    if (!p1 || !p2) return;
    const d = rom().linkD ? rom().linkD(l) : manualD(p1, p2);
    if (!drag.els || !drag.els.length) drag.els = dragPathsFor(l);
    drag.els.forEach((n, i) => {
      n.setAttribute("d", d);
      n.style.display = i ? "none" : "";
    });
    if (hitLayer) {
      Array.from(hitLayer.children).forEach((h) => {
        if (h.dataset.a === l[0] && h.dataset.b === l[1]) h.setAttribute("d", d);
      });
    }
    if (drag.mode !== "via") moveHandleTo(drag.port, drag.port === "from" ? p1 : p2);
  }
  function clearSnap() {
    snapInfo = null;
    if (snapLayer) snapLayer.innerHTML = "";
  }
  function drawSnap(rect, anchor) {
    if (!overlay) return;
    if (!snapLayer || !overlay.contains(snapLayer)) {
      snapLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
      snapLayer.setAttribute("class", "ge-snap");
      overlay.appendChild(snapLayer);
    }
    snapInfo = anchor;
    snapLayer.innerHTML = "";
    const pad = 6;
    const box = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    box.setAttribute("x", rect.x - pad);
    box.setAttribute("y", rect.y - pad);
    box.setAttribute("width", rect.w + pad * 2);
    box.setAttribute("height", rect.h + pad * 2);
    box.setAttribute("rx", 6);
    box.setAttribute("class", "ge-snap-rect");
    snapLayer.appendChild(box);
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", anchor.x);
    dot.setAttribute("cy", anchor.y);
    dot.setAttribute("r", 7);
    dot.setAttribute("class", "ge-snap-dot");
    snapLayer.appendChild(dot);
  }

  function onDragUp() {
    if (!drag) return;
    if (drag.raf) { cancelAnimationFrame(drag.raf); drag.raf = 0; }
    if (drag.ev) applyDrag(drag.ev);      // 先把最后一帧落到位再保存
    const d = drag;
    drag = null;
    document.removeEventListener("pointermove", onDragMove, true);
    document.removeEventListener("pointerup", onDragUp, true);
    document.removeEventListener("pointercancel", onDragUp, true);
    document.body.style.cursor = "";
    clearSnap();
    const l = findLink(d.a, d.b);
    if (!l) { refresh({ forceHits: true }); return; }
    let ok = false;
    if (d.mode === "via") {
      const m = linkMeta(l);
      ok = edit() && edit().setLinkMeta(d.a, d.b, { via: Array.isArray(m.via) ? m.via : null });
      if (ok) showHint("中间点已保存；拖它调整走向，右键删除", false, 2600);
    } else {
      const off = linkMeta(l)[d.port] || [0, 0];
      const meta = {};
      meta[d.port] = [Math.round(Number(off[0]) || 0), Math.round(Number(off[1]) || 0)];
      ok = edit() && edit().setLinkMeta(d.a, d.b, meta);
      if (ok) showHint("端点已保存，可继续拖动或右键复位", false, 2600);
    }
    if (rom().redrawLinks) rom().redrawLinks();
    refresh({ forceHits: true });
  }

  /* ------------------------------------------------------------ 悬停命中 */
  function canvasHitRect() {
    const wrap = $("#wrap");
    if (!wrap) return null;
    return wrap.getBoundingClientRect();
  }
  function setHover(next) {
    const same = (hoverLink && next && hoverLink.a === next.a && hoverLink.b === next.b)
      || (!hoverLink && !next);
    if (same) return;
    hoverLink = next;
    refreshOverlay();
  }
  function updateHover(x, y) {
    if (!open || drag || connectingFrom) return;
    if (!edit() || !edit().isOpen()) return;
    const r = canvasHitRect();
    if (!r || x < r.left || x > r.right || y < r.top || y > r.bottom) { setHover(null); return; }
    const hit = document.elementFromPoint(x, y);
    if (hit && hit.closest && hit.closest(".ge-handle, .ge-via")) return;   // 停在端点/拐点上时保持显示
    const p = hit && hit.closest && hit.closest("#links path");
    const a = p && p.dataset.a, b = p && p.dataset.b;
    setHover(a && b && findLink(a, b) ? { a, b } : null);
  }
  function onHoverMove(e) {
    if (!open || drag) return;
    hoverPt = { x: e.clientX, y: e.clientY };
    if (hoverRaf) return;
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      if (hoverPt) updateHover(hoverPt.x, hoverPt.y);
    });
  }
  function onHoverLeave(e) {
    if (!open) return;
    if (e && e.relatedTarget) return;
    hoverPt = null;
    setHover(null);
  }

  /* ------------------------------------------------------------ 右键菜单 */
  function closeMenu() {
    if (menu) menu.remove();
    menu = null;
  }
  function placeFixed(node, x, y) {
    document.body.appendChild(node);
    const r = node.getBoundingClientRect();
    const left = Math.max(6, Math.min(x, window.innerWidth - r.width - 8));
    const top = Math.max(6, Math.min(y, window.innerHeight - r.height - 8));
    node.style.left = left + "px";
    node.style.top = top + "px";
  }
  function menuButton(menuEl, label, fn, opt) {
    opt = opt || {};
    const b = el("button", opt.danger ? "danger" : "", label);
    b.type = "button";
    if (opt.disabled) b.disabled = true;
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
      if (!opt.disabled) fn();
    });
    menuEl.appendChild(b);
    return b;
  }
  function openMenu(title, sub, x, y, build) {
    closeMenu();
    const m = el("div", "ge-menu");
    const h = el("b", "", title || "");
    m.appendChild(h);
    if (sub) m.appendChild(el("small", "", sub));
    build(m);
    placeFixed(m, x, y);
    menu = m;
  }

  function nodeMenu(id, x, y) {
    const n = nodeOf(id);
    if (!n) return;
    const rect = rom() && rom().nodeRect(id);
    const title = n.title || n.short || id;
    openMenu(title, id, x, y, (m) => {
      const sep = () => m.appendChild(el("div", "ge-menu-sep"));
      menuButton(m, "编辑框体", () => {
        const E = edit();
        if (E) (E.focusNode || E.selectNode)(id);
        const panel = document.querySelector(".re-panel");
        if (panel) panel.scrollTop = 0;
      });
      menuButton(m, "框体颜色", () => {
        openColorPop(x, y, n.color || (rom().isBadNode(n) ? BAD_RED : ""), (color) => {
          if (edit()) edit().setNodeColor(id, color);
          selectedLink = null;
          schedule();
        });
      });
      sep();
      menuButton(m, "从此框体新建连线", () => startConnect(id));
      if (rect) {
        menuButton(m, "在旁边新建框体", () => {
          if (edit()) edit().createNodeAt(rect.x + rect.w + 44, rect.y);
        });
      }
      sep();
      menuButton(m, "删除框体", () => {
        if (window.confirm("删除「" + title + "」？它的连线会一起删掉，可撤销。")) {
          if (edit()) edit().deleteNodeById(id);
          if (selectedLink && (selectedLink.a === id || selectedLink.b === id)) selectedLink = null;
          schedule();
        }
      }, { danger: true });
    });
  }

  function linkMenu(a, b, x, y) {
    const l = findLink(a, b);
    if (!l) return;
    const implicit = isImplicit(l);
    openMenu(implicit ? "选项线" : "连线", a + " → " + b + (implicit ? " · 由选择肢生成" : (l[2] ? " · " + l[2] : "")), x, y, (m) => {
      const sep = () => m.appendChild(el("div", "ge-menu-sep"));
      menuButton(m, implicit ? "转为明线并编辑" : "编辑连线", () => {
        if (implicit) { const real = ensureLink(a, b); if (!real) return; }
        openLinkDialog(a, b);
      });
      menuButton(m, "添加中间点", () => {
        const w = pointerWorld({ clientX: x, clientY: y });
        addViaAt(a, b, w.x, w.y);
      });
      menuButton(m, "线条颜色", () => {
        if (implicit && !ensureLink(a, b)) return;
        openColorPop(x, y, rom().linkColor(l), (color) => {
          if (edit()) edit().setLinkMeta(a, b, { color: color || null });
          selectedLink = { a, b };
          schedule();
        });
      });
      menuButton(m, "起终点复位", () => {
        if (implicit) return;
        if (edit()) edit().setLinkMeta(a, b, { from: null, to: null });
        selectedLink = { a, b };
        schedule();
      }, { disabled: implicit || !hasPorts(l) });
      sep();
      menuButton(m, "删除连线", () => {
        if (implicit) return;
        if (window.confirm("删除 " + a + " → " + b + " 这条连线？可撤销。")) {
          if (edit()) edit().deleteLinkBetween(a, b);
          selectedLink = null;
          schedule();
        }
      }, { danger: true, disabled: implicit });
    });
  }

  /* ------------------------------------------------------------ 中间拐点 */
  function segPoint(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l2 = dx * dx + dy * dy || 1;
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return { x: a.x + t * dx, y: a.y + t * dy };
  }
  function addViaAt(a, b, x, y) {
    let l = findLink(a, b);
    if (!l) return false;
    if (!realLink(a, b)) {
      if (!ensureLink(a, b)) return false;
      l = findLink(a, b) || l;
    }
    const A = rom().nodeRect(a);
    const p1 = rom().linkPoint(l, "from");
    const p2 = rom().linkPoint(l, "to");
    if (!A || !p1 || !p2) return false;
    const m = linkMeta(l);
    const rel = Array.isArray(m.via) ? m.via.slice() : [];
    const abs = rel.map((v) => ({ x: A.x + Number(v[0] || 0), y: A.y + Number(v[1] || 0) }));
    const all = [p1, ...abs, p2];
    let best = { i: 0, d: Infinity, pt: p1 };
    for (let i = 0; i < all.length - 1; i++) {
      const q = segPoint({ x, y }, all[i], all[i + 1]);
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < best.d) best = { i, d, pt: q };
    }
    rel.splice(best.i, 0, [Math.round(best.pt.x - A.x), Math.round(best.pt.y - A.y)]);
    const ok = edit() && edit().setLinkMeta(a, b, { via: rel });
    if (!ok) return false;
    selectedLink = { a, b };
    if (rom().redrawLinks) rom().redrawLinks();
    refresh({ forceHits: true });
    showHint("已加中间点：拖动它绕过卡片，右键可删，双击线可再加", false, 3200);
    return true;
  }
  function removeVia(a, b, idx) {
    const l = findLink(a, b);
    if (!l) return;
    const m = linkMeta(l);
    const via = Array.isArray(m.via) ? m.via.slice() : [];
    via.splice(idx, 1);
    if (edit()) edit().setLinkMeta(a, b, { via: via.length ? via : null });
    selectedLink = { a, b };
    if (rom().redrawLinks) rom().redrawLinks();
    refresh({ forceHits: true });
    showHint(via.length ? "中间点已删除" : "这条线已恢复自动走线", false, 2400);
  }
  function waypointMenu(a, b, idx, x, y) {
    openMenu("中间点", "绕过卡片用；可拖动", x, y, (m) => {
      menuButton(m, "删除这个中间点", () => removeVia(a, b, idx), { danger: true });
      menuButton(m, "清除这条线的全部中间点", () => {
        if (edit()) edit().setLinkMeta(a, b, { via: null });
        if (rom().redrawLinks) rom().redrawLinks();
        refresh({ forceHits: true });
      });
    });
  }

  function blankMenu(x, y) {
    const world = pointerWorld({ clientX: x, clientY: y });
    openMenu("画布", "右键空白处", x, y, (m) => {
      menuButton(m, "在此新建框体", () => {
        if (edit()) edit().createNodeAt(world.x, world.y);
        selectedLink = null;
        schedule();
      });
      const active = edit() && edit().active && edit().active();
      menuButton(m, "从选中框体拉线", () => {
        if (active) startConnect(active);
      }, { disabled: !active });
      menuButton(m, "取消选择", () => {
        selectedLink = null;
        refresh();
      });
    });
  }

  /* ------------------------------------------------------------ 颜色弹层 */
  function closeColorPop() {
    if (colorPop) colorPop.remove();
    colorPop = null;
  }
  function openColorPop(x, y, current, onPick) {
    closeColorPop();
    const box = el("div", "ge-color-pop");
    box.appendChild(el("div", "", "颜色"));
    const grid = el("div", "ge-swatches");
    PRESETS.forEach((c) => {
      const b = el("button", "ge-swatch");
      b.type = "button";
      b.style.background = c;
      b.title = c;
      b.addEventListener("click", () => {
        onPick(c);
        closeColorPop();
      });
      grid.appendChild(b);
    });
    box.appendChild(grid);
    const inp = el("input");
    inp.type = "color";
    inp.value = /^#[0-9a-f]{6}$/i.test(current || "") ? current : (rom().isRomancePage() ? PINK : GOLD);
    box.appendChild(inp);
    const acts = el("div", "ge-color-actions");
    const apply = el("button", "", "应用");
    apply.type = "button";
    apply.addEventListener("click", () => {
      onPick(inp.value);
      closeColorPop();
    });
    const reset = el("button", "", "恢复默认");
    reset.type = "button";
    reset.addEventListener("click", () => {
      onPick("");
      closeColorPop();
    });
    acts.appendChild(reset);
    acts.appendChild(apply);
    box.appendChild(acts);
    placeFixed(box, x, y);
    colorPop = box;
  }

  /* ------------------------------------------------------------ 连线编辑弹窗 */
  function closeDialog() {
    if (dialogMask) dialogMask.remove();
    dialogMask = null;
  }
  function openLinkDialog(a, b) {
    closeDialog();
    closeMenu();
    const l = findLink(a, b);
    if (!l) return;
    const initialColor = rom().linkColor(l);
    const mask = el("div", "ge-dialog-mask");
    const dlg = el("div", "ge-dialog");
    dlg.appendChild(el("h3", "", "编辑连线"));
    dlg.appendChild(el("div", "ge-sub", a + " → " + b));
    const kindLabel = el("label", "", "类型");
    const kind = el("select");
    LINK_KINDS.forEach((k) => {
      const o = el("option", "", k);
      o.value = k;
      if (k === (l[2] || "row")) o.selected = true;
      kind.appendChild(o);
    });
    dlg.appendChild(kindLabel);
    dlg.appendChild(kind);
    const labLabel = el("label", "", "标签");
    const lab = el("input");
    lab.type = "text";
    lab.value = l[3] || "";
    dlg.appendChild(labLabel);
    dlg.appendChild(lab);
    const colLabel = el("label", "", "线条颜色");
    const col = el("input");
    col.type = "color";
    col.value = /^#[0-9a-f]{6}$/i.test(initialColor) ? initialColor : PINK;
    dlg.appendChild(colLabel);
    dlg.appendChild(col);
    const acts = el("div", "ge-actions");
    const del = el("button", "danger", "删除");
    del.type = "button";
    del.addEventListener("click", () => {
      if (!window.confirm("删除这条连线？")) return;
      if (edit()) edit().deleteLinkBetween(a, b);
      selectedLink = null;
      closeDialog();
      schedule();
    });
    const reset = el("button", "", "端点复位");
    reset.type = "button";
    reset.addEventListener("click", () => {
      if (edit()) edit().setLinkMeta(a, b, { from: null, to: null });
      col.value = initialColor;
      schedule();
    });
    const cancel = el("button", "", "取消");
    cancel.type = "button";
    cancel.addEventListener("click", closeDialog);
    const save = el("button", "primary", "保存");
    save.type = "button";
    save.addEventListener("click", () => {
      const E = edit();
      if (E) {
        E.updateLink(a, b, { kind: kind.value, label: lab.value });
        if (col.value.toLowerCase() !== String(initialColor).toLowerCase()) E.setLinkMeta(a, b, { color: col.value });
      }
      selectedLink = { a, b };
      closeDialog();
      schedule();
    });
    acts.appendChild(del);
    acts.appendChild(reset);
    acts.appendChild(cancel);
    acts.appendChild(save);
    dlg.appendChild(acts);
    mask.appendChild(dlg);
    mask.addEventListener("click", (e) => { if (e.target === mask) closeDialog(); });
    document.body.appendChild(mask);
    dialogMask = mask;
    setTimeout(() => lab.focus(), 30);
  }

  /* ------------------------------------------------------------ 连线模式 */
  function startConnect(from) {
    if (!from || !nodeOf(from)) return;
    endConnect();
    connectingFrom = from;
    const card = document.querySelector('.node[data-id="' + CSS.escape(from) + '"]');
    if (card) card.classList.add("ge-source");
    const wrap = $("#wrap");
    if (wrap) wrap.classList.add("ge-connecting");
    showHint("从「" + (nodeOf(from).short || from) + "」拉线：左键点目标卡片；Esc 或右键取消", true);
  }
  function endConnect() {
    if (connectingFrom) {
      const card = document.querySelector('.node[data-id="' + CSS.escape(connectingFrom) + '"]');
      if (card) card.classList.remove("ge-source");
    }
    connectingFrom = null;
    const wrap = $("#wrap");
    if (wrap) wrap.classList.remove("ge-connecting");
    hideHint(true);
  }

  /* ------------------------------------------------------------ 提示条 */
  function ensureHint() {
    if (!hint) {
      hint = el("div", "ge-hint");
      document.body.appendChild(hint);
      hint.style.display = "none";
    }
  }
  function showHint(text, persist, ms) {
    ensureHint();
    hint.textContent = text;
    hint.style.display = "block";
    clearTimeout(hintTimer);
    if (persist) return;
    hintTimer = setTimeout(() => hideHint(), ms || 3200);
  }
  function hideHint(force) {
    if (!hint) return;
    if (connectingFrom && !force) return;
    hint.style.display = "none";
  }

  /* ------------------------------------------------------------ 事件绑定 */
  function onDocContext(e) {
    if (!open || !edit() || !edit().isOpen()) return;
    const t = e.target;
    if (t && t.closest && t.closest(".ge-menu, .ge-color-pop, .ge-dialog-mask, .re-panel, .topbar, .sidebar")) return;
    const r = canvasHitRect();
    if (!r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.preventDefault();
    e.stopPropagation();
    if (connectingFrom) { endConnect(); closeMenu(); return; }
    closeColorPop();
    const probe = document.elementFromPoint(e.clientX, e.clientY);
    const hit = (probe && probe.closest && probe.closest(".ge-handle, .node[data-id], #links path"))
      || probe || t;
    const handle = hit && hit.closest && hit.closest(".ge-handle");
    if (handle && handle.dataset.a) { linkMenu(handle.dataset.a, handle.dataset.b, e.clientX, e.clientY); return; }
    const via = hit && hit.closest && hit.closest(".ge-via");
    if (via && via.dataset.a) { waypointMenu(via.dataset.a, via.dataset.b, Number(via.dataset.idx) || 0, e.clientX, e.clientY); return; }
    const node = hit && hit.closest && hit.closest(".node[data-id]");
    if (node) { nodeMenu(node.dataset.id, e.clientX, e.clientY); return; }
    let path = hit && hit.closest && hit.closest("path");
    if (!path || !path.closest("#links")) {
      /* 标签 div 可能压在线上面，往下逐层找线 */
      const list = document.elementsFromPoint(e.clientX, e.clientY) || [];
      for (const el of list) {
        const p = el.closest && el.closest("path");
        if (p && p.closest("#links") && p.dataset.a) { path = p; break; }
      }
    }
    if (path && path.closest("#links")) {
      const a = path.dataset.a, b = path.dataset.b;
      if (a && b && findLink(a, b)) { linkMenu(a, b, e.clientX, e.clientY); return; }
    }
    blankMenu(e.clientX, e.clientY);
  }

  function onCanvasDown(e) {
    if (!open || !edit() || !edit().isOpen()) return;
    if (e.button === 2) return;
    if (e.button !== 0) return;
    if (connectingFrom) {
      const card = e.target && e.target.closest && e.target.closest(".node[data-id]");
      if (!card) return;
      e.preventDefault();
      e.stopPropagation();
      const from = connectingFrom;
      const to = card.dataset.id;
      endConnect();
      if (to === from) { showHint("起点和终点不能是同一张卡", false, 2200); return; }
      const created = edit().addLinkBetween(from, to, "row", "");
      selectedLink = { a: from, b: to };
      if (created) showHint("已新建连线；右键线条可改色/编辑", false, 2800);
      else showHint("这两张卡之间已有连线", false, 2400);
      schedule();
      return;
    }
    const target = e.target;
    if (target && target.closest && (target.closest(".ge-handle") || target.closest(".ge-via") || target.closest(".node[data-id]") || target.closest("#links path"))) return;
    if (selectedLink) {
      selectedLink = null;
      refresh();
    }
  }

  function onCanvasClick(e) {
    if (!open || !connectingFrom) return;
    const card = e.target && e.target.closest && e.target.closest(".node[data-id]");
    if (card) return;
    if (e.target && e.target.closest && e.target.closest(".ge-handle")) return;
    endConnect();
  }

  function onCanvasLinkClick(e) {
    if (!open || !edit() || !edit().isOpen()) return;
    const path = e.target && e.target.closest && e.target.closest("path");
    if (!path || !path.closest("#links")) return;
    const a = path.dataset.a, b = path.dataset.b;
    if (!a || !b || !findLink(a, b)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.altKey) {                       // 右键被系统拦下时的兜底入口
      linkMenu(a, b, e.clientX, e.clientY);
      return;
    }
    selectedLink = { a, b };
    refresh();
  }
  function onCanvasLinkDblClick(e) {
    if (!open || !edit() || !edit().isOpen()) return;
    /* 线上面可能压着标签 div，逐层往下找真正的连线路径 */
    let path = e.target && e.target.closest && e.target.closest("path");
    if (!path || !path.closest("#links")) {
      const list = document.elementsFromPoint(e.clientX, e.clientY) || [];
      path = null;
      for (const el of list) {
        const p = el.closest && el.closest("path");
        if (p && p.closest("#links") && p.dataset.a) { path = p; break; }
      }
    }
    if (!path || !path.closest("#links")) return;
    const a = path.dataset.a, b = path.dataset.b;
    if (!a || !b || !findLink(a, b)) return;
    e.preventDefault();
    e.stopPropagation();
    const w = pointerWorld(e);
    addViaAt(a, b, w.x, w.y);
  }

  function onGlobalDown(e) {
    if (menu && !menu.contains(e.target)) closeMenu();
    if (colorPop && !colorPop.contains(e.target)) closeColorPop();
  }

  function onKey(e) {
    if (!open) return;
    if (e.key === "Escape") {
      if (dialogMask) { closeDialog(); e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (colorPop) { closeColorPop(); e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (menu) { closeMenu(); e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (connectingFrom) { endConnect(); e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }

  function ensureBuildTag() {
    const title = document.querySelector(".re-panel .re-title");
    if (!title || title.querySelector(".ge-build")) return;
    const tag = document.createElement("span");
    tag.className = "ge-build";
    tag.textContent = "画布 v5";
    tag.title = "画布编辑 v5：端点/拐点拖动吸附、双击线加中间点、悬停出端点、右键菜单";
    title.appendChild(tag);
  }

  function patchPanelHint() {
    const h = document.querySelector(".re-panel .re-hint");
    if (!h) return;
    if (!oldPanelHint) oldPanelHint = h.textContent;
    h.textContent = "画布编辑 v5：悬停出“起/终”端点；双击连线加中间点，拖动拐点绕过卡片，右键拐点删除；右键空白/框体/线可增删改；Alt+点线打开连线菜单";
  }
  function restorePanelHint() {
    const h = document.querySelector(".re-panel .re-hint");
    if (h && oldPanelHint) h.textContent = oldPanelHint;
  }

  function onOpen() {
    open = true;
    ensureHint();
    patchPanelHint();
    refresh();
    showHint("拖动“起/终”改接点：靠近卡片四边中点会自动吸附，按住 Alt 可自由摆放", false, 6200);
  }
  function onClose() {
    open = false;
    endConnect();
    closeMenu();
    closeColorPop();
    closeDialog();
    if (hint) hint.style.display = "none";
    if (overlay) { overlay.remove(); overlay = null; }
    dropHits();
    selectedLink = null;
    hoverLink = null;
    hoverPt = null;
    drag = null;
    document.removeEventListener("pointermove", onDragMove, true);
    document.removeEventListener("pointerup", onDragUp, true);
    document.removeEventListener("pointercancel", onDragUp, true);
    restorePanelHint();
  }

  function init() {
    window.addEventListener("koronus:editor", (e) => {
      if (e.detail && e.detail.open) onOpen();
      else onClose();
    });
    document.addEventListener("koronus:links", schedule);
    document.addEventListener("koronus:render", schedule);
    document.addEventListener("koronus:companion", () => {
      selectedLink = null;
      endConnect();
      schedule();
    });
    document.addEventListener("pointerdown", onGlobalDown, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", schedule);

    window.addEventListener("contextmenu", onDocContext, true);
    document.addEventListener("pointermove", onHoverMove, true);
    document.addEventListener("pointerleave", onHoverLeave, true);
    document.addEventListener("scroll", () => schedule(), true);

    const canvas = $("#canvas");
    if (canvas) {
      canvas.addEventListener("pointerdown", onCanvasDown, true);
      canvas.addEventListener("click", onCanvasClick, true);
      canvas.addEventListener("click", onCanvasLinkClick, true);
      canvas.addEventListener("dblclick", onCanvasLinkDblClick, true);
    }
    if (edit() && edit().isOpen()) onOpen();
    window.__geBuild = "v5";
    console.info("[romance-graph-editor] build v5 ready — 端点吸附 / 单线重绘 / 悬停出端点");
  }

    window.KoronusGraphEditor = { refresh, clearSelection() { selectedLink = null; refresh(); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
