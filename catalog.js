(() => {
  const lower = (uuid) => String(uuid || "").toLowerCase();
  const CATALOG = window.KORONUS_EQUIPMENT_CATALOG || { categories: [] };
  const DETAILS = (window.KORONUS_ITEM_DETAILS || {}).items || {};
  const DAMAGE_TYPES = window.KORONUS_ITEM_DAMAGE_TYPES || {};
  const DAMAGE_TYPE_NAMES = {
    Rending: { zh: "撕裂", en: "Rending" },
    Energy: { zh: "能量", en: "Energy" },
    Impact: { zh: "冲击", en: "Impact" },
    Piercing: { zh: "穿刺", en: "Piercing" },
    Fire: { zh: "火焰", en: "Fire" },
    Toxic: { zh: "毒素", en: "Toxic" },
    Warp: { zh: "亚空间", en: "Warp" },
    Shock: { zh: "电击", en: "Shock" },
    Direct: { zh: "直击", en: "Direct" },
    Power: { zh: "高能", en: "Power" },
    Neural: { zh: "精神", en: "Mental" },
    Surge: { zh: "涌流", en: "Surge" },
  };
  const RARITY = (window.KORONUS_ITEM_RARITY || {}).rarity || {};
  const ORIGIN_LIST = (window.KORONUS_EQUIPMENT_ORIGINS || {}).equipment || [];
  const originsByGuid = new Map(ORIGIN_LIST.map((entry) => [lower(entry.guid), entry]));
  // Compact occurrence index generated from the live location data.  The
  // hand-built origins file predates many map patches and only covers the
  // older verified cache set, so it cannot be the sole source of map links.
  const MAP_SOURCES = window.KORONUS_EQUIPMENT_MAP_SOURCES || {};
  // 点位索引：出处能不能跳，取决于这张地图里是否真的存在这个标记点。
  const MAP_NODE_INDEX = window.KORONUS_MAP_NODE_INDEX || {};
  const MERCHANTS = (window.KORONUS_MERCHANT_DATA || {}).merchants || [];
  // 手工表只覆盖确认过的地图；原生表（由蓝图 etude 章节容器生成）只补空缺，
  // 手工值永远优先，避免把“序章”这类人工判定被原生容器号覆盖掉。
  const MAP_CHAPTERS = {
    ...(window.KORONUS_MAP_CHAPTERS_NATIVE || {}),
    ...(window.KORONUS_MAP_CHAPTERS || {}),
  };
  const ABILITY_ICONS = (window.KORONUS_ABILITY_ICONS || {}).icons || {};
  const GLOSS = window.KORONUS_GLOSSARY || { abilities: {}, terms: {} };
  const ACQ = (window.KORONUS_ITEM_ACQUISITIONS || {}).acquisitions || {};
  // 蓝图挂载扫描（item-source-scan.json 编译产物）：给"没有任何具体出处"的
  // 装备补一条类型说明（单位装备／场景容器／剧情事件／陈列品），总比空白强。
  const SRC_FLAGS = window.KORONUS_ITEM_SOURCE_FLAGS || {};
  // 殖民地项目奖励（colonies.js 编译产物）：项目完工后直接发到仓库的装备。
  const COLONY_SOURCES = window.KORONUS_ITEM_COLONY_SOURCES || {};
  // Enemy-only natural / boss weapons: they are unit loadouts, not loot, so
  // they must not be presented under the catalog's "掉落出处" heading.
  const NO_DROP_SOURCE_UUIDS = new Set([
    "4db84c69aaab452085c01a7963cefab5", // 灵质等离子炮
    "9d3928fca2c1458da7cddd0b74abc8a2", // 热熔（12–19 能量）
    "a14f678608e944da81a03bec06e4cd9d", // 机械巨颚
    "2e62cf9a1a0b4f43aa1322e158a220fa", // 利爪
    "f42d0f87e9c04b24b2b201d1db36c0eb", // 利爪
  ]);
  const MERCHANT_TABLES = (window.KORONUS_MERCHANT_DATA || {}).tables || [];
  const tableByBlueprint = new Map(
    MERCHANT_TABLES.map((table) => [String(table.blueprint || ""), table]),
  );

  function catalogFallbackName(entry) {
    const top = entry?.topId || "";
    const sub = entry?.subId || "";
    if (top === "weapons") return sub.startsWith("melee") ? "melee" : "ranged";
    if (["shields", "armour", "helmets", "boots", "gloves", "cloaks", "necklaces", "accessories", "protocols", "augments"].includes(top)) {
      return "InventoryFilterIcon_Armor";
    }
    if (top === "ship") return "voidship-frigate";
    return "slot-item-bg";
  }

  // Chapter-4 vendor stock ships in separate tables.  The game injects those
  // tables into the chapter-2 vendors through the Chapter04 etude, so a
  // chapter-4-only item has no merchants[].inventory row of its own.  Map each
  // base table to its chapter-4 counterpart and index those rows as the same
  // vendor, otherwise catalog search shows "No recorded source" for them.
  const CHAPTER4_SOURCE_LABELS = {
    Drusian: {
      zh: "第四章 · 怒焰星系 · 希罗尼穆斯·多罗洛索（德鲁苏斯声望）",
      en: "Chapter 4 · Furibundus · Hieronymus Doloroso (Drusians reputation)",
    },
    Explorator: {
      zh: "第四章 · 怒焰星系 · 奥普蒂孔22号（开拓者声望）",
      en: "Chapter 4 · Furibundus · Opticon-22 (Explorators reputation)",
    },
    Liege: {
      zh: "第四章 · 怒焰星系 · 弗拉迪姆·托卡拉总督（卡斯巴利卡声望）",
      en: "Chapter 4 · Furibundus · Vladaym Tocara the Liege (Kasballica reputation)",
    },
    Pirate: {
      zh: "第四章 · 怒焰星系 · 莱萨（虚空协联声望）",
      en: "Chapter 4 · Furibundus · Ryzza (Fellowship of the Void reputation)",
    },
    PetVendor: {
      zh: "第四章 · 奇珍商人",
      en: "Chapter 4 · Curiosity Merchant",
    },
  };

  function chapter4TablesFor(merchant) {
    const blueprint = String(merchant?.tableBlueprint || "");
    const names = [];
    const base = blueprint.match(/^(.*?)Chapter2_VendorTable_(Base|Advanced)$/i);
    if (base) names.push(`${base[1]}Chapter4_VendorTable_${base[2]}`);
    if (/^PetVendor/i.test(blueprint)) {
      ["Base", "Dogmatic", "Heretic", "Iconoclast"].forEach((suffix) => {
        names.push(`PetVendorChapter4_VendorTable_${suffix}`);
      });
      names.push("PetVendorStartFromChapter4_VendorTable_Base");
    }
    return [...new Set(names)]
      .map((name) => tableByBlueprint.get(name))
      .filter(Boolean);
  }

  function chapter4SourceLabel(merchant) {
    const blueprint = String(merchant?.tableBlueprint || "");
    const key = Object.keys(CHAPTER4_SOURCE_LABELS)
      .find((prefix) => blueprint.startsWith(prefix));
    return key ? CHAPTER4_SOURCE_LABELS[key] : null;
  }

  const merchByGuid = new Map();
  MERCHANTS.forEach((merchant) => {
    (merchant.inventory || []).forEach((item) => {
      const guid = lower(item.uuid || item.itemId || item.item?.uuid);
      if (!guid) return;
      if (!merchByGuid.has(guid)) merchByGuid.set(guid, []);
      merchByGuid.get(guid).push({
        ...merchant,
        reputationRequirement: Number(item.reputationRequirement) || 0,
        profitFactorRequirement: Number(item.profitFactorRequirement) || 0,
      });
    });
  });
  // Index chapter-4 rows only when the base vendor tables do not already
  // contain that item; this keeps existing chapter-2 sources unchanged and
  // gives chapter-4-only goods their correct vendor row.
  const baseIndexedGuids = new Set(merchByGuid.keys());
  MERCHANTS.forEach((merchant) => {
    const tables = chapter4TablesFor(merchant);
    if (!tables.length) return;
    const sourceLabel = chapter4SourceLabel(merchant);
    const chapter4Merchant = {
      ...merchant,
      chapter: 4,
      chapter4: true,
      sourceLabel,
    };
    const seen = new Set();
    tables.forEach((table) => {
      (table.inventory || []).forEach((row) => {
        const guid = lower(row.uuid || row.itemId || row.item?.uuid);
        if (!guid || baseIndexedGuids.has(guid) || seen.has(guid)) return;
        seen.add(guid);
        if (!merchByGuid.has(guid)) merchByGuid.set(guid, []);
        merchByGuid.get(guid).push({
          ...chapter4Merchant,
          reputationRequirement: Number(row.reputationRequirement) || 0,
          profitFactorRequirement: Number(row.profitFactorRequirement) || 0,
        });
      });
    });
  });

  // 以上两条只读了 merchant.inventory（各商人的 Base 库存表）和第四章映射表。
  // 游戏里每个声望商人还有一张 Advanced 表（声望进阶货，比如解体大师的
  // HaemunculiChapter3_VendorTable_Advanced），这些装备在原逻辑里没有任何
  // 商人行，图鉴就显示"未记录出处"。这里把 merchant-data 里所有非测试的
  // 库存表都补进索引：只补尚无记录的 uuid，已有行的商品不受影响。
  function vendorFamily(blueprint) {
    const text = String(blueprint || "");
    const withChapter = text.match(/^(.*?)Chapter\d+_VendorTable_/i);
    if (withChapter) return withChapter[1];
    const plain = text.match(/^(.*?)_VendorTable_/i);
    return plain ? plain[1] : "";
  }
  function vendorChapter(blueprint) {
    const match = String(blueprint || "").match(/Chapter(\d+)_VendorTable_/i);
    return match ? Number(match[1]) : null;
  }
  const merchantsByVendorFamily = new Map();
  MERCHANTS.forEach((merchant) => {
    const family = vendorFamily(merchant.tableBlueprint);
    if (!family) return;
    if (!merchantsByVendorFamily.has(family)) merchantsByVendorFamily.set(family, []);
    merchantsByVendorFamily.get(family).push(merchant);
  });
  MERCHANT_TABLES.forEach((table) => {
    const blueprint = String(table.blueprint || "");
    if (!/VendorTable/i.test(blueprint) || /Test/i.test(blueprint)) return;
    if (!(table.inventory || []).length) return;
    const family = vendorFamily(blueprint);
    const chapter = vendorChapter(blueprint);
    let sellers = merchantsByVendorFamily.get(family) || [];
    if (!sellers.length) return;
    const sameChapter = sellers.filter((m) => vendorChapter(m.tableBlueprint) === chapter);
    if (sameChapter.length) sellers = sameChapter;
    const seen = new Set();
    (table.inventory || []).forEach((row) => {
      const guid = lower(row.uuid || row.itemId || row.item?.uuid);
      if (!guid || seen.has(guid)) return;
      seen.add(guid);
      if (merchByGuid.has(guid)) return; // 已有来源的商品保持原样
      merchByGuid.set(guid, sellers.map((merchant) => ({
        ...merchant,
        chapter: chapter ?? merchant.chapter,
        reputationRequirement: Number(row.reputationRequirement) || 0,
        profitFactorRequirement: Number(row.profitFactorRequirement) || 0,
      })));
    });
  });

  // Chapter-4 vendor stock is injected into a chapter-2 vendor table at runtime
  // by etude WH-280763 (AddLootToVendorTable), so it never appears in any
  // merchants[].inventory entry.  Keep the handful of confirmed exceptions here
  // rather than treating their vendor source as unknown.
  const SOURCE_OVERRIDES = {
    "80a9a29d43f04f98a57525d5e2ea57ff": [{
      badge: { zh: "商人", en: "Vendor" },
      text: {
        zh: "第四章 · 怒焰星系 · 弗拉迪姆·托卡拉总督 · 卡斯巴利卡声望22级88利润因子",
        en: "Chapter 4 · Furibundus · Vladaym Tocara the Liege · Kasballica reputation rank 22 · 88 Profit Factor",
      },
    }],
    // 至高守护：DLC1 终章的虫群族长（GenestealerPatriarch_Melee_VoidshipBridge）
    // 掉落，战场是虚空舰舰桥那张 remaining-5e03df0807a0，地图来源索引没覆盖到。
    "b27dcd15180f482fa201df8ced8904bc": [{
      badge: { zh: "首领掉落", en: "Boss drop" },
      text: {
        zh: "第四章（DLC1）· 虚空舰舰桥 · 虫群族长掉落",
        en: "Chapter 4 (DLC1) · Voidship Bridge · Sire (Genestealer Patriarch) drop",
      },
      chapter: 4,
    }],
    // 烈士之靴挂在 FootfallZandorDrusian_Hieronimus_Ch04：第四章脚落港德鲁苏斯
    // 声望线的交付人，属于声望奖励而不是掉落。
    "c9181356067e490c87e38db81472d855": [{
      badge: { zh: "声望奖励", en: "Reputation reward" },
      text: {
        zh: "第四章 · 脚落港 · 德鲁苏斯教派声望奖励（希罗尼穆斯·多罗洛索交付）",
        en: "Chapter 4 · Footfall · Drusians reputation reward (delivered by Hieronymus Doloroso)",
      },
      chapter: 4,
    }],
    // 仁慈斗篷：第四章格扎尔特默前哨站室内、门检后的战利品箱。
    "9361c66b4371414d9bb36738bf0bcc67": [{
      badge: { zh: "战利品箱", en: "Loot chest" },
      text: {
        zh: "第四章 · 格扎尔特默 · 前哨站室内门后箱子（与热熔炸弹×2、共振手雷×2同箱）",
        en: "Chapter 4 · Quetza Temer Outpost · chest past the door check (with 2 Melta Charges and 2 Resonance Grenades)",
      },
      chapter: 4,
    }],
    // 机械大教堂最终竞技场：属于敌方单位的装备掉落，不是固定宝箱。
    "67db0f23724442fbae91a21191114c54": [{
      badge: { zh: "敌人掉落", en: "Enemy drop" },
      text: {
        zh: "机械大教堂 · 最终竞技场 · 太空野狼的装备掉落（非固定宝箱）",
        en: "Machine Cathedral · Final Arena · Space Wolf gear drop (not a guaranteed chest)",
      },
    }],
    "3e4639c71ec04eb9a7ef72bffd69bdba": [{
      badge: { zh: "敌人掉落", en: "Enemy drop" },
      text: {
        zh: "机械大教堂 · 最终竞技场 · 破晓锋刃的装备掉落（非固定宝箱）",
        en: "Machine Cathedral · Final Arena · Edge of Daybreak gear drop (not a guaranteed chest)",
      },
    }],
  };

  // Deduplicate merchants by display name + location, not by entity id: the same
  // seller blueprint can be emitted through several duplicate vendor records
  // sharing one stock table (different ids, identical name and place).
  function merchantKey(m) {
    const pair = (obj) => `${loc(obj) || ""}`;
    return `${pair(m.name)}|${pair(m.mapName)}|${pair(m.locationName)}`;
  }

  // Source rows are named after the reputation track the vendor belongs to,
  // not the individual shopkeeper.  Several merchants can therefore collapse
  // into one "Kasballica reputation" row.
  const REPUTATION_LABELS = {
    zh: {
      "帝国海军": "帝国海军声望",
      "卡斯巴利卡犯罪集团": "卡斯巴利卡声望",
      "虚空协联": "虚空协联声望",
      "德鲁苏斯教派": "德鲁苏斯声望",
      "开拓者": "开拓者声望",
    },
    en: {
      "Imperial Navy": "Imperial Navy reputation",
      "Kasballica Mission": "Kasballica reputation",
      "Fellowship of the Void": "Fellowship of the Void reputation",
      "Drusians": "Drusians reputation",
      "Explorators": "Explorators reputation",
    },
  };

  function merchantReputationLabel(m) {
    const faction = lang === "zh" ? m.faction?.zh : m.faction?.en;
    return (REPUTATION_LABELS[lang] || {})[faction] || "";
  }

  function merchantDisplayName(m) {
    return loc(m.sourceLabel) || merchantReputationLabel(m) || loc(m.name);
  }

  // 商人库存按声望分级解锁：把蓝图的声望点数阈值换回玩家看得懂的等级。
  function merchantRepLevel(m) {
    const req = Number(m.reputationRequirement) || 0;
    const levels = Array.isArray(m.reputationLevels) ? m.reputationLevels : [];
    if (!levels.length) return 0;
    let level = 1;
    levels.forEach((entry) => {
      const value = Number(entry.value);
      const lv = Number(entry.level);
      if (Number.isFinite(value) && Number.isFinite(lv) && req >= value && lv > level) level = lv;
    });
    return level;
  }

  // 出处行统一写成“德鲁苏斯声望2级”：声望名 + 数字等级，中间不留空格。
  // 第四章的标签本身带“（虚空协联声望）”，这里把括号剥掉，避免出现两遍声望名。
  // 等级后面再带该商品的利润因子门槛，例如“2级14利润因子”。
  function merchantSourceParts(m) {
    const level = merchantRepLevel(m) || 1;
    const pf = Math.max(0, Number(m.profitFactorRequirement) || 0);
    const faction = merchantReputationLabel(m);
    const name = merchantDisplayName(m);
    if (lang === "zh") {
      const tail = `${level}级${pf}利润因子`;
      if (!faction) return { name, tail };
      const stripped = name.replace(/[（(][^（）()]*声望[^（）()]*[）)]$/, "").trim();
      if (stripped && stripped !== name) return { name: `${stripped} · ${faction}`, tail };
      if (name.endsWith(faction)) return { name, tail };
      return { name: `${name} · ${faction}`, tail };
    }
    const tail = ` rank ${level} · ${pf} Profit Factor`;
    if (!faction) return { name, tail };
    const stripped = name.replace(/\s*\([^()]*reputation\)$/i, "").trim();
    if (stripped && stripped !== name) return { name: `${stripped} · ${faction}`, tail };
    if (name.endsWith(faction)) return { name, tail };
    return { name: `${name} · ${faction}`, tail };
  }

  function merchantSourceKey(m) {
    return merchantDisplayName(m);
  }

  function occurrenceKey(o) {
    return `${o?.mapId || ""}|${o?.nodeId || ""}`;
  }

  function dedupeOccurrences(lists) {
    const seen = new Map();
    const out = [];
    lists.flat().forEach((o) => {
      if (!o || !o.mapId || !o.nodeId) return;
      const key = occurrenceKey(o);
      const prev = seen.get(key);
      if (prev) {
        // 出处明细（equipment-origins）里的同一条目通常没有 nodeName，
        // 地图来源表里才有；合并补全，源列表才不会只剩地图名。
        if (!prev.nodeName && o.nodeName) prev.nodeName = o.nodeName;
        if (!prev.mapName && o.mapName) prev.mapName = o.mapName;
        return;
      }
      seen.set(key, o);
      out.push(o);
    });
    return out;
  }

  // Ship modules are emitted through several wrapper merchants that share one
  // ship-vendor stock table. Prefer the record whose seller and chapter are
  // actually confirmed, so the card shows one trustworthy source instead of
  // three copies of the same stock list.
  function merchantQuality(m) {
    return [
      m.locationConfirmed ? 0 : 1,
      typeof m.chapter === "number" ? 0 : 1,
      (loc(m.mapName) || loc(m.locationName)) ? 0 : 1,
      loc(m.name) || "",
    ];
  }

  function rankMerchants(merchants) {
    return [...merchants].sort((a, b) => {
      const left = merchantQuality(a);
      const right = merchantQuality(b);
      for (let i = 0; i < 3; i += 1) {
        if (left[i] !== right[i]) return left[i] - right[i];
      }
      return left[3].localeCompare(right[3]);
    });
  }

  function merchantRowsFor(merchants, topId) {
    let rows = rankMerchants(merchants);
    if (topId === "ship") rows = rows.slice(0, 1);
    const seen = new Set();
    return rows.filter((merchant) => {
      const key = merchantSourceKey(merchant);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function isMerchantExtra(source) {
    const badge = String(loc(source?.badge) || "").trim().toLowerCase();
    return badge === "商人" || badge === "merchant" || badge === "vendor";
  }

  // Concrete source chapters: vendor chapter hints plus the story-location
  // chapter attached to each loot/exploration occurrence. Chapter 4 evidence
  // comes only from the merchant goods table; anything without a source stays
  // unmarked.
  function entryChapters(merchants, occurrences, extras) {
    const set = new Set();
    merchants
      .map((m) => m.chapter)
      .filter((c) => typeof c === "number" && c >= 0)
      .forEach((c) => set.add(c));
    (occurrences || []).forEach((o) => {
      // 同一张图可能横跨两章（例如陈列馆·硬光实验区：第四章的实验室、
      // 第五章的特拉金最终战），所以单条出处可以覆盖所在图的章节。
      const ch = typeof o.chapter === "number" ? o.chapter : MAP_CHAPTERS[o.mapId];
      if (typeof ch === "number" && ch >= 0) set.add(ch);
    });
    (extras || []).forEach((source) => {
      const ch = source?.chapter;
      if (typeof ch === "number" && ch >= 0) set.add(ch);
    });
    return [...set].sort((a, b) => a - b);
  }
  const entryChapter = (chapters) => chapters.length ? chapters[0] : null;
  const chapterLabel = (ch) => {
    if (ch === 0) return lang === "zh" ? "序章" : "Prologue";
    return lang === "zh" ? `第${ch}章` : `Ch ${ch}`;
  };
  const CHAPTER_OPTIONS = [0, 1, 2, 3, 4, 5];

  const I18N = {
    zh: {
      documentTitle: "装备图鉴 · 行商浪人喵喵工具",
      title: "装备图鉴",
      searchPlaceholder: "搜索装备名称或描述…",
      noResults: "没有匹配的装备",
      all: "全部",
      dlc: "DLC",
      dlcFilter: "DLC 筛选",
      dlcAll: "全部 DLC",
      dlcBase: "本体",
      sortBy: "排序",
      sortDefault: "默认",
      sortDamage: "期望伤害",
      sortRate: "射速",
      sortArmor: "护甲",
      sortChapter: "章节",
      chapterFilter: "章节",
      chapterAll: "全部章节",
      chapterMixed: "多选…",
      description: "描述",
      effects: "效果",
      positiveEffect: "正面效果",
      negativeEffect: "负面效果",
      overdrive: "电激（镀锌）能力",
      overdriveNote: "X 为随装备实时变化的数值；属性加值 = 属性值 ÷ 10（向下取整）。",
      requirements: "需求",
      itemNameLabel: "装备名称",
      removeRequirements: "移除装备前提",
      removeRequirementsHint: "勾选后，保存为 Mod 时删掉该装备的装备前提（如必须星际战士 / 必须非星际战士装备）",
      removedTag: "Mod：已移除",
      attacks: "攻击模式",
      editEntry: "Mod 模式",
      editExit: "退出 Mod 模式",
      editBarHint: "Mod 模式：点能力图标后的 + 添加攻击能力，点 × 移除；属性数值可直接修改（仅 Mod 模式生效）",
      modModeTip: "自由编辑装备的属性、攻击方式，并打包成mod导入你的游戏",
      editModifiedTemplate: "已修改 {n} 件装备",
      editNoChanges: "尚未修改",
      editSave: "保存为 Mod",
      editSaving: "保存中…",
      editReset: "清空改动",
      editFilterAll: "显示：全部装备",
      editFilterModified: "显示：已修改装备",
      editRestoreOne: "还原",
      editRestoreOneTitle: "还原该装备的全部 Mod 改动",
      editRestoredToast: "已还原该装备",
      editClearConfirm: "清空所有装备改动？",
      editNothingToSave: "没有可保存的改动",
      editSavedPrefix: "已保存并部署为 Mod：",
      editSavedSuffix: "（重启游戏后生效）",
      editSaveFailed: "保存失败：",
      editFallbackSaved: "已下载补丁数据（未连接桌面服务）",
      addAttackAbility: "添加攻击能力",
      removeAttackAbility: "移除该攻击能力",
      abilityForeignWarning: "该能力不属于武器原生组别，游戏内可能会有bug",
      abilityForeignBadge: "非原生组别",
      abilitySearchPlaceholder: "搜索能力名称或类型…",
      noUsableAbilities: "没有可添加的攻击能力",
      slotsFull: "武器能力槽已满（5/5）",
      rateOfFireLabel: "射速",
      maxDistanceLabel: "最大距离",
      damageLabel: "伤害",
      handsLabel: "持握方式",
      oneHandedLabel: "单手",
      twoHandedLabel: "双手",
      staffPowerLabel: "法杖力量等级",
      staffPowerDynamicNote: "（动态）",
      aoeBurstNote: "范围攻击 + 连发：范围攻击会按射速连续结算",
      expected: "期望",
      expectedTotal: "期望总伤",
      armorLabel: "护甲",
      penetrationLabel: "护甲穿透",
      deflectionLabel: "偏转",
      dodgePenaltyLabel: "闪避减值",
      dodgePenetrationLabel: "闪避减免",
      recoilLabel: "后坐力",
      dropTitle: "掉落出处",
      srcCache: "储藏点",
      srcEvent: "事件",
      srcNpc: "NPC",
      srcEnemy: "敌人",
      srcPoint: "地点",
      srcMerchant: "商人",
      srcQuest: "任务奖励",
      srcLootPack: "战利品表（掉落）",
      srcUnitLoadout: "敌人装备配置",
      srcContainer: "场景容器",
      srcCompanion: "队友装备配置",
      srcPreset: "角色预设装备",
      srcDisplay: "陈列品（不可拾取）",
      srcUnknown: "未记录出处",
      openMap: "在地图上查看",
      openMerchant: "打开商人库存",
      noMarker: "该地点没有可定位的标记点",
      dupSuffix: "同名",
      expandHint: "展开子类",
      collapseHint: "收起子类",
      batchSearch: "装备批量检索",
    },
    en: {
      documentTitle: "Equipment Catalog · Rogue Trader Interactive Map",
      title: "Equipment Catalog",
      searchPlaceholder: "Search equipment name or description…",
      noResults: "No matching equipment",
      all: "All",
      dlc: "DLC",
      dlcFilter: "DLC filter",
      dlcAll: "All DLC",
      dlcBase: "Base game",
      sortBy: "Sort",
      sortDefault: "Default",
      sortDamage: "Expected damage",
      sortRate: "Rate",
      sortArmor: "Armour",
      sortChapter: "Chapter",
      chapterFilter: "Chapter",
      chapterAll: "All chapters",
      chapterMixed: "Multiple…",
      description: "Description",
      effects: "Effects",
      positiveEffect: "Positive effect",
      negativeEffect: "Negative effect",
      overdrive: "Overdrive ability",
      overdriveNote: "X is a runtime value from the item; a characteristic bonus is floor(value / 10).",
      requirements: "Requirements",
      itemNameLabel: "Item name",
      removeRequirements: "Remove requirements",
      removeRequirementsHint: "When checked, saving as a mod removes this item's equipment requirements (e.g. Adeptus Astartes only / non-Astartes only)",
      removedTag: "Mod: removed",
      attacks: "Attacks",
      editEntry: "Mod Mode",
      editExit: "Exit Mod Mode",
      editBarHint: "Mod mode: click + after ability icons to add an attack ability, × to remove; stat values are editable (mod mode only)",
      modModeTip: "Freely edit item stats and attack modes, then package the changes into a mod for your game",
      editModifiedTemplate: "{n} item(s) edited",
      editNoChanges: "No edits yet",
      editSave: "Save as Mod",
      editSaving: "Saving…",
      editReset: "Clear edits",
      editFilterAll: "Showing: All items",
      editFilterModified: "Showing: Edited items",
      editRestoreOne: "Restore",
      editRestoreOneTitle: "Restore all Mod edits for this item",
      editRestoredToast: "Item restored",
      editClearConfirm: "Clear all equipment edits?",
      editNothingToSave: "Nothing to save",
      editSavedPrefix: "Saved and deployed as mod: ",
      editSavedSuffix: " (restart the game to apply)",
      editSaveFailed: "Save failed: ",
      editFallbackSaved: "Patch data downloaded (desktop service unavailable)",
      addAttackAbility: "Add attack ability",
      removeAttackAbility: "Remove this attack ability",
      abilityForeignWarning: "This ability is not part of the weapon's native group; it may cause bugs in game",
      abilityForeignBadge: "Foreign group",
      abilitySearchPlaceholder: "Search ability name or type…",
      noUsableAbilities: "No attack abilities available",
      slotsFull: "Weapon ability slots are full (5/5)",
      rateOfFireLabel: "Rate of Fire",
      maxDistanceLabel: "Max distance",
      damageLabel: "Damage",
      handsLabel: "Grip",
      oneHandedLabel: "One-Handed",
      twoHandedLabel: "Two-Handed",
      staffPowerLabel: "Staff power level",
      staffPowerDynamicNote: " (dynamic)",
      aoeBurstNote: "Area attack + Burst: the area attack resolves Rate of Fire times",
      expected: "Avg",
      expectedTotal: "Total avg",
      armorLabel: "Armour",
      penetrationLabel: "Armour pen.",
      deflectionLabel: "Deflection",
      dodgePenaltyLabel: "Dodge penalty",
      dodgePenetrationLabel: "Dodge reduction",
      recoilLabel: "Recoil",
      dropTitle: "Sources",
      srcCache: "Cache",
      srcEvent: "Event",
      srcNpc: "NPC",
      srcEnemy: "Enemy",
      srcPoint: "Point",
      srcMerchant: "Vendor",
      srcQuest: "Quest reward",
      srcLootPack: "Loot pack (drop)",
      srcUnitLoadout: "Enemy loadout",
      srcContainer: "Scene container",
      srcCompanion: "Companion loadout",
      srcPreset: "Character preset loadout",
      srcDisplay: "Display only (not lootable)",
      srcUnknown: "No recorded source",
      openMap: "Open on map",
      openMerchant: "Open merchant stock",
      noMarker: "No marker on this location",
      dupSuffix: "dupes",
      expandHint: "Expand subcategories",
      collapseHint: "Collapse subcategories",
      batchSearch: "Batch search",
    },
  };

  let lang = "zh";
  let T = I18N.zh;

  const PAGE_SIZE = 60;
  const state = { query: "", top: "__all__", sub: "__all__", sort: "default", sortDir: 0, openUuid: null, page: 0, chapters: new Set(), dlc: "__all__", editOnly: false };

  const $ = (id) => document.getElementById(id);

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  // 单手 / 双手只用来上色（蓝 / 红），标签本身保持极窄。
  function handsTone(item) {
    const holding = item && item.holding;
    if (holding === "OneHanded") return "ci-hands--one";
    if (holding === "TwoHanded") return "ci-hands--two";
    const zh = item && item.hands && item.hands.zh;
    if (zh === "单手") return "ci-hands--one";
    if (zh === "双手") return "ci-hands--two";
    return "";
  }

  function loc(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return (lang === "zh" ? obj.zh || obj.en : obj.en || obj.zh) || "";
  }

  // Rogue Trader distinguishes the raw characteristic (41) from its bonus
  // (floor(value / 10), 41 -> 4).  Native text encodes the latter as an empty
  // `Encyclopedia:Bonus` tag around the attribute link, or as
  // `{unit_stat|...|bonus}`.  Both must survive as "意志加值" / "Willpower
  // bonus"; stripping the tag would leave the bare attribute, which reads as a
  // value and is mechanically wrong.
  const ATTRIBUTE_STAT_KEYS = new Set([
    "WarhammerWeaponSkill", "WarhammerBallisticSkill", "WarhammerStrength",
    "WarhammerToughness", "WarhammerAgility", "WarhammerIntelligence",
    "WarhammerPerception", "WarhammerWillpower", "WarhammerFellowship",
    "Characteristic",
  ]);
  const UNIT_STAT_LABELS = {
    WarhammerWeaponSkill: { zh: "武器技能", en: "Weapon Skill" },
    WarhammerBallisticSkill: { zh: "弹道技能", en: "Ballistic Skill" },
    WarhammerStrength: { zh: "力量", en: "Strength" },
    WarhammerToughness: { zh: "坚韧", en: "Toughness" },
    WarhammerAgility: { zh: "敏捷", en: "Agility" },
    WarhammerIntelligence: { zh: "智力", en: "Intelligence" },
    WarhammerPerception: { zh: "感知", en: "Perception" },
    WarhammerWillpower: { zh: "意志", en: "Willpower" },
    WarhammerFellowship: { zh: "社交", en: "Fellowship" },
    Resolve: { zh: "决心", en: "Resolve" },
    PsyRating: { zh: "灵能等级", en: "Psy Rating" },
    Level: { zh: "等级", en: "Level" },
  };

  function plainGlossLabel(label) {
    return String(label || "").replace(/<\/?[^>]+>/g, "").trim();
  }

  function bonusSuffix() {
    return lang === "en" ? " bonus" : "加值";
  }

  function unitStatLabel(key, bonus) {
    const term = GLOSS.terms?.[key];
    const fallback = UNIT_STAT_LABELS[key];
    const name = term?.name
      ? loc(term.name)
      : (fallback ? (lang === "en" ? fallback.en : fallback.zh) : key);
    return bonus ? name + bonusSuffix() : name;
  }

  function resolveGameVariables(value) {
    let text = String(value || "");
    text = text.replace(
      /\{g\|Encyclopedia:Bonus\}\{\/g\}(\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\})/gi,
      (match, tag, key, label) =>
        ATTRIBUTE_STAT_KEYS.has(key) ? plainGlossLabel(label) + bonusSuffix() : match,
    );
    text = text.replace(
      /(\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\})\{g\|Encyclopedia:Bonus\}\{\/g\}/gi,
      (match, tag, key, label) =>
        ATTRIBUTE_STAT_KEYS.has(key) ? plainGlossLabel(label) + bonusSuffix() : match,
    );
    text = text.replace(/属性\{g\|Encyclopedia:Bonus\}\{\/g\}/gi, "属性" + bonusSuffix());
    text = text.replace(/characteristics\{g\|Encyclopedia:Bonus\}\{\/g\}/gi, "characteristics" + bonusSuffix());
    text = text.replace(
      /\{unit_stat\|([A-Za-z_]+)(?:\|([A-Za-z]+))?\}/gi,
      (match, key, kind) => unitStatLabel(key, String(kind || "").toLowerCase() === "bonus"),
    );
    return text;
  }

  // The game substitutes {uip|…} with a live per-item value; a static catalog
  // cannot do that, so show a neutral X and explain it in the section.
  function cleanRuntimeTokens(value) {
    return resolveGameVariables(String(value || ""))
      .replace(/\{uip\|[^}]+\}/gi, "X")
      .replace(/\{unit_stat\|[^}]+\}/gi, "X");
  }

  function gameText(value) {
    return cleanRuntimeTokens(loc(value))
      .replace(/\{[^}]*\}([\s\S]*?)\{\/[^}]*\}/g, "$1")
      .replace(/\{[^}]*\}/g, "")
      .replace(/<\/?[^>]+>/g, "")
      .replace(/^-\s+/gm, "• ")
      .replace(/[ \t]+\n/g, "\n")
      .trim();
  }

  // Search both languages even when the UI is showing only one of them.
  // Markup and runtime tokens are stripped the same way as displayed text.
  function collectSearchText(value, out) {
    if (value == null) return;
    if (typeof value === "string") {
      const text = gameText(value);
      if (text) out.push(text);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v) => collectSearchText(v, out));
      return;
    }
    if (typeof value === "object") {
      if ("zh" in value || "en" in value) {
        if (value.zh) collectSearchText(value.zh, out);
        if (value.en && value.en !== value.zh) collectSearchText(value.en, out);
        return;
      }
      Object.values(value).forEach((v) => collectSearchText(v, out));
    }
  }

  // The list row only shows a short lore block; effects and overdrive text are
  // also visible in the detail panel, so include them in the searchable text.
  function entrySearchText(entry) {
    const item = entry.item || {};
    const parts = [];
    collectSearchText(item.name, parts);
    collectSearchText(item.description, parts);
    (Array.isArray(item.effects) ? item.effects : []).forEach((effect) => {
      collectSearchText(effect?.name, parts);
      collectSearchText(effect?.description, parts);
    });
    collectSearchText(item.overdrive?.name, parts);
    collectSearchText(item.overdrive?.description, parts);
    // 来源也可搜：地图名、额外来源文字（例如“前哨站”“商人”）。
    const sources = entry.sources || {};
    collectSearchText(sources.extraSources, parts);
    (Array.isArray(sources.occurrences) ? sources.occurrences : []).forEach((occ) => {
      collectSearchText(occ?.mapName, parts);
      collectSearchText(occ?.nodeName, parts);
    });
    return parts.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
  }

  // ---------- inline ability / glossary links + hover tooltip ----------
  const LINK_RE = /\{g\|f:([0-9a-f]{32})\}([\s\S]*?)\{\/g\}|\{f:([0-9a-f]{32})\}([\s\S]*?)\{\/f\}|\{g\|Encyclopedia:([A-Za-z0-9_]+)\}([\s\S]*?)\{\/g\}/gi;

  // Strip native rich-text markup (<b>, <indent=5%>, …) while keeping inner text.
  function stripMarkup(text) {
    return String(text || "")
      .replace(/<\/?b>/gi, "")
      .replace(/<\/?indent[^>]*>/gi, "")
      .replace(/<\/?[^>]+>/g, "");
  }

  // Normalized bilingual description comparison: markup and whitespace removed,
  // so a self-referential fact whose text repeats the item lore description
  // can be recognised as a duplicate effect row.
  function normalizedDesc(value) {
    const obj = value && typeof value === "object" ? value : { zh: String(value || ""), en: String(value || "") };
    return ["zh", "en"].map((lang) =>
      stripMarkup(obj[lang] || "").replace(/\s+/g, "").toLowerCase()
    );
  }

  function descRepeatsItem(effect, item) {
    const a = normalizedDesc(effect && effect.description);
    const b = normalizedDesc(item && item.description);
    return a[0] === b[0] && a[1] === b[1];
  }

  // Mini grid glyph depicting an attack's targeting pattern (affected cells
  // Mini grid glyph depicting an attack's targeting pattern. Native blueprint
  // cells are used for hand-placed Custom layouts; Ray/Cone/Circle/Sector shapes
  // are derived procedurally from type + radius + angle.
  // Procedural shape when the pattern blueprint ships no explicit cells:
  // Ray = straight line forward, Cone = forward wedge, Circle = radius disc.
  function proceduralCells(pattern) {
    const type = (pattern && pattern.type) || "";
    const radius = Math.min(Number(pattern && pattern.radius) || 0, 3);
    const out = [[0, 0]];
    if (type === "Ray") {
      for (let k = 1; k <= radius; k++) out.push([0, k]);
    } else if (type === "Cone" || type === "Sector") {
      const half = ((Number(pattern.angle) || 30) / 2) * Math.PI / 180;
      for (let dy = 1; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.atan2(Math.abs(dx), dy) <= half) out.push([dx, dy]);
        }
      }
    } else if (type === "Circle") {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy <= radius * radius) out.push([dx, dy]);
        }
      }
    }
    return out;
  }

  // Bounds follow the actual affected cells; directional wedges / lines keep
  // the origin (red self cell) on their own bottom row instead of being padded
  // out to a symmetric square.
  function patternBounds(cells) {
    const xs = cells.map((c) => c[0]);
    const ys = cells.map((c) => c[1]);
    return {
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys),
    };
  }

  const GENERATED_PATTERN = { Ray: 1, Cone: 1, Circle: 1, Sector: 1 };

  function patternGlyph(pattern) {
    const wrap = document.createElement("span");
    wrap.className = "cd-pattern";
    const grid = document.createElement("span");
    grid.className = "cd-pattern-grid";
    const type = (pattern && pattern.type) || "";
    let cells = Array.isArray(pattern && pattern.cells) ? pattern.cells : [];
    // Ray/Cone/Circle/Sector shapes are generated by the engine from type +
    // radius + angle; any leftover blueprint cells are a stale generic cross.
    if (GENERATED_PATTERN[type]) cells = proceduralCells(pattern);
    else if (!cells.length) cells = proceduralCells(pattern);
    if (cells.length) {
      const b = patternBounds(cells);
      grid.style.setProperty("--cols", b.maxX - b.minX + 1);
      grid.style.setProperty("--rows", b.maxY - b.minY + 1);
      const hit = new Set(cells.map((c) => `${c[0]},${c[1]}`));
      for (let y = b.maxY; y >= b.minY; y--) {
        for (let x = b.minX; x <= b.maxX; x++) {
          const cell = document.createElement("i");
          const key = `${x},${y}`;
          cell.className = hit.has(key) ? "on" : "off";
          if (x === 0 && y === 0) cell.classList.add("center");
          grid.append(cell);
        }
      }
    }
    wrap.append(grid);
    return wrap;
  }

  function glossEntry(kind, key) {
    return kind === "ability" ? (GLOSS.abilities[key] || null) : (GLOSS.terms[key] || null);
  }

  function appendRichText(container, raw) {
    const text = cleanRuntimeTokens(stripMarkup(loc(raw)));
    let last = 0;
    LINK_RE.lastIndex = 0;
    let m;
    while ((m = LINK_RE.exec(text))) {
      if (m.index > last) container.append(document.createTextNode(text.slice(last, m.index)));
      let kind;
      let key;
      let label;
      if (m[1]) { kind = "ability"; key = m[1].toLowerCase(); label = m[2]; }
      else if (m[3]) { kind = "ability"; key = m[3].toLowerCase(); label = m[4]; }
      else { kind = "term"; key = m[5]; label = m[6]; }
      const entry = glossEntry(kind, key);
      const span = document.createElement("span");
      span.className = entry ? `cd-link cd-link-${kind}` : "cd-link cd-link-plain";
      span.dataset.kind = kind;
      span.dataset.key = key;
      span.textContent = stripMarkup(gameText(label));
      container.append(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) container.append(document.createTextNode(text.slice(last)));
  }

  // Ability icon that doubles as a glossary anchor: hovering the icon opens the
  // same ability tooltip as the linked name (works in the header strip and in
  // the expanded attack rows).
  function abilityAnchor(attack) {
    const key = attack.ability ? lower(attack.ability) : "";
    const entry = key ? GLOSS.abilities[key] : null;
    const anchor = document.createElement("span");
    if (entry) {
      anchor.className = "cd-link cd-link-ability";
      anchor.dataset.kind = "ability";
      anchor.dataset.key = key;
    } else {
      anchor.className = "cd-ability-anchor";
    }
    const src = key ? ABILITY_ICONS[key] : "";
    if (src) {
      const img = document.createElement("img");
      img.className = "ci-ability-icon";
      img.src = src;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.onerror = () => anchor.remove();
      anchor.append(img);
    }
    return anchor;
  }

function abilityStrip(attacks, item) {
    const wrap = document.createElement("span");
    wrap.className = "ci-ability-strip";
    (Array.isArray(attacks) ? attacks : []).forEach((a) => wrap.append(abilityAnchor(a)));
    if (catalogEditMode && item && canEditAttacks(item)) {
      wrap.append(makeAbilityAddChip(item));
    }
    return wrap;
  }

  // ---------- Mod 模式：装备属性 / 攻击方式编辑 ----------
  let catalogEditMode = false;
  let abilityPickerEl = null;
  let weaponPoolCache = null;
  let modModeTipEl = null;

  function weaponTypeString(item) {
    const stats = Array.isArray(item && item.stats) ? item.stats : [];
    const stat = stats.find((s) => {
      const nm = s && s.name;
      return nm && (nm.zh === "武器" || nm.en === "Weapon");
    });
    if (!stat) return "";
    const v = stat.value;
    return v && typeof v === "object" ? loc(v) : String(v || "");
  }

  function canEditAttacks(item) {
    if (!item) return false;
    if (Array.isArray(item.attacks) && item.attacks.length) return true;
    if (catalogEditMode && editRecord(item.uuid)) return true;
    return Boolean(weaponTypeString(item));
  }

  function weaponProfile(item) {
    const raw = weaponTypeString(item);
    const segments = raw.split("/").map((s) => s.trim()).filter(Boolean);
    return {
      raw,
      family: segments[0] || "",
      familyEnum: WEAPON_FAMILY_ENUM[segments[0] || ""] || "",
      melee: segments.includes("近战"),
      tags: new Set(segments.slice(1)),
    };
  }

  // 图鉴里全部武器的（家族 + 类别）攻击能力索引，只建一次。
  function weaponAbilityPool() {
    if (weaponPoolCache) return weaponPoolCache;
    const pool = [];
    Object.keys(DETAILS).forEach((guid) => {
      const it = DETAILS[guid];
      const attacks = Array.isArray(it && it.attacks) ? it.attacks : [];
      if (!attacks.length) return;
      const prof = weaponProfile(it);
      if (!prof.raw) return;
      pool.push({ prof, attacks });
    });
    weaponPoolCache = pool;
    return pool;
  }

  function abilityTpl(attack) {
    return {
      name: attack.name,
      type: attack.type,
      typeName: attack.typeName,
      ability: lower(attack.ability),
      pattern: attack.pattern,
      ap: attack.ap,
    };
  }

  let nativeAbilityProfilesCache = null;
  function weaponProfilesMatch(a, b) {
    if (!a || !b || !a.raw || !b.raw || !a.family || !b.family) return false;
    if (a.family !== b.family || a.melee !== b.melee) return false;
    if (!a.tags.size || !b.tags.size) return true;
    for (const tag of a.tags) if (b.tags.has(tag)) return true;
    return false;
  }
  function nativeAbilityProfiles(guid) {
    if (!nativeAbilityProfilesCache) {
      nativeAbilityProfilesCache = new Map();
      Object.keys(DETAILS).forEach((key) => {
        const it = DETAILS[key];
        const attacks = Array.isArray(it && it.attacks) ? it.attacks : [];
        if (!attacks.length) return;
        const prof = weaponProfile(it);
        if (!prof.raw) return;
        attacks.forEach((a) => {
          const g = lower(a && a.ability);
          if (!g) return;
          if (!nativeAbilityProfilesCache.has(g)) nativeAbilityProfilesCache.set(g, []);
          nativeAbilityProfilesCache.get(g).push(prof);
        });
      });
    }
    return nativeAbilityProfilesCache.get(lower(guid)) || [];
  }
  function isForeignAbility(item, abilityGuid) {
    const guid = lower(abilityGuid);
    if (!guid) return false;
    const prof = weaponProfile(item);
    const native = nativeAbilityProfiles(guid);
    if (!native.length) return true;
    return !native.some((p) => weaponProfilesMatch(prof, p));
  }
  function abilityStaffProperties(abilityGuid) {
    const meta = WEAPON_ABILITIES[lower(abilityGuid)] || {};
    return Array.isArray(meta.staffProperties) ? meta.staffProperties.map(lower).filter(Boolean) : [];
  }
  function staffPowerPropsFor(item) {
    const raw = WEAPON_RAW[lower(item.uuid)] || {};
    const props = new Set();
    if (raw.staffPower && raw.staffPower.property) props.add(lower(raw.staffPower.property));
    (Array.isArray(item.attacks) ? item.attacks : []).forEach((a) => {
      abilityStaffProperties(a && a.ability).forEach((p) => props.add(p));
    });
    return Array.from(props);
  }

  // Mod 模式下不再限制武器家族/近远程/标签/AP，列出全部攻击能力供自由添加；
  // 非原生组别由调用处给出风险提示。
  function usableAttackAbilities(item) {
    const existing = effectiveAttacks(item);
    const existingGuids = new Set(existing.map((a) => lower(a && a.ability)));
    const existingNames = new Set(existing.map((a) => `${((a && a.name) || {}).zh || ""}|${(a && a.type) || ""}`));
    const pool = weaponAbilityPool();
    const best = new Map();
    pool.forEach((row) => {
      (row.attacks || []).forEach((a) => {
        const guid = lower(a && a.ability);
        if (!guid || !a.name) return;
        if (a.type === "Reload" || a.type === "None") return;
        const meta = WEAPON_ABILITIES[guid] || {};
        const uses = Number(meta.uses) || 0;
        const key = `${(a.name || {}).zh || ""}|${a.type || ""}`;
        const cur = best.get(key);
        if (!cur || uses > cur.uses) best.set(key, { guid, attack: abilityTpl(a), uses });
      });
    });
    return Array.from(best.values())
      .filter((c) => !existingGuids.has(c.guid) && !existingNames.has(`${(c.attack.name || {}).zh || ""}|${c.attack.type || ""}`))
      .sort((a, b) => b.uses - a.uses);
  }

  function makeAbilityAddChip(item) {
    const add = document.createElement("span");
    add.className = "ci-ability-add";
    add.setAttribute("role", "button");
    add.tabIndex = 0;
    add.title = T.addAttackAbility;
    add.setAttribute("aria-label", T.addAttackAbility);
    add.textContent = "+";
    const open = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openAbilityPicker(add, item);
    };
    add.addEventListener("click", open);
    add.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") open(ev);
    });
    return add;
  }

  function closeAbilityPicker() {
    if (abilityPickerEl) {
      abilityPickerEl.remove();
      abilityPickerEl = null;
    }
  }

  function openAbilityPicker(anchorEl, item) {
    closeAbilityPicker();
    const attacks = effectiveAttacks(item);
    const full = attacks.length >= 5;
    const candidates = full ? [] : usableAttackAbilities(item);
    const pop = document.createElement("div");
    pop.className = "ability-picker";
    pop.innerHTML = `
      <div class="apick-head">
        <strong class="apick-title"></strong>
        <button type="button" class="apick-close" aria-label="关闭">×</button>
      </div>
      <label class="apick-search"><input type="search" autocomplete="off"></label>
      <div class="apick-note" hidden></div>
      <div class="apick-list" role="listbox"></div>
      <div class="apick-empty" hidden></div>`;
    pop.querySelector(".apick-title").textContent = `${T.addAttackAbility}（${candidates.length}）`;
    const input = pop.querySelector(".apick-search input");
    input.placeholder = T.abilitySearchPlaceholder;
    const list = pop.querySelector(".apick-list");
    const empty = pop.querySelector(".apick-empty");
    const note = pop.querySelector(".apick-note");
    if (full) {
      note.textContent = T.slotsFull;
      note.hidden = false;
      input.hidden = true;
      empty.textContent = T.slotsFull;
      empty.hidden = false;
    } else {
      const renderItems = (term) => {
        const q = String(term || "").trim().toLowerCase();
        list.replaceChildren();
        let shown = 0;
        candidates.forEach((cand) => {
          const a = cand.attack || {};
          const nameZh = (a.name || {}).zh || "";
          const nameEn = (a.name || {}).en || "";
          const meta = WEAPON_ABILITIES[cand.guid] || {};
          const gloss = GLOSS.abilities[cand.guid] || {};
          const hay = `${nameZh} ${nameEn} ${loc(a.typeName)} ${cand.guid}`.toLowerCase();
          if (q && !hay.includes(q)) return;
          shown += 1;
          const row = document.createElement("button");
          row.type = "button";
          row.className = "apick-item";
          row.dataset.ability = cand.guid;
          const iconSrc = ABILITY_ICONS[cand.guid] || gloss.icon || "";
          const iconHtml = iconSrc
            ? `<img class="apick-icon" src="${esc(iconSrc)}" alt="" loading="lazy" decoding="async">`
            : `<span class="apick-icon apick-icon-empty"></span>`;
          const alt = lang === "zh" ? nameEn : nameZh;
          const desc = gameText(gloss.description || meta.desc || "");
          const foreign = isForeignAbility(item, cand.guid);
          if (foreign) row.classList.add("is-foreign");
          row.innerHTML = `
            ${iconHtml}
            <span class="apick-main">
              <span class="apick-name-line">
                <strong class="apick-name">${esc(loc(a.name))}</strong>
                <span class="apick-type">${esc(loc(a.typeName) || a.type || "")}</span>
                ${a.ap ? `<span class="apick-ap">${esc(a.ap)} AP</span>` : ""}
                ${foreign ? `<span class="apick-foreign" title="${esc(T.abilityForeignWarning)}">⚠ ${esc(T.abilityForeignBadge)}</span>` : ""}
              </span>
              ${alt ? `<span class="apick-alt">${esc(alt)}</span>` : ""}
              ${desc ? `<span class="apick-desc">${esc(desc)}</span>` : ""}
            </span>`;
          row.addEventListener("click", () => {
            addAttackAbility(item, cand);
            closeAbilityPicker();
          });
          list.append(row);
        });
        empty.textContent = T.noUsableAbilities;
        empty.hidden = shown > 0;
      };
      renderItems("");
      input.addEventListener("input", () => renderItems(input.value));
    }
    pop.querySelector(".apick-close").addEventListener("click", closeAbilityPicker);

    document.body.append(pop);
    abilityPickerEl = pop;

    const rect = anchorEl.getBoundingClientRect();
    const pw = pop.offsetWidth || 400;
    const ph = pop.offsetHeight || 420;
    const viewRight = window.scrollX + document.documentElement.clientWidth - 10;
    const viewBottom = window.scrollY + document.documentElement.clientHeight - 10;
    let left = rect.left + window.scrollX;
    let top = rect.bottom + window.scrollY + 6;
    if (left + pw > viewRight) left = Math.max(8, viewRight - pw);
    if (top + ph > viewBottom) top = Math.max(8, rect.top + window.scrollY - ph - 6);
    pop.style.left = `${Math.max(8, left)}px`;
    pop.style.top = `${top}px`;
    if (!full) input.focus({ preventScroll: true });
  }

  // ---------- Mod 模式：读写改动记录（不修改原始数据，常规模式保持原样） ----------
  function effectiveAttacks(item) {
    if (!item) return [];
    if (catalogEditMode) {
      const rec = editRecord(item.uuid);
      if (rec && Array.isArray(rec.attacks)) return rec.attacks;
    }
    return Array.isArray(item.attacks) ? item.attacks : [];
  }

  function formatDamageText(originalValue, min, max, langKey) {
    const raw = originalValue && typeof originalValue === "object" ? originalValue[langKey] : originalValue;
    const text = String(raw ?? "");
    const m = text.match(/^([\d.]+(?:\s*[–\-~]\s*[\d.]+)?)([\s\S]*)$/);
    const suffix = m ? m[2] : "";
    let nums;
    if (Number.isFinite(min) && Number.isFinite(max)) nums = min === max ? String(min) : `${min}–${max}`;
    else if (Number.isFinite(min)) nums = String(min);
    else nums = String(max);
    return nums + suffix;
  }

  function statBaseValue(item, field) {
    if (field === "m_DamageAbsorption") return armorOf(item);
    if (field === "m_DamageDeflection") return deflectionOf(item);
    const raw = WEAPON_RAW[lower(item.uuid)] || {};
    return raw[field];
  }

  function overlayStats(item, fields) {
    const stats = Array.isArray(item.stats) ? item.stats : [];
    const val = (key) => (Object.prototype.hasOwnProperty.call(fields, key)
      ? Number(fields[key])
      : Number(statBaseValue(item, key)));
    return stats.map((s) => {
      const nameEn = s && s.name && s.name.en;
      const spec = nameEn && EDITABLE_STATS[nameEn];
      if (!spec) return s;
      if (spec.kind === "damage") {
        const min = val("WarhammerDamage");
        const max = val("WarhammerMaxDamage");
        if (!Number.isFinite(min) && !Number.isFinite(max)) return s;
        const v = s.value;
        if (v && typeof v === "object") {
          return { ...s, value: { zh: formatDamageText(v, min, max, "zh"), en: formatDamageText(v, min, max, "en") } };
        }
        return { ...s, value: formatDamageText(v, min, max, lang === "zh" ? "zh" : "en") };
      }
      const field = spec.fields[0];
      const v = val(field);
      if (!Number.isFinite(v)) return s;
      return { ...s, value: v };
    });
  }

  // 只有处于 Mod 模式时才叠加改动；常规模式返回原始对象。
  function catalogDisplayItem(item) {
    if (!catalogEditMode || !item) return item;
    const key = lower(item.uuid);
    const rec = editRecord(key);
    if (!rec) return item;
    const copy = { ...item };
    if (Array.isArray(rec.attacks)) copy.attacks = rec.attacks;
    if (rec.fields && Object.keys(rec.fields).length) copy.stats = overlayStats(item, rec.fields);
    if (rec.hands === "OneHanded" || rec.hands === "TwoHanded") {
      copy.holding = rec.hands;
      copy.hands = rec.hands === "TwoHanded"
        ? { zh: T.twoHandedLabel, en: "Two-Handed" }
        : { zh: T.oneHandedLabel, en: "One-Handed" };
    }
    if (rec.noRequirements === true) copy.requirements = [];
    if (typeof rec.name === "string" && rec.name.trim()) {
      copy.name = { zh: rec.name.trim(), en: rec.name.trim() };
    }
    return copy;
  }

  function itemEditInfo(uuid) {
    const data = window.KORONUS_ITEM_RESTRICTIONS || {};
    const items = data.items || {};
    return items[lower(uuid)] || null;
  }

  function itemRestrictions(uuid) {
    const info = itemEditInfo(uuid);
    return info && Array.isArray(info.restrictions) ? info.restrictions : [];
  }

  function hasEditableArmor(uuid) {
    const info = itemEditInfo(uuid);
    return Boolean(info && info.armor);
  }

  function commitRecord(uuid, patch, options = {}) {
    const key = lower(uuid);
    const prev = editRecord(key) || {};
    const nextAttacks = patch.attacks !== undefined ? patch.attacks : prev.attacks;
    const nextFields = patch.fields !== undefined ? patch.fields : (prev.fields || {});
    const nextHands = patch.hands !== undefined ? patch.hands : prev.hands;
    const nextNoRequirements = patch.noRequirements !== undefined ? patch.noRequirements : prev.noRequirements;
    const nextName = patch.name !== undefined ? patch.name : prev.name;
    const baseline = ORIGINAL_ATTACKS.get(key) || [];
    const raw = WEAPON_RAW[key] || {};
    const originalItem = DETAILS[key] || {};
    const out = {};
    if (Array.isArray(nextAttacks) && JSON.stringify(nextAttacks) !== JSON.stringify(baseline)) {
      out.attacks = nextAttacks.map((a) => ({ ...a }));
    }
    const fields = {};
    const attacksForStaff = Array.isArray(nextAttacks) ? nextAttacks : (Array.isArray(originalItem.attacks) ? originalItem.attacks : []);
    const weaponNeedsStaffPower = Boolean(raw.staffPower && raw.staffPower.property)
      || attacksForStaff.some((a) => abilityStaffProperties(a && a.ability).length > 0);
    Object.keys(nextFields || {}).forEach((f) => {
      const v = Number(nextFields[f]);
      if (!Number.isFinite(v)) return;
      if (f === "m_DamageAbsorption") {
        if (Number(armorOf(originalItem)) === v) return;
      } else if (f === "m_DamageDeflection") {
        if (Number(deflectionOf(originalItem)) === v) return;
      } else if (f === "staffPowerLevel") {
        if (!weaponNeedsStaffPower) return;
        const base = raw.staffPower ? Number(raw.staffPower.base) : 10;
        if (base === v) return;
      } else if (Number(raw[f]) === v) {
        return;
      }
      fields[f] = v;
    });
    if (Object.keys(fields).length) out.fields = fields;
    if ((nextHands === "OneHanded" || nextHands === "TwoHanded") && raw.HoldingType !== nextHands) {
      out.hands = nextHands;
    }
    if (nextNoRequirements === true) out.noRequirements = true;
    const origName = originalItem.name || {};
    const trimmedName = typeof nextName === "string" ? nextName.trim() : "";
    if (trimmedName && trimmedName !== String(origName.zh || "").trim() && trimmedName !== String(origName.en || "").trim()) {
      out.name = trimmedName;
    }
    if (out.attacks || out.fields || out.hands || out.noRequirements || out.name) catalogEdits[key] = out;
    else delete catalogEdits[key];
    persistCatalogEdits();
    updateEditBar();
    if (state.editOnly && catalogEditMode && !catalogEdits[key]) {
      closeAbilityPicker();
      refreshAfterEdit();
      return;
    }
    if (options.inPlace) refreshOpenRowAfterStatEdit(key);
    else refreshAfterEdit();
  }

  function showModToast(message) {
    const old = document.getElementById("modToast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "modToast";
    el.className = "mod-toast";
    el.setAttribute("role", "status");
    el.textContent = message;
    document.body.append(el);
    window.setTimeout(() => { if (el.isConnected) el.remove(); }, 3600);
  }

  function setItemName(uuid, value) {
    commitRecord(lower(uuid), { name: String(value || "").trim() });
  }

  function setRemoveRequirements(uuid, on) {
    commitRecord(lower(uuid), { noRequirements: Boolean(on) });
  }

  function setHandsField(uuid, value) {
    const key = lower(uuid);
    if (value !== "OneHanded" && value !== "TwoHanded") return;
    const raw = WEAPON_RAW[key] || {};
    commitRecord(key, { hands: raw.HoldingType === value ? null : value });
  }

  function addAttackAbility(item, cand) {
    const uuid = lower(item.uuid);
    const current = effectiveAttacks(item).filter((a) => a && a.name).map((a) => ({ ...a }));
    if (current.length >= 5) return;
    const foreign = isForeignAbility(item, cand.guid);
    current.push(abilityTpl(cand.attack));
    commitRecord(uuid, { attacks: current });
    if (foreign) showModToast(T.abilityForeignWarning);
  }

  function removeAttackAt(item, index) {
    const uuid = lower(item.uuid);
    const current = effectiveAttacks(item).map((a) => ({ ...a }));
    if (index < 0 || index >= current.length) return;
    current.splice(index, 1);
    commitRecord(uuid, { attacks: current });
  }

  function setStatField(uuid, field, value) {
    const key = lower(uuid);
    const rec = editRecord(key) || {};
    const fields = { ...(rec.fields || {}) };
    if (value === "" || value == null) {
      delete fields[field];
    } else {
      const num = Number(value);
      if (!Number.isFinite(num)) return;
      fields[field] = num;
    }
    commitRecord(key, { fields }, { inPlace: true });
  }

  function refreshAfterEdit() {
    const pane = $("catalogListPane");
    const top = pane ? pane.scrollTop : 0;
    renderList();
    if (pane) pane.scrollTop = top;
  }

  // Mod 模式的数值输入框（点上下箭头也会连续触发 change）只做原地刷新：
  // 重建整个列表会把正在编辑的装备详情框删掉重画，看起来就是每点一次闪一下，
  // 输入焦点也会丢。这里只更新这一行的统计列、期望总伤害和已修改样式。
  function refreshOpenRowAfterStatEdit(key) {
    const list = $("catalogList");
    if (!list) return;
    const row = Array.from(list.querySelectorAll(".catalog-item"))
      .find((el) => lower(el.dataset.uuid) === key);
    if (!row) return;
    const entry = selectedEntries().find((e) => lower(e.item.uuid) === key);
    if (!entry) return;
    const item = catalogDisplayItem(entry.item);
    const statCell = row.querySelector(".ci-statcell");
    if (statCell) {
      const cells = statCells(item);
      statCell.innerHTML = cells.map((c) => `<span class="ci-stat">${c.top ? `<span class="ci-stat-top">${esc(c.top)}</span>` : ""}<span class="ci-stat-v">${esc(c.value)}</span><span class="ci-stat-l">${esc(c.label)}</span></span>`).join("");
    }
    syncRowRestoreButton(row, key);
    const detail = row.querySelector(".catalog-detail");
    if (!detail) return;
    const t = totalRange(item);
    const expectedText = t
      ? (t.low === t.high ? fmtNumber(t.low) : `${fmtNumber(t.low)}–${fmtNumber(t.high)}（${fmtNumber(t.avg)}）`)
      : "";
    detail.querySelectorAll(".cd-stat").forEach((div) => {
      const strong = div.querySelector("strong");
      if (!strong || strong.textContent !== T.expectedTotal) return;
      const span = div.querySelector("span");
      if (span) span.textContent = expectedText;
    });
    const rec = editRecord(key) || {};
    const fields = rec.fields || {};
    detail.querySelectorAll("input.cd-stat-input[data-field]").forEach((input) => {
      input.classList.toggle("is-changed", Object.prototype.hasOwnProperty.call(fields, input.dataset.field));
    });
    const select = detail.querySelector("select.cd-stat-select");
    if (select) {
      const raw = WEAPON_RAW[key] || {};
      select.classList.toggle("is-changed", Boolean(rec.hands && rec.hands !== raw.HoldingType));
    }
  }

  function editedWeaponIds() {
    return Object.keys(catalogEdits);
  }

  function createModRestoreButton(uuid) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ci-mod-restore";
    btn.dataset.uuid = uuid;
    btn.textContent = T.editRestoreOne;
    btn.title = T.editRestoreOneTitle;
    btn.setAttribute("aria-label", T.editRestoreOneTitle);
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      restoreSingleEdit(uuid);
    });
    return btn;
  }

  function syncRowRestoreButton(row, key) {
    if (!row) return;
    const edited = Boolean(catalogEditMode && editRecord(key));
    row.classList.toggle("is-edited", edited);
    const headWrap = row.querySelector(".ci-row-head");
    if (!headWrap) return;
    const existing = headWrap.querySelector(".ci-mod-restore");
    if (edited && !existing) {
      const btn = createModRestoreButton(key);
      const addBtn = headWrap.querySelector(".ci-cart-add");
      if (addBtn) headWrap.insertBefore(btn, addBtn);
      else headWrap.appendChild(btn);
    } else if (!edited && existing) {
      existing.remove();
    } else if (edited && existing) {
      existing.textContent = T.editRestoreOne;
      existing.title = T.editRestoreOneTitle;
    }
  }

  function restoreSingleEdit(uuid) {
    const key = lower(uuid);
    if (!catalogEdits[key]) return;
    delete catalogEdits[key];
    persistCatalogEdits();
    if (state.openUuid && lower(state.openUuid) === key) state.openUuid = null;
    if (catalogEditMode && !Object.keys(catalogEdits).length) state.editOnly = false;
    closeAbilityPicker();
    updateEditBar();
    refreshAfterEdit();
    showModToast(T.editRestoredToast);
  }

  function updateEditBar() {
    const status = $("catalogEditStatus");
    if (status) {
      const n = editedWeaponIds().length;
      status.textContent = n ? T.editModifiedTemplate.replace("{n}", String(n)) : T.editNoChanges;
    }
    const hint = $("catalogEditHint");
    if (hint) hint.textContent = T.editBarHint;
    const resetBtn = $("catalogEditReset");
    if (resetBtn) resetBtn.textContent = T.editReset;
    const filterBtn = $("catalogEditFilter");
    if (filterBtn) {
      filterBtn.textContent = state.editOnly ? T.editFilterModified : T.editFilterAll;
      filterBtn.classList.toggle("active", state.editOnly);
      filterBtn.setAttribute("aria-pressed", state.editOnly ? "true" : "false");
    }
    const saveBtn = $("catalogEditSave");
    if (saveBtn && !saveBtn.disabled) saveBtn.textContent = T.editSave;
  }

  function applyEditModeLabels() {
    const btn = $("catalogEditToggle");
    if (btn) {
      btn.classList.toggle("active", catalogEditMode);
      btn.textContent = catalogEditMode ? T.editExit : T.editEntry;
      btn.setAttribute("aria-pressed", catalogEditMode ? "true" : "false");
    }
    updateEditBar();
  }

  function setCatalogEditMode(on) {
    catalogEditMode = Boolean(on);
    if (!catalogEditMode) state.editOnly = false;
    document.body.classList.toggle("catalog-editing", catalogEditMode);
    const bar = $("catalogEditBar");
    if (bar) bar.hidden = !catalogEditMode;
    const result = $("catalogEditResult");
    if (result && !catalogEditMode) result.textContent = "";
    closeAbilityPicker();
    hideModModeTip();
    applyEditModeLabels();
    refreshAfterEdit();
  }

  function showModModeTip(anchor) {
    if (!modModeTipEl) {
      modModeTipEl = document.createElement("div");
      modModeTipEl.className = "mod-mode-tip";
      modModeTipEl.setAttribute("role", "tooltip");
      document.body.append(modModeTipEl);
    }
    modModeTipEl.textContent = T.modModeTip;
    modModeTipEl.hidden = false;
    const rect = anchor.getBoundingClientRect();
    const w = modModeTipEl.offsetWidth || 260;
    const h = modModeTipEl.offsetHeight || 48;
    const viewW = document.documentElement.clientWidth;
    let left = rect.left + rect.width / 2 - w / 2 + window.scrollX;
    left = Math.max(8 + window.scrollX, Math.min(left, window.scrollX + viewW - w - 8));
    const top = rect.bottom + window.scrollY + 8;
    modModeTipEl.style.left = `${left}px`;
    modModeTipEl.style.top = `${top}px`;
  }

  function hideModModeTip() {
    if (modModeTipEl) modModeTipEl.hidden = true;
  }

  function buildWeaponPatchPayload() {
    const weapons = [];
    editedWeaponIds().forEach((uuid) => {
      const rec = editRecord(uuid);
      if (!rec) return;
      const detail = DETAILS[uuid] || {};
      const prof = weaponProfile(detail);
      const entry = { uuid, name: loc(detail.name) };
      const rawWeapon = WEAPON_RAW[lower(uuid)] || {};
      if (rec.hands === "OneHanded" || rec.hands === "TwoHanded") {
        if (rec.hands !== rawWeapon.HoldingType) entry.hands = rec.hands;
      }
      if (rec.fields && Object.keys(rec.fields).length) {
        const outFields = {};
        Object.keys(rec.fields).forEach((f) => {
          if (f === "staffPowerLevel" || f === "m_DamageAbsorption" || f === "m_DamageDeflection") return;
          outFields[f] = rec.fields[f];
        });
        if (Object.keys(outFields).length) entry.fields = outFields;
        const armor = {};
        if (Object.prototype.hasOwnProperty.call(rec.fields, "m_DamageAbsorption")) {
          armor.absorption = Number(rec.fields.m_DamageAbsorption);
        }
        if (Object.prototype.hasOwnProperty.call(rec.fields, "m_DamageDeflection")) {
          armor.deflection = Number(rec.fields.m_DamageDeflection);
        }
        if (Object.keys(armor).length) entry.armor = armor;
      }
      const finalAttacks = Array.isArray(rec.attacks) ? rec.attacks
        : (Array.isArray(detail.attacks) ? detail.attacks : []);
      const staffProps = new Set();
      if (rawWeapon.staffPower && rawWeapon.staffPower.property) {
        staffProps.add(lower(rawWeapon.staffPower.property));
      }
      finalAttacks.forEach((a) => {
        abilityStaffProperties(a && a.ability).forEach((p) => staffProps.add(p));
      });
      if (staffProps.size) {
        const hasLevel = rec.fields && Object.prototype.hasOwnProperty.call(rec.fields, "staffPowerLevel");
        const level = hasLevel
          ? Number(rec.fields.staffPowerLevel)
          : (rawWeapon.staffPower ? Number(rawWeapon.staffPower.base) : 10);
        const components = [];
        staffProps.forEach((prop) => {
          const isNative = rawWeapon.staffPower && lower(rawWeapon.staffPower.property) === prop;
          const delta = isNative ? level - Number(rawWeapon.staffPower.base) : level;
          if (Number.isFinite(delta) && delta !== 0) components.push({ property: prop, delta });
        });
        if (components.length) entry.staffPower = { components };
      }
      if (rec.noRequirements === true) {
        const names = itemRestrictions(uuid).map((r) => r && r.name).filter(Boolean);
        if (names.length) entry.removeRestrictions = names;
      }
      if (typeof rec.name === "string" && rec.name.trim()) {
        const origName = detail.name || {};
        const nm = rec.name.trim();
        if (nm !== String(origName.zh || "").trim() && nm !== String(origName.en || "").trim()) {
          entry.rename = nm;
        }
      }
      if (Array.isArray(rec.attacks)) {
        const slots = [];
        for (let i = 0; i < 5; i += 1) {
          const a = rec.attacks[i];
          if (!a || !a.ability) {
            slots.push({ index: i + 1, empty: true });
            continue;
          }
          const guid = lower(a.ability);
          const meta = WEAPON_ABILITIES[guid] || {};
          const fx = (meta.fxByFamily && prof.familyEnum && meta.fxByFamily[prof.familyEnum])
            || meta.fx || "";
          const slotTypeRaw = Number(meta.slotType);
          const slotType = Number.isFinite(slotTypeRaw) ? slotTypeRaw : (SLOT_TYPE_FALLBACK[a.type] ?? -1);
          const modeRaw = Number(meta.mode);
          const onHitRaw = Number(meta.onHit);
          slots.push({
            index: i + 1,
            ability: guid,
            type: slotType,
            mode: Number.isFinite(modeRaw) ? modeRaw : 0,
            onHit: Number.isFinite(onHitRaw) ? onHitRaw : 0,
            ap: Number(a.ap) || 0,
            fx,
          });
        }
        entry.slots = slots;
      }
      let aoeAbility = "";
      let hasBurstAbility = false;
      finalAttacks.forEach((a) => {
        if (!a || !a.ability) return;
        const meta = WEAPON_ABILITIES[lower(a.ability)] || {};
        const st = Number.isFinite(Number(meta.slotType)) ? Number(meta.slotType) : (SLOT_TYPE_FALLBACK[a.type] ?? -1);
        if (st === 3 && !aoeAbility) aoeAbility = lower(a.ability);
        if (st === 2) hasBurstAbility = true;
      });
      if (aoeAbility && hasBurstAbility) entry.aoeBurst = { ability: aoeAbility };
      const hasRealChange = Object.keys(entry).some((k) => k !== "uuid" && k !== "name");
      if (hasRealChange) weapons.push(entry);
    });
    return { modName: "WargearTuner", weapons };
  }

  function downloadPatchFallback(payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "WargearTuner-patches.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  async function saveEditsAsMod() {
    const saveBtn = $("catalogEditSave");
    const result = $("catalogEditResult");
    const payload = buildWeaponPatchPayload();
    if (!payload.weapons.length) {
      if (result) result.textContent = T.editNothingToSave;
      return;
    }
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = T.editSaving;
    }
    if (result) result.textContent = "";
    let saved = false;
    let message = "";
    try {
      let networkFailed = false;
      try {
        const resp = await fetch("/api/wargear-mod/save", {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify(payload),
        });
        const data = await resp.json().catch(() => null);
        if (resp.ok && data && data.ok) {
          saved = true;
          message = T.editSavedPrefix + (data.mod || "WargearTuner") + T.editSavedSuffix;
        } else if (data && data.error) {
          message = T.editSaveFailed + data.error;
        } else {
          networkFailed = resp.status === 404;
        }
      } catch {
        networkFailed = true;
      }
      if (!saved && networkFailed) {
        downloadPatchFallback(payload);
        message = T.editFallbackSaved;
      }
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = T.editSave;
      }
      if (result) result.textContent = message;
    }
  }

  function clearAllCatalogEdits() {
    if (!Object.keys(catalogEdits).length) return;
    if (!window.confirm(T.editClearConfirm)) return;
    Object.keys(catalogEdits).forEach((key) => delete catalogEdits[key]);
    persistCatalogEdits();
    state.editOnly = false;
    const result = $("catalogEditResult");
    if (result) result.textContent = "";
    refreshAfterEdit();
    updateEditBar();
  }

  document.addEventListener("mousedown", (ev) => {
    if (!abilityPickerEl) return;
    if (abilityPickerEl.contains(ev.target)) return;
    if (ev.target.closest && ev.target.closest(".ci-ability-add, .cd-attack-add")) return;
    closeAbilityPicker();
  });  let glossTip = null;
  function ensureGlossTip() {
    if (glossTip) return glossTip;
    glossTip = document.createElement("div");
    glossTip.className = "gloss-tooltip";
    glossTip.hidden = true;
    document.body.append(glossTip);
    return glossTip;
  }

  function positionGlossTip(tip, anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = tip.offsetWidth || 300;
    const height = tip.offsetHeight || 160;
    let left = rect.left + window.scrollX;
    let top = rect.bottom + window.scrollY + 8;
    const viewRight = window.scrollX + document.documentElement.clientWidth - 8;
    const viewBottom = window.scrollY + document.documentElement.clientHeight - 8;
    if (left + width > viewRight) left = rect.right + window.scrollX - width;
    if (top + height > viewBottom) top = rect.top + window.scrollY - height - 8;
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  }

  function showGlossTip(span) {
    const entry = glossEntry(span.dataset.kind, span.dataset.key);
    if (!entry) return;
    const tip = ensureGlossTip();
    tip.replaceChildren();
    const head = document.createElement("div");
    head.className = "gloss-tip-head";
    if (entry.icon) {
      const img = document.createElement("img");
      img.src = entry.icon;
      img.className = "gloss-tip-icon";
      img.alt = "";
      head.append(img);
    }
    const name = document.createElement("strong");
    name.textContent = loc(entry.name) || span.textContent;
    head.append(name);
    tip.append(head);
    const desc = gameText(entry.description);
    if (desc) {
      const p = document.createElement("p");
      p.className = "gloss-tip-desc";
      p.textContent = desc;
      tip.append(p);
    }
    tip.hidden = false;
    positionGlossTip(tip, span);
  }

  function hideGlossTip() {
    if (glossTip) glossTip.hidden = true;
  }

  document.addEventListener("mouseover", (event) => {
    const link = event.target.closest(".cd-link");
    if (link) showGlossTip(link);
  });
  document.addEventListener("mouseout", (event) => {
    if (event.target.closest(".cd-link")) hideGlossTip();
  });
  window.addEventListener("scroll", hideGlossTip, true);

  const detailsOf = (uuid) => DETAILS[lower(uuid)] || null;
  const rarityOf = (uuid) => RARITY[lower(uuid)] || null;

