/* 剧情任务树面板 —— 数据来自 assets/data/koronus-story-tree.js（原生 blueprint 提取）。
 *
 * 交互：
 *   - 只有选中星系 / 星球 / 进入星球内地图时，右下角才出现蓝色高亮「剧情任务树」按钮；
 *   - 面板横向树状：第 1 行起始点，第 2 行第一步分支 ……；
 *     无前提的分支横向收束到下一步（col 0 主线），有前提的分支在旁单列（col ≥ 1）；
 *   - 顶部「中文 / English / 双语对照」三档切换；
 *   - 节点可自由拖动；「连线模式」下点起点再点终点即可增删连线；
 *   - 位置与手工连线保存在本机 localStorage，可一键重置。
 */
(function () {
  "use strict";

  const DATA = window.KORONUS_STORY_TREE || null;
  // 星系级的树可以有多棵（assets/data/koronus-story-trees.js），单树文件保持兼容。
  const EXTRA_BUILTINS = [].concat(
    Array.isArray(window.KORONUS_STORY_TREES) ? window.KORONUS_STORY_TREES : [],
    Array.isArray(window.KORONUS_STORY_TREES_DLC1) ? window.KORONUS_STORY_TREES_DLC1 : [],
    Array.isArray(window.KORONUS_STORY_TREES_COMMORRAGH) ? window.KORONUS_STORY_TREES_COMMORRAGH : [],
    Array.isArray(window.KORONUS_STORY_TREES_DLC4_QUESTS) ? window.KORONUS_STORY_TREES_DLC4_QUESTS : [],
    Array.isArray(window.KORONUS_STORY_TREES_FOOTFALL) ? window.KORONUS_STORY_TREES_FOOTFALL : [],
    Array.isArray(window.KORONUS_STORY_TREES_FUNERAL) ? window.KORONUS_STORY_TREES_FUNERAL : [],
    Array.isArray(window.KORONUS_STORY_TREES_CHORDA) ? window.KORONUS_STORY_TREES_CHORDA : [],
    Array.isArray(window.KORONUS_STORY_TREES_RYKAD) ? window.KORONUS_STORY_TREES_RYKAD : [],
    Array.isArray(window.KORONUS_STORY_TREES_DARGONUS) ? window.KORONUS_STORY_TREES_DARGONUS : [],
    Array.isArray(window.KORONUS_STORY_TREES_QUETZA) ? window.KORONUS_STORY_TREES_QUETZA : [],
    Array.isArray(window.KORONUS_STORY_TREES_ZARKOV) ? window.KORONUS_STORY_TREES_ZARKOV : [],
    Array.isArray(window.KORONUS_STORY_TREES_JANUS) ? window.KORONUS_STORY_TREES_JANUS : []
  );
  const BUILTINS = [DATA].concat(EXTRA_BUILTINS)
    .filter((tree) => tree && tree.meta && tree.meta.id);
  const STORE_KEY = "koronus-story-tree-edit-v1";

  const state = {
    open: false,
    mounted: false,
    el: {},
    lay: null,
    zoom: 1,
    panX: 0,                 // 画布在视口里的自由平移量，不受滚动边界限制
    panY: 0,
    snapGrid: true,          // 拖动卡片时吸附到 16px 网格；按住 Alt 临时自由拖动
    fitOnNextRender: true,   // 打开面板时重新适应窗口；之后的编辑不重置视角
    mode: "zh",
    tree: null,
    allowAdd: false,     // 只有「地图视图」打开时才能 + 新建树；星系/虚空舰入口只读
    curMapId: null,      // 当前面板所属地图，用于 + 新建后自动归属
    tabs: [],            // 这次打开带的页签（一张地图可能挂多棵树）
    tabIndex: 0,
    linkMode: false,
    pending: null,       // 连线模式下已选中的起点节点 id
    dragging: null,
    pos: {},             // { nodeId: {x, y} } 拖动覆盖
    addLinks: [],        // [[from, to], ...]
    delLinks: [],        // [[from, to], ...]
    linkKinds: {},       // { "from\0to": kind }  连线类型
    linkKind: "main",    // 新建连线默认类型
    linkLabels: {},      // { "from\0to": "文字" }  连线上的标注
    linkAnchors: {},     // { "from\0to": {from,to} } 手动端点：{side,t} 或 {free:{x,y}}
    custom: [],          // 右键「新增框体」加出来的节点
    nodeHtml: {},        // { nodeId: { zh, en } }  双击手动编辑（支持粘贴图片）
    kindOv: {},          // { nodeId: kind }  框体类型覆盖
    deleted: [],         // 被删除的原生节点 id（隐藏）
    points: {},          // { nodeId: [{ text, value, allegiance }, ...] }  点数框体（可多条主义）
    itemRegistry: new Map(), // 每次渲染的装备实体：key -> { item, action, mapId, nodeId }
    itemSeq: 0,
  };

  // 连线端点：点一条线后显示两个圆点；拖动圆点可改接起点/终点。
  let activeLink = null;      // [from, to]
  let endpointDrag = null;    // 正在拖端点的临时状态

  // 连线类型：线型 + 颜色，右键可改，新建时用底栏选中的那一种
  const LINK_KINDS = [
    { id: "main", zh: "主线", en: "Main" },
    { id: "branch", zh: "支线", en: "Branch" },
    { id: "cond", zh: "条件", en: "Condition" },
    { id: "outcome", zh: "结局", en: "Outcome" },
    { id: "block", zh: "阻断", en: "Blocked" },
    { id: "points", zh: "点数", en: "Points" },
  ];
  const BOX_KINDS = ["start", "step", "branch", "outcome", "end", "points"];
  const BOX_FALLBACK = {
    start: { zh: "起始", en: "Start" },
    step: { zh: "步骤", en: "Step" },
    branch: { zh: "分支", en: "Branch" },
    outcome: { zh: "结局", en: "Outcome" },
    end: { zh: "终局", en: "End" },
    points: { zh: "点数", en: "Points" },
  };

  // 教条 / 自由 / 异端：金、绿、红。点数框体按这三色上色。
  const ALLEGIANCES = [
    { id: "dogmatic", zh: "教条主义", en: "Dogmatic" },
    { id: "iconoclast", zh: "自由主义", en: "Iconoclast" },
    { id: "heretical", zh: "异端主义", en: "Heretical" },
  ];

  function allegianceOf(raw) {
    return ALLEGIANCES.some((a) => a.id === raw) ? raw : "dogmatic";
  }

  function allegianceLabel(raw) {
    const hit = ALLEGIANCES.find((a) => a.id === allegianceOf(raw)) || ALLEGIANCES[0];
    return state.mode === "en" ? hit.en : hit.zh;
  }

  // 斯特拉倾向加点小签：教条金 / 自由蓝 / 异端红
  const TEND_TAGS = {
    dog: { zh: "教条", en: "Dogmatic", cls: "t-dog" },
    ico: { zh: "仁爱", en: "Iconoclast", cls: "t-ico" },
    her: { zh: "异端", en: "Heretical", cls: "t-her" },
  };

  // 角标悬浮说明：三项倾向怎么决定结局，17 阈值到底改什么。
  const ALIGN_TIP = {
    zh: "教条、仁爱、异端影响斯特拉的结局，教条点数≥仁爱或异端，斯特拉才能在最终战存活，教条≥17有剧情差分。",
    en: "Dogmatic / Iconoclast / Heretical decide Stella's fate: she survives the final battle only if Dogmatic ≥ Iconoclast and Dogmatic ≥ Heretical, and Dogmatic ≥ 17 unlocks extra scenes.",
  };
  const RELKILL_TIP = {
    zh: "释放、杀意只决定贝尔纳特对斯特拉的态度和结局文本，无关她能否存活",
    en: "Spare / Kill only sets Bernart's attitude toward Stella and the epilogue text; it has nothing to do with whether she survives.",
  };
  const ATTENTION_TIP = {
    zh: "恋爱线计数，相差≥4时会觉得你偏心，无法进入真结局",
    en: "Romance counter: a gap of 4 or more makes her think you play favourites, and the true ending is locked.",
  };
  function alignTipText(kind) {
    const pack = kind === "relkill" ? RELKILL_TIP : kind === "attention" ? ATTENTION_TIP : ALIGN_TIP;
    return state.mode === "en" ? pack.en : pack.zh;
  }

  function tendTag(o) {
    const t = o && TEND_TAGS[o.tendency];
    if (!t) return "";
    const label = state.mode === "en" ? t.en : t.zh;
    const prefix = state.mode === "en" ? "Stella" : "斯特拉";
    return `<span class="stn-tend ${t.cls}" data-tip="${esc(alignTipText("align"))}">${prefix} +1 ${label}</span>`;
  }

  // 三主义标签统一加斯特拉前缀，避免和玩家自己的主义混淆。
  // 只处理“教条 +1 / 教条 ≥17 / 严格高于异端”这类计数/门槛，
  // “异端存活”这种描述性标签保持原样。
  function stellaAlignLabel(label) {
    let s = String(label == null ? "" : label).trim();
    if (!s) return s;
    if (state.mode === "en") {
      const hit = enOverride(s);
      if (hit) s = hit;
    }
    const prefix = state.mode === "en" ? "Stella " : "斯特拉 ";
    if (/^(教条|仁爱|异端)\s*(?:[+＋]\s*\d+|[≥>])/.test(s)) return prefix + s;
    if (/^严格(?:高于|低于).*(?:教条|仁爱|异端)/.test(s)) return prefix + s;
    if (/^(Dogmatic|Iconoclast|Heretical)\b/i.test(s) && /[+≥>]/.test(s)) return prefix + s;
    return s;
  }

  // 选择肢上的自定义计数签（斯特拉关注 / 杀意 / 破幻等）
  function optTag(o) {
    if (!o || !o.tag) return "";
    const tone = o.tagTone ? ` t-${String(o.tagTone)}` : "";
    const raw = (o.tag && typeof o.tag === "object")
      ? String((state.mode === "en" ? (o.tag.en || o.tag.zh) : (o.tag.zh || o.tag.en)) || "")
      : String(o.tag);
    const kind = /^(?:斯特拉 ?|艾吉斯 ?|Stella |Aegis )?(?:教条|仁爱|异端|Dogmatic|Iconoclast|Heretical)\b/i.test(raw)
      ? "align"
      : /^(?:释放|杀意|Spare|Kill)\s*[+＋]/.test(raw) ? "relkill"
        : /(?:关注|Attention)/i.test(raw) ? "attention" : "";
    const tip = kind ? ` data-tip="${esc(alignTipText(kind))}"` : "";
    return `<span class="stn-opt-tag${tone}"${tip}>${esc(stellaAlignLabel(raw))}</span>`;
  }

  function linkKey(pair) { return pair[0] + "\u0000" + pair[1]; }

  /* ---------------------------------------------------------------- 存储 */
  function loadEdits(treeId) {
    try {
      const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      const one = all[treeId] || {};
      state.pos = one.pos || {};
      state.addLinks = one.addLinks || [];
      state.delLinks = one.delLinks || [];
      state.linkKinds = one.linkKinds && typeof one.linkKinds === "object" ? one.linkKinds : {};
      state.linkLabels = one.linkLabels && typeof one.linkLabels === "object" ? one.linkLabels : {};
      state.linkAnchors = {};
      if (one.linkAnchors && typeof one.linkAnchors === "object") {
        Object.entries(one.linkAnchors).forEach(([k, v]) => {
          const from = normalizeAnchor(v && v.from);
          const to = normalizeAnchor(v && v.to);
          if (from && to) state.linkAnchors[k] = { from, to };
        });
      }
      state.linkKind = LINK_KINDS.some((k) => k.id === one.linkKind) ? one.linkKind : "main";
      state.custom = Array.isArray(one.custom) ? one.custom : [];
      state.nodeHtml = normalizeHtmlStore(one.nodeHtml);
      state.kindOv = one.kindOv && typeof one.kindOv === "object" ? one.kindOv : {};
      state.deleted = Array.isArray(one.deleted) ? one.deleted : [];
      state.points = one.points && typeof one.points === "object" ? one.points : {};
      state.snapGrid = one.snapGrid !== false;
    } catch {
      state.pos = {}; state.addLinks = []; state.delLinks = [];
      state.linkKinds = {}; state.linkLabels = {}; state.linkAnchors = {}; state.linkKind = "main";
      state.custom = []; state.nodeHtml = {}; state.kindOv = {}; state.deleted = []; state.points = {};
      state.snapGrid = true;
    }
  }

  function saveEdits() {
    if (!state.tree) return;
    try {
      const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      all[state.tree.meta.id] = {
        pos: state.pos, addLinks: state.addLinks, delLinks: state.delLinks,
        linkKinds: state.linkKinds, linkLabels: state.linkLabels, linkAnchors: state.linkAnchors,
        linkKind: state.linkKind,
        custom: state.custom, nodeHtml: state.nodeHtml, kindOv: state.kindOv,
        deleted: state.deleted, points: state.points, snapGrid: state.snapGrid,
      };
      localStorage.setItem(STORE_KEY, JSON.stringify(all));
    } catch { /* 忽略配额错误 */ }
  }

  /* -------------------------------------------------- 手工内容 · 按语言拆分 */
  // 旧版把整块 HTML（中英两个 span 混在一起）存成字符串；现在按语言分槽，
  // 这样中文模式下编辑只动中文，英文原样保留。
  function splitHtmlByLang(html) {
    const frag = () => {
      const tpl = document.createElement("template");
      tpl.innerHTML = html || "";
      return tpl.content;
    };
    const zhFrag = frag();
    zhFrag.querySelectorAll(".bi-en").forEach((el) => el.remove());
    zhFrag.querySelectorAll(".bi-zh").forEach((el) => el.replaceWith(...el.childNodes));
    const enFrag = frag();
    enFrag.querySelectorAll(".bi-zh").forEach((el) => el.remove());
    enFrag.querySelectorAll(".bi-en").forEach((el) => el.replaceWith(...el.childNodes));
    const flat = (content) => {
      const box = document.createElement("div");
      box.append(content);
      return box.innerHTML;
    };
    return { zh: flat(zhFrag), en: flat(enFrag) };
  }

  function normalizeHtmlStore(store) {
    const out = {};
    Object.entries(store && typeof store === "object" ? store : {}).forEach(([id, value]) => {
      if (typeof value === "string") out[id] = splitHtmlByLang(value);
      else if (value && typeof value === "object") out[id] = { zh: value.zh || "", en: value.en || "" };
    });
    return out;
  }

  // 从一段可能带 .bi-zh / .bi-en 的 HTML 里只取一种语言，并拆掉外层 span
  function stripLang(html, lang) {
    const drop = lang === "en" ? ".bi-zh" : ".bi-en";
    const keep = lang === "en" ? ".bi-en" : ".bi-zh";
    const tpl = document.createElement("template");
    tpl.innerHTML = html || "";
    tpl.content.querySelectorAll(drop).forEach((el) => el.remove());
    tpl.content.querySelectorAll(keep).forEach((el) => el.replaceWith(...el.childNodes));
    const box = document.createElement("div");
    box.append(tpl.content);
    return box.innerHTML;
  }

  /* ---------------------------------------------------------------- 文案 */
  // DLC4 剧情树的英文覆盖：只在“当前中文串与键完全一致”时生效。
  // 中文源数据仍是唯一权威；用户改过中文后，旧英文自动失效并回退中文。
  function enOverride(zh) {
    const map = window.KORONUS_DLC4_STORY_EN;
    if (!map || zh == null) return "";
    const key = String(zh);
    const hit = map[key];
    if (typeof hit === "string" && hit) return hit;
    const trimmed = key.trim();
    if (trimmed !== key) {
      const trimmedHit = map[trimmed];
      if (typeof trimmedHit === "string" && trimmedHit) return trimmedHit;
    }
    return "";
  }

  function pick(obj, lang) {
    if (obj == null) return "";
    if (typeof obj === "string") {
      return lang === "en" ? (enOverride(obj) || obj) : obj;
    }
    const direct = obj[lang];
    if (lang === "en" && typeof obj.zh === "string") {
      const hit = enOverride(obj.zh);
      if (hit) return hit;
    }
    if (direct) return direct;
    return obj.zh || obj.en || "";
  }
  function t(obj) { return pick(obj, state.mode === "en" ? "en" : "zh"); }
  function isBoth() { return state.mode === "both"; }

  function text(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") {
      const en = enOverride(obj);
      if (!en) return esc(obj);
      if (!isBoth()) return esc(state.mode === "en" ? en : obj);
      return `<span class="bi-zh">${esc(obj)}</span><span class="bi-en">${esc(en)}</span>`;
    }
    if (!isBoth()) return esc(pick(obj, state.mode));
    const zh = pick(obj, "zh");
    const en = pick(obj, "en");
    if (!en || en === zh) return esc(zh);
    return `<span class="bi-zh">${esc(zh)}</span><span class="bi-en">${esc(en)}</span>`;
  }

  function list(items, cls) {
    const arr = (items || []).filter(Boolean);
    if (!arr.length) return "";
    return `<ul class="${cls}">${arr.map((x) => {
      const feats = (x && x.features) || [];
      const chips = feats.map(featureChipMarkup).join("");
      return `<li>${text(x)}${chips}</li>`;
    }).join("")}</ul>`;
  }

  // 带稳定 data-text-key 的文本：始终同时输出中英两个 span，
  // 由 CSS 按当前语言档隐藏另一个。两个 span 共用同一个键，
  // 由 text-editor 的 elLanguage() 决定存到 zh 还是 en 槽位。
  function keyed(obj, key) {
    if (obj == null) return "";
    const zh = typeof obj === "string" ? obj : pick(obj, "zh");
    const en = typeof obj === "string" ? (enOverride(obj) || obj) : pick(obj, "en");
    return `<span class="bi-zh" data-text-key="${key}">${esc(zh)}</span>` +
           `<span class="bi-en" data-text-key="${key}">${esc(en)}</span>`;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------------------------------------------------------------- 数据 */
  // 自己写的 / 导入的分支树按星系统存放，优先级高于内置树
  const CUSTOM_KEY = "koronus-story-tree-custom-v1";
  let customCache = null;

  function customTrees() {
    if (customCache) return customCache;
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "{}");
      customCache = raw && typeof raw === "object" ? raw : {};
    } catch {
      customCache = {};
    }
    return customCache;
  }

  function saveCustomTrees() {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customCache || {}));
    } catch { /* 忽略配额错误 */ }
  }

  // 星的「有没有剧情树」标记（筛选项、标签、名字下划线）要跟着树的新建/导入/删除走
  function notifyChanged() {
    try {
      window.dispatchEvent(new CustomEvent("koronus:story-tree-changed"));
    } catch { /* 忽略 */ }
  }

  // ---- 地图 ↔ 任务树：多对多 -----------------------------------------------
  // meta.mapIds 是树自带的原生归属（内置树是常量，改不了文件）。这里再存一层
  // 「某张地图加入某棵树」，于是：一张图能挂多棵树，一棵树也能被外星系的地图挂上。
  const LINK_KEY = "koronus-story-tree-links-v1";
  let linkCache = null;

  function mapLinks() {
    if (linkCache) return linkCache;
    try {
      const raw = JSON.parse(localStorage.getItem(LINK_KEY) || "{}");
      linkCache = raw && typeof raw === "object" ? raw : {};
    } catch {
      linkCache = {};
    }
    return linkCache;
  }

  function saveMapLinks() {
    try {
      localStorage.setItem(LINK_KEY, JSON.stringify(linkCache || {}));
    } catch { /* 忽略配额错误 */ }
  }

  // 全站所有树：内置树 + 自建 / 导入的树
  function allTrees() {
    const out = [];
    const seen = new Set();
    BUILTINS.forEach((tree) => {
      const id = tree.meta.id;
      if (!seen.has(id)) { seen.add(id); out.push(tree); }
    });
    Object.values(customTrees()).forEach((t) => {
      const id = t && t.meta && t.meta.id;
      if (id && !seen.has(id)) { seen.add(id); out.push(t); }
    });
    return sortByStoryOrder(out);
  }

  // 带序号的树按 meta.sequence（其次 meta.order）排；没序号的一律排到最后，组内保持原序。
  function storyOrder(tree) {
    const meta = tree && tree.meta;
    if (!meta) return null;
    const raw = meta.sequence !== undefined && meta.sequence !== null ? meta.sequence : meta.order;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  function sortByStoryOrder(list) {
    return list.slice().sort((a, b) => {
      const ao = storyOrder(a);
      const bo = storyOrder(b);
      if (ao === null && bo === null) return 0;
      if (ao === null) return 1;
      if (bo === null) return -1;
      return ao - bo;
    });
  }

  function treeById(treeId) {
    return allTrees().find((t) => t.meta && t.meta.id === treeId) || null;
  }

  // ---- 树级元信息：改名 / 关联的任务日志条目 ------------------------------
  // 内置树的 meta 来自数据文件（常量），改名和任务关联都要单独存一层。
  const META_KEY = "koronus-story-tree-meta-v1";
  let treeMetaCache = null;

  function treeMetaStore() {
    if (treeMetaCache) return treeMetaCache;
    try {
      const raw = JSON.parse(localStorage.getItem(META_KEY) || "{}");
      treeMetaCache = raw && typeof raw === "object" ? raw : {};
    } catch {
      treeMetaCache = {};
    }
    return treeMetaCache;
  }

  function saveTreeMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(treeMetaCache || {}));
    } catch { /* 忽略配额错误 */ }
  }

  function treeMetaOf(treeId) {
    const hit = treeMetaStore()[treeId];
    return hit && typeof hit === "object" ? hit : {};
  }

  // 改过名就用改过的，否则用树自己的标题
  function titleOf(tree) {
    if (!tree || !tree.meta) return { zh: "", en: "" };
    const base = tree.meta.title || { zh: tree.meta.id, en: tree.meta.id };
    const ov = treeMetaOf(tree.meta.id).title;
    if (!ov) return base;
    const zh = String(ov.zh || "").trim();
    const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.storyTreeMeta?.[tree.meta.id];
    const overlayEn = overlay && overlay.zh === zh && typeof overlay.en === "string" ? overlay.en.trim() : "";
    const en = String(ov.en || "").trim() || overlayEn;
    if (!zh && !en) return base;
    return { zh: zh || en, en: en || zh };
  }

  function renameTree(treeId, title) {
    if (!treeId) return false;
    const store = treeMetaStore();
    const entry = store[treeId] && typeof store[treeId] === "object" ? store[treeId] : {};
    const zh = String((title && title.zh) || "").trim();
    const en = String((title && title.en) || "").trim();
    if (!zh && !en) delete entry.title;
    else entry.title = { zh, en };
    store[treeId] = entry;
    saveTreeMeta();
    notifyChanged();
    return true;
  }

  // 关联的任务：存快照（id + 中英标题 + 章节），不依赖任务数据先加载
  function treeQuests(treeId) {
    const list = treeMetaOf(treeId).quests;
    return Array.isArray(list) ? list.filter((q) => q && q.id) : [];
  }

  function setTreeQuests(treeId, list) {
    if (!treeId) return false;
    const store = treeMetaStore();
    const entry = store[treeId] && typeof store[treeId] === "object" ? store[treeId] : {};
    const clean = (Array.isArray(list) ? list : [])
      .filter((q) => q && q.id)
      .map((q) => ({
        id: String(q.id),
        title: { zh: String((q.title && q.title.zh) || ""), en: String((q.title && q.title.en) || "") },
        group: { zh: String((q.group && q.group.zh) || ""), en: String((q.group && q.group.en) || "") },
      }));
    if (clean.length) entry.quests = clean;
    else delete entry.quests;
    store[treeId] = entry;
    saveTreeMeta();
    return true;
  }

  // 反查：这条任务被哪些树挂了（任务日志那边用）
  function treesForQuest(questId) {
    if (!questId) return [];
    const store = treeMetaStore();
    return allTrees().filter((tree) => {
      const entry = store[tree.meta.id];
      const list = entry && Array.isArray(entry.quests) ? entry.quests : [];
      return list.some((q) => q && q.id === questId);
    });
  }

  function openTreeById(treeId) {
    const tree = treeById(treeId);
    return tree ? open(tree) : false;
  }

  // 跳转卡片：优先在当前页签组里切，保留其余任务树；
  // 找不到才退回单树打开。
  function jumpToTree(treeId) {
    const tabs = state.tabs || [];
    const idx = tabs.findIndex((t) => t && t.meta && t.meta.id === treeId);
    if (idx >= 0) {
      return open(tabs[idx], tabs, idx, { allowAdd: state.allowAdd, mapId: state.curMapId });
    }
    return openTreeById(treeId);
  }

  function questUrl(questId) {
    return `quests.html?quest=${encodeURIComponent(questId)}`;
  }

  // 一张地图挂着的所有树：原生归属在前，手工归属在后
  function treesForMap(mapId) {
    if (!mapId) return [];
    const extra = mapLinks()[mapId] || [];
    const native = [];
    const linked = [];
    allTrees().forEach((tree) => {
      const meta = tree.meta || {};
      if ((meta.mapIds || []).includes(mapId)) native.push(tree);
      else if (extra.includes(meta.id)) linked.push(tree);
    });
    return sortByStoryOrder(native.concat(linked));
  }

  function mapHasTree(mapId) { return treesForMap(mapId).length > 0; }

  // 原生归属（树自带的 mapIds）不在这里改，取消时只动手工那层
  function isNativeLink(mapId, treeId) {
    const tree = treeById(treeId);
    return Boolean(tree && (tree.meta.mapIds || []).includes(mapId));
  }

  function isMapOnTree(mapId, treeId) {
    if (isNativeLink(mapId, treeId)) return true;
    return (mapLinks()[mapId] || []).includes(treeId);
  }

  function assignMapToTree(mapId, treeId) {
    if (!mapId || !treeId) return false;
    if (isMapOnTree(mapId, treeId)) return true;
    const links = mapLinks();
    const list = Array.isArray(links[mapId]) ? links[mapId].slice() : [];
    if (!list.includes(treeId)) list.push(treeId);
    links[mapId] = list;
    saveMapLinks();
    notifyChanged();
    return true;
  }

  function unassignMapFromTree(mapId, treeId) {
    if (!mapId || !treeId || isNativeLink(mapId, treeId)) return false;
    const links = mapLinks();
    const list = (Array.isArray(links[mapId]) ? links[mapId] : []).filter((id) => id !== treeId);
    if (list.length) links[mapId] = list; else delete links[mapId];
    saveMapLinks();
    notifyChanged();
    return true;
  }

  // ---- 虚空舰：没有所属星系的舰内地图 -----------------------------------
  // 它们不在任何 system 的 maps 里，靠 storyLocations.voidship 的 sublocations 挂起来。
  let voidshipIdsCache = null;
  // DLC1 now has its own story entry; its maps must not be re-attached to the
  // voidship tree just because their ids begin with `voidship-`.
  const DLC1_STORY_MAP_IDS = new Set([
    "remaining-3d8aee1b045b", "remaining-e9789547bbb6", "remaining-5e03df0807a0",
    "remaining-6813309ce507", "remaining-6813309ce507-ch4", "remaining-9dbf6fd16421",
    "remaining-9dbf6fd16421-ch4", "remaining-7da920df82ca", "voidship-reliquary",
    "voidship-crypt", "remaining-2c9715f73f2e",
  ]);

  function voidshipMapIds() {
    if (voidshipIdsCache) return voidshipIdsCache;
    const payload = window.KORONUS_LOCATION_DATA || {};
    const ids = new Set();
    (payload.maps || []).forEach((map) => {
      if (map && map.id && /^voidship-/.test(map.id) && !DLC1_STORY_MAP_IDS.has(map.id)) ids.add(map.id);
    });
    const story = (payload.storyLocations || []).find((entry) => entry && entry.id === "voidship");
    ((story && story.sublocations) || []).forEach((sub) => {
      (sub && sub.mapIds ? sub.mapIds : []).forEach((id) => { if (id) ids.add(id); });
    });
    voidshipIdsCache = ids;
    return ids;
  }

  function isVoidshipContext(systemId, mapId) {
    if (systemId === "voidship") return true;
    return Boolean(mapId && voidshipMapIds().has(mapId));
  }

  // 同一个星系可以有多棵自建树：主键仍是 systemId，第 2 棵起用 systemId#2、systemId#3…
  function customInSystem(systemId) {
    const out = [];
    const store = customTrees();
    Object.keys(store).forEach((key) => {
      const tree = store[key];
      if (!tree || !tree.meta) return;
      if (key === systemId || key.indexOf(systemId + "#") === 0 || tree.meta.systemId === systemId) {
        out.push({ key, tree });
      }
    });
    return out;
  }

  function treeFor(systemId, mapId) {
    if (mapId) return treesForMap(mapId)[0] || null;
    // 星系 / 剧情地点的 id 本身也可能被树挂在 mapIds 上（科摩罗、竞技场这类
    // 地图没有 systemId，只有同名 id），先按地图命中一次
    if (systemId) {
      const byOwnId = treesForMap(systemId)[0];
      if (byOwnId) return byOwnId;
    }
    const custom = customTrees();
    if (systemId && custom[systemId]) return custom[systemId];
    const rest = systemId ? customInSystem(systemId)[0] : null;
    if (rest) return rest.tree;
    const builtin = BUILTINS.find((tree) => tree && tree.meta && systemId && tree.meta.systemId === systemId);
    return builtin || null;
  }

  // 挂在某个星图节点（星站 / 异常点）上的树：详情框用它出「剧情分支树」按钮
  function treesForNode(nodeId) {
    if (!nodeId) return [];
    return allTrees().filter((tree) => {
      const ids = tree && tree.meta && tree.meta.nodeIds;
      return Array.isArray(ids) && ids.indexOf(nodeId) >= 0;
    });
  }

  // ---- 星系入口 → 地图剧情树 ------------------------------------------------
  // 树是按地图挂的：星系按钮先列出本星系「有树」的地图（顺序跟 koronus-location-data
  // 里的地图数组一致），选一张再开；只有一张有树时直接开，不弹框。
  function mapsOfSystem(systemId) {
    const payload = window.KORONUS_LOCATION_DATA || {};
    const maps = Array.isArray(payload.maps) ? payload.maps : [];
    if (!systemId) return [];
    return maps.filter((map) => map && map.id &&
      (map.systemId === systemId || map.parentSystemId === systemId));
  }

  function mapTreeEntries(systemId) {
    return mapsOfSystem(systemId)
      .map((map) => ({ map, trees: treesForMap(map.id) }))
      .filter((entry) => entry.trees.length)
      .map((entry) => ({ map: entry.map, trees: entry.trees, tree: entry.trees[0] }));
  }

  function systemTrees(systemId) {
    const out = [];
    // 该 id 直接挂在树的 mapIds 上（科摩罗、竞技场等没有 systemId 的地图）
    treesForMap(systemId).forEach((tree) => out.push(tree));
    mapsOfSystem(systemId).forEach((map) => {
      treesForMap(map.id).forEach((tree) => out.push(tree));
    });
    // 不挂在任何地图上的星系级树（星站 / 异常点剧情）也要能从这里进
    allTrees().forEach((tree) => {
      if (tree.meta && tree.meta.systemId === systemId) out.push(tree);
    });
    return sortByStoryOrder(out.filter((tree, i) => out.findIndex((x) => x.meta.id === tree.meta.id) === i));
  }

  // 虚空舰没有星系：把舰内地图的任务树按地图顺序收集起来
  function voidshipTrees() {
    const ids = voidshipMapIds();
    const out = [];
    ((window.KORONUS_LOCATION_DATA || {}).maps || []).forEach((map) => {
      if (!map || !map.id || !ids.has(map.id)) return;
      treesForMap(map.id).forEach((tree) => out.push(tree));
    });
    // 虚空舰级树（meta.systemId=voidship、没有挂具体地图的那种）也要算进来，
    // 否则舰内明明有树，入口却显示「还没有剧情任务树」。
    allTrees().forEach((tree) => {
      if (tree.meta && tree.meta.systemId === "voidship") out.push(tree);
    });
    return out.filter((tree, i) => out.findIndex((x) => x.meta.id === tree.meta.id) === i);
  }

  let mapPicker = null;

  function closeMapPicker() {
    if (mapPicker) mapPicker.hidden = true;
  }

  function ensureMapPicker() {
    if (mapPicker) return mapPicker;
    const wrap = document.createElement("div");
    wrap.className = "map-choice-popover story-map-choice";
    wrap.hidden = true;
    wrap.style.left = "50%";
    wrap.style.top = "50%";
    wrap.style.transform = "translate(-50%, -50%)";
    wrap.innerHTML = '<section class="panel map-choice" role="dialog" aria-modal="false">'
      + '<div class="eyebrow" data-picker="eyebrow"></div>'
      + '<h2 data-picker="title"></h2>'
      + '<div class="map-choice-list" data-picker="list"></div>'
      + '<button class="location-action" type="button" data-picker="cancel"></button>'
      + '</section>';
    wrap.querySelector('[data-picker="cancel"]').addEventListener("click", closeMapPicker);
    wrap.addEventListener("pointerdown", (event) => event.stopPropagation());
    document.body.append(wrap);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeMapPicker();
    }, true);
    window.addEventListener("resize", closeMapPicker);
    mapPicker = wrap;
    return wrap;
  }

  function openMapPicker(entries) {
    const wrap = ensureMapPicker();
    const en = document.documentElement.lang === "en";
    wrap.querySelector('[data-picker="eyebrow"]').textContent = en ? "STORY BRANCHES" : "剧情任务树";
    wrap.querySelector('[data-picker="title"]').textContent = en ? "Pick a map" : "选择地图";
    wrap.querySelector('[data-picker="cancel"]').textContent = en ? "Cancel" : "取消";
    const list = wrap.querySelector('[data-picker="list"]');
    list.replaceChildren();
    entries.forEach((entry) => {
      const name = entry.map.name || {};
      const button = document.createElement("button");
      button.type = "button";
      button.className = "map-choice-button";
      button.textContent = (en ? name.en : name.zh) || name.zh || name.en || entry.map.id;
      button.addEventListener("click", () => {
        closeMapPicker();
        openForMap(entry.map.id, { allowAdd: false });
      });
      list.append(button);
    });
    wrap.hidden = false;
  }

  // ---- 右键地图「归属任务树」：把这张图加进任意已有的树（跨星系、可多选）----
  let assignPanel = null;

  function closeAssignPicker() {
    if (assignPanel) assignPanel.hidden = true;
  }

  function systemNameOf(systemId) {
    const payload = window.KORONUS_LOCATION_DATA || {};
    const systems = Array.isArray(payload.systems) ? payload.systems : [];
    const hit = systems.find((sys) => sys && sys.id === systemId);
    const name = hit && hit.name;
    if (!name) return systemId || "";
    return (document.documentElement.lang === "en" ? name.en : name.zh) || name.zh || name.en || systemId;
  }

  function mapNameOf(mapId) {
    const payload = window.KORONUS_LOCATION_DATA || {};
    const maps = Array.isArray(payload.maps) ? payload.maps : [];
    const hit = maps.find((map) => map && map.id === mapId);
    const name = hit && hit.name;
    if (!name) return mapId;
    return (document.documentElement.lang === "en" ? name.en : name.zh) || name.zh || name.en || mapId;
  }

  function ensureAssignPanel() {
    if (assignPanel) return assignPanel;
    const wrap = document.createElement("div");
    wrap.className = "story-assign-popover panel";
    wrap.hidden = true;
    wrap.setAttribute("role", "dialog");
    wrap.innerHTML = '<div class="eyebrow" data-assign="eyebrow"></div>'
      + '<h3 class="story-assign-title" data-assign="title"></h3>'
      + '<p class="story-assign-hint" data-assign="hint"></p>'
      + '<div class="story-assign-list" data-assign="list"></div>'
      + '<button class="location-action" type="button" data-assign="done"></button>';
    wrap.querySelector('[data-assign="done"]').addEventListener("click", closeAssignPicker);
    wrap.addEventListener("pointerdown", (event) => event.stopPropagation());
    document.body.append(wrap);
    document.addEventListener("pointerdown", (event) => {
      if (assignPanel && !assignPanel.hidden && !assignPanel.contains(event.target)) closeAssignPicker();
    }, true);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeAssignPicker();
    }, true);
    assignPanel = wrap;
    return wrap;
  }

  function renderAssignRows(mapId) {
    const wrap = assignPanel;
    const list = wrap.querySelector('[data-assign="list"]');
    const en = document.documentElement.lang === "en";
    const trees = allTrees();
    if (!trees.length) {
      const empty = document.createElement("div");
      empty.className = "story-assign-empty";
      empty.textContent = en ? "No story trees yet." : "还没有任何任务树。";
      list.replaceChildren(empty);
      return;
    }
    const frag = document.createDocumentFragment();
    trees.forEach((tree) => {
      const meta = tree.meta || {};
      const on = isMapOnTree(mapId, meta.id);
      const native = isNativeLink(mapId, meta.id);
      const row = document.createElement("button");
      row.type = "button";
      row.className = "story-assign-row" + (on ? " on" : "") + (native ? " native" : "");
      row.setAttribute("aria-pressed", on ? "true" : "false");
      row.disabled = native;
      row.title = native
        ? (en ? "Built into the tree; cannot be removed here" : "树自带的归属，这里不能取消")
        : (en ? "Click to add / remove" : "点击加入 / 移除");
      const box = document.createElement("span");
      box.className = "box";
      box.textContent = on ? "✓" : "";
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = pick(titleOf(tree), en ? "en" : "zh") || meta.id;
      const sys = document.createElement("span");
      sys.className = "sys";
      sys.textContent = systemNameOf(meta.systemId);
      row.append(box, name, sys);
      row.addEventListener("click", () => {
        if (native) return;
        if (isMapOnTree(mapId, meta.id)) unassignMapFromTree(mapId, meta.id);
        else assignMapToTree(mapId, meta.id);
        renderAssignRows(mapId);
      });
      frag.append(row);
    });
    list.replaceChildren(frag);
  }

  function openAssignPicker(mapId, x, y) {
    if (!mapId) return false;
    const wrap = ensureAssignPanel();
    const en = document.documentElement.lang === "en";
    wrap.querySelector('[data-assign="eyebrow"]').textContent = en ? "STORY BRANCHES" : "剧情任务树";
    wrap.querySelector('[data-assign="title"]').textContent = en ? "Attach story trees" : "归属任务树";
    wrap.querySelector('[data-assign="hint"]').textContent = en
      ? `${mapNameOf(mapId)} · tick any tree, several allowed`
      : `${mapNameOf(mapId)} · 勾选即可加入，可多选`;
    wrap.querySelector('[data-assign="done"]').textContent = en ? "Done" : "完成";
    renderAssignRows(mapId);
    wrap.hidden = false;
    const rect = wrap.getBoundingClientRect();
    const left = Math.max(8, Math.min(x || 240, window.innerWidth - rect.width - 8));
    const top = Math.max(8, Math.min(y || 240, window.innerHeight - rect.height - 8));
    wrap.style.left = `${left}px`;
    wrap.style.top = `${top}px`;
    return true;
  }

  // ---- 虚空舰入口：新建「虚空舰」树 / 打开舰内已有树的地图 ----------------
  let voidshipPicker = null;

  function closeVoidshipEntry() {
    if (voidshipPicker) voidshipPicker.hidden = true;
  }

  function ensureVoidshipPicker() {
    if (voidshipPicker) return voidshipPicker;
    const wrap = document.createElement("div");
    wrap.className = "map-choice-popover story-map-choice story-voidship-choice";
    wrap.hidden = true;
    wrap.style.left = "50%";
    wrap.style.top = "50%";
    wrap.style.transform = "translate(-50%, -50%)";
    wrap.innerHTML = '<section class="panel map-choice" role="dialog" aria-modal="false">'
      + '<div class="eyebrow" data-vs="eyebrow"></div>'
      + '<h2 data-vs="title"></h2>'
      + '<div class="map-choice-list" data-vs="list"></div>'
      + '<button class="story-tree-new" type="button" data-vs="new"></button>'
      + '<button class="location-action" type="button" data-vs="cancel"></button>'
      + '</section>';
    wrap.querySelector('[data-vs="cancel"]').addEventListener("click", closeVoidshipEntry);
    wrap.querySelector('[data-vs="new"]').addEventListener("click", () => {
      const mapId = wrap.dataset.mapId || null;
      const trees = customTrees();
      if (!trees.voidship) {
        trees.voidship = makeEmptyTree("voidship", "虚空舰");
        saveCustomTrees();
        notifyChanged();
      }
      const tree = trees.voidship;
      if (mapId) assignMapToTree(mapId, tree.meta.id);
      closeVoidshipEntry();
      if (!(mapId && openForMap(mapId))) open(tree);
    });
    wrap.addEventListener("pointerdown", (event) => event.stopPropagation());
    document.body.append(wrap);
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeVoidshipEntry();
    }, true);
    window.addEventListener("resize", closeVoidshipEntry);
    voidshipPicker = wrap;
    return wrap;
  }

  function openVoidshipEntry(mapId) {
    const all = voidshipTrees();
    if (all.length) {
      closeVoidshipEntry();
      const index = mapId
        ? Math.max(0, all.findIndex((tree) => (tree.meta.mapIds || []).includes(mapId)))
        : 0;
      return open(all[index] || all[0], all, index, { allowAdd: false });
    }
    const wrap = ensureVoidshipPicker();
    const en = document.documentElement.lang === "en";
    wrap.dataset.mapId = mapId || "";
    wrap.querySelector('[data-vs="eyebrow"]').textContent = en ? "STORY BRANCHES" : "剧情任务树";
    wrap.querySelector('[data-vs="title"]').textContent = en ? "Voidship" : "虚空舰";
    wrap.querySelector('[data-vs="cancel"]').textContent = en ? "Cancel" : "取消";
    const groupTree = customTrees().voidship;
    const newBtn = wrap.querySelector('[data-vs="new"]');
    // 虚空舰总览入口只读：只显示舰内已有地图的任务树
    newBtn.hidden = !mapId;
    newBtn.textContent = groupTree
      ? (en ? "+ Add this map to the voidship tree" : "＋ 把这张地图加入「虚空舰」任务树")
      : (en ? "+ Create a voidship story tree" : "＋ 新建「虚空舰」任务树");
    const list = wrap.querySelector('[data-vs="list"]');
    list.replaceChildren();
    const payload = window.KORONUS_LOCATION_DATA || {};
    const order = (payload.maps || []).map((map) => map && map.id);
    (payload.maps || [])
      .filter((map) => map && map.id && voidshipMapIds().has(map.id) && treesForMap(map.id).length)
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      .forEach((map) => {
        const name = map.name || {};
        const button = document.createElement("button");
        button.type = "button";
        button.className = "map-choice-button";
        button.textContent = (en ? name.en : name.zh) || name.zh || name.en || map.id;
        button.addEventListener("click", () => {
          closeVoidshipEntry();
          openForMap(map.id, { allowAdd: false });
        });
        list.append(button);
      });
    if (!list.children.length) {
      const hint = document.createElement("div");
      hint.className = "map-choice-empty";
      hint.textContent = en
        ? "No story trees inside the voidship yet."
        : "舰内还没有剧情任务树。";
      list.append(hint);
    }
    wrap.hidden = false;
    return true;
  }

  // 地图条目没有 systemId（DLC4 的二十张图、虚空舰整批都是 null）时，
  // 从挂在这张图上的树反推它属于哪个星系，fab 才能列出同章节的全部树。
  function systemForMap(mapId) {
    if (!mapId) return null;
    const direct = treesForMap(mapId);
    for (let i = 0; i < direct.length; i += 1) {
      const sys = direct[i].meta && direct[i].meta.systemId;
      if (sys) return sys;
    }
    const maps = ((window.KORONUS_LOCATION_DATA || {}).maps) || [];
    const map = maps.find((row) => row && row.id === mapId);
    const own = map && (map.parentSystemId || map.systemId);
    if (own) return own;
    // DLC 章节兜底：DLC4 地图的 systemId 全是 null，但树统一记在 dlc4 下。
    const chapter = /^(dlc\d)-/.exec(mapId);
    if (chapter) {
      const hit = allTrees().some((tree) => tree.meta && tree.meta.systemId === chapter[1]);
      if (hit) return chapter[1];
    }
    return null;
  }

  // 星系入口：一次把本星系所有地图的任务树列成页签。地图内调用时传入
  // allowAdd 与 mapId，新建的树会挂到当前地图上，但页签仍然是全量。
  function openSystemEntry(systemId, opts) {
    const trees = systemTrees(systemId);
    if (!trees.length) return false;
    return open(trees[0], trees, 0, Object.assign({ allowAdd: false }, opts || {}));
  }

  // 新建 / 导入的树沿用内置树的图例与按钮文案，避免出现空面板
  function baseMeta() {
    const m = (DATA && DATA.meta) || {};
    return {
      legend: m.legend || {
        start: { zh: "起始", en: "Start" },
        step: { zh: "主线步骤", en: "Main step" },
        branch: { zh: "剧情分支", en: "Branch" },
        outcome: { zh: "结局", en: "Outcome" },
        end: { zh: "收束", en: "Converge" },
      },
      ui: m.ui || {},
    };
  }

  function makeEmptyTree(systemId, systemName) {
    const base = baseMeta();
    const name = systemName || systemId;
    return {
      meta: {
        id: "custom_" + systemId,
        title: { zh: `${name} · 剧情分支树`, en: `${name} · Story Branches` },
        subtitle: { zh: "自建分支树", en: "Custom tree" },
        systemId,
        mapIds: [],
        legend: base.legend,
        ui: base.ui,
        custom: true,
      },
      nodes: [{
        id: "start", row: 0, col: 0, kind: "start",
        label: { zh: "起点：右键空白处新增框体，右键框体改类型 / 复制", en: "Start: right-click the canvas to add a box" },
        requires: [], effects: [], links: [], options: [],
      }],
    };
  }

  function nextCustomKey(systemId) {
    const store = customTrees();
    if (!store[systemId]) return systemId;
    let i = 2;
    while (store[`${systemId}#${i}`]) i += 1;
    return `${systemId}#${i}`;
  }

  let treeSerial = 0;
  function uniqueTreeId() {
    treeSerial += 1;
    return `custom_${Date.now().toString(36)}${treeSerial.toString(36)}`;
  }

  // 「＋」新建：挂到当前地图，标题用地图名（跟随改名）＋序号
  function createTreeForMap(mapId) {
    if (!mapId) return null;
    const payload = window.KORONUS_LOCATION_DATA || {};
    const map = (payload.maps || []).find((m) => m && m.id === mapId) || {};
    const systemId = map.systemId || map.parentSystemId || "voidship";
    const official = map.name || {};
    const zh = window.KoronusText?.label(`map:${mapId}:name`, "zh", "") || official.zh || mapId;
    const en = window.KoronusText?.label(`map:${mapId}:name`, "en", "") || official.en || zh;
    const serial = treesForMap(mapId).filter((t) => t.meta && t.meta.custom).length + 1;
    const tree = makeEmptyTree(systemId, zh);
    tree.meta.id = uniqueTreeId();
    tree.meta.systemId = systemId;
    tree.meta.title = { zh: `${zh}：剧情树${serial}`, en: `${en}: Story Tree ${serial}` };
    tree.meta.mapIds = [mapId];
    customTrees()[nextCustomKey(systemId)] = tree;
    saveCustomTrees();
    notifyChanged();
    return tree;
  }

  function deleteTreeById(treeId) {
    const store = customTrees();
    const key = Object.keys(store).find((k) => store[k] && store[k].meta && store[k].meta.id === treeId);
    if (!key) return false;   // 内置树（数据文件里的）不能删
    delete store[key];
    saveCustomTrees();
    const links = mapLinks();
    Object.keys(links).forEach((mapId) => {
      const next = (links[mapId] || []).filter((id) => id !== treeId);
      if (next.length) links[mapId] = next; else delete links[mapId];
    });
    saveMapLinks();
    try {
      const edits = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      delete edits[treeId];
      localStorage.setItem(STORE_KEY, JSON.stringify(edits));
    } catch { /* 忽略配额错误 */ }
    try {
      const meta = JSON.parse(localStorage.getItem(META_KEY) || "{}");
      delete meta[treeId];
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch { /* 忽略配额错误 */ }
    treeMetaCache = null;
    notifyChanged();
    return true;
  }

  /* ---------------------------------------------------------------- 布局 */
  const NODE_W = 226;
  // 列间距减半；分支离主线较远时再压缩空列，避免整棵树被拉得太宽。
  const COL_GAP = 37;
  const COL_STEP = NODE_W + COL_GAP;
  const ROW_GAP = 26;
  const GRID = 16;

  function mainColumn(tree) {
    const counts = new Map();
    tree.nodes.forEach((n) => {
      if (n.lane) return; // 泳道树不参与主线中轴统计
      counts.set(n.col, (counts.get(n.col) || 0) + 1);
    });
    let center = 0;
    let best = -1;
    [...counts.entries()].sort((a, b) => a[0] - b[0]).forEach(([col, count]) => {
      if (count > best) { center = col; best = count; }
    });
    return center;
  }

  // 按行摆放：同一排的左右分支紧贴主线，左右各占一个列距。
  // 不再让远处的分支跟着全局列号跑，避免同一排的左右节点被空列拉得很远。
  function layout(tree) {
    const rows = {};
    tree.nodes.forEach((n) => {
      if (n.lane) return; // 泳道节点由 applyLaneLayout 单独排版
      (rows[n.row] = rows[n.row] || []).push(n);
    });
    Object.keys(rows).forEach((r) => rows[r].sort((a, b) => a.col - b.col));
    const center = mainColumn(tree);
    let maxLeft = 0;
    let maxRight = 0;
    Object.values(rows).forEach((items) => {
      const left = items.filter((n) => n.col < center).length;
      const right = items.filter((n) => n.col > center).length;
      maxLeft = Math.max(maxLeft, left);
      maxRight = Math.max(maxRight, right);
    });
    const centerX = 40 + maxLeft * COL_STEP;
    const placed = {};
    // 泳道节点先放占位坐标；未手动拖动时由 applyLaneLayout 统一排版。
    tree.nodes.forEach((n) => {
      if (!n.lane) return;
      let ov = state.pos[n.id];
      // 结局树结构改版后，旧版本留下的拖动坐标不再参与排版，避免错位。
      const gen = state.tree && state.tree.meta && state.tree.meta.endingGen;
      if (ov && ov.gen !== gen) ov = null;
      placed[n.id] = {
        node: n,
        x: ov ? ov.x : 0,
        y: ov ? ov.y : 0,
        w: n.w || NODE_W,
        h: 0,
        fixed: Boolean(ov),
      };
    });
    Object.keys(rows).forEach((r) => {
      const items = rows[r];
      const left = items.filter((n) => n.col < center);
      const mid = items.filter((n) => n.col === center);
      const right = items.filter((n) => n.col > center);
      const put = (n, x) => {
        let ov = state.pos[n.id];
        if (n.lane) {
          const gen = state.tree && state.tree.meta && state.tree.meta.endingGen;
          if (ov && ov.gen !== gen) ov = null;
        }
        placed[n.id] = {
          node: n,
          x: ov ? ov.x : x,
          y: ov ? ov.y : 0,
          w: n.w || NODE_W, h: 0, fixed: Boolean(ov),
        };
      };
      left.forEach((n, i) => put(n, centerX - (left.length - i) * COL_STEP));
      mid.forEach((n, i) => put(n, centerX + (i - (mid.length - 1) / 2) * COL_STEP));
      right.forEach((n, i) => put(n, centerX + (i + 1) * COL_STEP));
    });
    return {
      placed, rows, maxCol: center + maxRight, width: 0, height: 0,
      minX: 0, minY: 0, maxX: 0, maxY: 0, contentW: 0, contentH: 0,
    };
  }

  // 量真实渲染高度，而不是用布局初值的 0 / 默认 60。
  // 自定义正文（applyNodeHtml）会改变框体自适应高度，必须套完再量。
  function measureNodeHeights(lay) {
    Object.values(lay.placed).forEach((p) => {
      const el = p.el;
      if (!el || !el.isConnected) return;
      const h = el.offsetHeight;
      if (h > 0) p.h = h;
    });
  }

  // 连线取框体当前实际高度；面板刚显示时 offsetHeight 可能为 0，才退回缓存值
  function nodeHeight(p) {
    const el = p && p.el;
    if (el && el.isConnected) {
      const h = el.offsetHeight;
      if (h > 0) return h;
    }
    return (p && p.h) || 60;
  }

  // 只给未拖动的节点排行距；拖动过的保持原位
  function applyRowTops(lay) {
    const rowKeys = Object.keys(lay.rows).map(Number).sort((a, b) => a - b);
    let y = 24;
    rowKeys.forEach((r) => {
      const items = lay.rows[r];
      let maxH = 0;
      items.forEach((n) => { maxH = Math.max(maxH, nodeHeight(lay.placed[n.id])); });
      items.forEach((n) => {
        const p = lay.placed[n.id];
        if (!p.fixed) p.y = y;
      });
      y += maxH + ROW_GAP;
    });
    let maxX = 0, maxY = 0;
    let minX = Infinity, minY = Infinity;
    Object.values(lay.placed).forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + p.w);
      maxY = Math.max(maxY, p.y + nodeHeight(p));
    });
    if (!Number.isFinite(minX)) minX = 0;
    if (!Number.isFinite(minY)) minY = 0;
    // 允许卡片拖到负坐标：画布仍以 0 为原点，但 SVG 用 min 偏移覆盖左边/上边。
    lay.minX = Math.min(0, minX);
    lay.minY = Math.min(0, minY);
    lay.maxX = Math.max(0, maxX);
    lay.maxY = Math.max(0, maxY);
    lay.width = Math.max(maxX + 40, 40);
    lay.height = Math.max(maxY + 40, y + 4);
    lay.contentW = Math.max(1, lay.maxX - lay.minX);
    lay.contentH = Math.max(1, lay.maxY - lay.minY);
  }

  // 结局分层树：带 lane 标记的节点脱离主线行流，整体排在主线下方。
  // 纵向树布局：depth 决定层（从上到下），叶子按 order 横向排槽，
  // 父节点水平居中于直接子节点。手动拖过（state.pos / fixed）的节点不覆盖。
  const TREE_TOP_GAP = 96;
  const TREE_V_GAP = 58;

  function applyLaneLayout(lay) {
    const all = Object.values(lay.placed);
    const treePs = all.filter((p) => p.node.lane);
    if (!treePs.length) return;

    const byId = new Map(treePs.map((p) => [p.node.id, p]));
    const ids = new Set(treePs.map((p) => p.node.id));

    let mainBottom = 0;
    all.forEach((p) => {
      if (!p.node.lane) mainBottom = Math.max(mainBottom, p.y + nodeHeight(p));
    });

    const seq = new Map();
    (state.tree && state.tree.nodes ? state.tree.nodes : []).forEach((n, i) => seq.set(n.id, i));

    const children = new Map();
    treePs.forEach((p) => {
      (p.node.links || []).forEach((to) => {
        if (ids.has(to)) {
          if (!children.has(p.node.id)) children.set(p.node.id, []);
          children.get(p.node.id).push(to);
        }
      });
    });

    const orderOf = (p) => {
      const o = p.node.order;
      return Number.isFinite(o) ? o : (seq.get(p.node.id) ?? 9999);
    };

    // 叶子（无同树子节点）按深度优先顺序占横向槽位。
    const leaves = treePs.filter((p) => !(children.get(p.node.id) || []).length);
    leaves.sort((a, b) => orderOf(a) - orderOf(b));
    const originX = 40;
    leaves.forEach((p, i) => {
      if (!p.fixed) p.x = originX + i * COL_STEP;
    });

    const maxDepth = Math.max(...treePs.map((p) => Number(p.node.depth) || 0));
    const layerH = {};
    treePs.forEach((p) => {
      const d = Number(p.node.depth) || 0;
      layerH[d] = Math.max(layerH[d] || 0, nodeHeight(p));
    });
    const yByDepth = {};
    let cursorY = mainBottom + TREE_TOP_GAP;
    for (let d = 0; d <= maxDepth; d += 1) {
      yByDepth[d] = cursorY;
      cursorY += (layerH[d] || 60) + TREE_V_GAP;
    }

    // 自深而浅：父节点放在本层 y，水平居中于子节点中心。
    for (let d = maxDepth; d >= 0; d -= 1) {
      treePs
        .filter((p) => (Number(p.node.depth) || 0) === d)
        .forEach((p) => {
          if (p.fixed) return;
          p.y = yByDepth[d];
          const cps = (children.get(p.node.id) || [])
            .map((cid) => byId.get(cid))
            .filter(Boolean);
          if (cps.length) {
            const cx = cps.reduce((s, cp) => s + cp.x + cp.w / 2, 0) / cps.length;
            p.x = cx - p.w / 2;
          } else if (!Number.isFinite(p.x)) {
            p.x = originX;
          }
        });
    }

    // 重新汇总整棵树包围盒。
    let minX = Infinity; let minY = Infinity; let maxX = 0; let maxY = 0;
    all.forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + p.w);
      maxY = Math.max(maxY, p.y + nodeHeight(p));
    });
    if (!Number.isFinite(minX)) { minX = 0; minY = 0; }
    lay.minX = Math.min(0, minX);
    lay.minY = Math.min(0, minY);
    lay.maxX = Math.max(0, maxX);
    lay.maxY = Math.max(0, maxY);
    lay.width = Math.max(maxX + 40, 40);
    lay.height = Math.max(maxY + 40, cursorY + 4);
    lay.contentW = Math.max(1, lay.maxX - lay.minX);
    lay.contentH = Math.max(1, lay.maxY - lay.minY);
  }

  // 括号连接器：开口朝上、尖朝下的宽括号；左右自动包住 spanIds 里的结局卡。
  function bracketPath(w) {
    const cx = w / 2;
    return `M2,2 L2,14 Q2,24 14,24 L${cx - 22},24 Q${cx - 8},24 ${cx},44 `
      + `Q${cx + 8},24 ${cx + 22},24 L${w - 14},24 Q${w - 2},24 ${w - 2},14 L${w - 2},2`;
  }

  function applyBrackets(lay) {
    const all = Object.values(lay.placed);
    const brackets = all.filter((p) => p.node.kind === "bracket");
    if (!brackets.length) return;
    brackets.forEach((p) => {
      const spans = (p.node.spanIds || []).map((id) => lay.placed[id]).filter(Boolean);
      if (spans.length) {
        const left = Math.min(...spans.map((s) => s.x));
        const right = Math.max(...spans.map((s) => s.x + s.w));
        p.x = left;
        p.w = Math.max(120, right - left);
        if (p.el) {
          p.el.style.left = p.x + "px";
          p.el.style.width = p.w + "px";
        }
      }
      const svg = p.el && p.el.querySelector(".stn-bracket-svg");
      if (svg) {
        svg.setAttribute("viewBox", `0 0 ${Math.round(p.w)} 46`);
        const path = svg.querySelector(".stn-bracket-line");
        if (path) path.setAttribute("d", bracketPath(p.w));
      }
    });
    let minX = Infinity; let minY = Infinity; let maxX = 0; let maxY = 0;
    all.forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + p.w);
      maxY = Math.max(maxY, p.y + nodeHeight(p));
    });
    if (!Number.isFinite(minX)) { minX = 0; minY = 0; }
    lay.minX = Math.min(0, minX);
    lay.minY = Math.min(0, minY);
    lay.maxX = Math.max(0, maxX);
    lay.maxY = Math.max(0, maxY);
    lay.width = Math.max(maxX + 40, 40);
    lay.height = Math.max(maxY + 40, 40);
    lay.contentW = Math.max(1, lay.maxX - lay.minX);
    lay.contentH = Math.max(1, lay.maxY - lay.minY);
  }

  /* ---------------------------------------------------------------- 连线集合 */
  function linkPairs() {
    const base = [];
    Object.values(state.lay ? state.lay.placed : {}).forEach((p) => {
      (p.node.links || []).forEach((to) => base.push([p.node.id, to]));
    });
    const key = (a, b) => a + "\u0000" + b;
    const del = new Set(state.delLinks.map((p) => key(p[0], p[1])));
    const out = base.filter((p) => !del.has(key(p[0], p[1])));
    const seen = new Set(out.map((p) => key(p[0], p[1])));
    state.addLinks.forEach((p) => {
      const k = key(p[0], p[1]);
      if (!seen.has(k)) { out.push([p[0], p[1]]); seen.add(k); }
    });
    return out;
  }

  function hasLink(a, b) {
    return linkPairs().some((p) => p[0] === a && p[1] === b);
  }

  /* ---------------------------------------------------------------- 骨架 */
  function build() {
    if (state.mounted) return;
    const wrap = document.createElement("div");
    wrap.className = "story-tree-panel";
    wrap.hidden = true;
    wrap.innerHTML = `
      <header class="story-tree-head">
        <div class="story-tree-titles">
          <div class="story-tree-title-row">
            <h2 class="story-tree-title" data-st="title"></h2>
            <button class="story-tree-rename" type="button" data-st="rename"
                    title="给这棵任务树改名" aria-label="改名">✎</button>
          </div>
          <div class="story-tree-subtitle" data-st="subtitle"></div>
        </div>
        <div class="story-tree-head-actions">
          <div class="story-tree-quests" data-st="quests"></div>
          <div class="story-tree-file">
            <button class="stf-io" type="button" data-st="exportBtn"></button>
            <button class="stf-io" type="button" data-st="importBtn"></button>
          </div>
          <div class="story-tree-lang" role="group" aria-label="语言模式">
            <button type="button" data-langmode="zh">中文</button>
            <button type="button" data-langmode="en">英文</button>
            <button type="button" data-langmode="both">双语对照</button>
          </div>
          <button class="story-tree-close" type="button" data-st="close" aria-label="关闭">×</button>
        </div>
      </header>
      <div class="story-tree-tabs" data-st="tabs" hidden></div>
      <div class="story-tree-scroll" data-st="scroll">
        <div class="story-tree-sizer" data-st="sizer">
          <div class="story-tree-canvas" data-st="canvas">
            <svg class="story-tree-links" data-st="links"></svg>
            <div class="story-tree-link-labels" data-st="linkLabels"></div>
            <svg class="story-tree-drag-links" data-st="dragLinks"></svg>
            <div class="story-tree-nodes" data-st="nodes"></div>
            <div class="story-tree-equipment" data-st="equipment" hidden></div>
            <div class="story-tree-endpoints" data-st="endpoints"></div>
          </div>
        </div>
      </div>
      <div class="story-tree-tools" role="toolbar" aria-label="任务树工具">
        <button class="stf-btn" type="button" data-st="linkMode"></button>
        <span class="story-tree-zoom">
          <button type="button" data-st="zoomOut" aria-label="缩小">−</button>
          <button type="button" data-st="zoomFit"></button>
          <button type="button" data-st="zoomIn" aria-label="放大">+</button>
          <span data-st="zoomLabel">100%</span>
        </span>
      </div>`;
    document.body.appendChild(wrap);

    const q = (k) => wrap.querySelector(`[data-st="${k}"]`);
    state.el = {
      wrap, title: q("title"), subtitle: q("subtitle"), legend: q("legend"), tabs: q("tabs"),
      quests: q("quests"), equipment: q("equipment"), rename: q("rename"),
      scroll: q("scroll"), sizer: q("sizer"), canvas: q("canvas"),
      links: q("links"), linkLabels: q("linkLabels"), nodes: q("nodes"), close: q("close"),
      dragLinks: q("dragLinks"), endpoints: q("endpoints"),
      zoomIn: q("zoomIn"), zoomOut: q("zoomOut"), zoomFit: q("zoomFit"),
      zoomLabel: q("zoomLabel"), linkMode: q("linkMode"), hint: q("hint"), reset: q("reset"),
      snapGrid: q("snapGrid"),
      linkKind: q("linkKind"), linkKindLabel: q("linkKindLabel"),
      exportBtn: q("exportBtn"), importBtn: q("importBtn"),
      langButtons: Array.from(wrap.querySelectorAll("[data-langmode]")),
    };

    state.el.close.addEventListener("click", close);
    state.el.rename.addEventListener("click", () => {
      if (state.tree && state.tree.meta) openRenameDialog(state.tree.meta.id);
    });
    state.el.zoomIn.addEventListener("click", () => setZoom(state.zoom * 1.15));
    state.el.zoomOut.addEventListener("click", () => setZoom(state.zoom / 1.15));
    state.el.zoomFit.addEventListener("click", fitZoom);
    state.el.linkMode.addEventListener("click", toggleLinkMode);
    state.el.exportBtn.addEventListener("click", exportCurrent);
    state.el.importBtn.addEventListener("click", () => pickFile((file) => importFile(file, state.tree?.meta?.systemId)));
    state.el.langButtons.forEach((b) =>
      b.addEventListener("click", () => setMode(b.dataset.langmode)));

    bindNodePointer();
    bindScrollPan();
    bindWheelZoom();
    bindContextMenu();
    bindLinkLabels();
    bindLinkFocus();
    bindEndpointDrag();

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.open) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    });
    window.addEventListener("koronus:text-mode", updateHint);
    state.mounted = true;
  }

  /* ---------------------------------------------------------------- 拖动 / 连线 */
  function bindNodePointer() {
    const nodes = state.el.nodes;
    let start = null;

    // 收尾一律由 window 上的监听兜（指针在面板外抬起 / 拖出窗口松手都收得到），
    // 否则 start 卡住，下次任何一次 pointermove 都会把旧框体拽着走。
    const stop = (e) => {
      if (!start) return;
      if (e && e.pointerId != null && start.pid !== e.pointerId) return;
      const card = start.el;
      window.removeEventListener("pointerup", stop, true);
      window.removeEventListener("pointercancel", stop, true);
      card.classList.remove("dragging");
      try { card.releasePointerCapture?.(start.pid); } catch { /* 同上 */ }
      const wasClick = !start.moved;
      const id = start.id;
      if (start.moved && state.lay && state.lay.placed[id]) {
        const pp = state.lay.placed[id];
        const saved = { x: pp.x, y: pp.y };
        if (pp.node && pp.node.lane) {
          saved.gen = (state.tree && state.tree.meta && state.tree.meta.endingGen) || "tb";
        }
        state.pos[id] = saved;
        saveEdits();
        // 拖动结局卡后让括号连接器重新对齐新的跨度
        relayout();
      }
      start = null;
      if (wasClick && card.isConnected && !document.body.classList.contains("text-editing")) {
        const node = nodeById(id);
        // 预览页自己处理 jumpTree（它的树不在 BUILTINS 里），正式版走这里。
        if (node && node.jumpTree && !window.PREVIEW_DLC4_GUIDE) {
          jumpToTree(node.jumpTree);
          return;
        }
        handleNodeClick(id);
      }
    };

    nodes.addEventListener("click", (e) => {
      const a = e.target.closest("[data-jump-hash]");
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      const h = a.getAttribute("data-jump-hash");
      close();                                   // 先收起面板，跳过去直接看到地图
      if (h && location.hash !== h) location.hash = h;
    });

    nodes.addEventListener("pointerdown", (e) => {
      const card = e.target.closest(".story-tree-node");
      if (!card || e.button !== 0) return;
      // 卡内跳转按钮按原生链接走，不启动卡片拖拽。
      if (e.target.closest("[data-jump-url]")) {
        e.stopPropagation();
        return;
      }
      // F2 文字编辑模式优先：把点击留给 text-editor 的原位编辑，不启动拖拽。
      if (document.body.classList.contains("text-editing")) return;
      if (e.target.closest("[contenteditable='true']")) return;
      if (state.el.scroll.classList.contains("panning")) return;   // 正在平移视角，别抢指针
      const jumpNode = nodeById(card.dataset.nodeId);
      const readOnly = !writableNow();
      if (readOnly && !(jumpNode && jumpNode.jumpTree)) {
        // 拖框体也是编辑：先要绑定，绑好后重新拖一次即可；跳转卡只读也能点
        e.preventDefault();
        requireWritable();
        return;
      }
      const p = state.lay && state.lay.placed[card.dataset.nodeId];
      if (!p) return;
      if (start) stop(null);
      start = {
        id: card.dataset.nodeId, el: card, pid: e.pointerId,
        px: e.clientX, py: e.clientY,
        ox: p.x, oy: p.y, moved: false, readOnly,
      };
      card.classList.add("dragging");
      try { card.setPointerCapture?.(e.pointerId); } catch { /* 合成事件无真实指针 */ }
      window.addEventListener("pointerup", stop, true);
      window.addEventListener("pointercancel", stop, true);
      e.preventDefault();
    });

    nodes.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.pid) return;
      if (start.readOnly) return;
      const dx = (e.clientX - start.px) / state.zoom;
      const dy = (e.clientY - start.py) / state.zoom;
      if (!start.moved && Math.hypot(dx, dy) < 3) return;
      start.moved = true;
      const p = state.lay && state.lay.placed[start.id];
      if (!p) { stop(null); return; }
      const grid = state.snapGrid && !e.altKey ? GRID : 1;
      p.x = Math.round((start.ox + dx) / grid) * grid;
      p.y = Math.round((start.oy + dy) / grid) * grid;
      p.fixed = true;
      start.el.style.left = p.x + "px";
      start.el.style.top = p.y + "px";
      // 先扩画布再重画连线：拖到负坐标时 SVG 的 viewBox 必须先覆盖新范围。
      growCanvas();
      ensurePointInCanvas(state.lay, p);
      drawLinks();
    });

    nodes.addEventListener("dblclick", (e) => {
      const card = e.target.closest(".story-tree-node");
      if (!card) return;
      if (document.body.classList.contains("text-editing")) return;
      e.preventDefault();
      e.stopPropagation();
      const id = card.dataset.nodeId;
      requireWritable().then((ok) => {
        if (!ok) return;
        const node = nodeById(id);
        if (node && node.kind === "points") openPointsEditor(id);
        else openStepEditor(id);
      });
    });
  }

  function handleNodeClick(id) {
    if (!state.linkMode) return;
    if (!state.pending) {
      state.pending = id;
      state.el.nodes.querySelector(`[data-node-id="${id}"]`)?.classList.add("link-src");
      updateHint();
      return;
    }
    if (state.pending === id) {
      clearPending();
      updateHint();
      return;
    }
    toggleLink(state.pending, id);
    clearPending();
    updateHint();
  }

  function clearPending() {
    if (state.pending) {
      state.el.nodes.querySelector(`[data-node-id="${state.pending}"]`)?.classList.remove("link-src");
    }
    state.pending = null;
  }

  // 已有 -> 删除；否则 -> 新增（用底栏当前选中的线型）
  function toggleLink(a, b) {
    const pair = [a, b];
    const k = linkKey(pair);
    const baseHas = (() => {
      const pa = state.lay.placed[a];
      return Boolean(pa && (pa.node.links || []).includes(b));
    })();
    const addedIdx = state.addLinks.findIndex((p) => linkKey(p) === k);
    const delIdx = state.delLinks.findIndex((p) => linkKey(p) === k);

    if (addedIdx >= 0) {
      state.addLinks.splice(addedIdx, 1);       // 撤销手工连线
      delete state.linkKinds[k];
      delete state.linkLabels[k];
      delete state.linkAnchors[k];
    } else if (baseHas) {
      if (delIdx >= 0) {
        state.delLinks.splice(delIdx, 1);       // 恢复原生连线
        if (state.linkKind !== derivedLinkKind(a, b)) state.linkKinds[k] = state.linkKind;
      } else {
        state.delLinks.push(pair);              // 删除原生连线
        delete state.linkAnchors[k];
      }
    } else {
      state.addLinks.push(pair);
      if (state.linkKind !== derivedLinkKind(a, b)) state.linkKinds[k] = state.linkKind;
    }
    saveEdits();
    drawLinks();
  }

  // 剧情树里的改动也写 localStorage；浏览器里没绑定项目文件就先弹绑定框，
  // 不然换个浏览器这些编辑就丢了。exe 窗口里走静默写回，不打扰。
  function writableNow() {
    return !(window.KoronusText && window.KoronusText.canWrite)
      || window.KoronusText.canWrite();
  }

  function requireWritable() {
    if (writableNow()) return Promise.resolve(true);
    return window.KoronusText.ensureWritable().then((ok) => Boolean(ok));
  }

  function toggleLinkMode() {
    if (!writableNow()) {
      requireWritable().then((ok) => { if (ok) toggleLinkMode(); });
      return;
    }
    state.linkMode = !state.linkMode;
    clearPending();
    clearEndpoints();
    state.el.wrap.classList.toggle("link-mode", state.linkMode);
    state.el.linkMode.classList.toggle("active", state.linkMode);
    updateHint();
  }

  function syncSnapGrid() {
    const on = Boolean(state.snapGrid);
    if (state.el.canvas) state.el.canvas.classList.toggle("show-grid", on);
    if (!state.el.snapGrid) return;
    const en = state.mode === "en";
    state.el.snapGrid.textContent = en ? "吸附 16 像素" : "吸附 16 像素";
    state.el.snapGrid.title = en
      ? "拖动卡片时吸附 16 像素网格；按住修饰键可临时自由拖动"
      : "拖动卡片时吸附 16 像素网格；按住修饰键可临时自由拖动";
    state.el.snapGrid.classList.toggle("active", on);
    state.el.snapGrid.setAttribute("aria-pressed", on ? "true" : "false");
    state.el.snapGrid.setAttribute("aria-label", state.el.snapGrid.title);
  }

  function updateHint() {
    const hint = state.el.hint;
    if (!hint) return;
    const ui = (state.tree && state.tree.meta.ui) || {};
    if (activeLink && !endpointDrag) {
      hint.textContent = state.mode === "en"
        ? "Drag a round handle to another card · release to snap"
        : "拖圆点改端点：落框体吸附，落空白固定位置";
      return;
    }
    if (!state.linkMode) {
      hint.textContent = document.body.classList.contains("text-editing")
        ? (state.mode === "en" ? "退出文字编辑" : "退出文字编辑")
        : (state.mode === "en"
          ? "拖空白平移 · 拖卡片/端点 · 16 像素吸附 · 快捷编辑"
          : "拖空白平移 · 拖卡片/端点 · 16 像素吸附 · 快捷编辑");
      return;
    }
    const kindName = linkKindLabel(state.linkKind);
    if (state.pending) {
      const node = nodeById(state.pending);
      const name = node ? pick(node.label, "zh") : state.pending;
      hint.textContent = `已选起点「${name}」→ 点终点（线型：${kindName}）`;
    } else {
      hint.textContent = `${t(ui.linkHint) || "点起点再点终点连线"}（线型：${kindName}）`;
    }
  }

  // 只把位置与手工连线清掉；线型 / 连线文字留着——原生连线回来时还是原样
  function resetEdits() {
    state.pos = {};
    state.addLinks = [];
    state.delLinks = [];
    state.linkAnchors = {};
    saveEdits();
    render();
  }

  // 有效节点集合 = 数据里的节点 + 右键新增的框体（可带类型覆盖）
  function effectiveTree() {
    const base = state.tree;
    if (!base) return null;
    const nodes = base.nodes
      .filter((n) => !state.deleted.includes(n.id))
      .concat(state.custom)
      .map((n) => (state.kindOv[n.id] ? { ...n, kind: state.kindOv[n.id] } : n));
    return { ...base, nodes };
  }

  // 点数框体：一个框体可以有多条「文字 + 点数 + 主义」。
  // 兼容旧存档里的单条对象，以及导出文件里的 { text, value, allegiance }。
  function normalizePointEntry(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (!("text" in raw) && !("value" in raw) && !("allegiance" in raw)) return null;
    return {
      text: String(raw.text || ""),
      value: Number(raw.value) || 0,
      allegiance: allegianceOf(raw.allegiance),
    };
  }

  function normalizePointEntries(raw) {
    if (Array.isArray(raw)) return raw.map(normalizePointEntry).filter(Boolean);
    if (raw && Array.isArray(raw.entries)) return raw.entries.map(normalizePointEntry).filter(Boolean);
    const one = normalizePointEntry(raw);
    return one ? [one] : [];
  }

  function pointsOf(id) {
    const node = nodeById(id);
    const stored = (state.points && state.points[id]) || (node && node.points) || null;
    let entries = normalizePointEntries(stored);
    if (!entries.length && node && node.kind === "points") {
      entries = [{ text: pick(node.label, "zh") || "", value: 0, allegiance: "dogmatic" }];
    }
    return entries.length ? entries : null;
  }

  function defaultPointEntry(text) {
    return { text: text || "", value: 10, allegiance: "dogmatic" };
  }

  function defaultPoints(text) {
    return [defaultPointEntry(text || "新点数")];
  }

  function addCustomNode(x, y, kind, htmlPair) {
    const id = "custom_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    state.custom.push({
      id, kind: kind || "step", row: 900, col: 0,
      label: { zh: "新框体", en: "New box" },
      requires: [], effects: [], links: [],
    });
    state.pos[id] = (() => {
      // 同一处连着加了几个框体时错开落点，别叠在一起
      let px = Math.max(0, Math.round(x));
      let py = Math.max(0, Math.round(y));
      const placed = Object.values((state.lay && state.lay.placed) || {});
      const startX = px;
      for (let i = 0; i < 12; i += 1) {
        const clash = placed.some((p) => Math.abs(p.x - px) < 240 && Math.abs(p.y - py) < 60);
        if (!clash) break;
        px += 246;
        if (px > 1500) { px = startX; py += 92; }
      }
      return { x: px, y: py };
    })();
    if (kind === "points") state.points[id] = defaultPoints();
    if (htmlPair) state.nodeHtml[id] = { zh: htmlPair.zh || "", en: htmlPair.en || "" };
    saveEdits();
    render();
    return id;
  }

  // 复制框体：内容、类型、中英两版文字一起复制，落点稍微错开
  function duplicateNode(id) {
    const node = nodeById(id);
    if (!node) return null;
    const p = state.lay && state.lay.placed[id];
    const zh = nodeBodyHtml(id, "zh");
    const en = nodeBodyHtml(id, "en");
    const pts = node.kind === "points" ? pointsOf(id) : null;
    const copyId = addCustomNode((p ? p.x : 60) + 44, (p ? p.y : 60) + 44, node.kind, { zh, en });
    if (pts) {
      state.points[copyId] = pts.map((point) => ({ ...point }));
      saveEdits();
      render();
    }
    return copyId;
  }

  function deleteNode(id) {
    if (id.indexOf("custom_") === 0) { deleteCustomNode(id); return; }
    if (!state.deleted.includes(id)) state.deleted.push(id);
    delete state.nodeHtml[id];
    delete state.pos[id];
    delete state.kindOv[id];
    state.addLinks = state.addLinks.filter((p) => p[0] !== id && p[1] !== id);
    state.delLinks = state.delLinks.filter((p) => p[0] !== id && p[1] !== id);
    Object.keys(state.linkKinds).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkKinds[k]; });
    Object.keys(state.linkLabels).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkLabels[k]; });
    Object.keys(state.linkAnchors).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkAnchors[k]; });
    saveEdits();
    render();
  }

  function deleteCustomNode(id) {
    const i = state.custom.findIndex((n) => n.id === id);
    if (i < 0) return;
    state.custom.splice(i, 1);
    delete state.pos[id];
    delete state.nodeHtml[id];
    delete state.kindOv[id];
    state.addLinks = state.addLinks.filter((p) => p[0] !== id && p[1] !== id);
    state.delLinks = state.delLinks.filter((p) => p[0] !== id && p[1] !== id);
    Object.keys(state.linkKinds).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkKinds[k]; });
    Object.keys(state.linkLabels).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkLabels[k]; });
    Object.keys(state.linkAnchors).forEach((k) => { if (k.split("\u0000").includes(id)) delete state.linkAnchors[k]; });
    saveEdits();
    render();
  }

  /* ------------------------------------------------ 左键拖动平移 / 滚轮缩放 */
  function bindScrollPan() {
    const sc = state.el.scroll;
    let pan = null;

    const stop = (e) => {
      if (!pan) return;
      if (e && e.pointerId != null && pan.pid !== e.pointerId) return;
      try { sc.releasePointerCapture?.(pan.pid); } catch { /* 合成事件无真实指针 */ }
      pan = null;
      sc.classList.remove("panning");
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerup", stop, true);
      document.removeEventListener("pointercancel", stop, true);
      window.removeEventListener("blur", onBlur);
    };
    const onBlur = () => stop(null);
    const move = (e) => {
      if (!pan || e.pointerId !== pan.pid) return;
      // 不再依赖 scrollLeft/scrollTop：画布可以直接拖到任何位置，
      // 居中、内容比视口小、已经拖到边缘时都不会卡住。
      state.panX = pan.panX + (e.clientX - pan.x);
      state.panY = pan.panY + (e.clientY - pan.y);
      applyViewTransform();
      if (e.cancelable) e.preventDefault();
    };

    sc.addEventListener("pointerdown", (e) => {
      const middle = e.button === 1;
      if (!middle && e.button !== 0) return;
      // 节点 / 连线文字 / 连线端点 / 装备卡有自己的交互；平移只在空白处起手（中键例外，任意位置都能拖）
      const onNode = e.target.closest(".story-tree-node");
      if (!middle && (onNode || e.target.closest(".stl-label") || e.target.closest(".stl-hit")
        || e.target.closest(".stl-endpoint") || e.target.closest('[data-st="equipment"]'))) return;
      // 画布已经改成自由平移，没有滚动条可抢；这里只排除有自己交互的元素，
      // 让空白处（包括画布外缘）都能起手拖动。
      // 边界判断用容器自身的 rect，不要用 rect.left + clientWidth：
      // 祖先有 transform 缩放或页面 zoom 时两者比例不同，会把整块区域
      // 误判成"视口外"，表现就是完全拖不动（鼠标、触屏都一样）。
      const rect = sc.getBoundingClientRect();
      if (!middle && (e.clientX >= rect.right || e.clientY >= rect.bottom)) return;
      if (pan) stop(null);                     // 清掉上一次没收尾的残留，避免越拖越飘
      pan = { pid: e.pointerId, x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY };
      sc.classList.add("panning");
      try { sc.setPointerCapture(e.pointerId); } catch { /* 合成事件 */ }
      document.addEventListener("pointermove", move, true);
      document.addEventListener("pointerup", stop, true);
      document.addEventListener("pointercancel", stop, true);
      window.addEventListener("blur", onBlur);
      e.preventDefault();
    });

    // 框体里的图片 / 选中文字会触发浏览器原生 HTML5 拖动，拖出来是整块内容的残影：
    // 指针事件被原生拖动吞掉，看起来就是「拖动整个树、视角拖不动」。直接禁掉。
    sc.addEventListener("dragstart", (e) => e.preventDefault());
  }

  function bindWheelZoom() {
    const sc = state.el.scroll;
    sc.addEventListener("wheel", (e) => {
      e.preventDefault();
      const c = state.el.canvas;
      const rect = c.getBoundingClientRect();
      const z = state.zoom || 1;
      const wx = (e.clientX - rect.left) / z;
      const wy = (e.clientY - rect.top) / z;
      const next = Math.min(2, Math.max(0.3, z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
      state.zoom = next;
      // 让鼠标下的画布点保持不动；画布本身是 translate + scale，不再依赖滚动条。
      state.panX += (e.clientX - wx * next) - rect.left;
      state.panY += (e.clientY - wy * next) - rect.top;
      applyViewTransform();
    }, { passive: false });
  }

  /* ------------------------------------------- 右键菜单（框体 / 连线 / 新增） */
  let ctxMenu = null;

  function ensureCtxMenu() {
    if (ctxMenu) return ctxMenu;
    ctxMenu = document.createElement("div");
    ctxMenu.className = "story-tree-ctx";
    ctxMenu.setAttribute("data-no-text-edit", "");
    ctxMenu.setAttribute("role", "menu");
    ctxMenu.hidden = true;
    document.body.appendChild(ctxMenu);
    document.addEventListener("pointerdown", (e) => {
      if (ctxMenu && !ctxMenu.hidden && !ctxMenu.contains(e.target)) ctxMenu.hidden = true;
    }, true);
    window.addEventListener("resize", () => { if (ctxMenu) ctxMenu.hidden = true; });
    return ctxMenu;
  }

  function bindContextMenu() {
    state.el.wrap.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = e.target.closest?.(".story-tree-node");
      const hit = e.target.closest?.(".stl-hit");
      const label = e.target.closest?.(".stl-label");
      const link = hit ? [hit.dataset.from, hit.dataset.to]
        : label ? [label.dataset.from, label.dataset.to] : null;
      requireWritable().then((ok) => {
        if (!ok) return;
        showCtxMenu(e.clientX, e.clientY, card ? card.dataset.nodeId : null, link);
      });
    });
  }

  function showCtxMenu(x, y, nodeId, linkPair) {
    const m = ensureCtxMenu();
    const cv = state.el.canvas.getBoundingClientRect();
    const pt = {
      x: (x - cv.left) / (state.zoom || 1),
      y: (y - cv.top) / (state.zoom || 1),
    };
    m.innerHTML = "";

    const item = (label, fn, cls) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "story-ctx-item" + (cls ? " " + cls : "");
      b.textContent = label;
      b.addEventListener("click", () => { m.hidden = true; fn(); });
      m.appendChild(b);
    };
    const section = (label) => {
      const s = document.createElement("div");
      s.className = "story-ctx-section";
      s.textContent = label;
      m.appendChild(s);
    };
    const sep = () => {
      const s = document.createElement("div");
      s.className = "story-ctx-sep";
      m.appendChild(s);
    };
    // 类型选择：一排色块按钮，当前类型高亮
    const chips = (list, current, onPick) => {
      const box = document.createElement("div");
      box.className = "story-ctx-chips";
      list.forEach(({ id, label }) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `story-ctx-chip kind-${id}` + (current === id ? " active" : "");
        b.innerHTML = `<i></i>${esc(label)}`;
        b.title = label;
        b.addEventListener("click", () => { m.hidden = true; onPick(id); });
        box.appendChild(b);
      });
      m.appendChild(box);
    };

    if (nodeId) {
      const node = nodeById(nodeId);
      item(node && node.kind === "points" ? "编辑点数" : "编辑此步骤",
        () => (node && node.kind === "points" ? openPointsEditor(nodeId) : openStepEditor(nodeId)));
      item("复制框体", () => duplicateNode(nodeId));
      section("框体类型");
      chips(BOX_KINDS.map((k) => ({ id: k, label: boxKindLabel(k) })),
        node ? node.kind : "", (k) => setNodeKind(nodeId, k));
      item("删除这个框体", () => deleteNode(nodeId), "danger");
      sep();
    }

    if (linkPair) {
      section("连线类型");
      chips(LINK_KINDS.map((k) => ({ id: k.id, label: linkKindLabel(k.id) })),
        linkKind(linkPair[0], linkPair[1]), (k) => setLinkKind(linkPair[0], linkPair[1], k));
      item(state.linkLabels[linkKey(linkPair)] ? "编辑连线文字" : "＋ 添加连线文字",
        () => openLinkLabelEditor(linkPair[0], linkPair[1]));
      if (state.linkLabels[linkKey(linkPair)]) {
        item("清除连线文字", () => setLinkLabel(linkPair[0], linkPair[1], ""));
      }
      item("删除这条连线", () => deleteLink(linkPair[0], linkPair[1]), "danger");
      sep();
    }

    section("新增框体");
    chips(BOX_KINDS.map((k) => ({ id: k, label: "＋ " + boxKindLabel(k) })),
      "", (k) => {
        const id = addCustomNode(pt.x, pt.y, k);
        if (k === "points") openPointsEditor(id);
      });
    sep();
    item("适应窗口", () => fitZoom());

    m.hidden = false;
    const r = m.getBoundingClientRect();
    m.style.left = Math.max(6, Math.min(x, window.innerWidth - r.width - 8)) + "px";
    m.style.top = Math.max(6, Math.min(y, window.innerHeight - r.height - 8)) + "px";
  }

  /* ------------------------------------------------------ 类型 / 连线增删 */
  function boxKindLabel(kind) {
    const legend = (state.tree && state.tree.meta && state.tree.meta.legend) || {};
    const entry = legend[kind] || BOX_FALLBACK[kind] || { zh: kind, en: kind };
    return pick(entry, state.mode === "en" ? "en" : "zh") || kind;
  }

  function linkKindLabel(kind) {
    const k = LINK_KINDS.find((x) => x.id === kind) || LINK_KINDS[0];
    return state.mode === "en" ? k.en : k.zh;
  }

  // 原生连线跟随起点框体：结局框出来的算「结局线」，其余算主线
  function derivedLinkKind(a) {
    const p = state.lay && state.lay.placed[a];
    return p && p.node.kind === "outcome" ? "outcome" : "main";
  }

  function linkKind(a, b) {
    return state.linkKinds[linkKey([a, b])] || derivedLinkKind(a);
  }

  // 点数线的颜色跟两端的点数框体走（谁有主义用谁，都没有按教条金）
  function linkAllegiance(a, b) {
    const pa = pointsOf(a);
    const pb = pointsOf(b);
    return allegianceOf(
      (pa && pa[0] && pa[0].allegiance) || (pb && pb[0] && pb[0].allegiance) || "dogmatic"
    );
  }

  function setNodeKind(id, kind) {
    if (kind === "points" && !(state.points && state.points[id])) {
      const node = nodeById(id);
      state.points[id] = defaultPoints(pick(node && node.label, "zh"));
    }
    const custom = state.custom.find((n) => n.id === id);
    if (custom) {
      custom.kind = kind;
      delete state.kindOv[id];
    } else {
      const orig = state.tree && state.tree.nodes.find((n) => n.id === id);
      if (orig && orig.kind === kind) delete state.kindOv[id];
      else state.kindOv[id] = kind;
    }
    saveEdits();
    render();
    if (kind === "points") openPointsEditor(id);
  }

  function setLinkKind(a, b, kind) {
    const k = linkKey([a, b]);
    if (kind === derivedLinkKind(a)) delete state.linkKinds[k];
    else state.linkKinds[k] = kind;
    saveEdits();
    drawLinks();
  }

  function deleteLink(a, b) {
    const k = linkKey([a, b]);
    const pa = state.lay && state.lay.placed[a];
    const baseHas = Boolean(pa && (pa.node.links || []).includes(b));
    const addedIdx = state.addLinks.findIndex((p) => linkKey(p) === k);
    const delIdx = state.delLinks.findIndex((p) => linkKey(p) === k);
    if (addedIdx >= 0) state.addLinks.splice(addedIdx, 1);
    if (baseHas && delIdx < 0) state.delLinks.push([a, b]);
    if (!baseHas && delIdx >= 0) state.delLinks.splice(delIdx, 1);
    delete state.linkKinds[k];
    delete state.linkLabels[k];
    saveEdits();
    drawLinks();
  }

  function setLinkLabel(a, b, text) {
    const k = linkKey([a, b]);
    const value = String(text || "").trim();
    if (value) state.linkLabels[k] = value;
    else delete state.linkLabels[k];
    saveEdits();
    drawLinks();
  }

  /* ------------------------------------------------ 连线文字（双击 / 右键） */
  let linkEditor = null;
  let linkCtx = null;

  function bindLinkLabels() {
    const host = state.el.linkLabels;
    if (!host) return;
    host.addEventListener("dblclick", (e) => {
      const el = e.target.closest(".stl-label");
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      openLinkLabelEditor(el.dataset.from, el.dataset.to);
    });
    // 别让点在文字上触发画布平移
    host.addEventListener("pointerdown", (e) => e.stopPropagation());
  }

  function ensureLinkEditor() {
    if (linkEditor) return linkEditor;
    linkEditor = document.createElement("section");
    linkEditor.className = "panel story-link-editor";
    linkEditor.setAttribute("data-no-text-edit", "");
    linkEditor.hidden = true;
    linkEditor.innerHTML = `
      <header class="sle-head">
        <div>
          <div class="eyebrow">LINK LABEL</div>
          <h3 class="sle-title" data-sle-title>连线文字</h3>
        </div>
        <button type="button" class="sle-close" data-sle-close aria-label="关闭">×</button>
      </header>
      <input type="text" class="sle-input" data-sle-input maxlength="80" placeholder="如：接受委托 / 拒绝 / 需通过检定">
      <p class="sle-hint">文字显示在连线中点；留空保存即清除。</p>
      <footer class="sle-foot">
        <button type="button" data-sle-clear>清除</button>
        <button type="button" data-sle-cancel>取消</button>
        <button type="button" class="sle-primary" data-sle-save>保存</button>
      </footer>`;
    document.body.appendChild(linkEditor);
    const q = (k) => linkEditor.querySelector(`[data-sle-${k}]`);
    linkCtx = { title: q("title"), input: q("input"), pair: null };
    q("close").addEventListener("click", () => { linkEditor.hidden = true; });
    q("cancel").addEventListener("click", () => { linkEditor.hidden = true; });
    q("save").addEventListener("click", saveLinkEditor);
    q("clear").addEventListener("click", () => {
      if (!linkCtx || !linkCtx.pair) return;
      setLinkLabel(linkCtx.pair[0], linkCtx.pair[1], "");
      linkEditor.hidden = true;
    });
    linkCtx.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); saveLinkEditor(); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); linkEditor.hidden = true; }
    });
    return linkEditor;
  }

  function openLinkLabelEditor(a, b) {
    ensureLinkEditor();
    linkCtx.pair = [a, b];
    const name = (id) => {
      const n = nodeById(id);
      const text = n ? pick(n.label, "zh") : "";
      return text.length > 14 ? text.slice(0, 14) + "…" : text;
    };
    linkCtx.title.textContent = `${name(a)} → ${name(b)}`;
    linkCtx.title.title = `${name(a)} → ${name(b)}`;
    linkCtx.input.value = state.linkLabels[linkKey([a, b])] || "";
    linkEditor.hidden = false;
    const r = linkEditor.getBoundingClientRect();
    linkEditor.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + "px";
    linkEditor.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + "px";
    requestAnimationFrame(() => { linkCtx.input.focus(); linkCtx.input.select(); });
  }

  function saveLinkEditor() {
    if (!linkCtx || !linkCtx.pair) return;
    setLinkLabel(linkCtx.pair[0], linkCtx.pair[1], linkCtx.input.value);
    linkEditor.hidden = true;
  }

  /* ------------------------------------------------ 双击手动编辑（可粘贴图片） */
  let stepEditor = null;
  let stepCtx = null;

  function insertHtmlAtCaret(html) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    const frag = tpl.content;
    const last = frag.lastChild;
    range.insertNode(frag);
    if (last) {
      const r2 = document.createRange();
      r2.setStartAfter(last);
      r2.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r2);
    }
  }

  function ensureStepEditor() {
    if (stepEditor) return stepEditor;
    stepEditor = document.createElement("section");
    stepEditor.className = "panel story-step-editor";
    stepEditor.setAttribute("data-no-text-edit", "");
    stepEditor.hidden = true;
    stepEditor.innerHTML = `
      <header class="sse-head">
        <div>
          <div class="eyebrow">STEP EDITOR</div>
          <h3 class="sse-title" data-sse-title></h3>
        </div>
        <div class="sse-head-side">
          <div class="sse-lang" role="group" aria-label="编辑语言">
            <button type="button" data-sse-lang="zh">中文</button>
            <button type="button" data-sse-lang="en">English</button>
          </div>
          <button type="button" class="sse-close" data-sse-close aria-label="关闭">×</button>
        </div>
      </header>
      <div class="sse-body" contenteditable="true" role="textbox" aria-multiline="true" data-sse-input></div>
      <p class="sse-hint" data-sse-hint></p>
      <footer class="sse-foot">
        <button type="button" data-sse-restore>恢复原文</button>
        <button type="button" data-sse-cancel>取消</button>
        <button type="button" class="sse-primary" data-sse-save>保存</button>
      </footer>`;
    document.body.appendChild(stepEditor);
    const q = (k) => stepEditor.querySelector(`[data-sse-${k}]`);
    stepCtx = {
      title: q("title"), body: q("input"), hint: q("hint"),
      langButtons: Array.from(stepEditor.querySelectorAll("[data-sse-lang]")),
      lang: "zh", buffers: { zh: "", en: "" }, id: null,
    };

    q("close").addEventListener("click", () => { stepEditor.hidden = true; });
    q("cancel").addEventListener("click", () => { stepEditor.hidden = true; });
    q("save").addEventListener("click", saveStepEditor);
    q("restore").addEventListener("click", () => {
      if (!stepCtx || !stepCtx.id) return;
      delete state.nodeHtml[stepCtx.id];
      saveEdits();
      stepEditor.hidden = true;
      render();
    });
    stepCtx.langButtons.forEach((b) =>
      b.addEventListener("click", () => switchStepLang(b.dataset.sseLang)));

    // 粘贴：剪贴板里有图片 -> 转 dataURL 内联插入；纯文本走浏览器默认
    stepCtx.body.addEventListener("paste", (e) => {
      const items = Array.from((e.clipboardData && e.clipboardData.items) || []);
      const imgs = items.filter((it) => it.type && it.type.indexOf("image/") === 0);
      if (!imgs.length) return;
      e.preventDefault();
      imgs.forEach((it) => {
        const file = it.getAsFile();
        if (!file) return;
        const fr = new FileReader();
        fr.onload = () => insertHtmlAtCaret(`<img src="${fr.result}" alt="粘贴图片">`);
        fr.readAsDataURL(file);
      });
    });

    stepEditor.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); stepEditor.hidden = true; }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        saveStepEditor();
      }
    });
    return stepEditor;
  }

  function nodeById(id) {
    const tree = effectiveTree();
    return tree ? tree.nodes.find((n) => n.id === id) || null : null;
  }

  // 节点正文按语言取：优先手工存档，其次从当前 DOM 里剥掉另一种语言
  function nodeBodyHtml(id, lang) {
    const stored = state.nodeHtml[id];
    if (stored) return stored[lang] || "";
    const card = state.el.nodes && state.el.nodes.querySelector(`[data-node-id="${id}"]`);
    const live = card && card.querySelector(".stn-body");
    if (live) return stripLang(live.innerHTML, lang);
    const node = nodeById(id);
    return node ? esc(pick(node.label, lang)) : "";
  }

  function syncStepLang() {
    if (!stepCtx) return;
    const lang = stepCtx.lang;
    stepCtx.langButtons.forEach((b) => {
      const on = b.dataset.sseLang === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    stepCtx.hint.textContent = lang === "zh"
      ? "当前编辑：中文。只改中文，英文保持原样；Ctrl+V 可粘贴截图。"
      : "Now editing: English. Chinese stays untouched. Ctrl+V to paste screenshots.";
  }

  function switchStepLang(lang) {
    if (!stepCtx || lang === stepCtx.lang) return;
    stepCtx.buffers[stepCtx.lang] = stepCtx.body.innerHTML;
    stepCtx.lang = lang;
    stepCtx.body.innerHTML = stepCtx.buffers[lang] || "";
    syncStepLang();
    stepCtx.body.focus();
    const range = document.createRange();
    range.selectNodeContents(stepCtx.body);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  /* ---------------------------------------------------------- 改名对话框 */
  let renameDialog = null;
  let renameCtx = null;

  function ensureRenameDialog() {
    if (renameDialog) return renameDialog;
    const el = document.createElement("section");
    el.className = "panel story-rename-dialog";
    el.setAttribute("data-no-text-edit", "");
    el.hidden = true;
    el.innerHTML = `
      <div class="spe-head">
        <div>
          <div class="eyebrow">TITLE</div>
          <h3 class="spe-title" data-rn="title">给任务树改名</h3>
        </div>
        <button class="sse-close" type="button" data-rn="close" aria-label="关闭">×</button>
      </div>
      <label class="srn-row"><span>中文名</span>
        <input type="text" maxlength="60" data-rn="zh" placeholder="例如：加努斯 · 主线"></label>
      <label class="srn-row"><span>English</span>
        <input type="text" maxlength="80" data-rn="en" placeholder="e.g. Janus · Mainline"></label>
      <div class="spe-foot">
        <button class="location-action" type="button" data-rn="save">保存</button>
        <button class="stf-btn" type="button" data-rn="reset">恢复原名</button>
        <button class="stf-btn" type="button" data-rn="cancel">取消</button>
      </div>`;
    document.body.append(el);
    const q = (k) => el.querySelector(`[data-rn="${k}"]`);
    renameCtx = { el, zh: q("zh"), en: q("en"), title: q("title"), save: q("save"), reset: q("reset") };
    const closeIt = () => { el.hidden = true; };
    q("close").addEventListener("click", closeIt);
    q("cancel").addEventListener("click", closeIt);
    q("save").addEventListener("click", () => {
      if (!renameCtx.id) return;
      renameTree(renameCtx.id, { zh: renameCtx.zh.value, en: renameCtx.en.value });
      el.hidden = true;
      render();
    });
    q("reset").addEventListener("click", () => {
      if (!renameCtx.id) return;
      renameTree(renameCtx.id, { zh: "", en: "" });
      el.hidden = true;
      render();
    });
    [renameCtx.zh, renameCtx.en].forEach((input) => input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); renameCtx.save.click(); }
    }));
    renameDialog = el;
    return el;
  }

  function openRenameDialog(treeId) {
    const tree = treeById(treeId) || state.tree;
    if (!tree) return;
    ensureRenameDialog();
    const en = state.mode === "en";
    const current = titleOf(tree);
    renameCtx.id = treeId;
    renameCtx.title.textContent = en ? "Rename this tree" : "给任务树改名";
    renameCtx.save.textContent = en ? "Save" : "保存";
    renameCtx.reset.textContent = en ? "Reset" : "恢复原名";
    renameCtx.el.querySelector('[data-rn="cancel"]').textContent = en ? "Cancel" : "取消";
    renameCtx.zh.value = current.zh || "";
    renameCtx.en.value = current.en || "";
    renameDialog.hidden = false;
    const r = renameDialog.getBoundingClientRect();
    renameDialog.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + "px";
    renameDialog.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + "px";
    requestAnimationFrame(() => renameCtx.zh.focus());
  }

  /* ------------------------------------------------ 任务日志：选择 / 跳转 */
  let questPicker = null;
  let questCtx = null;
  let questDataPromise = null;

  // 任务数据 1 MB 左右，等真正点开关联框再加载
  function loadQuestData() {
    if (window.QUEST_DATA && Array.isArray(window.QUEST_DATA.quests)) {
      return Promise.resolve(window.QUEST_DATA);
    }
    if (questDataPromise) return questDataPromise;
    questDataPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "quests_data.js?v=20261209";
      script.onload = () => resolve(window.QUEST_DATA || { quests: [] });
      script.onerror = () => reject(new Error("quests_data.js 加载失败"));
      document.head.append(script);
    });
    return questDataPromise;
  }

  function ensureQuestPicker() {
    if (questPicker) return questPicker;
    const el = document.createElement("section");
    el.className = "panel story-quest-picker";
    el.setAttribute("data-no-text-edit", "");
    el.hidden = true;
    el.innerHTML = `
      <div class="spe-head">
        <div>
          <div class="eyebrow">QUEST JOURNAL</div>
          <h3 class="spe-title" data-qp="title">关联任务日志</h3>
        </div>
        <button class="sse-close" type="button" data-qp="close" aria-label="关闭">×</button>
      </div>
      <input class="sqp-search" type="search" data-qp="search" placeholder="搜索任务名、章节…" autocomplete="off">
      <div class="sqp-list" data-qp="list"></div>
      <div class="spe-foot">
        <button class="location-action" type="button" data-qp="save">完成</button>
        <span class="sqp-count" data-qp="count"></span>
      </div>`;
    document.body.append(el);
    const q = (k) => el.querySelector(`[data-qp="${k}"]`);
    questCtx = {
      el, title: q("title"), search: q("search"), list: q("list"),
      save: q("save"), count: q("count"), selected: new Set(),
    };
    const closeIt = () => { el.hidden = true; };
    q("close").addEventListener("click", closeIt);
    questCtx.save.addEventListener("click", () => {
      if (questCtx.treeId) {
        const data = window.QUEST_DATA || { quests: [] };
        const list = Array.from(questCtx.selected).map((id) => {
          const hit = (data.quests || []).find((x) => x.id === id) || {};
          return { id, title: hit.title || { zh: id, en: id }, group: hit.groupName || {} };
        });
        setTreeQuests(questCtx.treeId, list);
      }
      el.hidden = true;
      render();
    });
    questCtx.search.addEventListener("input", () => renderQuestRows(questCtx.term = questCtx.search.value));
    questPicker = el;
    return el;
  }

  function placeQuestPicker() {
    if (!questPicker || questPicker.hidden) return;
    const r = questPicker.getBoundingClientRect();
    questPicker.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + "px";
    questPicker.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + "px";
  }

  function renderQuestRows(term) {
    if (!questCtx) return;
    const en = state.mode === "en";
    const data = window.QUEST_DATA || { quests: [] };
    const needle = String(term || "").trim().toLowerCase();
    const rows = (data.quests || []).filter((q) => {
      if (!needle) return true;
      const tz = (q.title && q.title.zh) || "";
      const te = (q.title && q.title.en) || "";
      const gz = (q.groupName && q.groupName.zh) || "";
      const ge = (q.groupName && q.groupName.en) || "";
      const name = q.name || "";
      return `${tz} ${te} ${gz} ${ge} ${name}`.toLowerCase().includes(needle);
    });
    const frag = document.createDocumentFragment();
    rows.forEach((quest) => {
      const on = questCtx.selected.has(quest.id);
      const row = document.createElement("button");
      row.type = "button";
      row.className = "sqp-row" + (on ? " on" : "");
      row.setAttribute("aria-pressed", on ? "true" : "false");
      const box = document.createElement("span");
      box.className = "box";
      box.textContent = on ? "✓" : "";
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = pick(quest.title, en ? "en" : "zh") || quest.title.zh || quest.name || quest.id;
      const group = document.createElement("span");
      group.className = "group";
      group.textContent = pick(quest.groupName, en ? "en" : "zh") || "";
      row.append(box, name, group);
      row.addEventListener("click", () => {
        if (questCtx.selected.has(quest.id)) questCtx.selected.delete(quest.id);
        else questCtx.selected.add(quest.id);
        renderQuestRows(questCtx.search.value);
      });
      frag.append(row);
    });
    questCtx.list.replaceChildren(frag);
    questCtx.count.textContent = en
      ? `${questCtx.selected.size} linked / ${rows.length} shown`
      : `已选 ${questCtx.selected.size} 个 · 显示 ${rows.length} 个`;
    placeQuestPicker();
  }

  function openQuestPicker(treeId) {
    ensureQuestPicker();
    const en = state.mode === "en";
    questCtx.treeId = treeId;
    questCtx.selected = new Set(treeQuests(treeId).map((q) => q.id));
    questCtx.title.textContent = en ? "Link quests" : "关联任务日志";
    questCtx.save.textContent = en ? "Done" : "完成";
    questCtx.search.placeholder = en ? "Search quests, chapters…" : "搜索任务名、章节…";
    questCtx.list.innerHTML = '<div class="sqp-loading">任务数据加载中…</div>';
    questPicker.hidden = false;
    placeQuestPicker();
    loadQuestData().then(() => {
      renderQuestRows("");
    }).catch((err) => {
      questCtx.list.innerHTML = `<div class="sqp-loading">${esc(err.message || "加载失败")}</div>`;
    });
  }

  /* --------------------------------------------------- 点数框体编辑器 */
  let pointsEditor = null;
  let pointsCtx = null;

  function refreshPointsRowButtons() {
    if (!pointsCtx) return;
    const rows = [...pointsCtx.rows.querySelectorAll(".spe-row")];
    rows.forEach((row, index) => {
      const remove = row.querySelector(".spe-del");
      if (remove) remove.hidden = index === 0;
    });
  }

  function addPointsRow(entry, focus, afterRow) {
    if (!pointsCtx) return;
    const en = state.mode === "en";
    const row = document.createElement("div");
    row.className = "spe-row";

    const text = document.createElement("input");
    text.className = "spe-text";
    text.type = "text";
    text.maxLength = 80;
    text.placeholder = en ? "Kill the xenos" : "杀死异形";
    text.setAttribute("aria-label", en ? "Text" : "文字");
    text.value = entry && entry.text ? entry.text : "";

    const value = document.createElement("input");
    value.className = "spe-value";
    value.type = "number";
    value.step = "5";
    value.setAttribute("aria-label", en ? "Points" : "点数");
    value.value = String(entry && Number.isFinite(Number(entry.value)) ? Number(entry.value) : 0);

    const select = document.createElement("select");
    select.className = "spe-alleg";
    select.setAttribute("aria-label", en ? "Ideology" : "主义");
    select.innerHTML = ALLEGIANCES
      .map((a) => `<option value="${a.id}">${esc(en ? a.en : a.zh)}</option>`).join("");
    select.value = allegianceOf(entry && entry.allegiance);

    const add = document.createElement("button");
    add.type = "button";
    add.className = "spe-add";
    add.textContent = "+";
    add.title = en ? "Add another line" : "增加一条";
    add.setAttribute("aria-label", add.title);
    add.addEventListener("click", () => addPointsRow(defaultPointEntry(), true, row));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "spe-del";
    remove.textContent = "×";
    remove.title = en ? "Remove this line" : "删除这条";
    remove.setAttribute("aria-label", remove.title);
    remove.addEventListener("click", () => {
      if (pointsCtx.rows.querySelectorAll(".spe-row").length <= 1) return;
      row.remove();
      refreshPointsRowButtons();
    });

    row.append(text, value, select, add, remove);
    if (afterRow && afterRow.parentElement === pointsCtx.rows) afterRow.after(row);
    else pointsCtx.rows.append(row);
    refreshPointsRowButtons();
    if (focus) requestAnimationFrame(() => text.focus());
  }

  function ensurePointsEditor() {
    if (pointsEditor) return pointsEditor;
    const el = document.createElement("section");
    el.className = "panel story-points-editor";
    el.setAttribute("data-no-text-edit", "");
    el.hidden = true;
    el.innerHTML = `
      <button class="sse-close spe-close" type="button" data-spe="close" aria-label="关闭">×</button>
      <div class="spe-rows" data-spe="rows"></div>
      <div class="spe-foot">
        <button class="location-action" type="button" data-spe="save">保存</button>
        <button class="stf-btn" type="button" data-spe="cancel">取消</button>
      </div>`;
    document.body.append(el);
    const q = (k) => el.querySelector(`[data-spe="${k}"]`);
    pointsCtx = {
      el, rows: q("rows"),
      save: q("save"), cancel: q("cancel"),
    };
    const closeEditor = () => { el.hidden = true; };
    q("close").addEventListener("click", closeEditor);
    pointsCtx.cancel.addEventListener("click", closeEditor);
    pointsCtx.save.addEventListener("click", savePointsEditor);
    pointsEditor = el;
    return el;
  }

  function openPointsEditor(id) {
    const node = nodeById(id);
    if (!node) return;
    ensurePointsEditor();
    const en = state.mode === "en";
    const pts = pointsOf(id) || defaultPoints(pick(node.label, "zh"));
    pointsCtx.id = id;
    pointsCtx.save.textContent = en ? "Save" : "保存";
    pointsCtx.cancel.textContent = en ? "Cancel" : "取消";
    pointsCtx.rows.replaceChildren();
    pts.forEach((entry) => addPointsRow(entry, false));
    pointsEditor.hidden = false;
    const r = pointsEditor.getBoundingClientRect();
    pointsEditor.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + "px";
    pointsEditor.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + "px";
    requestAnimationFrame(() => {
      const first = pointsCtx.rows.querySelector(".spe-text");
      first?.focus();
      first?.select();
    });
  }

  function savePointsEditor() {
    if (!pointsCtx || !pointsCtx.id) return;
    const entries = [...pointsCtx.rows.querySelectorAll(".spe-row")].map((row) => {
      const text = String(row.querySelector(".spe-text").value || "").trim() || "点数";
      const value = Math.round(Number(row.querySelector(".spe-value").value || 0));
      return {
        text,
        value: Number.isFinite(value) ? value : 0,
        allegiance: allegianceOf(row.querySelector(".spe-alleg").value),
      };
    });
    state.points[pointsCtx.id] = entries.length ? entries : defaultPoints();
    saveEdits();
    pointsEditor.hidden = true;
    render();
  }

  function openStepEditor(id) {
    if (!id) return;
    const node = nodeById(id);
    if (!node) return;
    ensureStepEditor();
    stepCtx.id = id;
    stepCtx.buffers = { zh: nodeBodyHtml(id, "zh"), en: nodeBodyHtml(id, "en") };
    // 跟随面板当前语言：中文档只给中文，英文档只给英文；双语档默认中文
    stepCtx.lang = state.mode === "en" ? "en" : "zh";
    stepCtx.title.textContent = pick(node.label, stepCtx.lang) || id;
    stepCtx.body.innerHTML = stepCtx.buffers[stepCtx.lang] || "";
    syncStepLang();
    stepEditor.hidden = false;
    const r = stepEditor.getBoundingClientRect();
    stepEditor.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + "px";
    stepEditor.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + "px";
    requestAnimationFrame(() => {
      stepCtx.body.focus();
      const range = document.createRange();
      range.selectNodeContents(stepCtx.body);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    });
  }

  function saveStepEditor() {
    if (!stepCtx || !stepCtx.id) return;
    stepCtx.buffers[stepCtx.lang] = stepCtx.body.innerHTML;
    // 去掉 data-text-key：否则全局 text-editor 会用旧 override 覆盖手工内容
    const clean = (html) => String(html || "")
      .replace(/\s*data-text-key="[^"]*"/g, "")
      .trim();
    const isEmpty = (html) => !html || html === "<br>" || html === "<div><br></div>";
    const zh = clean(stepCtx.buffers.zh);
    const en = clean(stepCtx.buffers.en);
    if (isEmpty(zh) && isEmpty(en)) delete state.nodeHtml[stepCtx.id];
    else {
      state.nodeHtml[stepCtx.id] = {
        zh: isEmpty(zh) ? "" : zh,
        en: isEmpty(en) ? "" : en,
      };
    }
    saveEdits();
    stepEditor.hidden = true;
    render();
  }

  // 把手工编辑过的内容套回节点：中英分槽，语言档由 CSS 控制显示哪一个
  function applyNodeHtml() {
    Object.keys(state.nodeHtml || {}).forEach((id) => {
      const card = state.el.nodes.querySelector(`[data-node-id="${id}"]`);
      const el = card && card.querySelector(".stn-body");
      const pair = state.nodeHtml[id];
      if (!el || !pair || card.classList.contains("kind-points")) return;
      el.innerHTML = `<span class="bi-zh">${pair.zh || ""}</span>`
        + `<span class="bi-en">${pair.en || ""}</span>`;
      el.setAttribute("data-no-text-edit", "");
      card.classList.add("has-custom-text");
      appendMissingFeatureRows(id, el, pair);
    });
  }

  // 手工正文按语言整段替换，会把数据里后加的「带特性标签的效果行」挡掉。
  // 这里只补回手工正文里没有的效果行，正文本身一个字都不动。
  function appendMissingFeatureRows(id, el, pair) {
    const node = nodeById(id);
    if (!node || !Array.isArray(node.effects)) return;
    const withFeat = node.effects.filter((x) => x && Array.isArray(x.features) && x.features.length);
    if (!withFeat.length) return;
    const missing = (lang) => withFeat.filter((x) => {
      const raw = typeof x === "string" ? x : (x[lang] || "");
      const probe = String(raw).trim().slice(0, 14);
      return probe && !String(pair[lang] || "").includes(probe);
    });
    const zhRows = missing("zh");
    const enRows = missing("en");
    if (!zhRows.length && !enRows.length) return;
    const mark = (rows, lang) => `<span class="bi-${lang}">${rows.length
      ? `<ul class="stn-eff">${rows.map((x) => `<li>${esc(pick(x, lang))}${x.features.map(featureChipMarkup).join("")}</li>`).join("")}</ul>`
      : ""}</span>`;
    const box = document.createElement("div");
    box.className = "stn-manual-extra";
    box.innerHTML = mark(zhRows, "zh") + mark(enRows, "en");
    el.appendChild(box);
  }

  // 框体尺寸可能因为字体、图片或展开/折叠在渲染后继续变化；
  // 尺寸一变就重新排行距和连线，避免线停留在旧高度上。
  let nodeResizeObserver = null;
  let relayoutFrame = 0;

  function scheduleRelayout() {
    if (relayoutFrame) return;
    relayoutFrame = requestAnimationFrame(() => {
      relayoutFrame = 0;
      relayout();
    });
  }

  function relayout() {
    const lay = state.lay;
    if (!lay || !state.el || !state.el.wrap || state.el.wrap.hidden) return;
    measureNodeHeights(lay);
    applyRowTops(lay);
    applyLaneLayout(lay);
    applyBrackets(lay);
    placeEquipment(lay);
    syncCanvasBox(lay);
    Array.from(state.el.nodes.children).forEach((el) => {
      const p = lay.placed[el.dataset.nodeId];
      if (p) {
        el.style.left = p.x + "px";
        el.style.top = p.y + "px";
      }
    });
    setZoom(state.zoom);
    drawLinks();
  }

  function observeNodeSizes() {
    if (typeof ResizeObserver !== "function" || !state.el) return;
    if (!nodeResizeObserver) nodeResizeObserver = new ResizeObserver(scheduleRelayout);
    nodeResizeObserver.disconnect();
    Array.from(state.el.nodes.children).forEach((el) => nodeResizeObserver.observe(el));
  }

  /* ---------------------------------------------------------------- 渲染 */
  // 编辑框体 / 改文本后要重排，但视角不能跟着跳：渲染前记住视口中心对应的
  // 画布坐标，重排完再按同样的缩放把中心放回去。
  function captureView() {
    const sc = state.el && state.el.scroll;
    if (!sc || !state.mounted || !state.zoom) return null;
    return {
      zoom: state.zoom,
      cx: (sc.clientWidth / 2 - state.panX) / state.zoom,
      cy: (sc.clientHeight / 2 - state.panY) / state.zoom,
    };
  }

  function restoreView(view) {
    if (!view) return;
    const sc = state.el && state.el.scroll;
    if (!sc) return;
    state.zoom = view.zoom;
    state.panX = sc.clientWidth / 2 - view.cx * state.zoom;
    state.panY = sc.clientHeight / 2 - view.cy * state.zoom;
    applyViewTransform();
  }

  /* ------------------------------------------------------------ 装备实体 */
  // 节点正文和树顶地图装备共用一套实体：悬浮出原生装备框，点击打开装备卡。
  function storyItem(raw) {
    if (!raw) return null;
    const base = raw.item && typeof raw.item === "object" ? raw.item : raw;
    const enriched = window.KoronusLocation?.enrichItem
      ? window.KoronusLocation.enrichItem(base)
      : base;
    const item = { ...(enriched || base) };
    if (!item.uuid && base.uuid) item.uuid = base.uuid;
    if ((!item.name || !(item.name.zh || item.name.en)) && raw.name) item.name = raw.name;
    if ((!item.name || !(item.name.zh || item.name.en)) && item.uuid) {
      const record = (((window.KORONUS_ITEM_DETAILS || {}).items) || {})[item.uuid];
      if (record?.name) item.name = record.name;
    }
    return item;
  }

  function itemLabel(entry) {
    const item = entry?.item || entry || {};
    if (entry?.label) return pick(entry.label, state.mode === "en" ? "en" : "zh");
    return pick(item.name, state.mode === "en" ? "en" : "zh") || "未命名装备";
  }

  function itemSlot(entry) {
    const item = entry?.item || entry || {};
    return pick(item.equipmentType, state.mode === "en" ? "en" : "zh");
  }

  function itemIcon(entry) {
    const item = entry?.item || entry || {};
    const uuid = String(item.uuid || item.id || "").toLowerCase();
    const icon = /^[0-9a-f]{32}$/.test(uuid) ? `assets/icons/items/${uuid}.png` : "";
    return `<img class="story-item-icon" src="${esc(icon || "assets/icons/ui/ranged.png")}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/icons/ui/ranged.png'">`;
  }

  function itemChipMarkup(entry, opts = {}) {
    const key = `it${++state.itemSeq}`;
    state.itemRegistry.set(key, { ...entry, action: opts.action || "open" });
    const slot = itemSlot(entry);
    const hidden = entry.hidden ? `<span class="story-item-hidden">${state.mode === "en" ? "Hidden" : "隐蔽"}</span>` : "";
    const cls = opts.className ? ` ${opts.className}` : "";
    return `<button type="button" class="story-item-chip${cls}" data-item-key="${key}" data-item-action="${opts.action || "open"}" title="${esc(opts.title || "悬浮查看 · 点击打开装备")}">`
      + `${itemIcon(entry)}<span class="story-item-name">${esc(itemLabel(entry))}</span>`
      + `${slot ? `<span class="story-item-slot">${esc(slot)}</span>` : ""}${hidden}</button>`;
  }

  function featureDisplayName(feature) {
    if (!feature) return "";
    if (typeof feature === "string") return feature;
    const lang = state.mode === "en" ? "en" : "zh";
    return pick(feature.name, lang)
      || pick(feature.label, lang)
      || (typeof feature.name === "string" ? feature.name : "")
      || feature.id
      || "";
  }

  function featureDescriptionText(feature) {
    if (!feature || typeof feature === "string") return "";
    const lang = state.mode === "en" ? "en" : "zh";
    return pick(feature.description, lang) || pick(feature.desc, lang) || "";
  }

  // 剧情树里的特性名做成和装备同款的内联标签。
  // 悬浮走 KoronusLocation 的 item-tooltip，点击打开同一套特性卡；
  // 没有蓝图的特性用卡片自带的 desc 兜底。
  function featureAsTrait(feature) {
    const rawName = featureDisplayName(feature);
    const rawDesc = featureDescriptionText(feature);
    const rawId = feature && typeof feature === "object"
      ? String(feature.id || feature.guid || "").toLowerCase()
      : "";
    const traits = (window.KORONUS_TRAITS || {}).traits || {};
    let hit = null;
    Object.keys(traits).some((key) => {
      const trait = traits[key];
      if (!trait) return false;
      const names = [
        key,
        trait.id,
        trait.guid,
        pick(trait.name, "zh"),
        pick(trait.name, "en"),
      ].filter(Boolean).map((value) => String(value).toLowerCase());
      const idMatch = rawId && [trait.id, trait.guid, key]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase() === rawId);
      const nameMatch = rawName && names.includes(rawName.toLowerCase());
      if (idMatch || nameMatch) { hit = trait; return true; }
      return false;
    });
    if (hit) {
      return {
        uuid: `trait:${hit.id}`,
        kind: "trait",
        name: hit.name,
        equipmentType: { zh: "特性", en: "Trait" },
        description: hit.description,
        traitEffects: Array.isArray(hit.effects) ? hit.effects : [],
        traitSource: hit.source || null,
      };
    }
    const fallbackName = feature && typeof feature === "object" && feature.name
      ? feature.name
      : { zh: rawName, en: rawName };
    return {
      uuid: `trait:story:${encodeURIComponent(rawName)}`,
      kind: "trait",
      name: fallbackName,
      equipmentType: { zh: "特性", en: "Trait" },
      description: rawDesc ? { zh: rawDesc, en: rawDesc } : fallbackName,
      traitEffects: [],
      traitSource: null,
    };
  }

  function featureChipMarkup(feature) {
    const key = `it${++state.itemSeq}`;
    const item = featureAsTrait(feature);
    state.itemRegistry.set(key, { item, action: "open" });
    const tag = state.mode === "en" ? "Trait" : "特性";
    const lang = state.mode === "en" ? "en" : "zh";
    const name = pick(item.name, lang) || featureDisplayName(feature);
    return `<button type="button" class="story-item-chip stn-feature" data-item-key="${key}" data-item-action="open" aria-label="${esc(tag)}">`
      + `<span class="story-item-name">${esc(name)}</span>`
      + `<span class="story-item-slot">${esc(tag)}</span></button>`;
  }

  // 预览页不加载 location.js；用一个同款 .item-tooltip 兜底，
  // 让特性标签在没有地图模块时也能悬浮显示效果。
  let localItemTip = null;
  function localItemText(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    return pick(value, state.mode === "en" ? "en" : "zh") || pick(value, "zh") || "";
  }
  function hideLocalItemTooltip() {
    if (localItemTip) localItemTip.hidden = true;
  }
  function showLocalItemTooltip(item, anchor) {
    if (!item || !anchor) return;
    const isTrait = item.kind === "trait" || item.type === "trait";
    if (!localItemTip) {
      localItemTip = document.createElement("div");
      localItemTip.hidden = true;
      document.body.appendChild(localItemTip);
    }
    localItemTip.className = `item-tooltip${isTrait ? " is-trait" : ""}`;
    const name = localItemText(item.name) || (isTrait ? "特性" : "物品");
    const desc = localItemText(item.description || item.desc || item.text);
    const sub = isTrait ? "特性" : "物品";
    localItemTip.innerHTML = `<div class="item-tooltip-header"><div class="item-tooltip-head"><span class="item-tooltip-name"></span><span class="item-tooltip-sub"></span></div></div><div class="item-tooltip-desc"></div>`;
    localItemTip.querySelector(".item-tooltip-name").textContent = name;
    localItemTip.querySelector(".item-tooltip-sub").textContent = sub;
    localItemTip.querySelector(".item-tooltip-desc").textContent = desc;
    localItemTip.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = localItemTip.offsetWidth;
    const h = localItemTip.offsetHeight;
    let x = r.right + 10;
    let y = r.top;
    if (x + w > window.innerWidth - 8) x = Math.max(8, r.left - w - 10);
    if (y + h > window.innerHeight - 8) y = Math.max(8, window.innerHeight - h - 8);
    localItemTip.style.left = x + "px";
    localItemTip.style.top = y + "px";
  }

  /* ------------------------------------------------ 角标悬浮框（倾向 / 释放杀意） */
  // 卡片本身是 overflow:hidden 的滚动容器，原生 title 又太慢，这里用一个
  // 固定定位的浮层，挂在 body 上，只靠 [data-tip] 属性驱动。
  let alignTipEl = null;
  let alignTipTimer = 0;
  function ensureAlignTip() {
    if (alignTipEl && document.body.contains(alignTipEl)) return alignTipEl;
    if (!document.body) return null;
    if (!document.getElementById("stn-align-tip-style")) {
      const style = document.createElement("style");
      style.id = "stn-align-tip-style";
      style.textContent = `
.stn-align-tip{position:fixed;left:-9999px;top:-9999px;z-index:2147483000;max-width:300px;
  padding:8px 11px;border-radius:8px;background:rgba(17,19,23,.97);color:#eae5d8;
  border:1px solid rgba(214,196,148,.45);box-shadow:0 10px 24px rgba(0,0,0,.55);
  font-size:13px;line-height:1.65;letter-spacing:.2px;pointer-events:none;
  opacity:0;transform:translateY(4px);transition:opacity .12s ease,transform .12s ease}
.stn-align-tip.on{opacity:1;transform:translateY(0)}
.stn-tend[data-tip],.stn-opt-tag[data-tip]{cursor:help}`;
      document.head.appendChild(style);
    }
    alignTipEl = document.createElement("div");
    alignTipEl.className = "stn-align-tip";
    alignTipEl.setAttribute("role", "tooltip");
    document.body.appendChild(alignTipEl);
    return alignTipEl;
  }
  function hideAlignTip() {
    if (alignTipEl) alignTipEl.classList.remove("on");
  }
  function showAlignTip(anchor) {
    const el = ensureAlignTip();
    if (!el) return;
    const txt = anchor.getAttribute("data-tip") || "";
    if (!txt) return;
    el.textContent = txt;
    el.style.left = "-9999px";
    el.style.top = "-9999px";
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    let y = r.top - h - 8;
    if (y < 8) y = r.bottom + 8;
    if (y + h > window.innerHeight - 8) y = Math.max(8, window.innerHeight - h - 8);
    el.style.left = Math.round(x) + "px";
    el.style.top = Math.round(y) + "px";
    el.classList.add("on");
  }
  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    const anchor = t && t.closest ? t.closest("[data-tip]") : null;
    clearTimeout(alignTipTimer);
    if (!anchor) { hideAlignTip(); return; }
    alignTipTimer = setTimeout(() => showAlignTip(anchor), 80);
  });
  document.addEventListener("pointerout", (e) => {
    const t = e.target;
    if (t && t.closest && t.closest("[data-tip]")) { clearTimeout(alignTipTimer); hideAlignTip(); }
  });
  window.addEventListener("scroll", hideAlignTip, true);
  document.addEventListener("pointerdown", hideAlignTip, true);

  function bindItemChips(root) {
    if (!root) return;
    root.querySelectorAll("[data-item-key]").forEach((chip) => {
      const entry = state.itemRegistry.get(chip.dataset.itemKey);
      if (!entry) return;
      const show = () => {
        if (!entry.item) return;
        if (window.KoronusLocation?.showItemTooltip) {
          window.KoronusLocation.showItemTooltip(entry.item, chip);
        } else {
          showLocalItemTooltip(entry.item, chip);
        }
      };
      chip.addEventListener("mouseenter", show);
      chip.addEventListener("focus", show);
      chip.addEventListener("mouseleave", () => {
        window.KoronusLocation?.hideItemTooltip?.();
        hideLocalItemTooltip();
      });
      chip.addEventListener("blur", () => {
        window.KoronusLocation?.hideItemTooltip?.();
        hideLocalItemTooltip();
      });
      chip.addEventListener("pointerdown", (event) => event.stopPropagation());
      chip.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        window.KoronusLocation?.hideItemTooltip?.();
        if (window.KoronusLocation?.openEquipment) hideLocalItemTooltip();
        if (entry.action === "jump") {
          const ok = window.KoronusLocation?.focusNode?.(entry.mapId, entry.nodeId);
          if (!ok) {
            notify(state.mode === "en" ? "Could not locate this POI." : "没有定位到这个点位。");
            return;
          }
          close();
          return;
        }
        if (entry.item) {
          if (window.KoronusLocation?.openEquipment) window.KoronusLocation.openEquipment(entry.item);
          else showLocalItemTooltip(entry.item, chip);
        }
      });
    });
  }

  function isGearItem(item) {
    if (!item) return false;
    const blueprint = String(item.blueprintType || "");
    const slot = pick(item.equipmentType, "zh") || pick(item.equipmentType, "en");
    if (/BlueprintItemEquipmentUsable|BlueprintItemAmmo|BlueprintItemCargo/i.test(blueprint)) return false;
    if (/^(可用|消耗品|Consumable|Usable)$/i.test(String(slot).trim())) return false;
    return item.equipment === true || item.type === "equipment";
  }

  function collectMapEquipment(mapIds) {
    const data = window.KORONUS_LOCATION_DATA;
    if (!data || !Array.isArray(data.maps) || !Array.isArray(mapIds)) return [];
    const byId = new Map(data.maps.map((map) => [map.id, map]));
    const groups = [];
    for (const mapId of mapIds) {
      const map = byId.get(mapId);
      if (!map) continue;
      // 同一张图里同一件装备可能出现多个箱子；顶部只列一条，点击跳第一个点位。
      const chosen = new Map();
      for (const node of map.nodes || []) {
        const hidden = Boolean(node.hidden);
        for (const item of node.items || []) {
          if (!isGearItem(item)) continue;
          const key = String(item.uuid || item.id || item.name?.zh || "");
          const previous = chosen.get(key);
          if (!previous || (previous.hidden && !hidden)) {
            chosen.set(key, {
              item,
              nodeId: node.id || "",
              nodeName: node.name || {},
              hidden,
            });
          }
        }
      }
      const items = [...chosen.values()].sort((a, b) =>
        Number(a.hidden) - Number(b.hidden) || String(a.nodeId).localeCompare(String(b.nodeId))
      );
      if (items.length) groups.push({
        mapId,
        mapName: map.name || {},
        items,
      });
    }
    return groups;
  }

  // 装备卡是画布里的普通卡片：位置落在最右列上方的空白处，随画布缩放/平移一起走。
  // 这里不用 fixed / absolute 到面板，否则拖动画布时它会像 HUD 一样钉在屏幕上。
  function placeEquipment(lay) {
    const host = state.el && state.el.equipment;
    if (!lay || !host || host.hidden) return;
    const w = Math.ceil(host.offsetWidth || 420);
    const h = Math.ceil(host.offsetHeight || 220);
    let maxX = 40;
    let minY = Infinity;
    Object.values(lay.placed || {}).forEach((p) => {
      maxX = Math.max(maxX, p.x + p.w);
      minY = Math.min(minY, p.y);
    });
    const top = Number.isFinite(minY) ? Math.max(20, minY) : 20;
    const gap = 32;
    // 先按树内容右边界定位，再用当前视口右边界收一下：树很宽时，
    // 若只按 maxX 放，卡片会被推到首屏之外（07 这类 60 节点树就会这样）。
    let x = Math.max(40, maxX - w - gap);
    const sc = state.el && state.el.scroll;
    const zoom = state.zoom || 1;
    if (sc && sc.clientWidth) {
      // 画布可以自由平移到视口左侧之外；这里按当前平移量换算视口右边界。
      const viewRight = (sc.clientWidth - state.panX) / zoom;
      x = Math.min(x, Math.max(40, viewRight - w - 16));
    }
    const collides = (bx, by) => Object.values(lay.placed || {}).some((p) => {
      const ph = nodeHeight(p);
      return bx < p.x + p.w && bx + w > p.x && by < p.y + ph && by + h > p.y;
    });
    // 优先放在树内容右上角的空白处；如果那一带已经被剧情卡占住，
    // 先沿顶部向左找一个不压剧情的空位，最后才退到整棵树右侧。
    if (collides(x, top)) {
      let fitted = false;
      for (let cx = x - 24; cx >= 40; cx -= 24) {
        if (!collides(cx, top)) {
          x = cx;
          fitted = true;
          break;
        }
      }
      if (!fitted) x = maxX + gap;
    }
    host.style.left = `${x}px`;
    host.style.top = `${top}px`;
    lay.width = Math.max(lay.width, x + w + 40);
    lay.height = Math.max(lay.height, top + h + 40);
    lay.maxX = Math.max(Number.isFinite(lay.maxX) ? lay.maxX : 0, x + w);
    lay.maxY = Math.max(Number.isFinite(lay.maxY) ? lay.maxY : 0, top + h);
    lay.contentW = Math.max(1, lay.maxX - (Number.isFinite(lay.minX) ? lay.minX : 0));
    lay.contentH = Math.max(1, lay.maxY - (Number.isFinite(lay.minY) ? lay.minY : 0));
  }

  function renderEquipment() {
    const host = state.el && state.el.equipment;
    if (!host) return;
    const meta = state.tree?.meta || {};
    let groups = ((meta.mapEquipment) || []);
    // 之前的任务树没有写死顶部装备；页面按任务地图即时汇总，保证旧树也有。
    if (!groups.length && /^dlc4-quest-/.test(String(meta.id || ""))) {
      groups = collectMapEquipment(meta.mapIds || []);
    }
    groups = groups
      .map((group) => ({ ...group, items: (group.items || []).filter((row) => row && row.item && isGearItem(row.item)) }))
      .filter((group) => group.items.length);
    if (!groups.length) {
      host.hidden = true;
      host.replaceChildren();
      return;
    }
    const en = state.mode === "en";
    const body = groups.map((group) => {
      const mapName = pick(group.mapName, en ? "en" : "zh") || group.mapId;
      const chips = group.items.map((row) => {
        const nodeName = pick(row.nodeName, en ? "en" : "zh");
        const titleText = (en ? "Jump to " : "跳到 ") + (nodeName || (en ? "POI" : "点位"));
        return itemChipMarkup({
          item: row.item,
          hidden: Boolean(row.hidden),
          mapId: group.mapId,
          nodeId: row.nodeId,
        }, { action: "jump", className: "is-map-item", title: titleText });
      }).join("");
      return `<div class="story-equipment-group"><span class="story-equipment-map">${esc(mapName)}</span>${chips}</div>`;
    }).join("");
    const total = groups.reduce((sum, group) => sum + group.items.length, 0);
    host.hidden = false;
    host.innerHTML = `<div class="story-equipment-card-head">`
      + `<span class="story-equipment-title">${en ? "Map gear" : "地图装备"}</span>`
      + `<span class="story-equipment-count">${en ? `${total} items` : `${total} 件`}</span>`
      + `</div><div class="story-equipment-groups">${body}</div>`;
    bindItemChips(host);
  }

  function render() {
    const tree = effectiveTree();
    if (!tree) return;
    const view = state.fitOnNextRender ? null : captureView();
    state.fitOnNextRender = false;
    build();
    const meta = tree.meta;
    const ui = meta.ui || {};

    state.el.title.innerHTML = keyed(titleOf(tree), `story.${meta.id}.title`);
    state.el.subtitle.innerHTML = keyed(meta.subtitle, `story.${meta.id}.subtitle`);
    state.itemRegistry.clear();
    state.itemSeq = 0;
    renderTabs();
    renderQuests();
    renderEquipment();
    // 语言档挂在面板上：zh 只显示 .bi-zh，en 只显示 .bi-en，both 两个都显示
    state.el.wrap.dataset.langMode = state.mode;
    state.el.zoomFit.textContent = t(ui.fit) || "适应窗口";
    state.el.linkMode.textContent = t(ui.linkMode) || "连线模式";
    if (state.el.reset) state.el.reset.textContent = t(ui.reset) || "重置位置";
    syncSnapGrid();
    if (state.el.linkKindLabel) state.el.linkKindLabel.textContent = state.mode === "en" ? "Line" : "线型";
    state.el.exportBtn.textContent = state.mode === "en" ? "Export" : "导出";
    state.el.importBtn.textContent = state.mode === "en" ? "Import" : "导入";
    state.el.exportBtn.title = state.mode === "en" ? "Export this tree as JSON" : "把这棵树导出为 JSON";
    state.el.importBtn.title = state.mode === "en" ? "Import a tree JSON" : "导入 JSON 分支树";
    if (state.el.linkKind) {
      state.el.linkKind.innerHTML = LINK_KINDS
        .map((k) => `<option value="${k.id}">${esc(linkKindLabel(k.id))}</option>`).join("");
      state.el.linkKind.value = state.linkKind;
    }
    state.el.langButtons.forEach((b) => {
      const on = b.dataset.langmode === state.mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    const legendMap = meta.legend || {};
    if (state.el.legend) {
      state.el.legend.innerHTML = ["start", "step", "branch", "outcome", "end", "points"]
        .map((k) => `<span class="story-legend-item kind-${k}"><i></i>${keyed(
          legendMap[k] || BOX_FALLBACK[k] || { zh: k, en: k }, `story.${meta.id}.legend.${k}`)}</span>`).join("")
        + ALLEGIANCES.map((a) => `<span class="story-legend-item point-${a.id}"><i></i>${
          esc(state.mode === "en" ? a.en : a.zh)}</span>`).join("");
    }

    const lay = layout(tree);
    const frag = document.createDocumentFragment();
    tree.nodes.forEach((n) => {
      const p = lay.placed[n.id];
      const el = document.createElement("div");
      if (n.kind === "bracket") {
        el.className = "story-tree-node kind-bracket";
        el.dataset.nodeId = n.id;
        el.style.left = p.x + "px";
        el.style.top = "0px";
        el.style.width = p.w + "px";
        el.innerHTML = `<svg class="stn-bracket-svg" width="100%" height="46" viewBox="0 0 ${p.w} 46" preserveAspectRatio="none"><path class="stn-bracket-line" d=""/></svg>`;
        p.el = el;
        frag.appendChild(el);
        return;
      }
      const isCustom = n.id.indexOf("custom_") === 0;
      const pts = n.kind === "points" ? pointsOf(n.id) : null;
      const nodeAlleg = pts
        ? (new Set(pts.map((point) => point.allegiance)).size > 1 ? "mixed" : pts[0].allegiance)
        : "";
      el.className = `story-tree-node kind-${n.kind}`
        + (isCustom ? " kind-custom" : "")
        + (n.badge && n.badge.tone ? ` badge-${n.badge.tone}` : "")
        + (nodeAlleg ? ` alleg-${nodeAlleg}` : "");
      el.dataset.nodeId = n.id;
      el.style.left = p.x + "px";
      el.style.top = "0px";
      el.style.width = p.w + "px";
      p.el = el;

      const li = (arr, cls2, pre) => (arr && arr.length
        ? `<ul class="${cls2}">${arr.map((x, i) => {
            const feats = (x && x.features) || [];
            const chips = feats.map(featureChipMarkup).join("");
            return `<li>${keyed(x, `story.${meta.id}.${n.id}.${pre}${i}`)}${chips}</li>`;
          }).join("")}</ul>`
        : "");
      const opts = (n.options || []).length
        ? `<div class="stn-opts">${n.options.map((o, i) => {
            const optFeats = (o.features || []).map(featureChipMarkup).join("");
            const extraCls = `${o.tendency || o.tag ? " has-tend" : ""}${optFeats ? " has-feat" : ""}`;
            return `<div class="stn-opt kind-${o.kind || "plain"}${extraCls}" title="${esc(pick(o.label, state.mode === "en" ? "en" : "zh"))}"><span class="stn-opt-idx"></span><span class="stn-opt-label">${keyed(o.label, `story.${meta.id}.${n.id}.opt${i}`)}</span>${optFeats ? `<span class="stn-opt-feats">${optFeats}</span>` : ""}${optTag(o)}${tendTag(o)}</div>`;
          }).join("")}</div>`
        : "";
      const items = (n.items || []).length
        ? `<div class="stn-items">${n.items.map((ref) => itemChipMarkup({
            item: storyItem(ref), label: ref.label,
          }, { action: "open", className: "is-node-item" })).join("")}</div>`
        : "";
      const jumpUrl = n.jumpUrl && n.jumpUrl.href
        ? (String(n.jumpUrl.href).includes("#location=")
          ? `<a class="stn-jump-url" data-jump-url data-jump-hash="${esc(String(n.jumpUrl.href).slice(String(n.jumpUrl.href).indexOf("#")))}" href="${esc(n.jumpUrl.href)}">${esc(pick(n.jumpUrl.label || { zh: "打开页面", en: "Open page" }, state.mode === "en" ? "en" : "zh"))}</a>`
          : `<a class="stn-jump-url" data-jump-url href="${esc(n.jumpUrl.href)}" target="_blank" rel="noopener noreferrer">${esc(pick(n.jumpUrl.label || { zh: "打开页面", en: "Open page" }, state.mode === "en" ? "en" : "zh"))}</a>`)
        : "";

      const kindText = pts && n.kind === "points"
        ? (state.mode === "en" ? "POINTS" : "点数")
        : keyed(legendMap[n.kind] || { zh: n.kind, en: n.kind }, `story.${meta.id}.${n.id}.kind`);
      const badge = n.badge
        ? `<div class="stn-badge tone-${esc(String(n.badge.tone || "info"))}">${esc(t(n.badge))}</div>`
        : "";
      const tags = (n.tags && n.tags.length)
        ? `<div class="stn-tags">${n.tags.map((t) => {
            const label = stellaAlignLabel(typeof t === "string" ? t : pick(t, state.mode === "en" ? "en" : "zh"));
            const tone = typeof t === "string" ? "count" : String(t.tone || "count");
            return `<span class="stn-tag tone-${esc(tone)}">${esc(label)}</span>`;
          }).join("")}</div>`
        : "";
      const bodyHtml = pts
        ? `<div class="stn-points">${pts.map((point) => `
             <div class="stn-points-row">
               <span class="stn-points-text">${esc(point.text)}</span>
               <span class="stn-points-val alleg-${point.allegiance}">${point.value > 0 ? "+" : ""}${esc(String(point.value))}</span>
               <span class="stn-points-tag alleg-${point.allegiance}">${esc(allegianceLabel(point.allegiance))}</span>
             </div>`).join("")}</div>`
        : `<div class="stn-label">${keyed(n.label, `story.${meta.id}.${n.id}.label`)}</div>
           ${badge}${tags}${li(n.requires, "stn-req", "req")}${li(n.effects, "stn-eff", "eff")}${items}${jumpUrl}${opts}`;
      el.innerHTML = `
        <div class="stn-kind">${kindText}</div>
        <div class="stn-body">${bodyHtml}</div>`;
      frag.appendChild(el);
    });
    state.el.nodes.replaceChildren(frag);

    // 先把手工正文套回去，再量高度：否则量到的是原始正文的高度，
    // 连线端点会按旧高度算到框体外面（用户看到的“连到默认框体”）。
    applyNodeHtml();
    bindItemChips(state.el.nodes);
    measureNodeHeights(lay);
    applyRowTops(lay);
    applyLaneLayout(lay);
    applyBrackets(lay);
    state.lay = lay;
    placeEquipment(lay);
    syncCanvasBox(lay);

    Array.from(state.el.nodes.children).forEach((el) => {
      const p = lay.placed[el.dataset.nodeId];
      if (p) {
        el.style.left = p.x + "px";
        el.style.top = p.y + "px";
      }
    });

    observeNodeSizes();
    drawLinks();
    if (view) restoreView(view);
    else initialZoom();
    updateHint();
  }

  function syncSvgBox(svg, lay) {
    if (!svg || !lay) return;
    const minX = Number.isFinite(lay.minX) ? lay.minX : 0;
    const minY = Number.isFinite(lay.minY) ? lay.minY : 0;
    const maxX = Math.max(Number.isFinite(lay.maxX) ? lay.maxX : 0, minX + 1);
    const maxY = Math.max(Number.isFinite(lay.maxY) ? lay.maxY : 0, minY + 1);
    const w = Math.max(40, maxX - minX + 40);
    const h = Math.max(40, maxY - minY + 40);
    svg.style.left = minX + "px";
    svg.style.top = minY + "px";
    svg.style.width = w + "px";
    svg.style.height = h + "px";
    svg.style.overflow = "visible";
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    // viewBox 从 min 开始：卡片拖到负坐标时连线不会被 SVG 视口裁掉。
    svg.setAttribute("viewBox", `${minX} ${minY} ${w} ${h}`);
  }

  function syncCanvasBox(lay) {
    if (!lay || !state.el.canvas) return;
    state.el.canvas.style.width = lay.width + "px";
    state.el.canvas.style.height = lay.height + "px";
    syncSvgBox(state.el.links, lay);
    syncSvgBox(state.el.dragLinks, lay);
  }

  // 拖拽时直接把当前卡片坐标并入画布负边界：不依赖整表遍历，
  // 避免某些浏览器里布局对象与拖动对象不同步时 viewBox 仍停在 0。
  function ensurePointInCanvas(lay, p) {
    if (!lay || !p) return;
    const minX = Math.min(Number.isFinite(lay.minX) ? lay.minX : 0, p.x);
    const minY = Math.min(Number.isFinite(lay.minY) ? lay.minY : 0, p.y);
    if (minX === lay.minX && minY === lay.minY) return;
    lay.minX = minX;
    lay.minY = minY;
    lay.contentW = Math.max(1, (Number.isFinite(lay.maxX) ? lay.maxX : 0) - minX);
    lay.contentH = Math.max(1, (Number.isFinite(lay.maxY) ? lay.maxY : 0) - minY);
    syncCanvasBox(lay);
  }

  // 首帧量装备卡宽度时面板可能还没完成布局；下一帧按真实视口再放一次，
  // 避免卡片留在画布最右侧、首屏完全看不到。
  function scheduleEquipmentPlacement(lay) {
    requestAnimationFrame(() => {
      if (!state.open || state.lay !== lay) return;
      placeEquipment(lay);
      syncCanvasBox(lay);
      applyViewTransform();
    });
  }

  function growCanvas() {
    const lay = state.lay;
    if (!lay) return;
    let maxX = 0, maxY = 0;
    let minX = 0, minY = 0;
    Object.values(lay.placed).forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + p.w);
      maxY = Math.max(maxY, p.y + nodeHeight(p));
    });
    lay.minX = minX;
    lay.minY = minY;
    lay.maxX = Math.max(0, maxX);
    lay.maxY = Math.max(0, maxY);
    lay.width = Math.max(lay.width, maxX + 40);
    lay.height = Math.max(lay.height, maxY + 40);
    lay.contentW = Math.max(1, lay.maxX - lay.minX);
    lay.contentH = Math.max(1, lay.maxY - lay.minY);
    placeEquipment(lay);
    syncCanvasBox(lay);
    applyViewTransform();
  }

  function drawLinks() {
    const lay = state.lay;
    if (!lay) return;
    const solid = [];
    const dashed = [];
    const DASHED_KINDS = new Set(["cond", "branch", "block", "points"]);
    // 单向箭头：按连线类型/阵营取色，箭头只出现在终点。
    const arrowColors = {
      main: "#c7a76a", branch: "#c7a76a", cond: "#82e7ff", outcome: "#e18b78", block: "#9eaaa9",
      dogmatic: "#e0b96a", iconoclast: "#7fc98d", heretical: "#d9685e",
    };
    linkPairs().forEach(([fromId, toId]) => {
      const a = lay.placed[fromId];
      const b = lay.placed[toId];
      if (!a || !b) return;
      const route = linkRoute(a, b, linkKey([fromId, toId]));
      const kind = linkKind(fromId, toId);
      const alleg = kind === "points" ? linkAllegiance(fromId, toId) : "";
      const manual = state.addLinks.some((p) => p[0] === fromId && p[1] === toId);
      const arrow = alleg && arrowColors[alleg] ? alleg : kind;
      const color = arrowColors[arrow] || arrowColors.main;
      const attrs = `data-from="${esc(fromId)}" data-to="${esc(toId)}"`;
      // 透明加粗路径只负责点选（右键改线型 / 加文字），细线负责显示。
      // 虚线组最后绘制，并先铺一层底色描边，避免下面实线的金色从虚线间隙透出来。
      const group = DASHED_KINDS.has(kind) ? dashed : solid;
      if (DASHED_KINDS.has(kind)) {
        group.push(`<path class="stl-casing" d="${route.d}" />`);
      }
      group.push(`<path class="stl-hit" ${attrs} d="${route.d}" />`);
      group.push(`<path class="stl kind-${kind}${alleg ? " alleg-" + alleg : ""}${manual ? " manual" : ""}" ${attrs} data-arrow="${color}" d="${route.d}" />`);
    });
    state.el.links.innerHTML = solid.join("") + dashed.join("");
    drawArrowOverlays();
    drawLinkLabels();
    renderEndpoints();
  }

  // 箭头单独放在卡片上层的图层，避免被卡片边框压住。
  function drawArrowOverlays() {
    const canvas = state.el.canvas;
    let layer = canvas.querySelector(".story-tree-arrow-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "story-tree-arrow-layer";
      canvas.appendChild(layer);
    }
    layer.innerHTML = "";
    // 多条线可能在同一卡片边缘汇合；同位置只保留一个箭头，
    // 并优先非主线颜色，避免金色箭头盖住蓝色条件箭头。
    const marks = new Map();
    state.el.links.querySelectorAll("path.stl").forEach((path) => {
      const len = path.getTotalLength();
      if (!Number.isFinite(len) || len < 8) return;
      const end = path.getPointAtLength(len);
      const prev = path.getPointAtLength(Math.max(0, len - 2));
      const angle = Math.atan2(end.y - prev.y, end.x - prev.x);
      const cls = path.getAttribute("class") || "";
      const kind = (cls.match(/kind-([\w-]+)/) || [])[1] || "main";
      // 同一终点只留一个箭头；不把角度算进 key，避免两条线角度略有差异时
      // 金色主线箭头仍叠在蓝色条件箭头上面。
      const key = `${Math.round(end.x)},${Math.round(end.y)}`;
      const current = marks.get(key);
      if (!current || (current.kind === "main" && kind !== "main")) {
        const color = path.dataset.arrow || getComputedStyle(path).stroke || "#c7a76a";
        marks.set(key, { kind, end, angle, color });
      }
    });
    marks.forEach((markData) => {
      const mark = document.createElement("div");
      mark.className = "stl-arrow-mark";
      mark.dataset.kind = markData.kind;
      mark.dataset.color = markData.color;
      mark.style.left = `${markData.end.x - 14}px`;
      mark.style.top = `${markData.end.y - 6}px`;
      mark.style.background = markData.color;
      mark.style.transform = `rotate(${markData.angle}rad)`;
      layer.appendChild(mark);
    });
  }

  // 连线走哪条边：看两个框体的相对位置，从朝向对方的那条边进出
  function linkRoute(a, b, key) {
    const anchors = key && state.linkAnchors ? state.linkAnchors[key] : null;
    if (anchors && anchors.from && anchors.to) return manualLinkRoute(a, b, anchors);
    const ah = nodeHeight(a);
    const bh = nodeHeight(b);
    // 结局分支（ep2_*）用肘线汇入同一条横向母线：横向并列＝平行事件，
    // 只有父节点到子结局这一条纵向表示因果；避免多条大弧线互相穿插。
    const toId = String((b.node && b.node.id) || "");
    const fromNode = a.node || {};
    // 所有命运分支汇聚到洛克：统一走左侧外轨，避免主线收束线穿过结局卡。
    if (toId === "locke_choice") {
      let rowBottom = a.y + ah;
      Object.values(state.lay ? state.lay.placed : {}).forEach((p) => {
        if (p.node && p.node.row === fromNode.row) {
          rowBottom = Math.max(rowBottom, p.y + nodeHeight(p));
        }
      });
      const gapY = rowBottom + 12;
      const railX = 12;
      const tx = b.x + b.w / 2;
      const my = b.y - 14;
      const sx = a.x + a.w / 2;
      return {
        d: `M${sx},${a.y + ah} L${sx},${gapY} L${railX},${gapY} L${railX},${my} L${tx},${my} L${tx},${b.y}`,
        mid: { x: railX, y: (gapY + my) / 2 },
        start: { x: sx, y: a.y + ah }, end: { x: tx, y: b.y },
      };
    }
    if (toId.indexOf("ep2_") === 0 && fromNode.kind !== "bracket"
        && Number.isFinite(a.node && a.node.row) && Number.isFinite(b.node && b.node.row)
        && (b.node.row - a.node.row) <= 2) {
      const sx = a.x + a.w / 2;
      const sy = a.y + ah;
      const tx = b.x + b.w / 2;
      const ty = b.y;
      const my = Math.max(sy + 8, ty - 14);
      if (Math.abs(tx - sx) < 2) {
        return {
          d: `M${sx},${sy} L${sx},${ty}`,
          mid: { x: sx, y: (sy + ty) / 2 },
          start: { x: sx, y: sy }, end: { x: sx, y: ty },
        };
      }
      const dir = tx > sx ? 1 : -1;
      const r = Math.min(8, Math.abs(tx - sx) / 2, Math.abs(my - sy), Math.abs(ty - my));
      const d = `M${sx},${sy} L${sx},${my - r} Q${sx},${my} ${sx + dir * r},${my} `
        + `L${tx - dir * r},${my} Q${tx},${my} ${tx},${my + r} L${tx},${ty}`;
      return {
        d,
        mid: { x: (sx + tx) / 2, y: my - 6 },
        start: { x: sx, y: sy }, end: { x: tx, y: ty },
      };
    }
    const ac = { x: a.x + a.w / 2, y: a.y + ah / 2 };
    const bc = { x: b.x + b.w / 2, y: b.y + bh / 2 };
    const dx = bc.x - ac.x;
    const dy = bc.y - ac.y;
    const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    let x1; let y1; let x2; let y2; let n1x; let n1y; let n2x; let n2y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      // 左右：从起点的右/左边出，进终点的左/右边
      const dir = dx >= 0 ? 1 : -1;
      x1 = dir > 0 ? a.x + a.w : a.x;
      y1 = cl(bc.y, a.y + 16, a.y + ah - 16);
      x2 = dir > 0 ? b.x : b.x + b.w;
      y2 = cl(ac.y, b.y + 16, b.y + bh - 16);
      n1x = dir; n1y = 0; n2x = -dir; n2y = 0;
    } else {
      // 上下：从起点的下/上边出，进终点的上/下边
      const dir = dy >= 0 ? 1 : -1;
      y1 = dir > 0 ? a.y + ah : a.y;
      x1 = cl(bc.x, a.x + 20, a.x + a.w - 20);
      y2 = dir > 0 ? b.y : b.y + bh;
      x2 = cl(ac.x, b.x + 20, b.x + b.w - 20);
      n1x = 0; n1y = dir; n2x = 0; n2y = -dir;
      // 同列跨行时竖线会直接从中间的框体身上穿过去，改走侧边绕行
      const top = Math.min(y1, y2);
      const bottom = Math.max(y1, y2);
      const blocked = Object.values(state.lay ? state.lay.placed : {}).some((p) => {
        if (p === a || p === b) return false;
        const ph = nodeHeight(p);
        return p.x < x1 + 6 && p.x + p.w > x1 - 6 && p.y < bottom - 4 && p.y + ph > top + 4;
      });
      if (blocked) {
        const side = bc.x >= ac.x ? 1 : -1;
        const sy = cl(bc.y, a.y + 16, a.y + ah - 16);
        const ey = cl(ac.y, b.y + 16, b.y + bh - 16);
        const sx = side > 0 ? a.x + a.w : a.x;
        const ex = side > 0 ? b.x + b.w : b.x;
        const outX = side > 0
          ? Math.max(a.x + a.w, b.x + b.w) + 34
          : Math.min(a.x, b.x) - 34;
        return {
          d: `M${sx},${sy} C${outX},${sy} ${outX},${ey} ${ex},${ey}`,
          mid: { x: (sx + 6 * outX + ex) / 8, y: (sy + ey) / 2 },
          start: { x: sx, y: sy },
          end: { x: ex, y: ey },
        };
      }
    }
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const k = Math.max(16, Math.min(90, dist * 0.42));
    const c1x = x1 + n1x * k; const c1y = y1 + n1y * k;
    const c2x = x2 + n2x * k; const c2y = y2 + n2y * k;
    return {
      d: `M${x1},${y1} C${c1x},${c1y} ${c2x},${c2y} ${x2},${y2}`,
      mid: {
        x: (x1 + 3 * c1x + 3 * c2x + x2) / 8,
        y: (y1 + 3 * c1y + 3 * c2y + y2) / 8,
      },
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
    };
  }

  // 连线文字：贴在三阶贝塞尔的中点，随节点拖动实时重排
  function drawLinkLabels() {
    const lay = state.lay;
    const host = state.el.linkLabels;
    if (!lay || !host) return;
    const frag = document.createDocumentFragment();
    linkPairs().forEach(([fromId, toId]) => {
      const value = state.linkLabels[linkKey([fromId, toId])];
      if (!value) return;
      const a = lay.placed[fromId];
      const b = lay.placed[toId];
      if (!a || !b) return;
      const route = linkRoute(a, b, linkKey([fromId, toId]));
      const el = document.createElement("div");
      el.className = "stl-label";
      el.dataset.from = fromId;
      el.dataset.to = toId;
      el.textContent = value;
      el.title = `${value}\n双击编辑 · 右键更多`;
      el.style.left = route.mid.x + "px";
      el.style.top = route.mid.y + "px";
      frag.appendChild(el);
    });
    host.replaceChildren(frag);
  }

  /* ------------------------------------------- 连线端点：拖动 + 自动吸附 */
  function canvasPointFromEvent(e) {
    const rect = state.el.canvas.getBoundingClientRect();
    const z = state.zoom || 1;
    return { x: (e.clientX - rect.left) / z, y: (e.clientY - rect.top) / z };
  }

  function routeOfPair(fromId, toId) {
    const a = state.lay && state.lay.placed[fromId];
    const b = state.lay && state.lay.placed[toId];
    if (!a || !b) return null;
    return linkRoute(a, b, linkKey([fromId, toId]));
  }

  function renderEndpoints() {
    const host = state.el.endpoints;
    if (!host) return;
    if (endpointDrag) return;
    if (!activeLink || !state.lay) {
      host.replaceChildren();
      return;
    }
    const [fromId, toId] = activeLink;
    const route = routeOfPair(fromId, toId);
    if (!route || !route.start || !route.end) {
      activeLink = null;
      host.replaceChildren();
      return;
    }
    const en = state.mode === "en";
    const mk = (end, pt, nodeId) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `stl-endpoint is-${end}`;
      b.dataset.end = end;
      b.dataset.from = fromId;
      b.dataset.to = toId;
      b.dataset.nodeId = nodeId;
      b.style.left = `${pt.x}px`;
      b.style.top = `${pt.y}px`;
      b.title = en
        ? (end === "from" ? "Drag to another card to change the source" : "Drag to another card to change the target")
        : (end === "from" ? "拖到别的框体，改起点" : "拖到别的框体，改终点");
      b.setAttribute("aria-label", b.title);
      return b;
    };
    host.replaceChildren(mk("from", route.start, fromId), mk("to", route.end, toId));
  }

  function showEndpoints(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    activeLink = [fromId, toId];
    renderEndpoints();
    updateHint();
  }

  function clearEndpoints() {
    if (endpointDrag) return;
    activeLink = null;
    if (state.el.endpoints) state.el.endpoints.replaceChildren();
    if (state.el.dragLinks) state.el.dragLinks.replaceChildren();
    updateHint();
  }

  function pointRectDistance(pt, p) {
    const dx = Math.max(p.x - pt.x, 0, pt.x - (p.x + p.w));
    const dy = Math.max(p.y - pt.y, 0, pt.y - (p.y + nodeHeight(p)));
    return Math.hypot(dx, dy);
  }

  // 吸附点取框体四条边里离指针最近的一条；落在框内时也压到最近边上。
  function nearestEdgePoint(p, pt) {
    const h = nodeHeight(p);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const sides = [
      { side: "left", d: Math.abs(pt.x - p.x), x: p.x, y: clamp(pt.y, p.y + 10, p.y + h - 10) },
      { side: "right", d: Math.abs(pt.x - (p.x + p.w)), x: p.x + p.w, y: clamp(pt.y, p.y + 10, p.y + h - 10) },
      { side: "top", d: Math.abs(pt.y - p.y), x: clamp(pt.x, p.x + 12, p.x + p.w - 12), y: p.y },
      { side: "bottom", d: Math.abs(pt.y - (p.y + h)), x: clamp(pt.x, p.x + 12, p.x + p.w - 12), y: p.y + h },
    ];
    sides.sort((a, b) => a.d - b.d);
    const best = sides[0];
    const t = (best.side === "left" || best.side === "right")
      ? (best.y - p.y) / h
      : (best.x - p.x) / p.w;
    return { x: best.x, y: best.y, side: best.side, t: clamp(t, 0.04, 0.96) };
  }

  // 把一条线的端点固定在卡片某条边的某个比例位置；free 则表示拖到了空白处。
  function anchorFromPoint(p, pt) {
    if (!p) return null;
    const e = nearestEdgePoint(p, pt);
    return { side: e.side, t: e.t };
  }

  function normalizeAnchor(a) {
    if (!a || typeof a !== "object") return null;
    if (a.free && Number.isFinite(a.free.x) && Number.isFinite(a.free.y)) {
      return { free: { x: Number(a.free.x), y: Number(a.free.y) } };
    }
    if (["left", "right", "top", "bottom"].includes(a.side) && Number.isFinite(a.t)) {
      return { side: a.side, t: Math.max(0.04, Math.min(0.96, Number(a.t))) };
    }
    return null;
  }

  function anchorPoint(p, a) {
    if (!a) return null;
    if (a.free) return { x: a.free.x, y: a.free.y };
    const h = nodeHeight(p);
    const t = Math.max(0.04, Math.min(0.96, Number.isFinite(a.t) ? a.t : 0.5));
    if (a.side === "left") return { x: p.x, y: p.y + h * t };
    if (a.side === "right") return { x: p.x + p.w, y: p.y + h * t };
    if (a.side === "top") return { x: p.x + p.w * t, y: p.y };
    return { x: p.x + p.w * t, y: p.y + h };
  }

  function anchorNormal(a, from, to) {
    if (a && a.free) {
      const dx = to.x - from.x; const dy = to.y - from.y;
      const d = Math.hypot(dx, dy) || 1;
      return { x: dx / d, y: dy / d };
    }
    if (a && a.side === "left") return { x: -1, y: 0 };
    if (a && a.side === "right") return { x: 1, y: 0 };
    if (a && a.side === "top") return { x: 0, y: -1 };
    return { x: 0, y: 1 };
  }

  // 手动端点：起终点都按玩家放下的位置走，线身用三次贝塞尔自然弯曲。
  function manualLinkRoute(a, b, anchors) {
    const s = anchorPoint(a, anchors.from) || { x: a.x + a.w / 2, y: a.y + nodeHeight(a) / 2 };
    const e = anchorPoint(b, anchors.to) || { x: b.x + b.w / 2, y: b.y + nodeHeight(b) / 2 };
    const n1 = anchorNormal(anchors.from, s, e);
    const n2 = anchorNormal(anchors.to, e, s);
    const dist = Math.hypot(e.x - s.x, e.y - s.y);
    const k = Math.max(16, Math.min(90, dist * 0.42));
    const c1 = { x: s.x + n1.x * k, y: s.y + n1.y * k };
    const c2 = { x: e.x + n2.x * k, y: e.y + n2.y * k };
    return {
      d: `M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${e.x},${e.y}`,
      mid: {
        x: (s.x + 3 * c1.x + 3 * c2.x + e.x) / 8,
        y: (s.y + 3 * c1.y + 3 * c2.y + e.y) / 8,
      },
      start: s,
      end: e,
    };
  }

  function nearestNode(pt, excludeId) {
    if (!state.lay) return null;
    // 屏幕上的可感知距离固定，再换算回画布坐标；缩得很小时不至于全屏乱吸。
    const limit = Math.max(36, Math.min(96, 64 / (state.zoom || 1)));
    let best = null;
    Object.entries(state.lay.placed).forEach(([id, p]) => {
      if (id === excludeId || !p.el) return;
      const d = pointRectDistance(pt, p);
      if (d <= limit && (!best || d < best.d)) best = { id, p, d };
    });
    return best;
  }

  function drawEndpointPreview(from, to) {
    const svg = state.el.dragLinks;
    const lay = state.lay;
    if (!svg || !lay) return;
    syncSvgBox(svg, lay);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const k = Math.max(18, Math.min(76, Math.hypot(dx, dy) * 0.42));
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const c1 = horizontal
      ? { x: from.x + (dx >= 0 ? k : -k), y: from.y }
      : { x: from.x, y: from.y + (dy >= 0 ? k : -k) };
    const c2 = horizontal
      ? { x: to.x - (dx >= 0 ? k : -k), y: to.y }
      : { x: to.x, y: to.y - (dy >= 0 ? k : -k) };
    svg.innerHTML = `<path class="stl-drag-preview" d="M${from.x},${from.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${to.x},${to.y}" />`;
  }

  function clearEndpointPreview() {
    if (state.el.dragLinks) state.el.dragLinks.replaceChildren();
  }

  function clearEndpointTarget() {
    if (!state.lay) return;
    Object.values(state.lay.placed).forEach((p) => p.el?.classList.remove("endpoint-target"));
  }

  // 原生连线改接时，旧线用 delLinks 隐藏，新线用 addLinks 补上；
  // 手工线直接改 addLinks 里的那一条。
  function removeLinkPair(a, b) {
    const key = linkKey([a, b]);
    const ai = state.addLinks.findIndex((p) => linkKey(p) === key);
    if (ai >= 0) {
      state.addLinks.splice(ai, 1);
    } else {
      const pa = state.lay && state.lay.placed[a];
      const native = Boolean(pa && (pa.node.links || []).includes(b));
      if (native && !state.delLinks.some((p) => linkKey(p) === key)) state.delLinks.push([a, b]);
    }
    delete state.linkKinds[key];
    delete state.linkLabels[key];
    delete state.linkAnchors[key];
  }

  function addLinkPair(a, b, kind, label) {
    const key = linkKey([a, b]);
    const pa = state.lay && state.lay.placed[a];
    const native = Boolean(pa && (pa.node.links || []).includes(b));
    if (native) {
      state.delLinks = state.delLinks.filter((p) => linkKey(p) !== key);
    } else if (!state.addLinks.some((p) => linkKey(p) === key)) {
      state.addLinks.push([a, b]);
    }
    const derived = derivedLinkKind(a);
    if (kind && kind !== derived) state.linkKinds[key] = kind;
    else delete state.linkKinds[key];
    if (label) state.linkLabels[key] = label;
    else delete state.linkLabels[key];
  }

  function commitEndpointMove(oldFrom, oldTo, newFrom, newTo, snap, movedEnd) {
    if (!newFrom || !newTo || newFrom === newTo) return;
    if (!(oldFrom === newFrom && oldTo === newTo) && hasLink(newFrom, newTo)) {
      notify(state.mode === "en" ? "Those cards are already linked." : "这两个框体之间已有连线。");
      renderEndpoints();
      updateHint();
      return;
    }
    const oldKey = linkKey([oldFrom, oldTo]);
    const oldA = (state.linkAnchors[oldKey] || {});
    const oldRoute = routeOfPair(oldFrom, oldTo);
    const la = state.lay && state.lay.placed;
    const nextA = {
      from: oldA.from || (oldRoute && la && la[oldFrom] ? anchorFromPoint(la[oldFrom], oldRoute.start) : null),
      to: oldA.to || (oldRoute && la && la[oldTo] ? anchorFromPoint(la[oldTo], oldRoute.end) : null),
    };
    if (snap) {
      const manual = snap.free ? { free: { x: snap.x, y: snap.y } } : { side: snap.side, t: snap.t };
      if (movedEnd === "from") nextA.from = manual;
      else nextA.to = manual;
    }
    const kind = linkKind(oldFrom, oldTo);
    const label = state.linkLabels[oldKey];
    removeLinkPair(oldFrom, oldTo);
    addLinkPair(newFrom, newTo, kind, label);
    const newKey = linkKey([newFrom, newTo]);
    state.linkAnchors[newKey] = nextA;
    if (newKey !== oldKey) delete state.linkAnchors[oldKey];
    saveEdits();
    drawLinks();
    showEndpoints(newFrom, newTo);
    notify(state.mode === "en" ? "Link endpoint moved." : "连线端点已改接。");
  }

  function bindLinkFocus() {
    const openHit = (e) => {
      if (e.button !== 0) return;
      const hit = e.target.closest?.(".stl-hit");
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      showEndpoints(hit.dataset.from, hit.dataset.to);
    };
    state.el.links.addEventListener("pointerdown", openHit, true);
    // 鼠标移入连线即亮出两端手柄；不用先点一下，拖端点更容易被发现。
    state.el.links.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch" || endpointDrag || state.linkMode || state.pending) return;
      const hit = e.target.closest?.(".stl-hit");
      if (!hit) return;
      if (activeLink && activeLink[0] === hit.dataset.from && activeLink[1] === hit.dataset.to) return;
      showEndpoints(hit.dataset.from, hit.dataset.to);
    });
    state.el.linkLabels.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const label = e.target.closest?.(".stl-label");
      if (!label) return;
      e.preventDefault();
      e.stopPropagation();
      showEndpoints(label.dataset.from, label.dataset.to);
    }, true);
    // 点空白处收起端点；点卡片仍走卡片自己的拖动/连线。
    state.el.canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest?.(".story-tree-node") || e.target.closest?.(".stl-hit")
        || e.target.closest?.(".stl-endpoint") || e.target.closest?.(".stl-label")) return;
      clearEndpoints();
    }, true);
  }

  function bindEndpointDrag() {
    const host = state.el.endpoints;
    const move = (e) => {
      if (!endpointDrag || e.pointerId !== endpointDrag.pid) return;
      const pt = canvasPointFromEvent(e);
      const target = nearestNode(pt, endpointDrag.fixedId);
      clearEndpointTarget();
      if (target) target.p.el.classList.add("endpoint-target");
      endpointDrag.targetId = target ? target.id : null;
      const snap = target ? nearestEdgePoint(target.p, pt) : pt;
      endpointDrag.snap = snap;
      const start = endpointDrag.end === "from" ? snap : endpointDrag.fixedPoint;
      const end = endpointDrag.end === "from" ? endpointDrag.fixedPoint : snap;
      drawEndpointPreview(start, end);
      if (target) {
        const label = pick(nodeById(target.id)?.label, state.mode === "en" ? "en" : "zh") || target.id;
        if (state.el.hint) {
          state.el.hint.textContent = state.mode === "en"
            ? `Release to snap to “${label}”`
            : `松手吸附到「${label}」`;
        }
      } else if (state.el.hint) {
        state.el.hint.textContent = state.mode === "en"
          ? "Drag onto a card to snap"
          : "拖到框体上松手吸附";
      }
      e.preventDefault();
    };
    const stop = (e) => {
      if (!endpointDrag || (e && e.pointerId != null && e.pointerId !== endpointDrag.pid)) return;
      const drag = endpointDrag;
      // 快速拖动时最后一个 pointermove 可能还停在旧卡片上，松手位置才是准的；
      // 用 pointerup 的坐标再找一次目标，避免“拖到了但松手没改接”。
      if (e && Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) {
        const pt = canvasPointFromEvent(e);
        const target = nearestNode(pt, drag.fixedId);
        drag.targetId = target ? target.id : null;
        drag.snap = target ? nearestEdgePoint(target.p, pt) : { free: true, x: pt.x, y: pt.y };
      }
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", stop, true);
      window.removeEventListener("pointercancel", stop, true);
      try { drag.handle.releasePointerCapture?.(drag.pid); } catch { /* 合成事件无真实指针 */ }
      drag.handle.classList.remove("dragging");
      state.el.canvas.classList.remove("endpoint-dragging");
      clearEndpointTarget();
      clearEndpointPreview();
      endpointDrag = null;
      const targetId = drag.targetId || (drag.end === "from" ? drag.from : drag.to);
      if (targetId && targetId !== drag.fixedId) {
        const newFrom = drag.end === "from" ? targetId : drag.from;
        const newTo = drag.end === "to" ? targetId : drag.to;
        if (newFrom !== drag.from || newTo !== drag.to || drag.snap) {
          commitEndpointMove(drag.from, drag.to, newFrom, newTo, drag.snap, drag.end);
        }
      }
      renderEndpoints();
      updateHint();
    };
    host.addEventListener("pointerdown", (e) => {
      const handle = e.target.closest?.(".stl-endpoint");
      if (!handle || e.button !== 0 || endpointDrag || !activeLink) return;
      if (state.linkMode) return;
      if (!writableNow()) {
        e.preventDefault();
        requireWritable();
        return;
      }
      const [fromId, toId] = activeLink;
      const route = routeOfPair(fromId, toId);
      if (!route || !route.start || !route.end) return;
      const end = handle.dataset.end;
      const fixedId = end === "from" ? toId : fromId;
      const fixedPoint = end === "from" ? route.end : route.start;
      endpointDrag = {
        pid: e.pointerId, end, from: fromId, to: toId,
        fixedId, fixedPoint, handle, targetId: null, snap: null,
      };
      handle.classList.add("dragging");
      state.el.canvas.classList.add("endpoint-dragging");
      try { handle.setPointerCapture?.(e.pointerId); } catch { /* 合成事件无真实指针 */ }
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", stop, true);
      window.addEventListener("pointercancel", stop, true);
      e.preventDefault();
      e.stopPropagation();
    });
  }

  /* ---------------------------------------------------------------- 缩放 */
  function applyViewTransform() {
    const c = state.el && state.el.canvas;
    if (!c) return;
    c.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    c.style.transformOrigin = "0 0";
    if (state.el.zoomLabel) state.el.zoomLabel.textContent = Math.round(state.zoom * 100) + "%";
  }

  function alignCanvasInViewport(lay) {
    const sc = state.el && state.el.scroll;
    if (!sc || !lay) return;
    const minX = Number.isFinite(lay.minX) ? lay.minX : 0;
    const minY = Number.isFinite(lay.minY) ? lay.minY : 0;
    const cw = (lay.contentW || lay.width) * state.zoom;
    const ch = (lay.contentH || lay.height) * state.zoom;
    // 内容比视口小就居中；比视口大就从内容左上角开始，负坐标也能直接看到。
    state.panX = cw <= sc.clientWidth ? (sc.clientWidth - cw) / 2 - minX * state.zoom : -minX * state.zoom;
    state.panY = ch <= sc.clientHeight ? (sc.clientHeight - ch) / 2 - minY * state.zoom : -minY * state.zoom;
  }

  function centerCanvas(z) {
    const lay = state.lay;
    if (!lay) return;
    state.zoom = Math.min(2, Math.max(0.15, Number.isFinite(z) ? z : state.zoom));
    alignCanvasInViewport(lay);
    applyViewTransform();
  }

  function setZoom(z) {
    const lay = state.lay;
    const sc = state.el && state.el.scroll;
    if (!lay) return;
    const next = Math.min(2, Math.max(0.15, z));
    if (sc && state.zoom) {
      // 以视口中心为锚点缩放，画布不会因为按 + / - 跑到一边。
      const cx = (sc.clientWidth / 2 - state.panX) / state.zoom;
      const cy = (sc.clientHeight / 2 - state.panY) / state.zoom;
      state.zoom = next;
      state.panX = sc.clientWidth / 2 - cx * state.zoom;
      state.panY = sc.clientHeight / 2 - cy * state.zoom;
    } else {
      state.zoom = next;
    }
    applyViewTransform();
  }

  function initialZoom() {
    const lay = state.lay;
    const preferred = Number(state.tree && state.tree.meta && state.tree.meta.initialZoom);
    if (!lay || !state.el.scroll || !Number.isFinite(preferred) || preferred <= 0) {
      fitZoom();
      return;
    }
    centerCanvas(preferred);
    placeEquipment(lay);
    syncCanvasBox(lay);
    alignCanvasInViewport(lay);
    applyViewTransform();
    scheduleEquipmentPlacement(lay);
  }

  function fitZoom() {
    const lay = state.lay;
    const sc = state.el && state.el.scroll;
    if (!lay || !sc) return;
    const vw = sc.clientWidth - 28;
    const vh = sc.clientHeight - 24;
    if (!lay.width || !lay.height || vw <= 0 || vh <= 0) return;
    const contentW = Math.max(1, lay.contentW || lay.width);
    const contentH = Math.max(1, lay.contentH || lay.height);
    // 适应窗口保留可读下限；想看全树可以用左下角的缩小键降到 15%。
    state.zoom = Math.max(0.55, Math.min(vw / contentW, vh / contentH, 1));
    alignCanvasInViewport(lay);
    placeEquipment(lay);
    syncCanvasBox(lay);
    // 装备卡可能把画布右边界撑大，再按最终尺寸重新对齐一次。
    alignCanvasInViewport(lay);
    applyViewTransform();
    scheduleEquipmentPlacement(lay);
  }

  function setMode(mode) {
    if (!["zh", "en", "both"].includes(mode) || state.mode === mode) return;
    state.mode = mode;
    syncTextLang();
    if (state.tree) render();
  }

  // 把面板当前语言告诉 text-editor：否则英文档的文字会被存进中文键
  function syncTextLang() {
    const body = document.body;
    if (!body) return;
    if (state.mode === "en") body.dataset.koronusTextLang = "en";
    else if (state.mode === "zh") body.dataset.koronusTextLang = "zh";
    else delete body.dataset.koronusTextLang;   // 双语：由 .bi-zh / .bi-en 判定
  }

  /* ---------------------------------------------------------------- API */
  /* ------------------------------------------------------- 导入 / 导出 */
  function notify(msg) {
    if (window.KoronusUI?.toast) return window.KoronusUI.toast(msg);
    const el = document.getElementById("toast");
    if (!el) return undefined;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => { el.hidden = true; }, 2400);
    return undefined;
  }

  function pickFile(onFile) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) onFile(file);
    });
    input.click();
  }

  // 导出：节点（含类型覆盖与自建框体）、连线类型/文字、精确坐标、手写正文
  function exportCurrent() {
    const tree = effectiveTree();
    if (!tree) return;
    const lay = state.lay;
    const positions = {};
    Object.entries((lay && lay.placed) || {}).forEach(([id, p]) => {
      positions[id] = { x: Math.round(p.x), y: Math.round(p.y) };
    });
    const links = linkPairs().map(([from, to]) => ({
      from,
      to,
      kind: linkKind(from, to),
      label: state.linkLabels[linkKey([from, to])] || "",
      anchor: state.linkAnchors[linkKey([from, to])] || null,
    }));
    const html = {};
    Object.entries(state.nodeHtml).forEach(([id, pair]) => {
      if (!pair) return;
      const zh = pair.zh || "";
      const en = pair.en || "";
      if (zh || en) html[id] = { zh, en };
    });
    // 手工归属（树没写在 mapIds 里、后来挂上去的地图）
    const linkedMapIds = Object.keys(mapLinks()).filter((mapId) => (
      (mapLinks()[mapId] || []).includes(tree.meta.id)
    ));
    // F2 原位文字改在 text-editor 的全局 overrides 里；只导出当前这棵树的键。
    const textOverrides = {};
    const allOverrides = (window.KoronusText && window.KoronusText.exportOverrides)
      ? window.KoronusText.exportOverrides() : {};
    const prefix = `story.${tree.meta.id}.`;
    Object.entries(allOverrides || {}).forEach(([key, value]) => {
      if (key.indexOf(prefix) === 0) textOverrides[key] = value;
    });
    const payload = {
      format: "koronus-story-tree",
      version: 3,
      exportedAt: new Date().toISOString(),
      meta: {
        title: titleOf(tree),
        subtitle: tree.meta.subtitle,
        systemId: tree.meta.systemId || null,
        mapIds: tree.meta.mapIds || [],
        // 改名 / 任务日志关联 / 手工挂上的地图：跟着文件走
        renamed: Boolean(treeMetaOf(tree.meta.id).title),
        quests: treeQuests(tree.meta.id),
        linkedMapIds,
      },
      nodes: tree.nodes.map((n) => {
        const points = normalizePointEntries((state.points && state.points[n.id]) || n.points);
        return {
          id: n.id, row: n.row, col: n.col, kind: n.kind,
          label: n.label, requires: n.requires || [], effects: n.effects || [],
          options: n.options || [],
          jumpUrl: n.jumpUrl || null,
          points: points.length ? points : null,
        };
      }),
      links,
      positions,
      nodeHtml: html,
      textOverrides: Object.keys(textOverrides).length ? textOverrides : undefined,
    };
    const raw = tree.meta.title ? pick(tree.meta.title, "zh") : tree.meta.id;
    const safe = String(raw || "story-tree").replace(/[\\/:*?"<>|\s]+/g, "_").slice(0, 48);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safe + "-story-tree.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    notify(state.mode === "en" ? "Tree exported" : "分支树已导出");
  }

  function normalizeImportedNode(raw, index) {
    if (!raw || typeof raw !== "object") return null;
    const id = typeof raw.id === "string" && raw.id ? raw.id : "import_" + index;
    const lang = (v, fallback) => {
      if (v && typeof v === "object") return { zh: String(v.zh || ""), en: String(v.en || "") };
      if (typeof v === "string") return { zh: v, en: v };
      return fallback;
    };
    const rows = (arr) => (Array.isArray(arr) ? arr.map((it) => lang(it, { zh: "", en: "" })).filter((it) => it.zh || it.en) : []);
    const points = normalizePointEntries(raw.points);
    return {
      id,
      row: Number.isFinite(raw.row) ? raw.row : 0,
      col: Number.isFinite(raw.col) ? raw.col : 0,
      kind: BOX_KINDS.includes(raw.kind) ? raw.kind : "step",
      label: lang(raw.label, { zh: id, en: id }),
      requires: rows(raw.requires),
      effects: rows(raw.effects),
      options: Array.isArray(raw.options) ? raw.options.map((o, i) => ({
        id: typeof o?.id === "string" && o.id ? o.id : "opt_" + i,
        label: lang(o?.label, { zh: "", en: "" }),
      })) : [],
      jumpUrl: raw.jumpUrl && typeof raw.jumpUrl.href === "string" && raw.jumpUrl.href
        ? { href: raw.jumpUrl.href, label: lang(raw.jumpUrl.label, { zh: "打开页面", en: "Open page" }) }
        : null,
      links: [],
      points: points.length ? points : null,
    };
  }

  // 导入结果落到 custom 槽位，同一星系再导入就是覆盖
  function applyImportedTree(payload, fallbackSystemId) {
    if (!payload || payload.format !== "koronus-story-tree") {
      throw new Error("不是本页面导出的分支树文件（format 不匹配）");
    }
    const nodes = (Array.isArray(payload.nodes) ? payload.nodes : [])
      .map((n, i) => normalizeImportedNode(n, i))
      .filter(Boolean);
    if (!nodes.length) throw new Error("文件里没有节点");
    const ids = new Set(nodes.map((n) => n.id));
    const links = (Array.isArray(payload.links) ? payload.links : [])
      .filter((l) => l && ids.has(l.from) && ids.has(l.to) && l.from !== l.to);
    links.forEach((l) => {
      const from = nodes.find((n) => n.id === l.from);
      if (from && !from.links.includes(l.to)) from.links.push(l.to);
    });

    const systemId = (payload.meta && payload.meta.systemId) || fallbackSystemId;
    if (!systemId) throw new Error("文件缺少 systemId，无法归档到星系");
    const base = baseMeta();
    const tree = {
      meta: {
        id: "custom_" + systemId,
        title: (payload.meta && payload.meta.title) || { zh: `${systemId} · 剧情分支树`, en: `${systemId} · Story Branches` },
        subtitle: (payload.meta && payload.meta.subtitle) || { zh: "导入的分支树", en: "Imported tree" },
        systemId,
        mapIds: (payload.meta && payload.meta.mapIds) || [],
        legend: base.legend,
        ui: base.ui,
        custom: true,
      },
      nodes,
    };

    const edit = {
      pos: {}, addLinks: [], delLinks: [], linkKinds: {}, linkLabels: {}, linkAnchors: {},
      linkKind: "main", custom: [], nodeHtml: {}, kindOv: {}, deleted: [],
    };
    const src = payload.positions && typeof payload.positions === "object" ? payload.positions : {};
    nodes.forEach((n) => {
      const p = src[n.id];
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        edit.pos[n.id] = { x: Math.round(p.x), y: Math.round(p.y) };
      }
    });
    links.forEach((l) => {
      const key = linkKey([l.from, l.to]);
      if (l.kind && LINK_KINDS.some((k) => k.id === l.kind)) edit.linkKinds[key] = l.kind;
      if (typeof l.label === "string" && l.label) edit.linkLabels[key] = l.label;
      const a = l.anchor || {};
      const af = normalizeAnchor(a.from);
      const at = normalizeAnchor(a.to);
      if (af && at) edit.linkAnchors[key] = { from: af, to: at };
    });
    if (payload.nodeHtml && typeof payload.nodeHtml === "object") {
      edit.nodeHtml = normalizeHtmlStore(payload.nodeHtml);
    }
    // 点数框体的内容跟着节点一起进存档，双击就能接着改
    const pointsIn = {};
    nodes.forEach((n) => {
      const points = normalizePointEntries(n.points);
      if (points.length && n.kind === "points") pointsIn[n.id] = points;
    });
    edit.points = pointsIn;

    const trees = customTrees();
    trees[systemId] = tree;
    saveCustomTrees();

    // ---- 元信息：改名 / 关联任务 / 手工归属，按文件重建 ----
    const treeId = tree.meta.id;
    const metaIn = payload.meta || {};
    const metaStore = treeMetaStore();
    delete metaStore[treeId];          // 旧改名、旧任务先清掉，避免和文件里的混在一起
    saveTreeMeta();
    if (metaIn.renamed && metaIn.title && (metaIn.title.zh || metaIn.title.en)) {
      renameTree(treeId, metaIn.title);
    }
    if (Array.isArray(metaIn.quests) && metaIn.quests.length) {
      setTreeQuests(treeId, metaIn.quests);
    }
    const linkStore = mapLinks();
    Object.keys(linkStore).forEach((mapId) => {
      const next = (linkStore[mapId] || []).filter((id) => id !== treeId);
      if (next.length) linkStore[mapId] = next; else delete linkStore[mapId];
    });
    saveMapLinks();
    (Array.isArray(metaIn.linkedMapIds) ? metaIn.linkedMapIds : []).forEach((mapId) => {
      if (mapId) assignMapToTree(String(mapId), treeId);
    });
    try {
      const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      all[tree.meta.id] = edit;
      localStorage.setItem(STORE_KEY, JSON.stringify(all));
    } catch { /* 忽略配额错误 */ }

    sync(systemId, null);
    open(tree);
    notifyChanged();
    notify(state.mode === "en" ? "Tree imported" : "分支树已导入");
    return tree;
  }

  function importFile(file, fallbackSystemId) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || ""));
        applyImportedTree(payload, fallbackSystemId);
      } catch (err) {
        notify((state.mode === "en" ? "Import failed: " : "导入失败：") + (err && err.message ? err.message : "JSON 解析错误"));
      }
    };
    reader.onerror = () => notify(state.mode === "en" ? "Import failed: cannot read file" : "导入失败：文件读取失败");
    reader.readAsText(file);
  }

  function removeForSystem(systemId) {
    if (!systemId) return false;
    const trees = customTrees();
    const tree = trees[systemId];
    if (!tree) return false;
    const id = tree.meta.id;
    delete trees[systemId];
    saveCustomTrees();
    // 别的星系的地图挂着这棵树时一起摘掉，别留指向已删除树的分页
    const links = mapLinks();
    Object.keys(links).forEach((key) => {
      const next = (links[key] || []).filter((tid) => tid !== id);
      if (next.length) links[key] = next; else delete links[key];
    });
    saveMapLinks();
    try {
      const all = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      delete all[id];
      localStorage.setItem(STORE_KEY, JSON.stringify(all));
    } catch { /* 忽略配额错误 */ }
    if (state.open && state.tree && state.tree.meta.id === id) close();
    sync(systemId, null);
    notifyChanged();
    return true;
  }

  function hasCustom(systemId) {
    return Boolean(systemId && customInSystem(systemId).length);
  }

  // 大地图右键菜单直接调用：选文件 → 归到该星系
  function importForSystem(systemId) {
    if (!systemId) return;
    pickFile((file) => importFile(file, systemId));
  }

  // 星系入口只读：只打开本星系已有地图任务树，不再给新建（新建走地图视图）
  function openForSystem(systemId) {
    return openSystemEntry(systemId);
  }

  function open(treeData, tabList, tabIndex, opts) {
    if (!treeData) return false;
    state.tabs = Array.isArray(tabList) && tabList.length ? tabList.slice() : [treeData];
    state.tabIndex = Math.max(0, Math.min(tabIndex || 0, state.tabs.length - 1));
    state.tree = state.tabs[state.tabIndex] || treeData;
    state.allowAdd = Boolean(opts && opts.allowAdd);
    state.curMapId = (opts && opts.mapId) || null;
    build();
    loadEdits(state.tree.meta.id);
    state.mode = document.documentElement.lang === "en" ? "en" : "zh";
    syncTextLang();
    state.el.wrap.hidden = false;   // 必须先显示，否则量不到高度
    state.fitOnNextRender = true;   // 每次打开都先适应窗口，之后编辑保持视角
    render();
    document.body.classList.add("story-tree-open");
    state.open = true;
    return true;
  }

  // 页签标题里的「主线 N」「主线 N 插曲」前缀收进圆形序号徽标，文字部分只留章节名。
  // 序号不认数据里写死的数字，按页签排列顺序从 1 重新连续编号（插曲不再单列，直接占一个正序号）。
  function splitTabLabel(raw) {
    const text = String(raw || "").trim();
    let m = text.match(/^(?:主线|剧情|支线|分支|章节)\s*\d+\s*(?:插曲)?\s*[·・:：\-—]\s*(.+)$/);
    if (m) return { numbered: true, text: m[1] };
    if (/^(?:主线|剧情|支线|分支|章节)\s*\d+\s*(?:插曲)?$/.test(text)) return { numbered: true, text: "" };
    return { numbered: false, text };
  }

  // 分页：左侧竖排列表；长名字自动换行，序号做成圆形徽标
  function renderTabs() {
    const host = state.el.tabs;
    if (!host) return;
    const tabs = state.tabs || [];
    if (!tabs.length) {
      host.hidden = true;
      host.replaceChildren();
      return;
    }
    host.hidden = false;
    const en = state.mode === "en";
    const frag = document.createDocumentFragment();
    let autoNum = 0;
    // 有带序号的树（如亡者行军）时按它的前缀编号；整组都没序号时按列表位置补号，
    // 这样每个星系入口的剧情树都能像亡者行军那样带圆形序号。
    const labels = tabs.map((tree) => splitTabLabel(pick(titleOf(tree), en ? "en" : "zh") || (tree.meta && tree.meta.id)));
    const anyNumbered = labels.some((label) => label.numbered);
    tabs.forEach((tree, index) => {
      const meta = tree.meta || {};
      const label = labels[index];
      const num = label.numbered ? String(++autoNum) : (anyNumbered ? "" : String(index + 1));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "story-tree-tab" + (index === state.tabIndex ? " active" : "");
      if (num) {
        const badge = document.createElement("span");
        badge.className = "stt-badge";
        badge.textContent = num;
        button.append(badge);
      }
      const text = document.createElement("span");
      text.className = "stt-text";
      text.textContent = label.text || num || meta.id || "";
      button.append(text);
      button.title = en ? "Switch tree · right-click to delete" : "切换任务树 · 右键可删除";
      button.dataset.tabIndex = String(index);
      button.setAttribute("aria-pressed", index === state.tabIndex ? "true" : "false");
      button.addEventListener("click", () => setTab(index));
      button.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showTabMenu(event.clientX, event.clientY, index);
      });
      frag.append(button);
    });
    if (state.allowAdd) {
      const add = document.createElement("button");
      add.type = "button";
      add.className = "story-tree-tab-add";
      add.textContent = "+";
      add.title = en ? "New story tree for this map" : "为这张地图新建一棵任务树";
      add.setAttribute("aria-label", add.title);
      add.addEventListener("click", () => addTabTree());
      frag.append(add);
    }
    host.replaceChildren(frag);
  }

  // 页签右键菜单：目前只有删除（内置树禁用）
  let tabMenu = null;
  function closeTabMenu() {
    if (tabMenu) { tabMenu.remove(); tabMenu = null; }
  }

  function showTabMenu(x, y, index) {
    closeTabMenu();
    const tree = (state.tabs || [])[index];
    if (!tree || !tree.meta) return;
    const en = state.mode === "en";
    const removable = Boolean(tree.meta.custom);
    const box = document.createElement("div");
    box.className = "story-tab-menu";
    const del = document.createElement("button");
    del.type = "button";
    del.className = "story-tab-menu-del";
    del.disabled = !removable;
    del.textContent = removable
      ? (en ? "Delete this tree" : "删除这棵任务树")
      : (en ? "Built-in tree — cannot delete" : "内置任务树，不能删除");
    del.addEventListener("click", () => {
      closeTabMenu();
      if (!removable) return;
      const name = pick(titleOf(tree), en ? "en" : "zh") || tree.meta.id;
      const ask = en
        ? `Delete "${name}"? Its map links and edits go with it.`
        : `删除「${name}」？它的地图归属和编辑记录会一起删掉。`;
      if (window.confirm(ask)) removeTabTree(tree.meta.id);
    });
    box.append(del);
    document.body.append(box);
    const rect = box.getBoundingClientRect();
    box.style.left = `${Math.max(8, Math.min(x, window.innerWidth - rect.width - 8))}px`;
    box.style.top = `${Math.max(8, Math.min(y, window.innerHeight - rect.height - 8))}px`;
    tabMenu = box;
  }

  document.addEventListener("pointerdown", (event) => {
    if (tabMenu && !tabMenu.contains(event.target)) closeTabMenu();
  }, true);

  // 「＋」：新建一棵树并挂到当前地图，直接切到新页签
  function addTabTree() {
    const mapId = state.curMapId;
    if (!mapId) return false;
    const tree = createTreeForMap(mapId);
    if (!tree) return false;
    state.tabs = (state.tabs || []).concat([tree]);
    state.tabIndex = state.tabs.length - 1;
    state.tree = tree;
    state.fitOnNextRender = true;
    loadEdits(tree.meta.id);
    render();
    return true;
  }

  // 删除页签对应的树，删完退到相邻页签
  function removeTabTree(treeId) {
    if (!deleteTreeById(treeId)) return false;
    const tabs = (state.tabs || []).filter((t) => t.meta && t.meta.id !== treeId);
    if (!tabs.length) { close(); return true; }
    state.tabs = tabs;
    state.tabIndex = Math.max(0, Math.min(state.tabIndex, tabs.length - 1));
    state.tree = tabs[state.tabIndex];
    state.fitOnNextRender = true;
    loadEdits(state.tree.meta.id);
    render();
    return true;
  }

  // 头部任务行：已关联的任务做成 chip，点一下跳到任务日志对应条目
  function renderQuests() {
    const host = state.el.quests;
    if (!host || !state.tree) return;
    const en = state.mode === "en";
    const list = treeQuests(state.tree.meta.id);
    const frag = document.createDocumentFragment();
    list.forEach((quest) => {
      const title = pick(quest.title, en ? "en" : "zh") || quest.title.zh || quest.id;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "story-quest-chip";
      chip.title = en
        ? `${title} — open in the quest journal`
        : `${title} — 在任务日志中打开`;
      const mark = document.createElement("span");
      mark.className = "story-quest-dot";
      const label = document.createElement("span");
      label.className = "story-quest-name";
      label.textContent = title;
      const go = document.createElement("span");
      go.className = "story-quest-go";
      go.textContent = "↗";
      chip.append(mark, label, go);
      chip.addEventListener("click", () => {
        window.open(questUrl(quest.id), "_blank", "noopener");
      });
      frag.append(chip);
    });
    const add = document.createElement("button");
    add.type = "button";
    add.className = "story-quest-add";
    add.textContent = list.length
      ? (en ? "+ Quest" : "＋ 关联任务")
      : (en ? "+ Link a quest from the journal" : "＋ 关联任务日志");
    add.addEventListener("click", () => openQuestPicker(state.tree.meta.id));
    frag.append(add);
    host.replaceChildren(frag);
  }

  function setTab(index) {
    if (!state.tabs || !state.tabs[index] || index === state.tabIndex) return;
    state.tabIndex = index;
    state.tree = state.tabs[index];
    state.fitOnNextRender = true;
    loadEdits(state.tree.meta.id);
    render();
  }

  // 打开某张地图：它挂了几棵树就带几页；地图视图才允许 + 新建（入口只读）
  function openForMap(mapId, opts) {
    const trees = treesForMap(mapId);
    if (!trees.length) return false;
    const allowAdd = !(opts && opts.allowAdd === false);
    return open(trees[0], trees, 0, { allowAdd, mapId });
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    clearPending();
    activeLink = null;
    if (state.el.endpoints) state.el.endpoints.replaceChildren();
    if (state.el.dragLinks) state.el.dragLinks.replaceChildren();
    if (state.el.wrap) state.el.wrap.hidden = true;
    document.body.classList.remove("story-tree-open");
    delete document.body.dataset.koronusTextLang;   // 面板关闭后恢复全局判定
  }

  function toggle(systemId, mapId) {
    if (state.open) return close();
    const tree = treeFor(systemId, mapId);
    return tree ? open(tree) : false;
  }

  function available(systemId, mapId) {
    if (mapId) return mapHasTree(mapId);
    if (systemId) {
      if (treeFor(systemId, null)) return true;
      return mapsOfSystem(systemId).some((map) => mapHasTree(map.id));
    }
    return false;
  }

  let fabs = null;
  let fabCtx = { systemId: null, mapId: null, scope: "sector" };

  // 两个入口按钮：星图选中星系时左下角一个（scope=sector），地点地图里左下角一个（scope=location）。
  // 每个视图只显示自己那一个，避免另一个留在底下占位。
  function ensureFab() {
    if (fabs) return fabs;
    fabs = Array.from(document.querySelectorAll("[data-story-tree-fab], #storyTreeFab"));
    if (!fabs.length) { fabs = null; return null; }
    fabs.forEach((el) => {
      el.addEventListener("click", () => {
        if (state.open) return close();
        // 地图视图不再是“只开当前地图挂的树”：先把本星系所有剧情树列成页签，
        // 这样进任意一张图都能翻到全部树；没有星系上下文（虚空舰）时才退回按地图开。
        if (fabCtx.mapId && fabCtx.systemId
          && openSystemEntry(fabCtx.systemId, { allowAdd: true, mapId: fabCtx.mapId })) return;
        // 星系入口（没有具体地图）只弹已有的树；地图入口带上它所有的树，没有就新建一棵
        if (!fabCtx.mapId) {
          if (openSystemEntry(fabCtx.systemId)) return;
          if (fabCtx.systemId === "voidship") { openVoidshipEntry(null); return; }
        } else if (openForMap(fabCtx.mapId)) return;
        else if (isVoidshipContext(fabCtx.systemId, fabCtx.mapId)) {
          openVoidshipEntry(fabCtx.mapId);
          return;
        } else if (fabCtx.mapId) {
          const created = createTreeForMap(fabCtx.mapId);
          if (created) { open(created, [created], 0, { allowAdd: true, mapId: fabCtx.mapId }); return; }
        }
        const tree = treeFor(fabCtx.systemId, fabCtx.mapId);
        if (tree) open(tree);
      });
    });
    return fabs;
  }

  function fabScope(el) { return el.dataset.storyTreeScope || "sector"; }

  // 谁在画面上：地点视图会盖住星图，所以默认取当前视图而不是写死 sector。
  function currentView() {
    return document.body.classList.contains("location-open") ? "location" : "sector";
  }

  function sync(systemId, mapId, scope) {
    const els = ensureFab();
    if (!els) return;
    const view = scope || currentView();
    fabCtx = { systemId: systemId || null, mapId: mapId || null, scope: view };
    // 虚空舰没有树也要给入口；地图视图也要给，否则进图后无处新建
    // 个别地图（如小莱卡德游行前/后）明确不要树入口，由数据层列入隐藏名单。
    const blacklisted = (window.KORONUS_STORY_TREE_HIDDEN_MAPS || []).indexOf(fabCtx.mapId) >= 0;
    const ok = !blacklisted && (available(fabCtx.systemId, fabCtx.mapId)
      || isVoidshipContext(fabCtx.systemId, fabCtx.mapId)
      || Boolean(fabCtx.mapId));
    els.forEach((el) => { el.hidden = !(ok && fabScope(el) === view); });
    if (!ok && state.open) close();
  }

  function hide() {
    const els = ensureFab();
    if (els) els.forEach((el) => { el.hidden = true; });
    fabCtx = { systemId: null, mapId: null, scope: "sector" };
    if (state.open) close();
  }

  window.KoronusStoryTree = {
    open, close, toggle, available, treeFor, sync, hide, setMode,
    // 星系入口：有树的地图列表 / 选择框
    mapTreeEntries, openSystemEntry, closeMapPicker, systemForMap,
    // 虚空舰（无星系）入口
    isVoidshipContext, openVoidshipEntry, closeVoidshipEntry,
    // 地图 ↔ 任务树（多对多）
    allTrees, treesForMap, openForMap, treeById, treesForNode,
    assignMapToTree, unassignMapFromTree, isMapOnTree,
    openAssignPicker, closeAssignPicker,
    // 改名 / 任务日志关联
    titleOf, renameTree, treeQuests, setTreeQuests, openRenameDialog, openQuestPicker,
    treesForQuest, openTreeById,
    // 页签：新建 / 删除
    createTreeForMap, deleteTreeById, addTabTree, removeTabTree, showTabMenu,
    // 给大地图的星系右键菜单用
    openForSystem, removeForSystem, hasCustom, importForSystem,
    // headless 里合成 contextmenu 会让 target 崩，留一条只读通路验证菜单逻辑
    _debugMenu: (x, y, nodeId) => showCtxMenu(x, y, nodeId),
    _debugExport: () => exportCurrent(),
    _debugPoints: () => JSON.parse(JSON.stringify(state.points || {})),
    _debugImport: (payload) => applyImportedTree(payload),
  };

  // 任务日志跳过来：index.html?storyTree=<treeId> 直接打开那棵树
  (function openFromQuery() {
    let id = "";
    try {
      id = new URLSearchParams(location.search).get("storyTree") || "";
    } catch { /* 忽略 */ }
    if (!id) return;
    const target = decodeURIComponent(id);
    // 首屏 app.js 会 hide() 一次，所以不只看“打开成功”，而要盯到面板稳定显示
    let tries = 0;
    let stable = 0;
    const tick = () => {
      const wrap = state.el && state.el.wrap;
      const openNow = state.open && wrap && !wrap.hidden;
      if (openNow) {
        stable += 1;
      } else {
        stable = 0;
        openTreeById(target);
      }
      tries += 1;
      if (stable >= 2 || tries >= 24) return;
      setTimeout(tick, 300);
    };
    if (document.readyState === "complete") setTimeout(tick, 400);
    else window.addEventListener("load", () => setTimeout(tick, 400));
  })();
})();
