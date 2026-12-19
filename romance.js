/* 队友感情线 · 流程树 + 结局判定 + 选择模拟器
   数据：assets/data/romance/cassia.tree.js（由 tools/build_cassia_flow.py 生成）
   交互：点卡片看细节；细节里的选项可点，累计计数与开关，实时算当前导向的结局 */

(function () {
  "use strict";

  let DATA = window.ROMANCE_DATA || null;
  const NODE_W = 196;
  const MIN_W = 120;
  const MIN_H = 60;
  const PAD = 48;
  // 中轴两侧的列位：左道向轴推进，右道从轴向右展开。
  // rowify.py 把恋爱侧节点也写进了左道 x，这里按 lane / side 重新落位。
  const LANE_GAP = 46;
  const LANE_COL = 178;
  const STORY_COL = 172;
  const RIGHT_END_BASE = 640;
  const GRID = 16;
  /* 长线沿页面侧边绕行时，按线型分车道：主线/辅助线/触发线不挤在同一条边线上。 */
  const OUTER_LANES = new Map();
  /* 每张卡的每条边独立分配端口，避免所有线扎在同一边缘中点。 */
  const PORT_OFFSETS = new Map();
  /* 同一段走廊里的多条线再错开一点，避免长距离完全贴合。 */
  const CORRIDOR_LANES = new Map();
  const USED_H = new Map();
  const USED_V = new Map();
  const LAYOUT_KEY = "koronus-romance-layout-v1";
  let suppressLabels = false;   // 拖动卡片时跳过标签 DOM，松手再补

  /* 卡片尺寸：逐卡可改宽高，未改过就用默认宽度和内容高度 */
  function nw(n) { return n && n.w ? n.w : NODE_W; }
  function nh(n) {
    if (n && n.h) return n.h;
    const e = n ? state.els.get(n.id) : null;
    return e ? (e.offsetHeight || 76) : 76;
  }

  const state = {
    view: "flow",
    selected: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    snapGrid: true,
    drag: null,
    stages: new Set(),
    kinds: new Set(),
    mainOnly: false,
    query: "",
    lane: "all",
    nodes: [],
    links: [],
    els: new Map(),
    prereq: null,
    prereqId: null,
    causalEnd: null,
  };

  const SIM = {
    amour: 0, insult: 0, freedom: 0, hatred: 0, notme: 0,
    flags: new Set(), byNode: {}, end: null, focusCounter: null, toggles: {},
  };
  const SIM_FIELDS = new Set(["amour", "insult", "freedom", "hatred", "notme"]);

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let GLOSSARY = {};
  let insanityTipCard = null;
  let insanityModalReturnFocus = null;
  function indexGlossary() {
    GLOSSARY = {};
    (DATA.glossary || []).forEach((g) => { GLOSSARY[g.code] = g; });
  }

  /* ------------------------------------------------------------ 标识汉化
     蓝图里的 Quest / dialogue / flag 名字是英文标识，直接摊在界面上很难读。
     这里按页内已有的中文内容反推标签：变体 code 用变体名，其余标识用引用它
     的那张卡的名字，最后再按类型加个前缀（对白 / 任务 / 差事 …）。 */
  let CN_MAP = null;
  let CN_RE = null;

  function chipName(n) {
    const s = String(n.short || n.title || "").split(/[：:·｜|（(]/)[0].trim();
    return s.slice(0, 12);
  }

  function tagKind(t) {
    if (/_dialogue|Dialogue/.test(t)) return "对白";
    if (/_quest|Quest/.test(t)) return "任务";
    if (/_errand/.test(t)) return "差事";
    if (/^BookPage_|^Cue_/.test(t)) return "原文";
    if (/_flag/.test(t)) return "开关";
    if (/_Preset|_preset/.test(t)) return "预设";
    if (/_errand|_etude|^ML_|^CM_/.test(t)) return "剧情状态";
    return "";
  }

  function cnMap() {
    if (CN_MAP) return CN_MAP;
    const m = {};
    Object.assign(m, window.ROMANCE_LABELS || {});
    const put = (k, v) => { if (k && v && !m[k]) m[k] = v; };
    ((DATA.sim && DATA.sim.counters) || []).forEach((c) => put(c.code, c.name));
    const all = [...(DATA.nodes || []), ...((DATA.endings && DATA.endings.nodes) || [])];
    all.forEach((n) => (n.variants || []).forEach((v) => put(v.code, v.name)));
    all.forEach((n) => (n.tags || []).forEach((t) => { if (/[A-Za-z]/.test(t)) put(t, chipName(n)); }));
    CN_MAP = m;
    return m;
  }

  /* 把句子里的英文标识替换成中文名（只换长度 ≥6 且含字母的键，避免误伤） */
  function cn(text) {
    const s = String(text == null ? "" : text);
    if (!s) return s;
    const m = cnMap();
    if (!CN_RE) {
      const keys = Object.keys(m)
        .filter((k) => k.length >= 6 && /[A-Za-z]/.test(k))
        .sort((a, b) => b.length - a.length)
        .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      CN_RE = keys.length ? new RegExp(keys.join("|"), "g") : /$^/;
    }
    return s
      .replace(CN_RE, (k) => m[k] || k)
      .replace(/BookPage_(\d+)/g, "原文页 $1")
      .replace(/\bCue_(\d+)/g, "对话段 $1");
  }

  function tagChip(t) {
    const label = cnMap()[t];
    if (!label || label === t) {
      return `<span class="chip" title="${esc(t)}">${esc(t)}</span>`;
    }
    const kind = tagKind(t);
    const text = kind ? `${kind}｜${label}` : label;
    return `<span class="chip" title="${esc(text)}">${esc(text)}</span>`;
  }

  const KIND_META = {
    main:     { label: "任务", cls: "k-main", color: "#8fa3ad" },
    join:     { label: "入队", cls: "k-join", color: "#e6c37a" },
    start:    { label: "起点", cls: "k-start", color: "#ead29a" },
    step:     { label: "事件", cls: "k-step", color: "#82e7ff" },
    branch:   { label: "抉择", cls: "k-branch", color: "#c7a76a" },
    guide:    { label: "攻略", cls: "k-guide", color: "#d9b36c" },
    gate:     { label: "判定", cls: "k-gate", color: "#6ea8d8" },
    section:  { label: "结局分区", cls: "k-section", color: "#c7a76a" },
    condition:{ label: "条件组", cls: "k-condition", color: "#d9b36c" },
    tendency: { label: "倾向", cls: "k-tendency", color: "#c58cf0" },
    "out-normal":    { label: "结局 · 普通", cls: "k-out-normal", color: "#6ea8d8" },
    "out-none":      { label: "结局 · 无幻灯片", cls: "k-out-none", color: "#8a8f98" },
    "out-scroll":    { label: "结局 · 全文", cls: "k-out-scroll", color: "#8fa3ad" },
    "out-true":      { label: "结局 · 真", cls: "k-out-true", color: "#ead29a" },
    "out-special":   { label: "结局 · 私奔", cls: "k-out-special", color: "#b78cd8" },
    "out-marriage":  { label: "结局 · 联姻", cls: "k-out-marriage", color: "#c88f5a" },
    "out-bad":       { label: "结局 · 坏", cls: "k-out-bad", color: "#e18b78" },
    "out-free":      { label: "结局 · 自由", cls: "k-out-free", color: "#82e7ff" },
    "out-hatred":    { label: "结局 · 憎恨", cls: "k-out-hatred", color: "#e18b78" },
    "out-depend":    { label: "结局 · 依赖", cls: "k-out-depend", color: "#b78cd8" },
    "out-path":      { label: "结局 · 道途", cls: "k-out-path", color: "#c9a8e0" },
  };

  let END_NAME = {};
  let STAGE_NAME = {};
  let EPI_MAP = {};

  /* 编辑层：把手工改动套到源码树上，返回一份新的数据对象 */
  function prepareData(d, id) {
    if (!d) return d;
    const ed = window.KoronusRomanceEdit;
    if (!ed || typeof ed.prepare !== "function") return d;
    try {
      return ed.prepare(id || (d.meta && d.meta.id) || "", d);
    } catch (e) {
      console.warn("编辑层合并失败", e);
      return d;
    }
  }

  function indexCompanion() {    indexGlossary();
    END_NAME = {};
    (DATA.nodes || []).forEach((n) => {
      if (String(n.kind).startsWith("out-")) END_NAME[n.id] = n.short || n.title;
      if (n.epi) EPI_MAP[n.id] = n.epi;
    });
    (DATA.endNames || []).forEach((p) => { END_NAME[p[0]] = p[1]; });
    ((DATA.causal && DATA.causal.outcomes) || []).forEach((o) => { END_NAME[o.id] = o.title; });
    Object.entries(DATA.epiMap || {}).forEach(([k, v]) => { EPI_MAP[k] = v; });
    STAGE_NAME = {};
    (DATA.stages || []).forEach((s) => { STAGE_NAME[s.id] = s.name; });
    CNT().forEach((c) => { SIM_FIELDS.add(c.id); if (SIM[c.id] == null) SIM[c.id] = 0; });
  }

  function dataset() {
    if (state.view === "endings" && DATA.endings) return DATA.endings;
    return { nodes: DATA.nodes, links: DATA.links };
  }

  /* 中轴居中：按画布宽度取中点，左道整列随之左移，保证不压到卡片 */
  // rowify.py 的旧版把所有流程卡都排进左道，导致 side=R 的恋爱卡也落在轴左侧。
  // 这里按 lane / side 把恋爱卡重新放回右道：剧情卡按离轴距离镜像到右道，
  // 结局页的 640 / 818 / 996 三列按右道列宽折回 738 / 916 / 1094。
  function placeRomanceLane(nodes, axisX) {
    const rightStart = axisX + LANE_GAP;
    const leftEdge = axisX - LANE_GAP - NODE_W;
    nodes.forEach((n) => {
      if (n.lane !== "romance" && n.side !== "R") return;
      let col;
      if (n.stage === "end") {
        col = Math.round((n.x - RIGHT_END_BASE) / LANE_COL);
      } else {
        // 右道也要保持“左 → 右”的阅读顺序：rowify 的 x 越小，越靠轴。
        // 旧写法把 x 镜像反了，导致同一行的第二张卡跑到第一张左边。
        const storyX0 = leftEdge - 2 * STORY_COL;
        col = Math.round((n.x - storyX0) / STORY_COL);
      }
      n.x = rightStart + Math.max(0, Math.min(2, col)) * LANE_COL;
    });
  }

  // 非恋爱队友没有右道，直接把中轴、轴点和右侧空道全部省掉。
  function fitAxis(nodes) {
    if (DATA.meta && DATA.meta.flatLanes) {
      // 坐标已按左右道排好：只登记轴线位置，不再重排卡片
      const fixed = (DATA.axis && DATA.axis.x) || (DATA.meta && DATA.meta.axisX) || null;
      DATA.__axisX = DATA.meta.nonRomance ? null : fixed;
      return;
    }
    if (DATA.meta && DATA.meta.nonRomance) {
      DATA.__axisX = null;
      return;
    }
    if (DATA.__axisX) return;
    const fixed = (DATA.axis && DATA.axis.x) || (DATA.meta && DATA.meta.axisX);
    if (fixed) {
      DATA.__axisX = fixed;
      placeRomanceLane(nodes, fixed);
      const left = nodes.filter((n) => n.x < fixed);
      if (left.length) {
        const edge = Math.max(...left.map((n) => n.x + NODE_W));
        const delta = (fixed - 40) - edge;
        if (delta < 0) left.forEach((n) => { n.x += delta; });
      }
      return;
    }
    const maxRight = Math.max(...nodes.map((n) => n.x + NODE_W)) + PAD;
    const axisX = Math.round(maxRight / 2);
    DATA.__axisX = axisX;
    placeRomanceLane(nodes, axisX);
    const left = nodes.filter((n) => n.x < axisX);
    if (left.length) {
      const edge = Math.max(...left.map((n) => n.x + NODE_W));
      const delta = (axisX - 40) - edge;
      if (delta < 0) left.forEach((n) => { n.x += delta; });
    }
  }

  /* ------------------------------------------------------------ 画布 */
  function readLayouts() {
    try {
      const all = JSON.parse(localStorage.getItem(LAYOUT_KEY) || "{}");
      return all && typeof all === "object" ? all : {};
    } catch { return {}; }
  }

  function layoutSignature(nodes) {
    // 章节/阶段变化也要让旧坐标失效；只改 y 不计入签名，避免拖动后刷新又被行排序覆盖。
    // meta.layoutRev：整版重排时改一个值，让浏览器里存着的旧版式一起失效。
    const rev = (DATA.meta && DATA.meta.layoutRev) || "";
    return (rev ? "rev:" + rev + "|" : "") +
      (nodes || []).map((n) => [n.id, n.stage || "", n.chapter || ""].join(":")).sort().join("|");
  }

  function savedPositions(nodes) {
    const all = readLayouts();
    const one = all[CURRENT];
    if (!one) return {};
    const rev = (DATA.meta && DATA.meta.layoutRev) || "";
    // 旧版式只存了签名、没存版本号；整版重排后不能拿旧坐标覆盖新坐标。
    if (rev && one.__rev !== rev) return {};
    const sig = one[state.view + "__sig"];
    // 数据加了新卡或删了旧卡后，旧坐标不再适用，直接回退到本次 rowify 的版式。
    if (sig != null && sig !== layoutSignature(nodes)) return {};
    // 婕伊本次从 25 卡扩到 29 卡，旧的无声版坐标先忽略一次；拖动后会写入新签名。
    if (sig == null && CURRENT === "jae") return {};
    return one[state.view] || {};
  }

  // 结局卡的基准纵坐标。章节框能拖动，但结局卡原本只认 meta.endTop，
  // 于是移动“结局”框时卡片会留在原地。这里统一以结局框顶部为锚点。
  function endRowsTop() {
    const band = (DATA.bands || []).find((b) => b.id === "end");
    const frame = band && band.frame;
    if (frame && Number.isFinite(Number(frame.y))) {
      return Math.max(0, Math.round(Number(frame.y) + 51));
    }
    return Number(DATA.meta && DATA.meta.endTop) || 3440;
  }

  // 旧缓存里的结局卡如果还停在旧 endTop，或已经被拖到结局框外，
  // 就不要再拿这份缓存硬顶，按框内的结局分区重新压实。
  function endLayoutFits(nodes) {
    const band = (DATA.bands || []).find((b) => b.id === "end");
    const f = band && band.frame;
    if (!f || !["x", "y", "w", "h"].every((k) => Number.isFinite(Number(f[k])))) return true;
    const list = (nodes || []).filter((n) => n.stage === "end");
    if (!list.length) return true;
    return list.every((n) => {
      const box = state.els.get(n.id);
      const w = (box && box.offsetWidth) || nw(n);
      const h = (box && box.offsetHeight) || nh(n);
      return n.x >= f.x - 1 && n.y >= f.y - 1 &&
        n.x + w <= f.x + f.w + 1 && n.y + h <= f.y + f.h + 1;
    });
  }

  function applySavedPositions(nodes) {
    const saved = savedPositions(nodes);
    nodes.forEach((n) => {
      const p = saved[n.id];
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        n.x = p.x;
        n.y = p.y;
        if (Number.isFinite(p.w)) n.w = p.w;
        if (Number.isFinite(p.h)) n.h = p.h;
      }
    });
    // 旧存档里的结局卡仍以 meta.endTop 为基准；结局框被拖走后，把这些卡
    // 整体平移到框内，已经手动排进框内的坐标不重复平移。
    const base = Number(DATA.meta && DATA.meta.endTop);
    const top = endRowsTop();
    if (!Number.isFinite(base) || top === base) return;
    const endNodes = nodes.filter((n) => n.stage === "end");
    const ys = endNodes.map((n) => Number(n.y)).filter(Number.isFinite);
    if (!ys.length) return;
    const anchor = Math.min(...ys);
    if (anchor < base - 240) return;
    endNodes.forEach((n) => {
      if (Number.isFinite(Number(n.y))) n.y = Math.max(0, Math.round(Number(n.y) + top - base));
    });
  }

  function saveCurrentLayout() {
    if (!CURRENT || (state.view !== "flow" && state.view !== "endings")) return;
    try {
      const all = readLayouts();
      const one = all[CURRENT] || (all[CURRENT] = {});
      const positions = {};
      state.nodes.forEach((n) => {
        const rec = { x: Math.round(n.x), y: Math.round(n.y) };
        if (n.w) rec.w = Math.round(n.w);
        if (n.h) rec.h = Math.round(n.h);
        positions[n.id] = rec;
      });
      one[state.view] = positions;
      one[state.view + "__sig"] = layoutSignature(state.nodes);
      one.__rev = (DATA.meta && DATA.meta.layoutRev) || "";
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(all));
    } catch { /* 忽略配额错误 */ }
  }

  function snapValue(v, altKey) {
    if (!state.snapGrid || altKey) return Math.max(0, Math.round(v));
    return Math.max(0, Math.round(v / GRID) * GRID);
  }

  /* ------------------------------------------------------------ 布局写回 */
  // 页面可能从 file://、Qoder 预览端口或其他本地端口打开；相对地址失败时，
  // 再直连固定的本地写回服务。canvas_server.py 已允许跨域 POST。
  const LAYOUT_SAVE_ENDPOINTS = [
    "/api/romance-layout",
    "http://127.0.0.1:8125/api/romance-layout",
  ];
  let layoutSaveTimer = 0;
  let layoutSaveBusy = false;
  let layoutSaveDirty = false;
  let layoutToastTimer = 0;

  function layoutToast(text, tone) {
    let box = document.getElementById("layoutSaveToast");
    if (!box) {
      box = document.createElement("div");
      box.id = "layoutSaveToast";
      document.body.appendChild(box);
    }
    box.textContent = text;
    box.dataset.tone = tone || "";
    box.classList.add("show");
    clearTimeout(layoutToastTimer);
    if (tone !== "error") {
      layoutToastTimer = setTimeout(() => box.classList.remove("show"), 2200);
    }
  }

  function finiteNumber(v) {
    return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
  }

  function finiteFrame(f) {
    return Boolean(f) && ["x", "y", "w", "h"].every((k) => finiteNumber(f[k]));
  }

  function normFrame(f) {
    return {
      x: Math.max(0, Math.round(Number(f.x))),
      y: Math.max(0, Math.round(Number(f.y))),
      w: Math.max(40, Math.round(Number(f.w))),
      h: Math.max(40, Math.round(Number(f.h))),
    };
  }

  function layoutPayload() {
    if (!CURRENT || (state.view !== "flow" && state.view !== "endings")) return null;
    const nodes = (state.nodes || [])
      .filter((n) => n && n.id && finiteNumber(n.x) && finiteNumber(n.y))
      .map((n) => {
        const rec = { id: n.id, x: Math.max(0, Math.round(Number(n.x))), y: Math.max(0, Math.round(Number(n.y))) };
        if (finiteNumber(n.w)) rec.w = Math.max(1, Math.round(Number(n.w)));
        if (finiteNumber(n.h)) rec.h = Math.max(1, Math.round(Number(n.h)));
        return rec;
      });
    const bands = (DATA.bands || []).map((b) => {
      const rec = { id: b.id };
      if (finiteFrame(b.frame)) rec.frame = normFrame(b.frame);
      return rec;
    });
    return {
      format: "koronus-romance-layout",
      version: 1,
      companion: CURRENT,
      view: state.view,
      axisX: Math.round(DATA.__axisX || (DATA.axis && DATA.axis.x) || 0),
      nodes,
      bands,
    };
  }

  async function postLayout(payload) {
    let lastError = null;
    for (const endpoint of LAYOUT_SAVE_ENDPOINTS) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        let data = null;
        try {
          data = await res.json();
        } catch {
          throw new Error("HTTP " + res.status + "（该端口不是写回服务）");
        }
        if (!res.ok || !data.ok) throw new Error(data.error || ("HTTP " + res.status));
        return data;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError || new Error("保存服务未启动（8125）");
  }

  async function flushLayoutSave() {
    if (layoutSaveBusy) { layoutSaveDirty = true; return; }
    const first = layoutPayload();
    if (!first) return;
    layoutSaveBusy = true;
    layoutToast("正在写回源文件…", "");
    let payload = first;
    let attempt = 0;
    do {
      layoutSaveDirty = false;
      try {
        const data = await postLayout(payload);
        // 源文件已经是当前布局，清掉该队友的本地坐标覆盖，刷新后以源文件为准。
        try {
          const all = readLayouts();
          if (all[CURRENT]) {
            delete all[CURRENT];
            localStorage.setItem(LAYOUT_KEY, JSON.stringify(all));
          }
        } catch { /* 忽略配额错误 */ }
        layoutToast("已写回 " + (data.js || "源文件"), "ok");
      } catch (err) {
        // Windows 上目标文件可能被杀软/编辑器短暂占用，重试一次再报错。
        if (attempt++ === 0) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          layoutSaveDirty = true;
          continue;
        }
        layoutToast("写回失败：" + (err && err.message ? err.message : "保存服务未启动（8125）"), "error");
        layoutSaveDirty = false;
        break;
      }
      payload = layoutPayload();
    } while (layoutSaveDirty && payload);
    layoutSaveBusy = false;
  }

  function queueLayoutSave() {
    if (!document.body.classList.contains("re-on")) return;
    clearTimeout(layoutSaveTimer);
    layoutSaveTimer = setTimeout(flushLayoutSave, 350);
  }

  function syncGrid() {
    const canvas = $("#canvas");
    const button = $("#snapGrid");
    if (canvas) canvas.classList.toggle("show-grid", Boolean(state.snapGrid));
    if (button) {
      button.classList.toggle("active", Boolean(state.snapGrid));
      button.setAttribute("aria-pressed", state.snapGrid ? "true" : "false");
      button.textContent = state.snapGrid ? "吸附 16 像素" : "自由拖动";
    }
  }

  const INSANITY_CARD_W = 360;
  const INSANITY_CARD_TOP = 24;
  const INSANITY_POS_KEY = "koronus-romance-insanity-pos-v1";

  function insanityLang() {
    return String((document.documentElement && document.documentElement.lang) || "").toLowerCase().startsWith("en") ? "en" : "zh";
  }

  function insanityValue(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    const lang = insanityLang();
    return value[lang] || value.zh || value.en || "";
  }

  function insanityAbilities() {
    const ins = DATA && DATA.meta && DATA.meta.insanity;
    return ins && Array.isArray(ins.abilities) ? ins.abilities.filter((a) => a && a.name) : [];
  }

  function insanityKicker() {
    const ins = DATA && DATA.meta && DATA.meta.insanity;
    return insanityValue((ins && ins.kicker) || { zh: "疯狂", en: "Insanity" });
  }

  function insanityNames() {
    return insanityAbilities().map((a) => insanityValue(a.name)).filter(Boolean).join(" / ");
  }

  function readInsanityPositions() {
    try {
      const all = JSON.parse(localStorage.getItem(INSANITY_POS_KEY) || "{}");
      return all && typeof all === "object" ? all : {};
    } catch { return {}; }
  }

  function savedInsanityPos() {
    const all = readInsanityPositions();
    const one = all[CURRENT];
    const pos = one && one[state.view];
    return pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y))
      ? { x: Number(pos.x), y: Number(pos.y) }
      : null;
  }

  function saveInsanityPos(x, y) {
    if (!CURRENT) return;
    try {
      const all = readInsanityPositions();
      const one = all[CURRENT] || (all[CURRENT] = {});
      one[state.view] = { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)) };
      localStorage.setItem(INSANITY_POS_KEY, JSON.stringify(all));
    } catch { /* 忽略本地存储配额错误 */ }
  }

  /* 树内顶端右侧的疯狂卡：放在画布 DOM 内，随画布一起缩放/平移，不占用界面按钮。
     卡片显示全部说明文本，可拖动，位置按队友 + 视图保存到本地。 */
  function paintInsanityCard(nodeRightEdge, nodeBottom) {
    const canvas = $("#canvas");
    if (!canvas) return { right: nodeRightEdge, bottom: nodeBottom || 0 };
    if (insanityTipCard) hideInsanityTip();
    canvas.querySelectorAll(".insanity-card").forEach((n) => n.remove());
    const ab = insanityAbilities();
    if (!ab.length) return { right: nodeRightEdge, bottom: nodeBottom || 0 };
    const card = el("div", "insanity-card");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", insanityKicker() + "：" + insanityNames());
    const multi = ab.length > 1;
    const icons = ab.map((a) => `<img src="${esc(a.icon || "")}" alt="" draggable="false">`).join("");
    const body = ab.map((a) => `<div class="ic-ability">${
      multi ? `<div class="ic-ability-name">${esc(insanityValue(a.name))}</div>` : ""
    }<div class="ic-desc">${esc(insanityValue(a.desc))}</div></div>`).join("");
    card.innerHTML = `
      <div class="ic-top"><span class="ic-kicker">${esc(insanityKicker())}</span>${multi ? `<span class="ic-forms">${ab.length} 种形态</span>` : ""}</div>
      <div class="ic-main"><span class="ic-icons${multi ? " multi" : ""}">${icons}</span><span class="ic-name">${esc(insanityNames())}</span></div>
      <div class="ic-body">${body}</div>
      <div class="ic-foot">拖动移动 · 点击放大</div>`;

    const saved = savedInsanityPos();
    const startX = saved ? saved.x : (nodeRightEdge + 4);
    const startY = saved ? saved.y : INSANITY_CARD_TOP;
    card.style.left = Math.max(0, startX) + "px";
    card.style.top = Math.max(0, startY) + "px";

    let suppressClick = false;
    card.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.stopPropagation();
      const startClientX = e.clientX, startClientY = e.clientY;
      const origX = parseFloat(card.style.left) || 0;
      const origY = parseFloat(card.style.top) || 0;
      let moved = false;
      card.classList.add("dragging");
      const move = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        const z = state.zoom || 1;
        const dx = (ev.clientX - startClientX) / z;
        const dy = (ev.clientY - startClientY) / z;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        let nx = Math.max(0, origX + dx);
        let ny = Math.max(0, origY + dy);
        if (state.snapGrid && !ev.altKey) {
          nx = Math.round(nx / GRID) * GRID;
          ny = Math.round(ny / GRID) * GRID;
        }
        card.style.left = Math.round(nx) + "px";
        card.style.top = Math.round(ny) + "px";
      };
      const up = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", up, true);
        card.classList.remove("dragging");
        if (moved) {
          suppressClick = true;
          saveInsanityPos(card.offsetLeft, card.offsetTop);
          growCanvas();
          setTimeout(() => { suppressClick = false; }, 0);
        }
      };
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
    });
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      if (suppressClick) { suppressClick = false; return; }
      openInsanityModal();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInsanityModal();
      }
    });
    canvas.appendChild(card);
    const right = card.offsetLeft + card.offsetWidth;
    const bottom = card.offsetTop + card.offsetHeight;
    return { right, bottom };
  }

  function growCanvas() {
    const canvas = $("#canvas");
    const svg = $("#links");
    if (!canvas || !svg || !state.nodes.length) return;
    const maxX = Math.max(...state.nodes.map((n) => n.x + nw(n))) + PAD;
    const maxY = Math.max(...state.nodes.map((n) => n.y + nh(n))) + PAD;
    const frame = paintInsanityCard(maxX, maxY);
    const canvasW = Math.max(maxX, frame.right) + PAD;
    const canvasH = Math.max(maxY, frame.bottom) + PAD;
    canvas.style.width = canvasW + "px";
    canvas.style.height = canvasH + "px";
    svg.setAttribute("width", canvasW);
    svg.setAttribute("height", canvasH);
    svg.setAttribute("viewBox", `0 0 ${canvasW} ${canvasH}`);
    /* 连线仍以节点右边界为限，疯狂卡占用的留白不参与自动绕线。 */
    state.chartWidth = maxX;
    state.chartHeight = maxY;
    setZoom(state.zoom, false);
  }

  /* ------------------------------------------------------- 卡片内嵌选项 */
  function simName(key) {
    const cs = (DATA.sim && DATA.sim.counters) || [];
    const c = cs.find((x) => x.id === key || x.code === key);
    if (c) return c.name;
    const tg = (DATA.sim && DATA.sim.toggles) || [];
    const t = tg.find((x) => x.id === key || x.code === key || x.code === key.replace(/^.*\//, ""));
    return t ? t.name : null;
  }
  function choiceFlag(c) {
    const s = c.sim || {};
    const bits = [];
    if (s.add) Object.keys(s.add).forEach((k) => {
      const nm = simName(k);
      if (nm) bits.push((s.add[k] > 0 ? "+" : "") + s.add[k] + " " + nm);
    });
    if (s.set) s.set.forEach((f) => {
      const nm = simName(f);
      if (nm) bits.push("开 " + nm);
    });
    if (bits.length) return bits.join(" · ");
    return c.count || "";
  }
  function chosenIdx(n, i) {
    const sel = SIM.byNode[n.id];
    if (sel == null) return false;
    if (Array.isArray(sel)) return sel.includes(i);
    if (typeof sel === "object") return Object.values(sel).includes(i);
    return sel === i;
  }
  function choicesHtml(n) {
    if (!n.choices || !n.choices.length) return "";
    if (n.guide === "linear" && !n.keepChoices) {
      return `<div class="node-linear-note">线性流程 · 选项见右侧详情</div>`;
    }
    const rows = n.choices.map((c, i) => {
      const raw = (DATA.meta && DATA.meta.compactChoices && c.short) ? c.short : c.text;
      const t = String(raw || "").replace(/\s+/g, " ").trim();
      const f = choiceFlag(c);
      const fCls = /教条/.test(f) ? " t-dog" : /异端/.test(f) ? " t-her" : /仁爱/.test(f) ? " t-ico" : "";
      const on = chosenIdx(n, i) ? " on" : "";
      const bad = c.type === "bad" ? " bad" : "";
      return `<button type="button" class="nc-row${bad}${on}" data-idx="${i}" title="${esc(t)}">` +
        `<span class="nc-bar ${choiceTone(c)}" aria-hidden="true"></span>` +
        `<span class="nc-i">${i + 1}</span><span class="nc-t" data-text-key="romance.${esc(CURRENT)}.${esc(n.id)}.choice.${i}">${esc(t)}</span>` +
        (f ? `<span class="nc-f${fCls}">${esc(f)}</span>` : "") + "</button>";
    }).join("");
    return `<div class="node-choices">${rows}</div>`;
  }

  /* 非队友条件组：把 AND/OR/NOT 条件直接摊在卡片上，不再只写一个状态名。 */
  function nodeCondHtml(n) {
    if (!n || !n.condText) return "";
    return `<div class="node-cond" data-text-key="romance.${esc(CURRENT)}.${esc(n.id)}.cond">` +
      `<div class="cond-head">${esc(n.condHead || "判定条件")}</div>` +
      `<div class="cond-body">${esc(n.condText)}</div></div>`;
  }

  /* 攻略卡：目标、位置、步骤、真实选项与结果，不再把剧情简介当流程。 */
  function nodeGuideHtml(n) {
    const g = n && n.guideData;
    if (!g) return "";
    const row = (label, value) => value
      ? `<div class="ng-row"><b>${esc(label)}</b><span>${esc(value)}</span></div>` : "";
    const steps = (g.steps || []).length
      ? `<div class="ng-block"><b>推进</b><div class="ng-steps">${(g.steps || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`
      : "";
    const choiceLabel = g.choiceLabel || "关键选择";
    const choices = (g.choices || []).length
      ? `<div class="ng-block"><b>${esc(choiceLabel)}</b><div class="ng-choices">${(g.choices || []).map((c, i) => `
          <div class="ng-choice ${c.type === "bad" ? "bad" : "good"}">
            <span class="ng-i">${i + 1}</span>
            <div class="ng-choice-body"><div class="ng-choice-text">${esc(c.text)}</div>
            <div class="ng-choice-eff">→ ${esc(c.effect || "未记录结果")}${c.count ? `<em>${esc(c.count)}</em>` : ""}</div></div>
          </div>`).join("")}</div></div>`
      : "";
    const warn = g.warning ? `<div class="ng-warn">${esc(g.warning)}</div>` : "";
    return `<div class="node-guide">
      ${row("目标", g.goal)}
      ${row("位置", g.where)}
      ${steps}
      ${choices}
      ${row("结果", g.result)}
      ${warn}
    </div>`;
  }
  /* 选项语气：只按这句话的效果定色，不按序号轮换 */
  function choiceTone(c) {
    const s = c.sim || {};
    const add = s.add || {};
    const sets = (s.set || []).concat(s.lock || []).join(" ");
    if (/Broken|Break|End|Leave|Betray/i.test(sets)) return "break";
    if (add.corruption > 0) return "corrupt";
    if (add.harsh > 0) return "harsh";
    if (add.mercy > 0) return "mercy";
    if (add.closeness > 0 || add.sleep > 0) return "warm";
    if (c.type === "good") return "mercy";
    if (c.type === "bad") return "harsh";
    return "neutral";
  }
  function linkedRows(c) {
    const h = c && c.highlight;
    if (!h || !h.node) return [];
    const host = state.els.get(h.node);
    if (!host) return [];
    const idxs = Array.isArray(h.index) ? h.index : [h.index];
    return idxs.map((i) => host.querySelector(`.nc-row[data-idx="${Number(i)}"]`)).filter(Boolean);
  }

  /* 无计数、但为后续计数点前提的选择：点它后，把后续对话里被解锁的选项闪一下。
     只做视觉提示，不自动替玩家选中后续选项。 */
  function clearPrereqHighlights() {
    document.querySelectorAll(".nc-row.prereq-hit, .nc-row.prereq-active").forEach((r) => {
      r.classList.remove("prereq-hit", "prereq-active");
    });
  }

  /* 画布是自由平移层，不能再靠 scrollIntoView 让浏览器去滚 #wrap；
     直接改平移量，把目标元素带到视口中心（或顶端）。 */
  function centerElementOnCanvas(target, mode) {
    const wrap = $("#wrap");
    if (!wrap || !target) return false;
    const wr = wrap.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    if (!tr.width && !tr.height) return false;
    const dx = mode === "top"
      ? wr.left + 10 - tr.left
      : wr.left + wr.width / 2 - (tr.left + tr.width / 2);
    const dy = mode === "top"
      ? wr.top + 10 - tr.top
      : wr.top + wr.height / 2 - (tr.top + tr.height / 2);
    state.panX += dx;
    state.panY += dy;
    applyViewTransform();
    return true;
  }

  function flashChoiceLink(c) {
    const rows = linkedRows(c);
    if (!rows.length) return;
    clearPrereqHighlights();
    rows.forEach((r) => r.classList.add("prereq-hit", "prereq-active"));
    centerElementOnCanvas(rows[0]);
    window.clearTimeout(flashChoiceLink.__timer);
    flashChoiceLink.__timer = window.setTimeout(() => {
      rows.forEach((r) => r.classList.remove("prereq-hit"));
    }, 2600);
  }

  function bindChoices(nodeEl, n) {
    nodeEl.querySelectorAll(".nc-row").forEach((row) => {
      row.addEventListener("pointerdown", (e) => e.stopPropagation());
      row.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(row.dataset.idx);
        clearPrereqHighlights();
        pick(n.id, idx);
        nodeEl.querySelectorAll(".nc-row").forEach((r, i) => {
          r.classList.toggle("on", chosenIdx(n, i));
        });
        if (chosenIdx(n, idx)) flashChoiceLink((n.choices || [])[idx]);
      });
    });
  }

  /* 卡片右下三向把手：右缘改宽、下缘改高、右下角同时改宽高 */
  function addResizeGrips(node) {
    [["e", "拖动改宽度"], ["s", "拖动改高度"], ["se", "拖动改宽高"]].forEach(([dir, tip]) => {
      const g = el("span", "nd-rs nd-" + dir);
      g.dataset.rs = dir;
      g.title = tip;
      node.appendChild(g);
    });
  }

  function render() {
    const canvas = $("#canvas");
    const nodesBox = $("#nodes");
    const svg = $("#links");
    let ds = dataset();
    const endingView = state.view === "endings";
    // 编辑连线/文字时 refresh 会重建 DATA，但坐标、轴和章节框属于布局层，
    // 不能被 PRISTINE 的旧坐标覆盖，否则拖好的卡片会在改线后整页回跳。
    const preserveLayout = !!DATA.__preserveLayout;
    if (state.view === "flow" && DATA.meta && DATA.meta.flowHideEndings) {
      ds = { nodes: ds.nodes.filter((n) => n.stage !== "end" || n.id === "e_start"), links: ds.links };
    }
    // 结局节点沿用流程图的深层纵坐标；单独看结局时把它们平移到画布左上，避免打开后停在空白网格。
    if (endingView) ds = { nodes: ds.nodes.map((n) => ({ ...n })), links: ds.links };

    if (state.view === "flow" && !preserveLayout) fitAxis(ds.nodes);
    if (!preserveLayout) applySavedPositions(ds.nodes);
    if (endingView && ds.nodes.length) {
      const minX = Math.min(...ds.nodes.map((n) => n.x));
      const minY = Math.min(...ds.nodes.map((n) => n.y));
      ds.nodes.forEach((n) => { n.x = n.x - minX + 40; n.y = n.y - minY + 40; });
    }

    state.nodes = ds.nodes;
    const visibleIds = new Set(ds.nodes.map((n) => n.id));
    state.links = (ds.links || []).filter((l) => l[0] !== l[1] && visibleIds.has(l[0]) && visibleIds.has(l[1]));
    nodesBox.innerHTML = "";
    svg.innerHTML = "";
    document.querySelectorAll(".link-label").forEach((n) => n.remove());
    canvas.querySelectorAll(".lane-band, .chapter-arrow, .band, .band-head, .band-plate, .axis-dot, .axis-line, .lane-cap").forEach((n) => n.remove());
    state.els.clear();
    state.prereq = null;
    state.prereqId = null;

    ds.nodes.forEach((n) => {
      const meta = KIND_META[n.kind] || KIND_META.step;
      const multiCond = !!n.condAll || !!n.condText || /^out-/.test(n.kind || "");
      const guideClass = n.guide === "linear" ? " guide-linear" : n.guide === "branch" ? " guide-branch" : "";
      const node = el("div", `node ${meta.cls}${multiCond ? " cond-multi" : ""}${guideClass}`);
      node.style.left = n.x + "px";
      node.style.top = n.y + "px";
      node.dataset.id = n.id;
      node.dataset.stage = n.stage || "";
      if (n.w) node.style.width = n.w + "px";
      if (n.stage === "end" && n.id !== "e_start" && DATA.meta && Number(DATA.meta.endCardMinH) > 0) {
        node.style.minHeight = Number(DATA.meta.endCardMinH) + "px";
      }
      if (n.h) { node.style.height = n.h + "px"; node.classList.add("fixed-h"); }
      const accent = nodeAccent(n);
      if (accent) {
        node.style.borderLeftColor = accent;
        node.style.borderColor = accent;
      }
      let cnt = "";
      if (n.quests && n.quests.length) cnt = "目标 " + n.quests.length;
      else if (n.choices && n.choices.some((c) => c.group)) cnt = new Set(n.choices.map((c) => c.group)).size + " 题";
      else if (n.choices && n.choices.length > 1) cnt = n.choices.length + " 选";
      const cond = (n.cond || []).slice(0, multiCond ? 9 : 2).map((c) => `<span>${esc(c)}</span>`).join("");
      const cardText = (state.view === "flow" && n.flowDesc) ? n.flowDesc : (n.cardDesc || n.summary);
      const phaseHead = (n.rowStart && n.phaseLabel)
        ? `<div class="phase-head">${esc(n.phaseLabel)}</div>` : "";
      const prereq = n.prereq ? `<span class="prereq-chip">${esc(n.prereq)}</span>` : "";
      const isOutcome = /^out-/.test(String(n.kind || ""));
      const stageName = isOutcome ? "" : `<span class="k-dot" style="background:${meta.color}"></span><span class="st-name">${esc(meta.label)}</span>`;
      const stageLine = `<div class="stage">${stageName}${prereq}${cnt ? `<span class="st-cnt">${esc(cnt)}</span>` : ""}</div>`;
      node.innerHTML = `
        ${phaseHead}
        ${(isOutcome && !prereq && !cnt) ? "" : stageLine}
        <h3 data-text-key="romance.${esc(CURRENT)}.${esc(n.id)}.title">${esc(n.short || n.title)}</h3>
        ${n.stage === "end" && n.when && n.id !== "e_start" ? `<div class="node-when"><span>条件</span>${esc(n.when)}</div>` : ""}
        ${nodeCondHtml(n)}
        ${!n.guideData && cardText ? `<p class="node-desc" data-text-key="romance.${esc(CURRENT)}.${esc(n.id)}.card" title="${esc(cardText)}">${esc(cardText)}</p>` : ""}
        ${nodeGuideHtml(n)}
        ${n.guideData ? "" : choicesHtml(n)}${cond ? `<div class="cond">${cond}</div>` : ""}${
        n.xref && n.xref.comp
          ? `<button type="button" class="node-xref" data-comp="${esc(n.xref.comp)}" data-node="${esc(n.xref.node || "")}">↗ ${esc(n.xref.label || ("跳到 " + compLabel(n.xref.comp)))}</button>`
          : ""}`;
      nodesBox.appendChild(node);
      addResizeGrips(node);
      bindChoices(node, n);
      const xb = node.querySelector(".node-xref");
      if (xb) {
        xb.addEventListener("pointerdown", (e) => e.stopPropagation());
        xb.addEventListener("click", (e) => {
          e.stopPropagation();
          jumpToCompanion(xb.dataset.comp, xb.dataset.node);
        });
      }
      state.els.set(n.id, node);
    });

    /* 没有手动拖过布局时，把结局卡按分块重新压实，避免正文高度差造成叠卡。
       旧缓存里的结局卡不在结局框内时，也回退到框内压实。 */
    const hasSavedLayout = Object.keys(savedPositions(ds.nodes)).length > 0;
    const needsEndStack = !hasSavedLayout || !endLayoutFits(ds.nodes);
    if ((state.view === "flow" || endingView) && !preserveLayout && needsEndStack && DATA.endSections) {
      stackEndSections(ds.nodes, !!(DATA.meta && DATA.meta.compactEndSections));
    }

    let maxX = Math.max(...ds.nodes.map((n) => n.x + nw(n))) + PAD;
    if (DATA.meta && DATA.meta.nonRomance && DATA.__axisX) {
      const gutter = DATA.meta.axisGutter;
      maxX = Math.max(maxX, DATA.__axisX + (gutter || DATA.__axisX));
    }
    const maxY = Math.max(...ds.nodes.map((n) => n.y + nh(n))) + PAD;
    const frame = paintInsanityCard(maxX, maxY);
    const canvasW = Math.max(maxX, frame.right) + PAD;
    const canvasH = Math.max(maxY, frame.bottom) + PAD;
    canvas.style.width = canvasW + "px";
    canvas.style.height = canvasH + "px";
    svg.setAttribute("width", canvasW);
    svg.setAttribute("height", canvasH);
    svg.setAttribute("viewBox", `0 0 ${canvasW} ${canvasH}`);

    state.chartWidth = maxX;
    state.chartHeight = maxY;
    renderChapterBands();
    if ((endingView || state.view === "flow") && DATA.endSections) renderEndSections();
    observeNodeHeights();

    drawLinks();
    applyFilters();
    paintSim();
    syncGrid();
    setZoom(state.zoom, false);
    if (preserveLayout) DATA.__preserveLayout = false;
    document.dispatchEvent(new CustomEvent("koronus:render"));
  }

  // 中轴的终点：优先取“恋爱结局”分区里实卡的最低底边；没有分区的旧页
  // 退回 lane=romance 的结局卡。这样结局卡换行或长高时，轴线会跟着延长。
  function romanceEndBottom() {
    const secs = DATA.endSections || [];
    const love = secs.find((s) => /恋爱/.test(s.label || "") && !/交叉/.test(s.label || ""));
    let ns = [];
    if (love) {
      ns = (love.ids || [])
        .map((id) => (state.nodes || []).find((n) => n.id === id))
        .filter((n) => n && n.stage === "end");
    }
    if (!ns.length) {
      ns = (state.nodes || []).filter((n) =>
        n.stage === "end" && (n.lane === "romance" || n.side === "R" && /^out-/.test(String(n.kind || "")))
      );
    }
    if (!ns.length) return null;
    return Math.round(Math.max(...ns.map((n) => n.y + nh(n))) + 16);
  }

  // 章节框自适应：按该章节实际卡片的最小顶边 / 最大底边重算；
  // 卡片因换行、语言切换或字体加载变高时，框和轴线跟着长。
  function renderChapterBands() {
    const canvas0 = $("#canvas");
    canvas0.querySelectorAll(".event-frame").forEach((n) => n.remove());
    if (state.view !== "flow" || !DATA.bands) return;
    const canvas = $("#canvas");
    const maxX = state.chartWidth || canvas.offsetWidth || 0;
    const ax = DATA.__axisX || (DATA.axis && DATA.axis.x) || 594;
    canvas.querySelectorAll(".axis-line, .axis-grip, .band, .band-head, .band-grip, .axis-dot").forEach((n) => n.remove());

    const bands = DATA.bands;
    const colMode = !!(DATA.meta && DATA.meta.linkStyle === "columns");
    canvas.classList.toggle("col-mode", colMode);
    const geo = bands.map((b) => {
      const pts = state.nodes.filter((n) => n.stage === b.id);
      const f = b.frame;
      if (f && ["x", "y", "w", "h"].every((k) => Number.isFinite(f[k]))) {
        return { b, top: f.y, h: Math.max(40, f.h), left: f.x, width: Math.max(80, f.w), forced: true };
      }
      if (!pts.length) return { b, top: b.y, h: b.h, left: 0, width: maxX };
      const minTop = Math.min(...pts.map((n) => n.y)) - 32;
      const top = (DATA.meta && DATA.meta.bandTopMode === "fixed" && Number.isFinite(b.y)) ? b.y : minTop;
      const bottom = Math.max(...pts.map((n) => n.y + ((state.els.get(n.id) || {}).offsetHeight || 76))) + 26;
      const g = { b, top, h: Math.max(bottom - top, 96) };
      if (colMode) {
        const minX = Math.min(...pts.map((n) => n.x));
        const maxXn = Math.max(...pts.map((n) => n.x + ((state.els.get(n.id) || {}).offsetWidth || 196)));
        g.left = Math.max(8, minX - 18);
        g.width = maxXn - g.left + 18;
      }
      return g;
    });
    const topY = geo.length ? geo[0].top : ((DATA.axis && DATA.axis.top) || 36);
    const lastG = geo[geo.length - 1];
    let botY = lastG ? lastG.top + lastG.h : ((DATA.axis && DATA.axis.bottom) || 1200);
    // 恋爱页的中轴一路贯到“恋爱结局”分区底边。结局卡高度是自适应的，
    // 所以这里按当前 DOM 的实际高度取底，不能再用流程区/结局带的固定高度截断。
    const loveEndBottom = romanceEndBottom();
    if (loveEndBottom) {
      botY = loveEndBottom;
    } else if (DATA.meta && DATA.meta.axisStopAtFlow) {
      const flowGeo = geo.filter((g) => g.b.id !== "end");
      if (flowGeo.length) {
        const lastFlow = flowGeo[flowGeo.length - 1];
        botY = lastFlow.top + lastFlow.h;
      }
    }
    const nonRomance = !!(DATA.meta && DATA.meta.nonRomance);
    const hideAxis = !!(DATA.meta && DATA.meta.hideAxis);
    if (hideAxis) canvas.querySelectorAll(".axis-line, .axis-dot, .lane-cap").forEach((n) => n.remove());
    if (nonRomance) {
      const rightCap = canvas.querySelector(".lane-cap.right");
      if (rightCap) rightCap.remove();
    }

    if (!nonRomance && !hideAxis) {
      const line = el("div", "axis-line");
      line.style.left = ax + "px";
      line.style.top = topY + "px";
      line.style.height = (botY - topY) + "px";
      canvas.appendChild(line);
      const axisGrip = el("div", "axis-grip");
      axisGrip.title = "拖动中轴线";
      axisGrip.style.left = (ax - 7) + "px";
      axisGrip.style.top = topY + "px";
      axisGrip.style.height = (botY - topY) + "px";
      canvas.appendChild(axisGrip);
    }

    if (!hideAxis && !canvas.querySelector(".lane-cap.left")) {
      const capL = el("div", "lane-cap left", (DATA.meta && DATA.meta.nonRomance) ? "非队友结局判定 · 全文" : "队友个人任务 · 结局");
      capL.style.left = "24px";
      capL.style.top = "14px";
      canvas.appendChild(capL);
    }
    if (!nonRomance && !hideAxis && !canvas.querySelector(".lane-cap.right")) {
      const capR = el("div", "lane-cap right", "恋爱线专属 · 恋爱结局");
      capR.style.left = (ax + 46) + "px";
      capR.style.top = "14px";
      canvas.appendChild(capR);
    }

    geo.forEach((g) => {
      const b = g.b;
      const band = el("div", "band band-" + b.id);
      band.dataset.bandId = b.id;
      band.style.top = g.top + "px";
      band.style.height = g.h + "px";
      band.style.left = (g.left || 0) + "px";
      band.style.width = (g.width || maxX) + "px";
      canvas.appendChild(band);

      const grip = el("div", "band-grip");
      grip.dataset.bandId = b.id;
      grip.title = "拖动左侧边条：只移动章节框";
      grip.style.top = g.top + "px";
      grip.style.left = (g.left || 0) + "px";
      grip.style.height = g.h + "px";
      canvas.appendChild(grip);

      const head = el("div", "band-head");
      head.dataset.bandId = b.id;
      head.title = (b.note ? b.note + " · " : "") + "拖动标题栏：整章移动";
      head.style.top = g.top + "px";
      head.style.left = (g.left || 0) + "px";
      head.style.width = (g.width || maxX) + "px";
      head.innerHTML = `<span class="b-zone">${esc(b.zone || "")}</span><span class="b-name">${esc(b.name)}</span><span class="b-sub">${esc(b.sub || "")}</span>
          <span class="b-pts" data-band="${esc(b.id)}"></span><span class="b-done" data-band="${esc(b.id)}"></span>`;
      canvas.appendChild(head);

      if (!nonRomance && !hideAxis) {
        const dot = el("div", "axis-dot");
        dot.dataset.bandId = b.id;
        dot.style.left = (ax - 4) + "px";
        dot.style.top = (g.top + 8) + "px";
        canvas.appendChild(dot);
      }
    });
    renderEndSections();
    renderEndColumnCaps();
    renderGroupFrames();
    paintSim();
  }

  /* 结局区两行四块：上排普通在左、恋爱在右；下排队友交叉在左、非队友交叉在右。
     每块内部按 cols 列横向排卡，行高按实际卡高推进。 */
  function stackEndRows(nodes) {
    const blocks = (DATA.meta && DATA.meta.endRows) || [];
    const top = endRowsTop();
    const colGap = 18, rowGap = 18, blockGap = 64;
    const rowGroups = [];
    blocks.forEach((block) => {
      const i = block.row || 0;
      (rowGroups[i] = rowGroups[i] || []).push(block);
    });
    let rowTop = top;
    let maxBottom = top;
    const start = (nodes || []).find((n) => n.id === "e_start");
    if (start) {
      const box = state.els.get("e_start");
      const startH = (box && box.offsetHeight) || start.h || 100;
      const startW = (start.w || NODE_W);
      const minX = Math.min(...blocks.map((b) => Number(b.x) || 0));
      const maxRight = Math.max(...blocks.map((b) => (Number(b.x) || 0) + Math.max(1, b.cols || 3) * NODE_W + (Math.max(1, b.cols || 3) - 1) * colGap));
      start.x = (minX + maxRight) / 2 - startW / 2;
      start.y = top + 8;
      if (box) { box.style.left = start.x + "px"; box.style.top = start.y + "px"; }
      rowTop = top + startH + 28;
    }
    rowGroups.filter(Boolean).forEach((group) => {
      let rowBottom = rowTop;
      group.forEach((block) => {
        const sec = (DATA.endSections || []).find((s) => s.label === block.label);
        if (!sec) return;
        const list = (sec.ids || [])
          .map((id) => (nodes || []).find((n) => n.id === id))
          .filter((n) => n && n.stage === "end");
        const cols = Math.max(1, block.cols || 3);
        let cursor = rowTop;
        for (let i = 0; i < list.length; i += cols) {
          const row = list.slice(i, i + cols);
          let cardH = 76;
          row.forEach((n, j) => {
            n.x = block.x + j * ((n.w || NODE_W) + colGap);
            n.y = cursor;
            const box = state.els.get(n.id);
            if (box) {
              box.style.left = n.x + "px";
              box.style.top = n.y + "px";
            }
            cardH = Math.max(cardH, (box && box.offsetHeight) || 76);
          });
          cursor += cardH + rowGap;
        }
        rowBottom = Math.max(rowBottom, cursor - rowGap);
      });
      maxBottom = Math.max(maxBottom, rowBottom);
      rowTop = rowBottom + blockGap;
    });
    if (DATA.axis) DATA.axis.bottom = maxBottom + 40;
    const endBand = (DATA.bands || []).find((b) => b.id === "end");
    if (endBand) endBand.h = Math.max(320, maxBottom - endBand.y + 80);
  }

  /* 结局卡改成全文后：保留分块内的横排，按两行四块的整体骨架压实。 */
  function stackEndSections(nodes, compact) {
    if (!DATA.endSections) return;
    if (DATA.meta && DATA.meta.endRows) { stackEndRows(nodes); return; }
    let cursor = null;
    DATA.endSections.forEach((sec) => {
      const list = (sec.ids || []).map((id) => (nodes || []).find((n) => n.id === id)).filter((n) => n && n.stage === "end");
      if (!list.length) return;
      const rows = [];
      list.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x)).forEach((n) => {
        let row = rows.find((r) => Math.abs(r.y - n.y) <= 8);
        if (!row) { row = { y: n.y, items: [] }; rows.push(row); }
        row.items.push(n);
      });
      rows.sort((a, b) => a.y - b.y);
      let rowBottom = null;
      rows.forEach((row) => {
        const top = rowBottom == null ? row.y : (compact ? rowBottom + 24 : Math.max(row.y, rowBottom + 24));
        const delta = top - row.y;
        row.items.forEach((n) => {
          n.y += delta;
          const box = state.els.get(n.id);
          if (box) box.style.top = n.y + "px";
        });
        rowBottom = Math.max(...row.items.map((n) => n.y + ((state.els.get(n.id) || {}).offsetHeight || 76)));
      });
      if (cursor != null) {
        const minY = Math.min(...list.map((n) => n.y));
        const delta = cursor - minY;
        list.forEach((n) => {
          n.y += delta;
          const box = state.els.get(n.id);
          if (box) box.style.top = n.y + "px";
        });
      }
      const bottom = Math.max(...list.map((n) => n.y + ((state.els.get(n.id) || {}).offsetHeight || 76)));
      cursor = bottom + 48;
    });
  }

  /* 结局分区：自己的主线 / 坏结局 / 队友交叉 / NPC 交叉 */
  function renderEndSections() {
    const canvas = $("#canvas");
    if (!canvas) return;
    canvas.querySelectorAll(".end-section").forEach((n) => n.remove());
    if (!DATA.meta || !DATA.endSections) return;
    DATA.endSections.forEach((sec) => {
      const ns = (sec.ids || []).map((id) => state.nodes.find((n) => n.id === id)).filter(Boolean);
      if (!ns.length) return;
      const top = Math.min(...ns.map((n) => n.y)) - 30;
      const bottom = Math.max(...ns.map((n) => n.y + ((state.els.get(n.id) || {}).offsetHeight || 76))) + 12;
      const left = Math.min(...ns.map((n) => n.x)) - 10;
      const right = Math.max(...ns.map((n) => n.x + (((state.els.get(n.id) || {}).offsetWidth) || n.w || NODE_W))) + 10;
      const box = el("div", "end-section");
      box.dataset.tone = sec.tone || "own";
      box.style.left = left + "px";
      box.style.top = top + "px";
      const width = Math.max(260, right - left);
      box.style.width = width + "px";
      box.style.height = Math.max(40, bottom - top) + "px";
      const head = el("div", "end-section-head");
      head.innerHTML = `<span>${esc(sec.label)}</span>${sec.sub && width >= 420 ? `<small>${esc(sec.sub)}</small>` : ""}`;
      box.appendChild(head);
      canvas.appendChild(box);
    });
  }

  /* 结局区列标题：三线主结局与特殊/交叉区各自有明确列名 */
  function renderEndColumnCaps() {
    const canvas = $("#canvas");
    if (!canvas) return;
    canvas.querySelectorAll(".end-cap").forEach((n) => n.remove());
    if (!DATA.meta || !DATA.endColumns) return;
    if (DATA.endSections) return;
    DATA.endColumns.forEach((c) => {
      const n = state.nodes.find((x) => x.id === c.at);
      if (!n) return;
      const cap = el("div", "end-cap");
      cap.textContent = c.label;
      cap.style.left = (c.x || 0) + "px";
      cap.style.top = (n.y - 26) + "px";
      canvas.appendChild(cap);
    });
  }

  /* 事件组外框：按 DATA.groups 把同类事件卡圈成一个金线矩形（线型同页面金线） */
  function renderGroupFrames() {
    const box = $("#nodes");
    if (!box) return;
    const padX = 16, padTop = 26, padBottom = 14;
    (DATA.groups || []).forEach((g) => {
      const ids = (g.nodes || []).filter((id) => state.els.get(id));
      if (!ids.length) return;
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      ids.forEach((id) => {
        const n = state.nodes.find((m) => m.id === id);
        const e = state.els.get(id);
        if (!n || !e) return;
        x1 = Math.min(x1, n.x); y1 = Math.min(y1, n.y);
        x2 = Math.max(x2, n.x + (n.w || e.offsetWidth || NODE_W)); y2 = Math.max(y2, n.y + (e.offsetHeight || 76));
      });
      if (!isFinite(x1)) return;
      const f = el("div", "event-frame" + (g.kind ? " " + g.kind : ""));
      f.dataset.groupId = g.id;
      f.dataset.kind = g.kind || "";
      f.style.left = (x1 - padX) + "px";
      f.style.top = (y1 - padTop) + "px";
      f.style.width = (x2 - x1 + padX * 2) + "px";
      f.style.height = (y2 - y1 + padTop + padBottom) + "px";
      if (g.label) {
        const lab = el("div", "ef-label");
        lab.textContent = g.label;
        f.appendChild(lab);
      }
      box.insertBefore(f, box.firstChild);
    });
  }

  let bandFrame = 0;
  function scheduleBandLayout() {
    if (state.cardDragging) return;   // 拖卡时章节带/分组框不跟着每帧重排
    if (bandFrame) return;
    bandFrame = setTimeout(() => {
      bandFrame = 0;
      renderChapterBands();
    }, 60);
  }

  function observeNodeHeights() {
    const nodesBox = $("#nodes");
    if (state.bandMutation) state.bandMutation.disconnect();
    state.bandMutation = new MutationObserver(scheduleBandLayout);
    state.bandMutation.observe(nodesBox, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    if (typeof ResizeObserver === "undefined") return;
    if (state.bandObserver) state.bandObserver.disconnect();
    state.bandObserver = new ResizeObserver(scheduleBandLayout);
    state.els.forEach((node) => state.bandObserver.observe(node));
  }

  function rectOf(id) {
    const n = state.nodes.find((x) => x.id === id);
    const e = state.els.get(id);
    if (!n) return null;
    return { x: n.x, y: n.y, w: nw(n), h: nh(n), n };
  }
  /* ------------------------------------------------------------ 连线/框体颜色语义 */
  const PINK = "#ff7fb6";
  const BAD_RED = "#e5484d";

  function isRomancePage() {
    const meta = (window.ROMANCE_INDEX || []).find((x) => x.id === CURRENT);
    return !!(meta && meta.romance);
  }
  /* 粉线只表示恋爱泳道本身；队友个人任务、非恋爱结局仍走默认金色。
     恋爱页的专属结局（联姻/普通/真/秘密/道途）即使没有 lane 也属于恋爱段。 */
  function isLoveLaneNode(n) {
    if (!n) return false;
    if (n.lane === "romance") return true;
    if (!isRomancePage()) return false;
    return /^out-(marriage|true|special|path|normal)$/.test(String(n.kind || ""));
  }
  function loveLink(a, b) {
    return isRomancePage() && (isLoveLaneNode(a) || isLoveLaneNode(b));
  }
  function nodeData(id) {
    return (DATA.nodes || []).find((n) => n.id === id) || null;
  }
  function isBadNode(n) {
    if (!n) return false;
    const txt = [n.id, n.short, n.title].filter(Boolean).join(" ");
    if (n.kind === "out-bad") return true;
    if (n.bad === true) return true;
    return /bad|break|fail|failed|breakup|断线|关线|坏结局|恋爱失败|关系破裂/i.test(txt);
  }
  function nodeAccent(n) {
    if (!n) return "";
    if (n.color) return n.color;
    return isBadNode(n) ? BAD_RED : "";
  }
  const linkMeta = (l) => (l && l[4] && typeof l[4] === "object" ? l[4] : {});
  function hasCustomPorts(l) {
    const m = linkMeta(l);
    return Array.isArray(m.from) || Array.isArray(m.to) || (Array.isArray(m.via) && m.via.length > 0);
  }
  /* 中间拐点：存的是相对起点卡左上角的偏移，卡片移动时拐点跟着走 */
  function linkVia(l) {
    const m = linkMeta(l);
    const A = rectOf(l[0]);
    if (!A || !Array.isArray(m.via)) return [];
    return m.via
      .filter((p) => Array.isArray(p))
      .map((p) => ({ x: A.x + Number(p[0] || 0), y: A.y + Number(p[1] || 0) }));
  }
  /* 穿过若干拐点的折线，拐角做小圆角，避免直角生硬 */
  function polyD(p1, via, p2) {
    const all = [p1, ...via, p2];
    let d = `M ${all[0].x} ${all[0].y}`;
    for (let i = 1; i < all.length - 1; i++) {
      const prev = all[i - 1], cur = all[i], next = all[i + 1];
      const l1 = Math.hypot(prev.x - cur.x, prev.y - cur.y) || 1;
      const l2 = Math.hypot(next.x - cur.x, next.y - cur.y) || 1;
      const r = Math.min(14, l1 / 2, l2 / 2);
      const a = { x: cur.x + (prev.x - cur.x) / l1 * r, y: cur.y + (prev.y - cur.y) / l1 * r };
      const b = { x: cur.x + (next.x - cur.x) / l2 * r, y: cur.y + (next.y - cur.y) / l2 * r };
      d += ` L ${a.x} ${a.y} Q ${cur.x} ${cur.y} ${b.x} ${b.y}`;
    }
    d += ` L ${p2.x} ${p2.y}`;
    return d;
  }
  function linkD(l) {
    const p1 = endpointOf(l, "from");
    const p2 = endpointOf(l, "to");
    if (!p1 || !p2) return "";
    const via = linkVia(l);
    if (via.length) return polyD(p1, via, p2);
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const k = Math.max(24, Math.abs(dx) * 0.35);
      return `M ${p1.x} ${p1.y} C ${p1.x + (dx >= 0 ? k : -k)} ${p1.y}, ${p2.x - (dx >= 0 ? k : -k)} ${p2.y}, ${p2.x} ${p2.y}`;
    }
    const k = Math.max(20, Math.abs(dy) * 0.35);
    return `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + (dy >= 0 ? k : -k)}, ${p2.x} ${p2.y - (dy >= 0 ? k : -k)}, ${p2.x} ${p2.y}`;
  }
  function linkColor(l) {
    const m = linkMeta(l);
    if (m.color) return m.color;
    const a = nodeData(l[0]), b = nodeData(l[1]);
    if (isBadNode(a) || isBadNode(b)) return BAD_RED;
    if (/断线|关线|失败|break|fail/i.test(String(l[3] || ""))) return BAD_RED;
    return loveLink(a, b) ? PINK : "#c7a76a";
  }
  function linkColorByPair(a, b) {
    const l = (state.links || []).find((x) => x[0] === a && x[1] === b);
    if (l) return linkColor(l);
    if (isBadNode(nodeData(a)) || isBadNode(nodeData(b))) return BAD_RED;
    return loveLink(nodeData(a), nodeData(b)) ? PINK : "#c7a76a";
  }
  function endpointOf(l, which) {
    const A = rectOf(l[0]);
    const B = rectOf(l[1]);
    if (!A || !B) return null;
    const m = linkMeta(l);
    const own = m[which];
    const N = which === "from" ? A : B;
    if (Array.isArray(own)) return { x: N.x + Number(own[0] || 0), y: N.y + Number(own[1] || 0) };
    const ac = { x: A.x + A.w / 2, y: A.y + A.h / 2 };
    const bc = { x: B.x + B.w / 2, y: B.y + B.h / 2 };
    if (which === "from") {
      if (Math.abs(bc.x - ac.x) >= Math.abs(bc.y - ac.y)) {
        return { x: bc.x > ac.x ? A.x + A.w : A.x, y: ac.y };
      }
      return { x: ac.x, y: bc.y > ac.y ? A.y + A.h : A.y };
    }
    if (Math.abs(bc.x - ac.x) >= Math.abs(bc.y - ac.y)) {
      return { x: bc.x > ac.x ? B.x : B.x + B.w, y: bc.y };
    }
    return { x: bc.x, y: bc.y > ac.y ? B.y : B.y + B.h };
  }
  function drawManualLink(svg, l, markerFor) {
    const p1 = endpointOf(l, "from");
    const p2 = endpointOf(l, "to");
    if (!p1 || !p2) return;
    const color = linkColor(l);
    const dashed = l[2] === "fan" || l[2] === "dash" || l[2] === "trig";
    const d = linkD(l);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("class", "main" + (l[2] === "trig" ? " trig" : (l[2] === "dash" || l[2] === "fan" ? " dash" : "")));
    path.dataset.a = l[0]; path.dataset.b = l[1];
    path.style.stroke = color;
    path.style.strokeWidth = l[2] === "trig" ? "1.6" : "2";
    if (dashed) path.style.strokeDasharray = l[2] === "trig" ? "3 4" : "5 4";
    if (l[2] === "trig") path.style.opacity = "0.55";
    if (markerFor) path.setAttribute("marker-end", markerFor(color));
    svg.appendChild(path);
    if (l[3] && !suppressLabels) {
      const label = document.createElement("div");
      label.className = "link-label";
      label.textContent = l[3];
      label.style.left = (p1.x + p2.x) / 2 + "px";
      label.style.top = (p1.y + p2.y) / 2 - 10 + "px";
      svg.parentElement.appendChild(label);
    }
  }

  function roundPath(pts, r) {
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1], [vx, vy] = pts[i], [nx, ny] = pts[i + 1];
      const l1 = Math.hypot(vx - px, vy - py) || 1, l2 = Math.hypot(nx - vx, ny - vy) || 1;
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const ax = vx - ((vx - px) / l1) * rr, ay = vy - ((vy - py) / l1) * rr;
      const bx = vx + ((nx - vx) / l2) * rr, by = vy + ((ny - vy) / l2) * rr;
      d += ` L ${ax} ${ay} Q ${vx} ${vy} ${bx} ${by}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0]} ${last[1]}`;
    return d;
  }

  /* 正交路由：竖直/水平线段 + 列间沟槽绕行，用于 meta.orthoLinks 的页面 */
  /* 逐卡宽度：优先 n.w，缺省 196（布局/避障/分组框都走它，宽卡页才不会算错） */
  function nodeW(n) { return (n && n.w ? n.w : NODE_W); }
  function vBlocked(x, y1, y2, skip) {
    return state.nodes.some((n) => {
      if (skip.includes(n.id)) return false;
      const e = state.els.get(n.id);
      const h = e ? e.offsetHeight : 76;
      return x > n.x - 5 && x < n.x + nodeW(n) + 5 && n.y < y2 - 2 && n.y + h > y1 + 2;
    });
  }
  function hBlocked(y, x1, x2, skip) {
    return state.nodes.some((n) => {
      if (skip.includes(n.id)) return false;
      const e = state.els.get(n.id);
      const h = e ? e.offsetHeight : 76;
      return y > n.y - 2 && y < n.y + h + 2 && n.x < Math.max(x1, x2) - 2 && n.x + nodeW(n) > Math.min(x1, x2) + 2;
    });
  }
  /* 直连优先：同列 / 同排且中间无遮挡时直接走一条直线，避免为了走端口而绕大直角。 */
  function routeDirect(a, b, R, ports) {
    const A = R[a], B = R[b];
    if (!A || !B) return null;
    const so = (ports && Number(ports.so)) || 0;
    const toOff = (ports && Number(ports.toOff)) || 0;
    const skip = [a, b];
    const xOverlap = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
    const yOverlap = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
    if (xOverlap >= 24) {
      const below = B.y >= A.y + A.h - 3;
      const above = B.y + B.h <= A.y + 3;
      if (below || above) {
        let lo = Math.max(A.x, B.x) + 10;
        let hi = Math.min(A.x + A.w, B.x + B.w) - 10;
        if (hi < lo) { lo = Math.max(A.x, B.x) + 4; hi = Math.min(A.x + A.w, B.x + B.w) - 4; }
        if (hi >= lo) {
          const x = Math.max(lo, Math.min(hi, (A.x + A.w / 2 + B.x + B.w / 2) / 2));
          const sy = below ? A.y + A.h : A.y;
          const ty = below ? B.y : B.y + B.h;
          /* 端口已错开时不能强行画成一条竖线，否则多根线会在起点重合。 */
          if (Math.abs(so - toOff) < 1 && !vBlocked(x, Math.min(sy, ty), Math.max(sy, ty), skip)) {
            return [[x + so, sy], [x + toOff, ty]];
          }
        }
      }
    }
    if (yOverlap >= 20) {
      const right = B.x >= A.x + A.w - 3;
      const left = B.x + B.w <= A.x + 3;
      if (right || left) {
        let lo = Math.max(A.y, B.y) + 8;
        let hi = Math.min(A.y + A.h, B.y + B.h) - 8;
        if (hi < lo) { lo = Math.max(A.y, B.y) + 3; hi = Math.min(A.y + A.h, B.y + B.h) - 3; }
        if (hi >= lo) {
          const y = Math.max(lo, Math.min(hi, (A.y + A.h / 2 + B.y + B.h / 2) / 2));
          const sx = right ? A.x + A.w : A.x;
          const tx = right ? B.x : B.x + B.w;
          if (Math.abs(so - toOff) < 1 && !hBlocked(y, Math.min(sx, tx), Math.max(sx, tx), skip)) {
            return [[sx, y + so], [tx, y + toOff]];
          }
        }
      }
    }
    return null;
  }

  function routeOrtho(a, b, R, off) {
    off = off || 14;
    const A = R[a], B = R[b];
    if (!A || !B) return null;
    const skip = [a, b];
    const vertical = B.y >= A.y + A.h - 4 || B.y + B.h <= A.y + 4;
    if (!vertical) {
      const y1 = A.y + A.h / 2, y2 = B.y + B.h / 2;
      const x1 = B.x > A.x ? A.x + A.w : A.x;
      const x2 = B.x > A.x ? B.x : B.x + B.w;
      if (Math.abs(y1 - y2) < 6 && !hBlocked(y1, x1, x2, skip)) return [[x1, y1], [x2, y2]];
      const gy = Math.max(A.y + A.h, B.y + B.h) + 22;
      const sx = A.x + A.w / 2, tx = B.x + B.w / 2;
      if (!hBlocked(gy, sx, tx, skip)) return [[sx, A.y + A.h], [sx, gy], [tx, gy], [tx, B.y + B.h]];
      return [[x1, y1], [x1, gy], [x2, gy], [x2, y2]];
    }
    const down = B.y >= A.y + A.h - 4;
    const sx = A.x + A.w / 2, sy = down ? A.y + A.h : A.y;
    const tx = B.x + B.w / 2, ty = down ? B.y : B.y + B.h;
    const v1 = down ? sy : ty, v2 = down ? ty : sy;
    if (Math.abs(sx - tx) < 6 && !vBlocked(sx, v1, v2, skip)) return [[sx, sy], [tx, ty]];
    const gaps = [(sy + ty) / 2, down ? sy + 12 : sy - 12];
    for (const gy of gaps) {
      if (!hBlocked(gy, sx, tx, skip) && !vBlocked(sx, Math.min(sy, gy), Math.max(sy, gy), skip) && !vBlocked(tx, Math.min(gy, ty), Math.max(gy, ty), skip)) return [[sx, sy], [sx, gy], [tx, gy], [tx, ty]];
    }
    const cands = [A.x - off, A.x + A.w + off, B.x - off, B.x + B.w + off].filter((g, i, arr) => arr.indexOf(g) === i);
    for (const gy of gaps) {
      for (const gx of cands) {
        if (gx > B.x - 5 && gx < B.x + B.w + 5) continue;
        if (vBlocked(gx, v1, v2, skip) || hBlocked(gy, sx, gx, skip)) continue;
        const ey = B.y + B.h / 2;
        const ex = gx < B.x ? B.x : B.x + B.w;
        if (hBlocked(ey, gx, ex, skip)) continue;
        return [[sx, sy], [sx, gy], [gx, gy], [gx, ey], [ex, ey]];
      }
    }
    return [[sx, sy], [sx, gaps[0]], [tx, gaps[0]], [tx, ty]];
  }

  /* 朝向端口路由：先决定“从哪条边进目标卡”，再走直角。
     关键规则：只要源卡与目标卡在水平方向不相交，就优先走左右边；
     所以 A 在 B 左上方时，会从 A 右边进入 B 左边，而不是落到 B 的下边。 */
  function rowBottomOf(a) {
    const an = state.nodes.find((n) => n.id === a);
    if (!an) return 0;
    let bottom = an.y + ((state.els.get(an.id) || {}).offsetHeight || 76);
    state.nodes.forEach((n) => {
      if (n.stage === an.stage && Number(n.row) === Number(an.row) && !n.sideLane) {
        bottom = Math.max(bottom, n.y + ((state.els.get(n.id) || {}).offsetHeight || 76));
      }
    });
    return bottom;
  }

  function facingPorts(a, b, A, B) {
    const gap = 8;
    const an = state.nodes.find((n) => n.id === a);
    const bn = state.nodes.find((n) => n.id === b);
    /* 跨章节 / 跨区：若两卡在水平方向有重叠，优先直上直下；否则从上一区底部落到下一区左缘。 */
    if (an && bn && an.stage !== bn.stage && B.y > A.y) {
      const overlap = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      const gap = B.y - (A.y + A.h);
      return (overlap >= 24 || gap <= 280) ? ["bottom", "top"] : ["bottom", "left"];
    }
    /* 阶段行：下一行只从本行最后一张的底边进入下一行第一张的顶边。
       先判行号，避免目标在左下时被水平优先规则误连成左→右。
       一张卡同时扇出多条分支时，最外侧目标改走侧边，其余仍走底边，
       避免几根线从同一底边并排拉下去。 */
    if (an && bn && an.stage === bn.stage
      && Number.isFinite(Number(an.row)) && Number.isFinite(Number(bn.row))
      && Number(bn.row) > Number(an.row)) {
      const outs = state.links.filter((l) => l[0] === a && l[2] !== "trig");
      if (outs.length > 1) {
        const cx = A.x + A.w / 2;
        const targets = outs.map((l) => state.nodes.find((n) => n.id === l[1])).filter(Boolean);
        const left = targets.filter((n) => n.x + nodeW(n) / 2 < cx - 60).sort((p, q) => p.x - q.x);
        const right = targets.filter((n) => n.x + nodeW(n) / 2 > cx + 60).sort((p, q) => q.x - p.x);
        const bc = B.x + B.w / 2;
        if (left.length && Math.abs(bc - (left[0].x + nodeW(left[0]) / 2)) < 2) return ["left", "top"];
        if (right.length && Math.abs(bc - (right[0].x + nodeW(right[0]) / 2)) < 2) return ["right", "top"];
      }
      return ["bottom", "top"];
    }
    if (A.x + A.w + gap <= B.x) return ["right", "left"];
    if (B.x + B.w + gap <= A.x) return ["left", "right"];
    if (A.y + A.h + gap <= B.y) return ["bottom", "top"];
    if (B.y + B.h + gap <= A.y) return ["top", "bottom"];
    const dx = (B.x + B.w / 2) - (A.x + A.w / 2);
    const dy = (B.y + B.h / 2) - (A.y + A.h / 2);
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["right", "left"] : ["left", "right"];
    return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
  }

  function edgePoint(R, side, off) {
    const o = Number(off) || 0;
    if (side === "left") return [R.x, R.y + R.h / 2 + o];
    if (side === "right") return [R.x + R.w, R.y + R.h / 2 + o];
    if (side === "top") return [R.x + R.w / 2 + o, R.y];
    return [R.x + R.w / 2 + o, R.y + R.h];
  }

  function routeFacing(a, b, R, ports) {
    const A = R[a], B = R[b];
    const skip = [a, b];
    const [from, to] = facingPorts(a, b, A, B);
    const s = edgePoint(A, from, ports && ports.so);
    const t = edgePoint(B, to, ports && ports.toOff);
    const lane = (ports && ports.lane) || 0;
    const laneOff = Math.max(-2.5, Math.min(2.5, lane)) * 6;

    if (from === "bottom" && to === "left") {
      /* 章间/跨区：先下到源卡下方，再从目标左侧进入 */
      const gy = A.y + A.h + 22 + laneOff;
      let gx = Math.min(A.x, B.x) - 34 + laneOff;
      if (gx < 8) gx = 8;
      if (!hBlocked(gy, Math.min(s[0], gx), Math.max(s[0], gx), skip)
        && !vBlocked(gx, Math.min(gy, t[1]), Math.max(gy, t[1]), skip)
        && !hBlocked(t[1], gx, t[0], skip)) {
        return [[s[0], s[1]], [s[0], gy], [gx, gy], [gx, t[1]], [t[0], t[1]]];
      }
      // 斜线直连会让读者误读方向；交给 routeAvoid 走正交绕行
      return null;
    }

    if (from === "right" || from === "left") {
      /* 目标卡更高时，源卡中心常常落在目标卡的纵向范围内；此时横线可以直接
         打在目标卡侧边，不必先绕到目标卡中心再拐一个直角。 */
      const y = Math.max(B.y + 7, Math.min(B.y + B.h - 7, s[1]));
      if (Math.abs(s[1] - y) < 0.5 && !hBlocked(y, s[0], t[0], skip)) {
        return [[s[0], s[1]], [t[0], y]];
      }
      if (Math.abs(s[1] - t[1]) < 2 && !hBlocked(s[1], s[0], t[0], skip)) {
        return [[s[0], s[1]], [t[0], t[1]]];
      }
      let gx = (s[0] + t[0]) / 2 + laneOff;
      if (gx < 8) gx = 8;
      if (!vBlocked(gx, Math.min(s[1], t[1]), Math.max(s[1], t[1]), skip)
        && !hBlocked(s[1], s[0], gx, skip)
        && !hBlocked(t[1], gx, t[0], skip)) {
        return [[s[0], s[1]], [gx, s[1]], [gx, t[1]], [t[0], t[1]]];
      }
      const outer = (from === "right") ? Math.max(A.x + A.w, B.x + B.w) + 30 + laneOff : Math.min(A.x, B.x) - 30 + laneOff;
      const outerPts = [[s[0], s[1]], [outer, s[1]], [outer, t[1]], [t[0], t[1]]];
      /* 侧边兜底也必须验卡片，不能把线直接拉过别的卡；失败交给 BFS 避障。 */
      return pathHits(outerPts, skip) ? null : outerPts;
    }

    if (from === "bottom" && to === "top") {
      /* 阶段行：横向走廊放在“本行最高卡的底边”之下，而不是起点卡自己的底边之下。
         同一行里高卡（如亚伯对话2、结局卡）会把中点走廊堵死，旧写法因此退化成从右缘进入。 */
      const rb = rowBottomOf(a);
      const gaps = [(Math.max(rb, A.y + A.h) + 14 + B.y) / 2, rb + 16, B.y - 14];
      for (let gi = 0; gi < gaps.length; gi++) {
        const gy = gaps[gi] + laneOff;
        if (gy <= rb + 4 || gy >= B.y - 4) continue;
        const pts = [[s[0], s[1]], [s[0], gy], [t[0], gy], [t[0], t[1]]];
        if (!pathHits(pts, skip)) return pts;
      }
      return null;
    }

    const gy = (s[1] + t[1]) / 2 + laneOff;
    if (Math.abs(s[0] - t[0]) < 2 && !vBlocked(s[0], s[1], t[1], skip)) {
      return [[s[0], s[1]], [t[0], t[1]]];
    }
    if (!hBlocked(gy, s[0], t[0], skip)
      && !vBlocked(s[0], Math.min(s[1], gy), Math.max(s[1], gy), skip)
      && !vBlocked(t[0], Math.min(gy, t[1]), Math.max(gy, t[1]), skip)) {
      return [[s[0], s[1]], [s[0], gy], [t[0], gy], [t[0], t[1]]];
    }
    return null;
  }

  /* 最终兜底：从卡片外侧的车道绕行，绝不把线拉进卡片。
     用于跨结局分区、跨行且中间夹着高卡的情况。 */
  function outerLaneIndex(a, b, kind, side) {
    const key = a + ">" + b + "|" + kind + "|" + side;
    if (!OUTER_LANES.has(key)) {
      let n = 0;
      OUTER_LANES.forEach((v) => { if (v.kind === kind && v.side === side) n++; });
      OUTER_LANES.set(key, { kind, side, index: n });
    }
    return OUTER_LANES.get(key).index;
  }

  function routeOuter(a, b, R, kind, ports) {
    const A = R[a], B = R[b];
    const [from, to] = facingPorts(a, b, A, B);
    const s = edgePoint(A, from, ports && ports.so), t = edgePoint(B, to, ports && ports.toOff);
    const skip = [a, b];
    const H = (n) => (state.els.get(n.id) || {}).offsetHeight || 76;
    const k = kind || "main";
    const base = k === "dash" ? 14 : k === "trig" ? 22 : 30;
    const step = 18;

    if (B.y >= A.y + A.h - 4) {
      const rb = rowBottomOf(a);
      const pad = a === "e_start" ? 3 : 14;
      let y1 = Math.max(rb + pad, A.y + A.h + pad);
      let y2 = B.y - (a === "e_start" ? 4 : 14);
      if (y2 - y1 < 12) { y1 = A.y + A.h + 8; y2 = B.y - 8; }
      if (y2 <= y1) return null;
      let minX = Math.min(A.x, B.x), maxX = Math.max(A.x + A.w, B.x + B.w);
      state.nodes.forEach((n) => {
        if (skip.includes(n.id)) return;
        if (n.y + H(n) > y1 && n.y < y2) {
          minX = Math.min(minX, n.x);
          maxX = Math.max(maxX, n.x + nodeW(n));
        }
      });
      const leftBase = Math.max(8, minX - base);
      const rightBase = Math.min((state.chartWidth || 1000) - 8, maxX + base);
      const cx = A.x + A.w / 2;
      const targetCx = B.x + B.w / 2;
      const sides = targetCx <= cx ? ["left", "right"] : ["right", "left"];
      for (const side of sides) {
        const idx = outerLaneIndex(a, b, k, side);
        const laneShift = Math.max(-12, Math.min(18, idx * 4 + Math.round(((ports && ports.lane) || 0) * 8)));
        const yy1 = y1 + laneShift;
        const yy2 = y2 - laneShift;
        if (yy2 - yy1 < 10) continue;
        const raw = side === "left"
          ? leftBase - idx * step
          : rightBase + idx * step;
        let gx;
        if (side === "left") {
          const over = Math.max(0, Math.ceil((8 - raw) / step));
          gx = raw < 8 ? 8 + over * step : raw;
        } else {
          const edge = (state.chartWidth || 1000) - 8;
          const over = Math.max(0, Math.ceil((raw - edge) / step));
          gx = raw > edge ? edge - over * step : raw;
        }
        const pts = [[s[0], s[1]], [s[0], yy1], [gx, yy1], [gx, yy2], [t[0], yy2], [t[0], t[1]]];
        if (!pathHits(pts, skip)) return pts;
      }
      return null;
    }

    /* 同排/向上：从上方或下方的空白带绕到目标侧边 */
    const y = B.y + B.h <= A.y + 4
      ? Math.min(A.y, B.y) - 18
      : Math.max(A.y + A.h, B.y + B.h) + 18;
    const leftBase = Math.max(8, Math.min(A.x, B.x) - base);
    const rightBase = Math.min((state.chartWidth || 1000) - 8, Math.max(A.x + A.w, B.x + B.w) + base);
    const targetCx = B.x + B.w / 2;
    const sourceCx = A.x + A.w / 2;
    const sides = targetCx < sourceCx ? ["left", "right"] : ["right", "left"];
    for (const side of sides) {
      const idx = outerLaneIndex(a, b, k, side);
      const laneShift = Math.max(-12, Math.min(18, idx * 4 + Math.round(((ports && ports.lane) || 0) * 8)));
      const yy = y + laneShift;
      const raw = side === "left"
        ? leftBase - idx * step
        : rightBase + idx * step;
      let gx;
      if (side === "left") {
        const over = Math.max(0, Math.ceil((8 - raw) / step));
        gx = raw < 8 ? 8 + over * step : raw;
      } else {
        const edge = (state.chartWidth || 1000) - 8;
        const over = Math.max(0, Math.ceil((raw - edge) / step));
        gx = raw > edge ? edge - over * step : raw;
      }
      const pts = [[s[0], s[1]], [s[0], yy], [gx, yy], [gx, t[1]], [t[0], t[1]]];
      if (!pathHits(pts, skip)) return pts;
    }
    return null;
  }

  /* 从同一侧边车道出线：不回到源卡顶边再绕，起终点都保持在卡片左右边缘。 */
  function routeSide(a, b, R, kind, side) {
    const A = R[a], B = R[b];
    if (!A || !B) return null;
    const s = edgePoint(A, side), t = edgePoint(B, side);
    const k = kind || "main";
    const base = k === "dash" ? 46 : k === "trig" ? 46 : 46;
    const idx = outerLaneIndex(a, b, k, side);
    let minX = Math.min(A.x, B.x);
    let maxX = Math.max(A.x + A.w, B.x + B.w);
    const y1 = Math.min(s[1], t[1]);
    const y2 = Math.max(s[1], t[1]);
    state.nodes.forEach((n) => {
      if (n.id === a || n.id === b) return;
      const h = (state.els.get(n.id) || {}).offsetHeight || 76;
      if (n.y + h > y1 && n.y < y2) {
        minX = Math.min(minX, n.x);
        maxX = Math.max(maxX, n.x + nodeW(n));
      }
    });
    const edge = (state.chartWidth || 1000) - 8;
    const raw = side === "left"
      ? minX - base - idx * 9
      : maxX + base + idx * 9;
    const gx = side === "left"
      ? Math.max(8, raw)
      : Math.min(edge, raw);
    return [[s[0], s[1]], [gx, s[1]], [gx, t[1]], [t[0], t[1]]];
  }

  function routeFor(a, b, R, off, kind, ports) {
    const A = R[a], B = R[b];
    if (!A || !B) return null;
    if (DATA.meta && DATA.meta.portPolicy === "facing") {
      /* 同排 / 同列且中间无卡片时先直连，不能让端口策略无条件把线绕到外侧。 */
      const direct = routeDirect(a, b, R, ports);
      if (direct && !pathHits(direct, [a, b])) return direct;
      /* 结算 → 留任：从切点下到留任卡上方再横移，避免绕到画布最左侧。 */
      if (a === "e_start" && b === "e_stay") {
        const sx = A.x;
        const tx = B.x + B.w / 2;
        const gy = B.y - 3;
        const p = [[sx, A.y + A.h / 2], [sx, gy], [tx, gy], [tx, B.y]];
        if (!pathHits(p, [a, b])) return p;
      }
      /* e_start 到下方结局：按目标在左 / 右分区走同侧车道，别从源卡底边先回折再绕。 */
      if (a === "e_start" && B.y > A.y + A.h) {
        const acx = A.x + A.w / 2;
        const bcx = B.x + B.w / 2;
        if (bcx < acx - 60) {
          const p = routeSide(a, b, R, kind, "left");
          if (p && !pathHits(p, [a, b])) return p;
        } else if (bcx > acx + 60) {
          const p = routeSide(a, b, R, kind, "right");
          if (p && !pathHits(p, [a, b])) return p;
        } else {
          const p = routeSide(a, b, R, kind, "left");
          if (p && !pathHits(p, [a, b])) return p;
        }
      }
      /* 跨越大段章节的长线统一走侧边分类车道，别贴着卡片区边缘乱穿。 */
      if (Math.abs(B.y - A.y) > 900) {
        const o = routeOuter(a, b, R, kind, ports);
        if (o) return o;
      }
      const p = routeFacing(a, b, R, ports);
      if (p && !pathHits(p, [a, b])) return p;
      const q = routeAvoid(a, b, R, ports);
      if (q && !pathHits(q, [a, b])) return q;
      const outer = routeOuter(a, b, R, kind, ports);
      if (outer) return outer;
      return p && !pathHits(p, [a, b]) ? p : null;
    }
    return routeOrtho(a, b, R, off);
  }

  /* 一张卡扇出多条线时，起点沿源卡边缘错开；不让所有线挤在同一个中点。 */
  function buildStartOffsets(flow, R) {
    const groups = new Map();
    flow.forEach((l) => {
      const A = R[l[0]], B = R[l[1]];
      if (!A || !B) return;
      const from = facingPorts(l[0], l[1], A, B)[0];
      const key = l[0] + "|" + from;
      if (!groups.has(key)) groups.set(key, []);
      const coord = (from === "left" || from === "right")
        ? B.y + B.h / 2
        : B.x + B.w / 2;
      groups.get(key).push({ l, coord });
    });
    const out = {};
    groups.forEach((items, key) => {
      if (items.length < 2) return;
      const [a, from] = key.split("|");
      const A = R[a];
      const edge = (from === "left" || from === "right") ? A.h : A.w;
      const margin = 16;
      const span = Math.max(1, edge - margin * 2);
      const gap = Math.min(30, span / (items.length - 1));
      items.sort((p, q) => p.coord - q.coord);
      const start = -((items.length - 1) * gap) / 2;
      items.forEach((it, i) => {
        out[it.l[0] + "|" + it.l[1]] = start + i * gap;
      });
    });
    return out;
  }

  /* 每条线在卡片边上的落点单独分配：同一条边有几条线，就沿边均匀错开。
     终点和起点都处理，避免多条线全部扎在边缘中点。 */
  function buildPortOffsets(links, R) {
    const recs = new Map();
    const srcGroups = new Map();
    const dstGroups = new Map();
    const laneGroups = new Map();
    const fanGroups = new Map();
    const cx = (N) => N.x + N.w / 2;
    const cy = (N) => N.y + N.h / 2;
    links.forEach((l) => {
      const A = R[l[0]], B = R[l[1]];
      if (!A || !B) return;
      const [from, to] = facingPorts(l[0], l[1], A, B);
      const rec = { from, to, so: 0, toOff: 0, lane: 0 };
      recs.set(l, rec);
      const sk = l[0] + "|" + from;
      const dk = l[1] + "|" + to;
      const sc = (from === "left" || from === "right") ? cy(B) : cx(B);
      const dc = (to === "left" || to === "right") ? cy(A) : cx(A);
      if (!srcGroups.has(sk)) srcGroups.set(sk, []);
      if (!dstGroups.has(dk)) dstGroups.set(dk, []);
      if (!fanGroups.has(sk)) fanGroups.set(sk, []);
      srcGroups.get(sk).push({ rec, coord: sc, l });
      dstGroups.get(dk).push({ rec, coord: dc, l });
      fanGroups.get(sk).push({ rec, coord: sc, l });
      let laneKey;
      if ((from === "left" || from === "right") && (to === "left" || to === "right")) {
        laneKey = "h|" + Math.round((A.x + A.w) / 12) + "|" + Math.round(B.x / 12) + "|" + from + "|" + to;
      } else if ((from === "top" || from === "bottom") && (to === "top" || to === "bottom")) {
        laneKey = "v|" + Math.round((A.y + A.h) / 12) + "|" + Math.round(B.y / 12) + "|" + from + "|" + to;
      } else {
        laneKey = "x|" + Math.round(A.x / 24) + "|" + Math.round(B.y / 24) + "|" + from + "|" + to;
      }
      if (!laneGroups.has(laneKey)) laneGroups.set(laneKey, []);
      laneGroups.get(laneKey).push({ rec, coord: sc + dc / 1000, l });
    });
    const place = (items, edge, field) => {
      if (!items || items.length < 2) return;
      items.sort((p, q) => p.coord - q.coord || p.l[0].localeCompare(q.l[0]) || p.l[1].localeCompare(q.l[1]));
      const gap = Math.min(44, Math.max(18, (edge - 28) / (items.length - 1)));
      const half = edge / 2 - 14;
      items.forEach((it, i) => {
        const off = (i - (items.length - 1) / 2) * gap;
        it.rec[field] = Math.max(-half, Math.min(half, off));
      });
    };
    srcGroups.forEach((items, key) => {
      const a = key.split("|")[0];
      const A = R[a];
      const from = key.split("|")[1];
      if (A) place(items, (from === "left" || from === "right") ? A.h : A.w, "so");
    });
    dstGroups.forEach((items, key) => {
      const b = key.split("|")[0];
      const B = R[b];
      const to = key.split("|")[1];
      if (B) place(items, (to === "left" || to === "right") ? B.h : B.w, "toOff");
    });
    fanGroups.forEach((items) => {
      if (items.length < 2) return;
      items.sort((p, q) => p.coord - q.coord || p.l[1].localeCompare(q.l[1]));
      items.forEach((it, i) => {
        it.rec.fan = Math.max(-2.5, Math.min(2.5, i - (items.length - 1) / 2));
      });
    });
    laneGroups.forEach((items) => {
      if (items.length < 2) return;
      items.sort((p, q) => p.coord - q.coord);
      items.forEach((it, i) => {
        it.rec.lane = Math.max(-2.5, Math.min(2.5, i - (items.length - 1) / 2));
      });
    });
    recs.forEach((rec) => { rec.lane = (rec.lane || 0) + (rec.fan || 0) * 0.75; });
    return recs;
  }

  function offsetStartPoint(points, A, from, off) {
    if (!off || !points || points.length < 2) return points;
    const p0 = points[0], p1 = points[1];
    if (from === "top" || from === "bottom") {
      const oldX = p0[0];
      const nx = Math.max(A.x + 10, Math.min(A.x + A.w - 10, oldX + off));
      p0[0] = nx;
      if (Math.abs(p1[0] - oldX) < 1.5) p1[0] = nx;
    } else {
      const oldY = p0[1];
      const ny = Math.max(A.y + 10, Math.min(A.y + A.h - 10, oldY + off));
      p0[1] = ny;
      if (Math.abs(p1[1] - oldY) < 1.5) p1[1] = ny;
    }
    return points;
  }

  /* 采样检查折线是否穿过卡片内部；起点/终点卡排除 */
  function pathHits(points, skip) {
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i], [x2, y2] = points[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.ceil(len / 6));
      for (let k = 0; k <= steps; k++) {
        const x = x1 + (x2 - x1) * k / steps;
        const y = y1 + (y2 - y1) * k / steps;
        for (const n of state.nodes) {
          if (skip.includes(n.id)) continue;
          const e = state.els.get(n.id);
          const h = e ? e.offsetHeight : 76;
          if (x > n.x + 3 && x < n.x + nodeW(n) - 3 && y > n.y + 3 && y < n.y + h - 3) return true;
        }
      }
    }
    return false;
  }

  /* 后处理：长横段/长竖段如果和已有线路完全同坐标，就把中间走廊挪开 4~24px。
     只挪内部段，保持起终点仍在卡片边缘；挪动后仍避开卡片。 */
  function deconflictPath(points, skip) {
    if (!points || points.length < 3) return points;
    const pts = points.map((p) => p.slice());
    const longEnough = 24;
    const deltas = [];
    for (let d = 4; d <= 80; d += 4) { deltas.push(d, -d); }
    const tooClose = (used, val) => {
      for (const k of used.keys()) if (Math.abs(k - val) < 8) return true;
      return false;
    };
    for (let i = 1; i < pts.length - 2; i++) {
      const p = pts[i], q = pts[i + 1];
      const horizontal = Math.abs(p[1] - q[1]) < 1.5 && Math.abs(q[0] - p[0]) >= longEnough;
      const vertical = Math.abs(p[0] - q[0]) < 1.5 && Math.abs(q[1] - p[1]) >= longEnough;
      if (!horizontal && !vertical) continue;
      const used = horizontal ? USED_H : USED_V;
      const axis = horizontal ? 1 : 0;
      const old = p[axis];
      if (!tooClose(used, old)) continue;
      for (const d of deltas) {
        const nv = old + d;
        const limit = horizontal
          ? (state.chartHeight || 9000)
          : (state.chartWidth || 1000);
        if (nv < 8 || nv > limit - 8) continue;
        p[axis] = nv; q[axis] = nv;
        if (!tooClose(used, nv) && !pathHits(pts, skip)) break;
        p[axis] = old; q[axis] = old;
      }
      /* 密集区找不到整段可挪的走廊时，给内部段一个很小的斜度，避免与别线完全重合。 */
      if (p[axis] === old) {
        const perp = horizontal ? 1 : 0;
        for (const end of [q, p]) {
          const base = end[perp];
          for (const tilt of [6, -6, 10, -10, 14, -14]) {
            end[perp] = base + tilt;
            if (!pathHits(pts, skip)) break;
            end[perp] = base;
          }
          if (end[perp] !== base) break;
        }
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      if (Math.abs(p[1] - q[1]) < 1.5 && Math.abs(q[0] - p[0]) >= longEnough) {
        USED_H.set(Math.round(p[1]), true);
      } else if (Math.abs(p[0] - q[0]) < 1.5 && Math.abs(q[1] - p[1]) >= longEnough) {
        USED_V.set(Math.round(p[0]), true);
      }
    }
    return pts;
  }

  /* 仅走横竖线、绕开卡片：BFS 网格兜底，保证箭头仍从朝向边进入 */
  function routeAvoid(a, b, R, ports) {
    const A = R[a], B = R[b];
    const [from, to] = facingPorts(a, b, A, B);
    const s = edgePoint(A, from, ports && ports.so), t = edgePoint(B, to, ports && ports.toOff);
    const step = 10;
    const pad = 36;
    const x0 = Math.max(0, Math.floor((Math.min(s[0], t[0], A.x, B.x) - pad) / step) * step);
    const y0 = Math.max(0, Math.floor((Math.min(s[1], t[1], A.y, B.y) - pad) / step) * step);
    const x1 = Math.min(state.chartWidth || 960, Math.ceil((Math.max(s[0], t[0], A.x + A.w, B.x + B.w) + pad) / step) * step);
    const y1 = Math.min(state.chartHeight || 9000, Math.ceil((Math.max(s[1], t[1], A.y + A.h, B.y + B.h) + pad) / step) * step);
    const nx = Math.floor((x1 - x0) / step) + 1;
    const ny = Math.floor((y1 - y0) / step) + 1;
    if (nx < 3 || ny < 3 || nx * ny > 180000) return null;
    const blocked = new Uint8Array(nx * ny);
    const skip = [a, b];
    for (const n of state.nodes) {
      if (skip.includes(n.id)) continue;
      const e = state.els.get(n.id);
      const h = e ? e.offsetHeight : 76;
      const l = Math.floor((n.x - 5 - x0) / step), r = Math.ceil((n.x + nodeW(n) + 5 - x0) / step);
      const u = Math.floor((n.y - 5 - y0) / step), d = Math.ceil((n.y + h + 5 - y0) / step);
      for (let yy = Math.max(0, u); yy <= Math.min(ny - 1, d); yy++) {
        for (let xx = Math.max(0, l); xx <= Math.min(nx - 1, r); xx++) blocked[yy * nx + xx] = 1;
      }
    }
    const qx = new Int32Array(nx * ny), qy = new Int32Array(nx * ny), prev = new Int32Array(nx * ny).fill(-1);
    const seen = new Uint8Array(nx * ny);
    const ix = (x) => Math.max(0, Math.min(nx - 1, Math.round((x - x0) / step)));
    const iy = (y) => Math.max(0, Math.min(ny - 1, Math.round((y - y0) / step)));
    const sx = ix(s[0]), sy = iy(s[1]), tx = ix(t[0]), ty = iy(t[1]);
    const start = sy * nx + sx, goal = ty * nx + tx;
    seen[start] = 1; blocked[start] = 0; blocked[goal] = 0;
    let head = 0, tail = 1; qx[0] = sx; qy[0] = sy;
    const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
    let found = false;
    while (head < tail) {
      const x = qx[head], y = qy[head]; head++;
      if (x === tx && y === ty) { found = true; break; }
      for (let k = 0; k < 4; k++) {
        const xx = x + dx[k], yy = y + dy[k];
        if (xx < 0 || yy < 0 || xx >= nx || yy >= ny) continue;
        const id = yy * nx + xx;
        if (seen[id] || blocked[id]) continue;
        seen[id] = 1; prev[id] = y * nx + x;
        qx[tail] = xx; qy[tail] = yy; tail++;
      }
    }
    if (!found) return null;
    const pts = [];
    for (let id = goal; id !== -1; id = prev[id]) {
      const x = id % nx, y = Math.floor(id / nx);
      pts.push([x0 + x * step, y0 + y * step]);
      if (id === start) break;
    }
    pts.reverse();
    /* 用精确端口收尾，并去掉同向冗余点 */
    const out = [[s[0], s[1]]];
    pts.forEach((p) => {
      const last = out[out.length - 1];
      if (Math.abs(p[0] - last[0]) < .5 && Math.abs(p[1] - last[1]) < .5) return;
      out.push(p);
    });
    out.push([t[0], t[1]]);
    const simp = [];
    out.forEach((p) => {
      if (simp.length >= 2) {
        const a1 = simp[simp.length - 2], a2 = simp[simp.length - 1];
        if ((Math.abs(a1[0] - a2[0]) < .5 && Math.abs(a2[0] - p[0]) < .5)
          || (Math.abs(a1[1] - a2[1]) < .5 && Math.abs(a2[1] - p[1]) < .5)) simp.pop();
      }
      simp.push(p);
    });
    return simp;
  }

  /* 选择段出口：同一终点的卡，在右缘外画一条短括号，从括号中点拉出唯一去向线。
     终点不同的卡不走这里（那是选项级分线，需要数据里标明每个选项的去向）。 */
  function railGeom(id) {
    const n = state.nodes.find((x) => x.id === id);
    const e = state.els.get(id);
    if (!n || !e) return null;
    const rows = e.querySelectorAll(".nc-row");
    if (rows.length < 2) return null;
    const first = rows[0], last = rows[rows.length - 1];
    const y1 = n.y + first.offsetTop + first.offsetHeight / 2;
    const y2 = n.y + last.offsetTop + last.offsetHeight / 2;
    if (y2 - y1 < 10) return null;
    return { id, n, x: n.x + nw(n), bx: n.x + nw(n) + 4, y1, y2, mid: (y1 + y2) / 2, sx: n.x + nw(n) + 12 };
  }

  function railPath(g) {
    return `M ${g.x + 1.5} ${g.y1} L ${g.bx} ${g.y1} L ${g.bx} ${g.y2} L ${g.x + 1.5} ${g.y2}` +
      ` M ${g.bx} ${g.mid} L ${g.sx} ${g.mid}`;
  }

  /* 从括号中点出发的正交路由；被卡片挡住时返回 null，交给原来的卡底连线 */
  function routeFromRail(g, b, R) {
    const A = R[g.id], B = R[b];
    if (!A || !B) return null;
    const skip = [g.id, b];
    const sx = g.sx, sy = g.mid;
    const cyB = B.y + B.h / 2;
    if (B.x >= A.x + A.w) {
      const busX = Math.max(sx + 8, B.x - 14);
      if (!hBlocked(sy, sx, busX, skip) && !vBlocked(busX, Math.min(sy, cyB), Math.max(sy, cyB), skip)
        && !hBlocked(cyB, busX, B.x, skip)) {
        return [[sx, sy], [busX, sy], [busX, cyB], [B.x, cyB]];
      }
    }
    if (B.y >= A.y + A.h - 2) {
      const ty = B.y - 12;
      const tx = B.x + B.w / 2;
      for (const gx of [A.x + A.w + 10, A.x + A.w + 20]) {
        if (hBlocked(sy, sx, gx, skip)) continue;
        if (vBlocked(gx, sy, ty, skip)) continue;
        if (hBlocked(ty, gx, tx, skip)) continue;
        return [[sx, sy], [gx, sy], [gx, ty], [tx, ty], [tx, B.y]];
      }
    }
    if (B.x + B.w <= A.x) {
      /* 目标在左侧时括号出口会横穿卡片本体，直接退回原来的卡底出线 */
      return null;
    }
    return null;
  }

/* ---- 竖列布局专用连线：按章节列走直角线 + 箭头 + 结局配色 + 选项汇合点 ---- */
function drawColumnLinks() {
  const svg = $("#links");
  document.querySelectorAll(".link-label").forEach((n) => n.remove());
  const R = {};
  state.nodes.forEach((n) => { R[n.id] = rectOf(n.id); });
  const COLORS = {
    e_amarnath: "#6fd3c3", e_ego: "#b58cff", e_loyal: "#e0b96a",
    e_avel_amarnath: "#7fc3b3", e_avel_ego: "#a99ad6", e_avel_loyal: "#cdb489",
    e_avel_dead: "#8fb3c0", e_none: "#8fb3c0", e_fleet: "#8fb3c0",
    e_yrliet: "#7d96a3", e_solbad: "#7d96a3", e_jae: "#7d96a3",
  };
  const manualLinks = state.links.filter(hasCustomPorts);
  const manualSet = new Set(manualLinks);

  /* 每个颜色一个箭头；自定义颜色也进调色板 */
  const palette = Array.from(new Set(Object.values(COLORS).concat(["#7fa7b8"], state.links.map(linkColor))));
  const defs = ['<defs>'];
  palette.forEach((c, i) => {
    defs.push(`<marker id="car-${i}" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" style="fill:${c}"/></marker>`);
  });
  defs.push("</defs>");
  svg.innerHTML = defs.join("");
  svg.parentElement.querySelectorAll(".flow-arrow").forEach((n) => n.remove());
  const markerOf = (c) => {
    let idx = palette.indexOf(c);
    if (idx < 0) { palette.push(c); idx = palette.length - 1; }
    return "url(#car-" + idx + ")";
  };
  manualLinks.forEach((l) => drawManualLink(svg, l, markerOf));

  const left = (id) => R[id].x, rightOf = (id) => R[id].x + R[id].w,
        cyOf = (id) => R[id].y + R[id].h / 2, bottomOf = (id) => R[id].y + R[id].h;

  const path = (d, a, b, color, dashed, noArrow) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", color);
    p.style.stroke = color;
    p.setAttribute("stroke-width", dashed ? "1.2" : "1.8");
    p.setAttribute("stroke-opacity", dashed ? "0.55" : "0.9");
    if (dashed) p.setAttribute("stroke-dasharray", "6 5");
    p.dataset.a = a; p.dataset.b = b;
    if (!noArrow) p.setAttribute("marker-end", markerOf(color));
    svg.appendChild(p);
  };

  const dot = (x, y, color) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", "4");
    c.setAttribute("fill", color); c.setAttribute("stroke", "#0b1416"); c.setAttribute("stroke-width", "1.5");
    svg.appendChild(c);
  };

  /* 选项目标分组：同一去向的选项先汇到一个点，再从点出一条线 */
  const splitDone = new Set();
  state.nodes.forEach((n) => {
    const chs = n.choices || [];
    const elx = state.els.get(n.id);
    if (chs.length < 2 || !elx || !chs.every((c) => c.to && R[c.to])) return;
    const rows = elx.querySelectorAll(".nc-row");
    if (rows.length !== chs.length) return;
    const groups = {};
    chs.forEach((c, i) => { (groups[c.to] = groups[c.to] || []).push(i); });
    const x0 = R[n.id].x + R[n.id].w;
    Object.keys(groups).forEach((to) => {
      if (state.links.some((l) => l[0] === n.id && l[1] === to)) return;
      if (Math.abs(R[n.id].x - left(to)) < 8) return;   // 正下方同列交给普通竖线
      const idxs = groups[to];
      const ys = idxs.map((i) => n.y + rows[i].offsetTop + rows[i].offsetHeight / 2);
      const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
      const color = linkColorByPair(n.id, to);
      ys.forEach((y) => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M ${x0} ${y} L ${x0 + 14} ${y}`);
        p.setAttribute("class", "rail");
        p.setAttribute("stroke", color); p.setAttribute("stroke-opacity", "0.55");
        p.style.stroke = color;
        p.setAttribute("fill", "none"); p.setAttribute("stroke-width", "1.2");
        p.dataset.a = n.id; p.dataset.b = to;
        svg.appendChild(p);
      });
      dot(x0 + 16, midY, color);
      const tx = left(to) - 14, ty = cyOf(to);
      path(`M ${x0 + 16} ${midY} L ${x0 + 34} ${midY} L ${x0 + 34} ${ty} L ${tx} ${ty}`, n.id, to, color, false);
      splitDone.add(n.id + ">" + to);
    });
  });

  /* 其余连线：同列竖直、跨列水平，端点一律走直角 */
  state.links.forEach((l) => {
    const [a, b, kind, cond] = l;
    if (kind === "trig") return;
    if (manualSet.has(l)) return;
    if (!R[a] || !R[b]) return;
    const color = linkColor(l);
    const dashed = kind === "fan" || kind === "dash";
    const sameCol = Math.abs(left(a) - left(b)) < 8;
    if (sameCol) {
      path(`M ${R[a].x + R[a].w / 2} ${bottomOf(a)} L ${R[b].x + R[b].w / 2} ${R[b].y - 14}`, a, b, color, dashed, false);
    } else {
      const sx = rightOf(a), sy = cyOf(a), tx = left(b) - 14, ty = cyOf(b);
      if (left(b) < R[a].x - 8 && R[b].y > R[a].y + 4) {
        /* 右道分支并回左道：先落到目标上方的空行，再横移，避免横穿整排卡片 */
        const cx = R[a].x + R[a].w / 2, my = R[b].y - 14, mx = R[b].x + R[b].w / 2;
        path(`M ${cx} ${bottomOf(a)} L ${cx} ${my} L ${mx} ${my} L ${mx} ${R[b].y - 1}`, a, b, color, dashed, false);
        return;
      }
      const midX = sx + 20;
      path(`M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ty} L ${tx} ${ty}`, a, b, color, dashed, false);
      if (cond) {
        const lb = el("div", "link-label", esc(cond));
        lb.style.left = midX + 6 + "px";
        lb.style.top = (Math.min(sy, ty) - 10) + "px";
        svg.parentElement.appendChild(lb);
      }
    }
  });
  document.dispatchEvent(new CustomEvent("koronus:links"));
}

  function drawLinks() {
    document.querySelectorAll(".flow-arrow").forEach((n) => n.remove());
    document.querySelectorAll(".link-label").forEach((n) => n.remove());
    if (DATA.meta && DATA.meta.linkStyle === "columns") { drawColumnLinks(); return; }
    OUTER_LANES.clear();
    USED_H.clear();
    USED_V.clear();
    const svg = $("#links");
    const palette = Array.from(new Set((state.links || []).map(linkColor).concat([PINK, BAD_RED, "#c7a76a", "#7fd4e8"])));
    const defs = ['<defs>'];
    palette.forEach((c, i) => {
      defs.push(`<marker id="ar-lc-${i}" viewBox="0 0 10 10" refX="10" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${c}"/></marker>`);
    });
    defs.push("</defs>");
    svg.innerHTML = defs.join("");
    const markerFor = (c) => {
      let i = palette.indexOf(c);
      if (i < 0) { palette.push(c); i = palette.length - 1; }
      return "url(#ar-lc-" + i + ")";
    };
    const frag = document.createDocumentFragment();
    const R = {};
    state.links.forEach((l) => { [l[0], l[1]].forEach((id) => { if (!R[id]) R[id] = rectOf(id); }); });

    const cy = (id) => R[id] && R[id].y + R[id].h / 2;
    const right = (id) => R[id] && R[id].x + R[id].w;
    const bottom = (id) => R[id] && R[id].y + R[id].h;

    const paths = [];
    const mk = (d, cls, a, b, marker) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.setAttribute("class", cls);
      const color = linkColorByPair(a, b);
      p.style.stroke = color;
      if (marker !== false) p.setAttribute("marker-end", markerFor(color));
      p.dataset.a = a; p.dataset.b = b;
      paths.push(p);
      return p;
    };
    const label = (text, x, y, cls) => {
      if (!text || suppressLabels) return;
      const d = el("div", "link-label " + (cls || ""), esc(text));
      d.style.left = x + "px";
      d.style.top = y + "px";
      svg.parentElement.appendChild(d);
    };

    // 手动拖过端点的连线：不再参与自动汇总，按自定端点单独画。
    const manualLinks = state.links.filter(hasCustomPorts);
    const manualSet = new Set(manualLinks);
    manualLinks.forEach((l) => drawManualLink(svg, l, markerFor));

    // 有因果就画线；结局卡之间本来就没有连线，只保留「谁通向哪段尾声」这一层关系
    const flow = state.links.filter((l) => l[2] !== "trig" && !manualSet.has(l));
    const facingPolicy = !!(DATA.meta && DATA.meta.portPolicy === "facing");
    const portOffsets = buildPortOffsets(state.links.filter((l) => !manualSet.has(l)), R);
    const startOffsets = {};
    const outs = {}, ins = {};
    flow.forEach((l) => {
      (outs[l[0]] = outs[l[0]] || []).push(l);
      (ins[l[1]] = ins[l[1]] || []).push(l);
    });
    const done = new Set();

    /* 连线标签：把 link[3] 的条件文字画到线旁（横段放段中点上方，竖段放段中点右侧）。
       只在 meta.linkLabels 的页面启用，队友页的既有画法不变。 */
    const drawLinkLabel = (text, pts) => {
      if (!text || suppressLabels || !pts || pts.length < 2) return;
      let best = null;
      for (let i = 0; i < pts.length - 1; i++) {
        const w = Math.abs(pts[i + 1][0] - pts[i][0]), hh = Math.abs(pts[i + 1][1] - pts[i][1]);
        const len = w + hh;
        if (!best || len > best.len) best = { len, i, horiz: hh < 1.5 };
      }
      if (!best || !best.len) return;
      const p = pts[best.i], q = pts[best.i + 1];
      const d = el("div", "link-label", esc(text));
      if (best.horiz) {
        d.style.left = ((p[0] + q[0]) / 2) + "px";
        d.style.top = ((p[1] + q[1]) / 2 - 10) + "px";
      } else {
        d.style.left = (Math.max(p[0], q[0]) + 8) + "px";
        d.style.top = ((p[1] + q[1]) / 2) + "px";
        d.style.transform = "translate(0, -50%)";
      }
      svg.parentElement.appendChild(d);
    };

    if (facingPolicy) {
      /* 总线（kind "bus"）：一源多目标 → 倒 T 形扇出（一根竖干 → 横梁 → 各目标顶边）；
         多源一目标 → 正 T 形汇入（各源底边 → 同一横梁 → 正中一根竖线进目标）。 */
      const busLinks = flow.filter((l) => l[2] === "bus" && R[l[0]] && R[l[1]]);
      if (busLinks.length) {
        const busOut = new Map(), busIn = new Map();
        busLinks.forEach((l) => {
          if (!busOut.has(l[0])) busOut.set(l[0], []);
          busOut.get(l[0]).push(l);
          if (!busIn.has(l[1])) busIn.set(l[1], []);
          busIn.get(l[1]).push(l);
        });
        busOut.forEach((ls, a) => {
          if (ls.length < 2) return;
          const A = R[a];
          const sx = A.x + A.w / 2, sy = A.y + A.h;
          let top = Infinity;
          ls.forEach((l) => { top = Math.min(top, R[l[1]].y); });
          const barY = Math.round((sy + top) / 2);
          ls.forEach((l) => {
            const B = R[l[1]];
            const tx = B.x + B.w / 2;
            mk(roundPath([[sx, sy], [sx, barY], [tx, barY], [tx, B.y]], 8), "main", a, l[1]);
            done.add(l);
          });
        });
        busIn.forEach((ls, b) => {
          if (ls.length < 2) return;
          const B = R[b];
          let bottom = -Infinity;
          ls.forEach((l) => { const S = R[l[0]]; bottom = Math.max(bottom, S.y + S.h); });
          const barY = Math.round((bottom + B.y) / 2);
          const tx = B.x + B.w / 2;
          ls.forEach((l) => {
            const S = R[l[0]];
            const sx = S.x + S.w / 2;
            mk(roundPath([[sx, S.y + S.h], [sx, barY], [tx, barY], [tx, B.y]], 8), "main", l[0], b);
            done.add(l);
          });
        });
      }

      /* 终局分配总线（kind "endbus"）：源卡底边一根竖干 → 第一根横梁 → 首排各组框顶边；
         横梁左端垂一根竖干（走左侧空白带）到第二排上方 → 第二根横梁 → 第二排各组框顶边。
         落点 = 组框顶边（首卡顶边 - 26，与 renderGroupFrames 的 padTop 一致），箭头不压组标题。 */
      const ebLinks = flow.filter((l) => l[2] === "endbus" && R[l[0]] && R[l[1]]);
      if (ebLinks.length) {
        const FRAME_PAD_TOP = 26, FRAME_PAD_BOTTOM = 14;
        const srcId = ebLinks[0][0], A = R[srcId];
        const rows = [];
        ebLinks.forEach((l) => {
          const B = R[l[1]];
          let row = rows.find((r) => Math.abs(r.y - B.y) < 24);
          if (!row) { row = { y: B.y, items: [] }; rows.push(row); }
          row.items.push({ l, B });
        });
        rows.sort((p, q) => p.y - q.y);
        if (A && rows.length >= 1 && rows.length <= 2) {
          const sx = A.x + A.w / 2, sy = A.y + A.h;
          const trunkX = 30;
          const topOf = (row) => row.y - FRAME_PAD_TOP;
          const r1 = rows[0], r2 = rows[1];
          /* 第一根横梁放在「章带头（28px）下沿」与「首排组框顶边」之间，不压章头文字 */
          const bar1 = topOf(r1) - 20;
          r1.items.forEach(({ l, B }) => {
            const tx = B.x + B.w / 2;
            mk(roundPath([[sx, sy], [sx, bar1], [tx, bar1], [tx, topOf(r1)]], 8), "main", srcId, l[1]);
            done.add(l);
          });
          if (r2) {
            /* 首排组框的实际底边 = 首排所有卡（含同列后续卡）的最低底边 + padBottom */
            let bottom1 = 0;
            state.nodes.forEach((nn) => {
              const rr = rectOf(nn.id);
              if (rr && rr.y >= r1.y - 1 && rr.y < r2.y - 1) bottom1 = Math.max(bottom1, rr.y + rr.h);
            });
            if (!bottom1) bottom1 = Math.max(...r1.items.map(({ B }) => B.y + B.h));
            bottom1 += FRAME_PAD_BOTTOM;
            const bar2 = Math.round((bottom1 + topOf(r2)) / 2);
            mk(roundPath([[sx, bar1], [trunkX, bar1], [trunkX, bar2]], 8), "main", srcId, ebLinks[0][1], false);
            r2.items.forEach(({ l }) => {
              const B = R[l[1]];
              const tx = B.x + B.w / 2;
              mk(roundPath([[trunkX, bar2], [tx, bar2], [tx, topOf(r2)]], 8), "main", srcId, l[1]);
              done.add(l);
            });
          }
        }
      }
    }

    /* 汇总扇：源在上、多个结局卡在下 → 一根竖向主干落到“目标卡上方”的空白带，
       再沿该空白带横向铺开、逐根竖线从卡顶进入。横线永远不穿过卡片本体。 */
    const fanGroups = {};
    state.links.forEach((l) => { if (l[2] === "fan" && !manualSet.has(l)) (fanGroups[l[0]] = fanGroups[l[0]] || []).push(l); });
    Object.keys(fanGroups).forEach((a) => {
      if (facingPolicy) return;
      const ls = fanGroups[a].filter((l) => R[l[0]] && R[l[1]]);
      if (!R[a] || ls.length < 2) return;
      const all = ls.map((l) => l[1]);
      /* 同一列只连最上面那张：柱内其余卡片靠柱标题归组，避免竖线横穿柱首卡 */
      const byCol = new Map();
      all.forEach((t) => {
        if (!R[t]) return;
        const k = Math.round(R[t].x);
        if (!byCol.has(k) || R[byCol.get(k)].y > R[t].y) byCol.set(k, t);
      });
      const tg = [...byCol.values()];
      if (tg.length < 2) return;
      const sx = R[a].x + R[a].w / 2, sy = bottom(a);
      /* 横干放在所有目标卡上方的空白带里：取最高那张卡的顶边再上移 12px */
      const yBar = Math.min(...tg.map((t) => R[t].y)) - 12;
      /* 每个结局各画一条完整路径（源 → 横干 → 目标卡顶），
         保证每根可见线都以目标端的箭头收束，不留无箭头主干。 */
      tg.forEach((t) => {
        const tx = R[t].x + R[t].w / 2;
        mk(`M ${sx} ${sy} L ${sx} ${yBar} L ${tx} ${yBar} L ${tx} ${R[t].y}`, "main", a, t);
      });
      ls.forEach((l) => done.add(l));
    });

    /* 分叉：一个源、多个目标 → 一根竖向总线 + 横向支线（左右两侧都支持） */
    Object.keys(outs).forEach((a) => {
      if (facingPolicy) return;
      const ls = outs[a];
      if (ls.length < 2 || !R[a]) return;
      const tg = ls.map((l) => l[1]).filter((t) => R[t]);
      if (tg.length < 2) return;
      if (!ls.every((l) => l[2] === "main")) return;
      const toRight = tg.every((t) => R[t].x > R[a].x + 12);
      const toLeft = tg.every((t) => R[t].x + R[t].w < R[a].x - 12);
      if (!toRight && !toLeft) return;
      let busX = 0;
      if (toRight) {
        const minTx = Math.min(...tg.map((t) => R[t].x));
        busX = (right(a) + minTx) / 2;
      } else {
        const maxRight = Math.max(...tg.map((t) => R[t].x + R[t].w));
        busX = (R[a].x + maxRight) / 2;
      }
      /* 每个目标一条完整折线：源 → 竖向总线 → 目标列 → 目标，各自带箭头；
         不再用一根多段无箭头总线承载所有分支。 */
      ls.forEach((l) => {
        const t = l[1];
        if (!R[t]) return;
        const tx = toRight ? R[t].x : R[t].x + R[t].w;
        const ty = cy(t);
        mk(`M ${toRight ? right(a) : R[a].x} ${cy(a)} L ${busX} ${cy(a)} L ${busX} ${ty} L ${tx} ${ty}`,
          "main", a, t);
        done.add(l);
      });
    });

    /* 汇合：多个源、一个目标 → 一根竖向总线收进目标 */
    Object.keys(ins).forEach((b) => {
      if (facingPolicy) return;
      const ls = ins[b];
      if (ls.length < 2 || !R[b]) return;
      if (!ls.every((l) => l[2] === "main")) return;
      const srcs = ls.map((l) => l[0]).filter((s) => R[s]);
      if (srcs.length < 2) return;
      const maxSx = Math.max(...srcs.map((s) => right(s)));
      const busX = R[b].x - Math.max(9, Math.min(24, (R[b].x - maxSx) / 2));
      /* 每个来源各画一条完整折线：源 → 竖向总线 → 目标，全部以目标端箭头收束。 */
      srcs.forEach((s) => {
        mk(`M ${right(s)} ${cy(s)} L ${busX} ${cy(s)} L ${busX} ${cy(b)} L ${R[b].x} ${cy(b)}`,
          "main", s, b);
      });
      ls.forEach((l) => done.add(l));
    });

    /* 终点不同：只有数据里逐个选项标了去向（choices[i].to）才从选择肢分线，
       没有标就仍按整卡出线，避免凭空编出“哪个选项通向哪张卡”。 */
    const splitTargets = {};
    state.nodes.forEach((n) => {
      const chs = n.choices || [];
      const elx = state.els.get(n.id);
      if (chs.length < 2 || !elx || !chs.every((c) => c.to && R[c.to])) return;
      const rows = elx.querySelectorAll(".nc-row");
      if (rows.length !== chs.length) return;
      splitTargets[n.id] = new Set(chs.map((c) => c.to));
      chs.forEach((c, i) => {
        const explicit = state.links.find((l) => l[0] === n.id && l[1] === c.to);
        if (explicit) return;
        const row = rows[i];
        const y = n.y + row.offsetTop + row.offsetHeight / 2;
        const g = { id: n.id, sx: n.x + nodeW(n) + 12, mid: y };
        const pts = routeFromRail(g, c.to, R);
        if (!pts) return;
        const stub = document.createElementNS("http://www.w3.org/2000/svg", "path");
        stub.setAttribute("d", `M ${n.x + nodeW(n) + 1} ${y} L ${g.sx} ${y}`);
        stub.setAttribute("class", "rail");
        stub.style.stroke = linkColorByPair(n.id, c.to);
        stub.dataset.a = n.id; stub.dataset.b = c.to;
        paths.push(stub);
        mk(roundPath(pts, 5), "main", n.id, c.to);
      });
    });

    flow.forEach((l) => {
      if (done.has(l)) return;
      const [a, b, kind, cond] = l;
      const A = R[a], B = R[b];
      if (!A || !B) return;
      if (splitTargets[a] && splitTargets[a].has(b) && !state.links.some((l) => l[0] === a && l[1] === b)) return;

      /* 一张卡只有一个终点、且卡内有成段选项 → 整段选择收成括号出口（不为每个选项造假分支）
         帕斯卡页用 noChoiceRail 关掉这个括号出口，让箭头直接从卡片边缘指向结果。 */
      if (!(DATA.meta && DATA.meta.noChoiceRail) && (outs[a] || []).length === 1 && kind !== "fan" && kind !== "wrap" && kind !== "dash") {
        const g = railGeom(a);
        if (g) {
          const pts = routeFromRail(g, b, R);
          if (pts) {
            const rp = document.createElementNS("http://www.w3.org/2000/svg", "path");
            rp.setAttribute("d", railPath(g));
            rp.setAttribute("class", "rail");
            rp.style.stroke = linkColorByPair(a, b);
            rp.dataset.a = a; rp.dataset.b = b;
            paths.push(rp);
            mk(roundPath(pts, 6), "main" + (kind === "dash" ? " dash" : ""), a, b);
            return;
          }
        }
      }

      if (kind === "wrap") {
        const sx = A.x + A.w / 2, sy = bottom(a);
        const tx = B.x + B.w / 2;
        const toRight = tx >= sx;
        const gutter = toRight
          ? Math.max(A.x + A.w, B.x + B.w) + 22
          : Math.min(A.x, B.x) - 22;
        const midY1 = sy + 14, midY2 = B.y - 14;
        mk(roundPath([[sx, sy], [sx, midY1], [gutter, midY1], [gutter, midY2], [tx, midY2], [tx, B.y]], 12),
          "main" + (kind === "dash" ? " dash" : ""), a, b);
        return;
      }
      if (kind === "merge") {
        const sx = A.x + 20, sy = bottom(a);
        const ty = B.y - 20, tx = B.x + B.w / 2;
        mk(roundPath([[sx, sy], [sx, ty], [tx, ty], [tx, B.y]], 10), "merge", a, b);
        return;
      }
      if (DATA.meta && DATA.meta.orthoLinks) {
        let pts = routeFor(a, b, R, undefined, kind, portOffsets.get(l));
        if (!pts || pts.length < 2) return;
        pts = deconflictPath(pts, [a, b]);
        const fanDash = !!(DATA.meta && DATA.meta.fanDash) && kind === "fan";
        mk(roundPath(pts, 10), "main" + ((kind === "dash" || fanDash) ? " dash" : ""), a, b);
        if (cond && DATA.meta && DATA.meta.linkLabels) drawLinkLabel(cond, pts);
        return;
      }

      const backwards = B.x <= A.x + 12;
      let mid;
      if (kind === "down" || kind === "spine" || Math.abs(B.x - A.x) < 6) {
        const sx = A.x + A.w / 2, sy = bottom(a), tx = B.x + B.w / 2, ty = B.y;
        const blocked = (x) => state.nodes.some((n) => {
          if (n.id === a || n.id === b) return false;
          const e = state.els.get(n.id);
          const h = e ? e.offsetHeight : 76;
          return x > n.x - 5 && x < n.x + NODE_W + 5 && n.y < ty && n.y + h > sy;
        });
        if (sy + 6 < ty && blocked(sx)) {
          const gl = A.x - 14, gr = A.x + A.w + 14;
          const gx = !blocked(gl) ? gl : gr;
          mk(roundPath([[sx, sy], [sx, sy + 12], [gx, sy + 12], [gx, ty - 12], [tx, ty - 12], [tx, ty]], 10),
            "main" + (kind === "dash" ? " dash" : ""), a, b);
        } else if (Math.abs(sx - tx) > 6) {
          /* 斜着下一行：走成直角，别拉长斜线 */
          const my = sy + Math.max(10, (ty - sy) / 2);
          mk(roundPath([[sx, sy], [sx, my], [tx, my], [tx, ty]], 8),
            "main" + (kind === "dash" ? " dash" : ""), a, b);
        } else {
          mk(`M ${sx} ${sy} L ${tx} ${ty}`, "main" + (kind === "dash" ? " dash" : ""), a, b);
        }
        mid = { x: (sx + tx) / 2, y: (sy + ty) / 2 };
      } else if (backwards) {
        const sameRow = Math.abs(B.y + B.h / 2 - cy(a)) < 46;
        if (sameRow) {
          /* 同一行的横向连线；若被中间卡片挡住，就绕到这一行下沿走 */
          const y0 = cy(a);
          const x1 = B.x > A.x ? A.x + A.w : A.x;
          const x2 = B.x > A.x ? B.x : B.x + B.w;
          const blockedH = state.nodes.some((n) => {
            if (n.id === a || n.id === b) return false;
            const e = state.els.get(n.id);
            const h = e ? e.offsetHeight : 76;
            return n.x < Math.max(x1, x2) - 2 && n.x + NODE_W > Math.min(x1, x2) + 2
              && y0 > n.y - 2 && y0 < n.y + h + 2;
          });
          if (blockedH) {
            const y1 = Math.max(A.y + A.h, B.y + B.h) + 10;
            mk(roundPath([[x1, y0], [x1, y1], [x2, y1], [x2, y0]], 8),
              "main" + (kind === "dash" ? " dash" : ""), a, b);
          } else {
            mk(`M ${x1} ${y0} L ${x2} ${y0}`, "main" + (kind === "dash" ? " dash" : ""), a, b);
          }
          mid = { x: (x1 + x2) / 2, y: y0 };
        } else {
          const sx = A.x + A.w / 2, sy = bottom(a);
          const ty = B.y, tx = B.x + B.w / 2;
          const midY = (sy + ty) / 2;
          mk(`M ${sx} ${sy} C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`, "main" + (kind === "dash" ? " dash" : ""), a, b);
          mid = { x: (sx + tx) / 2, y: midY };
        }
      } else {
        const x1 = right(a), y1 = cy(a), x2 = B.x, y2 = cy(b);
        const dx = Math.max(30, (x2 - x1) * 0.5);
        mk(`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, "main" + (kind === "dash" ? " dash" : ""), a, b);
        mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
      }
    });

    /* 触发线：各自计时、不必按序 → 半透明虚线，默认显示，可在图例里关掉 */
    if (state.showTrig !== false) {
      state.links.filter((l) => l[2] === "trig" && !manualSet.has(l)).forEach((l) => {
        const a = l[0], b = l[1];
        const A = R[a], B = R[b];
        if (!A || !B) return;
        let d;
        if (DATA.meta && DATA.meta.orthoLinks) {
          let pts = routeFor(a, b, R, 26, "trig", portOffsets.get(l));
          if (!pts || pts.length < 2) return;
          pts = deconflictPath(pts, [a, b]);
          d = roundPath(pts, 10);
        } else {
          const x1 = right(a), y1 = cy(a), x2 = B.x, y2 = cy(b);
          const dx = Math.max(30, (x2 - x1) * 0.5);
          d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        }
        const p = mk(d, "trig", a, b);
        if (l[3]) p.dataset.cond = l[3];
      });
    }

    frag.append(...paths);
    svg.appendChild(frag);
    paintEndPoles();
    document.dispatchEvent(new CustomEvent("koronus:links"));
  }

  /* 结局柱顶的判定标签：已废弃，只负责清掉旧 DOM */
  function paintEndPoles() {
    document.querySelectorAll(".end-pole").forEach((n) => n.remove());
  }

  /* 左键点空白处取消高亮：只在“按下-抬起”位移很小、且没点到卡片/连线/控件时生效，
     这样拖动画布平移不会误清选中。 */
  function bindBlankClick() {
    const wrap = $("#wrap");
    if (!wrap) return;
    let down = null;
    wrap.addEventListener("pointerdown", (e) => {
      down = e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
    });
    wrap.addEventListener("pointerup", (e) => {
      const d = down;
      down = null;
      if (!d || e.button !== 0) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) return;
      const t = e.target;
      if (t && t.closest && t.closest(".node, #links path, button, input, select, textarea, a, .legend-row, .check-row, .end-pole")) return;
      clearSelection();
    });
  }

  function clearSelection() {
    if (!state.selected && !state.prereq) return;
    state.selected = null;
    state.prereq = null;
    state.prereqId = null;
    state.els.forEach((e) => e.classList.remove("selected", "prereq", "prereq-dim"));
    document.querySelectorAll("#links > path").forEach((p) => p.classList.remove("hi", "pre"));
    document.querySelectorAll("#nodes .node").forEach((e) => e.classList.remove("hit"));
    document.querySelectorAll("#nodes .nc-row.from-end").forEach((r) => r.classList.remove("from-end"));
    END_HITS = [];
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  }

  /* 画布编辑模式：拖动章节框（框体本身）与中轴线。卡片拖动仍走 bindDrag。 */
  function bindCanvasLayoutDrag() {
    const canvas = $("#canvas");
    if (!canvas || canvas.dataset.layoutDragBound) return;
    canvas.dataset.layoutDragBound = "1";
    let drag = null;

    function findBand(id) {
      return Array.from(canvas.querySelectorAll(".band")).find((n) => n.dataset.bandId === id);
    }
    function findHead(id) {
      return Array.from(canvas.querySelectorAll(".band-head")).find((n) => n.dataset.bandId === id);
    }
    function findGrip(id) {
      return Array.from(canvas.querySelectorAll(".band-grip")).find((n) => n.dataset.bandId === id);
    }
    function findDot(id) {
      return Array.from(canvas.querySelectorAll(".axis-dot")).find((n) => n.dataset.bandId === id);
    }
    function paintBandFrame(id, frame) {
      const band = findBand(id), head = findHead(id), grip = findGrip(id), dot = findDot(id);
      if (band) {
        band.style.left = frame.x + "px";
        band.style.top = frame.y + "px";
        band.style.width = frame.w + "px";
        band.style.height = frame.h + "px";
      }
      if (head) {
        head.style.left = frame.x + "px";
        head.style.top = frame.y + "px";
        head.style.width = frame.w + "px";
      }
      if (grip) {
        grip.style.left = frame.x + "px";
        grip.style.top = frame.y + "px";
        grip.style.height = frame.h + "px";
      }
      if (dot) dot.style.top = (frame.y + 8) + "px";
    }
    function stop() {
      if (!drag) return;
      const moved = drag.moved;
      const hadNodes = !!(drag.nodes && drag.nodes.length);
      try { canvas.releasePointerCapture?.(drag.pid); } catch { /* 合成事件 */ }
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.classList.remove("layout-dragging");
      drag = null;
      if (moved) {
        if (hadNodes) {
          drawLinks();
          renderEndSections();
          renderEndColumnCaps();
        }
        renderChapterBands();
        queueLayoutSave();
      }
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.pid) return;
      const dx = (e.clientX - drag.sx) / (state.zoom || 1);
      const dy = (e.clientY - drag.sy) / (state.zoom || 1);
      if (!drag.moved && Math.hypot(dx, dy) < 3) return;
      drag.moved = true;
      if (drag.kind === "axis") {
        const x = Math.max(0, Math.round(drag.startX + dx));
        DATA.axis = DATA.axis || {};
        DATA.axis.x = x;
        DATA.__axisX = x;
        canvas.querySelectorAll(".axis-line").forEach((n) => { n.style.left = x + "px"; });
        canvas.querySelectorAll(".axis-grip").forEach((n) => { n.style.left = (x - 7) + "px"; });
        canvas.querySelectorAll(".axis-dot").forEach((n) => { n.style.left = (x - 4) + "px"; });
        const cap = canvas.querySelector(".lane-cap.right");
        if (cap) cap.style.left = (x + 46) + "px";
      } else if (drag.kind === "band-content") {
        const shiftX = Math.round(dx), shiftY = Math.round(dy);
        drag.nodes.forEach(({ n, x, y }) => {
          n.x = Math.max(0, x + shiftX);
          n.y = Math.max(0, y + shiftY);
          const box = state.els.get(n.id);
          if (box) {
            box.style.left = n.x + "px";
            box.style.top = n.y + "px";
          }
        });
        const frame = {
          x: Math.max(0, Math.round(drag.start.x + dx)),
          y: Math.max(0, Math.round(drag.start.y + dy)),
          w: Math.max(40, Math.round(drag.start.w)),
          h: Math.max(40, Math.round(drag.start.h)),
        };
        drag.band.frame = frame;
        paintBandFrame(drag.band.id, frame);
      } else if (drag.band) {
        const shiftX = Math.round(dx), shiftY = Math.round(dy);
        (drag.nodes || []).forEach(({ n, x, y }) => {
          n.x = Math.max(0, x + shiftX);
          n.y = Math.max(0, y + shiftY);
          const box = state.els.get(n.id);
          if (box) {
            box.style.left = n.x + "px";
            box.style.top = n.y + "px";
          }
        });
        const frame = {
          x: Math.max(0, Math.round(drag.start.x + dx)),
          y: Math.max(0, Math.round(drag.start.y + dy)),
          w: Math.max(40, Math.round(drag.start.w)),
          h: Math.max(40, Math.round(drag.start.h)),
        };
        drag.band.frame = frame;
        paintBandFrame(drag.band.id, frame);
      }
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.pid) return;
      stop();
    }
    canvas.addEventListener("pointerdown", (e) => {
      if (!document.body.classList.contains("re-on") || e.button !== 0 || drag) return;
      const axisHit = e.target.closest ? e.target.closest(".axis-grip, .axis-line") : null;
      if (axisHit) {
        drag = {
          kind: "axis", pid: e.pointerId,
          sx: e.clientX, sy: e.clientY,
          startX: DATA.__axisX || (DATA.axis && DATA.axis.x) || 0,
          moved: false,
        };
      } else {
        const head = e.target.closest ? e.target.closest(".band-head") : null;
        const grip = e.target.closest ? e.target.closest(".band-grip") : null;
        if (head && e.target.closest(".b-pts, .b-done")) return;
        const handle = grip || head;
        if (!handle) return;
        const id = handle.dataset.bandId;
        const band = (DATA.bands || []).find((b) => b.id === id);
        const elBand = findBand(id);
        if (!band || !elBand) return;
        const start = finiteFrame(band.frame) ? normFrame(band.frame) : {
          x: Math.max(0, Math.round((parseFloat(elBand.style.left) || 0))),
          y: Math.max(0, Math.round((parseFloat(elBand.style.top) || 0))),
          w: Math.max(40, Math.round(parseFloat(elBand.style.width) || elBand.offsetWidth || 100)),
          h: Math.max(40, Math.round(parseFloat(elBand.style.height) || elBand.offsetHeight || 96)),
        };
        const content = Boolean(head && !grip);
        drag = {
          kind: content ? "band-content" : "band", pid: e.pointerId, band,
          sx: e.clientX, sy: e.clientY,
          start: { ...start },
          nodes: state.nodes.filter((n) => n.stage === id).map((n) => ({ n, x: n.x, y: n.y })),
          moved: false,
        };
        paintBandFrame(id, start);
      }
      canvas.classList.add("layout-dragging");
      try { canvas.setPointerCapture?.(e.pointerId); } catch { /* 合成事件 */ }
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }

  /* ------------------------------------------------------------ 缩放 / 平移 */
  /* 画布是 translate + scale 的自由视图层，不再用 #wrap 的滚动条。
     这样内容刚好铺满视口、已经贴边或居中时，都能继续往任意方向拖。 */
  function applyViewTransform() {
    const canvas = $("#canvas"), wrap = $("#wrap");
    if (!canvas) return;
    canvas.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    canvas.style.transformOrigin = "0 0";
    /* overflow 改成 clip 后正常不会再产生滚动；这里清掉历史滚动值，防止
       旧代码的 scrollIntoView 把 #wrap 程序化滚偏。 */
    if (wrap) {
      if (wrap.scrollLeft) wrap.scrollLeft = 0;
      if (wrap.scrollTop) wrap.scrollTop = 0;
    }
    const label = $("#zoomLabel");
    if (label) label.textContent = Math.round(state.zoom * 100) + "%";
  }

  function setZoom(z, keepCenter) {
    const wrap = $("#wrap"), canvas = $("#canvas"), sizer = $("#sizer");
    if (!wrap || !canvas) return;
    z = Math.min(1.8, Math.max(0.3, z));
    const prev = state.zoom || 1;
    const cx = (wrap.clientWidth / 2 - state.panX) / prev;
    const cy = (wrap.clientHeight / 2 - state.panY) / prev;
    state.zoom = z;
    if (keepCenter !== false) {
      state.panX = wrap.clientWidth / 2 - cx * z;
      state.panY = wrap.clientHeight / 2 - cy * z;
    }
    if (sizer) {
      sizer.style.width = canvas.offsetWidth * z + "px";
      sizer.style.height = canvas.offsetHeight * z + "px";
    }
    applyViewTransform();
  }

  function fitZoom() {
    const wrap = $("#wrap"), canvas = $("#canvas"), sizer = $("#sizer");
    if (!wrap || !canvas) return;
    let z = document.body.classList.contains("fit-none") ? 1 : Math.min(1, Math.max(0.3, (wrap.clientWidth - 24) / canvas.offsetWidth));
    if (document.body.classList.contains("fit-both")) z = Math.min(z, Math.max(0.3, (wrap.clientHeight - 24) / canvas.offsetHeight));
    state.zoom = z;
    if (sizer) {
      sizer.style.width = canvas.offsetWidth * z + "px";
      sizer.style.height = canvas.offsetHeight * z + "px";
    }
    const cw = canvas.offsetWidth * z;
    const ch = canvas.offsetHeight * z;
    /* 小图居中；比视口大的方向从边缘开始，随后仍可自由拖动。 */
    state.panX = cw <= wrap.clientWidth ? (wrap.clientWidth - cw) / 2 : 0;
    state.panY = ch <= wrap.clientHeight ? (wrap.clientHeight - ch) / 2 : 0;
    applyViewTransform();
  }

  function bindPan() {
    const wrap = $("#wrap");
    if (!wrap) return;
    let pan = null;

    const stop = (e) => {
      if (!pan) return;
      if (e && e.pointerId != null && pan.pid !== e.pointerId) return;
      try { wrap.releasePointerCapture?.(pan.pid); } catch { /* 合成事件无真实指针 */ }
      pan = null;
      wrap.classList.remove("panning");
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerup", stop, true);
      document.removeEventListener("pointercancel", stop, true);
      window.removeEventListener("blur", onBlur);
    };
    const onBlur = () => stop(null);
    const move = (e) => {
      if (!pan || e.pointerId !== pan.pid) return;
      state.panX = pan.px + (e.clientX - pan.x);
      state.panY = pan.py + (e.clientY - pan.y);
      applyViewTransform();
      if (e.cancelable) e.preventDefault();
    };

    wrap.addEventListener("pointerdown", (e) => {
      if (document.body.classList.contains("text-editing")) return;
      if (e.button !== 0) return;
      if (e.target.closest(".node")) return;
      if (document.body.classList.contains("re-on") && e.target.closest("#links path, .ge-overlay, .ge-handle")) return;
      e.preventDefault();                       // 不让浏览器开始选字
      getSelection() && getSelection().removeAllRanges();
      if (pan) stop(null);                     // 清掉上一次没收尾的残留
      pan = { pid: e.pointerId, x: e.clientX, y: e.clientY, px: state.panX, py: state.panY };
      wrap.classList.add("panning");
      try { wrap.setPointerCapture?.(e.pointerId); } catch { /* 合成事件无真实指针 */ }
      document.addEventListener("pointermove", move, true);
      document.addEventListener("pointerup", stop, true);
      document.addEventListener("pointercancel", stop, true);
      window.addEventListener("blur", onBlur);
    });
    /* 图片/文字的原生拖拽会吞掉 pointermove，表现为拖动画布没反应。 */
    wrap.addEventListener("dragstart", (e) => e.preventDefault());
    wrap.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) {
        e.preventDefault();
        setZoom(state.zoom * (e.deltaY > 0 ? 1 / 1.12 : 1.12), true);
        return;
      }
      /* 保留原来的滚轮浏览：没有滚动条后，滚轮直接平移画布。 */
      e.preventDefault();
      state.panX -= e.deltaX;
      state.panY -= e.deltaY;
      applyViewTransform();
    }, { passive: false });
  }

  /* ---------------- 卡片拖动：网格/对齐吸附 + 自动避让 ---------------- */
  let gxEl = null, gyEl = null;
  function cardBox(n) {
    return { w: nw(n), h: nh(n) };
  }
  function ensureGuides() {
    const canvas = $("#canvas");
    if (!canvas) return;
    if (!gxEl) { gxEl = el("div", "align-guide v"); canvas.appendChild(gxEl); }
    if (!gyEl) { gyEl = el("div", "align-guide h"); canvas.appendChild(gyEl); }
  }
  function showGuides(gx, gy) {
    ensureGuides();
    if (gxEl) { gxEl.style.display = gx == null ? "none" : "block"; if (gx != null) gxEl.style.left = gx + "px"; }
    if (gyEl) { gyEl.style.display = gy == null ? "none" : "block"; if (gy != null) gyEl.style.top = gy + "px"; }
  }
  function hideGuides() {
    if (gxEl) gxEl.style.display = "none";
    if (gyEl) gyEl.style.display = "none";
  }

  function overlapsAny(id, x, y, me, margin) {
    return state.nodes.some((o) => {
      if (o.id === id) return false;
      const os = cardBox(o);
      return x < o.x + os.w + margin && x + me.w > o.x - margin && y < o.y + os.h + margin && y + me.h > o.y - margin;
    });
  }

  function snapCard(id, rawX, rawY, altKey) {
    const self = state.nodes.find((n) => n.id === id);
    const me = self ? cardBox(self) : { w: NODE_W, h: 76 };
    let x = Math.max(0, rawX), y = Math.max(0, rawY), gx = null, gy = null;
    /* 与其它卡片对齐：左/中/右、上/中/下，10px 内吸住并画参考线（对齐优先于网格） */
    const T = 10;
    let bx = null, by = null;
    state.nodes.forEach((o) => {
      if (o.id === id) return;
      const os = cardBox(o);
      [o.x, o.x + os.w, o.x + os.w / 2 - me.w / 2].forEach((c) => {
        if (c < 0) return;
        const d = Math.abs(c - x);
        if (d <= T && (!bx || d < bx.d)) bx = { v: c, d, line: c === o.x ? o.x : (c === o.x + os.w ? o.x + os.w : o.x + os.w / 2) };
      });
      [o.y, o.y + os.h, o.y + os.h / 2 - me.h / 2].forEach((c) => {
        const d = Math.abs(c - y);
        if (d <= T && (!by || d < by.d)) by = { v: c, d, line: c === o.y ? o.y : (c === o.y + os.h ? o.y + os.h : o.y + os.h / 2) };
      });
    });
    if (bx) { x = bx.v; gx = bx.line; }
    if (by) { y = by.v; gy = by.line; }
    /* 没命中对齐的轴才落 16px 网格 */
    if (state.snapGrid && !altKey) {
      if (!gx) x = Math.round(x / GRID) * GRID;
      if (!gy) y = Math.round(y / GRID) * GRID;
    }

    /* 自动避让：与其它卡保持 8px 间距，按最小位移推出去 */
    const M = 8;
    for (let iter = 0; iter < 8; iter++) {
      let best = null;
      state.nodes.forEach((o) => {
        if (o.id === id) return;
        const os = cardBox(o);
        if (x < o.x + os.w + M && x + me.w > o.x - M && y < o.y + os.h + M && y + me.h > o.y - M) {
          const opts = [
            { x: o.x - M - me.w, y, d: Math.abs(x - (o.x - M - me.w)) },
            { x: o.x + os.w + M, y, d: Math.abs((o.x + os.w + M) - x) },
            { x, y: o.y - M - me.h, d: Math.abs(y - (o.y - M - me.h)) },
            { x, y: o.y + os.h + M, d: Math.abs((o.y + os.h + M) - y) }
          ].filter((p) => p.x >= 0 && p.y >= 0);
          opts.sort((a, b) => a.d - b.d);
          if (opts.length && (!best || opts[0].d < best.d)) best = opts[0];
        }
      });
      if (!best) break;
      x = best.x; y = best.y;
      gx = null; gy = null;
    }
    /* 避让后尽量回到 16px 网格；回网格会撞上就保持避让位 */
    if (state.snapGrid && !altKey && !gx && !gy) {
      const rx = Math.round(x / GRID) * GRID, ry = Math.round(y / GRID) * GRID;
      if (!overlapsAny(id, rx, ry, me, M)) { x = rx; y = ry; }
    }
    return { x: Math.round(x), y: Math.round(y), gx, gy };
  }

  function bindDrag() {
    const box = $("#nodes");
    let start = null;

    function paint() {
      if (!start || !start.last) return;
      const n = state.nodes.find((x) => x.id === start.id);
      if (!n) return;
      const dx = (start.last.clientX - start.px) / state.zoom;
      const dy = (start.last.clientY - start.py) / state.zoom;
      const pos = snapCard(start.id, start.ox + dx, start.oy + dy, start.last.altKey);
      n.x = pos.x; n.y = pos.y;
      start.el.style.left = n.x + "px";
      start.el.style.top = n.y + "px";
      showGuides(pos.gx, pos.gy);
      suppressLabels = true;
      /* 连线重绘较重：卡片每帧跟手，连线两帧一画，松手再补全 */
      start.frame = (start.frame || 0) + 1;
      if (start.frame % 2 === 1) drawLinks();
      const me = cardBox(n);
      if (n.x + me.w + PAD > state.chartWidth || n.y + me.h + PAD > state.chartHeight) growCanvas();
    }

    function paintResize() {
      if (!start || !start.last) return;
      const n = state.nodes.find((x) => x.id === start.id);
      if (!n) return;
      const dx = (start.last.clientX - start.px) / state.zoom;
      const dy = (start.last.clientY - start.py) / state.zoom;
      let w = start.ow, h = start.oh;
      if (start.dir.indexOf("e") >= 0) w += dx;
      if (start.dir.indexOf("s") >= 0) h += dy;
      if (state.snapGrid && !start.last.altKey) {
        w = Math.round(w / GRID) * GRID;
        h = Math.round(h / GRID) * GRID;
      }
      w = Math.max(MIN_W, Math.round(w));
      h = Math.max(MIN_H, Math.round(h));
      n.w = w; n.h = h;
      start.el.style.width = w + "px";
      start.el.style.height = h + "px";
      start.el.classList.add("fixed-h");
      suppressLabels = true;
      drawLinks();
      if (n.x + w + PAD > state.chartWidth || n.y + h + PAD > state.chartHeight) growCanvas();
    }

    const stop = (e) => {
      if (!start) return;
      if (e && e.pointerId != null && start.pid !== e.pointerId) return;
      if (start.raf) { cancelAnimationFrame(start.raf); start.raf = 0; }
      if (start.moved && start.last) (start.mode === "resize" ? paintResize : paint)();
      const { id, el: card, moved, mode } = start;
      start = null;
      state.cardDragging = false;
      suppressLabels = false;
      hideGuides();
      card.classList.remove("dragging", "resizing");
      try { card.releasePointerCapture?.(e && e.pointerId); } catch { /* 合成事件无真实指针 */ }
      if (moved) {
        drawLinks();
        if (mode === "resize") growCanvas();
        saveCurrentLayout();
        queueLayoutSave();
        renderChapterBands();
      } else if (!document.body.classList.contains("text-editing")) {
        select(id, true);
      }
    };
    box.addEventListener("pointerdown", (e) => {
      const card = e.target.closest(".node");
      if (!card || e.button !== 0) return;
      if (document.body.classList.contains("text-editing")) return; // F2 模式下把点击留给文字编辑
      if ($("#wrap").classList.contains("panning")) return;
      const n = state.nodes.find((x) => x.id === card.dataset.id);
      if (!n) return;
      if (start) stop(null);
      const grip = e.target.closest ? e.target.closest(".nd-rs") : null;
      if (grip) {
        start = {
          mode: "resize", dir: grip.dataset.rs || "se",
          id: n.id, el: card, pid: e.pointerId,
          px: e.clientX, py: e.clientY, ow: nw(n), oh: nh(n), moved: false,
          last: null, raf: 0,
        };
        state.cardDragging = true;
        card.classList.add("resizing");
        try { card.setPointerCapture?.(e.pointerId); } catch { /* 合成事件无真实指针 */ }
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      start = {
        mode: "move",
        id: n.id, el: card, pid: e.pointerId,
        px: e.clientX, py: e.clientY, ox: n.x, oy: n.y, moved: false,
        last: null, raf: 0,
      };
      state.cardDragging = false;
      card.classList.add("dragging");
      try { card.setPointerCapture?.(e.pointerId); } catch { /* 合成事件无真实指针 */ }
      e.preventDefault();
    });
    box.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.pid) return;
      const dx = (e.clientX - start.px) / state.zoom;
      const dy = (e.clientY - start.py) / state.zoom;
      if (start.mode === "resize") {
        if (!start.moved && Math.hypot(dx, dy) < 1) return;
        start.moved = true;
        start.last = { clientX: e.clientX, clientY: e.clientY, altKey: e.altKey };
        if (start.raf) return;
        start.raf = requestAnimationFrame(() => {
          if (!start) return;
          start.raf = 0;
          paintResize();
        });
        return;
      }
      if (!start.moved && Math.hypot(dx, dy) < 3) return;
      start.moved = true;
      state.cardDragging = true;
      start.last = { clientX: e.clientX, clientY: e.clientY, altKey: e.altKey };
      if (start.raf) return;
      start.raf = requestAnimationFrame(() => {
        if (!start) return;
        start.raf = 0;
        paint();
      });
    });
    window.addEventListener("pointerup", stop, true);
    window.addEventListener("pointercancel", stop, true);
  }

  /* ------------------------------------------------------------ 模拟器 */
  window.__sim = SIM;
  const CNT = () => (DATA.sim && DATA.sim.counters) || [];

  function isGrouped(node) {
    return !!(node && (node.choices || []).some((c) => c.group));
  }
  function selIndices(sel) {
    if (sel == null) return [];
    if (Array.isArray(sel)) return sel;
    if (typeof sel === "object") return Object.values(sel);
    return [sel];
  }
  function choiceOn(node, i) {
    const sel = SIM.byNode[node.id];
    const c = (node.choices || [])[i];
    if (!c) return false;
    if (c.group && sel && !Array.isArray(sel) && typeof sel === "object") return sel[c.group] === i;
    return Array.isArray(sel) ? sel.includes(i) : sel === i;
  }

  function applySim(sm) {
    if (!sm) return;
    if (sm.clear) sm.clear.forEach((f) => SIM.flags.delete(f));
    if (sm.set) sm.set.forEach((f) => SIM.flags.add(f));
    if (sm.add) Object.entries(sm.add).forEach(([k, v]) => { SIM[k] = (SIM[k] || 0) + v; });
    CNT().forEach((c) => {
      if (c.max != null) SIM[c.id] = Math.min(c.max, Math.max(0, SIM[c.id] || 0));
    });
    if (sm.end) SIM.end = sm.end;
  }

  function replay() {
    SIM_FIELDS.forEach((k) => { SIM[k] = 0; });
    SIM.flags.clear();
    SIM.end = null;
    state.nodes.forEach((n) => {
      const sel = SIM.byNode[n.id];
      if (sel == null) return;
      const picks = selIndices(sel);
      if (!picks.length) return;
      /* 节点级自动补加：代表不能点击的 cue / 场景固定写入。
         autoWhen:"all" 表示该卡所有选项都选中后才补加（如长谈 cue）。 */
      if (n.auto && (n.autoWhen !== "all" || picks.length === (n.choices || []).length)) applySim(n.auto);
      picks.forEach((idx) => {
        const c = (n.choices || [])[idx];
        if (c) applySim(c.sim);
      });
    });
  }

  function resetSim() {
    clearSimStore();
    SIM.byNode = {};
    if (state.view === "causal") SIM.toggles = {};
    replay();
    state.focusCounter = null;
    state.causalEnd = null;
    document.querySelectorAll("#links > path").forEach((p) => p.classList.remove("warm"));
    state.els.forEach((e) => e.classList.remove("picked"));
    paintSim();
    if (state.view === "causal") {
      renderCausal();
      renderCausalDetail();
    } else if (state.selected) {
      const n = state.nodes.find((x) => x.id === state.selected);
      if (n) renderDetail(n);
    }
  }

  function pick(id, idx) {
    const node = state.nodes.find((n) => n.id === id);
    if (!node) return;
    const c = (node.choices || [])[idx];
    /* 没有计数、但会高亮后续计数点前提的选项也要能选中；只拒绝完全空选项。 */
    if (!c || (!c.sim && !c.highlight)) return;
    if (isGrouped(node)) {
      const cur = (SIM.byNode[id] && !Array.isArray(SIM.byNode[id]) && typeof SIM.byNode[id] === "object") ? { ...SIM.byNode[id] } : {};
      if (cur[c.group] === idx) delete cur[c.group]; else cur[c.group] = idx;
      if (Object.keys(cur).length) SIM.byNode[id] = cur; else delete SIM.byNode[id];
    } else if (node.multi) {
      const cur = Array.isArray(SIM.byNode[id]) ? SIM.byNode[id].slice() : (SIM.byNode[id] == null ? [] : [SIM.byNode[id]]);
      const at = cur.indexOf(idx);
      at >= 0 ? cur.splice(at, 1) : cur.push(idx);
      if (cur.length) SIM.byNode[id] = cur; else delete SIM.byNode[id];
    } else if (SIM.byNode[id] === idx) {
      delete SIM.byNode[id];                              // 再点一次取消这次选择
    } else {
      SIM.byNode[id] = idx;                               // 同一张卡只保留一个选择
    }
    /* 路线互斥：例如婕伊“朝人群开火”会跳过老行政官/年轻夫妇；
       反向选老弱支线时，也会清掉开枪卡。 */
    const excludes = c.sim && c.sim.excludeNodes;
    if (excludes && excludes.length) {
      excludes.forEach((nid) => {
        delete SIM.byNode[nid];
        document.querySelectorAll(`#nodes .node[data-id="${nid}"] .nc-row.on`).forEach((r) => r.classList.remove("on"));
      });
    }
    /* 只清选择、不隐藏卡片：用于“选了老行政官/年轻夫妇就取消排队开枪”这类反向互斥。 */
    const clears = c.sim && c.sim.clearNodes;
    if (clears && clears.length) {
      clears.forEach((nid) => {
        delete SIM.byNode[nid];
        document.querySelectorAll(`#nodes .node[data-id="${nid}"] .nc-row.on`).forEach((r) => r.classList.remove("on"));
      });
    }
    // Q2 家族终局是互斥分支：点“杀”就清掉“放”，反之亦然，避免两条线的点数叠加。
    if (id === "q2_kill") {
      delete SIM.byNode.q2_spare;
      document.querySelectorAll('#nodes .node[data-id="q2_spare"] .nc-row.on').forEach((r) => r.classList.remove("on"));
    }
    if (id === "q2_spare") {
      delete SIM.byNode.q2_kill;
      document.querySelectorAll('#nodes .node[data-id="q2_kill"] .nc-row.on').forEach((r) => r.classList.remove("on"));
    }
    replay();
    paintSim();
    renderDetail(node);
    select(id, false);
    saveSim();
  }

  /* 选择进度存档：每套感情线各存一份，刷新 / 关页再开都自动恢复。
     只存"选了哪几项"和开关，点数与 flag 交给 replay() 重新推导，
     数据更新后不会因为旧 flag 残留而算错。 */
  const SIM_STORE_KEY = "koronus-romance-sim-v1";

  function simStoreId() {
    return (DATA && DATA.meta && DATA.meta.id) || CURRENT || "default";
  }

  function saveSim() {
    try {
      const all = JSON.parse(localStorage.getItem(SIM_STORE_KEY) || "{}");
      all[simStoreId()] = {
        byNode: SIM.byNode,
        toggles: SIM.toggles,
        end: SIM.end,
        at: Date.now(),
      };
      localStorage.setItem(SIM_STORE_KEY, JSON.stringify(all));
    } catch { /* 配额满或隐私模式：不存也不影响当前操作 */ }
  }

  function loadSim() {
    try {
      const all = JSON.parse(localStorage.getItem(SIM_STORE_KEY) || "{}");
      const saved = all[simStoreId()];
      if (!saved || typeof saved !== "object") return;
      SIM.byNode = saved.byNode && typeof saved.byNode === "object" ? saved.byNode : {};
      SIM.toggles = saved.toggles && typeof saved.toggles === "object" ? saved.toggles : {};
      replay();
    } catch { SIM.byNode = {}; }
  }

  function clearSimStore() {
    try {
      const all = JSON.parse(localStorage.getItem(SIM_STORE_KEY) || "{}");
      delete all[simStoreId()];
      localStorage.setItem(SIM_STORE_KEY, JSON.stringify(all));
    } catch { /* ignore */ }
  }

  function jaeEnd() {
    if (!DATA.meta || DATA.meta.id !== "jae") return null;
    if (SIM.flags.has("JaeBetrayed")) return "e_betray";
    if (SIM.flags.has("JaeQ2Solo")) return "e_escaped";
    if (SIM.flags.has("JaePit")) return "e_pit";
    if (SIM.flags.has("JaeQ2Dead")) return "e_true_dead";
    const q2 = SIM.flags.has("JaeQ2_quest");
    // 事业结局硬条件：任务二完成 + 会议三选一；没完成任务二不显示事业结局。
    if (q2 && SIM.flags.has("Jae_ShadowBaron")) return "e_shadow";
    if (q2 && SIM.flags.has("Jae_Protectorate")) return "e_protectorate";
    if (q2 && SIM.flags.has("Jae_Independent")) return "e_independent";
    if (SIM.flags.has("JaeRomanceActive")) {
      if ((SIM.sincerity || 0) >= 3) return "e_true";
      if ((SIM.sincerity || 0) < 2) return "e_normal";
      return null; // 真诚正好 2：两端条件都不满足，停在未定，不借用卡西娅的结局。
    }
    // 任务二没完成、恋爱也没定：对应“政变断头台”的失败条件。
    if (!q2 && !SIM.flags.has("Jae_ShadowBaron") && !SIM.flags.has("Jae_Protectorate")
        && !SIM.flags.has("Jae_Independent")) return "e_exec";
    return null;
  }

  function cassiaEnd() {
    if (SIM.end) return SIM.end;
    if (SIM.flags.has("FinalBetrayal")) return "e_betray";
    if (SIM.flags.has("CassRomanceDinasty") && (SIM.flags.has("ForgeSiegeDone") || SIM.toggles.q2)) return "e_marriage_end";
    if (SIM.flags.has("CassiaRomanceFailed")) return "e_failed";
    if (SIM.insult >= 4) return "e_failed";
    if (SIM.flags.has("night")) {
      if (SIM.amour < 5) return "e_normal";
      const free = SIM.freedom >= Math.max(SIM.hatred, SIM.notme);
      const keys = SIM.flags.has("SpecialPathUnlocked") && SIM.flags.has("LoveTillDeath") && free;
      return keys ? "e_special" : "e_true";
    }
    /* 恋爱已开但没走到初夜：按通用判定收束，不伪造普通结局。 */
    return noRomanceEnd();
  }

  /* 通用规则求值：同一个条件对象里的多个判断按 And 处理 */
  function evalCond(c) {
    if (!c) return true;
    const t = [];
    if (c.flag != null) t.push(SIM.flags.has(c.flag));
    if (c.notFlag != null) t.push(!SIM.flags.has(c.notFlag));
    if (c.anyFlag != null) t.push(c.anyFlag.some((f) => SIM.flags.has(f)));
    if (c.notAnyFlag != null) t.push(!c.notAnyFlag.some((f) => SIM.flags.has(f)));
    if (c.toggle != null) t.push(!!SIM.toggles[c.toggle]);
    if (c.notToggle != null) t.push(!SIM.toggles[c.notToggle]);
    if (c.gte != null) t.push((SIM[c.gte[0]] || 0) >= c.gte[1]);
    if (c.lte != null) t.push((SIM[c.lte[0]] || 0) <= c.lte[1]);
    if (c.gt != null) t.push((SIM[c.gt[0]] || 0) > c.gt[1]);
    if (c.lt != null) t.push((SIM[c.lt[0]] || 0) < c.lt[1]);
    if (c.cmp) {
      const [op, a, b] = c.cmp;
      const A = SIM[a] || 0;
      const B = typeof b === "number" ? b : (SIM[b] || 0);
      t.push(op === ">=" ? A >= B : op === ">" ? A > B : op === "<=" ? A <= B : op === "<" ? A < B : A === B);
    }
    return t.length ? t.every(Boolean) : true;
  }

  function ruleEnd() {
    const rs = ((DATA.sim && DATA.sim.rules) || []).filter((r) => r && typeof r === "object");
    for (const r of rs) {
      if ((r.if || []).every(evalCond)) return r.end;
    }
    return null;
  }

  function kibellahRomanceEnd() {
    if (!DATA.meta || DATA.meta.id !== "kibellah") return null;
    const sync = SIM.sync || 0;
    const taint = SIM.taint || 0;
    // 原生门槛：Cue_0038 要求 Synchronicity >= 3，Answer_5 的 ShowConditions
    // 再要求 KibellahTaint >= 2；两条都满足才会出现「追求完美」并转到 Taint。
    if (SIM.flags.has("KibellahTaintPath")) return (sync >= 3 && taint >= 2) ? "e_r_taint" : "e_r_dist";
    if (SIM.flags.has("KibellahSyncPath")) return sync >= 3 ? "e_r_true" : "e_r_dist";
    // 已经点了恋爱加点但还没走到宫殿约会的最终分叉：先按疏远显示，避免落到主线 Q2 未完成。
    if (sync > 0 || taint > 0) return "e_r_dist";
    return null;
  }

  function kibellahEnd() {
    if (!DATA.meta || DATA.meta.id !== "kibellah") return null;
    const familyDone = SIM.byNode.q2_kill != null || SIM.byNode.q2_spare != null;
    if (!familyDone) return "e_q2fail";
    const fan = SIM.fanatic || 0;
    const dis = SIM.distortion || 0;
    const hum = SIM.humility || 0;
    if (fan + dis + hum <= 0) return null;
    // 与 KibellahQ2 etude 的比较顺序一致：狂信 >= 谦卑 >= 扭曲，平局优先狂信；
    // 扭曲必须严格高于两线；谦卑必须严格高于狂信且不低于扭曲。
    if (fan >= 4 && fan >= hum && fan >= dis) return "e_fanatic";
    if (dis > fan && dis > hum) return "e_chaos";
    if (hum > fan && hum >= dis) return "e_humility";
    if (fan >= hum && fan >= dis) return "e_fanatic";
    return null;
  }

  function resolveEnd() {
    if (state.view === "causal" && DATA.causal) {
      const outcome = causalCurrent();
      return outcome ? outcome.id : null;
    }
    if (!Object.keys(SIM.byNode).length) return null;
    if (DATA.sim && DATA.sim.resolver === "rules") {
      if (SIM.end) return SIM.end;
      return ruleEnd();
    }
    const je = jaeEnd();
    if (je) return je;
    if (DATA.meta && DATA.meta.id === "jae") return null;
    const kre = kibellahRomanceEnd();
    if (kre) return kre;
    const ke = kibellahEnd();
    if (ke) return ke;
    return cassiaEnd();
  }

  /* 非恋爱线：力量的代价没完成 → 家族崩解；
     完成了按 自由 ≥ 憎恨且 ≥ 依赖 → 自由；憎恨严格高于两者 → 铁腕；
     依赖严格高于两者 → 奴仆。 */
  function noRomanceEnd() {
    if (!(SIM.toggles.q2 || SIM.flags.has("ForgeSiegeDone"))) return "e_collapse";
    const f = SIM.freedom || 0, h = SIM.hatred || 0, n = SIM.notme || 0;
    if (f >= h && f >= n) return "e_free";
    if (h > f && h > n) return "e_hatred";
    if (n > f && n > h) return "e_depend";
    return null;
  }

  function onNoRomancePath() {
    return !SIM.end && !SIM.flags.has("night") && !SIM.flags.has("CassiaRomanceFailed")
      && !SIM.flags.has("CassiaRomanceActive") && SIM.insult < 4;
  }

  function bandBreakdown(bandId) {
    const acc = {};
    state.nodes.forEach((node) => {
      if (node.stage !== bandId) return;
      const sel = SIM.byNode[node.id];
      if (sel == null) return;
      selIndices(sel).forEach((idx) => {
        const c = (node.choices || [])[idx];
        if (!c || !c.sim || !c.sim.add) return;
        Object.entries(c.sim.add).forEach(([k, v]) => { acc[k] = (acc[k] || 0) + v; });
      });
    });
    return acc;
  }

  function counterMeta(id) {
    return CNT().find((c) => c.id === id) || { name: id, code: id };
  }

  function bandChipHtml(bandId) {
    const acc = bandBreakdown(bandId);
    const keys = Object.keys(acc).filter((k) => acc[k]);
    if (!keys.length) return "";
    keys.sort((a, b) => acc[b] - acc[a]);
    return keys.map((k) => {
      const m = counterMeta(k);
      return `<span class="bp-one" title="${esc(m.name)} ${esc(m.codeCn || "")} ${acc[k] > 0 ? "+" : ""}${acc[k]}"><em>${esc(m.name)}</em><u>${esc(m.codeCn || "")}</u><b>${acc[k] > 0 ? "+" : ""}${acc[k]}</b></span>`;
    }).join("");
  }

  /* 计数点别名：同一页不同数据可能用 id / code / 中文名写 add。 */
  function counterKeyMatch(k, key) {
    const meta = counterMeta(key);
    const cands = [key, meta.id, meta.code, meta.codeCn, meta.name].filter(Boolean);
    const nk = normTok(k);
    return cands.some((x) => {
      const nx = normTok(x);
      if (!nx) return false;
      return nx === nk || (nx.length >= 4 && nk.length >= 4 && tokMatch(nx, nk));
    });
  }

  function counterChoiceValue(c, key) {
    let total = 0;
    Object.entries((c && c.sim && c.sim.add) || {}).forEach(([k, v]) => {
      if (counterKeyMatch(k, key)) total += Number(v) || 0;
    });
    return total;
  }

  function counterChoiceHas(c, key) {
    return Object.entries((c && c.sim && c.sim.add) || {}).some(
      ([k, v]) => counterKeyMatch(k, key) && Number(v) !== 0
    );
  }

  function counterAutoValue(node, key) {
    let total = 0;
    Object.entries((node && node.auto && node.auto.add) || {}).forEach(([k, v]) => {
      if (counterKeyMatch(k, key)) total += Number(v) || 0;
    });
    return total;
  }

  function counterNodeHit(node, key) {
    if (!node || !key) return false;
    if (counterAutoValue(node, key) !== 0) return true;
    return (node.choices || []).some((c) => counterChoiceHas(c, key));
  }

  /* 一张卡内的对应选择肢：auto 加点会覆盖整张卡；否则逐项看 add。 */
  function counterRowInfo(node, key) {
    const auto = counterAutoValue(node, key);
    const vals = (node.choices || []).map((c) => counterChoiceValue(c, key));
    return { all: auto !== 0, vals };
  }

  function nodeGains(node) {
    const sel = SIM.byNode[node.id];
    if (sel == null || !node) return [];
    const acc = {};
    selIndices(sel).forEach((idx) => {
      const c = (node.choices || [])[idx];
      if (!c || !c.sim || !c.sim.add) return;
      Object.entries(c.sim.add).forEach(([k, v]) => { acc[k] = (acc[k] || 0) + v; });
    });
    return Object.keys(acc).filter((k) => acc[k]).sort((a, b) => acc[b] - acc[a]).map((k) => {
      const m = counterMeta(k);
      return { name: m.name, code: m.codeCn || m.name, n: acc[k] };
    });
  }

  function rawPoints() {
    let n = 0;
    state.nodes.forEach((node) => {
      const sel = SIM.byNode[node.id];
      if (sel == null) return;
      selIndices(sel).forEach((idx) => {
        const c = (node.choices || [])[idx];
        if (c && c.sim && c.sim.add) Object.values(c.sim.add).forEach((v) => { n += v; });
      });
    });
    return n;
  }

  const COUNTER_EN = {
    evidence: "Evidence",
    humility: "Humility", fury: "Fury", fire: "Fire",
    amour: "Courtly Love", insult: "Insult", freedom: "Freedom", hatred: "Hatred", notme: "Dependence",
    closeness: "Closeness", sleep: "Intimacy Flag", corruption: "Corruption", harsh: "Harshness", mercy: "Mercy",
    humanity: "Humanity", effect: "Effectiveness",
    acceptance: "Acceptance", service: "Service", madness: "Madness",
    sincerity: "Sincerity", shadow: "Shadow", indep: "Independence",
    fanatic: "Dogmatic (Fanatic)", distortion: "Heretical (Distortion)", sync: "Synchronicity", taint: "Taint", death: "Death Standoff",
    dom: "Domination", sub: "Submission", asc: "Ascension",
    amarnath: "聚合意识", ego: "终结弥赛亚", loyal: "代码惩戒者",
    impress: "Impression",
    attn_s: "Stella Attention", attn_a: "Aegis Attention", diff: "Romance Difference",
    dog: "Dogmatic", her: "Heretical", ico: "Iconoclast", free: "Spare Stella", kill: "Kill Inclination",
    ul_chapter: "Reunion", ul_loner: "Lone Wolf", ul_wulfen: "Wulfen",
    accord: "Accordance", monkeigh: "Mon-keigh", medit: "Meditation", awaken: "Interrupt",
    warrior: "Warrior Path", damnation: "Damnation Path", patience: "Patience",
  };

  function counterEn(c) {
    if (c.nameEn) return c.nameEn;
    if (c.id === "humility" && String(c.name || "").includes("自由")) return "Humility (Freedom)";
    return COUNTER_EN[c.id] || COUNTER_EN[c.code] || "";
  }

  function paintSim() {
    const bar = $("#simbar");
    if (!bar) return;
    const end = resolveEnd();
    const alias = { e_marriage: ["e_marriage", "e_marriage_end"] };
    const endIds = end ? (alias[end] || [end]) : [];
    const AVEL_END = { e_amarnath: "e_avel_amarnath", e_ego: "e_avel_ego", e_loyal: "e_avel_loyal" };
    if (end && AVEL_END[end]) endIds.push(SIM.flags.has("AvelSaved") ? AVEL_END[end] : "e_avel_dead");
    const TOG = (DATA.sim && DATA.sim.toggles) || [];
    let endLabel = end
      ? END_NAME[end]
      : (Object.keys(SIM.byNode).length && onNoRomancePath() ? ((DATA.sim && DATA.sim.noMatch) || "没有匹配到结局") : null);
    if (end === "e_fanatic" && (SIM.fanatic || 0) < 4) endLabel = "狂信：红黑骑士";

    const cntHtml = CNT().length
      ? `<span class="sim-counters">${CNT().map((c) => {
        const en = (DATA.meta && DATA.meta.hideCounterEnglish) ? "" : counterEn(c);
        return `
        <button type="button" class="sim-counter ${state.focusCounter === c.id ? "focus" : ""} ${(c.threshold != null ? SIM[c.id] >= c.threshold : SIM[c.id] >= (c.id === "insult" ? 3 : c.id === "amour" ? 5 : 99)) ? "full" : ""}" data-cnt="${c.id}" title="点击高亮所有会影响「${esc(c.name)}${en ? " / " + esc(en) : ""}」的卡片；再次点击该项、点击空白处或按 Esc 取消高亮。原始加点 ${c.total != null ? c.total : c.max}，判定阈值 ${c.threshold != null ? c.threshold : "—"}">
          <em class="sim-cn">${esc(c.name)}</em>${en ? ` <i class="sim-en">${esc(en)}</i>` : ""} <b>${SIM[c.id] || 0}</b><i>/${c.total != null ? c.total : (c.max > 0 ? c.max : "–")}</i>
        </button>`;
      }).join("")}</span>`
      : "";
    /* 没有点数计数器时（非恋爱线），可在结算栏按状态平铺 0/1 开关；不折算成点数 */
    const togHtml = DATA.sim && DATA.sim.showToggles && TOG.length
      ? `<span class="sim-flags">${TOG.map((t) => {
        const on = SIM.flags.has(t.code);
        return `<span class="sim-flag${on ? " on" : ""}" title="开关：${esc(t.name)}">${esc(t.name)} <b>${on ? "开" : "未开"}</b></span>`;
      }).join("")}</span>`
      : "";

    bar.innerHTML = `
      <span class="sim-title">结局结算</span>
      ${cntHtml}${togHtml}
      <span class="spacer"></span>
      <span class="sim-end">导向 <b>${endLabel ? esc(endLabel) : "—"}</b></span>`;

    /* 事件委托只绑一次：paintSim() 会重写 innerHTML，逐按钮绑定在真实浏览器里
       容易在 mousedown/up 之间丢节点，表现就是“再点没反应”。 */
    if (!bar.dataset.counterBound) {
      bar.dataset.counterBound = "1";
      bar.addEventListener("click", (e) => {
        const b = e.target && e.target.closest ? e.target.closest(".sim-counter") : null;
        if (!b || !bar.contains(b)) return;
        e.preventDefault();
        e.stopPropagation();
        const id = b.dataset.cnt;
        state.focusCounter = state.focusCounter === id ? null : id;
        paintSim();
        if (!state.focusCounter) {
          state.prereq = null;
          state.prereqId = null;
          document.querySelectorAll("#nodes .node.prereq, #nodes .node.prereq-dim").forEach((e) => {
            e.classList.remove("prereq", "prereq-dim");
          });
          document.querySelectorAll(".nc-row.from-end").forEach((r) => r.classList.remove("from-end"));
        }
        if (state.focusCounter) {
          const cards = [...document.querySelectorAll("#nodes .node.hl")];
          cards.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
          const target = cards[0];
          if (!target) return;
          centerElementOnCanvas(target, "top");
        }
      });
    }
    bar.querySelectorAll(".sim-toggle").forEach((b) => {
      b.addEventListener("click", () => {
        SIM.toggles[b.dataset.tg] = !SIM.toggles[b.dataset.tg];
        paintSim();
        saveSim();
        if (state.selected) {
          const n = state.nodes.find((x) => x.id === state.selected);
          if (n) renderDetail(n);
        }
      });
    });
    const rb = $("#simReset");
    if (rb) rb.onclick = resetSim;

    /* 计数高亮和结局高亮互斥：点计数点时先撤掉结局的前置暗化/选项高亮。 */
    if (state.focusCounter) {
      state.prereq = null;
      state.prereqId = null;
      document.querySelectorAll("#nodes .node.prereq, #nodes .node.prereq-dim").forEach((e) => {
        e.classList.remove("prereq", "prereq-dim");
      });
      document.querySelectorAll(".nc-row.from-end").forEach((r) => r.classList.remove("from-end"));
    }

    const pickedGroups = {};
    state.nodes.forEach((n) => {
      if (n.group && SIM.byNode[n.id] != null) pickedGroups[n.group] = true;
    });
    const isConflicted = (node) => {
      if (!node) return false;
      if (node.group && pickedGroups[node.group] && SIM.byNode[node.id] == null) return true;
      return false;
    };

    state.els.forEach((e, id) => {
      const node = state.nodes.find((n) => n.id === id);
      e.classList.toggle("is-end", endIds.includes(id));
      const sel = SIM.byNode[id];
      const done = sel != null;
      e.classList.toggle("picked", done);
      e.classList.toggle("done", done);
      const cf = isConflicted(node) && !done;
      e.classList.toggle("conflict", cf);
      if (cf) e.title = "互斥：这一条已经走不到了"; else e.removeAttribute("title");
      const gains = done ? nodeGains(node) : [];
      let g = e.querySelector(".gain");
      if (!gains.length) {
        if (g) g.remove();
      } else {
        if (!g) { g = document.createElement("div"); g.className = "gain"; e.appendChild(g); }
        g.innerHTML = gains.map((x) => `<span class="g1"><em>${esc(x.name)}</em><u>${esc(x.code)}</u><b>${x.n > 0 ? "+" : ""}${x.n}</b></span>`).join("");
      }
      if (node && node.variants) {
        let v = e.querySelector(".var-chip");
        if (v) v.remove();
      }
      const focusHit = !!(state.focusCounter && node && counterNodeHit(node, state.focusCounter));
      e.classList.toggle("hl", focusHit);
      e.classList.toggle("dim-src", !!(state.focusCounter && node && !focusHit));
    });
    /* 点底部计数点时，卡片只亮还不够：把真正加这一项的选项行点亮，同卡其他选项压暗。 */
    document.querySelectorAll(".nc-row.cnt-hit, .nc-row.cnt-dim").forEach((r) => {
      r.classList.remove("cnt-hit", "cnt-dim");
    });
    if (state.focusCounter) {
      document.querySelectorAll("#nodes .node").forEach((e) => {
        const node = state.nodes.find((n) => n.id === e.dataset.id);
        if (!node || !counterNodeHit(node, state.focusCounter)) return;
        const info = counterRowInfo(node, state.focusCounter);
        e.querySelectorAll(".nc-row").forEach((row) => {
          const idx = Number(row.dataset.idx);
          const hit = info.all || !!(info.vals[idx] !== 0);
          row.classList.toggle("cnt-hit", hit);
          row.classList.toggle("cnt-dim", !hit);
        });
      });
    }
    document.querySelectorAll("#links > path").forEach((p) => {
      p.classList.toggle("warm", SIM.byNode[p.dataset.a] != null);
    });
    document.querySelectorAll(".b-pts, .band-pts").forEach((el) => {
      const html = bandChipHtml(el.dataset.band);
      el.innerHTML = html;
      el.classList.toggle("on", !!html);
    });
    document.querySelectorAll(".b-done").forEach((el) => {
      const all = state.nodes.filter((x) => x.stage === el.dataset.band);
      const got = all.filter((x) => SIM.byNode[x.id] != null).length;
      el.textContent = got ? `已选 ${got}/${all.length}` : `0/${all.length}`;
      el.classList.toggle("on", got > 0);
    });
  }

  /* ------------------------------------------------------------ 选择与详情 */
  /* 点结局卡时向上收集所有前置卡：沿反向连线做一次 BFS，跳过虚线触发关系 */
  function ancestorsOf(id) {
    const parents = new Map();
    state.links.forEach((l) => {
      if (l[2] === "trig") return;
      String(l[1] || "").split(" ").filter(Boolean).forEach((b) => {
        if (!parents.has(b)) parents.set(b, []);
        parents.get(b).push(l[0]);
      });
    });
    const seen = new Set();
    const queue = [id];
    while (queue.length) {
      const cur = queue.pop();
      (parents.get(cur) || []).forEach((p) => {
        if (p !== id && !seen.has(p)) { seen.add(p); queue.push(p); }
      });
    }
    return seen;
  }

  /* 结局前置：
     1) 数据里写了 requires 的，直接用（只列真正决定它的卡）；
     2) 否则沿反向连线回溯，但只保留「有选项的抉择卡」——主线上的纯叙述卡不算前置；
        回溯结果里一张抉择卡都没有时（纯失败/收尾结局）退回整链。 */
  function prereqOf(id) {
    const node = state.nodes.find((n) => n.id === id) || {};
    if (Array.isArray(node.requires)) {
      const req = node.requires.filter((x) => state.els.has(x));
      if (req.length) return new Set(req);
    }
    const anc = ancestorsOf(id);
    const decisions = new Set();
    anc.forEach((x) => {
      const n = state.nodes.find((m) => m.id === x);
      if (n && (n.choices || []).length) decisions.add(x);
    });
    return decisions.size ? decisions : anc;
  }

  let END_HITS = [];
  function paintPrereq() {
    let set = state.prereq;
    let pid = state.prereqId;
    const sel = (state.nodes || []).find((n) => n.id === state.selected);
    /* 点结局：按反查到的选项所在卡片自动聚焦；结局卡自身不点亮、也不压暗 */
    if (sel && sel.stage === "end" && sel.id !== "e_start") {
      pid = sel.id;
      let cards = (sel.focus && sel.focus.cards) || [];
      if (!cards.length) cards = [...new Set(END_HITS.map((h) => h.nodeId))];
      if (cards.length) set = new Set(cards);
    }
    const endActive = !!(sel && sel.stage === "end" && sel.id !== "e_start");
    state.els.forEach((e, id) => {
      const node = state.nodes.find((n) => n.id === id);
      const choiceCard = !!(node && node.choices && node.choices.length);
      const dim = endActive
        ? (id !== pid && !choiceCard)
        : !!(set && !set.has(id) && id !== pid);
      e.classList.toggle("prereq", !!(set && set.has(id)));
      e.classList.toggle("prereq-dim", dim);
    });
    document.querySelectorAll("#links > path").forEach((p) => {
      const a = p.dataset.a;
      const bs = String(p.dataset.b || "").split(" ").filter(Boolean);
      const on = !!set && bs.length && (set.has(a) || a === pid)
        && bs.every((b) => set.has(b) || b === pid);
      p.classList.toggle("pre", on);
    });
  }

  /* -------------------------------------------------- 结局 → 选项 反向高亮
     点结局卡时，不亮卡片，而是把这个结局的判定条件（cond / when 里的 flag、
     计数器、开关）反查回具体选项行，直接在内嵌选项上点亮。 */
  function normTok(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, "");
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return Math.max(m, n);
    let prev = [];
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  /* 容错比较：拼写差一两个字母也算同一个（Ascension ≈ Ascention） */
  function tokMatch(a, b) {
    const x = normTok(a), y = normTok(b);
    if (!x || !y) return false;
    if (x === y) return true;
    if (Math.min(x.length, y.length) < 4) return false;
    if (Math.abs(x.length - y.length) > 2) return false;
    return lev(x, y) <= 2;
  }

  function endTokens(node) {
    const out = new Set();
    const push = (t) => {
      const v = String(t || "").trim();
      if (v.length >= 4) out.add(v);
    };
    (node.cond || []).forEach(push);
    [node.when, node.titleFull, node.summary].forEach((txt) => {
      String(txt || "").replace(/（[^）]*）/g, (m) => { push(m.slice(1, -1)); return ""; });
      (String(txt || "").match(/[A-Za-z][A-Za-z0-9_]{4,}/g) || []).forEach(push);
    });
    /* 结构化规则（部分队友的 sim.rules 是对象数组） */
    const rules = (DATA.sim && DATA.sim.rules) || [];
    if (Array.isArray(rules)) {
      rules.forEach((r) => {
        if (!r || typeof r !== "object" || r.end !== node.id) return;
        (r.if || []).forEach((c) => {
          if (c.flag) push(c.flag);
          (c.anyFlag || []).forEach(push);
          (c.allFlag || []).forEach(push);
        });
      });
    }
    const counters = (DATA.sim && DATA.sim.counters) || [];
    const toggles = (DATA.sim && DATA.sim.toggles) || [];
    const lines = (Array.isArray(rules) ? rules : []).filter((r) => typeof r === "string");
    /* 中文条件里的计数器名（「爱情 ≥ 5」→ 宫廷爱情/AmourCourtois） */
    const zhParts = (s) => String(s || "").split(/[^一-龥]+/).filter((p) => p.length >= 2);
    for (let pass = 0; pass < 3; pass++) {
      const snap = [...out];
      snap.forEach((t) => {
        zhParts(t).forEach((part) => {
          counters.concat(toggles).forEach((c) => {
            const nm = String(c.name || "");
            if (nm.length >= 2 && nm.indexOf(part) >= 0) out.add(c.code || c.name);
          });
        });
      });
    }
    /* 只保留“确实是判定量”的 token：计数器/开关的码，或某个选项真的会设的 flag。
       角色名、Cue 编号、纯描述文字一律丢掉，避免把结局误连到一堆无关选项。 */
    const flagSet = new Set();
    state.nodes.forEach((n) => (n.choices || []).forEach((c) => {
      (c.sim && c.sim.set || []).forEach((v) => flagSet.add(v));
    }));
    const keep = new Set();
    out.forEach((t) => {
      const onQty = counters.concat(toggles).some((c) => tokMatch(t, c.code) || tokMatch(t, c.name) || t === c.code || t === c.id);
      const onFlag = [...flagSet].some((v) => tokMatch(t, v) || t === v);
      if (onQty || onFlag) keep.add(t);
    });
    /* 兜底：文字规则里点名的计数器（仅当该行只提到一个计数器时采纳，
       这样「1–4 → Normal」能落回 Ascention，而「…Marazhai」这种角色名行不会乱连） */
    if (!keep.size) {
      lines.forEach((line) => {
        const touched = [...out].some((t) => String(t).length >= 4 && line.indexOf(String(t)) >= 0);
        if (!touched) return;
        const hitC = counters.filter((c) => (c.code && line.indexOf(c.code) >= 0) || (c.name && line.indexOf(c.name) >= 0));
        if (hitC.length === 1) keep.add(hitC[0].code || hitC[0].name);
      });
    }
    return keep;
  }

  function lcsLen(a, b) {
    const x = String(a || "").replace(/\s+/g, "");
    const y = String(b || "").replace(/\s+/g, "");
    if (!x || !y) return 0;
    let prev = new Array(y.length + 1).fill(0);
    let best = 0;
    for (let i = 1; i <= x.length; i++) {
      const cur = new Array(y.length + 1).fill(0);
      for (let j = 1; j <= y.length; j++) {
        if (x[i - 1] === y[j - 1]) {
          cur[j] = prev[j - 1] + 1;
          if (cur[j] > best) best = cur[j];
        }
      }
      prev = cur;
    }
    return best;
  }

  function endConditionClauses(node) {
    const raw = String((node && node.when) || "");
    return raw.split(/[+＋、；;。\n]+/).map((x) => x.replace(/（[^）]*）/g, "").trim()).filter((x) => x.length >= 4);
  }

  function genericEndClause(cl) {
    if (/扶他上位|摧毁阴谋团|匕首|审判庭|献祭|同眠|求婚|阴影男爵|保护领|独立商人/.test(cl)) return false;
    const compact = cl.replace(/[\s。；]/g, "");
    if (/^任务[一二三四五0-9]*完成$/.test(compact) || /^任务[一二三四五0-9]*未完成$/.test(compact)) return true;
    return /未最终背叛|非最终背叛|未最终混沌|非最终混沌|在队|恋爱完成|恋爱线完成/.test(cl);
  }

  /* 结局条件里的中文动作（如「扶他上位」「把匕首藏进袖子」）反查到选项后果。
     这是 focus/requires 缺失时的兜底；只接受 4 字以上的最长公共片段，避免把
     “玛拉斋在队”“未最终背叛”这类通用条件误连到所有卡片。 */
  function endTextHits(endId) {
    const node = state.nodes.find((n) => n.id === endId);
    if (!node) return [];
    const clauses = endConditionClauses(node).filter((cl) => !genericEndClause(cl));
    if (!clauses.length) return [];
    const rows = [];
    state.nodes.forEach((n) => {
      (n.choices || []).forEach((c, idx) => {
        const hay = [c.effect, c.short, c.label, c.text].filter(Boolean).join(" ");
        if (hay) rows.push({ nodeId: n.id, idx, hay });
      });
    });
    /* 罕见三字串兜底：只认在全部选项里出现 ≤2 次的专名/动作，避免「斯特拉」这种
       高频人名把整页选项都点亮。 */
    const grams = new Set();
    clauses.forEach((cl) => {
      for (let i = 0; i + 3 <= cl.length; i++) {
        const g = cl.slice(i, i + 3);
        if (/^[\u4e00-\u9fa5A-Za-z]{3}$/.test(g)) grams.add(g);
      }
    });
    const freq = new Map();
    grams.forEach((g) => {
      let n = 0;
      rows.forEach((r) => { if (r.hay.indexOf(g) >= 0) n++; });
      freq.set(g, n);
    });
    const rare = (hay) => [...grams].some((g) => freq.get(g) <= 2 && hay.indexOf(g) >= 0);
    return rows.filter((r) => {
      const quoteHit = clauses.some((cl) => {
        const terms = [...String(cl).matchAll(/[「“"]([^」”"]+)[」”"]/g)].map((m) => m[1]);
        return terms.some((t) => t && r.hay.indexOf(t) >= 0);
      });
      return quoteHit || clauses.some((cl) => lcsLen(cl, r.hay) >= 4) || rare(r.hay);
    }).map((r) => ({ nodeId: r.nodeId, idx: r.idx }));
  }

  function endCounterKeys(node) {
    const text = [node && node.when, node && node.title, node && node.titleFull,
      ...(Array.isArray(node && node.cond) ? node.cond : []),
      ...(Array.isArray(node && node.requires) ? node.requires : [])].filter(Boolean).join("；").toLowerCase();
    const keys = new Set();
    text.split(/[；;。\n]+/).forEach((cl) => {
      if (!/[≥≤<>]|\d|计数|阈值|高于|低于|大于|小于|最高|最低|优先|不低于|不高于|最多|最少/.test(cl)) return;
      let best = null;
      let bestPos = Infinity;
      CNT().forEach((c) => {
        const aliases = [c.id, c.code, c.codeCn, c.name, ...String(c.name || "").split(/[（）()]/)]
          .filter(Boolean).map((k) => String(k).toLowerCase());
        aliases.forEach((a) => {
          const pos = cl.indexOf(a);
          if (pos >= 0 && pos < bestPos) { best = c.id; bestPos = pos; }
        });
      });
      if (best) keys.add(best);
    });
    return [...keys];
  }

  function endChoiceHits(endId) {
    const node = state.nodes.find((n) => n.id === endId);
    if (!node) return [];
    const tokens = endTokens(node);
    window.__endTokens = [...tokens];
    const hits = [];
    const counterKeys = endCounterKeys(node);
    state.nodes.forEach((n) => {
      (n.choices || []).forEach((c, idx) => {
        if (counterKeys.some((key) => counterChoiceHas(c, key))) hits.push({ nodeId: n.id, idx });
      });
    });
    if (!tokens.size) return hits;
    const counters = (DATA.sim && DATA.sim.counters) || [];
    const toggles = (DATA.sim && DATA.sim.toggles) || [];
    const byKey = (k) => counters.concat(toggles).find(
      (c) => c.id === k || c.code === k || c.name === k
        || String(c.code).toLowerCase() === String(k).toLowerCase());
    state.nodes.forEach((n) => {
      (n.choices || []).forEach((c, idx) => {
        const sim = c.sim || {};
        let hit = false;
        (sim.set || []).some((v) => {
          const meta = byKey(v);
          return [...tokens].some((t) => tokMatch(t, v) || (meta && tokMatch(t, meta.code || meta.name)));
        }) && (hit = true);
        if (!hit) {
          Object.keys(sim.add || {}).some((k) => {
            const meta = byKey(k);
            if (!meta) return false;
            return [...tokens].some((t) => tokMatch(t, meta.code || meta.name) || tokMatch(t, meta.id));
          }) && (hit = true);
        }
        if (!hit) {
          const eff = String(c.effect || "");
          hit = [...tokens].some((t) => normTok(t).length >= 5 && eff.toLowerCase().indexOf(String(t).toLowerCase()) >= 0);
        }
        if (hit) hits.push({ nodeId: n.id, idx });
      });
    });
    return hits;
  }

  function paintEndHits(endId) {
    document.querySelectorAll("#nodes .nc-row.from-end").forEach((r) => r.classList.remove("from-end"));
    END_HITS = [];
    if (endId) {
      const node = state.nodes.find((n) => n.id === endId);
      const seen = new Set();
      const add = (nodeId, idx) => {
        const k = nodeId + ":" + idx;
        if (seen.has(k)) return;
        seen.add(k);
        END_HITS.push({ nodeId, idx });
      };
      endChoiceHits(endId).forEach((h) => add(h.nodeId, h.idx));
      endTextHits(endId).forEach((h) => add(h.nodeId, h.idx));
      const focusRows = (node && node.focus && node.focus.rows) || [];
      focusRows.forEach((r) => add(r.card, r.idx));
      /* 有些页只写了 focus.cards、没写 rows：把这些卡里的可选行全部点亮。 */
      if (!END_HITS.length) {
        ((node && node.focus && node.focus.cards) || []).forEach((cardId) => {
          const n = state.nodes.find((x) => x.id === cardId);
          (n && n.choices || []).forEach((c, idx) => add(cardId, idx));
        });
      }
    }
    END_HITS.forEach(({ nodeId, idx }) => {
      const row = document.querySelector(`#nodes .node[data-id="${nodeId}"] .nc-row[data-idx="${idx}"]`);
      if (row) row.classList.add("from-end");
    });
  }

  /* 结局聚焦：某些结局在数据里写了 focus:{cards:[...], rows:[{card,idx}]}，
     点它时把这些卡片连同卡内选项一起点亮，其余卡片压暗。 */
  function paintEndFocus(node) {
    const f = node && node.stage === "end" && node.id !== "e_start" ? node.focus : null;
    if (!f || !(f.cards || []).length) return;
    const set = new Set(f.cards);
    state.els.forEach((e, id) => {
      const n = state.nodes.find((x) => x.id === id);
      const choiceCard = !!(n && n.choices && n.choices.length);
      e.classList.toggle("prereq", set.has(id));
      e.classList.toggle("prereq-dim", !set.has(id) && id !== node.id && !choiceCard);
    });
    document.querySelectorAll("#links > path").forEach((p) => {
      const a = p.dataset.a;
      const bs = String(p.dataset.b || "").split(" ").filter(Boolean);
      const on = (set.has(a) || a === node.id) && bs.some((b) => set.has(b) || b === node.id);
      p.classList.toggle("pre", on);
    });
    (f.rows || []).forEach((r) => {
      const row = document.querySelector(`#nodes .node[data-id="${r.card}"] .nc-row[data-idx="${r.idx}"]`);
      if (row) row.classList.add("from-end");
    });
  }

  function select(id, fromClick, keepPrereq) {
    state.selected = id;
    const node0 = state.nodes.find((n) => n.id === id) || {};
    const isEnd = node0.stage === "end" && id !== "e_start";
    if (isEnd && state.focusCounter) {
      state.focusCounter = null;
      state.prereq = null;
      state.prereqId = null;
      document.querySelectorAll("#nodes .node.hl, #nodes .node.dim-src").forEach((e) => {
        e.classList.remove("hl", "dim-src");
      });
      document.querySelectorAll(".nc-row.cnt-hit, .nc-row.cnt-dim").forEach((r) => {
        r.classList.remove("cnt-hit", "cnt-dim");
      });
      paintSim();
    }
    if (isEnd) {
      state.els.forEach((e) => e.classList.remove("selected"));
    } else {
      state.els.forEach((e, nid) => e.classList.toggle("selected", nid === id));
    }
    const node = state.nodes.find((n) => n.id === id);
    if (!node) return;
    if (isEnd) {
      state.prereq = null;
      state.prereqId = null;
    } else if (!keepPrereq) {
      if (String(node.kind).startsWith("out-")) {
        state.prereq = prereqOf(id);
        state.prereqId = id;
      } else {
        state.prereq = null;
        state.prereqId = null;
      }
    }
    paintEndHits(isEnd ? id : null);
    paintPrereq();
    if (isEnd) paintEndFocus(node);
    renderDetail(node);
    if (fromClick) history.replaceState(null, "", "#node=" + encodeURIComponent(id));
    document.querySelectorAll("#links > path").forEach((p) => {
      const hit = p.dataset.a === id || (p.dataset.b || "").split(" ").includes(id);
      p.classList.toggle("hi", hit);
    });
  }

  /* 跨队友跳转：节点上写 xref:{comp,node,label}，点了先切队友再定位到那张卡 */
  let PENDING_JUMP = null;

  function compLabel(id) {
    const c = (window.ROMANCE_INDEX || []).find((x) => x.id === id);
    return c ? c.name : id;
  }

  function xrefHtml(node) {
    const x = node && node.xref;
    if (!x) return "";
    if (x.href) {
      return `<div class="d-sec-title">跳转</div>
        <a class="xref-btn" href="${esc(x.href)}">
          <span>${esc(x.label || "在装备图鉴里查看")}</span><b>图鉴 →</b>
        </a>`;
    }
    if (!x.comp) return "";
    const label = x.label || ("跳到 " + compLabel(x.comp));
    return `<div class="d-sec-title">跨队友跳转</div>
      <button type="button" class="xref-btn" data-comp="${esc(x.comp)}" data-node="${esc(x.node || "")}">
        <span>${esc(label)}</span><b>${esc(compLabel(x.comp))} →</b>
      </button>`;
  }

  function bindXref(pane) {
    pane.querySelectorAll(".xref-btn").forEach((b) => {
      b.addEventListener("click", () => jumpToCompanion(b.dataset.comp, b.dataset.node));
    });
  }

  function focusNode(id) {
    select(id, true);
    const e = state.els.get(id);
    if (e) centerElementOnCanvas(e);
  }

  function jumpToCompanion(comp, nodeId) {
    if (!comp || !nodeId) return;
    if (comp === CURRENT) {
      if (state.view !== "flow") setView("flow");
      setTimeout(() => focusNode(nodeId), 60);
      return;
    }
    PENDING_JUMP = { comp, node: nodeId };
    switchCompanion(comp);
  }

  function renderDetail(node) {
    const pane = $("#detail");
    const simRule = (DATA.sim && DATA.sim.rules) || [];
    const dkey = (field) => `romance.${CURRENT}.${node.id}.${field}`;
    const sourceBlock = (DATA.meta && DATA.meta.nonRomance) ? "" : `<div class="d-sec-title">数据来源</div>
        <div class="d-src" data-text-key="${dkey("source")}">${esc(node.source || "—")}</div>`;

    const showCount = !(DATA.meta && DATA.meta.nonRomance);
    if (node.guideData) {
      const g = node.guideData;
      const choiceLabel = g.choiceLabel || "关键选择";
      const steps = (g.steps || []).length
        ? `<div class="qlist">${g.steps.map((s) => `<span>${esc(s)}</span>`).join("")}</div>` : "";
      const choices = (g.choices || []).length
        ? `<table class="choices guide-choices">
            <thead><tr><th style="width:58%">选项</th><th>结果</th>${showCount ? '<th style="width:64px">累计</th>' : ""}</tr></thead>
            <tbody>${g.choices.map((c) => `<tr class="choice ${c.type === "bad" ? "bad" : "good"}">
              <td>${esc(c.text)}</td><td class="eff">${esc(c.effect || "未记录结果")}</td>${showCount ? `<td class="cnt">${esc(c.count || "")}</td>` : ""}
            </tr>`).join("")}</tbody>
          </table>`
        : `<div class="d-hint">本步没有分支选项，按「推进」把目标做完即可。</div>`;
      pane.innerHTML = `
        <div class="d-head">
          <div class="d-stage">攻略 · ${esc(node.chapter || "")}</div>
          <h2 class="d-title" data-text-key="${dkey("title")}">${esc(node.titleFull || node.title)}</h2>
          <div class="d-meta">
            <b>目标</b><span data-text-key="${dkey("target")}">${esc(g.goal || "—")}</span>
            <b>位置</b><span data-text-key="${dkey("place")}">${esc(node.where || "—")}</span>
          </div>
        </div>
        ${g.steps && g.steps.length ? `<div class="d-sec-title">推进</div>${steps}` : ""}
        <div class="d-sec-title">${esc(choiceLabel)}</div>
        ${choices}
        <div class="d-sec-title">结果</div>
        <p class="d-summary" data-text-key="${dkey("result")}">${esc(g.result || "—")}</p>
        ${g.warning ? `<div class="d-note">${esc(g.warning)}</div>` : ""}
        ${sourceBlock}`;
      return;
    }

    if (node.kind === "main" || node.quests) {
      pane.innerHTML = `
        <div class="d-head">
          <div class="d-stage">${DATA.meta && DATA.meta.nonRomance ? "非队友任务" : "队友任务"} · ${esc(STAGE_NAME[node.stage] || "")}</div>
          <h2 class="d-title" data-text-key="${dkey("title")}">${esc(node.titleFull || node.title)}</h2>
          <div class="d-meta">
            <b>目标</b><span data-text-key="${dkey("target")}">${node.quests && node.quests.length ? node.quests.length + " 个" : "无分步目标"}</span>
            <b>地点</b><span data-text-key="${dkey("place")}">${esc(cn(node.where) || "—")}</span>
          </div>
        </div>
        <p class="d-summary" data-text-key="${dkey("summary")}">${esc(cn(node.summary))}</p>
        ${node.note ? `<p class="d-note" data-text-key="${dkey("note")}">${esc(node.note)}</p>` : ""}
        <div class="d-sec-title">${DATA.meta && DATA.meta.nonRomance ? "与结局的接口" : "与感情线的接口"}</div>
        <p class="d-summary" data-text-key="${dkey("gate")}" style="margin:0 0 12px;color:#dccf9f">${esc(node.gate || "")}</p>
        ${(node.quests || []).length ? `<div class="d-sec-title">任务目标</div>
        <div class="qlist">${(node.quests || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        ${xrefHtml(node)}
        ${sourceBlock}`;
      bindXref(pane);
      return;
    }

    const rows = node.choices || [];
    let lastGroup = null;
    const bodyRows = rows.map((c, i) => {
      const on = choiceOn(node, i);
      const group = c.group || "";
      const head = group && group !== lastGroup
        ? `<tr class="qrow"><td colspan="${showCount ? 3 : 2}">${esc(group)}</td></tr>`
        : "";
      lastGroup = group;
      return head + `<tr class="choice ${c.type === "bad" ? "bad" : "good"} ${on ? "on" : ""}" data-idx="${i}">
              <td>${esc(c.text)}${on ? '<span class="tick">已选</span>' : ""}</td>
              <td class="eff">${esc(cn(c.effect) || "—")}</td>
              ${showCount ? `<td class="cnt">${esc(c.count || "")}</td>` : ""}
            </tr>`;
    }).join("");
    const choiceHtml = rows.length
      ? `<table class="choices">
          <thead><tr><th style="width:58%">选项</th><th>结果</th>${showCount ? '<th style="width:64px">累计</th>' : ""}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>`
      : "";

    const tags = (node.tags || []).length
      ? `<div class="chips">${node.tags.map(tagChip).join("")}</div>`
      : "";
    const tagsSection = tags ? `<div class="d-sec-title">相关标记</div>${tags}` : "";
    const choiceSection = rows.length ? `<div class="d-sec-title">选项与代价</div>${choiceHtml}` : "";

    const epi = EPI_MAP[node.id];
    let epiHtml = "";
    if (epi) {
      const [page, idx] = epi;
      const cues = (DATA.epilogues || {})[page] || [];
      const cue = cues[Math.min(idx, cues.length - 1)];
      if (cue) {
        epiHtml = `<div class="d-sec-title">尾声原文</div>
          <details class="epi" open><summary>${esc(cue.label || "尾声")}</summary>
          <div class="epi-body">${esc(cue.text)}</div></details>`;
      }
    }

    const endInfo = END_NAME[node.id] && !node.condText
      ? `<div class="d-sec-title">判定条件</div><p class="d-summary" data-text-key="${dkey("endcond")}" style="margin:0 0 10px">${esc(cn(node.when))}</p>`
      : "";
    const condDetail = node.condText
      ? `<div class="d-sec-title">进入条件</div><div class="d-cond">${esc(node.condText)}</div>`
      : "";

    const preIds = state.prereq ? [...state.prereq].filter((id) => state.els.has(id)) : [];
    preIds.sort((a, b) => {
      const A = state.nodes.find((n) => n.id === a) || {};
      const B = state.nodes.find((n) => n.id === b) || {};
      return (A.y || 0) - (B.y || 0) || (A.x || 0) - (B.x || 0);
    });
    const preHtml = preIds.length
      ? `<div class="d-sec-title">前置抉择 · ${preIds.length} 张</div>
         <div class="prereq-list">${preIds.map((id) => {
           const n = state.nodes.find((x) => x.id === id);
           return `<button type="button" class="pre-chip" data-pre="${esc(id)}">${esc((n && (n.short || n.title)) || id)}</button>`;
         }).join("")}</div>
         <div class="d-hint">只列这条线里真正决定结局的抉择卡；每行选一边，底部的结算栏会实时算出导向。图上的粉色高亮就是它们。</div>`
      : "";

    const q2Html = ["e_collapse", "e_free", "e_hatred", "e_depend"].includes(node.id)
      ? `<div class="d-sec-title">模拟开关</div>
         <button type="button" class="detail-toggle ${SIM.toggles.q2 ? "on" : ""}" id="q2Toggle">
           <span>力量的代价已完成</span><b>${SIM.toggles.q2 ? "已开" : "未开"}</b>
         </button>
         <div class="d-src" style="margin-top:6px">NavigatorQ2_quest · 没完成只走「家族崩解」，完成才进自由 / 憎恨 / 依赖三段。</div>`
      : "";

    const varHtml = (node.variants && node.variants.length)
      ? `<div class="d-sec-title">收束</div><div class="vars">${node.variants.map((v) => {
          const on = v.if ? evalCond(v.if) : false;
          return `
          <div class="var ${on ? "on" : ""}"><div class="v-head"><b>${esc(v.name)}</b><span class="chip" title="${esc(v.name)}">${esc(v.codeCn || v.name || "分支")}</span>${on ? '<span class="v-now">当前</span>' : ""}</div>
          <div class="v-cond">${esc(cn(v.cond))}</div><p>${esc(v.text)}</p></div>`;
        }).join("")}</div>`
      : "";

    const metaBits = [];
    if (cn(node.when) && node.kind !== "section") {
      metaBits.push(`<b>触发</b><span data-text-key="${dkey("when")}">${esc(cn(node.when))}</span>`);
    }
    if (node.where) {
      metaBits.push(`<b>地点</b><span data-text-key="${dkey("where")}">${esc(node.where)}</span>`);
    }
    const metaHtml = metaBits.length ? `<div class="d-meta">${metaBits.join("")}</div>` : "";

    pane.innerHTML = `
      <div class="d-head">
        <div class="d-stage">${/^out-/.test(String(node.kind || "")) ? "结局" : `${esc(KIND_META[node.kind] ? KIND_META[node.kind].label : "")} · ${esc(((DATA.meta && DATA.meta.nonRomance) ? node.chapter : "") || STAGE_NAME[node.stage] || "")}`}</div>
        <h2 class="d-title" data-text-key="${dkey("title")}">${esc(node.titleFull || node.title)}</h2>
        ${metaHtml}
      </div>
      ${condDetail}
      ${node.stage === "end" && (node.desc || epiHtml) ? "" : `<p class="d-summary" data-text-key="${dkey("summary")}">${esc(node.summary || "")}</p>`}
      ${node.stage === "end" && node.desc && !epiHtml ? `<div class="d-sec-title">结局全文</div><p class="d-summary d-full">${esc(node.desc)}</p>` : ""}
      ${node.stage !== "end" && node.desc && node.desc !== node.summary && !epiHtml ? `<div class="d-sec-title">详情</div><p class="d-summary">${esc(node.desc)}</p>` : ""}
      ${(node.detail && node.detail !== node.summary && node.detail !== node.desc) ? `<div class="d-sec-title">详情</div><p class="d-summary">${esc(node.detail)}</p>` : ""}
      ${node.note ? `<p class="d-note" data-text-key="${dkey("note")}">${esc(node.note)}</p>` : ""}
      ${node.quote ? `<p class="d-quote" data-text-key="${dkey("quote")}">${esc(cn(node.quote))}</p>` : ""}
      ${preHtml}
      ${endInfo}
      ${varHtml}
      ${q2Html}
      ${xrefHtml(node)}
      ${choiceSection}
      ${tagsSection}
      ${sourceBlock}
      ${epiHtml}`;

    pane.querySelectorAll("tr.choice").forEach((tr) => {
      tr.addEventListener("click", () => {
        const idx = Number(tr.dataset.idx);
        clearPrereqHighlights();
        pick(node.id, idx);
        if (choiceOn(node, idx)) flashChoiceLink((node.choices || [])[idx]);
      });
    });
    pane.querySelectorAll(".pre-chip").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.pre;
        select(id, true, true);
        const e = state.els.get(id);
        if (e) centerElementOnCanvas(e);
      });
    });
    const qt = $("#q2Toggle");
    if (qt) qt.onclick = () => { SIM.toggles.q2 = !SIM.toggles.q2; paintSim(); saveSim(); renderDetail(node); };
    bindXref(pane);
  }

  /* ------------------------------------------------------------ 筛选与搜索 */
  function matches(node) {
    const flow = state.view === "flow";
    if (flow && state.lane !== "all" && node.lane !== state.lane) return false;
    if (flow && state.stages.size && !state.stages.has(node.stage)) return false;
    if (state.kinds.size && !state.kinds.has(node.kind)) return false;
    if (state.mainOnly && !["start", "step", "branch", "guide"].includes(node.kind)) return false;
    if (state.query) {
      const hay = [
        node.title, node.titleFull, node.when, node.where, node.summary, node.source, node.quote,
        node.condText,
        ...(node.cond || []), ...(node.tags || []),
        ...(node.choices || []).map((c) => `${c.text} ${c.effect} ${c.count}`),
        node.guideData ? [node.guideData.goal, node.guideData.where, ...(node.guideData.steps || []), ...(node.guideData.choices || []).map((c) => `${c.text} ${c.effect}`), node.guideData.result, node.guideData.warning].filter(Boolean).join(" ") : "",
      ].join(" ").toLowerCase();
      if (!hay.includes(state.query)) return false;
    }
    return true;
  }

  function applyFilters() {
    if (state.view === "causal") {
      applyCausalSearch();
      return;
    }
    state.els.forEach((elem, id) => {
      const node = state.nodes.find((n) => n.id === id);
      const ok = node && matches(node);
      elem.classList.toggle("dim", !ok);
      elem.classList.toggle("hit", !!state.query && ok);
    });
    const keep = new Set(state.nodes.filter(matches).map((n) => n.id));
    document.querySelectorAll("#links > path").forEach((p) => {
      const ids = [p.dataset.a, ...(p.dataset.b || "").split(" ")].filter(Boolean);
      const ok = ids.length > 0 && ids.every((id) => keep.has(id));
      p.style.opacity = ok ? "" : "0.1";
    });
  }

  function buildFilters() {
    const stageBox = $("#stageFilters");
    const kindBoxSrc = $("#kindFilters");
    if (stageBox) stageBox.innerHTML = "";
    if (kindBoxSrc) kindBoxSrc.innerHTML = "";
    (DATA.bands || DATA.stages || []).forEach((s) => {
      const count = (DATA.nodes || []).filter((n) => n.stage === s.id).length;
      if (!count) return;
      const label = s.sub ? `${s.name} · ${s.sub}` : s.name;
      const row = el("label", "check-row",
        `<input type="checkbox" value="${esc(s.id)}"><span>${esc(label)}</span><span class="band-pts" data-band="${esc(s.id)}"></span><span class="num">${count}</span>`);
      row.querySelector("input").checked = state.stages.has(s.id);
      row.querySelector("input").addEventListener("change", (e) => {
        e.target.checked ? state.stages.add(s.id) : state.stages.delete(s.id);
        applyFilters();
      });
      stageBox.appendChild(row);
    });

    const kinds = [...new Set((DATA.nodes || []).map((n) => n.kind))];
    const kindBox = kindBoxSrc;
    kinds.forEach((k) => {
      const meta = KIND_META[k] || KIND_META.step;
      const count = (DATA.nodes || []).filter((n) => n.kind === k).length;
      const row = el("label", "check-row",
        `<input type="checkbox" value="${esc(k)}"><span class="dot" style="background:${meta.color}"></span><span>${esc(meta.label)}${k.startsWith("out-") ? "" : ""}</span><span class="num">${count}</span>`);
      row.querySelector("input").checked = state.kinds.has(k);
      row.querySelector("input").addEventListener("change", (e) => {
        e.target.checked ? state.kinds.add(k) : state.kinds.delete(k);
        applyFilters();
      });
      kindBox.appendChild(row);
    });

    /* 这几个控件是常驻的，只绑一次，免得编辑层每次重绘都叠一层监听 */
    if (!buildFilters.__bound) {
      buildFilters.__bound = true;
      document.querySelectorAll("#laneSeg button").forEach((b) => {
        b.addEventListener("click", () => {
          state.lane = b.dataset.lane;
          document.querySelectorAll("#laneSeg button").forEach((x) => x.classList.toggle("active", x === b));
          applyFilters();
        });
      });

      $("#mainOnly").addEventListener("change", (e) => {
        state.mainOnly = e.target.checked;
        applyFilters();
      });
      const st = $("#showTrig");
      if (st) st.addEventListener("change", (e) => {
        state.showTrig = e.target.checked;
        drawLinks();
        applyFilters();
      });
      $("#resetBtn").addEventListener("click", () => {
        state.stages.clear(); state.kinds.clear(); state.mainOnly = false; state.query = ""; state.lane = "all"; state.showTrig = true;
        document.querySelectorAll("#laneSeg button").forEach((b) => b.classList.toggle("active", b.dataset.lane === "all"));
        $("#search").value = "";
        $("#mainOnly").checked = false;
        if ($("#showTrig")) $("#showTrig").checked = true;
        drawLinks();
        document.querySelectorAll("#stageFilters input, #kindFilters input").forEach((i) => (i.checked = false));
        applyFilters();
      });
    }
  }

  function bindSearch() {
    const input = $("#search");
    input.addEventListener("input", () => {
      state.query = input.value.trim().toLowerCase();
      applyFilters();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.focusCounter) {
        state.focusCounter = null;
        paintSim();
        return;
      }
      if (e.key === "/" && document.activeElement !== input
        && !(document.activeElement && document.activeElement.closest && document.activeElement.closest(".re-panel"))) {
        e.preventDefault();
        input.focus();
      }
      if (e.key === "Escape" && document.activeElement === input) {
        input.value = ""; state.query = ""; applyFilters(); input.blur();
      }
    });
  }

  /* ------------------------------------------------------------ 因果时间线（通用数据驱动，帕斯卡试点）
     causal.chapters 只引用 DATA.nodes，选项仍写入同一套 SIM；
     causal.outcomes 是互斥主结局，causal.addons 是可叠加尾声。
     因而“改一个早期选项”会重放整条选择链，而不是只换一张卡片的文字。 */
  const CAUSAL_ROUTE_FLAGS = ["Pasqal_Amarnath", "Pasqal_Ego", "Pasqal_Loyal"];
  const CAUSAL_ROUTE_BY_END = {
    e_amarnath: "Pasqal_Amarnath",
    e_ego: "Pasqal_Ego",
    e_loyal: "Pasqal_Loyal",
  };

  function causalNode(id) {
    return (DATA.nodes || []).find((n) => n.id === id) || {};
  }

  function causalCurrent() {
    const list = (DATA.causal && DATA.causal.outcomes) || [];
    return list.find((o) => (o.if || []).every(evalCond)) || null;
  }

  /* 预演某个尚未实际到达的结局时，只假设它的路线标记成立；
     亚伯、其他队友和任务状态仍读取当前模拟器，不偷偷替用户勾选。 */
  function causalCondFor(c, outcome) {
    const route = CAUSAL_ROUTE_BY_END[outcome && outcome.id];
    if (route) {
      if (c.flag && CAUSAL_ROUTE_FLAGS.includes(c.flag)) return c.flag === route;
      if (c.notFlag && CAUSAL_ROUTE_FLAGS.includes(c.notFlag)) return c.notFlag !== route;
      if (c.anyFlag && c.anyFlag.some((f) => CAUSAL_ROUTE_FLAGS.includes(f))) return c.anyFlag.includes(route);
      if (c.notAnyFlag && c.notAnyFlag.some((f) => CAUSAL_ROUTE_FLAGS.includes(f))) return !c.notAnyFlag.includes(route);
    }
    return evalCond(c);
  }

  function causalRelevantAddons(outcome) {
    if (!outcome || outcome.id === "e_star" || outcome.id === "e_died") return [];
    const all = (DATA.causal && DATA.causal.addons) || [];
    if (outcome.id === "e_none") return all.filter((a) => a.id === "avel_incomplete");
    const route = CAUSAL_ROUTE_BY_END[outcome.id];
    return all.filter((a) => {
      if (a.id === "avel_incomplete") return false;
      return (a.if || []).every((c) => {
        if (c.flag && CAUSAL_ROUTE_FLAGS.includes(c.flag)) return c.flag === route;
        if (c.anyFlag && c.anyFlag.some((f) => CAUSAL_ROUTE_FLAGS.includes(f))) return c.anyFlag.includes(route);
        return true;
      });
    });
  }

  function causalClearDownstream(id) {
    const downstream = {
      q1_protocol: ["q1_heal", "q1_saved", "q1_kill", "c4_avel", "c4_avel_talk", "c4_final"],
      q1_heal: ["q1_saved", "q1_kill", "c4_avel", "c4_avel_talk", "c4_final"],
      c4_avel: ["c4_avel_talk", "c4_final"],
      c4_debate: ["c4_final"],
      c4_avel_talk: ["c4_final"],
    };
    (downstream[id] || []).forEach((key) => { delete SIM.byNode[key]; });
  }

  function causalPick(id, idx) {
    const node = causalNode(id);
    if (!node || !(node.choices || [])[idx]) return;
    if (SIM.byNode[id] === idx) delete SIM.byNode[id];
    else SIM.byNode[id] = idx;
    causalClearDownstream(id);
    replay();
    state.causalEnd = null;
    renderCausal();
    renderCausalDetail();
    paintSim();
    saveSim();
  }

  function causalEventHtml(event, chapter, index) {
    const n = causalNode(event.ref);
    const available = !event.availableIf || event.availableIf.every(evalCond);
    const stateOn = event.stateIf && event.stateIf.every(evalCond);
    const role = event.role || "story";
    const opts = (event.options || []).map((o) => {
      const c = (n.choices || [])[o.choice];
      if (!c) return "";
      const on = choiceOn(n, o.choice);
      const gain = choiceFlag(c);
      return `<button type="button" class="causal-option${on ? " on" : ""}" data-node="${esc(event.ref)}" data-choice="${o.choice}" ${available ? "" : "disabled"}>
        <span class="causal-option-main"><span class="causal-option-index">${o.choice + 1}</span><span>${esc(o.label || c.text)}</span>${on ? '<b class="causal-selected">已选</b>' : ""}</span>
        <span class="causal-option-result">${esc(o.consequence || c.effect || "")}</span>
        <span class="causal-option-foot">${gain ? `<em>${esc(gain)}</em>` : ""}<span>→ ${esc(o.leads || "继续")}</span></span>
      </button>`;
    }).join("");
    const summary = event.role === "story" || event.role === "optional"
      ? `<p class="causal-summary">${esc(n.summary || "")}</p>` : "";
    return `<article class="causal-event role-${esc(role)}${available ? "" : " locked"}${stateOn ? " state-on" : ""}${event.stateIf && !stateOn ? " state-off" : ""}" id="causal-${esc(event.ref)}" data-node="${esc(event.ref)}">
      <div class="causal-event-rail"><span>${String(index + 1).padStart(2, "0")}</span><i></i></div>
      <div class="causal-event-body">
        <div class="causal-event-kicker"><span>${esc(event.label || n.short || "事件")}</span><b>${esc(n.when || chapter.title)}</b></div>
        <h3>${esc(n.short || n.title)}</h3>
        ${event.stateIf ? `<div class="causal-state-line">${stateOn ? "✓ 当前已成立" : "○ 当前未成立"}</div>` : ""}
        ${!available ? `<div class="causal-locked">🔒 ${esc(event.lockedText || "前置条件尚未满足")}</div>` : ""}
        ${summary}${opts}
        ${event.note ? `<p class="causal-note">${esc(event.note)}</p>` : ""}
        ${event.next ? `<div class="causal-next"><span>所以</span><b>→</b><span>${esc(event.next)}</span></div>` : ""}
        <details class="causal-more"><summary>事件详情与来源</summary><p>${esc(n.summary || "")}</p><div>${esc(n.source || "—")}</div></details>
      </div>
    </article>`;
  }

  function renderCausal() {
    const pane = $("#causalPane");
    const data = DATA.causal;
    if (!pane || !data) return;
    state.nodes = DATA.nodes || [];
    state.links = DATA.links || [];
    state.els.clear();
    const current = causalCurrent();
    const selectedId = state.causalEnd || (current && current.id);
    const vars = (data.variables || []).map((v) => `<span class="causal-variable ${esc(v.tone || "")}"><em>${esc(v.name)}</em><b>${SIM[v.id] || 0}</b><i>/ ${v.max}</i><small>${esc(v.code)}</small></span>`).join("");
    const avel = SIM.flags.has("AvelSaved") ? "亚伯：存活" : SIM.flags.has("AvelDead") ? "亚伯：死亡" : "亚伯：未定";
    const chapters = (data.chapters || []).map((chapter) => `<section class="causal-chapter" data-chapter="${esc(chapter.id)}">
      <header class="causal-chapter-head"><span class="causal-chapter-number">${esc(chapter.number)}</span><div><div class="causal-quest">${esc(chapter.quest || "")}</div><h2>${esc(chapter.title)}</h2><p>${esc(chapter.summary || "")}</p></div></header>
      <div class="causal-events">${(chapter.events || []).map((e, i) => causalEventHtml(e, chapter, i)).join("")}</div>
    </section>`).join("");
    const outcomes = (data.outcomes || []).map((o) => {
      const active = current && current.id === o.id;
      const selected = selectedId === o.id;
      return `<button type="button" class="causal-outcome ${esc(o.tone || "")}${active ? " active" : ""}${selected ? " selected" : ""}" data-end="${esc(o.id)}">
        <span class="causal-outcome-status">${active ? "当前导向" : "条件预演"}</span>
        <b>${esc(o.short || o.title)}</b><span>${esc(o.conditions || "")}</span>
        <small>${(o.causes || []).filter((c) => c.node).slice(-1).map((c) => "← " + c.label).join("") || "由特殊任务状态触发"}</small>
      </button>`;
    }).join("");
    pane.innerHTML = `<div class="causal-shell">
      <header class="causal-hero"><div><div class="causal-eyebrow">TIME → CHOICE → CONSEQUENCE → EPILOGUE</div><h1>${esc(data.title)}</h1><p>${esc(data.intro)}</p></div><button type="button" id="causalReset">清空选择</button></header>
      <div class="causal-score"><span class="causal-score-label">当前累计</span>${vars}<span class="causal-avel ${SIM.flags.has("AvelSaved") ? "on" : ""}">${esc(avel)}</span><span class="causal-live">导向 <b>${current ? esc(current.short || current.title) : "尚未到达结局"}</b></span></div>
      <div class="causal-how"><span><b>① 时间</b> 章节与事件自上而下</span><span><b>② 因果</b> 每个选项直接写出改变</span><span><b>③ 结局</b> 主结局互斥，附加段按条件拼接</span></div>
      ${chapters}
      <section class="causal-endings" id="causalEndings"><div class="causal-section-title"><span>05</span><div><h2>结局：先看互斥主段，再看条件叠加</h2><p>点击任一结局可查看完整正文、来源选项和尚未满足的附加段；预演不会改动上方选择。</p></div></div><div class="causal-outcome-grid">${outcomes}</div></section>
      <footer class="causal-source"><a href="${esc(data.source.url)}" target="_blank" rel="noreferrer">${esc(data.source.label)} ↗</a><span>${esc(data.source.note)}</span></footer>
    </div>`;
    pane.querySelectorAll(".causal-option").forEach((b) => {
      b.addEventListener("click", () => causalPick(b.dataset.node, Number(b.dataset.choice)));
    });
    pane.querySelectorAll(".causal-outcome").forEach((b) => {
      b.addEventListener("click", () => { state.causalEnd = b.dataset.end; renderCausal(); renderCausalDetail(); });
    });
    const reset = $("#causalReset");
    if (reset) reset.addEventListener("click", resetSim);
    applyCausalSearch();
  }

  function renderCausalDetail() {
    const pane = $("#detail");
    const data = DATA.causal;
    if (!pane || !data) return;
    const current = causalCurrent();
    const outcomes = data.outcomes || [];
    const outcome = outcomes.find((o) => o.id === state.causalEnd) || current;
    if (!outcome) {
      const controls = (data.controls || []).map((c) => `<label class="causal-control" title="${esc(c.hint || "")}"><input type="checkbox" data-control="${esc(c.id)}" ${SIM.toggles[c.id] ? "checked" : ""}><span>${esc(c.label)}</span></label>`).join("");
      pane.innerHTML = `<div class="causal-inspector causal-empty">
        <div class="causal-inspector-status">○ 等待选择</div><h2>从一个选择开始</h2>
        <p class="causal-inspector-cond">这里会实时拼出唯一主结局，以及所有满足条件的附加尾声。</p>
        <ol class="causal-empty-steps"><li><b>按时间推进</b><span>在中间时间线点击选项；修改前置选择会重算后续。</span></li><li><b>看选项后果</b><span>每张选项卡都写明状态变化、计数或长期影响。</span></li><li><b>反查结局来源</b><span>也可以先点底部结局卡，再用「定位」回到来源选项。</span></li></ol>
        <div class="causal-detail-title">特殊与交叉条件预演</div><div class="causal-controls">${controls}</div>
        <p class="causal-control-note">正常游玩时，任务状态由时间线选择决定；这里的开关用于核对特殊结局和其他队友的交叉条件。</p>
      </div>`;
      pane.querySelectorAll("[data-control]").forEach((input) => {
        input.addEventListener("change", () => {
          SIM.toggles[input.dataset.control] = input.checked;
          saveSim();
          state.causalEnd = null;
          renderCausal();
          renderCausalDetail();
          paintSim();
        });
      });
      return;
    }
    const isCurrent = current && current.id === outcome.id;
    const relevant = causalRelevantAddons(outcome).map((a) => ({ ...a, matched: (a.if || []).every((c) => causalCondFor(c, outcome)) }));
    const matched = relevant.filter((a) => a.matched);
    const waiting = relevant.filter((a) => !a.matched);
    const causes = (outcome.causes || []).map((c) => c.node
      ? `<button type="button" class="causal-cause" data-cause-node="${esc(c.node)}"><span>选项来源</span><b>${esc(c.label)}</b><i>定位 →</i></button>`
      : `<button type="button" class="causal-cause" data-cause-control="${esc(c.control || "")}"><span>特殊条件</span><b>${esc(c.label)}</b><i>查看 →</i></button>`).join("");
    const addonHtml = matched.length ? matched.map((a) => `<section class="causal-epi-addon"><div><span>＋ 已叠加</span><b>${esc(a.group)}</b></div><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><small>${esc(a.source || "")}</small></section>`).join("") : "";
    const waitingHtml = waiting.length ? `<details class="causal-waiting"><summary>尚未满足的附加段（${waiting.length}）</summary>${waiting.map((a) => `<div><b>${esc(a.title)}</b><span>${esc(a.conditions)}</span></div>`).join("")}</details>` : "";
    const controls = (data.controls || []).map((c) => `<label class="causal-control" title="${esc(c.hint || "")}"><input type="checkbox" data-control="${esc(c.id)}" ${SIM.toggles[c.id] ? "checked" : ""}><span>${esc(c.label)}</span></label>`).join("");
    pane.innerHTML = `<div class="causal-inspector">
      <div class="causal-inspector-status ${isCurrent ? "on" : ""}">${isCurrent ? "● 当前选择正导向这里" : "○ 条件预演 · 未改变上方选择"}</div>
      <h2>${esc(outcome.title)}</h2><p class="causal-inspector-cond">${esc(outcome.conditions || "")}</p>
      ${!isCurrent && current ? '<button type="button" class="causal-back-current" id="causalBackCurrent">← 回到当前结局</button>' : ""}
      <div class="causal-detail-title">什么导致它</div><div class="causal-causes">${causes}</div>
      <div class="causal-detail-title">拼接后的尾声</div><section class="causal-epi-base"><span>主结局正文</span><p>${esc(outcome.text)}</p><small>${esc(outcome.source || "")}</small></section>
      ${addonHtml}${waitingHtml}
      <div class="causal-detail-title">特殊与交叉条件预演</div><div class="causal-controls">${controls}</div>
      <p class="causal-control-note">这些开关只用于核对条件组合。正常游玩时，任务状态由上方选择决定；其他队友条件应在各自页面查看。</p>
    </div>`;
    pane.querySelectorAll("[data-control]").forEach((input) => {
      input.addEventListener("change", () => {
        SIM.toggles[input.dataset.control] = input.checked;
        saveSim();
        state.causalEnd = null;
        renderCausal();
        renderCausalDetail();
        paintSim();
      });
    });
    pane.querySelectorAll("[data-cause-node]").forEach((b) => {
      b.addEventListener("click", () => {
        const target = $("#causal-" + b.dataset.causeNode);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.classList.add("causal-flash");
          setTimeout(() => target.classList.remove("causal-flash"), 1300);
        }
      });
    });
    pane.querySelectorAll("[data-cause-control]").forEach((b) => {
      b.addEventListener("click", () => {
        const input = pane.querySelector(`[data-control="${b.dataset.causeControl}"]`);
        if (input) { input.focus(); input.closest("label").classList.add("causal-flash"); }
      });
    });
    const back = $("#causalBackCurrent");
    if (back) back.addEventListener("click", () => { state.causalEnd = null; renderCausal(); renderCausalDetail(); });
  }

  function applyCausalSearch() {
    if (state.view !== "causal") return;
    const q = state.query;
    document.querySelectorAll("#causalPane .causal-event, #causalPane .causal-outcome").forEach((n) => {
      n.hidden = !!q && !n.textContent.toLowerCase().includes(q);
    });
    document.querySelectorAll("#causalPane .causal-chapter").forEach((chapter) => {
      chapter.hidden = !!q && ![...chapter.querySelectorAll(".causal-event")].some((n) => !n.hidden);
    });
  }

  /* ------------------------------------------------------------ 视图切换 */
  function setView(view) {
    const hasCausal = !!(DATA && DATA.causal);
    const causalTab = $("#causalTab");
    if (causalTab) causalTab.hidden = !hasCausal;
    if (view === "causal" && !hasCausal) view = "flow";
    if (view === "endings") view = "flow";
    state.view = view;
    document.querySelectorAll(".view-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    $("#content").classList.toggle("view-glossary", view === "glossary");
    $("#content").classList.toggle("view-causal", view === "causal");
    if (view === "causal") {
      state.selected = null;
      state.prereq = null;
      state.prereqId = null;
      renderCausal();
      renderCausalDetail();
      return;
    }
    if (view === "glossary") {
      renderGlossary();
      return;
    }
    const customHelp = DATA.meta && DATA.meta.help;
    const flowHelp = customHelp
      ? `<div class="detail-empty">${customHelp}</div>`
      : (DATA.meta && DATA.meta.nonRomance
      ? `<div class="detail-empty">
           <b>怎么读这张图</b><br>
           这名非队友角色没有恋爱线，所以不画纵向中轴。章节横栏从上往下推进，每一行排 2–3 张卡，读完一行折回下一行；所有卡片都是该角色的任务目标、抉择与结局。<br><br>
           <b>模拟器</b>：点任意卡片，右边的选项会变成可点的一行；点一行就累计计数或打开开关，底部结算栏实时算出导向哪个结局。<br><br>
           点击节点看细节，Ctrl/⌘+滚轮缩放，空白处可向任意方向拖动平移。`
      : `<div class="detail-empty">
           <b>怎么读这张图</b><br>
           一条<b>纵向中轴</b>从上往下是时间，章节是轴上的矮横栏；每一行尽量排 2–3 张卡，读完一行折回下一行。<b>轴左侧</b>是她自己的任务线与非恋爱线结局：力量的代价走没走完、她最后站在哪一边，四段收束各自成卡。<b>轴右侧</b>是只属于恋爱线的事件与恋爱结局。<br>
           <b>实线</b>是因果，<b>虚线</b>是各自计时的触发顺序（不必按顺序做）。跨轴的线表示剧情从一侧落到另一侧，比如分手会落回左侧那套通用判定。<br><br>
           <b>模拟器</b>：点任意卡片，右边的选项会变成可点的一行；点一行就累计计数或打开开关，底部结算栏实时算出导向哪个结局。没进恋爱线时，点开左侧任意一张收束卡，在右栏把「力量的代价」这道门切成已开／未开，再看三个计数把她导向哪段收束。<br><br>
           点击节点看细节，Ctrl/⌘+滚轮缩放，空白处可向任意方向拖动平移。`);
    $("#detail").innerHTML = view === "flow"
      ? flowHelp
      : `<div class="detail-empty">结局视图：单独看判定树与尾声原文。流程视图里也能看到同样的判定。</div>`;
    state.selected = null;
    render();
    fitZoom();
  }

  function renderGlossary() {
    const gb = $("#glossaryBody");
    gb.innerHTML = (DATA.glossary || []).map((g) => {
      const code = g.code || "";
      const cn = g.cn || g.term || "";
      const role = g.role || g.desc || "";
      const tag = code || (g.term ? "设定" : "");
      const attrs = code
        ? `data-tip-code="${esc(code)}"`
        : `title="${esc([cn, role].filter(Boolean).join("："))}"`;
      return `<tr ${attrs} data-tip-extra="${esc(g.where || "")}">
        <td class="mono">${esc(tag)}</td><td>${esc(cn)}</td><td>${esc(role)}</td>
      </tr>`;
    }).join("");
    $("#counterBody").innerHTML = (DATA.counters || []).map((c) => `
      <tr data-tip-code="${esc(c.code)}">
        <td>${esc(c.name)}</td><td>${esc(c.count)}</td><td>${esc(c.note)}</td>
      </tr>`).join("");
    $("#keyBody").innerHTML = (DATA.keys || []).map((k) => `
      <tr>
        <td>${esc(k.name)}<br><span class="chip" data-tip-code="${esc(k.code)}">${esc(k.codeCn || k.name || "")}</span></td>
        <td>${esc(k.desc)}<br><span style="color:#71807f;font-size:11px">来源：${esc(k.source)}</span></td>
      </tr>`).join("");
  }

  /* ------------------------------------------------------------ 悬浮窗 */
  function bindTip() {
    const tip = $("#tip");
    let visible = false;
    const place = (e) => {
      const pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
      let x = e.clientX + pad, y = e.clientY + pad;
      if (x + w > innerWidth - 8) x = e.clientX - w - pad;
      if (y + h > innerHeight - 8) y = e.clientY - h - pad;
      tip.style.left = Math.max(8, x) + "px";
      tip.style.top = Math.max(8, y) + "px";
    };
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-tip-code]");
      if (!t) return;
      const code = t.dataset.tipCode, g = GLOSSARY[code], extra = t.dataset.tipExtra;
      tip.innerHTML = g
        ? `<div class="t-code">${esc(g.cn)}</div>
           <p class="t-role">${esc(g.role)}</p><p class="t-where">${esc(extra || g.where || "")}</p>`
        : `<div class="t-code">游戏内部标识</div><p class="t-role">暂无独立词表解释</p>`;
      tip.style.display = "block"; visible = true; place(e);
    });
    document.addEventListener("mousemove", (e) => { if (visible) place(e); });
    document.addEventListener("mouseout", (e) => {
      const t = e.target.closest("[data-tip-code]");
      if (!t) return;
      const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-tip-code]");
      if (to === t) return;
      tip.style.display = "none"; visible = false;
    });
  }

  /* ------------------------------------------------------------ 疯狂卡悬浮框与弹窗 */
  function insanityAbilityBlockHtml(a) {
    return `<article class="it-ability">
      <div class="it-head"><img class="it-icon" src="${esc(a.icon || "")}" alt="" draggable="false">
        <div class="it-name">${esc(insanityValue(a.name))}</div></div>
      <div class="it-desc">${esc(insanityValue(a.desc))}</div>
    </article>`;
  }

  function placeInsanityTip(e) {
    const tip = $("#insanityTip");
    if (!tip || tip.style.display === "none") return;
    const pad = 16;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + pad, y = e.clientY + pad;
    if (x + w > innerWidth - 10) x = e.clientX - w - pad;
    if (y + h > innerHeight - 10) y = innerHeight - h - 10;
    tip.style.left = Math.max(10, x) + "px";
    tip.style.top = Math.max(10, y) + "px";
  }

  function showInsanityTip(card, e) {
    const tip = $("#insanityTip");
    const ab = insanityAbilities();
    if (!tip || !ab.length) return;
    tip.innerHTML = `<div class="it-top"><span>${esc(insanityKicker())}</span><span class="it-hint">点击卡片查看完整说明</span></div>` +
      ab.map((a) => insanityAbilityBlockHtml(a)).join("");
    tip.style.display = "block";
    insanityTipCard = card;
    placeInsanityTip(e);
  }

  function hideInsanityTip() {
    const tip = $("#insanityTip");
    if (tip) tip.style.display = "none";
    insanityTipCard = null;
  }

  function ensureInsanityModalBound() {
    const modal = $("#insanityModal");
    if (!modal || modal.dataset.bound) return;
    modal.dataset.bound = "1";
    modal.addEventListener("click", (e) => { if (e.target === modal) closeInsanityModal(); });
    const close = $("#insanityClose");
    if (close) close.addEventListener("click", closeInsanityModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeInsanityModal();
    });
  }

  function openInsanityModal() {
    const modal = $("#insanityModal"), body = $("#insanityModalBody");
    const ab = insanityAbilities();
    if (!modal || !body || !ab.length) return;
    ensureInsanityModalBound();
    hideInsanityTip();
    insanityModalReturnFocus = document.activeElement;
    const kicker = esc(insanityKicker());
    const multi = ab.length > 1;
    const abilitiesHtml = ab.map((a) => {
      const name = esc(insanityValue(a.name));
      const desc = esc(insanityValue(a.desc));
      const icon = esc(a.icon || "");
      if (!multi) {
        return `<div class="im-hero"><img class="im-icon" src="${icon}" alt="" draggable="false">
          <div><div class="im-kicker">${kicker}</div><h2 class="im-title">${name}</h2></div></div>
          <div class="im-desc">${desc}</div>`;
      }
      return `<article class="im-ability">
        <div class="im-head"><img class="im-icon" src="${icon}" alt="" draggable="false"><div class="im-name">${name}</div></div>
        <div class="im-desc">${desc}</div>
      </article>`;
    }).join("");
    body.innerHTML = (multi ? `<div class="im-kicker">${kicker}</div><h2 class="im-title">${esc(insanityNames())}</h2>` : "") + abilitiesHtml;
    modal.hidden = false;
    document.body.classList.add("insanity-modal-open");
    const close = $("#insanityClose");
    if (close) setTimeout(() => close.focus(), 0);
  }

  function closeInsanityModal() {
    const modal = $("#insanityModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("insanity-modal-open");
    if (insanityModalReturnFocus && insanityModalReturnFocus.focus) {
      try { insanityModalReturnFocus.focus(); } catch { /* ignore */ }
    }
    insanityModalReturnFocus = null;
  }

  /* ------------------------------------------------------------ 队友切换 */
  const COMPANIONS = window.ROMANCE_INDEX || [];
  const SELF_SRC = (document.currentScript && document.currentScript.src) || "";
  const SCRIPT_V = (SELF_SRC.match(/[?&]v=([\w.]+)/) || [])[1] || "";
  let CURRENT = (DATA && DATA.meta && DATA.meta.id) || "cassia";
/* 页面内所有未显式指定文本键的节点，按当前队友隔离，避免同一 DOM 路径串页。 */
window.KoronusTextScope = () => `romance:${CURRENT}`;
  window.__RDATA = window.__RDATA || {};

  function paintPicker() {
    const box = $("#companionPicker");
    if (!box) return;
    box.innerHTML = COMPANIONS.map((c) => `
      <button type="button" class="comp-item ${c.id === CURRENT ? "active" : ""} ${c.ready ? "" : "pending"}"
              data-comp="${esc(c.id)}" title="${esc(c.name)}" ${c.ready ? "" : "disabled"}>
        <span class="c-name">${esc(c.name)}${c.romance ? '<span class="c-heart" role="img" aria-label="可恋爱" title="可恋爱">♥</span>' : ""}</span>
        ${c.ready ? "" : '<span class="c-tag">待接入</span>'}
      </button>`).join("");
    box.querySelectorAll(".comp-item").forEach((b) => { b.onclick = () => switchCompanion(b.dataset.comp); });
  }

  function resetForData() {
    document.body.dataset.dataId = (DATA.meta && DATA.meta.id) || "";
    document.body.classList.toggle("guide-layout", !!(DATA.meta && (DATA.meta.guideLayout || DATA.meta.id === "pasqal" || DATA.meta.id === "abelard")));
    document.body.classList.toggle("full-choices", !!(DATA.meta && DATA.meta.fullChoices));
    document.body.classList.toggle("full-choice-text", !!(DATA.meta && DATA.meta.fullChoiceText));
    document.body.classList.toggle("full-ending-text", !!(DATA.meta && DATA.meta.fullEndingText));
    document.body.classList.toggle("full-endings", !!(DATA.meta && DATA.meta.fullEndings));
    document.body.classList.toggle("full-descriptions", !!(DATA.meta && DATA.meta.fullDescriptions));
    state.stages.clear(); state.kinds.clear(); state.query = ""; state.mainOnly = false; state.lane = "all";
    state.selected = null; state.focusCounter = null; state.causalEnd = null;
    const q = $("#search"); if (q) q.value = "";
    const causalPane = $("#causalPane"); if (causalPane) causalPane.scrollTop = 0;
    const mo = $("#mainOnly"); if (mo) mo.checked = false;
    document.querySelectorAll("#laneSeg button").forEach((b) => b.classList.toggle("active", b.dataset.lane === "all"));
    SIM.byNode = {}; SIM.end = null; SIM.toggles = {}; SIM.flags.clear();
    $("#stageFilters").innerHTML = ""; $("#kindFilters").innerHTML = "";
    document.querySelectorAll("#links > path").forEach((p) => p.classList.remove("warm"));
  }

  function switchCompanion(id) {
    if (id === CURRENT) return;
    const meta = COMPANIONS.find((c) => c.id === id);
    if (!meta || !meta.ready) return;
    const apply = (d) => {
      d = prepareData(d, id);
      DATA = d; CURRENT = id;
      window.__RDATA[id] = d;
      const jump = (PENDING_JUMP && PENDING_JUMP.comp === id) ? PENDING_JUMP : null;
      if (jump) { PENDING_JUMP = null; state.view = "flow"; }
      indexCompanion(); resetForData(); loadSim(); replay();
      buildFilters(); paintPicker();
      setView(state.view);
      fitZoom();
      document.dispatchEvent(new CustomEvent("koronus:companion", { detail: { id } }));
      if (jump) setTimeout(() => focusNode(jump.node), 90);
    };
    if (window.__RDATA[id]) { apply(window.__RDATA[id]); return; }
    const s = document.createElement("script");
    s.src = (meta.nonRomance ? "assets/data/npc/" : "assets/data/romance/") + meta.file + (SCRIPT_V ? "?v=" + SCRIPT_V : "");
    s.onload = () => {
      const d = window.ROMANCE_DATA;
      if (!d || !d.meta || d.meta.id !== id) { alert("数据加载异常：" + meta.file); return; }
      window.__RDATA[id] = d;
      apply(d);
    };
    s.onerror = () => alert("没有找到 " + meta.file);
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------ 导出 */
  function exportLayout() {
    const nodes = (state.view === "glossary" ? DATA.nodes : state.nodes) || DATA.nodes || [];
    const fileSafe = String(CURRENT || "romance").replace(/[\\/:*?"<>|\s]+/g, "_");
    let overrides = {};
    if (window.KoronusText && typeof window.KoronusText.exportOverrides === "function") {
      overrides = window.KoronusText.exportOverrides() || {};
    } else {
      try { overrides = JSON.parse(localStorage.getItem("koronus-text-overrides-v1") || "{}"); } catch { overrides = {}; }
    }
    const prefix = `romance.${CURRENT}.`;
    const textOverrides = {};
    Object.entries(overrides).forEach(([key, value]) => {
      if (key.indexOf(prefix) === 0) textOverrides[key] = value;
    });
    const payload = {
      format: "koronus-romance-layout",
      version: 1,
      exportedAt: new Date().toISOString(),
      companion: CURRENT,
      view: state.view,
      axisX: DATA.__axisX || (DATA.axis && DATA.axis.x) || null,
      snapGrid: state.snapGrid,
      nodes: nodes.map((n) => ({
        id: n.id, x: Math.round(n.x), y: Math.round(n.y),
        stage: n.stage || "", lane: n.lane || "", side: n.side || "",
        title: n.short || n.title || "",
      })),
      links: (state.view === "glossary" ? (DATA.links || []) : (state.links || [])).map((l) => ({
        from: l[0], to: l[1], kind: l[2] || "", label: l[3] || "",
      })),
      textOverrides: Object.keys(textOverrides).length ? textOverrides : undefined,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `romance-${fileSafe}-${state.view}-layout.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    const button = $("#exportBtn");
    if (button) {
      const old = button.textContent;
      button.textContent = "已导出";
      setTimeout(() => { button.textContent = old; }, 1200);
    }
  }

  /* ------------------------------------------------------------ 初始化 */
  function init() {
    if (!DATA) {
      $("#detail").innerHTML = `<div class="detail-empty">数据文件未加载：assets/data/romance/cassia.tree.js</div>`;
      return;
    }
    DATA = prepareData(DATA, CURRENT);
    indexCompanion();
    window.__RDATA[CURRENT] = DATA;
    paintPicker();
    buildFilters();
    bindPan();
    bindDrag();
    bindCanvasLayoutDrag();
    bindBlankClick();
    bindSearch();
    bindTip();

    /* 底部计数高亮：点空白处或按 Esc 也能取消，不必再找回同一颗计数器。 */
    document.addEventListener("click", (e) => {
      if (!state.focusCounter) return;
      if (e.target && e.target.closest && (e.target.closest(".sim-counter") || e.target.closest("#simbar"))) return;
      state.focusCounter = null;
      paintSim();
    });

    $("#zoomIn").addEventListener("click", () => setZoom(state.zoom * 1.15, true));
    $("#zoomOut").addEventListener("click", () => setZoom(state.zoom / 1.15, true));
    $("#zoomFit").addEventListener("click", fitZoom);
    $("#zoomReset").addEventListener("click", () => setZoom(1, true));
    $("#snapGrid").addEventListener("click", () => {
      state.snapGrid = !state.snapGrid;
      syncGrid();
    });
    $("#exportBtn").addEventListener("click", exportLayout);

    document.querySelectorAll(".view-tabs button").forEach((b) => {
      b.addEventListener("click", () => setView(b.dataset.view));
    });

    loadSim();
    setView("flow");

    const hash = /node=([^&]+)/.exec(location.hash || "");
    const comp = new URLSearchParams(location.search).get("comp");
    if (hash) {
      if (state.view === "causal") setView("flow");
      const id = decodeURIComponent(hash[1]);
      if (comp && comp !== CURRENT) {
        PENDING_JUMP = { comp, node: id };
        switchCompanion(comp);
      } else {
        setTimeout(() => {
          select(id, false);
          const e = state.els.get(id);
          if (e) centerElementOnCanvas(e);
        }, 60);
      }
    }
  }

  window.addEventListener("resize", () => {
    if (state.view !== "glossary" && state.view !== "causal") fitZoom();
  });

  /* 编辑层 refresh 只换了内容对象（PRISTINE + 文本/连线补丁），布局仍是当前画布这一份。
     把坐标、尺寸、中轴和章节框的 frame 带回新对象，避免改一条线就让整页布局回跳。 */
  function carryCurrentLayout(next) {
    if (!next || !DATA) return next;
    const nextId = next.meta && next.meta.id;
    if (nextId && CURRENT && nextId !== CURRENT) return next;

    const prevNodes = new Map();
    (DATA.nodes || []).forEach((n) => { if (n && n.id) prevNodes.set(n.id, n); });
    (next.nodes || []).forEach((n) => {
      const prev = prevNodes.get(n.id);
      if (!prev) return;
      if (Number.isFinite(prev.x)) n.x = prev.x;
      if (Number.isFinite(prev.y)) n.y = prev.y;
      if (Number.isFinite(prev.w)) n.w = prev.w;
      if (Number.isFinite(prev.h)) n.h = prev.h;
    });

    const prevAxis = DATA.axis || {};
    const ax = Number.isFinite(DATA.__axisX) ? DATA.__axisX : prevAxis.x;
    next.axis = Object.assign({}, next.axis || {}, prevAxis);
    if (Number.isFinite(ax)) {
      next.axis.x = ax;
      next.__axisX = ax;
    }

    const prevBands = new Map((DATA.bands || []).map((b) => [b.id, b]));
    (next.bands || []).forEach((b) => {
      const prev = prevBands.get(b.id);
      if (!prev) return;
      if (prev.frame) b.frame = JSON.parse(JSON.stringify(prev.frame));
      if (Number.isFinite(prev.y)) b.y = prev.y;
      if (Number.isFinite(prev.h)) b.h = prev.h;
    });

    next.__preserveLayout = true;
    return next;
  }

  /* 给编辑面板用：换数据后原地重绘，不重置筛选和模拟选择 */
  window.KoronusRomance = {
    get data() { return DATA; },
    get companion() { return CURRENT; },
    get state() { return state; },
    refresh(next) {
      if (next) {
        next = carryCurrentLayout(next);
        DATA = next;
        window.__RDATA[CURRENT] = next;
      }
      indexCompanion();
      buildFilters();
      paintPicker();
      render();
      if (state.selected) select(state.selected, false, true);
    },
    select(id) { select(id, false); },
    setView(v) { setView(v); },
    redrawLinks: drawLinks,
    linkPoint: endpointOf,
    linkD,
    linkVia,
    nodeRect: rectOf,
    nodeData,
    isBadNode,
    isRomancePage,
    linkColor,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

















