(() => {
  "use strict";

  const DATA = window.QUEST_DATA;
  if (!DATA || !Array.isArray(DATA.quests)) {
    document.getElementById("questList").textContent = "任务数据加载失败";
    return;
  }

  const quests = DATA.quests;
  const objectives = DATA.objectives || {};
  const groups = DATA.groups || [];
  const dlcMeta = DATA.dlc || {};

  // Companion roster: base game + DLC companions. Matching is by native blueprint
  // name prefix (and DLC tag for the DLC2/DLC3 companions); DLC4 has no data yet.
  // 注意：Seneschal_ 是阿贝拉德，Interrogator_ 是海因里希；Psyker_ 是伊迪拉，
  // 帕斯卡对应 DiscontinuedCycle_/Q1_SaveAvel_；NavigatorQ 是卡西娅，不是伊迪拉。
  const COMPANIONS = [
    { key: "abelard", zh: "阿贝拉德·韦尔森", en: "Abelard", test: (q) => /^Seneschal_/.test(q.name) },
    { key: "heinrix", zh: "海因里希·冯·卡洛克斯", en: "Heinrix", test: (q) => /^Interrogator_/.test(q.name) },
    { key: "idira", zh: "伊迪拉·特拉斯", en: "Idira", test: (q) => /^Psyker_/.test(q.name) },
    { key: "pascal", zh: "帕斯卡·哈努曼", en: "Pascal", test: (q) => /^(DiscontinuedCycle_|Q1_SaveAvel_)/.test(q.name) },
    { key: "cassia", zh: "卡西娅·奥塞罗", en: "Cassia", test: (q) => /^(NavigatorQ|CassiaTroubled_)/.test(q.name) },
    { key: "yrliet", zh: "伊莉耶特·拉娜维丝", en: "Yrliet", test: (q) => /^(Yrliet|AeldariInTrouble_Yrliet)/.test(q.name) },
    { key: "argent", zh: "阿洁塔", en: "Argenta", test: (q) => /(Argenta|Sororitas)/.test(q.name) },
    { key: "jae", zh: "婕伊·海达利", en: "Jae", test: (q) => /^Jae/.test(q.name) },
    { key: "ulfar", zh: "乌尔法", en: "Ulfar", test: (q) => /^(Ulfar_|AngerAndValor_)/.test(q.name) },
    { key: "marazhai", zh: "玛拉斋·艾泽拉什", en: "Marazhai", test: (q) => /^Marazhai/.test(q.name) },
    { key: "kibellah", zh: "绮贝拉", en: "Kibellah", dlc: "DLC1", test: (q) => /^(Kibellah|RendezvousKibellah)/.test(q.name) },
    { key: "solomon", zh: "索罗蒙·安萨", en: "Solomon", dlc: "DLC2", test: (q) => q.dlc === "Dlc2" && /^(Tithe_FW|PrefectFirstMeet|BoardingShip|ArbitesNotebook|Tithe_TreasureWorld|ReturnSolomorne)/.test(q.name) },
    { key: "iogon", zh: "伊奥贡", en: "Iogon", dlc: "DLC3", test: (q) => q.dlc === "Dlc3" && /^(PriceOfLife_|ThoseWhoLeft_)/.test(q.name) },
    { key: "stella", zh: "斯特拉", en: "Stella", dlc: "DLC4", test: () => false },
  ];
  // 诺莫斯是虚空舰的机魂，不是同伴；它的任务仍保留在游戏原生分组里，
  // 但按支线任务显示，并且不出现在同伴筛选项里。
  const NON_COMPANION_QUESTS = new Set(["FindingRoots_quest"]);
  // 诺莫斯不是同伴，显示时挪到“其他任务”，不改变游戏原始数据。
  const QUEST_GROUP_OVERRIDES = { FindingRoots_quest: "None" };
  const COMPANION_CHAPTERS = window.COMPANION_CHAPTERS || {};
  function companionOf(q) { return COMPANIONS.find((x) => x.test(q)) || null; }
  function companionKeyOf(q) { const c = companionOf(q); return c ? c.key : null; }
  function displayCategory(q) {
    if (NON_COMPANION_QUESTS.has(q.name)) return "side";
    return q.category;
  }
  function displayGroup(q) {
    return QUEST_GROUP_OVERRIDES[q.name] || q.group;
  }

  const I18N = {
    zh: {
      documentTitle: "任务日志 · 行商浪人喵喵工具",
      title: "任务日志", searchPlaceholder: "搜索任务名称、地点、描述…",
      reset: "重置", noResults: "没有匹配的任务",
      all: "全部", base: "本体", group: "章节", dlc: "DLC", category: "任务类型",
      catMain: "主线任务", catSide: "支线任务", catCompanion: "同伴任务", filterMain: "主线任务", filterSide: "支线任务", triggerPlace: "触发地点",
      companionUnknown: "同伴待确认", chapterTbd: "章节待补",
      place: "地点", objectives: "目标步骤", description: "任务描述", completion: "完成提示",
      noDesc: "（游戏原文无描述）", noObjectives: "（该任务无独立目标步骤）",
      linkedMap: "在地图中查看",
      sourceNote: "数据来源：游戏原生蓝图与内置中英文文本；触发地点与合同细节的英文由同源文本派生。章节、DLC 标识、地点均取自游戏原始数据。备注（含粘贴的截图）仅保存在本机浏览器。",
      myNote: "我的备注", objNote: "备注", notePlaceholder: "点击输入备注，可直接粘贴截图…",
      noteHint: "可直接粘贴截图，自动保存在本机", clear: "清除",
      requirements: "需求", rewards: "奖励", triggers: "触发条件 / 相关线索",
      contractInfo: "合约信息", clueNote: "以下为游戏原生文本中引用该任务的对话/事件线索，仅供参考；游戏未提供独立的触发条件字段。",
      noContract: "（该任务无需求或奖励数据）",
      resourceTip: "在地图中查看该资源的分布与产出项目",
      types: { Quest: "主线任务", Normal: "普通任务", Errand: "差事", Rumour: "传闻", RumourAboutUs: "关于我们的传闻", Order: "订单" },
    },
    en: {
      documentTitle: "Quest Journal · Rogue Trader Interactive Map",
      title: "Quest Journal", searchPlaceholder: "Search quest name, place, description…",
      reset: "Reset", noResults: "No matching quests",
      all: "All", base: "Base game", group: "Chapter", dlc: "DLC", category: "Quest type",
      catMain: "Main story", catSide: "Side quest", catCompanion: "Companion", filterMain: "Main story", filterSide: "Side quest", triggerPlace: "Trigger location",
      companionUnknown: "Companion TBD", chapterTbd: "Chapter TBD",
      place: "Location", objectives: "Objectives", description: "Description", completion: "Completion note",
      noDesc: "(no native description)", noObjectives: "(no separate objective steps)",
      linkedMap: "View on map",
      sourceNote: "Source: the game's native blueprints and built-in EN/ZH text; English trigger labels and contract details are derived from the same source. Notes (including pasted screenshots) are stored only in this browser.",
      myNote: "My notes", objNote: "Note", notePlaceholder: "Click to add a note, or paste a screenshot…",
      noteHint: "Paste screenshots straight in; saved in this browser", clear: "Clear",
      requirements: "Requirements", rewards: "Rewards", triggers: "Trigger / related clues",
      contractInfo: "Contract info", clueNote: "These are native in-game dialogue/event texts that reference this quest, for reference only; the game has no dedicated trigger-condition field.",
      noContract: "(no requirement or reward data for this quest)",
      resourceTip: "View systems containing this resource and colony projects that produce it",
      types: { Quest: "Quest", Normal: "Normal", Errand: "Errand", Rumour: "Rumour", RumourAboutUs: "Rumour About Us", Order: "Order" },
    },
  };

  let lang = "zh";
  let T = I18N[lang];
  const state = { query: "", filters: new Set(), group: "__all__", selectedId: null };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- resource index (shared with the sector map) ----------
  const RES = window.RESOURCE_INDEX || { resources: [] };
  // Known resource aliases, longest first, used to turn text into clickable links.
  const RES_ALIASES = RES.resources
    .flatMap((r) => [...(r.aliases || []), r.name?.zh, r.name?.en].filter(Boolean))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => b.length - a.length);
  function resourceFor(text) {
    if (!text) return null;
    const hit = RES_ALIASES.find((a) => String(text).includes(a));
    if (!hit) return null;
    return RES.resources.find((r) =>
      (r.aliases || []).includes(hit) || r.name?.zh === hit || r.name?.en === hit) || null;
  }
  // Wrap a detail string so the resource name becomes a clickable link.
  function resourceText(text) {
    const raw = String(text == null ? "" : text);
    if (!raw) return "";
    const res = resourceFor(raw);
    if (!res) return esc(raw);
    const label = (lang === "zh" ? res.name?.zh : res.name?.en) || res.aliases?.[0] || raw;
    // Replace only the matched alias inside the escaped string.
    const alias = RES_ALIASES.find((a) => raw.includes(a));
    const at = raw.indexOf(alias);
    const before = esc(raw.slice(0, at));
    const after = esc(raw.slice(at + alias.length));
    return `${before}<a class="resource-link" href="#" data-resource="${esc(lang === "zh" ? res.name?.zh : alias)}" title="${esc(T.resourceTip || "")}">${esc(label)}</a>${after}`;
  }

  // ---------- notes persistence ----------
  const NOTE_KEY = "rt-quest-notes-v1";
  let notes = {};
  try { notes = JSON.parse(localStorage.getItem(NOTE_KEY) || "{}"); } catch { notes = {}; }
  function saveNotes() { try { localStorage.setItem(NOTE_KEY, JSON.stringify(notes)); } catch (e) { alert("本地存储空间不足，图片可能未保存：" + e.message); } }
  // 备注统一存成富文本 html（截图直接内联），text 只保留纯文字镜像用于卡片和搜索。
  function noteFor(id) { return notes[id] || (notes[id] = { text: "", html: "" }); }
  function peekNote(id) { return notes[id] || { text: "", html: "" }; }

  // 老数据（纯文字 + 独立的图片数组）迁移成内联 html
  function legacyNoteHtml(n) {
    let html = esc(n.text || "");
    (n.images || []).forEach((im) => {
      const src = typeof im === "string" ? im : (im && (im.full || im.thumb)) || "";
      if (src) html += `<img src="${esc(src)}" alt="备注图片">`;
    });
    return html;
  }

  function noteHtmlOf(id) {
    const english = questNoteEnglish(id);
    if (english) return esc(english);
    const n = noteFor(id);
    if (typeof n.html !== "string") n.html = legacyNoteHtml(n);
    return n.html;
  }

  // 英文覆盖只在 en 模式、且中文原文没被改过时生效。
  function questNoteEnglish(id) {
    if (lang !== "en") return "";
    const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.questNotes?.[id];
    if (!overlay || typeof overlay.en !== "string" || !overlay.en.trim()) return "";
    const current = notes[id];
    if (overlay.zh && current && typeof current.text === "string" && current.text && current.text !== overlay.zh) return "";
    return overlay.en;
  }

  function stripTags(html) {
    return String(html || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
  }

  // 搜索 / 卡片摘要用的纯文字
  function noteText(id) {
    const english = questNoteEnglish(id);
    if (english) return english;
    const n = notes[id];
    if (!n) return "";
    return `${n.text || ""} ${stripTags(n.html)}`.replace(/\s+/g, " ").trim();
  }

  // 粘贴/选中的截图统一压到 900px 宽、jpeg 0.82，避免把 localStorage 撑爆
  function inlineImage(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        cb(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => cb(null);
      img.src = reader.result;
    };
    reader.onerror = () => cb(null);
    reader.readAsDataURL(file);
  }

  function plainTextOf(box) {
    return (box.innerText || box.textContent || "").replace(/\u00a0/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  }

  function insertIntoBox(box, html) {
    box.focus();
    const sel = window.getSelection();
    let ok = false;
    if (sel && sel.rangeCount && box.contains(sel.anchorNode)) {
      ok = document.execCommand("insertHTML", false, html);
    }
    if (!ok) box.insertAdjacentHTML("beforeend", html);
    box.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // 和地图页星系面板里的备注框同一套行为：纯文字走默认粘贴，图片内联插入
  function pasteImagesInto(box, event, after) {
    const items = Array.from(event.clipboardData?.items || []);
    const images = items.filter((item) => item.type && item.type.indexOf("image/") === 0);
    if (!images.length) return;
    event.preventDefault();
    images.forEach((item) => {
      const file = item.getAsFile();
      if (!file) return;
      inlineImage(file, (url) => {
        if (!url) return;
        insertIntoBox(box, `<img src="${url}" alt="粘贴的截图">`);
        if (after) after();
      });
    });
  }

  // 备注面板：可编辑富文本框，随内容自然增高
  function notePanelHTML(noteId, placeholder, compact) {
    const cls = compact ? "obj-note" : "note-panel";
    return `<div class="${cls}" data-note="${esc(noteId)}">
      <div class="note-text note-rich" contenteditable="true" spellcheck="false" role="textbox"
        aria-multiline="true" data-placeholder="${esc(placeholder)}">${noteHtmlOf(noteId)}</div>
      ${compact ? "" : `<div class="note-toolbar">
        <button class="note-clear" type="button">${esc(T.clear)}</button>
        <span class="note-hint">${esc(T.noteHint)}</span>
      </div>`}
    </div>`;
  }

  function wireNotePanel(root) {
    root.querySelectorAll("[data-note]").forEach((panel) => {
      const id = panel.dataset.note;
      const box = panel.querySelector(".note-rich");
      if (box) {
        const persist = () => {
          const n = noteFor(id);
          n.html = box.innerHTML;
          n.text = plainTextOf(box);
          saveNotes();
          refreshCardNote(id);
        };
        box.addEventListener("input", persist);
        box.addEventListener("paste", (event) => pasteImagesInto(box, event, persist));
      }
      const clear = panel.querySelector(".note-clear");
      if (clear) clear.addEventListener("click", () => {
        notes[id] = { text: "", html: "" };
        saveNotes();
        if (box) box.innerHTML = "";
        refreshCardNote(id);
      });
    });
  }

  // ---------- helpers ----------
  function nameOf(obj) {
    if (!obj) return "";
    return (lang === "zh" ? (obj.zh || obj.en) : (obj.en || obj.zh)) || "";
  }
  function questTitle(q) { return nameOf(q.title) || q.name; }
  function groupName(gid) {
    const g = groups.find((x) => x.id === gid);
    return g ? nameOf(g.name) || g.id : gid;
  }
  function typeName(t) { return T.types[t] || t; }
  function categoryName(c) { return (c === "main" ? T.catMain : c === "side" ? T.catSide : c === "companion" ? T.catCompanion : c) || ""; }
  function companionChapterNumber(q) {
    const raw = COMPANION_CHAPTERS[q.name];
    const manual = (raw !== undefined && raw !== null && raw !== "") ? Number(raw) : NaN;
    if (Number.isFinite(manual) && manual > 0) return manual;
    const native = Number(q.lastChapter);
    return Number.isFinite(native) && native > 0 ? native : null;
  }
  function companionChapterName(q) {
    const n = companionChapterNumber(q);
    if (!n) return T.chapterTbd;
    return lang === "zh" ? `第${n}章` : `Chapter ${n}`;
  }
  // 卡片与详情统一使用这个标签：支线=支线任务，同伴=同伴名 + 章节。
  function questTag(q) {
    const cat = displayCategory(q);
    if (cat === "companion") {
      const c = companionOf(q);
      return `${c ? nameOf(c) : T.companionUnknown} · ${companionChapterName(q)}`;
    }
    return categoryName(cat);
  }
  function chapterSortValue(q) {
    if (displayCategory(q) !== "companion") return 0;
    return companionChapterNumber(q) || 999;
  }

  function matchOneFilter(q, f) {
    const cat = displayCategory(q);
    if (f === "__all__") return true;
    if (f === "companion") return cat === "companion";
    if (f.startsWith("companion:")) return cat === "companion" && companionKeyOf(q) === f.slice(10);
    if (f === "main") return cat === "main" && !q.dlc;
    if (f === "side") return cat === "side" && !q.dlc;
    const m = /^dlc(\d)-(main|side)$/.exec(f);
    if (m) return q.dlc === "Dlc" + m[1] && q.category === m[2];
    return false;
  }
  function filterMatch(q) {
    // 勾选式多选：一个都没勾 = 全部；勾了任意项 = 命中其中任一项（OR）。
    if (!state.filters.size) return true;
    for (const f of state.filters) if (matchOneFilter(q, f)) return true;
    return false;
  }

  function matches(q) {
    if (!filterMatch(q)) return false;
    if (state.group !== "__all__" && displayGroup(q) !== state.group) return false;
    const needle = state.query.trim().toLowerCase();
    if (!needle) return true;
    const hay = [
      q.title.zh, q.title.en, q.description.zh, q.description.en,
      q.place.zh, q.place.en, q.name, groupName(displayGroup(q)), typeName(q.type),
      noteText(q.id),
      ...(q.objectives || []).map((id) => {
        const o = objectives[id];
        return o ? `${o.body?.zh || ""} ${o.body?.en || ""} ${o.description?.zh || ""} ${o.description?.en || ""} ${noteText(id)}` : "";
      }),
    ].join(" ").toLowerCase();
    return hay.includes(needle);
  }

  function buildFilters() {
    const gWrap = $("groupFilters");
    gWrap.innerHTML = "";
    const mkChip = (parent, label, value, key, count) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter-chip" + (state[key] === value ? " active" : "");
      b.innerHTML = `<span>${esc(label)}</span><span class="cnt">${count}</span>`;
      b.addEventListener("click", () => { state[key] = value; render(); });
      parent.appendChild(b);
    };
    const groupCounts = {};
    quests.forEach((q) => { const gid = displayGroup(q); groupCounts[gid] = (groupCounts[gid] || 0) + 1; });
    const ordered = groups.map((g) => g.id).filter((id) => groupCounts[id]);
    Object.keys(groupCounts).forEach((id) => { if (!ordered.includes(id)) ordered.push(id); });
    mkChip(gWrap, T.all, "__all__", "group", quests.length);
    ordered.forEach((gid) => mkChip(gWrap, groupName(gid), gid, "group", groupCounts[gid]));
  }

  function render() {
    buildFilters(); applyStaticI18n();
    renderCategoryChecks();
    const list = $("questList"); list.innerHTML = "";
    const shown = quests.filter(matches);
    $("visibleCount").textContent = shown.length;
    $("emptyState").hidden = shown.length > 0;
    const orderMap = {};
    groups.forEach((g, i) => { orderMap[g.id] = g.order ?? i; });
    const buckets = {};
    shown.forEach((q) => { const gid = displayGroup(q); (buckets[gid] = buckets[gid] || []).push(q); });
    const originalOrder = new Map(quests.map((q, i) => [q, i]));
    Object.values(buckets).forEach((list) => {
      list.sort((a, b) => {
        const diff = chapterSortValue(a) - chapterSortValue(b);
        return diff || (originalOrder.get(a) - originalOrder.get(b));
      });
    });
    Object.keys(buckets).sort((a, b) => (orderMap[a] ?? 99) - (orderMap[b] ?? 99)).forEach((gid) => {
      const h = document.createElement("div");
      h.className = "group-heading";
      h.innerHTML = `${esc(groupName(gid))}<span class="cnt">${buckets[gid].length}</span>`;
      list.appendChild(h);
      buckets[gid].forEach((q) => list.appendChild(cardFor(q)));
    });
    if (state.selectedId && !shown.some((q) => q.id === state.selectedId)) clearDetail();
    else if (state.selectedId) {
      const el = list.querySelector(`[data-id="${state.selectedId}"]`);
      if (el) el.classList.add("selected");
    }
  }

  function cardFor(q) {
    const b = document.createElement("div");
    b.setAttribute("role", "button");
    b.tabIndex = 0;
    b.className = "quest-card" + (state.selectedId === q.id ? " selected" : "");
    b.dataset.id = q.id;
    const sub = lang === "zh" ? q.title.en : q.title.zh;
    const place = nameOf(q.place);
    const objCount = (q.objectives || []).filter((id) => objectives[id]).length;
    const tags = [`<span class="tag category ${esc(displayCategory(q) || "")}">${esc(questTag(q))}</span>`];
    if (place) tags.push(`<span class="tag place">${esc(place)}</span>`);
    if (objCount) tags.push(`<span class="tag">${objCount} ${lang === "zh" ? "目标" : "obj"}</span>`);
    let badge = "";
    if (q.dlc && dlcMeta[q.dlc]) badge = `<span class="dlc-badge" title="${esc(nameOf(dlcMeta[q.dlc].name))}"><img src="${esc(dlcMeta[q.dlc].icon)}" alt="${esc(q.dlc)}"></span>`;
    // peek only: do not create empty notes during render (avoids bloating storage)
    const n = peekNote(q.id);
    const noteHTML = `<span class="card-note" data-cardnote="${esc(q.id)}">
        <input class="card-note-quick" type="text" placeholder="${esc(T.objNote)}" value="${esc(n.text || "")}" aria-label="${esc(T.objNote)}">
      </span>`;
    b.innerHTML = `
      <span class="q-main">
        <span class="q-title">${esc(questTitle(q))}</span>
        ${sub ? `<span class="q-sub">${esc(sub)}</span>` : ""}
        <span class="q-meta">${tags.join("")}</span>
      </span>
      ${noteHTML}${badge}`;

    // card click selects quest, but note controls must not
    b.addEventListener("click", (e) => { if (e.target.closest(".card-note")) return; selectQuest(q.id); });
    const cn = b.querySelector(".card-note");
    const qi = cn.querySelector(".card-note-quick");
    qi.addEventListener("click", (e) => e.stopPropagation());
    // 卡片上的短备注就是纯文字镜像；已经有截图（<img>）时不回写，免得把图片冲掉
    qi.addEventListener("input", () => {
      const real = noteFor(q.id);
      real.text = qi.value;
      if (!/<img/i.test(real.html || "")) real.html = qi.value ? esc(qi.value) : "";
      saveNotes();
      if (state.selectedId === q.id) {
        const box = document.querySelector(`#detail .detail-note [data-note="${q.id}"] .note-rich`);
        if (box && document.activeElement !== box) box.innerHTML = real.html || "";
      }
    });
    return b;
  }

  function refreshCardNote(id) {
    const card = document.querySelector(`.quest-card[data-id="${id}"]`);
    if (!card) return;
    const n = peekNote(id);
    const qi = card.querySelector(".card-note-quick");
    if (qi && document.activeElement !== qi) qi.value = n.text || "";
  }

  function selectQuest(id) {
    state.selectedId = id;
    document.querySelectorAll(".quest-card").forEach((c) => c.classList.toggle("selected", c.dataset.id === id));
    const q = quests.find((x) => x.id === id); if (!q) return;
    const d = $("detail"); d.hidden = false;
    const title = questTitle(q);
    const tagLabel = questTag(q);
    const extraType = typeName(q.type) !== tagLabel ? typeName(q.type) : "";
    const desc = lang === "zh" ? (q.description.zh || q.description.en) : (q.description.en || q.description.zh);
    // DLC chip is shown in the top line (back-hint), not in the badge row
    let dlcChip = "";
    if (q.dlc && dlcMeta[q.dlc]) {
      const meta = dlcMeta[q.dlc];
      dlcChip = `<span class="dlc-chip"><img src="${esc(meta.icon)}" alt="">${esc(nameOf(meta.name))} (${esc(q.dlc)})</span>`;
    }
    let placeHtml = "";
    const place = nameOf(q.place);
    if (place) placeHtml = q.place.linkedMapId
      ? `<span class="place-link" data-map="${esc(q.place.linkedMapId)}">↗ ${esc(place)} · ${esc(T.linkedMap)}</span>`
      : `<span>${esc(place)}</span>`;
    let objHtml = "";
    const objIds = (q.objectives || []).filter((oid) => objectives[oid]);
    if (objIds.length) {
      const lis = objIds.map((oid) => {
        const o = objectives[oid];
        const text = nameOf(o.body) || nameOf(o.title) || nameOf(o.description);
        const oplace = nameOf(o.destination) || (o.areas || []).map((a) => nameOf(a.name)).filter(Boolean).join("、");
        return `<li><span class="obj-main">${esc(text)}${oplace ? `<span class="obj-place">◎ ${esc(oplace)}</span>` : ""}</span>${notePanelHTML(oid, T.notePlaceholder, true)}</li>`;
      }).join("");
      objHtml = `<div class="section-label">${esc(T.objectives)}</div><ol class="objective-list">${lis}</ol>`;
    } else {
      objHtml = `<div class="section-label">${esc(T.objectives)}</div><p class="desc">${esc(T.noObjectives)}</p>`;
    }
    let completionHtml = "";
    const comp = nameOf(q.completionText);
    if (comp) completionHtml = `<div class="section-label">${esc(T.completion)}</div><div class="desc">${esc(comp)}</div>`;

    // requirements / rewards / trigger clues (native data)
    const c = q.components || {};
    let contractHtml = "";
    const reqs = c.requirements || [], rewards = c.rewards || [];
    const componentDetail = (r) => (lang === "zh" ? (r.detail || "") : (r.detailEn || r.detail || ""));
    if (reqs.length || rewards.length) {
      const reqHtml = reqs.map((r) => `<li><span class="cr-label">${esc(nameOf(r.label))}</span> ${resourceText(componentDetail(r))}</li>`).join("");
      const rewHtml = rewards.map((r) => `<li><span class="cr-label">${esc(nameOf(r.label))}</span> ${resourceText(componentDetail(r))}</li>`).join("");
      contractHtml = `<div class="section-label">${esc(T.contractInfo)}</div><div class="contract-grid">
        ${reqs.length ? `<div class="contract-col"><h4>${esc(T.requirements)}</h4><ul>${reqHtml}</ul></div>` : ""}
        ${rewards.length ? `<div class="contract-col"><h4>${esc(T.rewards)}</h4><ul>${rewHtml}</ul></div>` : ""}
      </div>`;
    }
    const clues = q.triggerClues || [];
    let triggerHtml = "";
    if (clues.length) {
      const items = clues.map((t) => {
        const label = t.labels && t.labels[0] ? (nameOf(t.labels[0]) ) : "";
        const cat = nameOf(t.categoryName) || t.category;
        return `<li><span class="clue-cat">${esc(cat)}</span>${label ? `<span class="clue-text">${esc(label)}</span>` : ""}<span class="clue-src">${esc(t.sourceName)}</span></li>`;
      }).join("");
      // placed inside the objectives block, not the quest body
      triggerHtml = `<div class="obj-trigger"><div class="section-label">${esc(T.triggers)}</div><div class="clue-note">${esc(T.clueNote)}</div><ul class="clue-list">${items}</ul></div>`;
    }
    // trigger clues belong to the objectives section
    objHtml += triggerHtml;

    // 这条任务被哪棵剧情任务树挂了，就给一个入口（新标签打开地图页并展开那棵树）
    const jumpBtns = linkedStoryTrees(q.id).map((tree) => {
      const label = nameOf(tree.title) || tree.id;
      return `<button class="quest-jump-btn story-tree-jump" type="button" `
        + `data-story-tree="${esc(tree.id)}" title="打开剧情任务树：${esc(label)}">`
        + `${esc(label)}</button>`;
    }).join("");
    const triggerLabel = q.triggerLocation
      ? (lang === "zh" ? (q.triggerLocation.label || "") : (q.triggerLocation.labelEn || q.triggerLocation.label || ""))
      : "";
    const bodyHtml = `${place ? `<div class="section-label">${esc(T.place)}</div><div>${placeHtml}</div>` : ""}
      ${triggerLabel ? `<div class="section-label">${esc(T.triggerPlace)}</div><div class="desc">${esc(triggerLabel)}</div>` : ""}
      <div class="section-label">${esc(T.description)}</div><div class="desc">${esc(desc || T.noDesc)}</div>
      ${completionHtml}${contractHtml}${objHtml}`;

    d.innerHTML = `
      <div class="detail-top">
        <div class="detail-heading">
          <div class="back-hint">${esc(groupName(displayGroup(q)))} · ${esc(tagLabel)}${extraType ? ` · ${esc(extraType)}` : ""} ${dlcChip}</div>
          <h2>${esc(title)}</h2>
        </div>
        <div class="detail-actions">
          ${jumpBtns}
        </div>
      </div>
      <div class="detail-note">${notePanelHTML(q.id, T.notePlaceholder, false)}</div>
      ${bodyHtml}
      <div class="source-note">${esc(T.sourceNote)}</div>`;

    wireNotePanel(d);

    d.querySelectorAll("[data-story-tree]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.storyTree;
        window.open(`index.html?storyTree=${encodeURIComponent(id)}`, "_blank", "noopener");
      });
    });

    d.scrollTop = 0; $("detailPane").scrollTop = 0;
  }

  // 任务日志 → 剧情任务树：读 story-tree 存在本机的关联记录
  function linkedStoryTrees(questId) {
    if (!questId) return [];
    const read = (key) => {
      try { return JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch { return {}; }
    };
    const meta = read("koronus-story-tree-meta-v1");
    const custom = read("koronus-story-tree-custom-v1");
    const builtin = window.KORONUS_STORY_TREE || null;
    const customById = {};
    Object.values(custom).forEach((t) => {
      // 正常是 {systemId: tree}，容错一下历史/手改的数组形状
      const list = Array.isArray(t) ? t : [t];
      list.forEach((one) => {
        if (one && one.meta && one.meta.id) customById[one.meta.id] = one;
      });
    });
    const out = [];
    Object.keys(meta).forEach((treeId) => {
      const entry = meta[treeId] || {};
      const list = Array.isArray(entry.quests) ? entry.quests : [];
      if (!list.some((item) => item && item.id === questId)) return;
      const base = customById[treeId]
        || (builtin && builtin.meta && builtin.meta.id === treeId ? builtin : null);
      const fallback = (base && base.meta && base.meta.title) || { zh: treeId, en: treeId };
      const renamed = entry.title && (entry.title.zh || entry.title.en) ? entry.title : null;
      const title = { ...(renamed || fallback) };
      if (!String(title.en || "").trim()) {
        const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.storyTreeMeta?.[treeId];
        if (overlay && overlay.zh === title.zh && overlay.en) title.en = overlay.en;
      }
      out.push({ id: treeId, title });
    });
    return out;
  }

  function clearDetail() {
    state.selectedId = null;
    const d = $("detail"); d.hidden = true; d.innerHTML = "";
    $("detailPane").scrollTop = 0;
  }

  function applyStaticI18n() {
    document.title = T.documentTitle; document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = T[el.dataset.i18n]; if (v) el.textContent = v; });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { const v = T[el.dataset.i18nPlaceholder]; if (v) el.placeholder = v; });
    $("langToggle").textContent = lang === "zh" ? "中 / EN" : "EN / 中";
  }

  $("questSearch").addEventListener("input", (e) => { state.query = e.target.value; render(); });
  $("resetBtn").addEventListener("click", () => {
    state.query = ""; state.filters.clear(); state.group = "__all__";
    $("questSearch").value = ""; render();
  });
  $("langToggle").addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh"; T = I18N[lang];
    render(); if (state.selectedId) selectQuest(state.selectedId);
  });

  // ---- Category checkbox list (multi-select) ------------------------------
  const CATEGORY_OPTIONS = [
    { value: "main", zh: "主线任务", en: "Main story" },
    { value: "side", zh: "支线任务", en: "Side quest" },
    { value: "dlc1-main", zh: "DLC1 主线", en: "DLC1 Main" },
    { value: "dlc1-side", zh: "DLC1 支线", en: "DLC1 Side" },
    { value: "dlc2-main", zh: "DLC2 主线", en: "DLC2 Main" },
    { value: "dlc2-side", zh: "DLC2 支线", en: "DLC2 Side" },
    { value: "dlc3-main", zh: "DLC3 主线", en: "DLC3 Main" },
    { value: "dlc3-side", zh: "DLC3 支线", en: "DLC3 Side" },
    { value: "dlc4-main", zh: "DLC4 主线", en: "DLC4 Main" },
    { value: "dlc4-side", zh: "DLC4 支线", en: "DLC4 Side" },
    { value: "companion", zh: "同伴任务", en: "Companion" },
    ...COMPANIONS.map((c) => ({ value: "companion:" + c.key, zh: c.zh, en: c.en, dlc: c.dlc || "", sub: true })),
  ];

  function renderCategoryChecks() {
    const wrap = $("categoryChecks");
    if (!wrap) return;
    wrap.innerHTML = "";
    const mk = (opt) => {
      const label = document.createElement("label");
      label.className = "check-item" + (opt.sub ? " check-sub" : "");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = opt.value;
      input.checked = state.filters.has(opt.value);
      input.addEventListener("change", () => {
        if (input.checked) state.filters.add(opt.value); else state.filters.delete(opt.value);
        render();
      });
      const text = document.createElement("span");
      text.className = "check-name";
      text.textContent = lang === "zh" ? opt.zh : opt.en;
      label.append(input, text);
      if (opt.dlc) {
        const badge = document.createElement("span");
        badge.className = "companion-dlc-badge";
        badge.textContent = opt.dlc;
        label.append(badge);
      }
      wrap.appendChild(label);
    };
    CATEGORY_OPTIONS.forEach(mk);
  }


  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      e.preventDefault(); $("questSearch").focus();
    }
  });

  // Clicking a resource jumps to the sector map with ?focusResource=<name>.
  // The map highlights systems containing it and shows producing colony projects.
  document.addEventListener("click", (e) => {
    const link = e.target.closest(".resource-link");
    if (!link) return;
    e.preventDefault();
    const name = link.dataset.resource || link.textContent;
    const mapUrl = (window.QUEST_MAP_URL || "index.html") + "?focusResource=" + encodeURIComponent(name);
    window.location.href = mapUrl;
  });

  // Shared sidebar width: differs only in which element/handle it drives.
  window.KoronusSidebar?.init();
  window.KoronusSidebar?.attach(document.getElementById("filterSidebar"), {
    resizer: document.getElementById("questSidebarResizer"),
  });

  applyStaticI18n(); render();
  // Deep-link support: ?quest=<id> selects and scrolls to a quest/contract.
  // Used by colony "unlocks a contract" rewards to jump straight to it.
  (function handleQuestDeepLink() {
    let target = null;
    try { target = new URLSearchParams(location.search).get("quest"); } catch (_) {}
    if (!target) return;
    target = decodeURIComponent(target);
    // Reset filters so the target is always visible.
    state.query = ""; state.filters.clear(); state.group = "__all__";
    const search = $("questSearch"); if (search) search.value = "";
    render();
    const q = quests.find((x) => x.id === target) || quests.find((x) => x.name === target) ||
      quests.find((x) => (x.localizationKeys && x.localizationKeys.title) === target);
    if (q) {
      selectQuest(q.id);
      const card = document.querySelector('.quest-card[data-id="' + q.id + '"]');
      if (card && card.scrollIntoView) card.scrollIntoView({ block: "center" });
    }
  })();
})();
