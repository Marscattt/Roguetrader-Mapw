/* 剧情页编辑层：所有内容的手动编辑，改动单独存一层，不动自动生成的数据文件。
   数据补丁存在 localStorage（写回工程时随 text-overrides 的存档包一起落盘）。 */
(function () {
  "use strict";

  const KEY = "koronus-romance-edits-v1";
  const VERSION = 1;
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  const KINDS = ["join", "main", "step", "branch", "gate", "start", "settle",
    "out-normal", "out-true", "out-special", "out-marriage", "out-bad", "out-free",
    "out-hatred", "out-depend", "out-path"];
  const LINK_KINDS = ["main", "row", "spine", "cross", "fan", "trig", "dash", "wrap", "merge", "down"];
  const LANES = ["main", "romance", "end", "side"];
  const SIM_KEYS = [
    ["amour", "爱慕"], ["insult", "侮辱"], ["freedom", "自由"], ["hatred", "憎恨"], ["notme", "疏离"],
    ["mercy", "仁慈"], ["harsh", "严酷"], ["corruption", "腐化"], ["closeness", "亲近"], ["sleep", "亲密"],
  ];

  let STORE = readStore();
  let PRISTINE = {};
  let undoStack = [];
  let redoStack = [];
  let active = null;
  let tab = "card";
  let enabled = false;
  let panel = null;
  let statusTimer = null;
  let pending = null;
  let lastComp = null;

  /* ------------------------------------------------------------ 存档 */
  function readStore() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch { raw = null; }
    if (!raw && window.KORONUS_STORAGE_BUNDLE) {
      const b = window.KORONUS_STORAGE_BUNDLE[KEY];
      if (typeof b === "string") raw = b;
    }
    if (!raw) return { v: VERSION, by: {} };
    try {
      const data = JSON.parse(raw);
      if (data && typeof data === "object" && data.by) return data;
    } catch { /* 坏档就当没有 */ }
    return { v: VERSION, by: {} };
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(STORE)); } catch { /* 存不下也还能用 */ }
  }

  function comp() {
    return (window.KoronusRomance && window.KoronusRomance.companion) || "";
  }
  function data() {
    return (window.KoronusRomance && window.KoronusRomance.data) || null;
  }
  function patch() {
    const id = comp();
    if (!STORE.by[id]) STORE.by[id] = {};
    const p = STORE.by[id];
    if (!p.nodes) p.nodes = {};
    if (!p.choices) p.choices = {};
    return p;
  }
  function hasEdits() {
    return Object.keys(STORE.by[comp()] || {}).length > 0;
  }

  /* ------------------------------------------------------------ 补丁合并 */
  function applyPatch(d, p) {
    if (!d || !p) return d;
    if (p.meta) {
      Object.keys(p.meta).forEach((k) => {
        const v = p.meta[k];
        if (v && typeof v === "object" && !Array.isArray(v) && d.meta && d.meta[k] && typeof d.meta[k] === "object" && !Array.isArray(d.meta[k])) {
          d.meta[k] = Object.assign({}, d.meta[k], v);
        } else {
          d.meta[k] = clone(v);
        }
      });
    }
    if (p.addNodes) {
      p.addNodes.forEach((n) => {
        if (!(d.nodes || []).some((x) => x.id === n.id)) d.nodes.push(clone(n));
      });
    }
    if (p.nodes) {
      Object.keys(p.nodes).forEach((id) => {
        const n = (d.nodes || []).find((x) => x.id === id);
        if (n) Object.assign(n, clone(p.nodes[id]));
      });
    }
    if (p.delNodes) {
      d.nodes = (d.nodes || []).filter((n) => p.delNodes.indexOf(n.id) < 0);
      if (d.links) d.links = d.links.filter((l) => p.delNodes.indexOf(l[0]) < 0 && p.delNodes.indexOf(l[1]) < 0);
      if (d.endings && d.endings.nodes) d.endings.nodes = d.endings.nodes.filter((n) => p.delNodes.indexOf(n.id) < 0);
    }
    if (p.choices) {
      Object.keys(p.choices).forEach((id) => {
        const n = (d.nodes || []).find((x) => x.id === id);
        if (n) n.choices = clone(p.choices[id]);
      });
    }
    if (p.links) d.links = clone(p.links);
    if (p.bands) d.bands = clone(p.bands);
    if (p.keys) d.keys = clone(p.keys);
    if (p.counters) d.counters = clone(p.counters);
    if (p.glossary) d.glossary = clone(p.glossary);
    if (p.endNodes && d.endings) d.endings.nodes = clone(p.endNodes);
    if (p.epilogues) d.epilogues = clone(p.epilogues);
    return d;
  }

  function build() {
    const id = comp();
    if (!PRISTINE[id]) return data();
    const fresh = applyPatch(clone(PRISTINE[id]), STORE.by[id]);
    fresh.__editPrepared = true;
    return fresh;
  }

  /* ------------------------------------------------------------ 对外：数据接入 */
  function prepare(id, d) {
    if (!d || d.__editPrepared) return d;
    if (!PRISTINE[id]) PRISTINE[id] = clone(d);
    const fresh = applyPatch(clone(PRISTINE[id]), STORE.by[id]);
    fresh.__editPrepared = true;
    return fresh;
  }

  /* ------------------------------------------------------------ 改动与重绘 */
  function snapshot() {
    return JSON.stringify(STORE.by[comp()] || {});
  }
  function pushUndo() {
    undoStack.push(snapshot());
    if (undoStack.length > 80) undoStack.shift();
    redoStack.length = 0;
  }

  function flash(msg) {
    if (!panel) return;
    const s = panel.querySelector(".re-status");
    if (!s) return;
    s.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { s.textContent = ""; }, 2600);
  }

  function push() {
    persist();
    const next = build();
    if (window.KoronusRomance) window.KoronusRomance.refresh(next);
    if (window.KoronusText && window.KoronusText.syncProjectFile) window.KoronusText.syncProjectFile();
    updateHead();
  }

  function edit(label, fn) {
    pushUndo();
    fn(patch());
    push();
    flash(label || "已修改");
  }

  function undo() {
    if (!undoStack.length) return;
    redoStack.push(snapshot());
    STORE.by[comp()] = JSON.parse(undoStack.pop() || "{}");
    push();
    renderPanel();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(snapshot());
    STORE.by[comp()] = JSON.parse(redoStack.pop() || "{}");
    push();
    renderPanel();
  }

  /* ------------------------------------------------------------ 节点与选项读写 */
  function node(id) {
    return (data() && data().nodes || []).find((n) => n.id === id) || null;
  }
  function outLinks(id) {
    return (data() && data().links || []).filter((l) => l[0] === id);
  }

  function setNodeField(id, field, value) {
    edit("修改 " + field, function (p) {
      p.nodes[id] = p.nodes[id] || {};
      p.nodes[id][field] = value;
    });
  }

  function setChoice(id, idx, key, value) {
    const n = node(id);
    if (!n) return;
    const list = clone(n.choices || []);
    if (!list[idx]) return;
    list[idx][key] = value;
    edit("修改选项", function (p) { p.choices[id] = list; });
  }

  function setSim(id, idx, kind, key, value) {
    const n = node(id);
    if (!n) return;
    const list = clone(n.choices || []);
    const c = list[idx];
    if (!c) return;
    const sim = c.sim || (c.sim = {});
    if (kind === "add") {
      sim.add = sim.add || {};
      const num = Number(value);
      if (!num) delete sim.add[key];
      else sim.add[key] = num;
      if (!Object.keys(sim.add).length) delete sim.add;
    }
    if (kind === "set") {
      const arr = String(value || "").split(/[,，\s]+/).filter(Boolean);
      if (arr.length) sim.set = arr; else delete sim.set;
    }
    if (kind === "lock") {
      const arr = String(value || "").split(/[,，\s]+/).filter(Boolean);
      if (arr.length) sim.lock = arr; else delete sim.lock;
    }
    if (!Object.keys(sim).length) delete c.sim;
    edit("修改效果", function (p) { p.choices[id] = list; });
  }

  /* ------------------------------------------------------------ 面板骨架 */
  function buildPanel() {
    panel = document.createElement("aside");
    panel.className = "re-panel";
    panel.hidden = true;
    panel.innerHTML = `
      <header class="re-head">
        <div class="re-title"><b>剧情编辑</b><span class="re-comp"></span></div>
        <button type="button" class="re-x" data-act="close" title="关闭">×</button>
      </header>
      <div class="re-tabs">
        <button type="button" data-tab="card" class="active">卡片</button>
        <button type="button" data-tab="bands">章节</button>
        <button type="button" data-tab="meta">页面</button>
        <button type="button" data-tab="glossary">词表</button>
        <button type="button" data-tab="endings">结局</button>
      </div>
      <div class="re-bar">
        <button type="button" data-act="new">+ 新卡</button>
        <button type="button" data-act="undo" title="Ctrl+Z">撤销</button>
        <button type="button" data-act="redo" title="Ctrl+Y">重做</button>
        <button type="button" data-act="check">校验</button>
        <button type="button" data-act="diff">改动</button>
        <button type="button" data-act="export">导出</button>
        <button type="button" data-act="import">导入</button>
        <button type="button" data-act="reset" class="danger">重置</button>
      </div>
      <div class="re-body"></div>
      <div class="re-foot"><span class="re-status"></span><span class="re-hint">改动即时存本机；写回工程用顶栏 ✎ 的“绑定项目文件”</span></div>`;
    document.body.appendChild(panel);
    panel.addEventListener("click", onPanelClick);
    panel.addEventListener("change", onPanelChange);
    panel.addEventListener("input", onPanelInput);
  }

  function updateHead() {
    if (!panel) return;
    const c = panel.querySelector(".re-comp");
    if (c) c.textContent = comp() ? "· " + comp() + (hasEdits() ? " · 有改动" : "") : "";
  }

  function open() {
    if (!panel) buildPanel();
    enabled = true;
    panel.hidden = false;
    document.body.classList.add("re-on");
    const btn = document.getElementById("storyEditBtn");
    if (btn) btn.classList.add("active");
    if (!active) {
      const s = window.KoronusRomance && window.KoronusRomance.state && window.KoronusRomance.state.selected;
      if (s) active = s;
    }
    updateHead();
    renderPanel();
    window.dispatchEvent(new CustomEvent("koronus:editor", { detail: { open: true } }));
  }

  function close() {
    enabled = false;
    if (panel) panel.hidden = true;
    document.body.classList.remove("re-on");
    const btn = document.getElementById("storyEditBtn");
    if (btn) btn.classList.remove("active");
    window.dispatchEvent(new CustomEvent("koronus:editor", { detail: { open: false } }));
  }

  function toggle() {
    if (enabled) close(); else open();
  }

  /* ------------------------------------------------------------ 渲染面板 */
  function renderPanel() {
    if (!panel || !enabled) return;
    /* 换角色后清掉旧目标：两个角色可能有同名卡号，留着会改错卡 */
    const cur = comp();
    if (cur !== lastComp) {
      if (lastComp !== null) active = null;
      lastComp = cur;
    }
    if (active && !node(active)) active = null;
    panel.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    const body = panel.querySelector(".re-body");
    body.innerHTML = "";
    if (!data()) { body.innerHTML = `<div class="re-empty">数据还没加载完。</div>`; return; }
    if (tab === "card") body.appendChild(cardTab());
    if (tab === "bands") body.appendChild(bandsTab());
    if (tab === "meta") body.appendChild(metaTab());
    if (tab === "glossary") body.appendChild(glossaryTab());
    if (tab === "endings") body.appendChild(endingsTab());
    updateHead();
  }

  function h(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function field(label, input) {
    const row = h("label", "re-field");
    row.appendChild(h("span", "re-label", label));
    row.appendChild(input);
    return row;
  }
  function textInput(value, attrs) {
    const i = document.createElement("input");
    i.type = "text";
    i.value = value == null ? "" : value;
    Object.keys(attrs || {}).forEach((k) => i.setAttribute("data-" + k, attrs[k]));
    return i;
  }
  function textArea(value, attrs, rows) {
    const i = document.createElement("textarea");
    i.rows = rows || 3;
    i.value = value == null ? "" : value;
    Object.keys(attrs || {}).forEach((k) => i.setAttribute("data-" + k, attrs[k]));
    return i;
  }
  function select(value, options, attrs) {
    const s = document.createElement("select");
    options.forEach(([v, label]) => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = label || v;
      if (String(value) === String(v)) o.selected = true;
      s.appendChild(o);
    });
    Object.keys(attrs || {}).forEach((k) => s.setAttribute("data-" + k, attrs[k]));
    return s;
  }
  function btn(label, act, attrs) {
    const b = h("button", "re-mini", label);
    b.type = "button";
    b.dataset.act = act;
    Object.keys(attrs || {}).forEach((k) => b.setAttribute("data-" + k, attrs[k]));
    return b;
  }

  function cardTab() {
    const box = h("div");
    const n = active ? node(active) : null;
    if (!n) {
      box.appendChild(h("div", "re-empty", active
        ? "这张卡在当前视图的数据里找不到（可能属于结局页）。切到“结局”页签改结局卡，或点“流程”里的卡。"
        : "在画布上点一张卡开始编辑，或点上方“+ 新卡”。"));
      return box;
    }
    const bands = data().bands || data().stages || [];
    box.appendChild(h("div", "re-cap", "卡片 " + n.id));

    box.appendChild(field("标题", textInput(n.title, { nf: "title" })));
    box.appendChild(field("短名（画布上）", textInput(n.short || n.title, { nf: "short" })));
    box.appendChild(field("时间", textInput(n.when, { nf: "when" })));
    box.appendChild(field("地点", textInput(n.where, { nf: "where" })));
    const line1 = h("div", "re-row2");
    line1.appendChild(field("章节", select(n.stage, bands.map((b) => [b.id, b.name]), { nf: "stage" })));
    line1.appendChild(field("类型", select(n.kind, KINDS.map((k) => [k, k]), { nf: "kind" })));
    box.appendChild(line1);
    const line2 = h("div", "re-row2");
    line2.appendChild(field("泳道", select(n.lane, LANES.map((k) => [k, k]), { nf: "lane" })));
    line2.appendChild(field("侧", select(n.side, [["L", "左"], ["R", "右"]], { nf: "side" })));
    box.appendChild(line2);
    box.appendChild(field("条件（每行一条）", textArea((n.cond || []).join("\n"), { nf: "cond" }, 2)));
    box.appendChild(field("任务目标（每行一条）", textArea((n.quests || []).join("\n"), { nf: "quests" }, 2)));
    box.appendChild(field("标签（逗号分隔）", textInput((n.tags || []).join("，"), { nf: "tags" })));
    box.appendChild(field("来源", textInput(n.source, { nf: "source" })));
    box.appendChild(field("摘要", textArea(n.summary, { nf: "summary" }, 4)));
    box.appendChild(field("备注（右栏补充说明）", textArea(n.gate, { nf: "gate" }, 2)));

    box.appendChild(h("div", "re-sep", "更多字段"));
    box.appendChild(field("全文标题（悬停/详情）", textInput(n.titleFull || "", { nf: "titleFull" })));
    box.appendChild(field("原文引用", textArea(n.quote || "", { nf: "quote" }, 2)));
    box.appendChild(field("补注 note", textArea(n.note || "", { nf: "note" }, 2)));
    box.appendChild(field("前置要求（每行一条）", textArea((n.requires || []).join("\n"), { nf: "requires" }, 2)));
    box.appendChild(field("分组 group", textInput(n.group || "", { nf: "group" })));
    const flags = h("div", "re-row2");
    [["condAll", "条件全部满足"], ["multi", "多选卡"]].forEach(([k, label]) => {
      const wrap = h("label", "re-field");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(n[k]);
      cb.setAttribute("data-cb", k);
      const cap = h("span", "re-label", label);
      cap.style.cssText = "display:flex;align-items:center;gap:5px";
      cap.insertBefore(cb, cap.firstChild);
      wrap.appendChild(cap);
      flags.appendChild(wrap);
    });
    box.appendChild(flags);
    const x = n.xref || {};
    box.appendChild(h("div", "re-sep", "跳转 xref"));
    const xr1 = h("div", "re-row2");
    xr1.appendChild(field("队友 id", textInput(x.comp || "", { xf: "comp" })));
    xr1.appendChild(field("卡 id", textInput(x.node || "", { xf: "node" })));
    box.appendChild(xr1);
    const xr2 = h("div", "re-row2");
    xr2.appendChild(field("按钮字", textInput(x.label || "", { xf: "label" })));
    xr2.appendChild(field("外链 href", textInput(x.href || "", { xf: "href" })));
    box.appendChild(xr2);

    if (n.variants && n.variants.length) {
      box.appendChild(h("div", "re-sep", "命运变体（按条件显示的正文）"));
      n.variants.forEach((v, i) => {
        const one = h("div", "re-gloss");
        one.appendChild(h("div", "re-nid", (v.code || "") + (v.if ? "  ·  " + JSON.stringify(v.if) : "")));
        one.appendChild(field("名称", textInput(v.name || "", { vi: i, vf: "name" })));
        one.appendChild(field("条件说明", textArea(v.cond || "", { vi: i, vf: "cond" }, 2)));
        one.appendChild(field("正文", textArea(v.text || "", { vi: i, vf: "text" }, 3)));
        box.appendChild(one);
      });
    }

    box.appendChild(h("div", "re-sep", "选项"));
    const list = n.choices || [];
    if (!list.length) box.appendChild(h("div", "re-empty", "这张卡没有选项。"));
    list.forEach((c, i) => box.appendChild(choiceBlock(n, c, i)));
    const add = h("button", "re-add", "＋ 添加一行选项");
    add.type = "button";
    add.dataset.act = "choice-add";
    box.appendChild(add);

    box.appendChild(h("div", "re-sep", "出线"));
    outLinks(n.id).forEach((l) => box.appendChild(linkBlock(l)));
    const addL = h("button", "re-add", "＋ 添加一条出线");
    addL.type = "button";
    addL.dataset.act = "link-add";
    box.appendChild(addL);

    const del = h("button", "re-del-node", "删除这张卡（连同它的连线）");
    del.type = "button";
    del.dataset.act = "node-del";
    box.appendChild(del);
    return box;
  }

  function choiceBlock(n, c, i) {
    const wrap = h("div", "re-choice");
    const head = h("div", "re-ch-head");
    head.appendChild(h("b", "re-idx", String(i + 1)));
    head.appendChild(select(c.type || "neutral", [["good", "好"], ["neutral", "中"], ["bad", "坏"]], { ci: i, cf: "type" }));
    head.appendChild(textInput(c.group || "", { ci: i, cf: "group", ph: "属于第几问" }));
    head.appendChild(textInput(c.count || "", { ci: i, cf: "count", ph: "行尾小字" }));
    wrap.appendChild(head);
    wrap.appendChild(textArea(c.text || "", { ci: i, cf: "text" }, 2));

    const eff = h("div", "re-eff");
    const add = (c.sim && c.sim.add) || {};
    SIM_KEYS.forEach(([k, label]) => {
      const cell = h("label", "re-num");
      cell.appendChild(h("span", null, label));
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "1";
      inp.value = add[k] == null ? "" : add[k];
      inp.setAttribute("data-ci", i);
      inp.setAttribute("data-add", k);
      cell.appendChild(inp);
      eff.appendChild(cell);
    });
    wrap.appendChild(eff);

    const flags = h("div", "re-row2");
    flags.appendChild(field("开关（逗号分隔）", textInput(((c.sim && c.sim.set) || []).join("，"), { ci: i, cf: "set" })));
    flags.appendChild(field("锁定（逗号分隔）", textInput(((c.sim && c.sim.lock) || []).join("，"), { ci: i, cf: "lock" })));
    wrap.appendChild(flags);

    const nav = h("div", "re-ch-nav");
    const ids = (data().nodes || []).map((x) => [x.id, (x.short || x.title || x.id).slice(0, 18)]);
    ids.unshift(["", "（不指定去向）"]);
    nav.appendChild(field("这一句通向", select(c.to || "", ids, { ci: i, cf: "to" })));
    nav.appendChild(btn("↑", "choice-up", { ci: i }));
    nav.appendChild(btn("↓", "choice-down", { ci: i }));
    nav.appendChild(btn("删除", "choice-del", { ci: i }));
    wrap.appendChild(nav);
    return wrap;
  }

  function linkBlock(l) {
    const wrap = h("div", "re-link");
    const ids = (data().nodes || []).map((x) => [x.id, (x.short || x.title || x.id).slice(0, 16)]);
    const row = h("div", "re-link-row");
    row.appendChild(select(l[1], ids, { li: l[0] + "|" + l[1], lf: "to" }));
    row.appendChild(select(l[2], LINK_KINDS.map((k) => [k, k]), { li: l[0] + "|" + l[1], lf: "kind" }));
    row.appendChild(btn("删", "link-del", { lb: l[0] + "|" + l[1] }));
    wrap.appendChild(row);
    wrap.appendChild(textInput(l[3] || "", { li: l[0] + "|" + l[1], lf: "label", ph: "线上的字" }));
    return wrap;
  }

  function bandsTab() {
    const box = h("div");
    const bands = clone((data().bands || []));
    if (!bands.length) { box.appendChild(h("div", "re-empty", "这套数据没有章节带。")); return box; }
    box.appendChild(h("div", "re-cap", "章节带 " + bands.length + " 段"));
    bands.forEach((b, i) => {
      const card = h("div", "re-band");
      card.appendChild(field("名称", textInput(b.name, { bi: i, bf: "name" })));
      card.appendChild(field("副标题", textInput(b.sub || "", { bi: i, bf: "sub" })));
      card.appendChild(field("说明", textArea(b.note || "", { bi: i, bf: "note" }, 2)));
      const row = h("div", "re-row2");
      row.appendChild(field("上边界 y", textInput(b.y, { bi: i, bf: "y" })));
      row.appendChild(field("高度 h", textInput(b.h, { bi: i, bf: "h" })));
      card.appendChild(row);
      box.appendChild(card);
    });
    const add = h("button", "re-add", "＋ 添加章节");
    add.type = "button";
    add.dataset.act = "band-add";
    box.appendChild(add);
    return box;
  }

  function metaTab() {
    const box = h("div");
    const m = data().meta || {};
    const t = m.title || {};
    const sub = m.subtitle || {};
    box.appendChild(h("div", "re-cap", "页面文字"));
    box.appendChild(field("大标题", textInput(t.zh || "", { mf: "title.zh" })));
    box.appendChild(field("副标题", textInput(sub.zh || "", { mf: "subtitle.zh" })));
    box.appendChild(field("读图说明（右栏大段）", textArea(m.note || "", { mf: "note" }, 5)));
    const row = h("div", "re-row2");
    row.appendChild(field("轴留白", textInput(m.axisGutter == null ? "" : m.axisGutter, { mf: "axisGutter" })));
    row.appendChild(field("直角布线", select(m.orthoLinks ? "1" : "0", [["1", "是"], ["0", "否"]], { mf: "orthoLinks" })));
    box.appendChild(row);
    box.appendChild(h("div", "re-sep", "结局柱标题"));
    (m.endPoles || []).forEach((p, i) => {
      const one = h("div", "re-band");
      one.appendChild(field("标题", textInput(p.title || "", { pi: i, pf: "title" })));
      one.appendChild(field("条件", textInput(p.cond || "", { pi: i, pf: "cond" })));
      const r2 = h("div", "re-row2");
      r2.appendChild(field("x", textInput(p.x, { pi: i, pf: "x" })));
      r2.appendChild(field("y", textInput(p.y, { pi: i, pf: "y" })));
      one.appendChild(r2);
      box.appendChild(one);
    });
    return box;
  }

  function glossaryTab() {
    const box = h("div");
    box.appendChild(h("div", "re-cap", "名词表 " + ((data().glossary || []).length) + " 条"));
    (data().glossary || []).forEach((g, i) => {
      const one = h("div", "re-gloss");
      const r1 = h("div", "re-row2");
      r1.appendChild(field("内部标识", textInput(g.code, { gi: i, gf: "code" })));
      r1.appendChild(field("中文名", textInput(g.cn, { gi: i, gf: "cn" })));
      one.appendChild(r1);
      one.appendChild(field("作用", textArea(g.role || "", { gi: i, gf: "role" }, 2)));
      one.appendChild(field("章节", textInput(g.where || "", { gi: i, gf: "where" })));
      box.appendChild(one);
    });

    box.appendChild(h("div", "re-sep", "计数器"));
    (data().counters || []).forEach((c, i) => {
      const one = h("div", "re-gloss");
      const r1 = h("div", "re-row2");
      r1.appendChild(field("名称", textInput(c.name, { ki: i, kf: "name" })));
      r1.appendChild(field("代码", textInput(c.code, { ki: i, kf: "code" })));
      one.appendChild(r1);
      one.appendChild(field("数值 / 变动", textInput(c.count || "", { ki: i, kf: "count" })));
      one.appendChild(field("说明", textArea(c.note || "", { ki: i, kf: "note" }, 2)));
      box.appendChild(one);
    });

    box.appendChild(h("div", "re-sep", "钥匙 / 分组"));
    (data().keys || []).forEach((k, i) => {
      const one = h("div", "re-gloss");
      const r1 = h("div", "re-row2");
      r1.appendChild(field("名称", textInput(k.name, { yi: i, yf: "name" })));
      r1.appendChild(field("代码", textInput(k.code, { yi: i, yf: "code" })));
      one.appendChild(r1);
      one.appendChild(field("条件", textArea(k.desc || "", { yi: i, yf: "desc" }, 2)));
      one.appendChild(field("来源", textInput(k.source || "", { yi: i, yf: "source" })));
      box.appendChild(one);
    });
    return box;
  }

  function endingsTab() {
    const box = h("div");
    const ends = (data().endings && data().endings.nodes) || [];
    box.appendChild(h("div", "re-cap", "结局卡 " + ends.length + " 张"));
    ends.forEach((n, i) => {
      const one = h("div", "re-band");
      one.appendChild(h("div", "re-nid", n.id));
      one.appendChild(field("标题", textInput(n.title, { ei: i, ef: "title" })));
      one.appendChild(field("短名", textInput(n.short || "", { ei: i, ef: "short" })));
      one.appendChild(field("判定条件", textArea((n.cond || []).join("\n"), { ei: i, ef: "cond" }, 2)));
      one.appendChild(field("时间", textInput(n.when || "", { ei: i, ef: "when" })));
      one.appendChild(field("地点", textInput(n.where || "", { ei: i, ef: "where" })));
      one.appendChild(field("正文", textArea(n.summary || "", { ei: i, ef: "summary" }, 4)));
      box.appendChild(one);
    });

    box.appendChild(h("div", "re-sep", "尾声正文"));
    const eps = data().epilogues || {};
    Object.keys(eps).forEach((page) => {
      box.appendChild(h("div", "re-nid", page));
      (eps[page] || []).forEach((e, i) => {
        const one = h("div", "re-gloss");
        one.appendChild(field("标题", textInput(e.label || "", { ep: page, ei: i, pef: "label" })));
        one.appendChild(field("正文", textArea(e.text || "", { ep: page, ei: i, pef: "text" }, 3)));
        box.appendChild(one);
      });
    });
    return box;
  }

  /* ------------------------------------------------------------ 事件 */
  function onPanelClick(e) {
    const b = e.target.closest("button[data-act]");
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) { tab = tabBtn.dataset.tab; renderPanel(); return; }
    if (!b) return;
    const act = b.dataset.act;
    if (act === "close") { close(); return; }
    if (act === "new") { createNode(); return; }
    if (act === "undo") { undo(); return; }
    if (act === "redo") { redo(); return; }
    if (act === "check") { showCheck(); return; }
    if (act === "diff") { showDiff(); return; }
    if (act === "export") { exportEdits(); return; }
    if (act === "import") { importEdits(); return; }
    if (act === "reset") { resetComp(); return; }
    if (act === "choice-add") { addChoice(); return; }
    if (act === "choice-del") { delChoice(+b.dataset.ci); return; }
    if (act === "choice-up") { moveChoice(+b.dataset.ci, -1); return; }
    if (act === "choice-down") { moveChoice(+b.dataset.ci, 1); return; }
    if (act === "link-add") { addLink(); return; }
    if (act === "link-del") { delLink(b.dataset.lb); return; }
    if (act === "node-del") { delNode(); return; }
    if (act === "band-add") { addBand(); return; }
    if (act === "pole-add") { /* reserved */ return; }
  }

  function onPanelChange(e) {
    const t = e.target;
    if (t.dataset.nf) { commitNodeField(t.dataset.nf, t.value); return; }
    if (t.dataset.ci != null && t.dataset.cf) {
      if (t.dataset.cf === "to") { setChoice(active, +t.dataset.ci, "to", t.value || undefined); return; }
      setChoice(active, +t.dataset.ci, t.dataset.cf, t.value);
      return;
    }
    if (t.dataset.li && t.dataset.lf) { commitLink(t.dataset.li, t.dataset.lf, t.value); return; }
    if (t.dataset.mf) { commitMeta(t.dataset.mf, t.value, t.tagName === "SELECT"); return; }
    if (t.dataset.bi != null) { commitBand(+t.dataset.bi, t.dataset.bf, t.value); return; }
    if (t.dataset.gi != null) { commitList("glossary", +t.dataset.gi, t.dataset.gf, t.value); return; }
    if (t.dataset.ki != null) { commitList("counters", +t.dataset.ki, t.dataset.kf, t.value); return; }
    if (t.dataset.yi != null) { commitList("keys", +t.dataset.yi, t.dataset.yf, t.value); return; }
    if (t.dataset.pi != null) { commitPole(+t.dataset.pi, t.dataset.pf, t.value); return; }
    if (t.dataset.cb) { commitCheck(t.dataset.cb, t.checked); return; }
    if (t.dataset.xf) { commitXref(t.dataset.xf, t.value); return; }
    if (t.dataset.vi != null && t.dataset.vf) { commitVariant(+t.dataset.vi, t.dataset.vf, t.value); return; }
    if (t.dataset.ei != null && t.dataset.ef) { commitEndNode(+t.dataset.ei, t.dataset.ef, t.value); return; }
    if (t.dataset.pef && t.dataset.ep) { commitEpilogue(t.dataset.ep, +t.dataset.ei, t.dataset.pef, t.value); return; }
  }

  function onPanelInput(e) {
    const t = e.target;
    if (t.type === "number" && t.dataset.add) {
      clearTimeout(pending);
      const ci = +t.dataset.ci, key = t.dataset.add, val = t.value;
      pending = setTimeout(() => setSim(active, ci, "add", key, val), 400);
      return;
    }
    if (t.tagName === "TEXTAREA" && (t.dataset.nf || t.dataset.cf || t.dataset.mf)) {
      clearTimeout(pending);
      const copy = { ds: Object.assign({}, t.dataset), value: t.value };
      pending = setTimeout(() => {
        if (copy.ds.nf) commitNodeFieldSilent(copy.ds.nf, copy.value);
        else if (copy.ds.cf && copy.ds.cf !== "to") setChoiceSilent(active, +copy.ds.ci, copy.ds.cf, copy.value);
        else if (copy.ds.mf) commitMetaSilent(copy.ds.mf, copy.value);
      }, 450);
    }
  }

  /* 输入类：打字时不重绘面板，只重绘画布 */
  function normalizeField(field, value) {
    if (field === "cond" || field === "quests" || field === "requires") {
      return String(value).split(/\n+/).map((s) => s.trim()).filter(Boolean);
    }
    if (field === "tags") return String(value).split(/[,，]+/).map((s) => s.trim()).filter(Boolean);
    return value;
  }

  function commitNodeFieldSilent(field, value) {
    pushUndo();
    patch().nodes[active] = patch().nodes[active] || {};
    patch().nodes[active][field] = normalizeField(field, value);
    push();
  }
  function setChoiceSilent(id, idx, key, value) {
    const n = node(id);
    if (!n) return;
    pushUndo();
    const list = clone(n.choices || []);
    list[idx][key] = value;
    patch().choices[id] = list;
    push();
  }

  function commitNodeField(field, value) {
    setNodeField(active, field, normalizeField(field, value));
  }

  function commitCheck(field, value) {
    setNodeField(active, field, Boolean(value));
  }

  function commitVariant(i, field, value) {
    const n = node(active);
    if (!n || !n.variants) return;
    const list = clone(n.variants);
    list[i][field] = value;
    setNodeField(active, "variants", list);
  }

  function commitXref(field, value) {
    const n = node(active);
    if (!n) return;
    const x = Object.assign({}, n.xref || {});
    x[field] = value;
    const keep = ["comp", "node", "label", "href"].filter((k) => String(x[k] || "").trim());
    setNodeField(active, "xref", keep.length ? x : null);
  }

  function commitLink(key, field, value) {
    const [a, b] = key.split("|");
    const links = clone(data().links || []);
    const idx = links.findIndex((l) => l[0] === a && l[1] === b);
    if (idx < 0) return;
    if (field === "to") links[idx][1] = value;
    if (field === "kind") links[idx][2] = value;
    if (field === "label") links[idx][3] = value;
    edit("修改连线", (p) => { p.links = links; });
    renderPanel();
  }

  function commitMeta(path, value, isSelect) {
    const parts = path.split(".");
    edit("修改页面字段", function (p) {
      p.meta = p.meta || {};
      if (parts.length === 2) {
        p.meta[parts[0]] = p.meta[parts[0]] || {};
        p.meta[parts[0]][parts[1]] = value;
      } else if (path === "axisGutter") {
        p.meta.axisGutter = Number(value) || 0;
      } else if (path === "orthoLinks") {
        p.meta.orthoLinks = String(value) === "1";
      } else {
        p.meta[path] = value;
      }
    });
  }

  function commitBand(i, field, value) {
    const bands = clone(data().bands || []);
    bands[i][field] = field === "y" || field === "h" ? Number(value) || 0 : value;
    edit("修改章节", (p) => { p.bands = bands; });
  }

  function commitList(which, i, field, value) {
    const list = clone(data()[which] || []);
    list[i][field] = value;
    edit("修改词表", (p) => { p[which] = list; });
  }

  function commitEndNode(i, field, value) {
    const list = clone((data().endings && data().endings.nodes) || []);
    list[i][field] = field === "cond" ? String(value).split(/\n+/).filter(Boolean) : value;
    edit("修改结局卡", (p) => { p.endNodes = list; });
  }

  function commitPole(i, field, value) {
    edit("修改结局柱", function (p) {
      const list = clone((data().meta && data().meta.endPoles) || []);
      list[i][field] = field === "x" || field === "y" ? Number(value) || 0 : value;
      p.meta = p.meta || {};
      p.meta.endPoles = list;
    });
  }

  function commitEpilogue(page, i, field, value) {
    const eps = clone(data().epilogues || {});
    eps[page][i][field] = value;
    edit("修改尾声", (p) => { p.epilogues = eps; });
  }

  /* ------------------------------------------------------------ 结构操作 */
  function addChoice() {
    const n = node(active);
    if (!n) return;
    pushUndo();
    const list = clone(n.choices || []);
    list.push({ text: "", type: "neutral", count: "", sim: {} });
    patch().choices[active] = list;
    push();
    renderPanel();
  }
  function delChoice(i) {
    const n = node(active);
    if (!n) return;
    pushUndo();
    const list = clone(n.choices || []);
    list.splice(i, 1);
    patch().choices[active] = list;
    push();
    renderPanel();
  }
  function moveChoice(i, dir) {
    const n = node(active);
    if (!n) return;
    const j = i + dir;
    const list = clone(n.choices || []);
    if (j < 0 || j >= list.length) return;
    const tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    edit("调整选项顺序", (p) => { p.choices[active] = list; });
    renderPanel();
  }

  function addLink(targetId, linkKind, linkLabel) {
    if (!active) return false;
    const tid = targetId || ((data().nodes || []).find((x) => x.id !== active) || {}).id;
    if (!tid || tid === active) return false;
    const links = clone(data().links || []);
    if (links.some((l) => l[0] === active && l[1] === tid)) return false;
    links.push([active, tid, linkKind || "row", linkLabel || ""]);
    edit("新增连线", (p) => { p.links = links; });
    renderPanel();
    return true;
  }
  function delLink(key, bArg) {
    let a, b;
    if (bArg !== undefined) { a = key; b = bArg; }
    else { [a, b] = String(key).split("|"); }
    const links = clone(data().links || []).filter((l) => !(l[0] === a && l[1] === b));
    edit("删除连线", (p) => { p.links = links; });
    renderPanel();
  }
  function addLinkBetween(a, b, linkKind, linkLabel) {
    const old = active;
    active = a;
    const ok = addLink(b, linkKind, linkLabel);
    if (!ok) active = old;
    return ok;
  }
  function deleteLinkBetween(a, b) {
    delLink(a, b);
  }

  function createNode(opts) {
    opts = opts || {};
    const id = "x_" + Math.random().toString(36).slice(2, 7);
    const nodes = (data().nodes || []);
    const bands = data().bands || data().stages || [];
    const maxX = nodes.reduce((m, n) => Math.max(m, n.x + 196), 0);
    const ref = active ? node(active) : null;
    const nx = Number.isFinite(opts.x) ? Math.round(opts.x) : Math.round(maxX + 40);
    const ny = Number.isFinite(opts.y) ? Math.round(opts.y) : (ref ? ref.y : 0);
    const band = bands.find((b) => ny >= (b.y || 0) && ny < (b.y || 0) + (b.h || 260)) || bands[0] || null;
    const fresh = {
      id,
      stage: (band && band.id) || (ref && ref.stage) || "",
      chapter: (band && band.name) || (ref && ref.chapter) || "",
      kind: "step",
      lane: (ref && ref.lane) || "main",
      side: "L",
      x: nx,
      y: ny,
      title: "新卡片",
      short: "新卡片",
      summary: "",
      when: "",
      where: "",
      source: "",
      cond: [],
      tags: [],
      quests: [],
      choices: [],
      gate: "",
    };
    pushUndo();
    const p = patch();
    p.addNodes = p.addNodes || [];
    p.addNodes.push(fresh);
    if (p.nodes) delete p.nodes[id];
    active = id;
    push();
    if (window.KoronusRomance) window.KoronusRomance.select(id);
    renderPanel();
    return id;
  }
  function createNodeAt(x, y) { return createNode({ x, y }); }

  function deleteNodeById(id) {
    if (!id || !node(id)) return false;
    pushUndo();
    const p = patch();
    p.delNodes = (p.delNodes || []).concat(id);
    if (p.addNodes) p.addNodes = p.addNodes.filter((n) => n.id !== id);
    if (p.choices) delete p.choices[id];
    if (p.nodes) delete p.nodes[id];
    if (data().links) {
      p.links = data().links.filter((l) => l[0] !== id && l[1] !== id).map((l) => l.slice());
    }
    if (active === id) active = null;
    push();
    renderPanel();
    return true;
  }

  function delNode() {
    if (!active) return;
    if (!window.confirm("删除这张卡？它的出线和入线会一起删掉，可撤销。")) return;
    deleteNodeById(active);
  }

  function selectNode(id) {
    if (!id || !node(id)) return false;
    active = id;
    renderPanel();
    if (window.KoronusRomance) window.KoronusRomance.select(id);
    return true;
  }

  function focusNode(id) {
    if (!id || !node(id)) return false;
    active = id;
    tab = "card";
    renderPanel();
    if (window.KoronusRomance) window.KoronusRomance.select(id);
    return true;
  }

  function setNodeColor(id, color) {
    if (!node(id)) return false;
    edit("框体改色", (p) => {
      p.nodes = p.nodes || {};
      p.nodes[id] = Object.assign({}, p.nodes[id], { color: color || "" });
    });
    renderPanel();
    return true;
  }

  function setLinkMeta(a, b, meta) {
    const links = clone(data().links || []);
    const l = links.find((x) => x[0] === a && x[1] === b);
    if (!l) return false;
    const old = (l[4] && typeof l[4] === "object") ? l[4] : {};
    const next = Object.assign({}, old, meta || {});
    Object.keys(next).forEach((k) => { if (next[k] == null) delete next[k]; });
    if (Object.keys(next).length) l[4] = next;
    else if (l.length > 4) l.splice(4, 1);
    edit("连线属性", (p) => { p.links = links; });
    renderPanel();
    return true;
  }

  function updateLink(a, b, fields) {
    const links = clone(data().links || []);
    const l = links.find((x) => x[0] === a && x[1] === b);
    if (!l) return false;
    if (fields.kind) l[2] = fields.kind;
    if (typeof fields.label === "string") l[3] = fields.label;
    edit("编辑连线", (p) => { p.links = links; });
    renderPanel();
    return true;
  }

  function addBand() {
    const bands = clone(data().bands || []);
    const maxY = bands.reduce((m, b) => Math.max(m, (b.y || 0) + (b.h || 0)), 0);
    bands.push({ id: "b_" + Math.random().toString(36).slice(2, 6), name: "新章节", sub: "", note: "", y: maxY + 20, h: 220 });
    edit("新增章节", (p) => { p.bands = bands; });
    renderPanel();
  }

  /* ------------------------------------------------------------ 校验 / 差异 / 导入导出 */
  function issues() {
    const d = data();
    const out = [];
    const ids = new Set();
    (d.nodes || []).forEach((n) => {
      if (!n.id) out.push("有卡片缺 id");
      if (ids.has(n.id)) out.push("重复卡号：" + n.id);
      ids.add(n.id);
      if (!String(n.title || "").trim() && !String(n.short || "").trim()) out.push("空标题：" + n.id);
      if (n.stage && (d.bands || d.stages || []).length && !(d.bands || d.stages).some((b) => b.id === n.stage)) {
        out.push("章节不存在：" + n.id + " → " + n.stage);
      }
      (n.choices || []).forEach((c, i) => {
        if (c.to && !ids.has(c.to) && !(d.nodes || []).some((x) => x.id === c.to)) out.push("选项去向不存在：" + n.id + " 第" + (i + 1) + "句");
      });
    });
    (d.links || []).forEach((l) => {
      if (!ids.has(l[0])) out.push("连线起点不存在：" + l[0]);
      if (!ids.has(l[1])) out.push("连线终点不存在：" + l[1]);
    });
    return out.slice(0, 40);
  }

  function showCheck() {
    const list = issues();
    renderPanel();
    const body = panel.querySelector(".re-body");
    const card = h("div", "re-pop");
    card.appendChild(h("b", null, list.length ? "发现 " + list.length + " 处问题" : "没有发现问题"));
    list.forEach((x) => card.appendChild(h("div", "re-issue", "· " + x)));
    const close2 = h("button", "re-mini", "关闭");
    close2.type = "button";
    close2.dataset.act = "close-pop";
    close2.addEventListener("click", () => card.remove());
    card.appendChild(close2);
    body.prepend(card);
  }

  function diffText() {
    const p = STORE.by[comp()];
    if (!p) return ["没有任何改动。"];
    const rows = [];
    if (p.meta) rows.push("页面字段：" + Object.keys(p.meta).join("、"));
    if (p.nodes) rows.push("卡片字段：" + Object.keys(p.nodes).map((id) => id + "(" + Object.keys(p.nodes[id]).join("/") + ")").join("、"));
    if (p.choices) rows.push("选项：" + Object.keys(p.choices).map((id) => id + " " + p.choices[id].length + " 行").join("、"));
    if (p.addNodes) rows.push("新增卡片：" + p.addNodes.map((n) => n.id).join("、"));
    if (p.delNodes) rows.push("删除卡片：" + p.delNodes.join("、"));
    if (p.links) rows.push("连线改写：" + p.links.length + " 条");
    if (p.bands) rows.push("章节带：" + p.bands.length + " 段");
    if (p.glossary) rows.push("词表：" + p.glossary.length + " 条");
    if (p.counters) rows.push("计数器：" + p.counters.length + " 条");
    if (p.keys) rows.push("钥匙：" + p.keys.length + " 条");
    if (p.endNodes) rows.push("结局卡：" + p.endNodes.length + " 张");
    if (p.epilogues) rows.push("尾声：" + Object.keys(p.epilogues).length + " 页");
    return rows;
  }

  function showDiff() {
    renderPanel();
    const body = panel.querySelector(".re-body");
    const card = h("div", "re-pop");
    card.appendChild(h("b", null, "这次改了哪些"));
    diffText().forEach((x) => card.appendChild(h("div", "re-issue", "· " + x)));
    const close2 = h("button", "re-mini", "关闭");
    close2.type = "button";
    close2.addEventListener("click", () => card.remove());
    card.appendChild(close2);
    body.prepend(card);
  }

  function exportEdits() {
    const payload = JSON.stringify({ v: VERSION, exported: new Date().toISOString(), by: STORE.by }, null, 2);
    const a = document.createElement("a");
    a.href = "data:application/json;charset=utf-8," + encodeURIComponent(payload);
    a.download = "romance-edits-" + (comp() || "all") + ".json";
    a.click();
    flash("已导出改动");
  }

  function importEdits() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,application/json";
    inp.addEventListener("change", () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const obj = JSON.parse(String(r.result || "{}"));
          if (!obj || typeof obj !== "object" || !obj.by) throw new Error("格式不对");
          if (!window.confirm("导入会覆盖本机的改动层，继续？")) return;
          pushUndo();
          STORE = { v: VERSION, by: obj.by };
          persist();
          push();
          renderPanel();
          flash("已导入");
        } catch (err) {
          flash("导入失败：" + (err.message || err));
        }
      };
      r.readAsText(f);
    });
    inp.click();
  }

  function resetComp() {
    if (!hasEdits()) { flash("当前角色没有改动"); return; }
    if (!window.confirm("清空当前角色的所有改动（可撤销）？")) return;
    pushUndo();
    delete STORE.by[comp()];
    persist();
    push();
    renderPanel();
    flash("已重置");
  }

  /* ------------------------------------------------------------ 选中联动 */
  function bindSelection() {
    document.addEventListener("click", (e) => {
      if (!enabled) return;
      if (e.target.closest(".re-panel")) return;
      const card = e.target.closest(".node[data-id]");
      if (card) {
        active = card.dataset.id;
        if (tab !== "card") tab = "card";
        renderPanel();
      }
    }, true);
    document.addEventListener("dblclick", (e) => {
      if (!enabled) return;
      const card = e.target.closest(".node[data-id]");
      if (!card) return;
      active = card.dataset.id;
      tab = "card";
      renderPanel();
      const inp = panel && panel.querySelector('input[data-nf="title"]');
      if (inp) setTimeout(() => inp.focus(), 30);
    });
    document.addEventListener("keydown", (e) => {
      if (!enabled) return;
      if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return; // 输入框里交给浏览器自己的撤销
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === "Escape") { close(); return; }
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    });
  }

  /* ------------------------------------------------------------ 启动 */
  function init() {
    STORE = readStore();
    if (!STORE.by) STORE.by = {};
    const top = document.querySelector(".topbar-actions");
    if (top) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "topbar-btn";
      b.id = "storyEditBtn";
      b.textContent = "画布编辑";
      b.title = "画布编辑：框体、连线、起终点与颜色（右键出菜单）";
      b.addEventListener("click", toggle);
      top.insertBefore(b, top.querySelector("#exportBtn"));
    }
    bindSelection();
    document.addEventListener("koronus:companion", () => {
      /* 撤销栈是按角色记的，换人后不能拿上一个人的快照往回套 */
      undoStack.length = 0;
      redoStack.length = 0;
      if (enabled) renderPanel();
    });
  }

  window.KoronusRomanceEdit = {
    prepare, open, close, toggle, store: () => STORE,
    isOpen: () => enabled,
    active: () => active,
    data: () => data(),
    createNode,
    createNodeAt,
    addLink,
    addLinkBetween,
    delLink,
    deleteLinkBetween,
    deleteNodeById,
    setNodeColor,
    setLinkMeta,
    updateLink,
    selectNode,
    focusNode,
    renderPanel,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
