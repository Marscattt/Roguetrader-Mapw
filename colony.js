/* Koronus Colony Interface — Warhammer 40K: Rogue Trader colony management panel.
 * Exposes window.KoronusColony = { open(systemId, language), close(), setLanguage(lang) }.
 * Data source: window.COLONY_DATA (assets/data/colonies.js)
 */
(function () {
  "use strict";

  var UI = {
    zh: {
      title: "殖民地管理",
      subtitle: "行商浪人 · 殖民地发展终端",
      events: "发展事件",
      eventsTitle: "殖民地随机事件",
      projects: "发展项目",
      characteristics: "殖民地特征",
      traits: "殖民地特质 / 资源",
      gearRewards: "获得装备",
      passiveRewards: "被动特性",
      efficiency: "效率",
      complacency: "满意度",
      security: "安全",
      rank: "等级",
      segments: "区段",
      requirements: "限制条件",
      rewards: "奖励",
      availability: "可用条件",
      triggers: "触发条件",
      choices: "可选结果",
      repeatable: "可重复",
      once: "一次性",
      addProject: "自定项目",
      addProjectHint: "手动填入临时项目（仅本次有效）",
      fieldName: "项目名称",
      fieldReward: "奖励文字",
      fieldLimit: "限制文字",
      confirm: "确认填入",
      cancel: "取消",
      selected: "已选取",
      built: "初始建筑",
      emptyName: "（未命名项目）",
      noTrigger: "无特定触发条件",
      noData: "暂无数据",
      noChoice: "无选项",
      rankFilter: "等级筛选",
      all: "全部",
      development: "发展",
      close: "关闭",
      closeHint: "关闭面板 (Esc)",
      dataMissing: "殖民地数据尚未加载（window.COLONY_DATA 缺失）。",
      unknownColony: "未找到该星系对应的殖民地：",
      selectedCount: "已选取项目：",
      passiveCount: "被动特性",
      featureRecord: "特性记录",
      description: "描述",
      flavor: "风味文本",
      noneSelected: "尚未选取项目",
      custom: "自定义",
      startProject: "起始",
      level: "级",
      projectCount: "项目数量",
      eventCount: "事件数量",
      layoutHorizontal: "横排布局",
      layoutVertical: "竖排布局",
      chapterFourUnlock: "第四章解锁",
      devEventsButton: "发展事件",
      traitVariants: "该特性在不同事件选项下的记录",
      noDetail: "这条奖励没有独立属性数据。",
      fromProject: "来源项目",
      fromColony: "所属殖民地",
      // new
      prerequisite: "前置项目",
      chooseOne: "任选其一前置",
      conflict: "互斥项目",
      crossColony: "跨殖民地",
      blocked: "不满足条件",
      blockedReason: "无法选取",
      locked: "已锁定",
      unlockHint: "需满足条件后方可选取",
      clickToJump: "点击查看详情 / 跳转至该殖民地",
      liveStats: "当前选取结果",
      netResources: "资源净变化",
      profitFactor: "利润因子",
      base: "基础",
      delta: "变化",
      effect: "效果",
      condition: "条件",
      nextText: "后续",
      resultTitle: "结局",
      stellaDialogue: "斯特拉对话",
      responseLabel: "你的回应",
      showCond: "显示条件",
      selectCond: "选择条件",
      eventBody: "事件正文",
      targetAnotherColony: "（属于另一殖民地，点击跳转）",
      affectsColony: "作用殖民地",
      noReq: "无",
      storyRewards: "剧情发放",
      contractReward: "解锁合约",
      noExtraRewards: "该事件为剧情收尾，游戏原生数据未配置额外奖励。",
      requirementMet: "已满足",
      requirementUnmet: "未满足",
      contract: "解锁合约",
      jumpToContract: "点击跳转到任务页的合约详情",
      choiceStats: "殖民地属性",
      choiceGear: "装备 / 特性",
      choiceOther: "其他"
    },
    en: {
      title: "Colony Management",
      subtitle: "Rogue Trader · Colonial Development Terminal",
      events: "Development Events",
      eventsTitle: "Random Colony Events",
      projects: "Development Projects",
      characteristics: "Colony Characteristics",
      traits: "Colony Traits / Resources",
      gearRewards: "Equipment gained",
      passiveRewards: "Passive traits",
      efficiency: "Efficiency",
      complacency: "Complacency",
      security: "Security",
      rank: "Rank",
      segments: "Segments",
      requirements: "Requirements",
      rewards: "Rewards",
      availability: "Availability",
      triggers: "Triggers",
      choices: "Choices",
      repeatable: "Repeatable",
      once: "One-time",
      addProject: "Custom Project",
      addProjectHint: "Add a temporary project to this grid (session only)",
      fieldName: "Project name",
      fieldReward: "Reward text",
      fieldLimit: "Requirement text",
      confirm: "Add to grid",
      cancel: "Cancel",
      selected: "Selected",
      built: "Starting project",
      emptyName: "(Untitled project)",
      noTrigger: "No specific trigger",
      noData: "No data",
      noChoice: "No choices",
      rankFilter: "Rank filter",
      all: "All",
      development: "Development",
      close: "Close",
      closeHint: "Close panel (Esc)",
      dataMissing: "Colony data not loaded (window.COLONY_DATA missing).",
      unknownColony: "No colony found for system: ",
      selectedCount: "Selected projects: ",
      passiveCount: "Passive traits",
      featureRecord: "Trait record",
      description: "Description",
      flavor: "Flavour text",
      noneSelected: "No projects selected",
      custom: "Custom",
      startProject: "Starting",
      level: "",
      projectCount: "Projects",
      eventCount: "Events",
      layoutHorizontal: "Horizontal",
      layoutVertical: "Vertical",
      chapterFourUnlock: "Chapter 4 unlock",
      devEventsButton: "Development events",
      traitVariants: "Records of this trait under different event choices",
      noDetail: "This reward has no standalone attribute data.",
      fromProject: "Source project",
      fromColony: "Colony",
      prerequisite: "Prerequisite",
      chooseOne: "Any-of prerequisite",
      conflict: "Mutually exclusive",
      crossColony: "Cross-colony",
      blocked: "Requirements unmet",
      blockedReason: "Cannot select",
      locked: "Locked",
      unlockHint: "Meet the requirements to select",
      clickToJump: "Click for details / jump to that colony",
      liveStats: "Current selection result",
      netResources: "Net resource change",
      profitFactor: "Profit Factor",
      base: "Base",
      delta: "Change",
      effect: "Effect",
      condition: "Condition",
      nextText: "Aftermath",
      resultTitle: "Outcome",
      stellaDialogue: "Stella Dialogue",
      responseLabel: "Your reply",
      showCond: "Show condition",
      selectCond: "Select condition",
      eventBody: "Event text",
      targetAnotherColony: " (in another colony, click to jump)",
      affectsColony: "Affects colony",
      noReq: "None",
      storyRewards: "Granted in story",
      contractReward: "Unlocks contract",
      noExtraRewards: "This is the colony's closing story event; the native data grants no extra reward.",
      requirementMet: "Met",
      requirementUnmet: "Unmet",
      contract: "Unlocks contract",
      jumpToContract: "Click to open the contract on the quest page",
      choiceStats: "Colony attributes",
      choiceGear: "Gear / Traits",
      choiceOther: "Other"
    }
  };

  var RANK_LABELS = {
    zh: ["一级", "二级", "三级", "四级", "五级"],
    en: ["I", "II", "III", "IV", "V"]
  };

  // Requirement kinds that express a dependency on another project.
  var PREREQ_KINDS = {
    RequirementBuiltProjectInColony: "prerequisite",
    RequirementBuiltProjectGlobal: "prerequisite",
    RequirementBuiltAtLeastOneOfProjects: "chooseOne",
    RequirementNotBuiltProjectInColony: "conflict"
  };

  // 顶部殖民地标题后的括号小字：按殖民地 id 固定，避免依赖数据里没有的 type 字段。
  var COLONY_SUBTITLES = {
    "47400e8140a3434882459f2c95b54b7f": "农业星球", // 加努斯
    "876fc13fdc10492b8444e045ac8f9ecc": "工业星球", // 基亚瓦伽马星
    "e433f1613297486cb6ddec834f37dd95": "首都星球", // 达戈努斯
    "0a8a3c9ea1b444118d33ebcc24db10f7": "监狱星球", // 维博斯六号星
    "883a5e2be9384e9f941ec3abf65f5d73": "宗教星球", // 荒寂岩地
    "1468158c888e4500b79a50bb393d2851": "DLC3" // 扎尔科夫
  };

  // 顶部殖民地标签前的图标。用线稿 SVG 而不是 emoji，保证在金色边框和
  // 激活态的深色文字上都能跟随 currentColor。
  var COLONY_ICON_SVG = {
    apple:
      '<path d="M12 8.3c-1.2-1.7-3.7-2-5.1-.4-1.9 2.2-1.5 6.2.7 9 1.1 1.4 2.6 2.2 3.6 1.4.5-.4 1.1-.4 1.6 0 1 .8 2.5 0 3.6-1.4 2.2-2.8 2.6-6.8.7-9-1.4-1.6-3.9-1.3-5.1.4z"/>' +
      '<path d="M12 8.3c0-2 .8-3.5 2.3-4.4"/>' +
      '<path d="M14.1 3.9c1.4-.2 2.5.4 3 1.7-1.5.3-2.6-.3-3-1.7z"/>',
    gear:
      '<path d="M19.1 12.9a7 7 0 0 0 0-1.8l2-1.6-1.9-3.3-2.4 1a7 7 0 0 0-1.6-.9L14.9 3h-3.8l-.4 2.4a7 7 0 0 0-1.6.9l-2.4-1L4.8 8.6l2 1.6a7 7 0 0 0 0 1.8l-2 1.6 1.9 3.3 2.4-1c.5.4 1 .7 1.6.9l.4 2.4h3.8l.4-2.4c.6-.2 1.1-.5 1.6-.9l2.4 1 1.9-3.3z"/>' +
      '<circle cx="12" cy="12" r="3.2"/>',
    city:
      '<path d="M3 21h18"/>' +
      '<path d="M5 21V10h4v11"/>' +
      '<path d="M9 21V4h6v17"/>' +
      '<path d="M15 21v-7h4v7"/>' +
      '<path d="M6.5 13h1M6.5 16.5h1M11 7h2M11 10.5h2M11 14h2M16.5 17h1"/>',
    cross:
      '<path d="M10 3h4v6h6v4h-6v8h-4v-8H4V9h6z"/>',
    cuffs:
      // 参考实物手铐：两个铐环、上方锁体，顶部短链相连。
      '<circle cx="6.7" cy="14" r="4.4"/>' +
      '<circle cx="17.3" cy="14" r="4.4"/>' +
      '<rect x="7" y="7.6" width="3.2" height="2.6" rx="0.7"/>' +
      '<rect x="13.8" y="7.6" width="3.2" height="2.6" rx="0.7"/>' +
      '<path d="M10.2 8.9h3.6"/>' +
      '<path d="M10.3 5.6c.5-.7 1.1-.7 1.6 0 .5.7 1.1.7 1.6 0"/>' +
      '<path d="M11.1 6.4v1.2M12.7 6.4v1.2"/>',
    cageFlower:
      '<path d="M6 20h12"/>' +
      '<path d="M7.5 20v-6a4.5 4.5 0 0 1 9 0v6"/>' +
      '<path d="M10 20v-6M14 20v-6"/>' +
      '<path d="M8 14h8M8 17h8"/>' +
      '<path d="M12 14V9.5"/>' +
      '<path d="M12 4.8c1.2 0 2 1 1.7 2.2 1.1-.5 2.3.2 2.3 1.4 0 1.2-1.2 1.9-2.3 1.4.3 1.2-.5 2.2-1.7 2.2s-2-1-1.7-2.2c-1.1.5-2.3-.2-2.3-1.4 0-1.2 1.2-1.9 2.3-1.4-.3-1.2.5-2.2 1.7-2.2z"/>' +
      '<circle cx="12" cy="7.4" r="1.1"/>'
  };

  var COLONY_ICONS = {
    "47400e8140a3434882459f2c95b54b7f": "apple", // 加努斯
    "876fc13fdc10492b8444e045ac8f9ecc": "gear", // 基亚瓦伽马星
    "e433f1613297486cb6ddec834f37dd95": "city", // 达戈努斯
    "0a8a3c9ea1b444118d33ebcc24db10f7": "cuffs", // 维博斯六号星
    "883a5e2be9384e9f941ec3abf65f5d73": "cross", // 荒寂岩地
    "1468158c888e4500b79a50bb393d2851": "cageFlower" // 扎尔科夫
  };

  function colonyIconMarkup(colony) {
    var key = COLONY_ICONS[colony && colony.id] || "city";
    return '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">' +
      COLONY_ICON_SVG[key] + '</svg>';
  }

  var state = {
    language: "zh",
    systemId: null,
    colony: null,
    customProjects: {}, // systemId -> array of custom project objects
    selected: {}, // colonyId -> Set of guids (session only)
    detail: null, // {kind:'project'|'event', id, colonyId}
    eventRank: "all",
    verticalLayout: (function () {
      try { return localStorage.getItem("koronus:colony-layout") === "vertical"; } catch (e) { return false; }
    })(),
    toastTimer: null,
    animTimer: null,
    open: false
  };

  var dom = null;

  function t(key) {
    return (UI[state.language] && UI[state.language][key]) || UI.zh[key] || key;
  }

  function langText(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    return (state.language === "en" ? value.en || value.zh : value.zh || value.en) || "";
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function data() {
    return window.COLONY_DATA || null;
  }

  // 殖民地面板是同一个 DOM 壳里换内容：同一条 "项目 #1" 在不同殖民地里不是
  // 同一句话。把当前殖民地（以及打开中的详情）交给文本编辑器当作用域，
  // 避免两个殖民地共用一条文字覆盖记录。
  window.KoronusColonyScope = function () {
    if (!state.open) return "";
    var scope = "colony:" + (state.colony && state.colony.id ? state.colony.id : "none");
    if (state.detail) scope += "|" + state.detail.kind + ":" + state.detail.id;
    return scope;
  };

  // 语义键：文本编辑器按 key 保存，切殖民地 / 重绘后仍能对上同一句。
  function textKey(key, fallback) {
    return ' data-text-key="' + esc(key) + '" data-text-fallback="' + esc(fallback || "") + '"';
  }

  // 发展事件里的奖励是纯字符串（"获得 奇特的装饰" / "特性：王朝编年史"），
  // 没有 id。这里用名称反查一份索引，只把确实能打开奖励的行做成可点击。
  var rewardNameCache = null;
  function rewardNameIndex() {
    if (rewardNameCache) return rewardNameCache;
    var map = { zh: {}, en: {}, lookup: { zh: {}, en: {} } };
    function add(kind, id, name) {
      if (!id || !name) return;
      ["zh", "en"].forEach(function (lang) {
        var value = typeof name === "string" ? name : name[lang] || name.zh || name.en;
        if (!value) return;
        var label = String(value).trim();
        if (!label) return;
        var hit = { kind: kind, id: id };
        if (!map[lang][label]) map[lang][label] = hit;
        // 事件数据里的装备名常少引号/多空格（“EF终极十八重悖论”认知仿真模拟器
        // vs EF终极十八重悖论认知仿真模拟器），再建一份去标点的宽松索引。
        var lookupKey = rewardLookupKey(label);
        if (lookupKey && !map.lookup[lang][lookupKey]) map.lookup[lang][lookupKey] = hit;
      });
    }
    function visit(value) {
      if (!value || typeof value !== "object") return;
      if (value.feature && value.feature.id) add("feature", value.feature.id, value.feature.name);
      if (value.trait && value.trait.id) add("trait", value.trait.id, value.trait.name);
      if (value.item && value.item.id) add("item", value.item.id, value.item.name);
      if (Array.isArray(value)) value.forEach(visit);
      else Object.keys(value).forEach(function (k) { visit(value[k]); });
    }
    visit(data());
    visit(window.COLONY_DEVELOPMENT_EVENTS);
    var details = window.KORONUS_ITEM_DETAILS;
    var items = details && (details.items || details);
    if (items && typeof items === "object") {
      Object.keys(items).forEach(function (id) { add("item", id, items[id] && items[id].name); });
    }
    // 发展事件的奖励只给了名字（"特性：王朝编年史" / "获得 坚甲碎片"），
    // 这里把奖励详情表里的名称也编进索引，让它们能挂上 id 打开详情。
    var rewardDetails = window.COLONY_REWARD_DETAILS;
    var rewardMap = rewardDetails && rewardDetails.rewards;
    if (rewardMap && typeof rewardMap === "object") {
      Object.keys(rewardMap).forEach(function (label) {
        var list = rewardMap[label];
        if (!Array.isArray(list) || !list.length) return;
        var entry = list.filter(function (e) { return e && e.id; })[0];
        if (!entry) return;
        var kind = entry.type === "BlueprintColonyTrait" ? "trait"
          : entry.type === "BlueprintFeature" ? "feature" : "item";
        add(kind, entry.id, entry.name || label);
      });
    }
    // 发展事件的奖励索引（名字 -> native id），覆盖奖励详情表里没有的
    // 特性/装备，让事件里的 chip 也能直接绑定。
    var devIndex = window.COLONY_DEVELOPMENT_EVENTS && window.COLONY_DEVELOPMENT_EVENTS.rewardIndex;
    if (devIndex && typeof devIndex === "object") {
      Object.keys(devIndex).forEach(function (label) {
        var entry = devIndex[label];
        if (entry && entry.id) add(entry.kind, entry.id, entry.name || label);
      });
    }
    // 装备图鉴里还有大量只存在于图鉴、商人或掉落表里的装备，发展事件
    // 只写名字时也必须能反查到 uuid，否则会退化成“没有数据条目”的纯文本。
    var catalog = window.KORONUS_EQUIPMENT_CATALOG;
    function addCatalogItem(item) {
      if (item && item.uuid) add("item", item.uuid, item.name);
    }
    if (catalog) {
      if (Array.isArray(catalog.categories)) {
        catalog.categories.forEach(function (top) {
          (top.subcategories || []).forEach(function (sub) {
            (sub.items || []).forEach(addCatalogItem);
          });
        });
      }
      if (Array.isArray(catalog.items)) catalog.items.forEach(addCatalogItem);
    }
    rewardNameCache = map;
    return map;
  }

  // "获得 奇特的装饰" / "特性：王朝编年史" / "专家解密者（×2）" -> {kind,id}
  function rewardTarget(text) {
    var raw = String(text == null ? "" : text).trim();
    if (!raw) return null;
    // 资源开销（"消耗 精金"）交给资源索引处理，别误判成同名装备。
    if (/^(消耗|花费|减少)/.test(raw)) return null;
    var candidates = [raw];
    var stripped = raw.replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "").trim();
    if (stripped && stripped !== raw) candidates.push(stripped);
    candidates = candidates.concat(candidates.map(function (value) {
      return value.replace(/\s*[（(][^)）]*[)）]\s*$/, "").replace(/\s*[×xX]\s*\d+$/, "").trim();
    }));
    var index = rewardNameIndex();
    var langs = state.language === "en" ? ["en", "zh"] : ["zh", "en"];
    for (var i = 0; i < candidates.length; i++) {
      var key = candidates[i];
      if (!key) continue;
      for (var j = 0; j < langs.length; j++) {
        var langIndex = index[langs[j]];
        var hit = langIndex && langIndex[key];
        if (!hit) {
          var lookupKey = rewardLookupKey(key);
          hit = lookupKey && index.lookup && index.lookup[langs[j]] && index.lookup[langs[j]][lookupKey];
        }
        if (hit) return hit;
      }
    }
    return null;
  }

  function rewardAttr(target) {
    if (!target) return "";
    var attr = target.kind === "item" ? "data-item-id" : target.kind === "feature" ? "data-feature-id" : "data-trait-id";
    return " " + attr + '="' + esc(target.id) + '"';
  }

  // 殖民地项目里的声望用的是蓝图内部名（Kasballica / ShipVendor ...），
  // 这里统一换成游戏内中文阵营名，并挂到对应声望商人上。
  var REPUTATION_FACTIONS = {
    Kasballica: { zh: "卡斯巴利卡", en: "Kasballica", merchant: "merchant-6f47d240ae65" },
    ShipVendor: { zh: "帝国海军", en: "Imperial Navy", merchant: "merchant-9ad977fdb4ad" },
    Pirates: { zh: "虚空协联", en: "Void Union", merchant: "merchant-6acf93b5fcce" },
    Drusians: { zh: "圣德鲁苏斯", en: "Drusians", merchant: "merchant-eb5a3f4364a2" },
    Explorators: { zh: "开拓者", en: "Explorators", merchant: "merchant-a408822526b7" }
  };
  function reputationInfo(text) {
    var raw = String(text == null ? "" : text);
    var hit = raw.match(/^(Kasballica|ShipVendor|Pirates|Drusians|Explorators)\s*(?:声望|reputation)/i);
    if (!hit) return null;
    var key = Object.keys(REPUTATION_FACTIONS).find(function (k) {
      return k.toLowerCase() === hit[1].toLowerCase();
    });
    if (!key) return null;
    var faction = REPUTATION_FACTIONS[key];
    var tail = raw.slice(hit[0].length);
    var label = (state.language === "en" ? faction.en + " reputation" : faction.zh + "声望") + tail;
    return { label: label, merchantId: faction.merchant };
  }

  // A contract unlocked by a development-event choice opens the matching
  // contract in the quest log via quests.html?quest=<quest id>.
  function contractLink(contract) {
    if (!contract || !contract.id) return "";
    var name = contract[state.language === "en" ? "nameEn" : "name"] || contract.name || "";
    return '<a class="colony-contract-link contract-link" data-quest="' + esc(contract.id) + '" href="quests.html?quest=' +
      esc(encodeURIComponent(contract.id)) + '" title="' + esc(t("contractReward")) + '：' + esc(name) + '">' +
      esc(t("contractReward")) + '：' + esc(name) + '</a>';
  }

  // 详情面板里的一行奖励：能打开的用 chip，其余保持纯文本。
  function rewardChip(text) {
    var rep = reputationInfo(text);
    if (rep) {
      return '<span class="colony-reward-chip is-clickable is-reputation" role="button" tabindex="0" data-merchant-id="' + esc(rep.merchantId) + '">' + esc(rep.label) + '</span>';
    }
    var target = rewardTarget(text);
    var safe = esc(text == null ? "" : text);
    if (!target) return linkResources(text);
    return '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '"' + rewardAttr(target) + '>' + safe + '</span>';
  }

  // 项目瓦片太小，用带下划线的内联链接而不是整块 chip。
  function rewardInline(text) {
    var rep = reputationInfo(text);
    if (rep) {
      return '<span class="colony-tile-link is-reputation" role="button" tabindex="0" data-merchant-id="' + esc(rep.merchantId) + '">' + esc(rep.label) + '</span>';
    }
    var target = rewardTarget(text);
    var safe = esc(text == null ? "" : text);
    if (!target) return safe;
    return '<span class="colony-tile-link" role="button" tabindex="0" data-reward-name="' + esc(text) + '"' + rewardAttr(target) + '>' + safe + '</span>';
  }

  // Turn a resource name inside text into a clickable link that focuses the
  // resource on the sector map (same behaviour as quest contract resources).
  function resourceAliases() {
    var idx = window.RESOURCE_INDEX;
    if (!idx || !Array.isArray(idx.resources)) return [];
    var seen = {}, out = [];
    idx.resources.forEach(function (r) {
      [r.name && r.name.zh, r.name && r.name.en].concat(r.aliases || []).forEach(function (a) {
        if (a && !seen[a]) { seen[a] = r.name && r.name.zh || a; out.push(a); }
      });
    });
    return out.sort(function (a, b) { return b.length - a.length; });
  }
  function linkResources(text) {
    var raw = String(text == null ? "" : text);
    if (!raw) return "";
    var alias = resourceAliases().find(function (a) { return raw.indexOf(a) >= 0; });
    if (!alias) return esc(raw);
    var res = null, idx = window.RESOURCE_INDEX;
    if (idx && Array.isArray(idx.resources)) {
      res = idx.resources.find(function (r) {
        return (r.name && (r.name.zh === alias || r.name.en === alias)) ||
          (r.aliases || []).indexOf(alias) >= 0;
      });
    }
    var canonical = (res && res.name && res.name[state.language]) || alias;
    var at = raw.indexOf(alias);
    return esc(raw.slice(0, at)) +
      '<a class="resource-link" href="#" data-resource="' + esc(canonical) + '">' + esc(canonical) + '</a>' +
      esc(raw.slice(at + alias.length));
  }

  // Reward / requirement line: resources become links; native equipment,
  // features and colony traits open their detail panels.
  function rewardLine(r) {
    var text = (r && (r.text || r.kind)) || "";
    // 部分项目同时带 RewardItem 和数量为 0 的 RewardConsumable，
    // 0 数量的那条是重复项，直接不渲染。
    if (/[×xX]\s*0\s*$/.test(String(text))) return "";
    var rep = reputationInfo(text);
    if (rep) {
      return '<span class="colony-reward-chip is-clickable is-reputation" role="button" tabindex="0" data-merchant-id="' + esc(rep.merchantId) + '">' + esc(rep.label) + '</span>';
    }
    var body = linkResources(text);
    if (!r) return body;
    var attr = "";
    if (r.kind === "RewardAddFeature" && r.feature && r.feature.id) attr = ' data-feature-id="' + esc(r.feature.id) + '"';
    else if (r.kind === "RewardItem" && r.item && r.item.id) attr = ' data-item-id="' + esc(r.item.id) + '"';
    else if (r.kind === "RewardColonyTrait" && r.trait && r.trait.id) attr = ' data-trait-id="' + esc(r.trait.id) + '"';
    return attr ? '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '"' + attr + '>' + body + '</span>' : body;
  }

  function colonies() {
    var d = data();
    return d && Array.isArray(d.colonies) ? d.colonies : [];
  }

  function projectById(guid) {
    if (!guid) return null;
    var d = data();
    if (!d || !d.projects) return null;
    if (Array.isArray(d.projects)) return d.projects.find(function (p) { return p.id === guid; }) || null;
    return d.projects[guid] || null;
  }

  function events() {
    var d = data();
    return d && Array.isArray(d.events) ? d.events : [];
  }

  function rankLabel(rank) {
    var index = Math.max(1, Math.min(5, Number(rank) || 1)) - 1;
    return RANK_LABELS[state.language][index];
  }

  // ---- dependency helpers -------------------------------------------------

  // Normalise a requirement's referenced project ids into an array of guids.
  function requirementProjectIds(req) {
    if (!req) return [];
    var out = [];
    function add(x) {
      if (!x) return;
      if (typeof x === "string") { if (out.indexOf(x) < 0) out.push(x); }
      else if (typeof x === "object") {
        var id = x.id || x.guid || x.projectId || x.assetId || x.m_BuiltProject || x.m_NotBuiltProject;
        if (id && out.indexOf(id) < 0) out.push(id);
      }
    }
    [req.project, req.projects, req.projectIds, req.m_BuiltProject, req.m_NotBuiltProject].forEach(function (v) {
      if (Array.isArray(v)) v.forEach(add); else add(v);
    });
    // new schema may also nest objects with {id,name}
    if (req.guids) [].concat(req.guids).forEach(add);
    return out;
  }

  function isDependency(req) {
    return !!(req && req.kind && PREREQ_KINDS[req.kind]);
  }

  function dependencyKindLabel(req) {
    var k = PREREQ_KINDS[req.kind];
    return k === "prerequisite" ? t("prerequisite") : k === "chooseOne" ? t("chooseOne") : t("conflict");
  }

  // Which colonies have a project with the given guid actually selected?
  // NOTE: `starting` in the game data means "available at rank 1 / opening
  // choice", NOT already built. Three starting projects are mutually exclusive
  // and the player picks one, so they must NOT count as built by default.
  function colonyHasProject(colonyId, guid) {
    var set = state.selected[colonyId];
    return !!(set && set.has(guid));
  }

  // Find the colony that contains a project guid (for jump-to).
  function colonyOfProject(guid) {
    var match = colonies().find(function (c) { return (c.projects || []).indexOf(guid) >= 0; });
    if (match) return match;
    // some projects are not in any colony list; fall back to reward m_Colony
    return null;
  }

  // Return {ok:bool, reason:string} for selecting this project.
  function selectionStatus(project) {
    if (!state.colony) return { ok: true, reason: "" };
    var selfId = state.colony.id;
    var reqs = project.requirements || [];
    var problems = [];
    reqs.forEach(function (req) {
      if (!isDependency(req)) return;
      var ids = requirementProjectIds(req);
      var kind = PREREQ_KINDS[req.kind];
      if (kind === "prerequisite") {
        // Must have at least one of the referenced projects built in the correct colony.
        var cross = req.crossColony || req.kind === "RequirementBuiltProjectGlobal";
        var ok = ids.some(function (gid) {
          if (cross) {
            return colonies().some(function (c) { return colonyHasProject(c.id, gid); });
          }
          return colonyHasProject(selfId, gid);
        });
        if (!ok) {
          var label = ids.map(projectName).filter(Boolean).join(" / ") || (req.text || "");
          problems.push(t("prerequisite") + "：" + label);
        }
      } else if (kind === "chooseOne") {
        var okAny = ids.some(function (gid) { return colonyHasProject(selfId, gid); });
        if (!okAny) {
          var label2 = ids.map(projectName).filter(Boolean).join(" / ") || (req.text || "");
          problems.push(t("chooseOne") + "：" + label2);
        }
      } else if (kind === "conflict") {
        var bad = ids.filter(function (gid) { return colonyHasProject(selfId, gid); });
        if (bad.length) {
          var label3 = bad.map(projectName).filter(Boolean).join(" / ") || (req.text || "");
          problems.push(t("conflict") + "：" + label3);
        }
      }
    });
    return { ok: problems.length === 0, reason: problems.join("；") };
  }

  function projectName(guid) {
    var p = projectById(guid);
    return p ? (langText(p.title) || p.name || "") : "";
  }

  // ---- live stats ---------------------------------------------------------

  function signedInt(text) {
    var m = String(text == null ? "" : text).match(/([+\-]?\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  // Compute current colony stats/resources from initial + selected projects.
  function rewardStat(rew) {
    // new schema carries a clean signed count; fall back to parsing text.
    if (typeof rew.count === "number") return rew.count;
    if (rew.detail && typeof rew.detail.count === "number") return rew.detail.count;
    return signedInt(rew.text);
  }

  function computeLiveStats() {
    if (!state.colony) return null;
    var initial = state.colony.initial || {};
    var stats = {
      efficiency: Number(initial.efficiency) || 0,
      contentment: Number(initial.contentment) || 0,
      security: Number(initial.security) || 0
    };
    var resources = {};
    (state.colony.resources || []).forEach(function (r) {
      var name = langText(r) || r.zh || r.en;
      if (name) resources[name] = Number(r.count) || 0;
    });
    var pfDelta = 0;
    var set = selectedSet(state.colony.id);
    var selfId = state.colony.id;
    set.forEach(function (guid) {
      var p = getProjectForCurrent(guid);
      if (!p) return;
      // costs from requirements
      (p.requirements || []).forEach(function (req) {
        if (req.kind === "RequirementResourceUseProject") {
          var name = (req.resource && langText(req.resource.name)) || "";
          var amt = typeof req.count === "number" ? req.count : 0;
          if (!name || !amt) {
            var m = String(req.text || "").match(/(\S+)\s*[×x]\s*(\d+)/);
            if (m) { name = m[1].trim(); amt = parseInt(m[2], 10); }
          }
          if (name) resources[name] = (resources[name] || 0) - amt;
        } else if (req.kind === "RequirementProfitFactorCost") {
          pfDelta -= Math.abs(rewardStat(req));
        }
      });
      // gains from rewards (skip cross-colony effects targeting another colony)
      (p.rewards || []).forEach(function (rew) {
        var target = (rew.detail && rew.detail.colony) || rew.colonyId || rew.colony || rew.m_Colony || null;
        if (target && target !== selfId) return; // effect belongs to another colony
        var kind = rew.kind || "";
        var n = rewardStat(rew);
        if (kind === "RewardChangeStatEfficiency") stats.efficiency += n;
        else if (kind === "RewardChangeStatContentment") stats.contentment += n;
        else if (kind === "RewardChangeStatSecurity") stats.security += n;
        else if (kind === "RewardProfitFactor") pfDelta += n;
        else if (kind === "RewardResourceProject" || kind === "RewardResourceNotFromColony" || kind === "RewardCargo") {
          var name2 = (rew.resource && langText(rew.resource.name)) || "";
          if (!name2) {
            var m2 = String(rew.text || "").match(/([+\-]?\d+)\s+(.+)/);
            if (m2) { name2 = m2[2].trim(); n = parseInt(m2[1], 10); }
          }
          if (name2) resources[name2] = (resources[name2] || 0) + n;
        }
      });
    });
    return { stats: stats, resources: resources, pfDelta: pfDelta };
  }

  // ---- dom / rendering ----------------------------------------------------

  function ensureDom() {
    if (dom) return dom;
    var root = document.getElementById("colonyView");
    if (!root) {
      root = document.createElement("div");
      root.id = "colonyView";
      root.className = "colony-view";
      root.hidden = true;
      document.body.appendChild(root);
    }
    root.innerHTML =
      '<div class="colony-backdrop" data-colony-close></div>' +
      '<section class="colony-panel" role="dialog" aria-modal="true" aria-label="' + esc(t("title")) + '">' +
        '<header class="colony-topbar">' +
          '<div class="colony-brand">' +
            '<div><div class="colony-eyebrow">' + esc(t("subtitle")) + '</div>' +
            '<h2 class="colony-brand-title">' + esc(t("title")) + '</h2></div>' +
          '</div>' +
          '<nav class="colony-tabs" id="colonyTabs" aria-label="' + esc(t("title")) + '"></nav>' +
          '<button class="colony-close" type="button" data-colony-close title="' + esc(t("closeHint")) + '" aria-label="' + esc(t("close")) + '">✕</button>' +
        '</header>' +
        '<div class="colony-body">' +
          '<aside class="colony-column colony-events-column">' +
            '<div class="colony-section-head"><h3>' + esc(t("eventsTitle")) + '</h3><span id="colonyEventCount"></span></div>' +
            '<div class="colony-rank-filter" id="colonyRankFilter" role="group" aria-label="' + esc(t("rankFilter")) + '"></div>' +
            '<div class="colony-event-list" id="colonyEvents"></div>' +
          '</aside>' +
          '<main class="colony-column colony-projects-column">' +
            '<div class="colony-section-head colony-projects-head"><h3><span id="colonyProjectsColony"></span>' + esc(t("projects")) + '</h3>' +
              '<button class="colony-add-button colony-layout-toggle" type="button" id="colonyLayoutToggle" aria-pressed="false">⇄ ' + esc(t("layoutHorizontal")) + '</button>' +
            '</div>' +
            '<div class="colony-grid" id="colonyGrid"></div>' +
          '</main>' +
          '<aside class="colony-column colony-info-column">' +
            '<div class="colony-section-head"><h3>' + esc(t("liveStats")) + '</h3></div>' +
            '<div class="colony-characteristics" id="colonyCharacteristics"></div>' +
            '<div class="colony-section-head"><h3>' + esc(t("traits")) + '</h3></div>' +
            '<div class="colony-traits" id="colonyTraits"></div>' +
          '</aside>' +
        '</div>' +
        '<div class="colony-detail-layer" id="colonyDetail" hidden>' +
          '<div class="colony-detail-backdrop" data-colony-detail-close></div>' +
          '<article class="colony-detail-card" role="dialog" aria-modal="true"></article>' +
        '</div>' +
        '<div class="colony-toast" id="colonyToast" hidden></div>' +
      '</section>';

    dom = {
      root: root,
      tabs: root.querySelector("#colonyTabs"),
      rankFilter: root.querySelector("#colonyRankFilter"),
      events: root.querySelector("#colonyEvents"),
      eventCount: root.querySelector("#colonyEventCount"),
      grid: root.querySelector("#colonyGrid"),
      projectsColony: root.querySelector("#colonyProjectsColony"),
      layoutToggle: root.querySelector("#colonyLayoutToggle"),
      characteristics: root.querySelector("#colonyCharacteristics"),
      traits: root.querySelector("#colonyTraits"),
      detail: root.querySelector("#colonyDetail"),
      detailCard: root.querySelector(".colony-detail-card"),
      toast: root.querySelector("#colonyToast")
    };

    root.addEventListener("click", function (event) {
      // 编辑模式（F2）下这里的一切点击都该交给文本编辑器，否则点文字会顺手
      // 弹开详情 / 切殖民地，字还没改就把面板关了。关闭按钮除外，不然关不掉。
      if (document.body.classList.contains("text-editing") &&
        !event.target.closest("[data-colony-close]") &&
        !event.target.closest("[data-colony-detail-close]")) return;
      if (event.target.closest("[data-colony-close]")) { close(); return; }
      if (event.target.closest("[data-colony-detail-close]")) { closeDetail(); return; }
      // Clickable reward chips: native features -> detail panel, equipment ->
      // shared equipment modal, colony traits -> trait detail panel.
      // 声望奖励：关掉殖民地面板，打开对应阵营的声望商人。
      var repChip = event.target.closest("[data-merchant-id]");
      if (repChip) {
        event.stopPropagation();
        var merchantId = repChip.getAttribute("data-merchant-id");
        close();
        window.setTimeout(function () { window.KoronusMerchants?.open(merchantId); }, 80);
        return;
      }
      var featureChip = event.target.closest("[data-feature-id]");
      if (featureChip) {
        event.stopPropagation();
        openDetail("feature", featureChip.getAttribute("data-feature-id"), featureChip.getAttribute("data-reward-name"));
        return;
      }
      var itemChip = event.target.closest("[data-item-id]");
      if (itemChip) {
        event.stopPropagation();
        var itemId = itemChip.getAttribute("data-item-id");
        var itemName = itemChip.getAttribute("data-reward-name");
        var opened = openColonyItem(itemId, itemName);
        if (!opened && !openRewardByName(itemName || itemId)) showToast(t("noDetail"));
        return;
      }
      var traitChip = event.target.closest("[data-trait-id]");
      if (traitChip) {
        event.stopPropagation();
        openTraitDetail(traitChip.getAttribute("data-trait-id"), traitChip.getAttribute("data-reward-name"));
        return;
      }
      var tab = event.target.closest("[data-colony-tab]");
      if (tab) { switchColony(tab.getAttribute("data-colony-tab")); return; }
      var rankButton = event.target.closest("[data-colony-rank]");
      if (rankButton) {
        state.eventRank = rankButton.getAttribute("data-colony-rank") === "all" ? "all" : Number(rankButton.getAttribute("data-colony-rank"));
        renderEvents(); renderRankFilter(); return;
      }
      // Jump to a project in (possibly) another colony.
      var jump = event.target.closest("[data-goto-project]");
      if (jump) {
        event.stopPropagation();
        var gid = jump.getAttribute("data-goto-project");
        jumpToProject(gid);
        return;
      }
      var tile = event.target.closest("[data-colony-project]");
      if (tile) {
        var guid = tile.getAttribute("data-colony-project");
        if (event.target.closest("[data-colony-select]")) { toggleSelection(guid); }
        else openDetail("project", guid);
        return;
      }
      var devEvt = event.target.closest("[data-open-development-event]");
      if (devEvt) {
        event.stopPropagation();
        openDetail("development", devEvt.getAttribute("data-open-development-event"));
        return;
      }
      var devRankButton = event.target.closest("[data-dev-rank]");
      if (devRankButton) {
        event.stopPropagation();
        openDevelopmentList(Number(devRankButton.getAttribute("data-dev-rank")));
        return;
      }
      var evt = event.target.closest("[data-colony-event]");
      if (evt) { openDetail("event", evt.getAttribute("data-colony-event")); }
    });

    // "自定项目" 改成布局切换：默认横排，可按殖民地为单位切成竖排。
    if (dom.layoutToggle) {
      dom.layoutToggle.addEventListener("click", function () {
        state.verticalLayout = !state.verticalLayout;
        try { localStorage.setItem("koronus:colony-layout", state.verticalLayout ? "vertical" : "horizontal"); } catch (e) { /* ignore */ }
        applyLayout();
      });
    }

    // 特性 / 装备 chip：光标停留即出属性悬浮框。
    root.addEventListener("mouseover", function (event) {
      var chip = event.target.closest(".colony-reward-chip, .colony-tile-link");
      if (!chip) return;
      showHoverTip(chip, event.clientX, event.clientY, event);
    });
    root.addEventListener("mousemove", function (event) {
      var chip = event.target.closest(".colony-reward-chip, .colony-tile-link");
      if (!chip || chip.getAttribute("data-item-id")) return;
      if (!dom.hoverTip || dom.hoverTip.hidden) return;
      showHoverTip(chip, event.clientX, event.clientY, event);
    });
    root.addEventListener("mouseout", function (event) {
      var chip = event.target.closest(".colony-reward-chip, .colony-tile-link");
      if (chip) hideHoverTip();
    });
    root.addEventListener("focusin", function (event) {
      var chip = event.target.closest(".colony-reward-chip, .colony-tile-link");
      if (!chip) return;
      var rect = chip.getBoundingClientRect();
      showHoverTip(chip, rect.left + 10, rect.bottom, null);
    });
    root.addEventListener("focusout", hideHoverTip);

    return dom;
  }

  function findColony(systemId) {
    return colonies().find(function (colony) { return colony.systemId === systemId; }) || null;
  }

  function selectedSet(colonyId) {
    if (!state.selected[colonyId]) state.selected[colonyId] = new Set();
    return state.selected[colonyId];
  }

  function showToast(message) {
    if (!dom || !dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { dom.toast.hidden = true; }, 4200);
  }

  function toggleSelection(guid) {
    if (!state.colony) return;
    var set = selectedSet(state.colony.id);
    if (set.has(guid)) { set.delete(guid); renderAll(); return; }
    var p = getProjectForCurrent(guid);
    if (p) {
      var status = selectionStatus(p);
      if (!status.ok) {
        showToast(t("blockedReason") + "：" + status.reason);
        return;
      }
    }
    set.add(guid);
    renderAll();
  }

  // 前置 / 互斥项目：不弹项目详情，只把对应卡片滚到视野中间并闪一下。
  function flashProjectTile(guid, tries) {
    if (!dom || !dom.grid) return false;
    var tile = dom.grid.querySelector('[data-colony-project="' + String(guid) + '"]');
    if (!tile) {
      if ((tries || 0) < 4) {
        window.requestAnimationFrame(function () { flashProjectTile(guid, (tries || 0) + 1); });
      }
      return false;
    }
    closeDetail();
    tile.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    tile.classList.remove("is-jump-target");
    void tile.offsetWidth;
    tile.classList.add("is-jump-target");
    window.setTimeout(function () { tile.classList.remove("is-jump-target"); }, 1800);
    return true;
  }

  function jumpToProject(guid) {
    if (!guid) return;
    var target = colonyOfProject(guid);
    if (!target) {
      // 自定义项目 / 不在任何殖民地清单里，只能尝试当前视图内定位。
      flashProjectTile(guid, 0);
      return;
    }
    if (state.colony && target.id === state.colony.id) {
      flashProjectTile(guid, 0);
      return;
    }
    // 跨殖民地：切到目标殖民地，等新卡片渲染出来再滚动。
    state.systemId = target.systemId;
    state.colony = target;
    renderAll();
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { flashProjectTile(guid, 0); });
    });
  }

  function closeDetail() {
    if (!state.open) return;
    ensureDom();
    state.detail = null;
    dom.detail.hidden = true;
    dom.detailCard.innerHTML = "";
  }

  function requirementLine(req) {
    // 声望要求也走汉化 + 点击打开对应阵营商人，不能当纯文本。
    var rep = reputationInfo(req && (req.text || req.kind));
    if (rep) {
      return '<li><span class="colony-reward-chip is-clickable is-reputation" role="button" tabindex="0" data-merchant-id="' +
        esc(rep.merchantId) + '">' + esc(rep.label) + '</span></li>';
    }
    var kind = PREREQ_KINDS[req.kind];
    if (!kind) return "<li>" + linkResources(req.text || req.kind || t("noData")) + "</li>";
    var ids = requirementProjectIds(req);
    var parts = ids.map(function (gid) {
      var p = projectById(gid);
      var nm = p ? (langText(p.title) || p.name || gid) : gid;
      var target = colonyOfProject(gid);
      var cls = "colony-dep-link" + (target && state.colony && target.id !== state.colony.id ? " is-cross" : "");
      var tip = (req.crossColony || req.kind === "RequirementBuiltProjectGlobal") ? t("crossColony") : "";
      if (target && state.colony && target.id !== state.colony.id) tip = (tip ? tip + " · " : "") + langText(target.title) + t("targetAnotherColony");
      return '<button type="button" class="' + cls + '" data-goto-project="' + esc(gid) + '" title="' + esc(tip || t("clickToJump")) + '">' + esc(nm) + '</button>';
    });
    var status = "";
    if (state.colony) {
      var ok;
      if (kind === "conflict") ok = !ids.some(function (gid) { return colonyHasProject(state.colony.id, gid); });
      else if (kind === "chooseOne") ok = ids.some(function (gid) { return colonyHasProject(state.colony.id, gid); });
      else {
        var cross = req.crossColony || req.kind === "RequirementBuiltProjectGlobal";
        ok = ids.some(function (gid) { return cross ? colonies().some(function (c) { return colonyHasProject(c.id, gid); }) : colonyHasProject(state.colony.id, gid); });
      }
      status = '<span class="dep-status ' + (ok ? "is-met" : "is-unmet") + '">' + esc(ok ? t("requirementMet") : t("requirementUnmet")) + '</span>';
    }
    return '<li class="colony-dep-line"><span class="dep-kind">' + esc(dependencyKindLabel(req)) + '</span>' +
      (parts.length ? parts.join('<span class="dep-sep">/</span>') : '<span>' + esc(req.text || "") + '</span>') +
      status + '</li>';
  }

  // "特性：王朝编年史" / "获得 坚甲碎片" / "专家解密者（×2）" -> 纯名称
  function normalizeRewardName(name) {
    return String(name == null ? "" : name).trim()
      .replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "")
      .replace(/\s*[（(][^)）]*[)）]\s*$/, "")
      .replace(/\s*[×xX]\s*\d+$/, "")
      .trim();
  }

  // 名称反查用的宽松 key：去掉中英文引号、书名号、连字符、空格以及其它
  // 标点，只保留文字和数字。展示文本仍用原样，避免改坏事件文案。
  function rewardLookupKey(name) {
    return normalizeRewardName(name)
      .replace(/[^\w\u3400-\u9fff]+/g, "")
      .toLowerCase();
  }

  function rewardDetailEntries(name) {
    var data = window.COLONY_REWARD_DETAILS;
    var map = data && data.rewards;
    if (!map) return [];
    var key = String(name == null ? "" : name).trim();
    var list = map[key];
    if (!list) {
      var normalized = normalizeRewardName(key);
      if (normalized && normalized !== key) list = map[normalized];
    }
    return Array.isArray(list) ? list : [];
  }

  function developmentRewardEntry(name, id) {
    var data = window.COLONY_DEVELOPMENT_EVENTS && window.COLONY_DEVELOPMENT_EVENTS.rewardIndex;
    if (!data) return null;
    if (id) {
      var byId = Object.keys(data).map(function (k) { return data[k]; })
        .filter(function (e) { return e && e.id === id; })[0];
      if (byId) return byId;
    }
    var key = normalizeRewardName(name);
    return data[key] || data[name] || null;
  }

  var itemIdCache = null;
  var colonyItemCache = null;

  // 殖民地的装备入口不能再只把 uuid 丢给地图层的 findItem()：发展事件/
  // 项目奖励里的装备往往只存在于图鉴、商人库存或掉落表，地图树里没有节点，
  // 只传 id 会找不到并退回纯文字详情。这里按 uuid/名称建一份完整 item 索引，
  // 点击时像商人一样把 item 对象传给 KoronusLocation.openEquipment。
  function colonyItemIndex() {
    if (colonyItemCache) return colonyItemCache;
    var byId = {};
    var byName = {};
    function addRecord(item, id) {
      if (!item || typeof item !== "object") return;
      var key = String(id || item.uuid || item.id || "").toLowerCase();
      if (!key) return;
      var copy = Object.assign({}, item, { uuid: key, id: key });
      if (byId[key]) {
        // 详情记录优先，装备图鉴只补缺失字段，避免图鉴的简版 name 盖掉详情。
        Object.keys(copy).forEach(function (field) {
          if (byId[key][field] === undefined || byId[key][field] === null || byId[key][field] === "") {
            byId[key][field] = copy[field];
          }
        });
      } else {
        byId[key] = copy;
      }
      var name = copy.name;
      if (name) {
        ["zh", "en"].forEach(function (lang) {
          var value = typeof name === "string" ? name : name[lang];
          var lookupKey = rewardLookupKey(value);
          if (lookupKey && !byName[lookupKey]) byName[lookupKey] = key;
        });
      }
    }
    var details = window.KORONUS_ITEM_DETAILS;
    var detailItems = details && (details.items || details);
    if (detailItems && typeof detailItems === "object") {
      Object.keys(detailItems).forEach(function (key) { addRecord(detailItems[key], key); });
    }
    var catalog = window.KORONUS_EQUIPMENT_CATALOG;
    function addCatalogItem(item) { if (item && item.uuid) addRecord(item, item.uuid); }
    if (catalog) {
      if (Array.isArray(catalog.categories)) {
        catalog.categories.forEach(function (top) {
          (top.subcategories || []).forEach(function (sub) {
            (sub.items || []).forEach(addCatalogItem);
          });
        });
      }
      if (Array.isArray(catalog.items)) catalog.items.forEach(addCatalogItem);
    }
    // 商人库存里可能有图鉴/详情都没收进来的内嵌 item，一并入索引。
    function visit(value) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) { value.forEach(visit); return; }
      var id = value.uuid || value.itemId || value.id;
      if (id && value.name && typeof value.name === "object") addRecord(value, id);
      Object.keys(value).forEach(function (key) { visit(value[key]); });
    }
    visit(window.KORONUS_MERCHANT_DATA);
    colonyItemCache = { byId: byId, byName: byName };
    return colonyItemCache;
  }

  function colonyItem(itemId, itemName) {
    var index = colonyItemIndex();
    var key = String(itemId || "").toLowerCase();
    if (key && index.byId[key]) return index.byId[key];
    var lookupKey = rewardLookupKey(itemName || "");
    if (lookupKey && index.byName[lookupKey]) return index.byId[index.byName[lookupKey]];
    return null;
  }

  // 与商人 openItemDetail() 相同：传完整 item 对象，让装备窗口自己 enrich
  // stats/description/icon；不要传 uuid 字符串，否则会落回 findItem()。
  function openColonyItem(itemId, itemName) {
    var item = colonyItem(itemId, itemName);
    if (!item) {
      if (!itemId || !hasItemDetail(itemId)) return false;
      item = { uuid: itemId, id: itemId, name: { zh: itemName || itemId, en: itemName || itemId } };
    }
    try {
      return window.KoronusLocation?.openEquipment?.(item) === true;
    } catch (e) {
      return false;
    }
  }

  function hasItemDetail(id) {
    if (!id) return false;
    if (!itemIdCache) {
      itemIdCache = {};
      var details = window.KORONUS_ITEM_DETAILS;
      var items = details && (details.items || details);
      if (items && typeof items === "object") Object.keys(items).forEach(function (k) { itemIdCache[k.toLowerCase()] = 1; });
      var catalog = window.KORONUS_EQUIPMENT_CATALOG;
      if (catalog && Array.isArray(catalog.categories)) {
        catalog.categories.forEach(function (cat) {
          (cat.subcategories || []).forEach(function (sub) {
            (sub.items || []).forEach(function (it) { if (it && it.uuid) itemIdCache[it.uuid.toLowerCase()] = 1; });
          });
        });
      }
      if (catalog && Array.isArray(catalog.items)) {
        catalog.items.forEach(function (it) { if (it && it.uuid) itemIdCache[it.uuid.toLowerCase()] = 1; });
      }
    }
    return !!itemIdCache[String(id).toLowerCase()];
  }

  function stripMarkup(text) {
    return String(text || "").replace(/\{[^}]*\}/g, "").replace(/<\/?[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }

  // “王朝编年史”只是剧情记录，不带任何机制效果；在事件选项和特性栏里都不占一行。
  function isStoryOnlyTraitName(name) {
    var s = String(name || "").replace(/^(特性|特质|trait)\s*[:：]\s*/i, "").trim();
    return s === "王朝编年史" || s === "Chronicle of the Protectorate";
  }

  function isStoryOnlyTraitReward(text) {
    return /^(特性|特质|trait)\s*[:：]/i.test(String(text || "")) && isStoryOnlyTraitName(text);
  }

  // 发展事件的每个回答：殖民地属性一行、装备/特性一行、其他奖励一行。
  // “特性：王朝编年史”这类纯剧情记录不参与排版。
  function rewardText(r) {
    return typeof r === "string" ? r : (r && (r.text || r.kind)) || "";
  }

  function rewardCategory(text) {
    var raw = String(text || "").trim();
    if (!raw) return "other";
    if (/^(效率|满意度|治安)\s*[+\-]/.test(raw)) return "stats";
    if (!isStoryOnlyTraitReward(raw)) {
      if (/^(获得|特性|特质|货物)\s*[:：]?/.test(raw)) return "gear";
      var target = rewardTarget(raw);
      if (target && (target.kind === "item" || target.kind === "feature" || target.kind === "trait")) return "gear";
    }
    return "other";
  }

  function renderChoiceRewardRow(label, items, renderItem) {
    if (!items.length) return "";
    var labelHtml = label
      ? '<span class="colony-choice-reward-label">' + esc(label) + '</span>'
      : "";
    return '<div class="colony-choice-reward-line">' + labelHtml +
      '<div class="colony-choice-reward-track">' + items.map(renderItem).join("") + '</div></div>';
  }

  function renderChoiceRewardRows(rewards, contracts) {
    var stats = [], gear = [], other = [];
    (rewards || []).forEach(function (r) {
      var text = rewardText(r);
      if (!text || isStoryOnlyTraitReward(text)) return;
      var category = rewardCategory(text);
      if (category === "stats") stats.push(text);
      else if (category === "gear") gear.push(text);
      else other.push(text);
    });
    var rows = "";
    rows += renderChoiceRewardRow(t("choiceStats"), stats, rewardChip);
    rows += renderChoiceRewardRow(t("choiceGear"), gear, rewardChip);
    rows += renderChoiceRewardRow(t("choiceOther"), other, rewardChip);
    rows += renderChoiceRewardRow("", contracts || [], contractLink);
    return rows ? '<div class="colony-choice-rewards">' + rows + '</div>' : "";
  }

  function renderDevelopmentChoice(opt, index, isStella) {
    var optText = typeof opt === "string" ? opt : (opt && opt.text) || "";
    var html = '<div class="colony-choice' + (isStella ? " colony-stella-option" : "") + '">' +
      '<div class="colony-choice-title">' + esc(String(index + 1)) + '. ' +
      (isStella && !/^斯特拉/.test(optText) ? '<span class="colony-stella-tag">斯特拉：</span>' : "") +
      esc(optText) + '</div>';
    if (opt && typeof opt === "object") {
      var conds = opt.conditions || [];
      if (conds.length) {
        html += '<div class="colony-choice-conds">' + esc(t("condition")) + '：' +
          conds.map(function (c) { return '<span class="colony-chip">' + esc(c) + '</span>'; }).join("") + '</div>';
      }
      var contracts = opt.contracts || [];
      var rew = (opt.rewards || []).filter(function (r) {
        var text = rewardText(r);
        if (isStoryOnlyTraitReward(text)) return false;
        return !contracts.some(function (c) {
          return text === t("contractReward") + "：" + (c.name || "");
        });
      });
      html += renderChoiceRewardRows(rew, contracts);
      var story = opt.storyRewards || [];
      if (story.length) {
        html += '<div class="colony-choice-story">' + esc(t("storyRewards")) + '</div>' +
          '<div class="colony-choice-reward-track">' +
          story.map(function (r) { return rewardChip(rewardText(r)); }).join("") + '</div>';
      }
    }
    html += '</div>';
    return html;
  }

  // Fallback card for rewards that only exist as text in the colony data
  // ("特性：王朝编年史", "专家解密者", ship equipment without an item panel).
  function openRewardByName(name, kindHint) {
    if (!state.open || !name) return false;
    var displayName = normalizeRewardName(name) || name;
    var entries = rewardDetailEntries(name);
    if (!entries.length) return false;
    ensureDom();
    state.detail = { kind: "reward", id: displayName };
    var primary = entries.filter(function (e) { return e.description && e.description.zh; })[0] || entries[0];
    var kindLabel = primary.type === "BlueprintColonyTrait" ? t("passiveRewards")
      : primary.type === "BlueprintFeature" ? t("featureRecord") : t("gearRewards");
    var body = '<div class="colony-detail-kind">' + esc(kindLabel) + '</div>' +
      '<h3 class="colony-detail-title">' + esc(langText(primary.name) || displayName) + '</h3>' +
      '<div class="colony-detail-meta"><span>' + esc(primary.id || "") + '</span></div>';
    var desc = primary.description ? langText(primary.description) : "";
    if (desc) {
      body += '<div class="colony-detail-group"><h4>' + esc(t("description")) + '</h4>' +
        '<p class="colony-event-body">' + esc(stripMarkup(desc)) + '</p></div>';
    }
    if (primary.flavor && langText(primary.flavor)) {
      body += '<div class="colony-detail-group"><h4>' + esc(t("flavor")) + '</h4>' +
        '<p class="colony-event-body">' + esc(stripMarkup(langText(primary.flavor))) + '</p></div>';
    }
    var variants = entries.filter(function (e) { return e !== primary && e.description && langText(e.description); });
    if (variants.length) {
      body += '<div class="colony-detail-group"><h4>' + esc(t("traitVariants")) + '</h4><ul class="colony-choice-effects">' +
        variants.slice(0, 12).map(function (v) {
          return '<li class="effect-reward">' + esc(stripMarkup(langText(v.description))) + '</li>';
        }).join("") + '</ul></div>';
    }
    if (!desc && !variants.length) {
      body += '<p class="colony-empty">' + esc(t("noDetail")) + '</p>';
    }
    dom.detailCard.innerHTML =
      '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
    dom.detail.hidden = false;
    return true;
  }

  // Hover tip for reward chips (traits / equipment / features).
  function ensureHoverTip() {
    if (!dom || dom.hoverTip) return dom && dom.hoverTip;
    var tip = document.createElement("div");
    tip.className = "colony-hover-tip";
    tip.hidden = true;
    dom.root.appendChild(tip);
    dom.hoverTip = tip;
    return tip;
  }

  function showHoverTip(target, x, y, srcEvent) {
    // 装备：直接复用地图/商人那套原生装备悬浮框（图标、数值、描述）。
    var itemId = target.getAttribute("data-item-id");
    if (itemId && window.KoronusLocation && typeof window.KoronusLocation.showItemTooltip === "function") {
      var item = colonyItem(itemId, target.getAttribute("data-reward-name"));
      if (item) {
        if (dom && dom.hoverTip) dom.hoverTip.hidden = true;
        window.KoronusLocation.showItemTooltip(item, target, srcEvent || null);
        return;
      }
    }
    var name = target.getAttribute("data-reward-name") || "";
    var chipText = (target.textContent || "").replace(/^[◆◇]\s*/, "").trim();
    name = name || chipText;
    var entries = rewardDetailEntries(name);
    var label = name.replace(/^(获得|奖励|解锁|特性|特质|物品|消耗)\s*[:：]?\s*/, "").trim();
    var tip = ensureHoverTip();
    if (!tip) return;
    var html = '<b>' + esc(label || name) + '</b>';
    var entry = entries.filter(function (e) { return e.description && langText(e.description); })[0];
    if (entry) {
      var desc = stripMarkup(langText(entry.description));
      if (desc.length > 220) desc = desc.slice(0, 220) + "…";
      html += '<span>' + esc(desc) + '</span>';
    } else {
      var devHit = developmentRewardEntry(name, target.getAttribute("data-trait-id") || target.getAttribute("data-feature-id") || "");
      if (devHit && devHit.description) {
        var devDesc = stripMarkup(langText(devHit.description));
        if (devDesc.length > 220) devDesc = devDesc.slice(0, 220) + "…";
        if (devDesc) html += '<span>' + esc(devDesc) + '</span>';
      } else {
        var title = target.getAttribute("title") || "";
        if (title) html += '<span>' + esc(title) + '</span>';
      }
    }
    tip.innerHTML = html;
    tip.hidden = false;
    var rect = dom.root.getBoundingClientRect();
    var left = Math.min(x - rect.left + 14, rect.width - 260);
    var top = y - rect.top + 16;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }

  function hideHoverTip() {
    if (dom && dom.hoverTip) dom.hoverTip.hidden = true;
    window.KoronusLocation?.hideItemTooltip?.();
  }

  function openDetail(kind, id, name) {
    if (!state.open) return;
    if (kind === "trait") { openTraitDetail(id, name); return; }
    if (kind === "reward") { openRewardByName(id); return; }
    ensureDom();
    state.detail = { kind: kind, id: id };
    var body = "";
    if (kind === "feature") {
      var feat = featureIndex()[id];
      if (!feat) {
        var devFeat = developmentRewardEntry(name, id);
        if (devFeat) {
          var devDesc = devFeat.description ? langText(devFeat.description) : "";
          body = '<div class="colony-detail-kind">' + esc(t("featureRecord")) + '</div>' +
            '<h3 class="colony-detail-title">' + esc(langText(devFeat.name) || name || id) + '</h3>' +
            '<div class="colony-detail-meta"><span>' + esc(devFeat.id || id || "") + '</span></div>' +
            (devDesc
              ? '<div class="colony-detail-group"><h4>' + esc(t("description")) + '</h4><p class="colony-event-body">' + esc(stripMarkup(devDesc)) + '</p></div>'
              : '<p class="colony-empty">' + esc(t("noDetail")) + '</p>');
          dom.detailCard.innerHTML =
            '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
          dom.detail.hidden = false;
          return;
        }
        if (name && openRewardByName(name)) return;
        if (id && openRewardByName(id)) return;
        return;
      }
      var fName = langText(feat.name) || feat.id || "";
      var fDesc = langText(feat.description) || "";
      body =
        '<div class="colony-detail-kind">' + esc(t("featureRecord")) + '</div>' +
        '<h3 class="colony-detail-title">' + esc(fName) + '</h3>' +
        (feat.isCharacterPassive
          ? '<div class="colony-detail-meta"><span>' + esc(t("passiveRewards")) + '</span></div>' : "");
      if (fDesc) {
        body += '<div class="colony-detail-group"><h4>' + esc(t("description")) + '</h4>' +
          '<p class="colony-event-body">' + esc(fDesc.replace(/\{g\|[^}]*\}/g, "").replace(/\{\/g\}/g, "").replace(/~?\/\/[^\n]*/g, "").trim()) + '</p></div>';
      }
      dom.detailCard.innerHTML =
        '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
      dom.detail.hidden = false;
      return;
    }
    if (kind === "development") {
      var dev = developmentEventById(id);
      if (!dev) {
        // 数据里查不到时不要留一个空白面板。
        state.detail = { kind: "development", id: id };
        dom.detailCard.innerHTML =
          '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' +
          '<p class="colony-empty">' + esc(t("noData")) + '</p>';
        dom.detail.hidden = false;
        return;
      }
      body =
        '<h3 class="colony-detail-title"' + textKey("colony-dev:" + id + ":title", langText(dev.name) || langText(dev.colonyName) || "") + '>' + esc(langText(dev.name) || langText(dev.colonyName) || "") + '</h3>';
      var devTexts = Array.isArray(dev.texts) && dev.texts.length ? dev.texts : (dev.summary ? [dev.summary] : []);
      // 斯特拉的详细建议/回应/结局不再展开；她只作为“可选结果”里的一个回答。
      if (devTexts.length) {
        body += '<div class="colony-detail-group"><h4>' + esc(t("eventBody")) + '</h4>';
        if (devTexts.length) {
          body += devTexts.map(function (line, i) {
            return '<p class="colony-event-body"' + textKey("colony-dev:" + id + ":summary" + (i ? ":" + i : ""), line) + '>' + esc(line) + '</p>';
          }).join("");
        }
        body += '</div>';
      }
      var devEffects = Array.isArray(dev.effects) ? dev.effects : [];
      if (devEffects.length) {
        body += '<div class="colony-detail-group"><h4>' + esc(t("rewards")) + '</h4><ul class="colony-choice-effects">';
        devEffects.forEach(function (eff) {
          if (eff.kind === "stats") {
            (eff.modifiers || []).forEach(function (mod) {
              var sign = Number(mod.delta) > 0 ? "+" : "";
              body += '<li class="effect-reward">' + esc(statLabel(mod.stat) + " " + sign + mod.delta) + '</li>';
            });
          } else if (eff.kind === "trait") {
            var effName = langText(eff.name) || "";
            if (!isStoryOnlyTraitName(effName)) {
              body += '<li class="effect-reward">' + esc(t("passiveRewards") + "：") + rewardChip(effName) + '</li>';
            }
          } else if (eff.kind === "item") {
            var itemName = langText(eff.name) || "";
            var branch = eff.branch ? esc(langText(eff.branch)) + "：" : "";
            body += '<li class="effect-reward">' + branch + rewardChip(itemName) + '</li>';
          }
        });
        body += '</ul></div>';
      }
      var devOptions = Array.isArray(dev.options) ? dev.options : [];
      // 斯特拉不单独展开剧情，只把她的“回应”作为可选结果里的一个回答。
      var stellaChoice = dev.stella && dev.stella.choice ? {
        text: stripMarkup(dev.stella.choice),
        conditions: dev.stella.conditions || [],
        rewards: dev.stella.rewards || []
      } : null;
      if (!devTexts.length && !devEffects.length && !devOptions.length && !stellaChoice) {
        body += '<p class="colony-empty">' + esc(t("noData")) + '</p>';
      }
      var hasChoiceRewards = devOptions.some(function (opt) {
        var plainRewards = ((opt && opt.rewards) || []).filter(function (r) { return !isStoryOnlyTraitReward(r); });
        return opt && typeof opt === "object" &&
          (plainRewards.length || (opt.storyRewards || []).length || (opt.contracts || []).length);
      }) || (stellaChoice && (stellaChoice.rewards || []).some(function (r) {
        return !isStoryOnlyTraitReward(r);
      }));
      if (!devEffects.length && !hasChoiceRewards) {
        body += '<p class="colony-empty colony-no-extra-reward">' + esc(t("noExtraRewards")) + '</p>';
      }
      if (devOptions.length || stellaChoice) {
        body += '<div class="colony-detail-group"><h4>' + esc(t("choices")) + '</h4><div class="colony-choice-list">';
        devOptions.forEach(function (opt, i) {
          body += renderDevelopmentChoice(opt, i, false);
        });
        if (stellaChoice) body += renderDevelopmentChoice(stellaChoice, devOptions.length, true);
        body += '</div></div>';
      }
      dom.detailCard.innerHTML =
        '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
      dom.detail.hidden = false;
      return;
    }
    if (kind === "event") {
      var eventData = events().find(function (event) { return event.id === id; });
      if (!eventData) return;
      var rank = eventRank(eventData);
      body =
        '<div class="colony-detail-kind">' + esc(t("events")) + (rank ? ' · ' + esc(rankLabel(rank)) : '') + '</div>' +
        '<h3 class="colony-detail-title">' + esc(langText(eventData.title) || eventData.name || "") + '</h3>' +
        '<div class="colony-detail-meta">' +
          '<span>' + esc(eventData.repeatable ? t("repeatable") : t("once")) + '</span>' +
          (eventData.exclusivePlanet ? '<span>' + esc(t("availability")) + '</span>' : '') +
        '</div>' +
        '<div class="colony-detail-group"><h4>' + esc(t("eventBody")) + '</h4>' +
          '<p class="colony-event-body">' + esc(langText(eventData.description) || langText(eventData.title) || t("noData")) + '</p></div>' +
        renderTextList(t("triggers"), eventData.trigger || eventData.startConditions, t("noTrigger"));
      var choices = eventData.choices || [];
      if (choices.length) {
        body += '<div class="colony-detail-group"><h4>' + esc(t("choices")) + '</h4><div class="colony-choice-list">';
        choices.forEach(function (ch, i) {
          var chText = langText(ch.text || ch.title) || ch.kind || t("noChoice");
          body += '<div class="colony-choice"><div class="colony-choice-title">' + esc(String(i + 1)) + '. ' + esc(chText) + '</div>';
          var conds = (ch.showConditions || []).concat(ch.selectConditions || []);
          if (conds.length) {
            body += '<div class="colony-choice-conds">' + esc(t("condition")) + '：' +
              conds.map(function (c) { return '<span class="colony-chip">' + esc(langText(c.text) || c.kind || "") + '</span>'; }).join("") + '</div>';
          }
          body += '<ul class="colony-choice-effects">';
          (ch.rewards || []).forEach(function (r) { body += '<li class="effect-reward">' + rewardLine(r) + '</li>'; });
          (ch.requirements || []).forEach(function (r) { body += '<li class="effect-req">' + rewardLine(r) + '</li>'; });
          if (!(ch.rewards || []).length && !(ch.requirements || []).length) body += '<li>' + esc(t("noReq")) + '</li>';
          body += '</ul>';
          if (langText(ch.nextText)) body += '<div class="colony-choice-next"><b>' + esc(t("nextText")) + '：</b>' + esc(langText(ch.nextText)) + '</div>';
          if (langText(ch.resultTitle)) body += '<div class="colony-choice-result"><b>' + esc(t("resultTitle")) + '：</b>' + esc(langText(ch.resultTitle)) + '</div>';
          body += '</div>';
        });
        body += '</div></div>';
      }
    } else {
      var project = getProjectForCurrent(id);
      if (!project) return;
      var rank2 = Number(project.rank) || 0;
      var st = selectionStatus(project);
      body =
        '<div class="colony-detail-kind">' + esc(t("projects")) + ' · ' + esc(rank2 > 0 ? rankLabel(rank2) : t("custom")) + '</div>' +
        '<h3 class="colony-detail-title">' + esc(langText(project.title) || t("emptyName")) + '</h3>' +
        (project.description && langText(project.description)
          ? '<p class="colony-detail-desc">' + esc(langText(project.description)) + '</p>' : "") +
        '<div class="colony-detail-meta">' +
          (project.starting ? '<span>' + esc(t("startProject")) + '</span>' : "") +
          '<span class="detail-status ' + (st.ok ? "is-ok" : "is-blocked") + '">' + esc(st.ok ? t("requirementMet") : t("blocked") + "：" + st.reason) + '</span>' +
        '</div>' +
        renderDependencyList(t("requirements"), project.requirements) +
        renderTextList(t("rewards"), project.rewards) +
        renderTextList(t("availability"), project.availability);
    }
    dom.detailCard.innerHTML =
      '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
    dom.detail.hidden = false;
  }

  function renderDependencyList(label, items) {
    var list = Array.isArray(items) ? items : [];
    if (!list.length) {
      return '<div class="colony-detail-group"><h4>' + esc(label) + '</h4><p class="colony-detail-empty">' + esc(t("noReq")) + '</p></div>';
    }
    return '<div class="colony-detail-group"><h4>' + esc(label) + '</h4><ul>' +
      list.map(requirementLine).join("") + '</ul></div>';
  }

  function renderTextList(label, items, fallback, useTitle) {
    var list = Array.isArray(items) ? items : [];
    if (!list.length) {
      return '<div class="colony-detail-group"><h4>' + esc(label) + '</h4><p class="colony-detail-empty">' + esc(fallback || t("noData")) + '</p></div>';
    }
    return '<div class="colony-detail-group"><h4>' + esc(label) + '</h4><ul>' +
      list.map(function (item) {
        // A contract-unlock reward with a known quest target becomes a jump link.
        var qid = item && (item.jumpQuest || (item.detail && item.detail.questId));
        if (qid) {
          var nm = (item.detail && langText(item.detail.contractName)) || item.text || t("contract");
          return '<li><a class="contract-link" href="#" data-quest="' + esc(qid) + '" title="' + esc(t("jumpToContract")) + '">' + esc(nm) + ' ↗</a></li>';
        }
        var text = useTitle ? langText(item && (item.title || item.text)) : (item && item.text);
        var rep = reputationInfo(text);
        if (rep) {
          return '<li><span class="colony-reward-chip is-clickable is-reputation" role="button" tabindex="0" data-merchant-id="' + esc(rep.merchantId) + '">' + esc(rep.label) + '</span></li>';
        }
        var body = linkResources(text || (item && item.kind) || t("noData"));
        // Equipment / feature rewards open their native detail panels.
        if (item && item.kind === "RewardAddFeature" && item.feature && item.feature.id) {
          body = '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '" data-feature-id="' +
            esc(item.feature.id) + '">' + body + '</span>';
        } else if (item && item.kind === "RewardItem" && item.item && item.item.id) {
          body = '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '" data-item-id="' +
            esc(item.item.id) + '">' + body + '</span>';
        } else if (item && item.kind === "RewardColonyTrait" && item.trait && item.trait.id) {
          body = '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '" data-trait-id="' +
            esc(item.trait.id) + '">' + body + '</span>';
        } else {
          // 只有文本、没有 id 的奖励（老数据 / 自定义奖励）按名称反查一下。
          var hit = item && !item.custom ? rewardTarget(text) : null;
          if (hit) {
            body = '<span class="colony-reward-chip is-clickable" role="button" tabindex="0" data-reward-name="' + esc(text) + '"' +
              rewardAttr(hit) + '>' + body + '</span>';
          }
        }
        return "<li>" + body + "</li>";
      }).join("") + "</ul></div>";
  }

  function getProjectForCurrent(guid) {
    if (guid.indexOf("custom-") === 0) {
      var customs = state.customProjects[state.systemId] || [];
      return customs.find(function (project) { return project.id === guid; }) || null;
    }
    return projectById(guid);
  }

  // Top-bar tab order requested by the user (independent of data order).
  var COLONY_TAB_ORDER = [
    "883a5e2be9384e9f941ec3abf65f5d73", // 荒寂岩地
    "47400e8140a3434882459f2c95b54b7f", // 加努斯
    "876fc13fdc10492b8444e045ac8f9ecc", // 基亚瓦伽马星
    "e433f1613297486cb6ddec834f37dd95", // 达戈努斯
    "0a8a3c9ea1b444118d33ebcc24db10f7", // 维博斯六号星
    "1468158c888e4500b79a50bb393d2851"  // 扎尔科夫
  ];

  function renderTabs() {
    var tabs = colonies().slice().sort(function (a, b) {
      var ia = COLONY_TAB_ORDER.indexOf(a.id);
      var ib = COLONY_TAB_ORDER.indexOf(b.id);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
    dom.tabs.innerHTML = tabs.map(function (colony) {
      var active = state.colony && colony.id === state.colony.id;
      return '<button type="button" class="colony-tab' + (active ? " is-active" : "") + '"' +
        ' data-colony-tab="' + esc(colony.systemId) + '"' +
        ' title="' + esc(langText(colony.title)) + '" aria-pressed="' + active + '">' +
        '<span class="colony-tab-icon" aria-hidden="true">' + colonyIconMarkup(colony) + '</span>' +
        '<span class="colony-tab-name">' + esc((langText(colony.title) || colony.blueprint || "").toUpperCase()) + '</span>' +
        '</button>';
    }).join("");
  }

  function currentProjects() {
    if (!state.colony) return [];
    var list = (state.colony.projects || []).map(projectById).filter(Boolean);
    var customs = state.customProjects[state.systemId] || [];
    return list.concat(customs);
  }

  function renderGrid() {
    if (!state.colony) return;
    var projects = currentProjects();
    var selected = selectedSet(state.colony.id);
    if (dom.projectsColony) {
      var colonyTitle = langText(state.colony.title) || "";
      var colonySubtitle = COLONY_SUBTITLES[state.colony.id] || "";
      dom.projectsColony.innerHTML = esc(colonyTitle) +
        (colonySubtitle ? '<span class="colony-type-note">（' + esc(colonySubtitle) + '）</span>' : "") +
        " · ";
    }
    // Group projects by Rank, one wrapped section per level, with the
    // level's development events listed between sections.
    var byRank = {};
    projects.forEach(function (project) {
      var r = Number(project.rank) || 0;
      (byRank[r] = byRank[r] || []).push(project);
    });
    var rankOrder = [1, 2, 3, 4, 5, 0];
    var globalIndex = 0;
    var html = "";
    rankOrder.forEach(function (rank) {
      var group = byRank[rank] || [];
      if (!group.length) return;
      var devCount = developmentEventsForRank(rank, true);
      var devPreview = devCount ? developmentEventPreview(rank) : "";
      var chapterDivider = rank === 4
        ? '<div class="colony-chapter-divider" role="separator" aria-label="' + esc(t("chapterFourUnlock")) + '">' +
            '<span class="colony-chapter-divider-line" aria-hidden="true"></span>' +
            '<span class="colony-chapter-divider-label">' + esc(t("chapterFourUnlock")) + '</span>' +
            '<span class="colony-chapter-divider-line" aria-hidden="true"></span>' +
          '</div>'
        : "";
      html += '<section class="colony-rank-section' + (rank === 4 ? ' has-chapter-divider' : '') + '" data-rank="' + rank + '">' +
        chapterDivider +
        '<h3 class="colony-rank-heading"><span>' + esc(rank > 0 ? rankLabel(rank) : t("custom")) + '</span>' +
        '<span class="colony-rank-count">' + esc(String(group.length)) + '</span>' +
        (devCount ? '<button type="button" class="colony-rank-dev-button" data-dev-rank="' + rank + '" title="' + esc(devPreview || t("devEventsButton")) + '">' +
          '<span class="colony-rank-dev-label">' + esc(t("devEventsButton") + (state.language === "en" ? ": " : "：")) + '</span>' +
          '<span class="colony-rank-dev-text">' + esc(devPreview) + '</span></button>' : '') +
        '</h3>';
      html += '<div class="colony-rank-tiles">' + group.map(function (project) {
      var index = globalIndex++;
      var rank = Number(project.rank) || 0;
      var guid = project.id;
      var isSelected = selected.has(guid);
      var st = selectionStatus(project);
      var classes = ["colony-tile", "rank-" + (rank || "custom")];
      if (isSelected) classes.push("is-selected");
      if (project.starting) classes.push("is-built");
      if (project.custom) classes.push("is-custom");
      if (!st.ok && !isSelected) classes.push("is-blocked");
      var stars = rank > 0 ? "★".repeat(rank) + "☆".repeat(5 - rank) : "✦";
      var rewardItems = (project.rewards || []).filter(function (reward) {
        return reward && reward.text && !/[×xX]\s*0\s*$/.test(String(reward.text));
      });
      // 同一项目可能从多个奖励组件读到完全相同的文案，显示前按文本去重。
      var seenRewards = {};
      rewardItems = rewardItems.filter(function (reward) {
        var key = String(reward.text).replace(/\s+/g, " ").trim();
        if (seenRewards[key]) return false;
        seenRewards[key] = true;
        return true;
      });
      // Equipment / colony traits in a project's reward line open their own
      // detail; rewards we cannot match stay plain text.
      var rewardHtml = rewardItems.map(function (reward) { return rewardInline(reward.text); }).join(" · ");
      // dependency badges with tooltips
      var deps = (project.requirements || []).filter(isDependency);
      var badges = deps.map(function (req) {
        var k = PREREQ_KINDS[req.kind];
        var ids = requirementProjectIds(req);
        var names = ids.map(projectName).filter(Boolean).join("、") || (req.text || "");
        var c = k === "conflict" ? "conflict" : k === "chooseOne" ? "choose" : "prereq";
        return '<button type="button" class="colony-dep-text dep-' + c + '" data-goto-project="' + esc(ids[0] || "") + '" title="' + esc(dependencyKindLabel(req) + '：' + names + ' · ' + t("clickToJump")) + '">' +
          esc(dependencyKindLabel(req) + "：" + names) + '</button>';
      }).join("");
      var tip = st.ok ? "" : t("blocked") + "：" + st.reason;
      return '<div class="' + classes.join(" ") + '" data-colony-project="' + esc(guid) + '" tabindex="0" role="button"' +
        ' aria-label="' + esc(langText(project.title) || t("emptyName")) + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' +
          '<div class="colony-tile-index">' + esc(String(index + 1).padStart(2, "0")) + '</div>' +
          '<div class="colony-tile-head">' +
            '<span class="colony-tile-rank">' + esc(stars) + '</span>' +
            '<span class="colony-tile-title"' + textKey("colony-project:" + guid + ":title", langText(project.title) || t("emptyName")) + '>' + esc(langText(project.title) || t("emptyName")) + '</span>' +
            badges +
          '</div>' +
          (rewardHtml ? '<div class="colony-tile-reward">' + rewardHtml + '</div>' : "") +
          (st.ok ? "" : '<div class="colony-tile-lock">' + esc(t("locked")) + '</div>') +
          '<button type="button" class="colony-tile-select" data-colony-select aria-pressed="' + isSelected + '">' +
            esc(isSelected ? "✓ " + t("selected") : "＋") + '</button>' +
        '</div>';
      }).join("");
      html += '</div>';
      // Development events moved into a per-rank button on the heading.
      html += '</section>';
    });
    dom.grid.innerHTML = html;
  }

  // Returns clickable development-event lines for a rank of the CURRENT colony.
  // Data source: window.COLONY_DEVELOPMENT_EVENTS (native BlueprintColonyChronicle
  // -> BlueprintDialog chain, one entry per colony per rank).
  function developmentEventsForRank(rank, countOnly) {
    var all = developmentEventList();
    var currentId = state.colony && state.colony.id;
    var list = all.filter(function (e) {
      return Number(e.rank) === Number(rank) &&
        (!currentId || !e.colonyId || e.colonyId === currentId);
    });
    if (countOnly) return list.length;
    if (!list.length) return "";
    return '<div class="colony-rank-events-title">' + esc(t("development")) + '</div>' +
      list.map(function (e) {
        var title = langText(e.name) || langText(e.colonyName) || "";
        var rankText = rankLabel(e.rank);
        var peek = String(e.summary || "").replace(/\{[^}]*\}/g, "").trim();
        if (peek.length > 46) peek = peek.slice(0, 46) + "…";
        return '<button type="button" class="colony-rank-event-link" data-open-development-event="' + esc(e.id || "") + '" title="' + esc(peek || title) + '">' +
          '<span class="colony-rank-event-rank">' + esc(rankText) + '</span>' +
          '<span class="colony-rank-event-text">' + esc(peek || title) + '</span>' +
          '</button>';
      }).join("");
  }

  // 等级按钮上直接露出第一条发展事件的实际文本，最多两行。
  function developmentEventPreview(rank) {
    var all = developmentEventList();
    var currentId = state.colony && state.colony.id;
    var list = all.filter(function (e) {
      return Number(e.rank) === Number(rank) &&
        (!currentId || !e.colonyId || e.colonyId === currentId);
    });
    if (!list.length) return "";
    var first = list[0];
    var text = String(first.summary || "").replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
    if (!text) text = langText(first.name) || "";
    return text;
  }

  function developmentEventList() {
    var data = window.COLONY_DEVELOPMENT_EVENTS;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.events)) return data.events;
    return [];
  }

  function developmentEventById(id) {
    return developmentEventList().filter(function (e) { return e.id === id; })[0] || null;
  }

  // Per-rank development event list: opened by the button on the rank heading.
  function openDevelopmentList(rank) {
    if (!state.open || !state.colony) return;
    ensureDom();
    var list = developmentEventList().filter(function (e) {
      return Number(e.rank) === Number(rank) &&
        (!e.colonyId || e.colonyId === state.colony.id);
    });
    // 每级通常只有一个发展事件：直接进详情，不再先弹一层“事件列表”。
    if (list.length >= 1) {
      openDetail("development", list[0].id);
      return;
    }
    state.detail = { kind: "development-list", id: String(rank) };
    var body = '<h3 class="colony-detail-title">' + esc(t("eventsTitle")) + '</h3>' +
      '<div class="colony-detail-meta"><span>' + esc(langText(state.colony.title)) + '</span></div>' +
      '<div class="colony-dev-list">';
    body += list.length ? list.map(function (e) {
      var title = langText(e.name) || langText(e.colonyName) || "";
      var peek = String(e.summary || "").replace(/\{[^}]*\}/g, "").trim();
      if (peek.length > 80) peek = peek.slice(0, 80) + "…";
      return '<button type="button" class="colony-dev-list-item" data-open-development-event="' + esc(e.id || "") + '">' +
        '<b>' + esc(title || t("noData")) + '</b>' +
        (peek ? '<span>' + esc(peek) + '</span>' : "") +
        '</button>';
    }).join("") : '<p class="colony-empty">' + esc(t("noData")) + '</p>';
    body += '</div>';
    dom.detailCard.innerHTML =
      '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
    dom.detail.hidden = false;
  }

  // Colony traits granted by projects: show what data we extracted (native
  // name + id). Detailed modifiers live in the 464MB blueprint cache and are
  // not shipped to the browser; do not invent values.
  function openTraitDetail(id, name) {
    if (!state.open) return;
    ensureDom();
    var found = null;
    function visit(v) {
      if (!v || typeof v !== "object" || found) return;
      if (v.trait && v.trait.id === id) { found = v.trait; return; }
      if (Array.isArray(v)) v.forEach(visit);
      else Object.keys(v).forEach(function (k) { visit(v[k]); });
    }
    visit(window.COLONY_DATA);
    if (!found) {
      var devTrait = developmentRewardEntry(name, id);
      if (devTrait) {
        state.detail = { kind: "trait", id: id };
        var devTraitDesc = devTrait.description ? stripMarkup(langText(devTrait.description)) : "";
        dom.detailCard.innerHTML =
          '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' +
          '<div class="colony-detail-kind">' + esc(t("featureRecord")) + '</div>' +
          '<h3 class="colony-detail-title">' + esc(langText(devTrait.name) || name || id) + '</h3>' +
          '<div class="colony-detail-meta"><span>' + esc(id || "") + '</span></div>' +
          (devTraitDesc
            ? '<div class="colony-detail-group"><h4>' + esc(t("description")) + '</h4><p class="colony-event-body">' + esc(devTraitDesc) + '</p></div>'
            : '<p class="colony-empty">' + esc(t("noDetail")) + '</p>');
        dom.detail.hidden = false;
        return;
      }
      if (openRewardByName(name || id)) return;
      return;
    }
    state.detail = { kind: "trait", id: id };
    var body = '<div class="colony-detail-kind">' + esc(t("featureRecord")) + '</div>' +
      '<h3 class="colony-detail-title">' + esc(langText(found.name) || id) + '</h3>' +
      '<div class="colony-detail-meta"><span>' + esc(id) + '</span></div>';
    var extra = rewardDetailEntries(langText(found.name) || id)
      .filter(function (e) { return e.description && langText(e.description); })[0];
    if (extra) {
      body += '<div class="colony-detail-group"><h4>' + esc(t("description")) + '</h4>' +
        '<p class="colony-event-body">' + esc(stripMarkup(langText(extra.description))) + '</p></div>';
    }
    dom.detailCard.innerHTML =
      '<button class="colony-detail-close" type="button" data-colony-detail-close aria-label="' + esc(t("close")) + '">✕</button>' + body;
    dom.detail.hidden = false;
  }

  // Index of native features granted by colony projects/events, for the
  // clickable passive-trait detail panel.
  var featureIndexCache = null;
  function featureIndex() {
    if (featureIndexCache) return featureIndexCache;
    var map = {};
    function visit(value) {
      if (!value || typeof value !== "object") return;
      if (value.feature && value.feature.id) map[value.feature.id] = value.feature;
      if (Array.isArray(value)) value.forEach(visit);
      else Object.keys(value).forEach(function (k) { visit(value[k]); });
    }
    visit(window.COLONY_DATA);
    visit(window.COLONY_DEVELOPMENT_EVENTS);
    featureIndexCache = map;
    return map;
  }

  function statLabel(key) {
    if (key === "efficiency") return t("efficiency");
    if (key === "security") return t("security");
    if (key === "contentment") return t("complacency");
    return key;
  }

  function renderRankFilter() {
    var options = ["all", 1, 2, 3, 4, 5];
    dom.rankFilter.innerHTML = options.map(function (rank) {
      var active = String(state.eventRank || "all") === String(rank);
      var label = rank === "all" ? t("all") : rankLabel(rank);
      return '<button type="button" class="colony-rank-button' + (active ? " is-active" : "") + '" data-colony-rank="' + rank + '" aria-pressed="' + active + '">' + esc(label) + '</button>';
    }).join("");
  }

  function eventRank(eventData) {
    var match = String(eventData.name || "").match(/_(\d+)$/);
    if (!match) return 0;
    var number = Number(match[1]);
    return number >= 1 && number <= 5 ? number : (((number - 1) % 5) + 1);
  }

  function renderEvents() {
    if (!state.colony) return;
    var rankFilter = state.eventRank || "all";
    var list = events();
    if (rankFilter !== "all") list = list.filter(function (event) { return eventRank(event) === rankFilter; });
    dom.eventCount.textContent = String(list.length);
    dom.events.innerHTML = list.length ? list.map(function (event) {
      var title = langText(event.title) || event.name || t("noData");
      var body = langText(event.description) || "";
      var trigger = (event.trigger || []).map(function (item) { return item.text || (item.kind || ""); }).filter(Boolean).join(" · ");
      if (!trigger && event.startConditions && event.startConditions.Conditions && event.startConditions.Conditions.length) {
        trigger = event.startConditions.Conditions.map(function (c) { return langText(c.text) || c.kind || ""; }).filter(Boolean).join(" · ");
      }
      var choiceCount = (event.choices || []).length;
      var eid = String(event.id || "");
      return '<button type="button" class="colony-event-item" data-colony-event="' + esc(eid) + '">' +
        '<span class="colony-event-icon" aria-hidden="true">⚠</span>' +
        '<span class="colony-event-body">' +
          '<span class="colony-event-title"' + textKey("colony-event:" + eid + ":title", title) + '>' + esc(title) + '</span>' +
          (body ? '<span class="colony-event-desc"' + textKey("colony-event:" + eid + ":desc", body) + '>' + esc(body) + '</span>' : "") +
          '<span class="colony-event-extra">' +
            '<span class="colony-event-rank rank-' + eventRank(event) + '">' + esc(t("development")) + ' ' + esc(eventRank(event) ? rankLabel(eventRank(event)) : t("all")) + '</span>' +
            (trigger ? '<span>' + esc(trigger) + '</span>' : "") +
            '<span>' + esc(t("choices")) + ': ' + esc(String(choiceCount)) + '</span>' +
            '<span>' + esc(event.repeatable ? t("repeatable") : t("once")) + '</span>' +
          '</span>' +
        '</span>' +
      '</button>';
    }).join("") : '<p class="colony-empty">' + esc(t("noData")) + '</p>';
  }

  function renderCharacteristics() {
    if (!state.colony) return;
    var live = computeLiveStats();
    var initial = state.colony.initial || {};
    var metrics = [
      { key: "efficiency", label: t("efficiency"), icon: "⚙", base: Number(initial.efficiency) || 0, value: live.stats.efficiency },
      { key: "contentment", label: t("complacency"), icon: "☮", base: Number(initial.contentment) || 0, value: live.stats.contentment },
      { key: "security", label: t("security"), icon: "⛨", base: Number(initial.security) || 0, value: live.stats.security }
    ];
    dom.characteristics.innerHTML = metrics.map(function (metric) {
      var delta = metric.value - metric.base;
      var dHtml = delta === 0 ? "" : '<span class="metric-delta ' + (delta > 0 ? "up" : "down") + '">' + (delta > 0 ? "+" : "") + delta + '</span>';
      return '<div class="colony-metric"><span class="colony-metric-icon" aria-hidden="true">' + metric.icon + '</span>' +
        '<span class="colony-metric-label">' + esc(metric.label) + '</span>' +
        '<span class="colony-metric-value">' + esc(String(metric.value)) + dHtml + '</span>' +
        '<span class="colony-metric-bar"><i style="width:' + Math.min(100, Math.max(0, metric.value * 10)) + '%"></i></span>' +
        '</div>';
    }).join("");

    // 利润因子按资源计：项目给的 +N、项目成本扣的 −N 都并进资源框，
    // 和人民 / 机械装置 / 塑钢 这些同列，不再单占一行指标。
    var pfName = t("profitFactor");
    var pfBase = 0;
    (state.colony.resources || []).forEach(function (r) {
      if ((langText(r) || r.zh || r.en) === pfName) pfBase = Number(r.count) || 0;
    });
    var pfTotal = pfBase + (live.pfDelta || 0);
    var pfChip = pfTotal || live.pfDelta
      ? '<span class="colony-resource colony-resource-pf"><b>' + (pfTotal > 0 ? "+" : "") + esc(String(pfTotal)) + '</b> ' + esc(pfName) + '</span>'
      : "";

    var names = Object.keys(live.resources).filter(function (name) { return name !== pfName; }).sort();
    var html = (names.length || pfChip)
      ? '<div class="colony-resource-row">' + pfChip + names.map(function (name) {
          var base = 0;
          (state.colony.resources || []).forEach(function (r) { if ((langText(r) || r.zh || r.en) === name) base = Number(r.count) || 0; });
          var val = live.resources[name];
          var d = val - base;
          return '<span class="colony-resource"><b>' + esc(String(val)) + '</b> ' + esc(name) +
            (d ? '<i class="res-delta ' + (d > 0 ? "up" : "down") + '">' + (d > 0 ? "+" : "") + d + '</i>' : '') + '</span>';
        }).join("") + '</div>'
      : '<p class="colony-empty">' + esc(t("noData")) + '</p>';

    // Equipment and passive traits this colony can yield. Listing every
    // project (not only the currently selected ones) is what the traits /
    // resources panel is for: it answers "what can I get here?".
    var gear = [], traits = [];
    var sel = selectedSet(state.colony.id);
    currentProjects().forEach(function (project) {
      var isSel = sel.has(project.id);
      (project.rewards || []).forEach(function (rew) {
        var label = (rew.item && langText(rew.item.name)) ||
          (rew.cargo && langText(rew.cargo.name)) ||
          (rew.trait && langText(rew.trait.name)) || rew.text || rew.kind || "";
        if (!label) return;
        var mark = isSel ? "◆ " : "◇ ";
        if (rew.kind === "RewardItem" || rew.kind === "RewardConsumable" || rew.kind === "RewardCargo") {
          gear.push({ label: label, mark: mark, project: project, selected: isSel });
        } else if (rew.kind === "RewardColonyTrait" || rew.kind === "RewardAddFeature" || rew.kind === "RewardSoulMark") {
          var featureId = rew.feature && rew.feature.id ? rew.feature.id : "";
          // Prefer the native feature name over the generic reward text.
          if (rew.feature && langText(rew.feature.name)) label = langText(rew.feature.name);
          traits.push({ label: label, mark: mark, project: project, selected: isSel, featureId: featureId, reward: rew });
        }
      });
    });
    // De-duplicate by label, preferring the selected-project entry.
    function dedupeChips(list) {
      var seen = {}, out = [];
      list.forEach(function (g) {
        var key = g.label;
        if (seen[key]) {
          if (g.selected) out[seen[key] - 1] = g;
          return;
        }
        seen[key] = out.length + 1;
        out.push(g);
      });
      return out;
    }
    gear = dedupeChips(gear);
    traits = dedupeChips(traits);
    // No project selected yet -> show everything this colony can yield.
    // Once something is selected -> narrow to the selected projects only.
    if (sel.size) {
      gear = gear.filter(function (g) { return g.selected; });
      traits = traits.filter(function (g) { return g.selected; });
    }
    function chip(g) {
      var from = g.project ? (langText(g.project.title) || g.project.name || "") : "";
      // Resolve by id first, then by text (development-event rewards only have
      // names, and native ship gear has no browser item panel).
      var target = (g.reward && rewardTarget(g.label)) || null;
      var attrs = ' data-reward-name="' + esc(g.label) + '"';
      if (g.featureId) attrs += ' data-feature-id="' + esc(g.featureId) + '"';
      else if (g.reward && g.reward.item && g.reward.item.id) attrs += ' data-item-id="' + esc(g.reward.item.id) + '"';
      else if (g.reward && g.reward.trait && g.reward.trait.id) attrs += ' data-trait-id="' + esc(g.reward.trait.id) + '"';
      else if (target) attrs += rewardAttr(target);
      attrs += ' role="button" tabindex="0"';
      return '<span class="colony-reward-chip is-clickable' + (g.selected ? " is-selected" : "") + '"' + attrs +
        ' title="' + esc((from ? from + " · " : "") + g.label) + '">' + esc(g.mark + g.label) + '</span>';
    }
    if (gear.length) html += '<div class="colony-extra-rewards"><h4>' + esc(t("gearRewards")) +
      '</h4>' + gear.map(chip).join("") + '</div>';
    if (traits.length) html += '<div class="colony-extra-rewards"><h4>' + esc(t("passiveRewards")) +
      '</h4>' + traits.map(chip).join("") + '</div>';
    dom.traits.innerHTML = html;
  }

  function applyLayout() {
    if (!dom || !dom.root) return;
    dom.root.classList.toggle("layout-vertical", !!state.verticalLayout);
    if (dom.layoutToggle) {
      dom.layoutToggle.textContent = "⇄ " + t(state.verticalLayout ? "layoutVertical" : "layoutHorizontal");
      dom.layoutToggle.setAttribute("aria-pressed", String(!!state.verticalLayout));
      dom.layoutToggle.setAttribute("title", t(state.verticalLayout ? "layoutVertical" : "layoutHorizontal"));
    }
  }

  function renderAll() {
    ensureDom();
    renderTabs();
    renderRankFilter();
    renderEvents();
    renderGrid();
    renderCharacteristics();
    applyLayout();
    dom.root.setAttribute("aria-label", t("title"));
    if (state.detail && !dom.detail.hidden) {
      if (state.detail.kind === "development-list") openDevelopmentList(Number(state.detail.id));
      else openDetail(state.detail.kind, state.detail.id);
    }
  }

  function switchColony(systemId) {
    if (!state.systemId || state.systemId === systemId) return;
    var colony = findColony(systemId);
    if (!colony) return;
    state.systemId = systemId;
    state.colony = colony;
    closeDetail();
    renderAll();
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (error) {
      return false;
    }
  }

  function clearAnimTimer() {
    if (!state.animTimer) return;
    window.clearTimeout(state.animTimer);
    state.animTimer = null;
  }

  function closeAnimDuration() {
    return prefersReducedMotion() ? 0 : (window.matchMedia("(max-width: 760px)").matches ? 300 : 400);
  }

  function finishClose() {
    if (!dom) return;
    dom.root.classList.remove("colony-leaving");
    dom.root.hidden = true;
    dom.root.setAttribute("aria-hidden", "true");
    dom.detail.hidden = true;
    dom.detailCard.innerHTML = "";
    dom.toast.hidden = true;
    document.body.classList.remove("colony-open");
    state.animTimer = null;
  }

  function open(systemId, language) {
    var d = data();
    if (!d) { console.error(t("dataMissing")); return false; }
    var wasOpen = state.open;
    if (!wasOpen) {
      var requested = language || document.documentElement.lang || "zh";
      state.language = String(requested).toLowerCase().indexOf("en") === 0 ? "en" : "zh";
    } else if (language) {
      state.language = String(language).toLowerCase().indexOf("en") === 0 ? "en" : "zh";
    }
    var colony = findColony(systemId);
    if (!colony) { console.warn(t("unknownColony") + systemId); return false; }
    state.systemId = colony.systemId;
    state.colony = colony;
    state.open = true;
    state.eventRank = "all";
    try { localStorage.setItem("koronus:colony-last", colony.systemId); } catch (e) { /* ignore */ }
    ensureDom();
    renderAll();
    dom.root.hidden = false;
    dom.root.removeAttribute("aria-hidden");
    dom.root.classList.remove("colony-leaving");
    if (!wasOpen && !prefersReducedMotion()) {
      clearAnimTimer();
      dom.root.classList.remove("colony-entering");
      // Force a style flush so reopening after a close always replays the turn.
      void dom.root.offsetWidth;
      dom.root.classList.add("colony-entering");
      state.animTimer = window.setTimeout(function () {
        dom.root.classList.remove("colony-entering");
        state.animTimer = null;
      }, 560);
    }
    document.body.classList.add("colony-open");
    return true;
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    state.colony = null;
    state.systemId = null;
    clearAnimTimer();
    if (dom) {
      dom.root.classList.remove("colony-entering");
      if (prefersReducedMotion()) {
        finishClose();
        return;
      }
      dom.root.classList.add("colony-leaving");
      state.animTimer = window.setTimeout(finishClose, closeAnimDuration());
      return;
    }
    document.body.classList.remove("colony-open");
  }

  function setLanguage(lang) {
    state.language = String(lang || "zh").toLowerCase().indexOf("en") === 0 ? "en" : "zh";
    if (state.open && state.colony) renderAll();
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && state.open) {
      event.preventDefault();
      event.stopPropagation();
      if (!dom.detail.hidden) closeDetail();
      else close();
    }
  });

  // Resource links inside the colony panel jump to the map's resource view;
  // contract-unlock links jump to the quest page's contract detail.
  document.addEventListener("click", function (event) {
    if (!state.open || !dom || !dom.root.contains(event.target)) return;
    var contract = event.target.closest && event.target.closest(".contract-link");
    if (contract) {
      event.preventDefault();
      event.stopPropagation();
      var qid = contract.getAttribute("data-quest");
      var questUrl = "quests.html?quest=" + encodeURIComponent(qid);
      if (window.QUEST_PAGE_URL) questUrl = window.QUEST_PAGE_URL + "?quest=" + encodeURIComponent(qid);
      window.location.href = questUrl;
      return;
    }
    var link = event.target.closest && event.target.closest(".resource-link");
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    var name = link.getAttribute("data-resource") || link.textContent;
    close();
    if (window.KoronusMap && window.KoronusMap.focusResource) window.KoronusMap.focusResource(name);
  });

  // 从侧边栏搜索跳进来：先打开该殖民地，再直接打开对应项目 / 发展事件详情。
  function openRef(systemId, kind, id, language) {
    if (!open(systemId, language)) return false;
    ensureDom();
    openDetail(kind, id);
    return true;
  }

  // 侧边栏「殖民地管理」入口：优先打开上次查看的殖民地，
  // 没有记录时按标签页顺序取第一块。
  function rememberedSystemId() {
    var list = colonies();
    if (!list.length) return null;
    var last = null;
    try { last = localStorage.getItem("koronus:colony-last"); } catch (e) { last = null; }
    if (last) {
      for (var i = 0; i < list.length; i++) if (list[i].systemId === last) return last;
    }
    for (var j = 0; j < COLONY_TAB_ORDER.length; j++) {
      for (var k = 0; k < list.length; k++) if (list[k].id === COLONY_TAB_ORDER[j]) return list[k].systemId;
    }
    return list[0].systemId;
  }

  function bindQuickEntry() {
    var btn = document.getElementById("colonyQuickOpen");
    if (!btn || btn.dataset.colonyBound === "1") return;
    btn.dataset.colonyBound = "1";
    btn.addEventListener("click", function () {
      var systemId = rememberedSystemId();
      if (!systemId) return;
      open(systemId, document.documentElement.lang);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindQuickEntry);
  else bindQuickEntry();

  window.KoronusColony = { open: open, close: close, setLanguage: setLanguage, openRef: openRef };
})();

