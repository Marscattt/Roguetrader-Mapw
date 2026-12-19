(() => {
  const copy = {
    zh: {
      title: "商人",
      subtitle: "交易与库存",
      close: "关闭商人界面",
      merchants: "商人列表",
      inventory: "库存",
      item: "物品",
      reputation: "声望需求",
      profitFactor: "利润因子",
      reputationLevels: "声望等级",
      reputationExpSuffix: "/所需经验",
      level: "等级",
      required: "需求",
      available: "可购买",
      chapter4: "第四章解锁",
      chapter4Note: "第四章解锁",
      chaos: "异端造物",
      noMerchants: "尚未提取到商人数据",
      noInventory: "此商人暂无可确认的库存",
      noReputation: "无额外声望需求",
      unknown: "尚未确认",
      location: "所在地点",
      groupChapter1: "第一章",
      groupReputation: "声望",
      groupChapter3: "第三章",
      groupChapter4: "第四章",
      gifts: "声望货物",
      giftsTitle: "可上缴货物与声望",
      repValue: "声望",
      giftsEmpty: "此商人无可上缴货物",
    },
    en: {
      title: "Merchants",
      subtitle: "Trade and inventory",
      close: "Close merchant interface",
      merchants: "Merchants",
      inventory: "Inventory",
      item: "Item",
      reputation: "Reputation",
      profitFactor: "Profit Factor",
      reputationLevels: "Reputation levels",
      reputationExpSuffix: "/ XP required",
      level: "Level",
      required: "Required",
      available: "Available",
      chapter4: "Unlocked in Chapter 4",
      chapter4Note: "Unlocked in Chapter 4",
      chaos: "Heretical",
      noMerchants: "No merchant data has been extracted yet",
      noInventory: "No confirmed inventory is available for this merchant",
      noReputation: "No additional reputation requirement",
      unknown: "Not confirmed",
      location: "Location",
      groupChapter1: "Chapter 1",
      groupReputation: "Reputation",
      groupChapter3: "Chapter 3",
      groupChapter4: "Chapter 4",
      gifts: "Reputation goods",
      giftsTitle: "Trade-in goods & reputation",
      repValue: "rep",
      giftsEmpty: "No trade-in goods for this vendor",
    },
  };

  let language = "zh";
  let selectedId = "";
  let previousFocus = null;
  let itemIndex = new Map();
  let giftOpen = false;
  // 左侧搜索定位到商人库存时使用：只高亮/滚动到目标物品，不自动打开物品卡。
  let focusTarget = null;

  function text(key) {
    return copy[language][key] || copy.zh[key] || key;
  }

  // 商人列表的展示顺序与名称/备注写死在前端，重新导出 merchant-data 不会再冲掉。
  // 三家（德鲁苏斯赐福号 / 赫里奥卡之环星站 / 宪章船长）共用同一张表，只保留一条“帝国海军”。
  const MERCHANT_LIST = [
    {
      id: "merchant-1f27d48bdd2d", group: "chapter1",
      name: { zh: "雷牙号", en: "Thunderfang" },
      note: { zh: "小莱卡德内雷牙号船只", en: "Thunderfang, Lesser Laccad" },
    },
    {
      id: "merchant-fe543f19e168", group: "chapter1",
      name: { zh: "技术神甫库斯·科莱姆", en: "Tech-Priest Quartz-Krame" },
      note: { zh: "小莱卡德星球总督府内", en: "Governor's Palace, Lesser Laccad" },
    },
    {
      id: "merchant-eb5a3f4364a2", group: "reputation",
      name: { zh: "圣德鲁苏斯", en: "Drusians" },
      note: { zh: "落脚港中庭 - 希罗尼穆斯·多罗洛索", en: "Footfall Atrium - Hieronymus Doloroso" },
    },
    {
      id: "merchant-a408822526b7", group: "reputation",
      name: { zh: "开拓者", en: "Explorators" },
      note: { zh: "落脚港港口 - 奥普蒂孔22号", en: "Footfall Docks - Opticon-22" },
    },
    {
      id: "merchant-6f47d240ae65", group: "reputation",
      name: { zh: "卡斯巴利卡", en: "Kasballica" },
      note: { zh: "落脚港中庭总督府 - 弗拉迪姆·托卡拉总督", en: "Governor's Palace, Footfall Atrium - Vladaym Tocara" },
    },
    {
      id: "merchant-6acf93b5fcce", group: "reputation",
      name: { zh: "虚空协联", en: "Void Union" },
      note: { zh: "落脚港阴影区殉道之魂酒吧 - 莱萨", en: "Martyrs' Rest, Shadow Quarters - Ryzza" },
    },
    {
      id: "merchant-9ad977fdb4ad", group: "reputation",
      name: { zh: "帝国海军", en: "Imperial Navy" },
      note: { zh: "怒焰星系内德鲁苏斯赐福号", en: "Drusus's Blessing, Ignis Corona" },
    },
    {
      id: "merchant-93b02fe2c2d0", group: "reputation",
      name: { zh: "奇珍商人", en: "Curiosity Merchant" },
      note: { zh: "瓦兰修斯领宫殿内对话解锁", en: "Von Valancius Palace, unlocked by dialogue" },
    },
    {
      id: "merchant-5990a9129d66", group: "chapter3",
      name: { zh: "政委", en: "Commissar" },
      note: { zh: "打败恶棍后回到深坑对话解锁（商品与恶棍一致，非 bug）", en: "Return to the Pit after defeating Malice (same stock as Malice, not a bug)" },
    },
    {
      id: "merchant-826c80e40eef", group: "chapter3",
      name: { zh: "恶棍", en: "Malice" },
      note: { zh: "打败政委后回到深坑对话解锁（商品与政委一致，非 bug）", en: "Return to the Pit after defeating the Commissar (same stock as the Commissar, not a bug)" },
    },
    {
      id: "merchant-f4a999c5e0bc", group: "chapter3",
      name: { zh: "首席解体大师特万提亚斯①", en: "Tervantias the Archmachinator I" },
      note: { zh: "进入歌剧院后对话解锁库存", en: "Unlocked by dialogue after entering the opera" },
    },
    {
      id: "merchant-f4a999c5e0bc", key: "merchant-f4a999c5e0bc#advanced", group: "chapter3",
      table: "HaemunculiChapter3_VendorTable_Advanced",
      name: { zh: "首席解体大师特万提亚斯②", en: "Tervantias the Archmachinator II" },
      note: { zh: "打两次竞技场后对话解锁新一批库存", en: "New stock after winning the arena twice" },
    },
  ];

  // 备注点击后跳到地图上的对应位置（system = 星系图，map = 地点图）。
  const NOTE_TARGETS = {
    "merchant-1f27d48bdd2d": { kind: "system", id: "furibundus" },
    "merchant-fe543f19e168": { kind: "system", id: "furibundus" },
    "merchant-eb5a3f4364a2": { kind: "map", id: "footfall-atrium" },
    "merchant-a408822526b7": { kind: "map", id: "footfall-docks" },
    "merchant-6f47d240ae65": { kind: "map", id: "footfall-atrium" },
    "merchant-6acf93b5fcce": { kind: "map", id: "footfall-slums" },
    "merchant-9ad977fdb4ad": { kind: "system", id: "furibundus" },
    "merchant-93b02fe2c2d0": { kind: "map", id: "landing-be6db75d9f6e" },
    "merchant-5990a9129d66": { kind: "map", id: "remaining-827007d6406b" },
    "merchant-826c80e40eef": { kind: "map", id: "remaining-827007d6406b" },
    "merchant-f4a999c5e0bc": { kind: "map", id: "remaining-b5c24935fd47" },
    "merchant-f4a999c5e0bc#advanced": { kind: "map", id: "landing-7bcb5c4e816f" },
  };

  function tableInventory(blueprint) {
    const tables = dataset()?.tables;
    const list = Array.isArray(tables) ? tables : Object.values(tables || {});
    const table = list.find((item) => item && item.blueprint === blueprint);
    return Array.isArray(table?.inventory) ? table.inventory : null;
  }

  function chapter4TableNames(blueprint) {
    const bp = String(blueprint || "");
    const names = [];
    const base = bp.match(/^(.*?)Chapter2_VendorTable_(Base|Advanced)$/i);
    if (base) names.push(`${base[1]}Chapter4_VendorTable_${base[2]}`);
    if (/^PetVendor/i.test(bp)) {
      ["Base", "Dogmatic", "Heretic", "Iconoclast"].forEach((suffix) => {
        names.push(`PetVendorChapter4_VendorTable_${suffix}`);
      });
      names.push("PetVendorStartFromChapter4_VendorTable_Base");
    }
    return [...new Set(names)];
  }

  function mergeInventory(...lists) {
    const out = [];
    const seen = new Set();
    lists.flat().forEach((row) => {
      if (!row || typeof row !== "object") return;
      const id = String(row.uuid || row.itemId || row.item?.uuid || "");
      if (id && seen.has(id)) return;
      if (id) seen.add(id);
      out.push(row);
    });
    return out;
  }

  // 数据侧不一定带 listGroup（重新导出后字段会丢），这时按章节归组，
  // 保证每个商人都出现在左栏；否则整列会是空的。
  function merchantGroup(merchant) {
    if (!merchant) return "reputation";
    if (merchant.listGroup) return String(merchant.listGroup);
    const chapter = Number(merchant.chapter);
    if (chapter === 1) return "chapter1";
    if (chapter === 3) return "chapter3";
    if (chapter >= 4) return "chapter4";
    return "reputation";
  }

  function dataset() {
    return window.KORONUS_MERCHANT_DATA || window.KORONUS_LOCATION_DATA?.merchants || null;
  }

  function merchantList() {
    const data = dataset();
    const list = Array.isArray(data) ? data : data?.merchants;
    if (!Array.isArray(list)) return [];
    const byId = new Map(list.map((item) => [String(item.id), item]));
    return MERCHANT_LIST.map((entry) => {
      const base = byId.get(String(entry.id));
      if (!base) return null;
      const inventory = entry.table ? tableInventory(entry.table) : null;
      const chapter4 = chapterFourRows({
        ...base,
        tableBlueprint: entry.table || base.tableBlueprint,
      });
      const mergedInventory = mergeInventory(inventory || base.inventory || [], chapter4);
      return {
        ...base,
        id: entry.key || base.id,
        sourceId: base.id,
        listGroup: entry.group,
        listName: entry.name,
        listNote: entry.note,
        listTarget: NOTE_TARGETS[entry.key || entry.id] || null,
        ...(mergedInventory.length ? { inventory: mergedInventory, inventoryCount: mergedInventory.length } : {}),
      };
    }).filter(Boolean);
  }

  function localized(value) {
    if (!value) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    return String(value[language] || value.zh || value.en || "");
  }

  function element(tag, className, value, textKey, fallback) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = String(value);
    if (textKey) window.KoronusText?.mark(node, textKey, fallback || String(value || ""));
    return node;
  }

  function buildItemIndex() {
    itemIndex = new Map();
    const visit = (value) => {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach(visit);
        return;
      }
      const id = value.uuid || value.itemId || value.id;
      if (id && value.name && typeof value.name === "object") itemIndex.set(String(id), value);
      Object.values(value).forEach(visit);
    };
    visit(window.KORONUS_LOCATION_DATA);
    merchantList().forEach((merchant) => visit(merchant.inventory));
  }

  function merchantName(merchant) {
    const key = `node:${merchant.nodeId || merchant.id}:name`;
    const official = localized(merchant.name) || text("unknown");
    let name = window.KoronusText?.label(key, language, official) || official;
    if (language === "zh") name = name.replace(/混沌/g, text("chaos"));
    return name;
  }

  function merchantKey(merchant) {
    return `node:${merchant.nodeId || merchant.id}:name`;
  }

  function merchantTitle(merchant) {
    const override = merchant.listName;
    if (override && (override[language] || override.zh)) return localized(override);
    return merchantName(merchant);
  }

  function merchantNote(merchant) {
    const key = `node:${merchant.nodeId || merchant.id}:note`;
    const official = localized(merchant.listNote) || localized(merchant.locationName || merchant.mapName);
    return window.KoronusText?.label(key, language, official) || official;
  }

  function inventoryOf(merchant) {
    return Array.isArray(merchant.inventory) ? merchant.inventory.filter((row) => row && typeof row === "object") : [];
  }

  function itemOf(row) {
    const embedded = row.item && typeof row.item === "object" ? row.item : row.equipment && typeof row.equipment === "object" ? row.equipment : null;
    const id = row.itemId || row.uuid || embedded?.uuid || embedded?.id;
    const item = embedded || itemIndex.get(String(id)) || { uuid: id, name: row.name || row.itemName };
    const icon = row.icon || row.item?.icon || row.equipment?.icon || "";
    if (icon && !item.icon) item.icon = icon;
    return { item, id };
  }

  function itemKey(item) {
    return `item:${item.uuid || item.id}:name`;
  }

  function itemName(item) {
    const official = localized(item.name) || text("unknown");
    const name = window.KoronusText?.label(itemKey(item), language, official) || official;
    // Apply the Chaos -> Heretical wording on the final rendered string.
    return language === "zh" ? name.replace(/混沌/g, text("chaos")) : name;
  }

  const detailsMap = (window.KORONUS_ITEM_DETAILS || {}).items || {};
  function dlcTierOf(item, id) {
    const key = String(item?.uuid || item?.id || id || "").toLowerCase();
    return detailsMap[key]?.dlcTier || item?.dlcTier || "";
  }

  function numericValue(value) {
    if (value === undefined || value === null || value === "") return "";
    if (typeof value === "object") return numericValue(value.value ?? value.amount ?? value.required);
    return String(value);
  }

  function cargoPercent(item) {
    const raw = item && (item.cargoVolumePercent ?? item.cargoPercentage ?? item.cargoPercent ?? item.percentage);
    if (raw === undefined || raw === null || raw === "") return "";
    if (typeof raw === "string" && raw.trim().endsWith("%")) return raw.trim();
    const value = Number(raw);
    return Number.isFinite(value) ? `${Number(value.toFixed(2))}%` : String(raw).trim();
  }

  function reputationValue(row, merchant) {
    const requirement = row.reputationRequirement ?? row.reputation ?? row.requirements?.reputation ?? merchant.reputationRequirement ?? merchant.reputation;
    if (requirement === undefined || requirement === null || requirement === "") return text("noReputation");
    if (typeof requirement === "object") {
      const level = requirement.level ?? requirement.tier ?? requirement.rank;
      const value = numericValue(requirement.value ?? requirement.amount ?? requirement.reputation);
      if (level !== undefined && value) return `${text("level")} ${level} · ${value}`;
      if (level !== undefined) return `${text("level")} ${level}`;
      if (value) return value;
    }
    return String(requirement);
  }

  function profitValue(row, merchant) {
    return numericValue(row.profitFactorRequirement ?? row.profitFactor ?? row.requirements?.profitFactor ?? merchant.profitFactorRequirement ?? merchant.profitFactor) || "—";
  }

  function chapterOf(row) {
    const value = row.unlockChapter ?? row.chapter ?? row.requirements?.chapter;
    const chapter = Number(value);
    return Number.isFinite(chapter) ? chapter : 0;
  }

  function reputationLevels(merchant) {
    const source = merchant.reputationLevels || merchant.requirements?.reputationLevels || [];
    if (Array.isArray(source)) return source;
    if (source && typeof source === "object") {
      return Object.entries(source).map(([level, value]) => ({
        level,
        name: value && typeof value === "object" ? value.name : undefined,
        value: value && typeof value === "object" ? value.value ?? value.amount : value,
      }));
    }
    return [];
  }

  // The game's "no faction" placeholder. Vendors on it (curiosity merchant,
  // commissar, rogue, both Haemonculus appearances) never show a reputation
  // block, even when a generic threshold table got attached.
  const NO_FACTION_ID = "2eca388554a542d48bd2a0da71cfba69";

  function merchantHidesReputation(merchant) {
    if (merchant?.hideReputationCompletely === true || merchant?.hidePfAndReputation === true) return true;
    if (String(merchant?.factionId || "") === NO_FACTION_ID) return true;
    if (String(merchant?.factionBlueprint || "") === "VendorFaction[None]") return true;
    const zh = merchant?.faction?.zh || "";
    const en = merchant?.faction?.en || "";
    return !zh && !en;
  }

  // Native reputation is a point total; the game has no "Neutral/Friendly"
  // labels, so derive the tier by bisecting the faction's own thresholds.
  // Returns {level, next} where level is 0-based and next is the points needed
  // to reach the following tier.
  function reputationTier(points, merchant) {
    const levels = reputationLevels(merchant)
      .map((entry) => Number(entry.value))
      .filter((n) => Number.isFinite(n))
      .sort((a, b) => a - b);
    const need = Number(points);
    if (!levels.length || !Number.isFinite(need)) return null;
    let level = 0;
    for (let i = 0; i < levels.length; i += 1) {
      if (need >= levels[i]) level = i;
      else break;
    }
    const next = levels[level + 1];
    return { level: level, current: levels[level], next: Number.isFinite(next) ? next : null };
  }

  function reputationTierLabel(row, merchant) {
    if (merchantHidesReputation(merchant)) return "";
    const raw = row.reputationRequirement ?? row.reputation ?? row.requirements?.reputation;
    if (raw === undefined || raw === null || raw === "") return "";
    const tier = reputationTier(raw, merchant);
    // Only the tier/level is shown; the raw point requirement is hidden.
    return tier ? `${text("level")} ${tier.level}` : numericValue(raw);
  }

  function renderMerchantList(container, merchants) {
    container.replaceChildren();
    const groups = [
      ["chapter1", text("groupChapter1")],
      ["reputation", text("groupReputation")],
      ["chapter3", text("groupChapter3")],
      ["chapter4", text("groupChapter4")],
    ];
    groups.forEach(([group, label]) => {
      const entries = merchants.filter((merchant) => merchantGroup(merchant) === group);
      if (!entries.length) return;
      container.append(element("div", "merchant-group-header", label));
      entries.forEach((merchant) => {
        const id = String(merchant.id);
        const button = element("button", `merchant-list-card${id === selectedId ? " active" : ""}`);
        button.type = "button";
        button.dataset.merchantId = id;
        button.setAttribute("aria-pressed", String(id === selectedId));
        const title = merchantTitle(merchant);
        button.append(element("span", "merchant-list-name", title, merchantKey(merchant), title));
        const note = merchantNote(merchant);
        if (note) button.append(element("span", "merchant-list-note", note, `node:${merchant.nodeId || merchant.id}:note`, note));
        button.addEventListener("click", () => {
          focusTarget = null;
          selectedId = id;
          render();
        });
        container.append(button);
      });
    });
  }

  function renderRequirements(merchant, container) {
    // The five no-faction merchants carry a placeholder threshold list; the
    // game itself shows them without any reputation block.
    if (merchantHidesReputation(merchant)) return;
    const levels = reputationLevels(merchant);
    if (!levels.length) return;

    // Show the faction's full native threshold table, up to its own level cap,
    // rather than only the tiers this merchant gates stock behind.
    const list = levels;

    const section = element("section", "merchant-reputation-levels");
    const heading = `${text("reputationLevels")} ${text("reputationExpSuffix")}`;
    section.append(element("h3", "", heading));
    const grid = element("dl", "merchant-level-grid");
    list.forEach((entry) => {
      const cell = element("div", "merchant-level-cell");
      const label = localized(entry.name) || `${text("level")} ${entry.level ?? ""}`.trim();
      cell.append(element("dt", "", label));
      cell.append(element("dd", "", numericValue(entry.value ?? entry.reputation) || text("unknown")));
      grid.append(cell);
    });
    section.append(grid);
    container.append(section);
  }

  const ICON_PREFIX = "assets/icons/items/";

  function giftData() {
    return window.KORONUS_REPUTATION_GIFTS || null;
  }

  // Cargo origins this faction vendor accepts for reputation trade-in,
  // joined to the extracted category table (label + reputation value + icon).
  function giftsForMerchant(merchant) {
    const data = giftData();
    if (!data || merchantHidesReputation(merchant)) return [];
    const faction = (data.factions || []).find((f) => String(f.factionId) === String(merchant.factionId));
    if (!faction) return [];
    const categories = data.categories || [];
    return (faction.accepted || [])
      .map((origin) => categories.find((cat) => cat.origin === origin))
      .filter(Boolean);
  }

  function renderGifts(merchant, panel) {
    // 声望货物入口已从商人顶栏移除，这里只保留隐藏的空面板占位。
    giftOpen = false;
    panel.replaceChildren();
    panel.hidden = true;
  }

  function iconFor(row, item, id) {
    const raw = row?.icon || item?.icon || item?.image || "";
    if (!raw) {
      const key = id || row?.itemId || item?.uuid || item?.id;
      return key ? `${ICON_PREFIX}${key}.png` : "";
    }
    if (/^(https?:|data:|assets\/)/.test(raw)) return raw;
    return `${ICON_PREFIX}${raw}.png`;
  }

  // Native profit-factor icon cell: number followed by the game's own sprite.
  function profitCell(value) {
    const cell = element("span", "merchant-item-profit");
    cell.append(document.createTextNode(String(value)));
    const img = document.createElement("img");
    img.className = "merchant-profit-icon";
    img.src = "assets/icons/ui/Icon_ProfitFactor.png";
    img.alt = "";
    img.loading = "lazy";
    cell.append(img);
    return cell;
  }

  // Native chapter-4 vendor tables are shipped in the data bundle but the
  // game only merges them into the chapter-2 tables when the "Chapter04" etude
  // fires. Map this merchant's chapter-2 table blueprint to its chapter-4
  // counterpart by name — never fabricate entries when no such table exists.
  function chapterFourRows(merchant) {
    const data = dataset();
    const tables = data && Array.isArray(data.tables) ? data.tables : [];
    const names = chapter4TableNames(merchant.tableBlueprint);
    const rows = [];
    const seen = new Set();
    names.forEach((name) => {
      const table = tables.find((t) => String(t.blueprint || "") === name);
      if (!table || !Array.isArray(table.inventory)) return;
      table.inventory.forEach((row) => {
        const id = String(row.uuid || row.itemId || row.item?.uuid || "");
        if (id && seen.has(id)) return;
        if (id) seen.add(id);
        rows.push({ ...row, chapter: 4 });
      });
    });
    return rows;
  }

  function inventoryCard(row) {
    const { item, id } = itemOf(row);
    const button = element("button", "merchant-item");
    button.type = "button";
    button.dataset.itemId = id || "";
    button.dataset.itemUuid = String(item?.uuid || item?.id || "");

    // Native item icon on the left (falls back to a neutral glyph).
    const icon = document.createElement("span");
    icon.className = "merchant-item-icon";
    const iconSrc = iconFor(row, item, id);
    if (iconSrc) {
      const img = document.createElement("img");
      img.src = iconSrc;
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", () => { icon.textContent = "◆"; });
      icon.append(img);
    } else {
      icon.textContent = "◆";
    }
    const tier = dlcTierOf(item, id);
    if (tier) icon.append(element("span", "merchant-item-dlc-badge", tier));
    button.append(icon);

    const name = element("span", "merchant-item-name", itemName(item), itemKey(item), itemName(item));
    const slot = localized(item.equipmentType);
    const cargoPct = cargoPercent(item);
    let cargoBase = localized(item.cargoType);
    if (language === "zh" && cargoBase === "混沌") cargoBase = text("chaos");
    const cargo = cargoPct ? (cargoBase ? `${cargoBase} ${cargoPct}` : cargoPct) : cargoBase;
    const type = [slot, cargo].filter(Boolean).join(" · ");
    if (type) name.append(element("small", "", type));

    // 与地图悬浮框、装备弹窗同源的武器分类标签：近战武器 / 力场 / 长剑。
    const tags = window.KoronusLocation?.equipmentTags?.(item) || [];
    if (tags.length) {
      const tagRow = element("span", "merchant-item-tags");
      tags.forEach((label) => tagRow.append(element("span", "merchant-item-tag", label)));
      name.append(tagRow);
    }
    button.append(name);
    return button;
  }

  // Open the item's native property panel. Pass the embedded item object so
  // location.js uses it directly — most merchant UUIDs are not in the map's
  // item tree, so an id-only lookup would silently fail.
  function openItemDetail(row) {
    const { item, id } = itemOf(row);
    window.KoronusLocation?.openEquipment?.(item || id, undefined);
  }

  // Render one chapter's goods, grouped by reputation tier. Each tier starts
  // on its own line with a divider; goods inside a tier flow 3 per row.
  function renderChapterGroups(rows, merchant, container, hidesRep) {
    const decorated = rows.map((row, index) => {
      const raw = Number(row.reputationRequirement ?? 0);
      const tier = reputationTier(Number.isFinite(raw) ? raw : 0, merchant);
      return { row, index, tier: tier ? tier.level : -1 };
    });
    decorated.sort((a, b) => (hidesRep ? 0 : a.tier - b.tier) || a.index - b.index);
    const groups = new Map();
    decorated.forEach((entry) => {
      const key = hidesRep ? 0 : entry.tier;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(entry);
    });
    [...groups.keys()].sort((a, b) => a - b).forEach((tierKey, groupIndex) => {
      if (groupIndex > 0) container.append(element("div", "merchant-tier-divider"));
      const entries = groups.get(tierKey);
      if (!hidesRep) container.append(element("div", "merchant-tier-label", `${text("level")} ${tierKey}`));
      const grid = element("div", "merchant-inventory");
      grid.dataset.tier = String(tierKey);
      grid.dataset.chapter = String(Number(entries[0]?.row?.chapter) === 4 ? 4 : 2);
      entries.forEach(({ row }) => {
        const button = inventoryCard(row);
        button.dataset.tier = String(tierKey);
        button.dataset.chapter = grid.dataset.chapter;
        button.append(profitCell(profitValue(row, merchant)));
        const showTip = (event) => {
          const { item } = itemOf(row);
          window.KoronusLocation?.showItemTooltip?.(item, button, event);
        };
        const hideTip = () => window.KoronusLocation?.hideItemTooltip?.();
        button.addEventListener("mouseenter", showTip);
        button.addEventListener("mouseleave", hideTip);
        button.addEventListener("focus", showTip);
        button.addEventListener("blur", hideTip);
        button.addEventListener("click", () => openItemDetail(row));
        grid.append(button);
      });
      container.append(grid);
    });
  }

  // 搜索跳转：找到目标物品，把所在的“等级”分组滚进视野并高亮物品。
  function focusInventoryItem(container, target) {
    if (!container || !target) return null;
    const buttons = Array.from(container.querySelectorAll(".merchant-item"));
    const hit = buttons.find((button) => {
      if (target.chapter && button.dataset.chapter !== String(target.chapter)) return false;
      const byId = target.itemId && button.dataset.itemId === target.itemId;
      const byUuid = target.itemUuid && button.dataset.itemUuid === target.itemUuid;
      return Boolean(byId || byUuid);
    });
    if (!hit) return null;

    hit.classList.add("merchant-item-search-hit");
    const grid = hit.closest(".merchant-inventory");
    const tierLabel = grid?.previousElementSibling;
    if (tierLabel?.classList?.contains("merchant-tier-label")) {
      tierLabel.classList.add("merchant-tier-search-hit");
    }

    const scroller = container.closest(".merchant-content");
    if (!scroller) return hit;

    requestAnimationFrame(() => {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetRect = hit.getBoundingClientRect();
      const labelRect = tierLabel?.getBoundingClientRect?.();
      const pad = 10;
      const targetTop = targetRect.top - scrollerRect.top;
      const targetBottom = targetRect.bottom - scrollerRect.top;
      const viewport = scroller.clientHeight;
      let delta;

      // 等级标签和目标物品能同时放下时，滚到等级标签顶部；
      // 放不下时以物品为中心，保证高亮物品一定可见。
      if (labelRect && targetBottom - (labelRect.top - scrollerRect.top) <= viewport - pad * 2) {
        delta = (labelRect.top - scrollerRect.top) - pad;
      } else {
        delta = targetTop - (viewport - targetRect.height) / 2;
      }
      if (!Number.isFinite(delta)) return;
      scroller.scrollTo({
        top: Math.max(0, scroller.scrollTop + delta),
        behavior: "smooth",
      });
    });
    return hit;
  }

  function renderInventory(merchant, container) {
    const hidesRep = merchantHidesReputation(merchant);
    const all = inventoryOf(merchant);
    const chapter2 = all.filter((row) => Number(row.chapter) !== 4);
    const chapter4 = all.filter((row) => Number(row.chapter) === 4);
    // merchantList() already merges chapter-4 rows; keep this fallback for raw
    // merchant objects so the modal still works if it is opened differently.
    if (!chapter4.length) chapter4.push(...chapterFourRows(merchant));
    if (!chapter2.length && !chapter4.length) {
      container.append(element("p", "merchant-empty", text("noInventory")));
      return;
    }
    if (chapter2.length) renderChapterGroups(chapter2, merchant, container, hidesRep);
    // The game merges chapter-4 vendor tables into chapter-2 tables only when
    // the Chapter04 etude fires; show those native goods below a bold divider.
    if (chapter4.length) {
      const divider = element("div", "merchant-chapter-divider");
      divider.append(element("span", "merchant-chapter-divider-label", text("chapter4")));
      container.append(divider);
      renderChapterGroups(chapter4, merchant, container, hidesRep);
    }
  }

  function render() {
    const backdrop = document.getElementById("merchantModal");
    if (!backdrop || backdrop.hidden) return;
    buildItemIndex();
    const merchants = merchantList();
    const list = document.getElementById("merchantList");
    const title = document.getElementById("merchantName");
    const meta = document.getElementById("merchantMeta");
    const requirements = document.getElementById("merchantRequirements");
    const giftPanel = document.getElementById("merchantGiftPanel");
    const inventory = document.getElementById("merchantInventory");
    const listLabel = document.getElementById("merchantListLabel");
    const inventoryLabel = document.getElementById("merchantInventoryLabel");
    const closeButton = document.getElementById("merchantClose");
    if (listLabel) listLabel.textContent = text("merchants");
    if (inventoryLabel) inventoryLabel.textContent = text("inventory");
    if (closeButton) closeButton.setAttribute("aria-label", text("close"));
    if (!merchants.length) {
      if (list) list.replaceChildren();
      if (title) title.textContent = text("title");
      if (meta) meta.textContent = text("noMerchants");
      if (requirements) requirements.replaceChildren();
      if (giftPanel) { giftPanel.replaceChildren(); giftPanel.hidden = true; }
      const giftBtn = document.getElementById("merchantGiftButton");
      if (giftBtn) giftBtn.hidden = true;
      if (inventory) inventory.replaceChildren(element("p", "merchant-empty", text("noMerchants")));
      return;
    }
    if (!merchants.some((merchant) => String(merchant.id) === selectedId)) selectedId = String(merchants[0].id);
    const merchant = merchants.find((entry) => String(entry.id) === selectedId);
    if (list) renderMerchantList(list, merchants);
    if (title) {
      const titleText = merchantTitle(merchant);
      title.textContent = titleText;
      window.KoronusText?.mark(title, merchantKey(merchant), titleText);
    }
    if (meta) {
      meta.replaceChildren();
      const noteText = merchantNote(merchant);
      const noteKey = `node:${merchant.nodeId || merchant.id}:note`;
      if (merchant.listTarget) {
        const link = element("button", "merchant-note-link", noteText, noteKey, noteText);
        link.type = "button";
        link.title = noteText;
        link.addEventListener("click", () => {
          close();
          window.setTimeout(() => {
            window.KoronusLocation?.open({ kind: merchant.listTarget.kind, id: merchant.listTarget.id, language });
          }, 60);
        });
        meta.append(link);
      } else {
        meta.textContent = noteText;
        window.KoronusText?.mark(meta, noteKey, noteText);
      }
    }
    if (requirements) {
      requirements.replaceChildren();
      renderRequirements(merchant, requirements);
    }
    if (giftPanel) renderGifts(merchant, giftPanel);
    if (inventory) {
      inventory.replaceChildren();
      renderInventory(merchant, inventory);
      if (focusTarget) focusInventoryItem(inventory, focusTarget);
    }
  }

  function open(id, options = {}) {
    const backdrop = document.getElementById("merchantModal");
    if (!backdrop) return false;
    const merchants = merchantList();
    if (!merchants.length) return false;
    previousFocus = document.activeElement;
    giftOpen = false;
    focusTarget = options && (options.itemId || options.itemUuid)
      ? {
        itemId: String(options.itemId || ""),
        itemUuid: String(options.itemUuid || ""),
        chapter: Number(options.chapter) === 4 ? 4 : (Number(options.chapter) === 2 ? 2 : 0),
      }
      : null;
    if (id !== undefined && id !== null) {
      selectedId = String(id);
      // 地图/出处里点进来的是原始商人 id；同一商人在列表里可能拆成多条，
      // 或已被合并成共用库存的一条，这里按 sourceId 找回落点。
      if (!merchants.some((merchant) => String(merchant.id) === selectedId)) {
        const bySource = merchants.find((merchant) => String(merchant.sourceId || merchant.id) === selectedId);
        if (bySource) selectedId = String(bySource.id);
      }
      // 有些原始商人（比如分章的「牧师」）本身不在侧栏列表里：按库存里是否
      // 有这件货、再按同一声望阵营，落到一条真实存在的商人上，别停在上一条。
      if (!merchants.some((merchant) => String(merchant.id) === selectedId)) {
        const raw = dataset();
        const rawList = Array.isArray(raw) ? raw : (raw?.merchants || []);
        const base = rawList.find((merchant) => String(merchant.id) === selectedId);
        if (base) {
          const want = String(focusTarget?.itemUuid || focusTarget?.itemId || "");
          const holdsItem = (merchant) => want && (merchant.inventory || [])
            .some((row) => String(row.uuid || row.itemId || row.item?.uuid || "") === want);
          const pick = merchants.find(holdsItem)
            || merchants.find((merchant) => base.factionId && String(merchant.factionId) === String(base.factionId))
            || merchants.find((merchant) => base.tableBlueprint && String(merchant.tableBlueprint) === String(base.tableBlueprint));
          if (pick) selectedId = String(pick.id);
        }
      }
    } else {
      const current = window.KoronusLocation?.getCurrent?.();
      const localMerchant = current?.entry?.id && merchants.find((merchant) => String(merchant.mapId) === String(current.entry.id));
      if (localMerchant) selectedId = String(localMerchant.id);
    }
    backdrop.hidden = false;
    document.getElementById("merchantClose")?.focus();
    render();
    return true;
  }

  function openForNode(node) {
    if (!node || node.type !== "merchant") return false;
    const id = node.merchantId || node.id;
    return open(id);
  }

  function close() {
    const backdrop = document.getElementById("merchantModal");
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    focusTarget = null;
    window.KoronusLocation?.hideItemTooltip?.();
    if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus();
  }

  function init() {
    // The merchant list is one of the three sidebars sharing --sidebar-width;
    // attach it so dragging its edge resizes every sidebar in the app.
    window.KoronusSidebar?.attach(document.querySelector(".merchant-sidebar"), {
      resizer: document.getElementById("merchantSidebarResizer"),
    });
    document.getElementById("merchantQuickOpen")?.addEventListener("click", () => open());
    document.getElementById("locationMerchantButton")?.addEventListener("click", () => open());
    document.getElementById("merchantClose")?.addEventListener("click", close);
    document.getElementById("merchantModal")?.addEventListener("click", (event) => {
      if (event.target.id === "merchantModal") close();
    });
    document.addEventListener("keydown", (event) => {
      const backdrop = document.getElementById("merchantModal");
      if (event.key === "Escape" && backdrop && !backdrop.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      }
    });
    document.addEventListener("click", (event) => {
      const button = event.target.closest?.("[data-language], [data-location-language]");
      if (!button) return;
      language = button.dataset.language || button.dataset.locationLanguage || "zh";
      render();
    });
  }

  window.KoronusMerchants = {
    init,
    open,
    openForNode,
    close,
    refresh: render,
    // The sidebar search indexes the same curated merchant list that the
    // merchant screen shows, including goods merged from chapter-4 tables.
    list: merchantList,
    setLanguage(value) {
      language = value === "en" ? "en" : "zh";
      render();
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();

