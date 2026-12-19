/* 装备批量检索（batch-search.js）
 * 主页侧栏「加点build」弹层里的「装备批量检索」与装备图鉴顶栏按钮共用同一个弹窗：
 * 粘贴多行名称（每行一个装备 / 特性），自动在侧栏搜索索引、全量装备明细、殖民地特性里检索，
 * 结果沿用侧栏搜索卡片（.search-result-card）的样式，点击按条目类型跳转。
 * 各页面在加载本文件前提供 window.KoronusBatchSearchHost：
 *   language()        -> "zh" | "en"
 *   sidebarEntries()  -> [{ kind:"item"|"trait", title:{zh,en}, context:{zh,en}, altNames:[], uuid, result }]（仅主页）
 *   openSidebarResult(result)
 *   itemEntries()     -> [{ uuid, title:{zh,en}, context:{zh,en} }]（可选，图鉴页用图鉴分类做上下文）
 *   openItem(uuid)
 *   openColonyRef(ref) / openTrait(trait)
 */
(() => {
  if (window.KoronusBatchSearch) return;
  const LS_KEY = "koronus:batch-search-text";

  // ---------- 文本与匹配 ----------
  const normalize = (value) => String(value == null ? "" : value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\u3000]+/g, "")
    .replace(/["'“”‘’「」『』《》〈〉]/g, "")
    .replace(/[()（）[\]【】]/g, "")
    .replace(/[·・•\-—–_,，。.、:：;；!！?？/\\|]/g, "");

  // 同一件装备的 MK 型号写法不统一：名字里是「大脑逆变器 MK“战术家”」，玩家写「大脑逆变器（战术家）」。
  // 去掉双方的 mk 再比一次，能把这类写法接上。
  const normalizeNoMk = (value) => normalize(value).replace(/mk/g, "");

  // 玩家常用别名 / 误记名（uuid -> 额外搜索词），不影响正式名称显示。
  const ITEM_ALIASES = {
    "46da1ebb6b21461cbff80b54e4bfdff1": ["实验性灵能增幅器"],
  };

  const pick = (value, lang) => {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (typeof value !== "object") return String(value);
    return (lang === "en" ? value.en || value.zh : value.zh || value.en) || "";
  };

  function splitLines(text) {
    const out = [];
    const seen = new Set();
    String(text || "").split(/\r?\n/).forEach((raw) => {
      const line = raw
        .replace(/^\s*(?:[-*•·]|\d+\s*[.、)]|[（(]\d+[)）])\s*/, "")
        .trim();
      if (!line) return;
      const key = normalize(line);
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(line);
    });
    return out;
  }

  const sentenceCaseLabels = {
    zh: { item: "物品", trait: "特性" },
    en: { item: "Item", trait: "Trait" },
  };

  const LABELS = () => {
    const lang = currentLang();
    if (lang === "en") {
      return {
        lang,
        title: "Batch item search",
        hint: "One item or trait name per line. Paste to search; click a result to jump.",
        placeholder: "Paste a list of item / trait names, one per line…",
        emptyPrompt: "Paste a list of names to search automatically.",
        noMatch: "No matching entries",
        missing: "Not found",
        similar: "Similar",
        close: "Close",
        summary: (t) => `${t.lines} lines · ${t.hitLines} matched · ${t.results} results (${t.items} items · ${t.traits} traits)${t.missing ? ` · ${t.missing} not found` : ""}`,
      };
    }
    return {
      lang,
      title: "装备批量检索",
      hint: "每行一个装备或特性名，粘贴后自动检索；点击结果跳转。",
      placeholder: "把装备 / 特性名称列表粘贴到这里，每行一个……",
      emptyPrompt: "粘贴名称列表后自动检索。",
      noMatch: "没有匹配的条目",
      missing: "未找到",
      similar: "相近",
      close: "关闭",
      summary: (t) => `共 ${t.lines} 行 · 命中 ${t.hitLines} 行 · 结果 ${t.results} 条（物品 ${t.items} · 特性 ${t.traits}）${t.missing ? ` · 未找到 ${t.missing} 行` : ""}`,
    };
  };

  function host() {
    const h = window.KoronusBatchSearchHost;
    return h && typeof h === "object" ? h : {};
  }

  function currentLang() {
    const h = host();
    try {
      if (typeof h.language === "function") return h.language() === "en" ? "en" : "zh";
      if (typeof h.language === "string") return h.language === "en" ? "en" : "zh";
    } catch (error) {}
    return /^en/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  // ---------- 候选条目 ----------
  let candidateCache = null;

  function buildCandidates() {
    const lang = currentLang();
    if (candidateCache && candidateCache.lang === lang) return candidateCache.list;
    const list = [];
    const add = (candidate) => {
      const names = [];
      const pushName = (value) => {
        if (value == null) return;
        if (Array.isArray(value)) { value.forEach(pushName); return; }
        if (typeof value === "object") { pushName(value.zh); pushName(value.en); return; }
        const text = String(value).trim();
        if (!text) return;
        const key = normalize(text);
        if (!key) return;
        if (names.some((entry) => entry.norm === key)) return;
        names.push({ raw: text, norm: key, noMk: normalizeNoMk(text) });
      };
      pushName(candidate.title);
      (candidate.altNames || []).forEach(pushName);
      if (!names.length) return;
      candidate.keys = names;
      candidate.titlePair = (candidate.title && typeof candidate.title === "object")
        ? candidate.title
        : { zh: String(candidate.title || ""), en: String(candidate.title || "") };
      candidate.contextPair = (candidate.context && typeof candidate.context === "object")
        ? candidate.context
        : { zh: String(candidate.context || ""), en: String(candidate.context || "") };
      candidate.priority = candidate.source === "sidebar" ? 0 : (candidate.kind === "trait" ? 2 : 1);
      list.push(candidate);
    };

    const h = host();

    // 1) 侧栏搜索索引里的装备 / 特性条目（带「在哪拿 / 哪个殖民地给的」上下文与侧栏同款跳转）。
    if (typeof h.sidebarEntries === "function") {
      let entries = [];
      try { entries = h.sidebarEntries() || []; } catch (error) { entries = []; }
      entries.forEach((entry) => {
        if (!entry || (entry.kind !== "item" && entry.kind !== "trait")) return;
        add({
          kind: entry.kind,
          title: entry.title || {},
          context: entry.context || {},
          altNames: entry.altNames || [],
          dlc: entry.dlc || null,
          uuid: entry.uuid || "",
          result: entry.result || null,
          source: "sidebar",
        });
      });
    }

    // 2) 装备明细（全量装备）。图鉴页会先用图鉴条目（带分类上下文），其余明细做兜底。
    const details = ((window.KORONUS_ITEM_DETAILS || {}).items) || {};
    const coveredNames = new Set();
    if (typeof h.itemEntries === "function") {
      let entries = [];
      try { entries = h.itemEntries() || []; } catch (error) { entries = []; }
      entries.forEach((entry) => {
        if (!entry || !entry.uuid) return;
        const name = entry.title || {};
        add({
          kind: "item",
          title: name,
          context: entry.context || {},
          altNames: ITEM_ALIASES[String(entry.uuid || "").toLowerCase()] || [],
          uuid: entry.uuid,
          dlc: entry.dlcTier || null,
          source: "itemdb",
        });
        [name.zh, name.en].forEach((value) => {
          const key = normalize(value);
          if (key) coveredNames.add(key);
        });
      });
    }
    Object.keys(details).forEach((uuid) => {
      const detail = details[uuid];
      if (!detail) return;
      const name = detail.name || {};
      const zhKey = normalize(name.zh);
      const enKey = normalize(name.en);
      if ((zhKey && coveredNames.has(zhKey)) || (enKey && coveredNames.has(enKey))) return;
      const etype = pick(detail.equipmentType, "zh");
      const cargo = pick(detail.cargoType, "zh");
      const etypeEn = pick(detail.equipmentType, "en");
      const cargoEn = pick(detail.cargoType, "en");
      add({
        kind: "item",
        title: name,
        context: {
          zh: ["装备图鉴", etype, cargo].filter(Boolean).join(" · "),
          en: ["Catalog", etypeEn, cargoEn].filter(Boolean).join(" · "),
        },
        altNames: ITEM_ALIASES[String(uuid || "").toLowerCase()] || [],
        uuid,
        dlc: detail.dlcTier || null,
        source: "itemdb",
      });
    });

    // 3) 殖民地特性（项目奖励 / 发展事件 / 调查点特性）。主页侧栏已有的同名条目在去重时优先。
    buildTraitCandidates(add);

    candidateCache = { lang, list };
    return list;
  }

  function buildTraitCandidates(add) {
    const colonyData = window.COLONY_DATA || {};
    const colonies = Array.isArray(colonyData.colonies) ? colonyData.colonies : [];
    const projects = colonyData.projects || {};
    if (!colonies.length && !window.COLONY_DEVELOPMENT_EVENTS && !window.KORONUS_TRAITS) return;
    const rankZh = (rank) => ({ 1: "一", 2: "二", 3: "三", 4: "四", 5: "五" })[Number(rank)] || String(rank);
    const traitSeen = new Set();
    const addTrait = (nameValue, context, ref, traitData) => {
      const pair = nameValue && typeof nameValue === "object"
        ? nameValue
        : { zh: String(nameValue || ""), en: String(nameValue || "") };
      const key = normalize(pair.zh || pair.en);
      if (!key) return;
      if (key === normalize("王朝编年史") || key === normalize("Chronicle of the Protectorate")) return;
      if (traitSeen.has(key)) return;
      traitSeen.add(key);
      add({
        kind: "trait",
        title: pair,
        context,
        ref: ref || null,
        trait: traitData || null,
        source: "trait",
      });
    };

    colonies.forEach((colony) => {
      (colony.projects || []).forEach((projectId) => {
        const project = projects[projectId];
        if (!project) return;
        const ctx = {
          zh: `殖民地${rankZh(project.rank)}级项目${(project.title || {}).zh || ""}`,
          en: `Colony rank ${project.rank} project ${(project.title || {}).en || ""}`,
        };
        (project.rewards || []).forEach((reward) => {
          if (!reward) return;
          const traitField = reward.trait || reward.feature;
          if (!traitField) return;
          const name = traitField.name || traitField;
          addTrait(name, ctx, { systemId: colony.systemId, kind: "project", id: projectId }, {
            id: traitField.id || "",
            name: typeof name === "object" ? name : { zh: String(name), en: String(name) },
            description: traitField.description || null,
          });
        });
      });
    });

    const devData = window.COLONY_DEVELOPMENT_EVENTS || {};
    const devRewardIndex = devData.rewardIndex || {};
    const devRewardDetails = (window.COLONY_REWARD_DETAILS || {}).rewards || {};
    const colonyById = new Map(colonies.map((colony) => [colony.id, colony]));
    const stripRewardText = (text) => String(text).trim()
      .replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "")
      .replace(/\s*[（(][^)）]*[)）]\s*$/, "")
      .replace(/\s*[×xX]\s*\d+\s*$/, "")
      .trim();
    const lookup = new Map();
    Object.keys(devRewardIndex).forEach((label) => {
      const entry = devRewardIndex[label];
      if (!entry || !entry.id) return;
      const key = normalize(label);
      if (key && !lookup.has(key)) lookup.set(key, entry);
    });
    const devRewardEntry = (text) => {
      if (typeof text !== "string") return null;
      const raw = text.trim();
      const name = stripRewardText(raw);
      return devRewardIndex[raw] || devRewardIndex[name]
        || lookup.get(normalize(raw)) || lookup.get(normalize(name)) || null;
    };
    const devDetailEntry = (text) => {
      if (typeof text !== "string") return null;
      const name = stripRewardText(text);
      const list = devRewardDetails[name];
      if (!Array.isArray(list) || !list.length) return null;
      const entry = list[0];
      const type = String(entry.type || "");
      const kind = /Feature|Buff|Trait/.test(type) ? "feature" : (/Item/.test(type) ? "item" : "");
      if (!kind) return null;
      return { kind, id: entry.id, name: entry.name || name, description: entry.description || null };
    };
    (devData.events || []).forEach((event) => {
      const colony = colonyById.get(event.colonyId);
      const systemId = colony ? colony.systemId : null;
      if (!systemId) return;
      const colonyPair = event.colonyName || (colony && colony.title) || {};
      const ctx = {
        zh: `${colonyPair.zh ? `${colonyPair.zh}-` : ""}${rankZh(event.rank)}级发展事件`,
        en: `${colonyPair.en ? `${colonyPair.en} - ` : ""}Rank ${event.rank} development event`,
      };
      const addDevReward = (text) => {
        const entry = devRewardEntry(text) || devDetailEntry(text);
        if (!entry) return;
        const isTrait = entry.kind === "feature" || entry.kind === "trait";
        if (!isTrait) return;
        const pair = entry.name && typeof entry.name === "object"
          ? entry.name
          : { zh: String(entry.name || text), en: String(entry.name || text) };
        addTrait(pair, ctx, { systemId, kind: "development", id: event.id }, {
          id: entry.id || "",
          name: pair,
          description: entry.description || null,
        });
      };
      (event.effects || []).forEach((effect) => {
        if (!effect || !["trait", "feature"].includes(effect.kind)) return;
        const pair = effect.name && typeof effect.name === "object"
          ? effect.name
          : { zh: String(effect.name || ""), en: String(effect.name || "") };
        addTrait(pair, ctx, { systemId, kind: "development", id: event.id }, {
          id: effect.id || "",
          name: pair,
          description: effect.description || null,
        });
      });
      (event.options || []).forEach((option) => {
        if (!option || typeof option !== "object") return;
        [...(option.rewards || []), ...(option.storyRewards || [])].forEach(addDevReward);
      });
    });

    const traits = (window.KORONUS_TRAITS || {}).traits || {};
    Object.keys(traits).forEach((key) => {
      const trait = traits[key];
      if (!trait) return;
      const name = trait.name || { zh: key, en: key };
      addTrait(name, {
        zh: "调查点 / 剧情特性",
        en: "Investigation / story trait",
      }, null, {
        id: trait.id || key,
        name,
        description: trait.description || null,
        effects: Array.isArray(trait.effects) ? trait.effects : [],
        source: trait.source || null,
      });
    });
  }

  // ---------- 匹配 ----------
  const MATCH_LEVELS = [
    ["exact", (key, n) => key.norm === n],
    ["exactNoMk", (key, n, noMk) => Boolean(noMk) && key.noMk === noMk],
    ["prefix", (key, n) => n.length >= 2 && key.norm.startsWith(n)],
    ["prefixNoMk", (key, n, noMk) => noMk.length >= 2 && key.noMk.startsWith(noMk)],
    ["contains", (key, n) => n.length >= 3 && key.norm.includes(n) && n.length / Math.max(key.norm.length, 1) >= 0.34],
    ["containsNoMk", (key, n, noMk) => noMk.length >= 3 && key.noMk.includes(noMk) && noMk.length / Math.max(key.noMk.length, 1) >= 0.34],
  ];

  function matchLine(line, candidates) {
    const n = normalize(line);
    const noMk = normalizeNoMk(line);
    if (!n) return { level: "", hits: [] };
    for (const [level, test] of MATCH_LEVELS) {
      const hits = [];
      for (const candidate of candidates) {
        if (candidate.keys.some((key) => test(key, n, noMk))) hits.push(candidate);
      }
      if (hits.length) return { level, hits: dedupeHits(hits) };
    }
    return { level: "", hits: [] };
  }

  function dedupeHits(hits) {
    const sorted = hits.slice().sort((a, b) => a.priority - b.priority);
    const out = [];
    const seenSidebarContext = new Set();
    const sidebarNames = { item: new Set(), trait: new Set() };
    const seenOther = new Set();
    sorted.forEach((candidate) => {
      const keys = candidate.keys.map((key) => key.norm);
      if (candidate.source === "sidebar") {
        const ctxKey = `${candidate.kind}|${keys[0] || ""}|${normalize(pick(candidate.contextPair, "zh"))}|${normalize(pick(candidate.contextPair, "en"))}`;
        if (seenSidebarContext.has(ctxKey)) return;
        seenSidebarContext.add(ctxKey);
        out.push(candidate);
        keys.forEach((key) => sidebarNames[candidate.kind].add(key));
        return;
      }
      if (keys.some((key) => sidebarNames[candidate.kind].has(key))) return;
      const dedupeKey = candidate.kind === "item" && candidate.uuid
        ? `u:${String(candidate.uuid).toLowerCase()}`
        : `n:${candidate.kind}:${keys[0] || ""}`;
      if (seenOther.has(dedupeKey)) return;
      seenOther.add(dedupeKey);
      out.push(candidate);
    });
    return out;
  }

  // 未命中的行给几个「相近」候选（二元组 Dice 相似度）。
  function bigrams(text) {
    const set = new Set();
    for (let i = 0; i < text.length - 1; i += 1) set.add(text.slice(i, i + 2));
    return set;
  }
  function diceSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const left = bigrams(a);
    const right = bigrams(b);
    let common = 0;
    left.forEach((gram) => { if (right.has(gram)) common += 1; });
    return (2 * common) / (left.size + right.size);
  }
  function suggestCandidates(line, candidates) {
    const n = normalize(line);
    if (n.length < 3) return [];
    const scored = [];
    candidates.forEach((candidate) => {
      let best = 0;
      candidate.keys.forEach((key) => {
        const name = key.norm;
        if (!name) return;
        if (Math.abs(name.length - n.length) > Math.max(4, n.length * 0.5)) return;
        const score = diceSimilarity(n, name);
        if (score > best) best = score;
      });
      if (best >= 0.5) scored.push({ candidate, score: best });
    });
    scored.sort((a, b) => b.score - a.score);
    const out = [];
    const seen = new Set();
    for (const item of scored) {
      const key = `${item.candidate.kind}|${item.candidate.keys[0].norm}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item.candidate);
      if (out.length >= 3) break;
    }
    return out;
  }

  // ---------- 跳转 ----------
  function openCandidate(candidate) {
    const h = host();
    try {
      if (candidate.source === "sidebar" && candidate.result && typeof h.openSidebarResult === "function") {
        h.openSidebarResult(candidate.result);
        return true;
      }
      if (candidate.kind === "item") {
        if (typeof h.openItem === "function") return h.openItem(candidate.uuid, candidate) !== false;
        return false;
      }
      if (candidate.kind === "trait") {
        if (candidate.ref && typeof h.openColonyRef === "function") return h.openColonyRef(candidate.ref) !== false;
        if (typeof h.openTrait === "function") return h.openTrait(candidate.trait || { name: candidate.titlePair }) !== false;
      }
    } catch (error) {
      console.error("[batch-search] open failed", error);
    }
    return false;
  }

  // ---------- 弹窗 ----------
  let modal = null;
  let els = null;
  let isOpen = false;
  let searchTimer = null;
  let saveTimer = null;

  function ensureModal() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "batch-search-backdrop";
    modal.id = "batchSearchModal";
    modal.hidden = true;
    modal.setAttribute("data-no-text-edit", "");
    modal.innerHTML = [
      '<section class="batch-search-panel" role="dialog" aria-modal="true" aria-labelledby="batchSearchTitle">',
      '  <button class="close-button" type="button" data-batch-search-close aria-label="关闭">×</button>',
      '  <header class="batch-search-head">',
      '    <h2 id="batchSearchTitle"></h2>',
      '    <p class="batch-search-hint" id="batchSearchHint"></p>',
      "  </header>",
      '  <textarea class="batch-search-input" id="batchSearchInput" spellcheck="false" autocomplete="off" rows="6"></textarea>',
      '  <div class="batch-search-summary" id="batchSearchSummary"></div>',
      '  <div class="batch-search-results" id="batchSearchResults" role="list"></div>',
      "</section>",
    ].join("\n");
    document.body.appendChild(modal);
    els = {
      panel: modal.querySelector(".batch-search-panel"),
      close: modal.querySelector("[data-batch-search-close]"),
      title: modal.querySelector("#batchSearchTitle"),
      hint: modal.querySelector("#batchSearchHint"),
      input: modal.querySelector("#batchSearchInput"),
      summary: modal.querySelector("#batchSearchSummary"),
      results: modal.querySelector("#batchSearchResults"),
    };
    modal.addEventListener("pointerdown", (event) => {
      if (event.target === modal) close();
    });
    els.close.addEventListener("click", close);
    els.input.addEventListener("input", () => {
      saveTextSoon();
      scheduleSearch();
    });
  }

  function applyLabels() {
    const L = LABELS();
    els.title.textContent = L.title;
    els.hint.textContent = L.hint;
    els.input.placeholder = L.placeholder;
    els.close.setAttribute("aria-label", L.close);
  }

  function saveTextSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveText, 400);
  }
  function saveText() {
    if (!els) return;
    try { localStorage.setItem(LS_KEY, els.input.value || ""); } catch (error) {}
  }
  function loadText() {
    try { return localStorage.getItem(LS_KEY) || ""; } catch (error) { return ""; }
  }

  function scheduleSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runSearch, 160);
  }

  function runSearch() {
    if (!els) return;
    const L = LABELS();
    const text = els.input.value;
    const lines = splitLines(text);
    const results = els.results;
    results.replaceChildren();
    if (!lines.length) {
      els.summary.textContent = "";
      const empty = document.createElement("div");
      empty.className = "batch-search-empty";
      empty.textContent = text.trim() ? L.noMatch : L.emptyPrompt;
      results.appendChild(empty);
      return;
    }
    let candidates = [];
    try { candidates = buildCandidates(); } catch (error) {
      console.error("[batch-search] index failed", error);
    }

    const fragment = document.createDocumentFragment();
    const missing = [];
    let hitLines = 0;
    let itemCount = 0;
    let traitCount = 0;

    lines.forEach((line) => {
      const { hits } = matchLine(line, candidates);
      if (!hits.length) {
        missing.push(line);
        return;
      }
      hitLines += 1;
      const group = document.createElement("div");
      group.className = "batch-search-group";
      const head = document.createElement("div");
      head.className = "batch-search-line";
      const lineText = document.createElement("span");
      lineText.className = "batch-search-line-text";
      lineText.textContent = line;
      const lineCount = document.createElement("span");
      lineCount.className = "batch-search-line-count";
      lineCount.textContent = String(hits.length);
      head.append(lineText, lineCount);
      group.appendChild(head);
      hits.forEach((candidate) => {
        if (candidate.kind === "trait") traitCount += 1;
        else itemCount += 1;
        group.appendChild(resultCard(candidate, L));
      });
      fragment.appendChild(group);
    });

    if (missing.length) {
      const section = document.createElement("div");
      section.className = "batch-search-missing";
      const head = document.createElement("div");
      head.className = "batch-search-missing-head";
      head.textContent = `${L.missing}（${missing.length}）`;
      section.appendChild(head);
      missing.forEach((line) => {
        const row = document.createElement("div");
        row.className = "batch-search-miss-row";
        const name = document.createElement("span");
        name.className = "batch-search-miss-name";
        name.textContent = line;
        row.appendChild(name);
        const suggestions = suggestCandidates(line, candidates);
        if (suggestions.length) {
          const hint = document.createElement("span");
          hint.className = "batch-search-miss-similar";
          hint.textContent = `${L.similar}：`;
          row.appendChild(hint);
          suggestions.forEach((candidate) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "batch-search-suggest";
            button.textContent = pick(candidate.titlePair, L.lang) || candidate.keys[0].raw;
            button.title = pick(candidate.contextPair, L.lang);
            button.addEventListener("click", () => {
              close();
              openCandidate(candidate);
            });
            row.appendChild(button);
          });
        }
        section.appendChild(row);
      });
      fragment.appendChild(section);
    }

    results.appendChild(fragment);
    els.summary.textContent = L.summary({
      lines: lines.length,
      hitLines,
      results: itemCount + traitCount,
      items: itemCount,
      traits: traitCount,
      missing: missing.length,
    });
  }

  function resultCard(candidate, L) {
    const lang = L.lang;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result-card batch-search-card";
    button.setAttribute("role", "listitem");
    const copy = document.createElement("span");
    copy.className = "search-result-copy";
    const title = document.createElement("span");
    title.className = "search-result-title";
    let titleText = pick(candidate.titlePair, lang) || candidate.keys[0].raw;
    if (candidate.source === "sidebar" && candidate.result && window.KoronusText?.label) {
      try {
        const label = window.KoronusText.label(candidate.result.key, lang, titleText);
        if (label) titleText = label;
      } catch (error) {}
    }
    title.textContent = titleText;
    const context = document.createElement("span");
    context.className = "search-result-context";
    context.textContent = pick(candidate.contextPair, lang);
    copy.append(title);
    if (context.textContent) copy.append(context);
    const type = document.createElement("span");
    type.className = "search-result-type";
    type.textContent = sentenceCaseLabels[lang][candidate.kind] || candidate.kind;
    button.append(copy, type);
    const alt = pick(candidate.titlePair, lang === "zh" ? "en" : "zh");
    if (alt && alt !== titleText) button.title = alt;
    button.addEventListener("click", () => {
      close();
      openCandidate(candidate);
    });
    return button;
  }

  function onKeydown(event) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function open() {
    ensureModal();
    applyLabels();
    modal.hidden = false;
    isOpen = true;
    if (!els.input.value) {
      const saved = loadText();
      if (saved) els.input.value = saved;
    }
    runSearch();
    document.addEventListener("keydown", onKeydown, true);
    requestAnimationFrame(() => {
      try {
        els.input.focus({ preventScroll: true });
        els.input.setSelectionRange(els.input.value.length, els.input.value.length);
      } catch (error) {}
    });
  }

  function close() {
    if (!modal || !isOpen) return;
    modal.hidden = true;
    isOpen = false;
    document.removeEventListener("keydown", onKeydown, true);
    saveText();
  }

  // 入口按钮统一用 data-batch-search-open 标记（加点build 弹层 / 图鉴顶栏）。
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-batch-search-open]") : null;
    if (!target) return;
    event.preventDefault();
    open();
  });

  window.KoronusBatchSearch = {
    open,
    close,
    isOpen: () => isOpen,
    invalidate: () => { candidateCache = null; },
  };
})();