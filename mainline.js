/* 主线 · 主角与诺莫斯：泳道图 + 选择模拟器
   - 五条泳道：中立 / 教条 / 主角·自由 / 异端 / 诺莫斯·投星神
   - 章节横向矮栏，按卡片实际高度自适应
   - 点卡片看详情；详情里的选项可点，累计主义点数与诺莫斯三观，实时算导向 */
(function () {
  "use strict";

  const DATA = window.MAINLINE_DATA;
  const NODE_W = 152;
  const PAD = 56;
  const RANK_AT = [15, 45, 200, 300, 500];

  const state = {
    selected: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    lanes: new Set(),
    stages: new Set(),
    kinds: new Set(),
    query: "",
    nodes: [],
    links: [],
    els: new Map(),
    chartWidth: 0,
    bandFrame: 0,
    bandObserver: null,
    bandMutation: null,
  };

  const SIM = { points: {}, flags: new Set(), byNode: {}, end: null };
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const LANE = {};
  (DATA.lanes || []).forEach((l) => { LANE[l.id] = l; });
  const BAND = {};
  (DATA.bands || []).forEach((b) => { BAND[b.id] = b; });
  const GLOSS = {};
  (DATA.glossary || []).forEach((g) => { GLOSS[g.code] = g; });

  const KIND_META = {
    start: { label: "起点", cls: "k-start", color: "#ead29a" },
    main: { label: "主线", cls: "k-main", color: "#8fa3ad" },
    step: { label: "事件", cls: "k-step", color: "#82e7ff" },
    branch: { label: "抉择", cls: "k-branch", color: "#c7a76a" },
    gate: { label: "判定", cls: "k-gate", color: "#6ea8d8" },
    "out-normal": { label: "结局 · 中立", cls: "k-out-normal", color: "#8f9a9a" },
    "out-true": { label: "结局 · 主义", cls: "k-out-true", color: "#ead29a" },
    "out-special": { label: "结局 · 特殊", cls: "k-out-special", color: "#b78cd8" },
    "out-bad": { label: "结局 · 黑暗", cls: "k-out-bad", color: "#e18b78" },
    "out-path": { label: "结局 · 真", cls: "k-out-path", color: "#c9a8e0" },
  };

  function initSim() {
    ((DATA.sim && DATA.sim.counters) || []).forEach((c) => { SIM.points[c.id] = 0; });
  }

  function rankOf(id) {
    const v = SIM.points[id] || 0;
    let r = 0;
    RANK_AT.forEach((t, i) => { if (v >= t) r = i + 1; });
    return r;
  }
  function dominantPlayer() {
    const arr = ["faith", "hope", "heresy"].map((k) => ({ k, v: SIM.points[k] || 0 }));
    arr.sort((a, b) => b.v - a.v);
    if (arr[0].v <= 0) return null;
    if (arr[0].v === arr[1].v) return null;
    return arr[0].k;
  }
  function nomosAlign() {
    const arr = ["nFaith", "nHope", "nCorruption"].map((k) => ({ k, v: SIM.points[k] || 0 }));
    arr.sort((a, b) => b.v - a.v);
    if (arr[0].v === 0 || arr[0].v === arr[1].v) return null;
    return { nFaith: "faith", nHope: "hope", nCorruption: "heresy" }[arr[0].k];
  }

  /* ------------------------------------------------ render */
  function render() {
    const canvas = $("#canvas");
    const nodesBox = $("#nodes");
    const svg = $("#links");
    state.nodes = DATA.nodes;
    state.links = (DATA.links || []).filter((l) => l[0] !== l[1]);

    nodesBox.innerHTML = "";
    svg.innerHTML = "";
    document.querySelectorAll(".link-label").forEach((n) => n.remove());
    canvas.querySelectorAll(".lane-col, .lane-cap, .band, .band-head, .lane-sep").forEach((n) => n.remove());
    state.els.clear();

    const maxX = Math.max(...state.nodes.map((n) => n.x + NODE_W)) + PAD;
    const maxY = Math.max(...state.nodes.map((n) => n.y + 120)) + PAD;
    canvas.style.width = maxX + "px";
    canvas.style.height = maxY + "px";
    svg.setAttribute("width", maxX);
    svg.setAttribute("height", maxY);
    svg.setAttribute("viewBox", `0 0 ${maxX} ${maxY}`);
    state.chartWidth = maxX;

    // 泳道底色
    const laneX = {};
    (DATA.lanes || []).forEach((l) => {
      const ns = state.nodes.filter((n) => n.lane === l.id);
      if (!ns.length) return;
      laneX[l.id] = Math.min(...ns.map((n) => n.x));
    });
    (DATA.lanes || []).forEach((l) => {
      if (laneX[l.id] == null) return;
      const col = el("div", "lane-col lane-" + l.id);
      col.style.left = (laneX[l.id] - 14) + "px";
      col.style.top = "0px";
      col.style.width = (NODE_W + 28) + "px";
      col.style.height = maxY + "px";
      canvas.appendChild(col);

      const cap = el("div", "lane-cap");
      cap.style.left = laneX[l.id] + "px";
      cap.style.top = "12px";
      cap.style.width = NODE_W + "px";
      cap.innerHTML = `<b style="color:${l.color}">${esc(l.name)}</b><i>${esc(l.en)}</i>`;
      canvas.appendChild(cap);

      if (l.id !== "neutral") {
        const sep = el("div", "lane-sep");
        sep.style.left = (laneX[l.id] - 22) + "px";
        sep.style.top = "34px";
        sep.style.height = (maxY - 34) + "px";
        canvas.appendChild(sep);
      }
    });

    // 卡片
    state.nodes.forEach((n) => {
      const meta = KIND_META[n.kind] || KIND_META.step;
      const node = el("div", `node ${meta.cls}`);
      node.style.left = n.x + "px";
      node.style.top = n.y + "px";
      node.dataset.id = n.id;
      node.dataset.lane = n.lane;
      node.dataset.stage = n.stage;
      node.dataset.text = [n.title, n.when, n.summary, (n.cond || []).join(" "), (n.choices || []).map((c) => c.t).join(" ")].join(" ").toLowerCase();
      let cnt = "";
      if (n.choices && n.choices.length > 1) cnt = n.choices.length + " 选";
      const cond = (n.cond || []).slice(0, 2).map((c) => `<span>${esc(c)}</span>`).join("");
      node.innerHTML = `
        <div class="stage"><span class="k-dot" style="background:${meta.color}"></span><span class="st-name">${esc(meta.label)}</span>${cnt ? `<span class="st-cnt">${esc(cnt)}</span>` : ""}</div>
        <h3>${esc(n.short || n.title)}</h3>
        ${cond ? `<div class="cond">${cond}</div>` : ""}`;
      node.addEventListener("click", () => select(n.id));
      nodesBox.appendChild(node);
      state.els.set(n.id, node);
    });

    renderBands();
    observeHeights();
    drawLinks();
    applyFilters();
    paintSim();
    setZoom(state.zoom, false);
  }

  function renderBands() {
    const canvas = $("#canvas");
    const maxX = state.chartWidth;
    canvas.querySelectorAll(".band, .band-head").forEach((n) => n.remove());
    const geo = DATA.bands.map((b) => {
      const pts = state.nodes.filter((n) => n.stage === b.id);
      if (!pts.length) return { b, top: 0, h: 0 };
      const top = Math.min(...pts.map((n) => n.y)) - 30;
      const bottom = Math.max(...pts.map((n) => n.y + ((state.els.get(n.id) || {}).offsetHeight || 80))) + 22;
      return { b, top, h: Math.max(bottom - top, 90) };
    }).filter((g) => g.h);

    geo.forEach((g, i) => {
      const band = el("div", "band" + (g.b.id === "end" ? " band-end" : ""));
      band.style.top = g.top + "px";
      band.style.height = g.h + "px";
      band.style.width = maxX + "px";
      canvas.appendChild(band);

      const head = el("div", "band-head");
      head.style.top = g.top + "px";
      head.style.width = maxX + "px";
      head.style.zIndex = 3;
      head.innerHTML = `<span class="b-name">${esc(g.b.name)}</span><span class="b-sub">${esc(g.b.sub || "")}</span>`;
      canvas.appendChild(head);
    });
    paintSim();
  }

  function scheduleBands() {
    if (state.bandFrame) return;
    state.bandFrame = setTimeout(() => { state.bandFrame = 0; renderBands(); drawLinks(); }, 60);
  }
  function observeHeights() {
    if (state.bandMutation) state.bandMutation.disconnect();
    state.bandMutation = new MutationObserver(scheduleBands);
    state.bandMutation.observe($("#nodes"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style", "class"] });
    if (typeof ResizeObserver === "undefined") return;
    if (state.bandObserver) state.bandObserver.disconnect();
    state.bandObserver = new ResizeObserver(scheduleBands);
    state.els.forEach((n) => state.bandObserver.observe(n));
  }

  function rectOf(id) {
    const n = state.nodes.find((x) => x.id === id);
    const e = state.els.get(id);
    if (!n) return null;
    return { x: n.x, y: n.y, w: NODE_W, h: e ? e.offsetHeight : 80, n };
  }

  function drawLinks() {
    const svg = $("#links");
    svg.innerHTML = `<defs>
      <marker id="ar-gold" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#c7a76a"/></marker>
      <marker id="ar-pink" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#f092c4"/></marker>
    </defs>`;
    const R = {};
    state.links.forEach(([a, b]) => { [a, b].forEach((id) => { if (!R[id]) R[id] = rectOf(id); }); });
    const cy = (id) => R[id].y + R[id].h / 2;
    const right = (id) => R[id].x + R[id].w;
    const frag = document.createDocumentFragment();

    state.links.forEach(([a, b, kind]) => {
      const A = R[a], B = R[b];
      if (!A || !B) return;
      const gutterR = A.x + NODE_W + 19;
      const gutterL = A.x - 19;
      const blocked = (x, y1, y2) => state.nodes.some((n) => {
        if (n.id === a || n.id === b) return false;
        const r = R[n.id]; if (!r) return false;
        return x > r.x - 2 && x < r.x + NODE_W + 2 && r.y < y2 - 2 && r.y + r.h > y1 + 2;
      });
      let d = "", cls = kind === "side" ? "side" : "main";
      if (Math.abs(A.x - B.x) < 6) {
        const sx = A.x + NODE_W / 2;
        const y1 = A.y + A.h, y2 = B.y;
        if (y2 > y1 && !blocked(sx, y1, y2)) {
          d = `M ${sx} ${y1} L ${sx} ${y2}`;
        } else {
          const gx = gutterR;
          d = `M ${A.x + NODE_W} ${A.y + A.h / 2} L ${gx} ${A.y + A.h / 2} L ${gx} ${y2 - 14} L ${sx} ${y2 - 14} L ${sx} ${y2}`;
        }
      } else {
        const toRight = B.x > A.x;
        const gx = toRight ? gutterR : gutterL;
        const sx = toRight ? A.x + NODE_W : A.x;
        const y1 = A.y + A.h / 2;
        const ty = B.y - 12;
        d = `M ${sx} ${y1} L ${gx} ${y1} L ${gx} ${ty} L ${B.x + NODE_W / 2} ${ty} L ${B.x + NODE_W / 2} ${B.y}`;
      }
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.setAttribute("class", cls);
      p.setAttribute("marker-end", cls === "side" ? "url(#ar-pink)" : "url(#ar-gold)");
      p.dataset.a = a;
      p.dataset.b = b;
      frag.appendChild(p);
    });
    svg.appendChild(frag);
  }

  /* ------------------------------------------------ detail */
  function laneName(id) { return (LANE[id] && LANE[id].name) || id; }
  function stageName(id) { return (BAND[id] && BAND[id].name) || id; }

  function select(id) {
    state.selected = id;
    state.els.forEach((e, k) => e.classList.toggle("selected", k === id));
    renderDetail(id);
    highlightLinks(id);
  }

  function highlightLinks(id) {
    document.querySelectorAll("#links path").forEach((p) => {
      const on = p.dataset.a === id || p.dataset.b === id;
      p.classList.toggle("hi", on);
    });
  }

  function renderDetail(id) {
    const n = state.nodes.find((x) => x.id === id);
    const pane = $("#detail");
    if (!n) { pane.innerHTML = `<div class="detail-empty">点击卡片看细节。</div>`; return; }
    const meta = KIND_META[n.kind] || KIND_META.step;
    let html = `<div class="d-head">
      <div class="d-stage">${esc(stageName(n.stage))} · ${esc(laneName(n.lane))}</div>
      <h2 class="d-title">${esc(n.title)}</h2>
      <div class="d-meta">
        <b>类型</b><span>${esc(meta.label)}</span>
        <b>触发</b><span>${esc(n.when || "—")}</span>
      </div>
    </div>`;

    if (n.summary) html += `<p class="d-summary">${esc(n.summary)}</p>`;
    if (n.quote) html += `<p class="d-quote">${esc(n.quote)}</p>`;
    if (n.cond && n.cond.length) html += `<div class="d-sec-title">条件</div><div class="qlist">${n.cond.map((c) => `<span>${esc(c)}</span>`).join("")}</div>`;

    if (n.choices && n.choices.length) {
      html += `<div class="d-sec-title">选项与代价</div><table class="choices"><thead><tr><th>选项</th><th style="width:104px">结果</th><th style="width:52px">计数</th></tr></thead><tbody>`;
      n.choices.forEach((c, i) => {
        const picked = SIM.byNode[n.id] === i;
        const gated = c.cond && !flagOk(c.cond);
        html += `<tr class="choice${picked ? " on" : ""}${gated ? " row-bad" : ""}" data-node="${esc(n.id)}" data-idx="${i}">
          <td>${esc(c.t)}${picked ? `<span class="tick">已选</span>` : ""}</td>
          <td class="eff">${esc(c.eff || "")}${c.cond ? `<br><span style="color:#8e9c9b;font-size:10px">需：${esc(c.cond)}</span>` : ""}</td>
          <td class="cnt">${esc(c.cnt || "")}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (n.epi && n.epi.length) {
      html += `<div class="d-sec-title">三种文本</div>`;
      n.epi.forEach(([k, txt, page]) => {
        html += `<details class="epi"${k === "自由" ? " open" : ""}><summary>${esc(k)} · ${esc(page)}</summary><div class="epi-body">${esc(txt)}</div></details>`;
      });
    }

    if (n.src && n.src.length) {
      html += `<div class="d-sec-title">数据来源</div><div class="chips">${n.src.map((s) => {
        const g = GLOSS[s];
        return `<span class="chip" title="${esc(g ? g.role : s)}">${esc(g ? g.cn : s)}</span>`;
      }).join("")}</div>`;
      html += `<p class="d-hint">英文标识与游戏蓝图一致，可在 <code>assets/data/.footfall-cache</code> 里对照。</p>`;
    }
    pane.innerHTML = html;
    pane.querySelectorAll("tr.choice").forEach((tr) => {
      tr.addEventListener("click", () => pick(tr.dataset.node, Number(tr.dataset.idx)));
    });
    pane.scrollTop = 0;
  }

  function flagOk(cond) {
    if (!cond) return true;
    const dom = dominantPlayer(), na = nomosAlign();
    return cond.split("·").every((raw) => {
      const t = raw.trim();
      if (!t) return true;
      if (t.includes("有身体")) return SIM.flags.has("body");
      if (t.includes("合作")) return SIM.flags.has("xavier");
      if (t.includes("倾向一致")) return !!(dom && na && dom === na);
      return true;
    });
  }

  function pick(nodeId, idx) {
    const n = state.nodes.find((x) => x.id === nodeId);
    const c = n && n.choices && n.choices[idx];
    if (!c) return;
    if (c.cond && !flagOk(c.cond)) {
      flash(`还差条件：${c.cond}`);
      return;
    }
    if (SIM.byNode[nodeId] === idx) delete SIM.byNode[nodeId];
    else SIM.byNode[nodeId] = idx;
    replay();
    state.selected = nodeId;
    state.els.forEach((e, k) => e.classList.toggle("selected", k === nodeId));
    highlightLinks(nodeId);
    const pane = $("#detail");
    const keep = pane.scrollTop;
    renderDetail(nodeId);
    pane.scrollTop = keep;
    paintSim();
    state.els.forEach((e, k) => {
      const sel = SIM.byNode[k];
      e.classList.toggle("picked", sel != null);
      e.classList.toggle("done", sel != null);
    });
  }

  function flash(msg) {
    let t = $("#tip");
    if (!t) { t = el("div", ""); t.id = "tip"; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(flash._t);
    flash._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function replay() {
    for (let guard = 0; guard < 4; guard++) {
      Object.keys(SIM.points).forEach((k) => { SIM.points[k] = 0; });
      SIM.flags.clear();
      SIM.end = null;
      state.nodes.forEach((n) => {
        const idx = SIM.byNode[n.id];
        if (idx == null) return;
        const c = (n.choices || [])[idx];
        if (!c || !c.sim) return;
        const sm = c.sim;
        if (sm.set) sm.set.forEach((f) => SIM.flags.add(f));
        if (sm.add) Object.entries(sm.add).forEach(([k, v]) => { SIM.points[k] = (SIM.points[k] || 0) + v; });
        if (sm.end) SIM.end = sm.end;
      });
      // 条件失效的已选项要摘掉，否则会出现“没给身体却成神”
      let dropped = false;
      state.nodes.forEach((n) => {
        const idx = SIM.byNode[n.id];
        if (idx == null) return;
        const c = (n.choices || [])[idx];
        if (c && c.cond && !flagOk(c.cond)) { delete SIM.byNode[n.id]; dropped = true; }
      });
      if (!dropped) break;
    }
  }

  /* ------------------------------------------------ sim bar */
  function paintSim() {
    const bar = $("#simbar");
    if (!bar) return;
    const cs = (DATA.sim && DATA.sim.counters) || [];
    let html = `<span class="sim-title">结算</span>`;
    html += `<span class="sim-counters">`;
    cs.forEach((c) => {
      const v = SIM.points[c.id] || 0;
      const r = RANK_AT.filter((t) => v >= t).length;
      const roman = ["", "I", "II", "III", "IV", "V"][r] || "";
      const full = c.threshold && v >= c.threshold;
      html += `<button type="button" class="sim-counter${full ? " full" : ""}" data-c="${c.id}" title="${esc(c.note || "")}">
        ${esc(c.name)}<b>${v}</b><i>/${c.max}</i>${r ? `<em class="sim-rank">${roman}</em>` : ""}</button>`;
    });
    html += `</span>`;

    const dom = dominantPlayer();
    const na = nomosAlign();
    const domName = dom ? { faith: "教条", hope: "自由", heresy: "异端" }[dom] : "未定";
    const naName = na ? { faith: "教条", hope: "自由", heresy: "异端" }[na] : "未定";
    const match = dom && na ? (dom === na ? "一致" : "不合") : "—";
    html += `<span class="sim-sep"></span><span class="sim-sum">主导 <b>${domName}</b> · 诺莫斯 <b>${naName}</b> · <b>${match}</b></span>`;

    const flags = (DATA.sim.flags || []).filter((f) => SIM.flags.has(f.id));
    html += `<span class="sim-sep"></span><span class="sim-flags">${flags.length ? flags.map((f) => `<span class="sim-flag">${esc(f.name)}</span>`).join("") : `<span class="sim-none">无标记</span>`}</span>`;
    if (SIM.end) {
      const map = {
        ctan_destroyed: "星神被摧毁", ctan_servant: "星神被奴役", kneel: "投星神（互斥）", nomos_true: "诺莫斯成神"
      };
      html += `<span class="sim-sep"></span><span class="sim-end">导向 <b>${map[SIM.end] || SIM.end}</b></span>`;
    }
    html += `<span class="spacer"></span><button class="sim-reset" type="button" id="simReset">清空</button>`;
    bar.innerHTML = html;
    bar.querySelectorAll(".sim-counter").forEach((b) => b.addEventListener("click", () => {
      const c = cs.find((x) => x.id === b.dataset.c);
      b.title = `${c.code}：${c.note || ""}`;
    }));
    const rs = $("#simReset");
    if (rs) rs.addEventListener("click", () => {
      SIM.byNode = {};
      replay();
      paintSim();
      state.els.forEach((e) => e.classList.remove("picked", "done"));
      if (state.selected) renderDetail(state.selected);
    });
  }

  /* ------------------------------------------------ filters */
  function applyFilters() {
    const q = state.query.trim().toLowerCase();
    state.els.forEach((e, id) => {
      const n = state.nodes.find((x) => x.id === id);
      let ok = true;
      if (state.lanes.size && !state.lanes.has(n.lane)) ok = false;
      if (state.stages.size && !state.stages.has(n.stage)) ok = false;
      if (state.kinds.size && !state.kinds.has(n.kind)) ok = false;
      if (q && !e.dataset.text.includes(q)) ok = false;
      e.classList.toggle("dim", !ok);
    });
    document.querySelectorAll("#links path").forEach((p) => {
      const a = state.els.get(p.dataset.a), b = state.els.get(p.dataset.b);
      const hidden = (a && a.classList.contains("dim")) || (b && b.classList.contains("dim"));
      p.style.opacity = hidden ? ".12" : "";
    });
  }

  /* ------------------------------------------------ zoom / pan */
  // .canvas-wrap 与队友剧情页共用样式，是 overflow:hidden —— 没有滚动条可拖，
  // 原来的 scrollLeft/scrollTop 平移在这里永远是 0，表现就是空白处完全拖不动。
  // 统一改成 canvas 的 translate + scale。
  function applyView() {
    const canvas = $("#canvas"), sizer = $("#sizer"), wrap = $("#wrap");
    const z = state.zoom;
    canvas.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${z})`;
    sizer.style.width = canvas.offsetWidth * z + "px";
    sizer.style.height = canvas.offsetHeight * z + "px";
    if (wrap) wrap.classList.toggle("panned", state.panX !== 0 || state.panY !== 0);
    $("#zoomLabel").textContent = Math.round(z * 100) + "%";
  }
  function setZoom(z, keepCenter) {
    const wrap = $("#wrap");
    z = Math.min(1.8, Math.max(0.3, z));
    const prev = state.zoom;
    const cx = (wrap.clientWidth / 2 - state.panX) / prev;
    const cy = (wrap.clientHeight / 2 - state.panY) / prev;
    state.zoom = z;
    if (keepCenter !== false) {
      state.panX = wrap.clientWidth / 2 - cx * z;
      state.panY = wrap.clientHeight / 2 - cy * z;
    }
    applyView();
  }
  function fitZoom() {
    const wrap = $("#wrap"), canvas = $("#canvas");
    const z = Math.min(1, Math.max(0.3, (wrap.clientWidth - 24) / canvas.offsetWidth));
    state.zoom = z;
    state.panX = Math.max(0, (wrap.clientWidth - canvas.offsetWidth * z) / 2);
    state.panY = 12;
    applyView();
  }
  function bindPan() {
    const wrap = $("#wrap");
    let dragging = false, sx = 0, sy = 0, px = 0, py = 0;
    wrap.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".node")) return;
      if (e.button !== 0) return;
      e.preventDefault();
      getSelection() && getSelection().removeAllRanges();
      dragging = true; sx = e.clientX; sy = e.clientY;
      px = state.panX; py = state.panY;
      wrap.classList.add("panning");
      try { wrap.setPointerCapture(e.pointerId); } catch { /* 合成事件无真实指针 */ }
    });
    wrap.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      state.panX = px + (e.clientX - sx);
      state.panY = py + (e.clientY - sy);
      applyView();
    });
    const stop = () => { dragging = false; wrap.classList.remove("panning"); };
    wrap.addEventListener("pointerup", stop);
    wrap.addEventListener("pointercancel", stop);
    // 普通滚轮也缩放（以鼠标位置为锚），Ctrl/Alt 不再是前提。
    wrap.addEventListener("wheel", (e) => {
      e.preventDefault();
      const canvas = $("#canvas");
      const rect = canvas.getBoundingClientRect();
      const z = state.zoom;
      const wx = (e.clientX - rect.left) / z;
      const wy = (e.clientY - rect.top) / z;
      const next = Math.min(1.8, Math.max(0.3, z * (e.deltaY > 0 ? 1 / 1.12 : 1.12)));
      state.zoom = next;
      state.panX += (e.clientX - wx * next) - rect.left;
      state.panY += (e.clientY - wy * next) - rect.top;
      applyView();
    }, { passive: false });
  }

  /* ------------------------------------------------ sidebar */
  function buildSidebar() {
    const lp = $("#lanePicker");
    DATA.lanes.forEach((l) => {
      const count = DATA.nodes.filter((n) => n.lane === l.id).length;
      const row = el("label", "check-row");
      row.innerHTML = `<input type="checkbox" data-lane="${l.id}"><span class="dot" style="background:${l.color}"></span><span>${esc(l.name)}</span><span class="num">${count}</span>`;
      lp.appendChild(row);
    });
    const sp = $("#stageFilters");
    DATA.bands.forEach((b) => {
      const count = DATA.nodes.filter((n) => n.stage === b.id).length;
      const row = el("label", "check-row");
      row.innerHTML = `<input type="checkbox" data-stage="${b.id}"><span>${esc(b.name)}</span><span class="num">${count}</span>`;
      sp.appendChild(row);
    });
    const kp = $("#kindFilters");
    Object.entries(KIND_META).forEach(([k, m]) => {
      const count = DATA.nodes.filter((n) => n.kind === k).length;
      if (!count) return;
      const row = el("label", "check-row");
      row.innerHTML = `<input type="checkbox" data-kind="${k}"><span class="dot" style="background:${m.color}"></span><span>${esc(m.label)}</span><span class="num">${count}</span>`;
      kp.appendChild(row);
    });
    document.querySelectorAll("[data-lane]").forEach((inp) => inp.addEventListener("change", () => {
      const v = inp.dataset.lane;
      inp.checked ? state.lanes.add(v) : state.lanes.delete(v);
      applyFilters();
    }));
    document.querySelectorAll("[data-stage]").forEach((inp) => inp.addEventListener("change", () => {
      const v = inp.dataset.stage;
      inp.checked ? state.stages.add(v) : state.stages.delete(v);
      applyFilters();
    }));
    document.querySelectorAll("[data-kind]").forEach((inp) => inp.addEventListener("change", () => {
      const v = inp.dataset.kind;
      inp.checked ? state.kinds.add(v) : state.kinds.delete(v);
      applyFilters();
    }));
  }

  function boot() {
    initSim();
    buildSidebar();
    render();
    bindPan();
    $("#zoomIn").addEventListener("click", () => setZoom(state.zoom * 1.12, true));
    $("#zoomOut").addEventListener("click", () => setZoom(state.zoom / 1.12, true));
    $("#zoomFit").addEventListener("click", fitZoom);
    $("#zoomReset").addEventListener("click", () => setZoom(1, true));
    $("#search").addEventListener("input", (e) => { state.query = e.target.value; applyFilters(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== $("#search")) { e.preventDefault(); $("#search").focus(); }
    });
    $("#resetBtn").addEventListener("click", () => {
      state.lanes.clear(); state.stages.clear(); state.kinds.clear(); state.query = "";
      $("#search").value = "";
      document.querySelectorAll(".filter-sidebar input[type=checkbox]").forEach((i) => { i.checked = false; });
      applyFilters();
      fitZoom();
    });
    // 首次进入直接把整张图装进窗口
    setTimeout(fitZoom, 120);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