// ---------- Mod 模式：改动草稿（localStorage）与武器原始数据 ----------
  const CATALOG_EDIT_KEY = "koronus.catalog-weapon-edits.v1";
  const WEAPON_DATA = window.KORONUS_WEAPON_ABILITIES || {};
  const WEAPON_ABILITIES = WEAPON_DATA.abilities || {};
  const WEAPON_RAW = WEAPON_DATA.weapons || {};
  const WEAPON_FAMILY_ENUM = {
    原始: "Primitive", 异种: "Exotic", 激光: "Laser", 实弹: "Solid", 动力: "Power",
    爆矢: "Bolt", 链锯: "Chain", 火焰: "Flame", 等离子: "Plasma", 热熔: "Melta",
    力场: "Force", 链锯剑: "ChainSaw", 刀剑: "Blade",
  };
  const SLOT_TYPE_FALLBACK = { SingleShot: 1, Burst: 2, AOE: 3, Reload: 4, Custom: -1 };
  // Mod 模式下可改的武器属性（键 = 蓝图里的原始字段名）
  const EDITABLE_STATS = {
    "Damage": { fields: ["WarhammerDamage", "WarhammerMaxDamage"], kind: "damage" },
    "Rate of Fire": { fields: ["RateOfFire"] },
    "Max ammo": { fields: ["WarhammerMaxAmmo"] },
    "Penetration": { fields: ["WarhammerPenetration"] },
    "Dodge reduction": { fields: ["DodgePenetration"] },
    "Max distance": { fields: ["WarhammerMaxDistance"] },
    "Recoil": { fields: ["WarhammerRecoil"] },
    "Armour": { fields: ["m_DamageAbsorption"] },
    "Deflection": { fields: ["m_DamageDeflection"] },
  };

  function normalizeEditRecord(rec) {
    if (!rec) return null;
    if (Array.isArray(rec)) return { attacks: rec };
    if (typeof rec !== "object") return null;
    const out = {};
    if (Array.isArray(rec.attacks)) out.attacks = rec.attacks;
    if (rec.fields && typeof rec.fields === "object" && Object.keys(rec.fields).length) out.fields = rec.fields;
    if (rec.hands === "OneHanded" || rec.hands === "TwoHanded") out.hands = rec.hands;
    if (rec.noRequirements === true) out.noRequirements = true;
    if (typeof rec.name === "string" && rec.name.trim()) out.name = rec.name.trim();
    return out;
  }
  function loadCatalogEdits() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CATALOG_EDIT_KEY) || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      const out = {};
      Object.keys(parsed).forEach((k) => {
        const rec = normalizeEditRecord(parsed[k]);
        if (rec && (rec.attacks || rec.fields || rec.hands || rec.noRequirements || rec.name)) out[lower(k)] = rec;
      });
      return out;
    } catch {
      return {};
    }
  }
  const catalogEdits = loadCatalogEdits();
  function persistCatalogEdits() {
    try {
      localStorage.setItem(CATALOG_EDIT_KEY, JSON.stringify(catalogEdits));
    } catch {
      /* ignore */
    }
  }
  function editRecord(uuid) {
    return catalogEdits[lower(uuid)] || null;
  }
  // 原始攻击列表基线（应用草稿前），用来判断某件装备是否真的改过。
  const ORIGINAL_ATTACKS = new Map();  // Flatten the catalog; merge offline details by uuid, then collapse same-name
  // duplicates (variant/blueprint copies) keeping the richest representative.
  const RARITY_RANK = { Unique: 5, Quest: 4, Pattern: 3, Common: 2, Trash: 1 };
  function nameKey(name) {
    const raw = (name?.zh || name?.en || "").toLowerCase().replace(/[\s"'“”‘’]+/g, "");
    return raw;
  }

  // 同名不等于同一件：像「命运之星」这种同名的两件是不同蓝图，
  // 护甲数值一样但附带的特性不一样。只有内容完全一致的副本才合并成
  // 一行「+N 同名」，内容不同的必须分开列，否则一件会被整行吞掉。
  function variantKey(item) {
    const pick = (v) => (v && typeof v === "object" ? `${v.zh || ""}|${v.en || ""}` : String(v ?? ""));
    const stats = (Array.isArray(item.stats) ? item.stats : [])
      .map((s) => `${pick(s?.name)}=${pick(s?.value)}`).join(";");
    const effects = (Array.isArray(item.effects) ? item.effects : [])
      .map((e) => `${pick(e?.name)}:${pick(e?.description)}`).join(";");
    const reqs = (Array.isArray(item.requirements) ? item.requirements : []).map(pick).join(";");
    return [
      pick(item.equipmentType),
      stats,
      effects,
      reqs,
      pick(item.description),
      pick(item.hands),
      item.attacks ? "atk" : "",
    ].join("#");
  }

  const rawEntries = [];
  CATALOG.categories.forEach((top) => {
    (top.subcategories || []).forEach((sub) => {
      (sub.items || []).forEach((item) => {
        if (top.id === "other") return;
        const rec = detailsOf(item.uuid) || {};
        const merged = { ...item };
        ["stats", "description", "effects", "overdrive", "requirements", "attacks", "equipmentType", "cargoType", "dlc", "dlcTier", "blueprintType", "hands", "holding"].forEach((field) => {
          const current = merged[field];
          // `{}` is a placeholder, not a value: let the native detail record
          // supply the real description/effects instead of rendering "no stats".
          const empty = Array.isArray(current)
            ? !current.length
            : current == null || current === "" ||
              (typeof current === "object" && !Object.keys(current).length);
          if (empty && rec[field] != null) merged[field] = rec[field];
        });
        if (!ORIGINAL_ATTACKS.has(lower(item.uuid))) {
          ORIGINAL_ATTACKS.set(lower(item.uuid), JSON.parse(JSON.stringify(merged.attacks || [])));
        }
        if (!merged.name && rec.name) merged.name = rec.name;
        // 蓝图名里带 {name} 占位符的条目，用详情里的真实装备名显示。
        if (merged.name && rec.name && /^\{name\}/.test(merged.name.zh || merged.name.en || "")) merged.name = rec.name;

        // 天生武器（爪、齿、触须这类身体攻击）不进图鉴：既没有持握方式，
        // 也没有任何商人/容器/剧情出处，玩家无法获得。
        if (isNaturalWeapon(merged)) return;

        const baseOrigin = originsByGuid.get(lower(item.uuid));
        const mapRows = MAP_SOURCES[lower(item.uuid)] || [];
        const occurrences = dedupeOccurrences([baseOrigin?.occurrences || [], mapRows]);
        const kinds = new Set((baseOrigin?.origins || []).map((o) => o.kind).filter(Boolean));
        if (mapRows.some((o) => o.nodeType === "cache" || o.nodeType === "door")) {
          kinds.add("container_loot");
        } else if (mapRows.some((o) => o.nodeType === "enemy" || o.nodeType === "npc")) {
          kinds.add("unit_loadout");
        }
        const merchants = (merchByGuid.get(lower(item.uuid)) || [])
          .filter((m, i, arr) => arr.findIndex((x) => merchantKey(x) === merchantKey(m)) === i);
        const colonySources = (COLONY_SOURCES[lower(item.uuid)] || []).map((s) => {
          if (typeof s.chapter === "number") return s;
          const rank = Number(s.rank);
          // 殖民地项目：1~3 级在第二章解锁，4~5 级在第四章。
          if (!Number.isFinite(rank)) return s;
          return { ...s, chapter: rank <= 3 ? 2 : 4 };
        });
        const extras = [
          ...(baseOrigin?.extraSources || []),
          ...colonySources,
          ...(SOURCE_OVERRIDES[lower(item.uuid)] || []),
        ];
        const chapters = entryChapters(merchants, occurrences, extras);
        rawEntries.push({
          topId: top.id, topName: top.name, subId: sub.id, subName: sub.name,
          item: merged, rarity: rarityOf(item.uuid) || "Common",
          chapters,
          chapter: entryChapter(chapters),
          sources: {
            occurrences,
            kinds,
            merchants,
            extraSources: extras,
          },
          flags: SRC_FLAGS[lower(item.uuid)] || {},
        });
      });
    });
  });

  const allEntries = [];
  const nameGroups = new Map();
  rawEntries.forEach((entry) => {
    const key = nameKey(entry.item.name) + "|" + variantKey(entry.item);
    if (!nameGroups.has(key)) nameGroups.set(key, []);
    nameGroups.get(key).push(entry);
  });
  nameGroups.forEach((list) => {
    const score = (entry) =>
      (detailsOf(entry.item.uuid) ? 100 : 0) +
      entry.sources.occurrences.length * 10 +
      (RARITY_RANK[entry.rarity] || 0);
    list.sort((a, b) => score(b) - score(a));
    const representative = list[0];
    // Same-name variants are different blueprint copies of one display item.
    // Their sources must be merged too, otherwise the richest description can
    // hide a map/vendor source that only exists on a sibling copy.
    const mergedOccurrences = dedupeOccurrences(list.map((entry) => entry.sources.occurrences));
    const mergedMerchants = [];
    const seenMerchants = new Set();
    list.forEach((entry) => {
      entry.sources.merchants.forEach((merchant) => {
        const key = merchantKey(merchant);
        if (seenMerchants.has(key)) return;
        seenMerchants.add(key);
        mergedMerchants.push(merchant);
      });
    });
    const mergedKinds = new Set();
    const mergedExtraSources = [];
    const mergedFlags = {};
    const seenExtra = new Set();
    list.forEach((entry) => {
      Object.assign(mergedFlags, entry.flags || {});
      entry.sources.kinds.forEach((kind) => mergedKinds.add(kind));
      entry.sources.extraSources.forEach((source) => {
        const key = `${loc(source.badge) || ""}|${loc(source.text) || ""}`;
        if (seenExtra.has(key)) return;
        seenExtra.add(key);
        mergedExtraSources.push(source);
      });
    });
    const merchantRows = merchantRowsFor(mergedMerchants, representative.topId);
    // The origins sidecar still lists the same vendors as merchant extras.
    // Once the catalog has actual reputation rows, those stale entries must not
    // be rendered next to them with their old shopkeeper names.
    const extraSources = merchantRows.length
      ? mergedExtraSources.filter((source) => !isMerchantExtra(source))
      : mergedExtraSources;
    representative.sources = {
      occurrences: mergedOccurrences,
      kinds: mergedKinds,
      merchants: merchantRows,
      extraSources,
    };
    representative.flags = mergedFlags;
    representative.chapters = entryChapters(representative.sources.merchants, mergedOccurrences, extraSources);
    representative.chapter = entryChapter(representative.chapters);
    representative.duplicateCount = list.length - 1;
    // Same-name variants can carry different lore/effect text; search the union
    // so a description from any merged copy still finds the visible row.
    representative.searchText = [...new Set(list.map(entrySearchText))]
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    allEntries.push(representative);
  });

  // ---------- 武器形态（玩家口径） ----------
  // 侧边栏的「手枪 / 步枪 / 单手近战 / 双手近战」按武器的实际拿法分，
  // 和按家族分的「激光武器 / 链锯武器」刻意重叠：同一件会同时出现在两边。
  // 判定只认游戏武器标签（Weapon 一栏的 Pistol / Basic / Melee …）和
  // holding 字段，不靠名字里的「手枪」二字猜。
  function weaponClassTags(item) {
    const row = stat(item, ["Weapon", "武器"]);
    if (!row || row.value == null) return [];
    const value = typeof row.value === "object"
      ? row.value.en || row.value.zh || ""
      : String(row.value);
    return String(value).toLowerCase().split("/").map((tag) => tag.trim()).filter(Boolean);
  }

  function cargoText(item) {
    const cargo = item && item.cargoType;
    if (!cargo) return "";
    return typeof cargo === "object" ? `${cargo.zh || ""} ${cargo.en || ""}` : String(cargo);
  }

  function isMeleeWeapon(item) {
    if (/近战|melee/i.test(cargoText(item))) return true;
    return weaponClassTags(item).includes("melee");
  }

  function holdingOf(item) {
    if (!item) return "";
    if (item.holding === "OneHanded" || item.holding === "TwoHanded") return item.holding;
    const zh = item.hands && item.hands.zh;
    if (zh === "单手") return "OneHanded";
    if (zh === "双手") return "TwoHanded";
    return "";
  }

  // 天生武器 / 单位自带近战武器（利爪、活体啮咬、鞭笞触须、机仆之钳、地狱兽之拳…）：
  // 它们没有持握方式，也不出现在商人库存、容器、剧情奖励或地图出处里，
  // 属于敌人身上的攻击，玩家拿不到，图鉴不收录。
  function isNaturalWeapon(item) {
    return !!item && !holdingOf(item) && isMeleeWeapon(item);
  }

  const WEAPON_FORMS = [
    {
      id: "form-pistol",
      name: { zh: "手枪", en: "Pistol" },
      test: (item) => weaponClassTags(item).includes("pistol"),
    },
    {
      id: "form-rifle",
      name: { zh: "步枪", en: "Rifle" },
      // 步枪 = 所有非手枪的长枪：基础步枪、狙击枪、霰弹枪、电弧步枪、
      // 丝网枪、重型爆矢/自动炮都算；手雷/炮弹/喷火这类投掷、范围武器不算。
      test: (item) => {
        const tags = weaponClassTags(item);
        if (!tags.length) return false;
        if (isMeleeWeapon(item)) return false;
        return !tags.some((tag) => ["pistol", "thrown", "area", "staff"].includes(tag));
      },
    },
    {
      id: "form-melee-one",
      name: { zh: "单手近战", en: "One-handed melee" },
      test: (item) => isMeleeWeapon(item) && holdingOf(item) === "OneHanded",
    },
    {
      id: "form-melee-two",
      name: { zh: "双手近战", en: "Two-handed melee" },
      test: (item) => isMeleeWeapon(item) && holdingOf(item) === "TwoHanded",
    },
  ];

  // 形态分类只是同一批条目的另一个入口：克隆一份带虚拟 subId 的引用，
  // 不参与上面的同名合并，否则会把真正的家族分类吃掉。
  // 它们挂在「武器」大类下面，和激光武器/战斗刀并列，收起武器时一起隐藏。
  const formEntries = [];
  allEntries.forEach((entry) => {
    if (entry.topId !== "weapons") return;
    WEAPON_FORMS.forEach((form) => {
      if (!form.test(entry.item)) return;
      formEntries.push({
        ...entry,
        subId: form.id,
        subName: form.name,
        facet: true,
      });
    });
  });
  // ---------- 阵营 / 专属大类（灵族 / 星际战士 / 导航者装备） ----------
  // 归属只看「装备需求」里的专属条目：正面写的「艾达灵族装备 / 黑暗灵族装备 /
  // 星际战士装备 / 导航者」才算；「无法使用，原因：…」是排除项，不能拿来归类。
  // 专精条目（艾达灵族武器专精之类）也算，它同样是该阵营的装备。
  const FACTION_TOPS = [
    {
      id: "aeldari",
      name: { zh: "灵族", en: "Aeldari" },
      keys: ["艾达灵族", "Aeldari", "黑暗灵族", "Drukhari"],
      subcategories: [],
    },
    {
      id: "astartes",
      name: { zh: "星际战士", en: "Adeptus Astartes" },
      keys: ["星际战士", "Adeptus Astartes"],
      subcategories: [],
    },
    {
      id: "navigator",
      name: { zh: "导航者装备", en: "Navigator Equipment" },
      keys: ["导航者", "Navigator"],
      // 没有「导航者」装备限制，但效果只对导航者能力生效的专属装备：
      // 仁慈斗篷（无睑凝视）、远征者之靴、虔诚灵魂坠饰、
      // 亚空间传送护符、失落导航者的褴褛、卡西娅的礼物。
      // 单纯同时强化「灵能或导航者能力」的通用装备不归入此处。
      extraUuids: new Set([
        "9361c66b4371414d9bb36738bf0bcc67",
        "318af825b43544878072523c0a579e07",
        "866c3fef273840d29484129f64241ff4",
        "aabdc293c5054d0a8b8fca2009f6e2f8",
        "83d0bb97cc28453087382edc95a79269",
        "c36e22c76e7c4a3aabdc397ad319ba54",
      ]),
      subcategories: [],
    },
  ];
  const FACTION_TOP_IDS = new Set(FACTION_TOPS.map((top) => top.id));
  function factionHits(item) {
    const reqs = Array.isArray(item.requirements) ? item.requirements : [];
    const uid = lower(item.uuid);
    const hits = new Set();
    FACTION_TOPS.forEach((top) => {
      if (top.extraUuids && top.extraUuids.has(uid)) hits.add(top.id);
    });
    reqs.forEach((row) => {
      const zh = String(row?.zh || "");
      const en = String(row?.en || "");
      if (zh.startsWith("无法使用") || en.startsWith("Unavailable")) return;
      const text = zh + "|" + en;
      FACTION_TOPS.forEach((top) => {
        if (top.keys.some((key) => text.includes(key))) hits.add(top.id);
      });
    });
    return [...hits];
  }
  function typeSlug(type) {
    const en = String(type?.en || type?.zh || "misc");
    return en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "misc";
  }
  const factionEntries = [];
  const factionSubs = new Map(FACTION_TOPS.map((top) => [top.id, new Map()]));
  allEntries.forEach((entry) => {
    factionHits(entry.item).forEach((fid) => {
      const type = entry.item.equipmentType;
      if (!type) return;
      const top = FACTION_TOPS.find((t) => t.id === fid);
      const subId = `${fid}-${typeSlug(type)}`;
      const subs = factionSubs.get(fid);
      if (!subs.has(subId)) subs.set(subId, { id: subId, name: type });
      factionEntries.push({
        ...entry,
        topId: fid,
        topName: top.name,
        subId,
        subName: type,
      });
    });
  });
  FACTION_TOPS.forEach((top) => {
    top.subcategories = [...factionSubs.get(top.id).values()];
  });

  // ---------- 检定装备（按技能汇总） ----------
  // 收录直接提高非战斗技能（劝说、胁迫、科技使用、逻辑、知识……）或
  // 重骰/强化非战斗技能检定的装备；武器技能、弹道技能、闪避、招架等
  // 战斗检定不纳入。条目是原图鉴条目的克隆，按技能拆子类；
  // 一件装备可以同时提高多个技能，会同时出现在对应的多个技能子类里。
  const CHECK_TOP_ID = "skillcheck";
  const CHECK_TOP = {
    id: CHECK_TOP_ID,
    name: { zh: "检定装备", en: "Skill Check Gear" },
    subcategories: [],
  };
  const CHECK_UUIDS = new Set([
    "03e596b0191b4573b94e3b7fd582ff1a", // 六角恩典
    "0620bf3b34c149359457bfec9566dd00", // 同调神谕
    "087e2b2af69045f18ab4b014920fb10e", // 恶毒魔典——神秘莫测
    "08de986fedb840aa9d1cb615ab3fd799", // 西奥多拉的念珠
    "0a23f47297e147188c2c93fb421b74cc", // 操作员手套
    "0d122ec3b05e4da4bc0630fdf845c07e", // 鸟卜戒指
    "11058f161f944f9e900909678530fdb3", // 战士护甲
    "18ba406b564149d3a676b3597f24c867", // 审判官徽章
    "18e1532c2d4947c890d0d1dc74522f9d", // 塞巴斯蒂安·温特斯凯尔日记的摘录
    "1b0138241800480183dd871a42eabe7d", // 思律机僧的护目镜
    "1b30a8c8be6a4586a23f2b1341bc1da6", // 贤者项链
    "1b68653f1ec3483aac09fb818e8778bb", // 特许舰船船长的吊坠
    "1bbbcd62175643eb9a51ba578ec33953", // 高级丝质手套
    "2002bf5dac1b4ed7aaf349c8a38016b8", // 船医手册
    "202b9d011c884e4fa69c4df39ab69040", // 邪恶日志
    "23dd62c221d7433e90c15c7daaa60427", // 哈德型数据梭机
    "28e0eb91889b4ddca59830abb90208b9", // 动能导管
    "2c01d31e9e034cf68b4c1e31526ef130", // 帝国卷轴
    "2f86ac3fc26e4fdda239a72f621357e4", // 冯·瓦兰修斯王朝行商浪人回忆录
    "31d4ecc2b4ff4fa48c0414687d2d6844", // 破灭之牙
    "37f4848470d943acaf08b7a933d4cf9f", // 审判庭的红色图章
    "3898873b0d5d43f9a55d4636bce82d59", // 虚空之子的骄傲
    "3cde913286a3461a8bba14ebbb275b85", // 多功能工具模组
    "3e4dbb7086c74e3fb6e80eded7945816", // 亚空间先知的护目镜
    "3ec87bf284ec464297cd001dce57a6ac", // 解调组合工具
    "3f2c68e3c42f4aabbb2894af4561e3c9", // 欧姆尼塞亚的圣印
    "40d7240079af4473baa1f1183b7d3bc7", // 解剖指南
    "440328a22ae14ae99b95cbd1da2fddee", // 宪章船长的单片眼镜
    "49b00cb95e6242f1a91b8110d564aefe", // 禁忌异形典籍
    "4e2692dcebef4f22af284593c66c7d5b", // 《血肉构造学》注释版
    "62763422a2774a6fb73df28de75e1ef3", // 人体工程战靴
    "63aaf82b9f9f4dc6b527f840ec76eefc", // 钢铁指引
    "650461d0938a4d16ad2fb4cfa348a507", // 诗人恩典
    "681505241e06417daaeddcef9adaf008", // 高级工作手套
    "6acbaf859967401386a4ea72c40e89ab", // 远古泰拉单片眼镜
    "71333c991e914d99b5511bf6e982d7f6", // 艾弗里特公主
    "70bcc270b4ce449c8806a466f687d7e2", // 审讯目镜
    "76424a17a7504ddfb9b312d681d6e47b", // 审判庭的白色图章
    "796b83ebb385460889c0a8ff9c2e9138", // 青铜指虎
    "79c7011dc8b74a488e2f54cc8d510dcb", // 猎人聚焦目镜
    "7a1737f48b1645108b328f0a9e20835e", // 等离子塑能者手套
    "7b91e6b9f7e24cc8be650d2ddbca5c1d", // 灭菌设备
    "7bbee3ac45c54dccb8563a2c75941c44", // 8B3-5型防毒过滤面具
    "7d2ca22af1d54f5585b4e821140cb11e", // 餍足之书
    "7f65081576c749ada80ab498002b987b", // “EF终极十八重悖论”认知仿真模拟器
    "8676e541de914a8a922f13f8b3d01c0e", // 西奥多拉夫人的纯洁
    "8b1cce92eb534c9182ce5339cda935a1", // 术士印戒
    "9002a857347e4194a0121f679b5aded7", // 不稳定起爆器
    "93bc89a2332847b0b75394b31dd9274d", // 谈判大师手枪
    "980024e0a1f7425396250190c93380e5", // 冯・瓦兰修斯：物品描述
    "9c29e48ed0e341cf8a00ed4ae303c8ee", // 暴怒面具
    "a83d40639a404c62a151dc78c74661f1", // 图章戒指
    "a98c5b21ddf64b5ba648f4c7d61097fb", // 铁证如山
    "af403488ca6443068a200ff9cdd89572", // 海盗眼罩
    "b73b4438c446432285491f637dc6622d", // 刺绣斗篷
    "bc66c47af73e48b4b28c090808213182", // 审判庭的黑色图章
    "c56a979981ca4d6b85c8251c28864391", // 古怪的碎片
    "c593f68ddea14b109b9ecc7a7c747889", // 爆破大师目镜
    "c608b1e7e7804e1588d1b9d5eaafbf3d", // 水晶项链
    "c96f2967dbcc4b05a2a503a38266d5ae", // 神圣外装
    "c9d56611363b4a13a6012b500c7afa33", // 腐化狱火手枪
    "ca6ab10a1e01467e8814aadb9fa0313e", // 智库眼镜
    "cd6a78c460684e6ba15d202e8a2e21e3", // 便携式沉思者
    "ce9f10468a804861a17e8bd7c6e9fc5d", // 诊断装置
    "cea6a03fc44a43b79d214d064503e5cc", // 异型外皮斗篷
    "d2c92acf8ecb4469af6d87175d465ce0", // 凤凰宝石
    "d3faf708726a41d1887c1320032e1363", // 爆破手册
    "d4d4a2cda8b241cc984f37f8a7147238", // 移位组合工具
    "d6abb86b007f405cbedf8b911b9dcccf", // 机械修会呼吸器
    "da2efe5ac9214abcb8ebab17ce6fcde9", // 破坏者手套
    "dfd380bab20f47dc9f4368eccc76ee30", // 无名之心
    "e0eacd5315f74babaea8afad07819135", // 塔瑟拉水晶面具
    "e99da1982c3a4e3cb34e1d7e66cae016", // 操纵者工具模组
    "ea59a67b09e2454e98c95c069993600d", // 法务部头盔
    "eeeb639d5ccb450cb038aba28fdc05e3", // 神圣动能导管
    "eeff69d95f2347bf9aa1dc2ebbe250b8", // 朝圣者的行囊
    "f123c305357a44f58b1d6449ded7cda7", // 外科医生手套
    "f456b17f326d4884bb9593d3ec71143a", // 纵火犯护腕
    "f6dd66c8534a4bb89dd1a086a7de55f5", // 生物力学骨骼链接
    "f9e7e1e9cfc046e0902cb6da61bc1dff", // 圣科尼亚蒂乌斯真经
    "fa9bee483f9c4f0e947bcc8c5d5e85d2", // 痛苦折磨手套
    "fec74569bf3d4362bb0865dd59ae8418", // 邪恶遗物
  ]);
  // 技能子类（数组顺序即侧边栏与「全部」分组的展示顺序）。
  const CHECK_SKILLS = [
    { id: "all", name: { zh: "全部技能", en: "All Skills" } },
    { id: "persuasion", name: { zh: "劝说", en: "Persuasion" } },
    { id: "coercion", name: { zh: "胁迫", en: "Coercion" } },
    { id: "techuse", name: { zh: "科技使用", en: "Tech-Use" } },
    { id: "logic", name: { zh: "逻辑", en: "Logic" } },
    { id: "medicae", name: { zh: "医疗", en: "Medicae" } },
    { id: "commerce", name: { zh: "商业", en: "Commerce" } },
    { id: "awareness", name: { zh: "警觉", en: "Awareness" } },
    { id: "demolition", name: { zh: "爆破", en: "Demolition" } },
    { id: "athletics", name: { zh: "运动", en: "Athletics" } },
    { id: "carouse", name: { zh: "饮酒", en: "Carouse" } },
    { id: "lore-imperium", name: { zh: "知识（帝国）", en: "Lore (Imperium)" } },
    { id: "lore-xenos", name: { zh: "知识（异形）", en: "Lore (Xenos)" } },
    { id: "lore-warp", name: { zh: "知识（亚空间）", en: "Lore (Warp)" } },
  ];
  const CHECK_SKILL_NAME = new Map(CHECK_SKILLS.map((skill) => [skill.id, skill.name]));
  const CHECK_SKILL_ORDER = CHECK_SKILLS.map((skill) => skill.id);
  const CHECK_LORE_KEYS = ["lore-imperium", "lore-xenos", "lore-warp"];
  // 描述里的技能标记（{g|Encyclopedia:SkillXxx}）→ 子类 id。
  const CHECK_SKILL_TOKEN = {
    SkillLogic: "logic",
    SkillCoercion: "coercion",
    SkillPersuasion: "persuasion",
    SkillTechUse: "techuse",
    SkillLoreWarp: "lore-warp",
    SkillLoreXenos: "lore-xenos",
    SkillLoreImperium: "lore-imperium",
    SkillAwareness: "awareness",
    SkillMedicae: "medicae",
    SkillCommerce: "commerce",
    SkillDemolition: "demolition",
    SkillAthletics: "athletics",
    SkillCarouse: "carouse",
  };
  // 少数条目的描述直接用中文写技能名（没有 Encyclopedic 标记），按词组兜底识别。
  const CHECK_SKILL_WORDS = [
    ["劝说", "persuasion"],
    ["胁迫", "coercion"],
    ["科技使用", "techuse"],
    ["逻辑", "logic"],
    ["医疗", "medicae"],
    ["商业", "commerce"],
    ["警觉", "awareness"],
    ["爆破", "demolition"],
    ["运动", "athletics"],
    ["饮酒", "carouse"],
    ["知识（帝国）", "lore-imperium"],
    ["知识（异形）", "lore-xenos"],
    ["知识（亚空间）", "lore-warp"],
  ];
  // 个别条目描述里出现的技能只是换算参照或带负面效果，不能算作强化该技能。
  const CHECK_SKILL_OVERRIDES = {
    "8676e541de914a8a922f13f8b3d01c0e": ["persuasion"], // 西奥多拉夫人的纯洁：按商业值换算劝说加值
    "af403488ca6443068a200ff9cdd89572": ["coercion"], // 海盗眼罩：胁迫 +20，但警觉 -5
  };

  function checkSkillKeys(item) {
    const uuid = lower(item.uuid);
    if (CHECK_SKILL_OVERRIDES[uuid]) return CHECK_SKILL_OVERRIDES[uuid].slice();
    const text = JSON.stringify([item.description || {}, item.effects || []]);
    const plain = text.replace(/\{g\|[^}]*\}|\{\/g\}/g, "");
    const keys = new Set();
    if (plain.includes("所有知识") || /all Lore/i.test(plain)) {
      CHECK_LORE_KEYS.forEach((key) => keys.add(key));
    } else {
      for (const match of text.matchAll(/Encyclopedia:(Skill[A-Za-z]+)/g)) {
        const key = CHECK_SKILL_TOKEN[match[1]];
        if (key) keys.add(key);
        else if (match[1] === "Skills") keys.add("all");
      }
      CHECK_SKILL_WORDS.forEach(([word, key]) => {
        if (plain.includes(word)) keys.add(key);
      });
      if (plain.includes("所有技能") || /all skills/i.test(plain)) keys.add("all");
    }
    // 「所有技能」同时归入每个具体技能子类（多标签），并保留在「全部技能」汇总里。
    if (keys.has("all")) {
      CHECK_SKILL_ORDER.forEach((key) => keys.add(key));
    }
    if (!keys.size) return ["all"];
    return CHECK_SKILL_ORDER.filter((key) => keys.has(key));
  }

  const checkEntries = [];
  allEntries.forEach((entry) => {
    if (!CHECK_UUIDS.has(lower(entry.item.uuid))) return;
    checkSkillKeys(entry.item).forEach((key) => {
      checkEntries.push({
        ...entry,
        topId: CHECK_TOP_ID,
        topName: CHECK_TOP.name,
        subId: `${CHECK_TOP_ID}-${key}`,
        subName: CHECK_SKILL_NAME.get(key),
      });
    });
  });
  CHECK_TOP.subcategories = CHECK_SKILLS.map((skill) => ({
    id: `${CHECK_TOP_ID}-${skill.id}`,
    name: skill.name,
  }));

  const otherAt = CATALOG.categories.findIndex((category) => category.id === "other");
  const virtualTops = [...FACTION_TOPS, CHECK_TOP];
  if (otherAt >= 0) CATALOG.categories.splice(otherAt, 0, ...virtualTops);
  else CATALOG.categories.push(...virtualTops);

  const CLONED_TOP_IDS = new Set([...FACTION_TOP_IDS, CHECK_TOP_ID]);
  const allEntriesWithForms = allEntries.concat(formEntries, factionEntries, checkEntries);

  // ---------- stat parsing ----------
  function stat(item, names) {
    const stats = Array.isArray(item.stats) ? item.stats : [];
    const wanted = new Set(names.map((n) => n.toLowerCase()));
    for (const s of stats) {
      if (!s) continue;
      const en = String(s.name?.en || "").toLowerCase();
      const zh = String(s.name?.zh || "").toLowerCase();
      if (wanted.has(en) || wanted.has(zh)) return s;
    }
    return null;
  }
  function rawValue(statRow) {
    if (!statRow) return null;
    const v = statRow.value;
    if (v == null) return null;
    if (typeof v === "object") return loc(v);
    return v;
  }
  // 激光等武器原本就把伤害类型写在伤害值里（如“6–8 能量”）。这里只给
  // 源数据里缺类型的武器补上同一个后缀，已有类型的不重复追加。
  function damageValue(item) {
    const s = stat(item, ["Damage", "伤害"]);
    if (!s) return null;
    const raw = rawValue(s);
    if (raw == null || raw === "") return raw;
    const type = DAMAGE_TYPES[lower(item.uuid)];
    if (!type || type === "None") return raw;
    const text = String(raw);
    const known = Object.values(DAMAGE_TYPE_NAMES).some((n) =>
      (n.zh && text.includes(n.zh)) || (n.en && text.includes(n.en))
    ) || text.includes(type);
    if (known) return raw;
    const names = DAMAGE_TYPE_NAMES[type];
    const label = names ? (names[lang] || names.en || type) : type;
    return `${raw} ${label}`;
  }
  function num(value) {
    if (typeof value === "number") return value;
    const m = String(value ?? "").match(/-?\d+/);
    return m ? Number(m[0]) : null;
  }
  // Weapons roll damage over a range; the expected value is the range average.
  function damageExpected(item) {
    const s = stat(item, ["Damage", "伤害"]);
    if (!s) return null;
    const raw = rawValue(s);
    if (typeof raw === "number") return raw;
    const nums = String(raw || "").match(/\d+/g);
    if (!nums) return null;
    if (nums.length === 1) return Number(nums[0]);
    return (Number(nums[0]) + Number(nums[1])) / 2;
  }
  const armorOf = (item) => { const s = stat(item, ["Armour", "护甲"]); return s ? num(rawValue(s)) : null; };
  const penetrationOf = (item) => { const s = stat(item, ["Penetration", "穿透"]); return s ? num(rawValue(s)) : null; };
  const deflectionOf = (item) => { const s = stat(item, ["Deflection", "偏转"]); return s ? num(rawValue(s)) : null; };
  const dodgePenaltyOf = (item) => { const s = stat(item, ["Dodge penalty", "闪避减值"]); return s ? num(rawValue(s)) : null; };
  const dodgePenOf = (item) => { const s = stat(item, ["Dodge Penetration", "闪避穿透", "Dodge reduction", "闪避减免"]); return s ? num(rawValue(s)) : null; };
  const recoilOf = (item) => { const s = stat(item, ["Recoil", "后坐力"]); return s ? num(rawValue(s)) : null; };
  const rofOf = (item) => { const s = stat(item, ["Rate of Fire", "射速"]); return s ? num(rawValue(s)) : null; };
  // 解析单发伤害区间：{ low, high, avg }；纯单点伤害 low=high=avg。
  function damageRange(item) {
    const s = stat(item, ["Damage", "伤害"]);
    if (!s) return null;
    const raw = rawValue(s);
    if (raw == null) return null;
    if (typeof raw === "number") return { low: raw, high: raw, avg: raw };
    const nums = String(raw || "").match(/\d+/g);
    if (!nums) return null;
    if (nums.length === 1) return { low: Number(nums[0]), high: Number(nums[0]), avg: Number(nums[0]) };
    const low = Number(nums[0]);
    const high = Number(nums[1]);
    return { low, high, avg: (low + high) / 2 };
  }
  // 连射武器（射速 ≥ 2）：总伤上下限 = 单发区间 × 射速；avg 为平均期望。
  const totalRange = (item) => {
    const rof = rofOf(item);
    const r = damageRange(item);
    if (rof == null || r == null || rof < 2) return null;
    return { low: r.low * rof, high: r.high * rof, avg: r.avg * rof };
  };
  // 排序用：单发区间平均。
  const totalExpected = (item) => {
    const t = totalRange(item);
    return t ? t.avg : null;
  };

  function fmtNumber(value) {
    if (value == null) return "";
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
  }
  // Armour penetration / dodge reduction are stored as whole-number percents.
  function fmtPct(value) {
    return value == null ? null : `${fmtNumber(value)}%`;
  }

  // ---------- filtering ----------
  function matchesQuery(entry) {
    const needle = state.query.trim().toLowerCase().replace(/\s+/g, " ");
    if (!needle) return true;
    const haystack = entry.searchText || entrySearchText(entry);
    return needle.split(" ").filter(Boolean).every((token) => haystack.includes(token));
  }

  // DLC 归属：dlcTier 为准（DLC1…DLC4），没有 tier 但带 dlc 标记的归到 __dlc__。
  function dlcOf(entry) {
    const item = entry.item || {};
    if (item.dlcTier) return item.dlcTier;
    return item.dlc ? "__dlc__" : "__base__";
  }

  function selectedEntries() {
    // 「全部」和各类目的「全部子类」只走真实条目，避免形态子类把同一件武器再列一遍；
    // 选中手枪/步枪/单手近战/双手近战时才用克隆池。
    // 专属大类（灵族/星际战士/导航者/检定装备）的条目是克隆出来的，只在 allEntriesWithForms 里。
    const clonedTop = CLONED_TOP_IDS.has(state.top);
    const pool = clonedTop ? allEntriesWithForms : (state.sub === "__all__" ? allEntries : allEntriesWithForms);
    const filtered = pool.filter((entry) => {
      if (state.top !== "__all__" && entry.topId !== state.top) return false;
      if (state.sub !== "__all__" && entry.subId !== state.sub) return false;
      if (state.chapters.size && !entry.chapters.some((c) => state.chapters.has(c))) return false;
      if (state.dlc !== "__all__" && dlcOf(entry) !== state.dlc) return false;
      if (catalogEditMode && state.editOnly && !editRecord(entry.item.uuid)) return false;
      return matchesQuery(entry);
    });
    if (state.top === CHECK_TOP_ID && state.sub === "__all__") {
      // 检定装备按技能多标签克隆：看整类时按 uuid 去重，一物一行、不再分子类标题。
      const seen = new Set();
      const rows = [];
      filtered.forEach((entry) => {
        const uuid = lower(entry.item.uuid);
        if (seen.has(uuid)) return;
        seen.add(uuid);
        rows.push({ ...entry, subId: `${CHECK_TOP_ID}-__all__`, subName: entry.topName });
      });
      return rows;
    }
    return filtered;
  }

  // 护甲子类的展示顺序：数据文件里的子类顺序是生成器给的，这里按界面口径排。
  // 侧边栏：中甲、轻甲、重甲、动力装甲（「重甲」和「动力装甲」互换到数据顺序之后的状态）；
  // 列表分组：轻甲、中甲、重甲、动力装甲。船板类已全部归入舰船模块。
  const ARMOUR_SIDEBAR_ORDER = ["armour-medium", "armour-light", "armour-heavy", "armour-power"];
  const ARMOUR_LIST_ORDER = ["armour-light", "armour-medium", "armour-heavy", "armour-power"];

  function sorted(entries) {
    const list = [...entries];
    if (state.sort === "default" || state.sortDir === 0) {
      if (state.top === "armour") {
        const rank = new Map(ARMOUR_LIST_ORDER.map((id, index) => [id, index]));
        const rankOf = (entry) => (rank.has(entry.subId) ? rank.get(entry.subId) : ARMOUR_LIST_ORDER.length);
        return list
          .map((entry, index) => ({ entry, index }))
          .sort((a, b) => rankOf(a.entry) - rankOf(b.entry) || a.index - b.index)
          .map((item) => item.entry);
      }
      return list;
    }
    const desc = state.sortDir === 1;
    const byNum = (getA, getB) => (a, b) => {
      const va = getA(a.item) ?? -1;
      const vb = getB(b.item) ?? -1;
      return desc ? vb - va : va - vb;
    };
    if (state.sort === "damage") list.sort(byNum(damageExpected, damageExpected));
    else if (state.sort === "armor") list.sort(byNum(armorOf, armorOf));
    else if (state.sort === "rate") list.sort(byNum(rofOf, rofOf));
    else if (state.sort === "chapter") {
      list.sort((a, b) => {
        const ca = a.chapter ?? Infinity;
        const cb = b.chapter ?? Infinity;
        return desc ? cb - ca : ca - cb;
      });
    }
    return list;
  }

  function countTop(topId) {
    if (topId === "__all__") return allEntries.length;
    // 专属/汇总大类：条目是克隆出来的，从合并池里按 uuid 去重后再数
    // （检定装备一件可归入多个技能子类，数量按去重后的件数算）。
    if (CLONED_TOP_IDS.has(topId)) {
      const seen = new Set();
      allEntriesWithForms.forEach((e) => {
        if (e.topId === topId) seen.add(lower(e.item.uuid));
      });
      return seen.size;
    }
    // 只数真实条目；形态分类是武器下面的子类克隆，不能把武器总数撑大。
    return allEntries.filter((e) => e.topId === topId).length;
  }
  function countSub(topId, subId) {
    return allEntriesWithForms.filter((e) => e.topId === topId && e.subId === subId).length;
  }

  // A top category with only one populated subcategory (helmets, boots, gloves,
  // necklaces, …) should read as one flat category. Its sub-row would just repeat
  // the parent name, so the tree and list headers suppress it.
  function hasMultipleSubs(topId) {
    const top = CATALOG.categories.find((category) => category.id === topId);
    if (!top) return false;
    return (top.subcategories || []).filter((sub) => countSub(topId, sub.id) > 0).length > 1;
  }

  // ---------- sidebar tree ----------
  // 分类行用语义键（catalog:top:<id> / catalog:sub:<id>）而不是 DOM 位置存改名：
  // 一旦分类顺序或计数变化，位置键会串到别的分类上（曾把「战刀武器」串成「热熔武器」）。
  function catalogLabel(key, fallback) {
    if (window.KoronusText && typeof window.KoronusText.label === "function") {
      return window.KoronusText.label(key, lang, fallback);
    }
    return fallback;
  }

  // 大类的展开状态存在本地（key 走 koronus 前缀，会跟着 state-boot 回写数据库），
  // 只记「收起的」，新加的分类默认展开。
  const OPEN_TOPS_KEY = "koronus:catalog-open-tops-v1";
  function readClosedTops() {
    try {
      const raw = JSON.parse(localStorage.getItem(OPEN_TOPS_KEY) || "[]");
      return new Set(Array.isArray(raw) ? raw.map(String) : []);
    } catch (error) {
      return new Set();
    }
  }
  const closedTops = readClosedTops();
  function setTopOpen(topId, open) {
    if (open) closedTops.delete(topId);
    else closedTops.add(topId);
    try {
      localStorage.setItem(OPEN_TOPS_KEY, JSON.stringify([...closedTops]));
    } catch (error) {}
  }

  function treeRow(className, labelKey, labelText, count, caret = "") {
    const row = document.createElement("button");
    row.type = "button";
    row.className = className;
    const caretHtml = caret === "open"
      ? `<span class="tree-caret" aria-hidden="true">▾</span>`
      : caret === "closed"
        ? `<span class="tree-caret" aria-hidden="true">▸</span>`
        : caret === "blank"
          ? `<span class="tree-caret tree-caret--blank" aria-hidden="true"></span>`
          : "";
    row.innerHTML = `${caretHtml}<span class="tree-label" data-text-key="${labelKey}" data-text-fallback="${esc(labelText)}">${esc(catalogLabel(labelKey, labelText))}</span><span class="tree-cnt">${count}</span>`;
    return row;
  }

  // 武器大类的子类：先排玩家口径的四个形态（手枪/步枪/单手近战/双手近战），
  // 再接按家族分的激光武器/链锯武器等。形态是克隆出来的，不占真实条目。
  function subRowsFor(top) {
    const list = [];
    if (top.id === "weapons") {
      WEAPON_FORMS.forEach((form) => {
        const count = countSub(top.id, form.id);
        if (count > 0) list.push({ id: form.id, name: form.name, count, facet: true });
      });
      if (list.length && (top.subcategories || []).some((s) => countSub(top.id, s.id) > 0)) {
        list[list.length - 1].dividerAfter = true;
      }
    }
    if (top.id === "armour") {
      const pending = new Map((top.subcategories || []).map((sub) => [sub.id, sub]));
      ARMOUR_SIDEBAR_ORDER.forEach((id) => {
        const sub = pending.get(id);
        if (!sub) return;
        pending.delete(id);
        const count = countSub(top.id, sub.id);
        if (count > 0) list.push({ id: sub.id, name: sub.name, count });
      });
      pending.forEach((sub) => {
        const count = countSub(top.id, sub.id);
        if (count > 0) list.push({ id: sub.id, name: sub.name, count });
      });
      return list;
    }
    (top.subcategories || []).forEach((sub) => {
      const count = countSub(top.id, sub.id);
      if (count > 0) list.push({ id: sub.id, name: sub.name, count });
    });
    return list;
  }

  function buildTree() {
    const tree = $("catalogTree");
    tree.replaceChildren();

    const allRow = treeRow("tree-row tree-top" + (state.top === "__all__" ? " active" : ""), "catalog:all:name", T.all, countTop("__all__"), "blank");
    tree.appendChild(allRow);
    allRow.addEventListener("click", () => { state.top = "__all__"; state.sub = "__all__"; render(); });

    CATALOG.categories.forEach((top) => {
      const subRows = subRowsFor(top);
      if (!subRows.length) return;
      const showSubs = subRows.length > 1;
      const open = showSubs && !closedTops.has(top.id);
      const topActive = state.top === top.id && (state.sub === "__all__" || !showSubs);
      const topRow = treeRow(
        "tree-row tree-top" + (showSubs ? " has-subs" : "") + (open ? " open" : "") + (topActive ? " active" : ""),
        `catalog:top:${top.id}:name`,
        loc(top.name),
        countTop(top.id),
        showSubs ? (open ? "open" : "closed") : ""
      );
      if (showSubs) {
        topRow.setAttribute("aria-expanded", open ? "true" : "false");
      }
      topRow.addEventListener("click", (event) => {
        // 箭头只负责收起/展开，不改当前筛选；点名字才切分类。
        if (showSubs && event.target.closest(".tree-caret")) {
          setTopOpen(top.id, !open);
          render();
          return;
        }
        const wasActive = state.top === top.id && state.sub === "__all__";
        state.top = top.id;
        state.sub = "__all__";
        if (showSubs) {
          // 已经是这个大类时，再点一次就收起/展开子类，像目录一样。
          if (wasActive) setTopOpen(top.id, !open);
          else if (closedTops.has(top.id)) setTopOpen(top.id, true);
        }
        render();
      });
      tree.appendChild(topRow);

      if (!showSubs || !open) return;
      subRows.forEach((sub) => {
        const subActive = state.top === top.id && state.sub === sub.id;
        const subRow = treeRow(
          "tree-row tree-sub" + (sub.facet ? " tree-sub--facet" : "") + (subActive ? " active" : ""),
          sub.facet ? `catalog:top:${sub.id}:name` : `catalog:sub:${sub.id}:name`,
          loc(sub.name),
          sub.count
        );
        tree.appendChild(subRow);
        subRow.addEventListener("click", () => { state.top = top.id; state.sub = sub.id; render(); });
        if (sub.dividerAfter) {
          const divider = document.createElement("div");
          divider.className = "tree-divider tree-divider--sub";
          tree.appendChild(divider);
        }
      });
    });
  }

  // ---------- sidebar chapter filter ----------
  function countChapter(ch) {
    return allEntries.filter((e) => e.chapters.includes(ch)).length;
  }

  function buildChapterFilter() {
    const box = $("chapterFilter");
    box.replaceChildren();
    const head = document.createElement("div");
    head.className = "filter-head";
    head.textContent = T.chapterFilter;
    box.appendChild(head);

    CHAPTER_OPTIONS.forEach((ch) => {
      const label = document.createElement("label");
      label.className = "filter-check";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = state.chapters.has(ch);
      input.addEventListener("change", () => {
        if (input.checked) state.chapters.add(ch);
        else state.chapters.delete(ch);
        render();
      });
      const text = document.createElement("span");
      text.className = "filter-check-label";
      text.textContent = chapterLabel(ch);
      const cnt = document.createElement("span");
      cnt.className = "tree-cnt";
      cnt.textContent = countChapter(ch);
      label.append(input, text, cnt);
      box.appendChild(label);
    });
  }

  function buildTopChapterSelect() {
    const sel = $("topChapter");
    if (!sel) return;
    sel.replaceChildren();

    const all = document.createElement("option");
    all.value = "__all__";
    all.textContent = T.chapterAll;
    sel.appendChild(all);

    CHAPTER_OPTIONS.forEach((ch) => {
      const opt = document.createElement("option");
      opt.value = String(ch);
      opt.textContent = `${chapterLabel(ch)} (${countChapter(ch)})`;
      sel.appendChild(opt);
    });

    const mixed = document.createElement("option");
    mixed.value = "__mixed__";
    mixed.textContent = T.chapterMixed;
    mixed.disabled = true;
    sel.appendChild(mixed);

    sel.value = state.chapters.size === 0 ? "__all__"
      : state.chapters.size === 1 ? String([...state.chapters][0])
      : "__mixed__";
  }

  // ---------- top DLC filter ----------
  const DLC_ORDER = ["DLC1", "DLC2", "DLC3", "DLC4"];

  function dlcTiers() {
    const found = new Set();
    allEntries.forEach((entry) => {
      const tier = dlcOf(entry);
      if (tier && tier !== "__base__") found.add(tier);
    });
    const list = DLC_ORDER.filter((tier) => found.has(tier));
    [...found].filter((tier) => !DLC_ORDER.includes(tier))
      .sort()
      .forEach((tier) => list.push(tier));
    return list;
  }

  function dlcLabel(tier) {
    if (tier === "__all__") return T.dlcAll;
    if (tier === "__base__") return T.dlcBase;
    if (tier === "__dlc__") return T.dlc;
    return tier;
  }

  function countDlc(tier) {
    if (tier === "__all__") return allEntries.length;
    return allEntries.filter((entry) => dlcOf(entry) === tier).length;
  }

  function buildTopDlcSelect() {
    const sel = $("topDlc");
    if (!sel) return;
    sel.replaceChildren();

    const options = ["__all__", "__base__", ...dlcTiers()];
    options.forEach((tier) => {
      const opt = document.createElement("option");
      opt.value = tier;
      opt.textContent = `${dlcLabel(tier)} (${countDlc(tier)})`;
      sel.appendChild(opt);
    });

    if (!options.includes(state.dlc)) state.dlc = "__all__";
    sel.value = state.dlc;
  }

  // ---------- compact stat cells (middle column) ----------
  function statCells(item) {
    const cells = [];
    const push = (wanted, label, percent) => {
      const s = stat(item, wanted);
      if (!s) return;
      let v = rawValue(s);
      if (v == null || v === "") return;
      if (percent && typeof v !== "object" && !String(v).includes("%")) v = `${v}%`;
      cells.push({ label: label || loc(s.name), value: v });
    };
    {
      const dmg = stat(item, ["Damage", "伤害"]);
      const value = damageValue(item);
      if (dmg && value != null && value !== "") cells.push({ label: T.damageLabel, value });
      const rofStat = stat(item, ["Rate of Fire", "射速"]);
      if (rofStat) cells.push({ label: loc(rofStat.name), value: rawValue(rofStat) });
      const t = totalRange(item);
      if (t) {
        const range = t.low === t.high ? fmtNumber(t.low) : `${fmtNumber(t.low)}–${fmtNumber(t.high)}`;
        cells.push({ label: T.expectedTotal, value: range, top: fmtNumber(t.avg) });
      }
    }
    push(["Max distance", "最大距离", "射程", "最大射程"]);
    push(["Range", "射程", "射程类型"]);
    push(["Penetration", "穿透"], T.penetrationLabel, true);
    push(["Armour", "护甲"]);
    push(["Deflection", "偏转"]);
    push(["Dodge penalty", "闪避减值"]);
    push(["Dodge Penetration", "闪避穿透", "Dodge reduction", "闪避减免"], T.dodgePenetrationLabel, true);
    push(["Recoil", "后坐力"], T.recoilLabel);
    push(["Block", "格挡"]);
    return cells;
  }

  // ---------- inline detail panel ----------
  function sourceTypeLabel(nodeType) {
    if (nodeType === "event") return T.srcEvent;
    if (nodeType === "npc") return T.srcNpc;
    if (nodeType === "enemy") return T.srcEnemy;
    if (nodeType === "point") return T.srcPoint;
    return T.srcCache;
  }
  function openMapLink(mapId, nodeId, mapKind) {
    // 星系节点在 app.js 里走 ?system= 深链，地图节点走 ?map=；
    // 只有索引里确实存在的节点才带 node，否则只打开对应地图/星系。
    const params = new URLSearchParams({ [mapKind === "system" ? "system" : "map"]: mapId });
    if (nodeId && MAP_NODE_INDEX[`${mapId}|${nodeId}`]) params.set("node", nodeId);
    location.href = `index.html?${params.toString()}`;
  }
  // 商人没有地图上的点位，跳到商人界面而不是星图：带上物品 uuid 让库存直接滚到那件。
  function openMerchantLink(merchant, itemUuid) {
    const id = (merchant && (merchant.id || merchant.sourceId)) || "";
    if (!id) return;
    const params = new URLSearchParams({ merchant: String(id) });
    if (itemUuid) params.set("mitem", String(itemUuid));
    location.href = `index.html?${params.toString()}`;
  }
  // 普通装备常被同一张图里几十上百个杂兵同时掉落；逐个列出来会把出处区刷屏。
  // 这里只合并“敌人掉落”类来源：同一张地图的敌人并成一行（名字取前两个 + 种类数），
  // 其余来源（储藏点、NPC、事件等）保持逐条显示；顺序仍按 occurrences 原顺序。
  function groupedSourceOccurrences(occurrences) {
    const rows = [];
    const enemyGroups = new Map();
    (occurrences || []).forEach((o) => {
      const isEnemy = o && (o.nodeType === "enemy" || o.sourceType === "EnemyDrop");
      if (!isEnemy) { rows.push({ single: o }); return; }
      const key = `${o.mapId || ""}|${o.mapKind || ""}`;
      let group = enemyGroups.get(key);
      if (!group) {
        group = { enemyRows: [], mapId: o.mapId, mapKind: o.mapKind, mapName: o.mapName };
        enemyGroups.set(key, group);
        rows.push(group);
      }
      group.enemyRows.push(o);
    });
    return rows;
  }

  function enemyGroupLabel(rows) {
    const names = [];
    rows.forEach((o) => {
      const n = loc(o.nodeName);
      if (n && !names.includes(n)) names.push(n);
    });
    if (!names.length) return lang === "zh" ? "敌人掉落" : "Enemy drops";
    if (names.length === 1) return names[0];
    if (names.length === 2) return names.join(lang === "zh" ? "、" : ", ");
    return lang === "zh"
      ? `${names.slice(0, 2).join("、")} 等 ${names.length} 种敌人`
      : `${names.slice(0, 2).join(", ")} +${names.length - 2} more`;
  }

  function sourceSection(entry) {
    const { occurrences, kinds, merchants, extraSources } = entry.sources;
    const item = entry.item || {};
    const sec = document.createElement("section");
    sec.className = "cd-section";
    sec.innerHTML = `<h3>${esc(T.dropTitle)}</h3>`;
    const hasQuest = kinds.has("quest_story");
    const acq = ACQ[lower(entry.item.uuid)] || {};
    const hideDropSource = NO_DROP_SOURCE_UUIDS.has(lower(entry.item.uuid));
    const flags = entry.flags || {};
    const assocRows = [];
    if (acq.grants > 0 && !hasQuest) assocRows.push(T.srcQuest);
    if (acq.lootPack && !hideDropSource) assocRows.push(T.srcLootPack);
    // 标记为 Unlootable 的蓝图本来就是场景陈列，不再同时说"来自容器"。
    if (flags.c && !flags.d) assocRows.push(T.srcContainer);
    if (acq.unitLoadout || flags.u) assocRows.push(T.srcUnitLoadout);
    if (flags.k) assocRows.push(T.srcCompanion);
    if (flags.p) assocRows.push(T.srcPreset);
    if (flags.s) assocRows.push(T.srcEvent);
    if (flags.d) assocRows.push(T.srcDisplay);
    const assocUnique = [...new Set(assocRows)];
    if (!occurrences.length && !merchants.length && !hasQuest && !assocUnique.length && !(extraSources || []).length) {
      const empty = document.createElement("div");
      empty.className = "cd-source cd-source-empty";
      empty.textContent = T.srcUnknown;
      sec.appendChild(empty);
      return sec;
    }
    const hasConcrete = occurrences.length > 0 || merchants.length > 0 || hasQuest;
    groupedSourceOccurrences(occurrences).forEach((group) => {
      const isEnemyGroup = !!group.enemyRows;
      const o = isEnemyGroup ? group.enemyRows[0] : group.single;
      // 只要这一行有 mapId，就至少能打开对应地图/星系；节点索引存在时
      // 再追加 node 参数精确聚焦。旧数据里的 marker:false 不再阻断跳转。
      const hasMarker = !!o.mapId;
      const row = document.createElement(hasMarker ? "button" : "div");
      if (hasMarker) row.type = "button";
      row.className = hasMarker ? "cd-source" : "cd-source cd-source-nomarker";
      if (hasMarker) row.title = T.openMap;
      else row.title = T.noMarker;
      const nodeLabel = isEnemyGroup ? enemyGroupLabel(group.enemyRows) : loc(o.nodeName);
      const sourceName = nodeLabel
        ? `${nodeLabel} · ${loc(o.mapName)}`
        : loc(o.mapName);
      row.innerHTML = `<span class="cd-source-badge">${esc(sourceTypeLabel(o.nodeType))}</span><span class="cd-source-name">${esc(sourceName)}</span>`;
      if (hasMarker) {
        const mapId = o.mapId;
        const nodeId = o.nodeId;
        const mapKind = o.mapKind;
        row.addEventListener("click", () => openMapLink(mapId, nodeId, mapKind));
      }
      sec.appendChild(row);
    });
    merchants.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cd-source";
      btn.title = T.openMerchant;
      const parts = merchantSourceParts(m);
      const nameEl = document.createElement("span");
      nameEl.className = "cd-source-name";
      nameEl.textContent = parts.name;
      const levelEl = document.createElement("span");
      levelEl.className = "cd-source-note";
      levelEl.textContent = parts.tail;
      nameEl.appendChild(levelEl);
      btn.innerHTML = `<span class="cd-source-badge">${esc(T.srcMerchant)}</span>`;
      btn.appendChild(nameEl);
      btn.addEventListener("click", () => openMerchantLink(m, item.uuid));
      sec.appendChild(btn);
    });
    (extraSources || []).forEach((s) => {
      const row = document.createElement("div");
      row.className = "cd-source";
      const badge = loc(s.badge) || T.srcUnknown;
      const text = loc(s.text);
      row.innerHTML = `<span class="cd-source-badge">${esc(badge)}</span><span class="cd-source-name">${esc(text)}</span>`;
      sec.appendChild(row);
    });
    if (hasQuest) {
      const row = document.createElement("div");
      row.className = "cd-source";
      row.innerHTML = `<span class="cd-source-badge">${esc(T.srcQuest)}</span>`;
      sec.appendChild(row);
    }
    if (!hasConcrete) {
      assocUnique.forEach((label) => {
        const row = document.createElement("div");
        row.className = "cd-source cd-source-assoc";
        row.innerHTML = `<span class="cd-source-badge">${esc(label)}</span>`;
        sec.appendChild(row);
      });
    }
    return sec;
  }

  function detailPanel(entry) {
    const item = catalogDisplayItem(entry.item);
    const panel = document.createElement("div");
    panel.className = "catalog-detail";
    const leftCol = document.createElement("div");
    leftCol.className = "cd-detail-left";
    const rightCol = document.createElement("div");
    rightCol.className = "cd-detail-right";

    const statRows = [];
    const pushStat = (label, value, editField) => {
      if (value != null && value !== "") statRows.push({ label, value, editField: editField || null });
    };
    const rawWeapon = catalogEditMode ? (WEAPON_RAW[lower(item.uuid)] || null) : null;
    const armorEditable = catalogEditMode && hasEditableArmor(item.uuid);
    const canEditField = (field) => Boolean(rawWeapon && Object.prototype.hasOwnProperty.call(rawWeapon, field));
    const dmg = stat(item, ["Damage", "伤害"]);
    if (dmg) {
      pushStat(T.damageLabel, damageValue(item),
        canEditField("WarhammerDamage") && canEditField("WarhammerMaxDamage") ? "damage" : null);
    }
    const rofStat = stat(item, ["Rate of Fire", "射速"]);
    if (rofStat) pushStat(loc(rofStat.name), rawValue(rofStat), canEditField("RateOfFire") ? "RateOfFire" : null);
    else if (rawWeapon && canEditField("RateOfFire")) {
      const rec = editRecord(item.uuid) || {};
      const shownRof = Object.prototype.hasOwnProperty.call(rec.fields || {}, "RateOfFire")
        ? rec.fields.RateOfFire : rawWeapon.RateOfFire;
      pushStat(T.rateOfFireLabel, String(shownRof), "RateOfFire");
    }
    const t = totalRange(item);
    if (t) {
      const range = t.low === t.high ? fmtNumber(t.low) : `${fmtNumber(t.low)}–${fmtNumber(t.high)}`;
      pushStat(T.expectedTotal, t.low === t.high ? range : `${range}（${fmtNumber(t.avg)}）`);
    }
    const handsEditable = Boolean(rawWeapon && rawWeapon.HoldingType && rawWeapon.HoldingType !== "None");
    pushStat(T.handsLabel, loc(item.hands), handsEditable ? "hands" : null);
    const rawStaffPower = rawWeapon && rawWeapon.staffPower && rawWeapon.staffPower.property
      ? rawWeapon.staffPower : null;
    const psyProps = rawWeapon || catalogEditMode ? staffPowerPropsFor(item) : [];
    const showStaffPower = Boolean(rawStaffPower) || (catalogEditMode && psyProps.length > 0);
    if (showStaffPower) {
      const sp = rawStaffPower || { base: 10, dynamic: false, property: "" };
      const rec = editRecord(item.uuid) || {};
      const fields = rec.fields || {};
      const shown = Object.prototype.hasOwnProperty.call(fields, "staffPowerLevel")
        ? fields.staffPowerLevel : sp.base;
      const label = sp.dynamic ? `${T.staffPowerLabel}${T.staffPowerDynamicNote}` : T.staffPowerLabel;
      pushStat(label, String(shown), "staffPowerLevel");
    }
    pushStat(T.armorLabel, armorOf(item), armorEditable ? "m_DamageAbsorption" : null);
    pushStat(T.penetrationLabel, fmtPct(penetrationOf(item)),
      canEditField("WarhammerPenetration") ? "WarhammerPenetration" : null);
    pushStat(T.deflectionLabel, deflectionOf(item), armorEditable ? "m_DamageDeflection" : null);
    pushStat(T.dodgePenaltyLabel, dodgePenaltyOf(item));
    pushStat(T.dodgePenetrationLabel, fmtPct(dodgePenOf(item)),
      canEditField("DodgePenetration") ? "DodgePenetration" : null);
    pushStat(T.recoilLabel, recoilOf(item),
      canEditField("WarhammerRecoil") ? "WarhammerRecoil" : null);
    const block = stat(item, ["Block", "格挡"]);
    if (block) pushStat(loc(block.name), rawValue(block));
    const range = stat(item, ["Max distance", "最大距离", "射程", "最大射程"]);
    if (range) pushStat(loc(range.name), rawValue(range),
      canEditField("WarhammerMaxDistance") ? "WarhammerMaxDistance" : null);
    else if (rawWeapon && canEditField("WarhammerMaxDistance")) {
      const rec = editRecord(item.uuid) || {};
      const shownRange = Object.prototype.hasOwnProperty.call(rec.fields || {}, "WarhammerMaxDistance")
        ? rec.fields.WarhammerMaxDistance : rawWeapon.WarhammerMaxDistance;
      pushStat(T.maxDistanceLabel, String(shownRange), "WarhammerMaxDistance");
    }
    const ammo = stat(item, ["Max ammo", "最大弹药"]);
    if (ammo) pushStat(loc(ammo.name), rawValue(ammo),
      canEditField("WarhammerMaxAmmo") ? "WarhammerMaxAmmo" : null);
    const weapon = stat(item, ["Weapon", "武器"]);
    if (weapon) pushStat(loc(weapon.name), rawValue(weapon));

    const nameEditInfo = catalogEditMode ? itemEditInfo(item.uuid) : null;
    if (nameEditInfo && nameEditInfo.nameKey) {
      const sec = document.createElement("section");
      sec.className = "cd-section cd-name-section";
      const h3 = document.createElement("h3");
      h3.textContent = T.itemNameLabel;
      const input = document.createElement("input");
      input.type = "text";
      input.className = "cd-name-input";
      const baseName = String((entry.item.name && entry.item.name.zh) || loc(entry.item.name) || "");
      const recName = editRecord(item.uuid) || {};
      input.value = recName.name || baseName;
      input.placeholder = baseName;
      if (recName.name) input.classList.add("is-changed");
      input.addEventListener("change", () => setItemName(item.uuid, input.value));
      sec.append(h3, input);
      leftCol.appendChild(sec);
    }

    if (statRows.length) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      statRows.forEach((row) => {
        const div = document.createElement("div");
        div.className = "cd-stat";
        if (row.editField && (rawWeapon || row.editField === "m_DamageAbsorption" || row.editField === "m_DamageDeflection")) {
          div.classList.add("cd-stat-editable");
          const labelEl = document.createElement("strong");
          labelEl.textContent = row.label;
          div.append(labelEl);
          const wrap = document.createElement("span");
          wrap.className = "cd-stat-inputs";
          const rec = editRecord(item.uuid) || {};
          const fields = rec.fields || {};
          if (row.editField === "hands") {
            const select = document.createElement("select");
            select.className = "cd-stat-input cd-stat-select";
            const cur = rec.hands || rawWeapon.HoldingType || "OneHanded";
            [["OneHanded", T.oneHandedLabel], ["TwoHanded", T.twoHandedLabel]].forEach(([val, label]) => {
              const opt = document.createElement("option");
              opt.value = val;
              opt.textContent = label;
              if (val === cur) opt.selected = true;
              select.append(opt);
            });
            if (rec.hands && rec.hands !== rawWeapon.HoldingType) select.classList.add("is-changed");
            select.addEventListener("change", () => setHandsField(item.uuid, select.value));
            wrap.append(select);
            div.append(wrap);
            sec.appendChild(div);
            return;
          }
          const addInput = (field) => {
            const input = document.createElement("input");
            input.type = "number";
            input.className = "cd-stat-input";
            input.dataset.field = field;
            input.step = "any";
            const changed = Object.prototype.hasOwnProperty.call(fields, field);
            let baseValue;
            if (field === "m_DamageAbsorption") baseValue = armorOf(entry.item);
            else if (field === "m_DamageDeflection") baseValue = deflectionOf(entry.item);
            else if (field === "staffPowerLevel") baseValue = rawWeapon && rawWeapon.staffPower ? rawWeapon.staffPower.base : 10;
            else baseValue = rawWeapon ? rawWeapon[field] : null;
            const eff = changed ? fields[field] : baseValue;
            input.value = eff != null ? String(eff) : "";
            if (changed) input.classList.add("is-changed");
            input.title = `默认 ${baseValue}`;
            input.addEventListener("change", () => setStatField(item.uuid, field, input.value));
            return input;
          };
          if (row.editField === "damage") {
            const sep = document.createElement("span");
            sep.className = "cd-stat-sep";
            sep.textContent = "–";
            wrap.append(addInput("WarhammerDamage"), sep, addInput("WarhammerMaxDamage"));
          } else {
            wrap.append(addInput(row.editField));
          }
          div.append(wrap);
        } else {
          div.innerHTML = `<strong>${esc(row.label)}</strong><span>${esc(row.value)}</span>`;
        }
        sec.appendChild(div);
      });
      leftCol.appendChild(sec);
    }

    // Attacks: structured attack modes, fall back to the legacy Attack stat text.
    const attacks = Array.isArray(item.attacks) ? item.attacks.filter((a) => a && a.name) : [];
    const attackStat = stat(item, ["Attack", "攻击"]);
    const editAttacks = catalogEditMode && canEditAttacks(item);
    if (attacks.length || attackStat || editAttacks) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      sec.innerHTML = `<h3>${esc(T.attacks)}</h3>`;
      if (attacks.length) {
        let anyForeign = false;
        attacks.forEach((a) => {
          const foreign = catalogEditMode && isForeignAbility(item, a.ability);
          if (foreign) anyForeign = true;
          const div = document.createElement("div");
          div.className = "cd-attack";
          if (foreign) div.classList.add("is-foreign");
          const cell = document.createElement("span");
          cell.className = "cd-attack-cell";
          cell.append(abilityAnchor(a));
          const abilityKey = a.ability ? lower(a.ability) : "";
          const abilityEntry = abilityKey ? GLOSS.abilities[abilityKey] : null;
          const nameEl = document.createElement("span");
          if (abilityEntry) {
            nameEl.className = "cd-link cd-link-ability";
            nameEl.dataset.kind = "ability";
            nameEl.dataset.key = abilityKey;
          } else {
            nameEl.className = "cd-attack-name";
          }
          nameEl.textContent = loc(a.name);
          cell.append(nameEl);
          div.append(cell);
          if (a.ap) div.insertAdjacentHTML("beforeend", `<span class="cd-attack-ap">${esc(a.ap)} AP</span>`);
          if (a.type === "AOE") cell.append(patternGlyph(a.pattern));
          if (catalogEditMode && canEditAttacks(item)) {
            const rm = document.createElement("button");
            rm.type = "button";
            rm.className = "cd-attack-remove";
            rm.title = T.removeAttackAbility;
            rm.setAttribute("aria-label", T.removeAttackAbility);
            rm.textContent = "×";
            rm.addEventListener("click", () => {
              const idx = Array.isArray(item.attacks) ? item.attacks.indexOf(a) : -1;
              if (idx >= 0) removeAttackAt(item, idx);
            });
            div.append(rm);
          }
          sec.appendChild(div);
        });
        if (anyForeign) {
          const warn = document.createElement("div");
          warn.className = "cd-attack-note cd-attack-foreign-note";
          warn.textContent = T.abilityForeignWarning;
          sec.appendChild(warn);
        }
      } else if (attackStat) {
        const div = document.createElement("div");
        div.className = "cd-effect";
        div.textContent = String(rawValue(attackStat) || "");
        sec.appendChild(div);
      }
      if (editAttacks) {
        const hasAoe = attacks.some((a) => a && (a.type === "AOE" || Number((WEAPON_ABILITIES[lower(a.ability)] || {}).slotType) === 3));
        const hasBurst = attacks.some((a) => a && (a.type === "Burst" || Number((WEAPON_ABILITIES[lower(a.ability)] || {}).slotType) === 2));
        if (hasAoe && hasBurst) {
          const note = document.createElement("div");
          note.className = "cd-attack-note";
          note.textContent = T.aoeBurstNote;
          sec.appendChild(note);
        }
        const addRow = document.createElement("div");
        addRow.className = "cd-attack-add-row";
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "cd-attack-add";
        addBtn.textContent = `+ ${T.addAttackAbility}`;
        addBtn.addEventListener("click", () => openAbilityPicker(addBtn, item));
        addRow.append(addBtn);
        sec.appendChild(addRow);
      }
      leftCol.appendChild(sec);
    }

    const isImplant = /BlueprintItemAugment|植入物|Augmentation/i.test(
      `${item.blueprintType || ""} ${loc(item.equipmentType)}`,
    );
    const allEffects = Array.isArray(item.effects)
      ? item.effects.filter((e) => e && (loc(e.name) || gameText(e.description)))
      : [];
    // 有些装备只给了效果名，真正的效果文本在 item.description 里（例如
    // 「阿沃硫斯之手」）。没有描述的效果行不要在左栏留一个空标题。
    const effects = allEffects.filter((e) =>
      isImplant || (gameText(e.description) && !descRepeatsItem(e, item))
    );
    // 植入物在游戏里按「正面效果 / 负面效果 / 电激（镀锌）能力」分段，
    // 效果名就是植入物本名，直接当标签会读出「XX：XX」这种废话。
    const implantBlock = (label, effect, cls) => {
      if (!effect || !gameText(effect.description)) return;
      const sec = document.createElement("section");
      sec.className = `cd-section cd-implant-effect ${cls}`;
      sec.innerHTML = `<h3>${esc(label)}</h3>`;
      const div = document.createElement("div");
      div.className = "cd-effect";
      appendRichText(div, effect.description);
      sec.appendChild(div);
      leftCol.appendChild(sec);
    };
    if (isImplant) {
      implantBlock(T.positiveEffect, allEffects[0], "is-positive");
      implantBlock(T.negativeEffect, allEffects[1], "is-negative");
    } else if (effects.length) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      sec.innerHTML = `<h3>${esc(T.effects)}</h3>`;
      effects.forEach((e) => {
        const div = document.createElement("div");
        div.className = "cd-effect";
        const name = loc(e.name);
        if (name) {
          const nameEl = document.createElement("span");
          nameEl.className = "cd-effect-name";
          nameEl.textContent = name;
          div.append(nameEl);
          if (gameText(e.description)) {
            const sep = document.createElement("span");
            sep.textContent = "：";
            div.append(sep);
          }
        }
        appendRichText(div, e.description);
        sec.appendChild(div);
      });
      leftCol.appendChild(sec);
    }

    const overdrive = item.overdrive;
    if (overdrive && (loc(overdrive.name) || gameText(overdrive.description))) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      sec.innerHTML = `<h3>${esc(T.overdrive)}</h3>`;
      const div = document.createElement("div");
      div.className = "cd-effect cd-overdrive";
      appendRichText(div, overdrive.description);
      sec.appendChild(div);
      if (gameText(overdrive.description).includes("X")) {
        const note = document.createElement("p");
        note.className = "cd-overdrive-note";
        note.textContent = T.overdriveNote;
        sec.appendChild(note);
      }
      leftCol.appendChild(sec);
    }

    leftCol.appendChild(sourceSection(entry));

    const description = gameText(item.description);
    const dupPositive = isImplant && allEffects[0]
      && gameText(allEffects[0].description).replace(/\s+/g, "") === description.replace(/\s+/g, "");
    if (description && !dupPositive) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      const title = document.createElement("h3");
      title.textContent = T.description;
      const para = document.createElement("p");
      para.className = "cd-description";
      appendRichText(para, item.description);
      sec.append(title, para);
      rightCol.appendChild(sec);
    }

    const baseRequirements = Array.isArray(entry.item.requirements)
      ? entry.item.requirements.filter(loc) : [];
    const removableRestrictions = catalogEditMode ? itemRestrictions(item.uuid) : [];
    if (baseRequirements.length || removableRestrictions.length) {
      const sec = document.createElement("section");
      sec.className = "cd-section";
      const recNow = editRecord(item.uuid) || {};
      const reqRemoved = catalogEditMode && recNow.noRequirements === true;
      if (catalogEditMode && removableRestrictions.length) {
        const head = document.createElement("div");
        head.className = "cd-req-head";
        const h3 = document.createElement("h3");
        h3.textContent = T.requirements;
        const label = document.createElement("label");
        label.className = "cd-req-toggle";
        label.title = T.removeRequirementsHint;
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = reqRemoved;
        cb.addEventListener("change", () => setRemoveRequirements(item.uuid, cb.checked));
        const span = document.createElement("span");
        span.textContent = T.removeRequirements;
        label.append(cb, span);
        head.append(h3, label);
        sec.appendChild(head);
      } else {
        sec.innerHTML = `<h3>${esc(T.requirements)}</h3>`;
      }
      baseRequirements.forEach((r) => {
        const div = document.createElement("div");
        div.className = "cd-effect";
        if (reqRemoved) {
          div.classList.add("cd-req-removed");
          const text = document.createElement("span");
          text.textContent = loc(r);
          const tag = document.createElement("span");
          tag.className = "cd-req-tag";
          tag.textContent = T.removedTag;
          div.append(text, tag);
        } else {
          div.textContent = loc(r);
        }
        sec.appendChild(div);
      });
      leftCol.appendChild(sec);
    }

    panel.appendChild(leftCol);
    panel.appendChild(rightCol);
    return panel;
  }

  // ---------- list ----------
  // 只增删当前这一行的详情，绝对不要为了展开一条装备重新 render() 整个
  // 列表：无限滚动越往下加载越多，整表重建既卡顿，又会把 visible 重置成
  // 首批 60 条，滚动位置被夹回去，看起来就是“点一下界面跳一下”。
  function closeOpenDetail() {
    const open = $("catalogList")?.querySelector(".catalog-item.open");
    if (!open) return;
    open.classList.remove("open");
    open.querySelector(".catalog-detail")?.remove();
    open.querySelector(".ci-head")?.setAttribute("aria-expanded", "false");
  }

  function toggleEntryDetail(row, entry, head) {
    const wasOpen = state.openUuid === entry.item.uuid;
    closeOpenDetail();
    if (wasOpen) {
      state.openUuid = null;
      return;
    }
    state.openUuid = entry.item.uuid;
    row.classList.add("open");
    head.setAttribute("aria-expanded", "true");
    const panel = detailPanel(entry);
    panel.id = `catalog-detail-${entry.item.uuid}`;
    row.appendChild(panel);
  }

  function entryRow(entry) {
    const item = catalogDisplayItem(entry.item);
    const name = item.name || {};
    const primary = loc(name);
    const secondary = lang === "zh" ? (name.en || "") : (name.zh || "");
    const cells = statCells(item);
    // 原来的 "武器 / 激光 / 步枪" 统计列改成标签：取 Weapon 值做类型签。
    const weaponStat = stat(item, ["Weapon", "武器"]);
    const weaponRaw = weaponStat ? rawValue(weaponStat) : "";
    const weaponClass = (typeof weaponRaw === "object" ? loc(weaponRaw) : String(weaponRaw || ""))
      .replace(/\s*\/\s*/g, " ").trim();

    const effects = (Array.isArray(item.effects) ? item.effects : [])
      .filter((e) => e && (loc(e.name) || gameText(e.description)));
    const lore = gameText(item.description);

    const row = document.createElement("div");
    const isEdited = Boolean(catalogEditMode && editRecord(item.uuid));
    row.className = "catalog-item" + (state.openUuid === item.uuid ? " open" : "") + (isEdited ? " is-edited" : "");
    row.dataset.uuid = item.uuid;

    const dup = entry.duplicateCount > 0 ? `+${entry.duplicateCount} ${T.dupSuffix}` : "";
    const head = document.createElement("button");
    head.type = "button";
    head.className = "ci-head";
    head.setAttribute("aria-expanded", state.openUuid === item.uuid ? "true" : "false");
    head.setAttribute("aria-controls", `catalog-detail-${item.uuid}`);
    head.innerHTML = `
      <span class="ci-cell ci-namecell">
        <span class="ci-icon-wrap">
          ${item.dlcTier ? `<span class="ci-dlc-badge">${esc(item.dlcTier)}</span>` : ""}
        </span>
        <span class="ci-name-col">
          <span class="ci-name-text">
            <span class="ci-name">${esc(primary)}${dup ? `<span class="ci-dup">${esc(dup)}</span>` : ""}</span>
            ${secondary && secondary !== primary ? `<span class="ci-name-alt">${esc(secondary)}</span>` : ""}
            ${entry.chapter ? `<span class="ci-chapter">${esc(chapterLabel(entry.chapter))}</span>` : ""}
            <span class="ci-tags">
              ${loc(item.hands) ? `<span class="ci-hands ${handsTone(item)}">${esc(loc(item.hands))}</span>` : ""}
              ${weaponClass ? `<span class="ci-type">${esc(weaponClass)}</span>` : ""}
            </span>
          </span>
        </span>
      </span>
      <span class="ci-cell ci-statcell">
        ${cells.map((c) => `<span class="ci-stat">${c.top ? `<span class="ci-stat-top">${esc(c.top)}</span>` : ""}<span class="ci-stat-v">${esc(c.value)}</span><span class="ci-stat-l">${esc(c.label)}</span></span>`).join("")}
      </span>
      <span class="ci-cell ci-desccell"></span>`;
    const iconWrap = head.querySelector(".ci-icon-wrap");
    const catalogIcon = document.createElement("img");
    catalogIcon.className = "ci-icon";
    catalogIcon.src = `assets/icons/items/${esc(item.uuid)}.png`;
    catalogIcon.alt = "";
    catalogIcon.loading = "lazy";
    catalogIcon.decoding = "async";
    const fallbackIconName = catalogFallbackName(entry);
    catalogIcon.addEventListener("error", () => {
      const fallbackSrc = `assets/icons/ui/${fallbackIconName}.png`;
      if (!catalogIcon.src.endsWith(fallbackSrc)) {
        catalogIcon.src = fallbackSrc;
      } else {
        catalogIcon.remove();
      }
    });
    iconWrap.prepend(catalogIcon);
    head.querySelector(".ci-name-col").append(abilityStrip(item.attacks, item));
    const descCell = head.querySelector(".ci-desccell");
    const rowImplant = /BlueprintItemAugment|植入物|Augmentation/i.test(
      `${item.blueprintType || ""} ${loc(item.equipmentType)}`,
    );
    const descEffects = effects.filter((e) => gameText(e.description));
    // 带灌注 / 毁灭 / 惩戒等独特特性的装备，item.description 才是完整说明；
    // effects 里往往只有第一条效果摘要，直接用会把独特特性省掉。
    const rawDescAll = item.description
      ? `${(item.description.zh || "")} ${(item.description.en || "")}`
      : "";
    const hasUniqueTraitLore = /\{g\|Encyclopedia:(?:Infusing|Devastating|Castigating)\}/i.test(rawDescAll);
    if (descEffects.length && !hasUniqueTraitLore) {
      descEffects.forEach((e, index) => {
        const line = document.createElement("span");
        line.className = "ci-effect-line";
        const n = rowImplant
          ? (index === 0 ? T.positiveEffect : T.negativeEffect)
          : loc(e.name);
        if (n) {
          const nameEl = document.createElement("span");
          nameEl.className = "ci-effect-name";
          nameEl.textContent = n;
          line.append(nameEl);
          if (gameText(e.description)) line.append("：");
        }
        appendRichText(line, e.description);
        descCell.append(line);
      });
    } else if (lore) {
      /* 效果条目只有名字、描述其实放在 item.description 的装备，直接
         在折叠行里显示完整说明，不再必须点开才看得到。 */
      const line = document.createElement("span");
      line.className = "ci-effect-line ci-effect-lore";
      appendRichText(line, item.description);
      descCell.append(line);
    }
    head.addEventListener("click", () => {
      toggleEntryDetail(row, entry, head);
    });

    const headWrap = document.createElement("div");
    headWrap.className = "ci-row-head";
    headWrap.appendChild(head);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "ci-cart-add";
    addBtn.dataset.uuid = item.uuid;
    addBtn.textContent = "+";
    addBtn.title = "加入购物车";
    addBtn.setAttribute("aria-label", "加入购物车");
    addBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (window.KORONUS_CART) {
        window.KORONUS_CART.add({
          uuid: item.uuid,
          name: item.name || {},
          blueprintType: item.blueprintType || ""
        });
      }
    });
    if (window.KORONUS_CART) window.KORONUS_CART.syncButton(addBtn, item.uuid);
    headWrap.appendChild(addBtn);
    if (isEdited) headWrap.insertBefore(createModRestoreButton(item.uuid), addBtn);
    row.appendChild(headWrap);

    if (state.openUuid === item.uuid) {
      const panel = detailPanel(entry);
      panel.id = `catalog-detail-${item.uuid}`;
      row.appendChild(panel);
    }
    return row;
  }

  function buildBlocks(entries) {
    const blocks = [];
    if (state.sort !== "default") {
      entries.forEach((entry) => blocks.push({ type: "row", entry }));
      return blocks;
    }
    const groups = new Map();
    entries.forEach((entry) => {
      const key = `${entry.topId}::${entry.subId}`;
      if (!groups.has(key)) groups.set(key, { topId: entry.topId, topName: entry.topName, subName: entry.subName, items: [] });
      groups.get(key).items.push(entry);
    });
    groups.forEach((group) => {
      if (state.sub === "__all__" && groups.size > 1) {
        const showSub = hasMultipleSubs(group.topId);
        const label = state.top === "__all__"
          ? (showSub ? `${loc(group.topName)} · ${loc(group.subName)}` : loc(group.topName))
          : (showSub ? loc(group.subName) : loc(group.topName));
        blocks.push({ type: "header", label, count: group.items.length });
      }
      group.items.forEach((entry) => blocks.push({ type: "row", entry }));
    });
    return blocks;
  }

  function headerBlock(b) {
    const header = document.createElement("div");
    header.className = "catalog-group-header";
    header.innerHTML = `<span>${esc(b.label)}</span><span class="tree-cnt">${b.count}</span>`;
    return header;
  }

  function pagerButton(label, page, { active = false, disabled = false, title = "" } = {}) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "catalog-page-btn" + (active ? " active" : "");
    btn.textContent = label;
    if (title) btn.title = title;
    btn.disabled = disabled;
    if (!disabled) btn.dataset.page = String(page);
    return btn;
  }

  function renderPager(total, pageCount, page) {
    const pager = $("catalogPager");
    if (!pager) return;
    pager.replaceChildren();
    pager.hidden = pageCount <= 1;
    if (pageCount <= 1) return;

    const zh = lang === "zh";
    const pages = [];
    for (let i = 0; i < pageCount; i++) {
      if (i === 0 || i === pageCount - 1 || Math.abs(i - page) <= 2) pages.push(i);
    }
    pager.appendChild(pagerButton(zh ? "上一页" : "Prev", page - 1, { disabled: page <= 0 }));
    pages.forEach((n, idx) => {
      if (idx > 0 && n - pages[idx - 1] > 1) {
        const gap = document.createElement("span");
        gap.className = "catalog-page-gap";
        gap.textContent = "…";
        pager.appendChild(gap);
      }
      pager.appendChild(pagerButton(String(n + 1), n, { active: n === page, title: `${zh ? "第" : "Page "}${n + 1}${zh ? "页" : ""}` }));
    });
    pager.appendChild(pagerButton(zh ? "下一页" : "Next", page + 1, { disabled: page >= pageCount - 1 }));
    const info = document.createElement("span");
    info.className = "catalog-page-info";
    info.textContent = zh
      ? `第 ${page + 1} / ${pageCount} 页 · 共 ${total} 件`
      : `Page ${page + 1} / ${pageCount} · ${total} items`;
    pager.appendChild(info);
  }

  function renderList() {
    const list = $("catalogList");
    list.replaceChildren();
    const entries = sorted(selectedEntries());
    $("emptyState").hidden = entries.length > 0;

    const pageCount = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
    state.page = Math.min(Math.max(state.page, 0), pageCount - 1);
    const start = state.page * PAGE_SIZE;
    const pageEntries = entries.slice(start, start + PAGE_SIZE);

    // 分页只渲染当前 60 条：此前无限滚动会把整表累积到数百行，
    // 深滚动后任何一次详情展开都要重绘整块长列表，点击就会顿住。
    const blocks = buildBlocks(pageEntries);
    for (const block of blocks) {
      list.appendChild(block.type === "header" ? headerBlock(block) : entryRow(block.entry));
    }
    renderPager(entries.length, pageCount, state.page);
  }

  function applyStaticI18n() {
    document.title = T.documentTitle;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    $("catalogSearch").placeholder = T.searchPlaceholder;
    $("emptyState").textContent = T.noResults;
    $("langToggle").textContent = lang === "zh" ? "中 / EN" : "EN / 中";
    $("batchSearchOpen")?.setAttribute("aria-label", T.batchSearch);
    $("topChapter").setAttribute("aria-label", T.chapterFilter);
    const dlcSel = $("topDlc");
    if (dlcSel) dlcSel.setAttribute("aria-label", T.dlcFilter);
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[el.dataset.i18n] || el.textContent; });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = T[el.dataset.i18nPlaceholder] || el.placeholder; });
    applyEditModeLabels();
  }

  function render() {
    state.page = 0;
    state.openUuid = null;
    document.querySelectorAll(".sort-btn[data-sort]").forEach((b) => {
      const active = b.dataset.sort === state.sort && state.sortDir !== 0;
      b.classList.toggle("active", active);
      b.querySelector(".sort-arrow")?.remove();
      if (active) {
        const arrow = document.createElement("span");
        arrow.className = "sort-arrow";
        arrow.textContent = state.sortDir === 1 ? "↓" : "↑";
        b.appendChild(arrow);
      }
    });
    buildTree();
    buildChapterFilter();
    buildTopChapterSelect();
    buildTopDlcSelect();
    renderList();
  }

  $("catalogPager").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-page]");
    if (!btn) return;
    const page = Number(btn.dataset.page);
    if (!Number.isFinite(page) || page === state.page) return;
    state.page = page;
    state.openUuid = null;
    renderList();
    $("catalogListPane").scrollTop = 0;
  });

  let searchTimer = null;
  $("catalogSearch").addEventListener("input", (e) => {
    state.query = e.target.value;
    state.page = 0;
    clearTimeout(searchTimer);
    // Debounce: typing rebuilds only the list, not the sidebar tree.
    searchTimer = setTimeout(renderList, 120);
  });

  document.querySelectorAll(".sort-btn[data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      if (key === "default") {
        state.sort = "default";
        state.sortDir = 0;
      } else if (state.sort !== key) {
        state.sort = key;
        state.sortDir = 1; // 首次进入：倒序
      } else if (state.sortDir === 1) {
        state.sortDir = 2; // 倒序 → 正序
      } else {
        state.sort = "default"; // 正序 → 回到不排序
        state.sortDir = 0;
      }
      render();
    });
  });

  $("topChapter").addEventListener("change", (e) => {
    state.chapters = e.target.value === "__all__" ? new Set() : new Set([Number(e.target.value)]);
    state.page = 0;
    render();
  });

  const topDlcEl = $("topDlc");
  if (topDlcEl) {
    topDlcEl.addEventListener("change", (e) => {
      state.dlc = e.target.value || "__all__";
      state.page = 0;
      render();
    });
  }

  $("langToggle").addEventListener("click", () => {
    lang = lang === "zh" ? "en" : "zh";
    T = I18N[lang];
    applyStaticI18n();
    render();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && abilityPickerEl) {
      closeAbilityPicker();
      return;
    }
    if (e.key === "/" && document.activeElement !== $("catalogSearch")) {
      e.preventDefault();
      $("catalogSearch").focus();
    }
  });

  const editToggleBtn = $("catalogEditToggle");
  if (editToggleBtn) {
    editToggleBtn.addEventListener("click", () => setCatalogEditMode(!catalogEditMode));
    editToggleBtn.addEventListener("mouseenter", () => showModModeTip(editToggleBtn));
    editToggleBtn.addEventListener("mouseleave", hideModModeTip);
    editToggleBtn.addEventListener("focus", () => showModModeTip(editToggleBtn));
    editToggleBtn.addEventListener("blur", hideModModeTip);
  }
  window.addEventListener("scroll", hideModModeTip, true);
  $("catalogEditSave")?.addEventListener("click", () => {
    saveEditsAsMod();
  });
  $("catalogEditReset")?.addEventListener("click", () => {
    clearAllCatalogEdits();
  });
  $("catalogEditFilter")?.addEventListener("click", () => {
    if (!catalogEditMode) return;
    state.editOnly = !state.editOnly;
    state.page = 0;
    state.openUuid = null;
    closeAbilityPicker();
    updateEditBar();
    renderList();
    const pane = $("catalogListPane");
    if (pane) pane.scrollTop = 0;
  });

  // Shared sidebar width: differs only in which element/handle it drives.
  window.KoronusSidebar?.init();
  window.KoronusSidebar?.attach(document.getElementById("catalogSidebar"), {
    resizer: document.getElementById("catalogSidebarResizer"),
  });

  applyStaticI18n();
  render();

  // 深链：catalog.html?q=命运之星 —— 从剧情页跳过来时直接定位到那件装备
  (function deepLink() {
    const params = new URLSearchParams(location.search);
    const q = params.get("q") || (/^#q=(.+)$/.exec(location.hash || "") || [])[1];
    if (!q) return;
    const term = decodeURIComponent(q);
    // ?ungroup=1：同名的几件（比如两件「命运之星」）不合并成一行 +N，逐件列出
    if (params.get("ungroup")) {
      const key = term.toLowerCase().replace(/[\s"'“”‘’]+/g, "");
      const at = allEntries.findIndex((e) => nameKey(e.item.name) === key);
      const raw = rawEntries.filter((e) => nameKey(e.item.name) === key);
      if (at >= 0 && raw.length > 1) {
        raw.forEach((e) => { e.duplicateCount = 0; });
        allEntries.splice(at, 1, ...raw);
      }
    }
    $("catalogSearch").value = term;
    state.query = term;
    state.page = 0;
    renderList();
  })();

  // 只读调试入口：给核对脚本（tools/audit_catalog_sources.js）读取最终条目用，
  // 不参与渲染，也不改动任何数据。
  window.__KORONUS_CATALOG_ENTRIES = allEntries;

  // ---------- 装备批量检索（batch-search.js）：图鉴页桥 ----------
  // 点击结果时清空筛选并定位到该装备所在页，展开详情并闪一下高亮。
  function openCatalogEntryByUuid(uuid) {
    const target = lower(uuid);
    if (!target) return false;
    const entry = allEntries.find((item) => lower(item.item.uuid) === target)
      || allEntriesWithForms.find((item) => lower(item.item.uuid) === target);
    if (!entry) return false;
    state.top = "__all__";
    state.sub = "__all__";
    state.query = "";
    state.chapters = new Set();
    state.dlc = "__all__";
    state.sort = "default";
    state.sortDir = 0;
    const searchEl = $("catalogSearch");
    if (searchEl) searchEl.value = "";
    render();
    const list = sorted(selectedEntries());
    const index = list.indexOf(entry);
    if (index < 0) return false;
    state.page = Math.floor(index / PAGE_SIZE);
    state.openUuid = entry.item.uuid;
    renderList();
    const row = Array.from(document.querySelectorAll("#catalogList .catalog-item"))
      .find((node) => lower(node.dataset.uuid) === lower(entry.item.uuid));
    if (row) {
      row.classList.add("catalog-jump-target");
      // 把行头对齐到列表顶部：展开后的详情很长，居中会把装备名顶出视口。
      row.scrollIntoView({ block: "start" });
      window.setTimeout(() => row.classList.remove("catalog-jump-target"), 2400);
    } else {
      const pane = $("catalogListPane");
      if (pane) pane.scrollTop = 0;
    }
    return true;
  }

  window.KoronusBatchSearchHost = {
    language: () => (lang === "en" ? "en" : "zh"),
    itemEntries: () => allEntries.map((entry) => ({
      uuid: entry.item.uuid,
      title: entry.item.name || {},
      context: {
        zh: ["装备图鉴", entry.topName && entry.topName.zh, entry.subName && entry.subName.zh].filter(Boolean).join(" · "),
        en: ["Catalog", entry.topName && entry.topName.en, entry.subName && entry.subName.en].filter(Boolean).join(" · "),
      },
      dlcTier: entry.item.dlcTier || null,
    })),
    openItem: (uuid) => {
      if (openCatalogEntryByUuid(uuid)) return true;
      // 不在图鉴分类里的明细条目（比如没有装备类型的特性化物品）：回主页直接弹装备卡。
      location.href = `index.html?equip=${encodeURIComponent(uuid)}`;
      return true;
    },
    openColonyRef: (ref) => {
      if (!ref || !ref.systemId) return false;
      location.href = `index.html?colonyRef=${encodeURIComponent(JSON.stringify(ref))}`;
      return true;
    },
    openTrait: (trait) => {
      const token = trait && (trait.id || (trait.name && (trait.name.zh || trait.name.en)));
      if (!token) return false;
      location.href = `index.html?trait=${encodeURIComponent(token)}`;
      return true;
    },
  };
})();
