/* 非队友剧情线 · 判定卡与终局档案
   左侧选人；上方判定线按条件组横向排卡；下方按四类分区平铺结局全文；右侧详情保留条件与相关状态。
   不画状态→结局扇线，判定卡只负责高亮与详情入口。 */
(function () {
  "use strict";

  const DATA = window.NPC_FLOW;
  if (!DATA || !Array.isArray(DATA.npcs)) return;

  const $ = (s) => document.querySelector(s);
  const doc = $("#doc");
  const docPane = $("#docPane");
  const detail = $("#detail");
  const contentEl = $("#content");

  const state = {
    key: null,
    query: "",
    pinState: null,
    pinEnding: null
  };
  let currentNpc = null;

  const SECTION = {
    own: { label: "自己的主线结局", short: "主线", tone: "own", order: 0 },
    route: { label: "路线与终局", short: "路线", tone: "route", order: 1 },
    world: { label: "世界与势力", short: "世界", tone: "world", order: 2 },
    fixed: { label: "固定段落", short: "固定", tone: "fixed", order: 3 }
  };
  const SRC_LABEL = { answer: "玩家选项", cue: "剧情节点", none: "状态标记" };
  const CAT_LABEL = {
    route: "终局路线",
    fate: "终局路线",
    dlc: "追加内容",
    person: "个人状态",
    world: "世界与他人"
  };
  const CN_NUM = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  function clean(s) {
    return String(s == null ? "" : s)
      .replace(/\{name\}/g, "行商浪人")
      .replace(/DLC\s*状态/gi, "追加内容状态")
      .replace(/DLC\s*([0-9]+)/gi, (_, n) => "第" + (CN_NUM[Number(n)] || n) + "部追加内容")
      .replace(/\bDLC\b/gi, "追加内容");
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
    }[c]));
  }

  const LABELS = {};
  DATA.npcs.forEach((npc) => {
    npc.states.forEach((s) => { LABELS[s.id] = clean(s.label); });
  });

  function uniqRefs(e) {
    const seen = new Set();
    const out = [];
    (e.refs || []).forEach((r) => {
      const k = r.id + (r.not ? "!" : "");
      if (seen.has(k)) return;
      seen.add(k);
      out.push(r);
    });
    return out;
  }

  function condText(c) {
    if (!c) return "";
    if (c.op) {
      const parts = (c.children || []).map(condText).filter(Boolean);
      const joiner = c.op === "or" ? " 或 " : " 且 ";
      let inner = parts.map((t) => (
        c.op === "and" && t.indexOf(" 或 ") >= 0 ? "(" + t + ")" : t
      )).join(joiner);
      if (c.not) inner = "不满足（" + inner + "）";
      return inner;
    }
    const name = LABELS[c.etude] || "其他状态";
    return (c.not ? "未触发 " : "") + name;
  }

  function conditionText(e) {
    const c = condText(e.cond);
    if (c) return c;
    const deps = uniqRefs(e).map((r) => (r.not ? "不需要 " : "") + (LABELS[r.id] || "其他状态"));
    return deps.length ? "依赖 " + deps.join("、") : "无额外条件，固定出现";
  }

  function stateCategory(npc, id) {
    const s = npc._stateMap[id];
    return s ? s.cat : "";
  }

  function sectionOf(npc, e) {
    const cats = new Set(uniqRefs(e).map((r) => stateCategory(npc, r.id)).filter(Boolean));
    if (cats.has("person")) return "own";
    if (cats.has("route") || cats.has("fate") || cats.has("dlc")) return "route";
    if (cats.has("world")) return "world";
    return "fixed";
  }

  function prepare() {
    DATA.npcs.forEach((npc) => {
      npc._stateMap = {};
      npc.states.forEach((s) => {
        s._label = clean(s.label);
        s._scene = clean(s.scene || "");
        s._choice = clean(s.choice || "");
        npc._stateMap[s.id] = s;
      });
      npc.endings.forEach((e, i) => {
        e._idx = i + 1;
        e._text = clean(e.text || "");
        e._refs = uniqRefs(e);
        e._section = sectionOf(npc, e);
        e._cond = conditionText(e);
        /* 标题只做编号，不截取正文，避免出现省略号；
           正文始终完整放在卡片与详情里。 */
        e._title = "结局 " + String(e._idx).padStart(2, "0");
      });
      const secs = Array.from(new Set(npc.endings.map((e) => e._section)));
      secs.sort((a, b) => SECTION[a].order - SECTION[b].order);
      npc._sections = secs;
      npc._sectionMap = {};
      secs.forEach((k) => { npc._sectionMap[k] = []; });
      npc.endings.forEach((e) => { npc._sectionMap[e._section].push(e); });
    });
  }

  function renderSidebar() {
    const picker = $("#npcPicker");
    const q = state.query.trim().toLowerCase();
    $("#npcTotal").textContent = DATA.npcs.length;
    const items = [];
    DATA.npcs.forEach((npc) => {
      let hit = 0;
      if (q) {
        const stateText = npc.states.map((s) => s._label + " " + s._scene + " " + s._choice).join(" ");
        if (!(npc.name + " " + npc.role + " " + stateText).toLowerCase().includes(q)) {
          hit = npc.endings.filter((e) => (
            e._title + " " + e._text + " " + e._cond
          ).toLowerCase().includes(q)).length;
          if (!hit) return;
        }
      }
      items.push({ npc, hit });
    });

    const major = items.filter((x) => x.npc.endings.length >= 4);
    const minor = items.filter((x) => x.npc.endings.length < 4);
    const row = ({ npc, hit }) => {
      const active = npc.key === state.key ? " active" : "";
      return '<button type="button" class="comp-item' + active + '" data-key="' + npc.key + '">' +
        '<span class="ci-name">' + esc(npc.name) + "</span>" +
        '<span class="ci-role">' + esc(npc.role) + "</span>" +
        (q && hit ? '<span class="hit">命中 ' + hit + "</span>" : '<span class="count-badge">' + npc.endings.length + "</span>") +
        "</button>";
    };
    let html = "";
    if (major.length) html += '<div class="picker-sep">主要 · 四段以上</div>' + major.map(row).join("");
    if (minor.length) html += '<div class="picker-sep">其余 · 一至三段</div>' + minor.map(row).join("");
    picker.innerHTML = html || '<div class="hint" style="padding:6px">没有匹配的人物</div>';
    picker.querySelectorAll(".comp-item").forEach((b) => {
      b.addEventListener("click", () => selectNpc(b.dataset.key));
    });

    const mob = $("#npcMobile");
    if (mob) {
      if (!mob.options.length) {
        mob.innerHTML = DATA.npcs.map((n) =>
          '<option value="' + n.key + '">' + esc(n.name) + "（" + n.endings.length + "）</option>"
        ).join("");
      }
      if (state.key) mob.value = state.key;
    }
  }

  function selectNpc(key) {
    const npc = DATA.npcs.find((n) => n.key === key);
    if (!npc) return;
    currentNpc = npc;
    state.key = key;
    state.pinState = null;
    state.pinEnding = null;
    renderSidebar();
    renderDoc(npc);
    renderOverview(npc);
    docPane.scrollTop = 0;
  }

  function renderStateBand(npc) {
    if (!npc.states.length) {
      return '<section class="plot-band plot-states">' +
        '<div class="plot-band-head"><span class="pb-idx">01</span>' +
        '<div class="pb-copy"><h3>判定线</h3><p>状态与选择</p></div>' +
        '<span class="pb-count">0 个节点</span></div>' +
        '<div class="plot-empty">这个角色没有独立状态旗标；结局为固定段落。</div></section>';
    }

    const order = ["person", "route", "fate", "dlc", "world"];
    const groups = [];
    const byCat = {};
    npc.states.forEach((s) => {
      const cat = s.cat || "other";
      if (!byCat[cat]) {
        byCat[cat] = { cat: cat, label: clean(s.catName || CAT_LABEL[cat] || "其他状态"), items: [] };
        groups.push(byCat[cat]);
      }
      byCat[cat].items.push(s);
    });
    groups.sort((a, b) => {
      const ai = order.indexOf(a.cat), bi = order.indexOf(b.cat);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });

    let html = '<section class="plot-band plot-states">' +
      '<div class="plot-band-head"><span class="pb-idx">01</span>' +
      '<div class="pb-copy"><h3>判定线</h3><p>状态与选择 · 点卡片高亮引用它的结局，再点取消</p></div>' +
      '<span class="pb-count">' + npc.states.length + ' 个节点</span></div>' +
      '<div class="plot-groups">';

    groups.forEach((g) => {
      html += '<div class="plot-group cat-' + g.cat + '">' +
        '<div class="pg-head"><span>' + esc(g.label) + '</span><small>' + g.items.length + ' 个</small></div>' +
        '<div class="state-grid">' +
        g.items.map((s) => {
          const source = SRC_LABEL[s.source] || "状态";
          return '<button type="button" class="state-card cat-' + s.cat + '" data-sid="' + s.id + '" title="引用 ' + s.uses + ' 段结局">' +
            '<span class="sc-top"><span>' + esc(source) + '</span><span>' + s.uses + ' 段</span></span>' +
            '<span class="sc-name">' + esc(s._label) + '</span>' +
            (s._choice
              ? '<span class="sc-choice">' + esc(s._choice) + '</span>'
              : '<span class="sc-note">' + (s._scene ? "有场景原文 · 点开查看" : "纯状态标记") + '</span>') +
            '</button>';
        }).join("") +
        '</div></div>';
    });

    html += '</div></section>';
    return html;
  }

  function renderDoc(npc) {
    const sections = npc._sections;
    let html = '<div class="npc-hero">' +
      '<div class="hero-eyebrow">非队友角色 · 剧情线与终局</div>' +
      "<h2>" + esc(npc.name) + "</h2>" +
      '<div class="hero-role">' + esc(npc.role) + "</div>" +
      '<div class="hero-stats"><span>结局 ' + npc.endings.length + "</span><span>判定节点 " + npc.states.length + "</span><span>分区 " + sections.length + "</span></div>" +
      '<div class="hero-note">判定线按条件组排列，不伪造章节先后；结局按「自己的主线结局 / 路线与终局 / 世界与势力 / 固定段落」归类，每段只出现一次。卡片正文为终局页全文，未截断。</div>' +
      "</div>";

    html += renderStateBand(npc);

    html += '<section class="plot-band plot-endings">' +
      '<div class="plot-band-head"><span class="pb-idx">02</span>' +
      '<div class="pb-copy"><h3>终局记录</h3><p>按条件分区 · 结局全文不截断</p></div>' +
      '<span class="pb-count">' + npc.endings.length + ' 段</span></div>';

    sections.forEach((key) => {
      const meta = SECTION[key];
      const items = npc._sectionMap[key];
      html += '<section class="end-block tone-' + meta.tone + '" data-sec="' + key + '">' +
        '<div class="end-block-head"><span class="eb-name">' + meta.label + "</span><small>" +
        items.length + " 段 · 全文</small></div>" +
        '<div class="end-grid">' +
        items.map((e) =>
          '<article class="end-card tone-' + meta.tone + '" data-eid="' + e.id + '">' +
          '<div class="e-top"><span>' + meta.label + "</span>" +
          '<span class="e-kind">' + (e._refs.length ? "条件判定" : "固定段落") + "</span></div>" +
          "<h3>" + esc(e._title) + "</h3>" +
          '<div class="e-cond"><b>条件</b> ' + esc(e._cond) + "</div>" +
          '<div class="e-body">' + esc(e._text) + "</div>" +
          "</article>"
        ).join("") +
        "</div></section>";
    });

    html += "</section>";

    doc.innerHTML = html;

    doc.querySelectorAll(".end-card").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const e = npc.endings.find((x) => x.id === el.dataset.eid);
        selectEnding(npc, e, true);
      });
    });
    doc.querySelectorAll(".state-card").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleState(npc, el.dataset.sid);
      });
    });
    doc.addEventListener("click", (ev) => {
      if (!ev.target.closest(".end-card") && !ev.target.closest(".state-card")) clearPins();
    });
  }

  function relatedEndings(npc, sid) {
    return npc.endings.filter((e) => e._refs.some((r) => r.id === sid));
  }

  function applyHighlight() {
    const npc = currentNpc;
    if (!npc) return;
    const cards = Array.from(doc.querySelectorAll(".end-card"));
    const chips = Array.from(doc.querySelectorAll(".state-card"));
    cards.forEach((c) => c.classList.remove("hi", "dim", "selected"));
    chips.forEach((c) => c.classList.remove("active", "hi", "dim"));

    if (state.pinEnding) {
      const e = npc.endings.find((x) => x.id === state.pinEnding);
      if (!e) return;
      const refIds = new Set(e._refs.map((r) => r.id));
      cards.forEach((c) => {
        if (c.dataset.eid === e.id) c.classList.add("hi", "selected");
        else c.classList.add("dim");
      });
      chips.forEach((c) => {
        if (refIds.has(c.dataset.sid)) c.classList.add("hi");
        else c.classList.add("dim");
      });
      return;
    }

    if (state.pinState) {
      const sid = state.pinState;
      const related = new Set(relatedEndings(npc, sid).map((e) => e.id));
      cards.forEach((c) => {
        if (related.has(c.dataset.eid)) c.classList.add("hi");
        else c.classList.add("dim");
      });
      chips.forEach((c) => {
        if (c.dataset.sid === sid) c.classList.add("active");
        else c.classList.add("dim");
      });
    }
  }

  function clearPins() {
    state.pinState = null;
    state.pinEnding = null;
    applyHighlight();
  }

  function toggleState(npc, sid) {
    if (state.pinState === sid) {
      clearPins();
      return;
    }
    state.pinState = sid;
    state.pinEnding = null;
    applyHighlight();
    const s = npc.states.find((x) => x.id === sid);
    if (s) renderStateDetail(npc, s);
  }

  function selectEnding(npc, e, scroll) {
    if (!e) return;
    if (state.pinEnding === e.id) {
      clearPins();
      return;
    }
    state.pinEnding = e.id;
    state.pinState = null;
    applyHighlight();
    renderEndingDetail(npc, e);
    if (scroll) {
      requestAnimationFrame(() => {
        const el = doc.querySelector('.end-card[data-eid="' + e.id + '"]');
        if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    }
  }

  /* ---------------- 右侧详情 ---------------- */
  function detailShell(html) {
    contentEl.classList.add("has-sel");
    detail.innerHTML = '<button type="button" class="d-close" id="detailClose">关闭</button>' + html;
    const btn = $("#detailClose");
    if (btn) btn.addEventListener("click", closeDetail);
    detail.scrollTop = 0;
  }

  function closeDetail() {
    clearPins();
    contentEl.classList.remove("has-sel");
    if (currentNpc) renderOverview(currentNpc);
  }

  function renderOverview(npc) {
    contentEl.classList.remove("has-sel");
    const secs = npc._sections;
    let html = '<div class="d-head"><div class="d-stage">剧情线档案 · 非队友角色</div>' +
      '<h2 class="d-title">' + esc(npc.name) + "</h2>" +
      '<div class="d-meta"><span>' + esc(npc.role) + "</span><span>结局 " + npc.endings.length + " 段</span><span>状态 " + npc.states.length + " 个</span></div></div>" +
      '<div class="d-note">判定线按条件组排列，不表示章节先后；结局正文保留终局页全文，不压缩。分区只按条件归类，同一个结局只归入一个分区。</div>' +
      '<div class="d-sec"><h4>结局分区</h4><div class="d-point-list">' +
      secs.map((k) => {
        const meta = SECTION[k];
        return '<button type="button" data-scroll="' + k + '"><span class="pid">' +
          meta.short + '</span><span class="pname">' + meta.label + '</span><span class="pnum">' +
          npc._sectionMap[k].length + " 段</span></button>";
      }).join("") +
      "</div></div>" +
      '<div class="d-sec"><h4>全部结局</h4><div class="d-point-list">' +
      npc.endings.map((e) =>
        '<button type="button" data-eid="' + e.id + '"><span class="pid">' +
        String(e._idx).padStart(2, "0") + '</span><span class="pname">' + esc(SECTION[e._section].short + "结局") +
        '</span><span class="pnum">' + (e._refs.length ? "条件" : "固定") + "</span></button>"
      ).join("") +
      "</div></div>";

    if (npc.states.length) {
      html += '<div class="d-sec"><h4>判定状态</h4><div class="d-chips">' +
        npc.states.map((s) =>
          '<button type="button" data-sid="' + s.id + '">' + esc(s._label) + "</button>"
        ).join("") +
        "</div></div>";
    }

    detail.innerHTML = html;
    detail.querySelectorAll("[data-eid]").forEach((b) => {
      b.addEventListener("click", () => {
        const e = npc.endings.find((x) => x.id === b.dataset.eid);
        selectEnding(npc, e, true);
      });
    });
    detail.querySelectorAll("[data-sid]").forEach((b) => {
      b.addEventListener("click", () => {
        const s = npc.states.find((x) => x.id === b.dataset.sid);
        if (s) {
          state.pinState = s.id;
          state.pinEnding = null;
          applyHighlight();
          renderStateDetail(npc, s);
        }
      });
    });
    detail.querySelectorAll("[data-scroll]").forEach((b) => {
      b.addEventListener("click", () => {
        const sec = doc.querySelector('.end-block[data-sec="' + b.dataset.scroll + '"]');
        if (sec) sec.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    });
  }

  function renderEndingDetail(npc, e) {
    const meta = SECTION[e._section];
    const deps = e._refs.map((r) => ({
      id: r.id,
      not: !!r.not,
      label: LABELS[r.id] || "其他状态"
    }));
    detailShell(
      '<div class="d-head"><div class="d-stage">' + meta.label + "</div>" +
      '<h2 class="d-title">' + esc(npc.name) + " · " + esc(e._title) + "</h2>" +
      '<div class="d-meta"><span>' + esc(npc.role) + "</span><span>共 " + npc.endings.length + " 段结局</span></div></div>" +
      '<div class="d-body">' + esc(e._text) + "</div>" +
      '<div class="d-sec"><h4>触发条件</h4><div class="d-cond-box">' + esc(e._cond) + "</div>" +
      '<div class="d-note">条件只说明这段文字在什么状态下出现，不是任务流程；固定段落没有额外状态条件。</div></div>' +
      (deps.length ? '<div class="d-sec"><h4>相关判定状态</h4><div class="d-chips">' +
        deps.map((r) =>
          '<button type="button" class="' + (r.not ? "neg" : "") + '" data-sid="' + r.id + '">' +
          (r.not ? "不需要 " : "需要 ") + esc(r.label) + "</button>"
        ).join("") + "</div></div>" : "") +
      '<div class="d-sec"><h4>来源</h4><div class="d-src">游戏终局页原文；本页不显示内部页码与场景号。</div></div>'
    );
    detail.querySelectorAll("[data-sid]").forEach((b) => {
      b.addEventListener("click", () => {
        const s = npc.states.find((x) => x.id === b.dataset.sid);
        if (s) {
          state.pinState = s.id;
          state.pinEnding = null;
          applyHighlight();
          renderStateDetail(npc, s);
        }
      });
    });
  }

  function renderStateDetail(npc, s) {
    const refs = relatedEndings(npc, s.id);
    let body = "";
    if (s._scene || s._choice) {
      if (s._scene) body += '<div class="d-sec"><h4>场景原文</h4><div class="d-body">' + esc(s._scene) + "</div></div>";
      if (s._choice) body += '<div class="d-sec"><h4>玩家选项</h4><div class="d-quote">' + esc(s._choice) + "</div></div>";
    } else if (s.source === "none") {
      body = '<div class="d-note">这条状态没有玩家选项原文，也没有场景台词；它由任务或脚本直接置位，是纯状态标记。</div>';
    } else {
      body = '<div class="d-note">这一段没有找到可展示的场景台词；不对原文作补写。</div>';
    }
    detailShell(
      '<div class="d-head"><div class="d-stage">判定状态 · ' + (CAT_LABEL[s.cat] || "状态") + "</div>" +
      '<h2 class="d-title">' + esc(s._label) + "</h2>" +
      '<div class="d-meta"><span>' + esc(npc.name) + "</span><span>" + esc(SRC_LABEL[s.source] || "状态") +
      "</span><span>引用 " + s.uses + " 段结局</span></div></div>" +
      body +
      '<div class="d-sec"><h4>引用它的结局</h4><div class="d-point-list">' +
      (refs.length ? refs.map((e) =>
        '<button type="button" data-eid="' + e.id + '"><span class="pid">' +
        String(e._idx).padStart(2, "0") + '</span><span class="pname">' + esc(SECTION[e._section].short + "结局") +
        '</span><span class="pnum">' + SECTION[e._section].short + "</span></button>"
      ).join("") : '<div class="d-empty">没有结局引用这个状态。</div>') +
      "</div></div>" +
      '<div class="d-sec"><h4>来源</h4><div class="d-src">状态旗标只作为条件标签展示；内部标识不在此页显示。</div></div>'
    );
    detail.querySelectorAll("[data-eid]").forEach((b) => {
      b.addEventListener("click", () => {
        const e = npc.endings.find((x) => x.id === b.dataset.eid);
        selectEnding(npc, e, true);
      });
    });
  }

  /* ---------------- 搜索与启动 ---------------- */
  const search = $("#search");
  search.addEventListener("input", () => {
    state.query = search.value;
    renderSidebar();
  });
  search.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      const first = $("#npcPicker .comp-item");
      if (first) first.click();
    }
    if (ev.key === "Escape") {
      search.value = "";
      state.query = "";
      renderSidebar();
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "/" && document.activeElement !== search) {
      ev.preventDefault();
      search.focus();
    }
    if (ev.key === "Escape" && !search.value) {
      if (state.pinState || state.pinEnding) clearPins();
      else if (contentEl.classList.contains("has-sel")) closeDetail();
    }
  });

  $("#resetBtn").addEventListener("click", () => {
    search.value = "";
    state.query = "";
    renderSidebar();
    selectNpc(DATA.npcs[0].key);
  });

  const mobSel = $("#npcMobile");
  if (mobSel) mobSel.addEventListener("change", () => selectNpc(mobSel.value));

  prepare();
  renderSidebar();
  if (DATA.npcs.length) selectNpc(DATA.npcs[0].key);
})();
