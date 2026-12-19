(() => {
  const labels = {
    zh: {
      title: "获取来源",
      container_loot: "容器掉落",
      enemy_drop: "敌人掉落",
      merchant: "商人",
      quest_story: "剧情 / 任务奖励",
      npc_gift: "NPC 赠予",
      crafting: "制作",
      starting_gear: "初始装备",
      unknown: "来源未确认",
      verified: "已确认",
      association_only: "关联",
      unresolved: "未确认",
      locations: "地点",
      occurrence: "处掉落点",
      more: "另有 {count} 处",
      noRecord: "暂无可确认的获取来源",
      unitAssociation: "仅确认单位装备关联，不能据此判定为敌人掉落。",
      merchantAssociation: "已确认与商人数据关联，具体库存条件仍需核对。",
      upgradeAssociation: "仅确认与升级组件关联，获取方式尚未确认。",
    },
    en: {
      title: "Acquisition",
      container_loot: "Container loot",
      enemy_drop: "Enemy drop",
      merchant: "Merchant",
      quest_story: "Story / quest reward",
      npc_gift: "NPC gift",
      crafting: "Crafting",
      starting_gear: "Starting gear",
      unknown: "Source unconfirmed",
      verified: "Verified",
      association_only: "Associated",
      unresolved: "Unconfirmed",
      locations: "Locations",
      occurrence: "loot points",
      more: "{count} more",
      noRecord: "No confirmed acquisition source is available",
      unitAssociation: "Unit equipment association only; this does not prove an enemy drop.",
      merchantAssociation: "Merchant-data association confirmed; exact stock conditions still require verification.",
      upgradeAssociation: "Upgrader association only; acquisition method remains unconfirmed.",
    },
  };

  let language = "zh";

  function text(key, values = {}) {
    let value = labels[language][key] || labels.zh[key] || key;
    Object.entries(values).forEach(([name, replacement]) => {
      value = value.replace(`{${name}}`, String(replacement));
    });
    return value;
  }

  function dataset() {
    return window.KORONUS_EQUIPMENT_ORIGINS || null;
  }

  function records() {
    const data = dataset();
    const list = Array.isArray(data) ? data : data?.equipment || data?.records || data?.items;
    return Array.isArray(list) ? list : [];
  }

  function recordFor(guid) {
    const key = String(guid || "");
    return records().find((record) => String(record.guid || record.uuid || record.id || "") === key) || null;
  }

  function localized(value) {
    if (!value) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    return String(value[language] || value.zh || value.en || "");
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = String(value);
    return node;
  }

  function mapById(id) {
    return window.KORONUS_LOCATION_DATA?.maps?.find((map) => String(map.id) === String(id));
  }

  function occurrenceLabel(origin) {
    const map = mapById(origin.mapId);
    if (!map) return "";
    const node = Array.isArray(map.nodes) ? map.nodes.find((entry) => String(entry.id) === String(origin.nodeId)) : null;
    const mapName = localized(map.name);
    const nodeName = node ? localized(node.name) : "";
    return nodeName && nodeName !== mapName ? `${mapName} · ${nodeName}` : mapName;
  }

  function originNote(origin) {
    const sourceType = String(origin.sourceType || "").toLocaleLowerCase();
    const fieldPath = String(origin.fieldPath || "");
    if (sourceType.includes("unit") || fieldPath.includes("Body.") || fieldPath.includes("StartingInventory")) {
      return text("unitAssociation");
    }
    if (origin.kind === "merchant" && origin.status !== "verified") return text("merchantAssociation");
    if (sourceType.includes("upgrad")) return text("upgradeAssociation");
    const conditions = Array.isArray(origin.conditions) ? origin.conditions.map(localized).filter(Boolean) : [];
    return conditions.join("；");
  }

  function uniqueOrigins(record) {
    const origins = Array.isArray(record.origins) ? record.origins.filter((origin) => origin && typeof origin === "object") : [];
    const seen = new Set();
    return origins.filter((origin) => {
      const key = `${origin.kind}:${origin.status}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function renderContainerOrigins(record, container) {
    const occurrences = Array.isArray(record.occurrences) ? record.occurrences.filter((entry) => entry && typeof entry === "object") : [];
    if (!occurrences.length) return;
    const seenMaps = new Set();
    const names = [];
    occurrences.forEach((occurrence) => {
      const mapId = String(occurrence.mapId || "");
      if (!mapId || seenMaps.has(mapId)) return;
      seenMaps.add(mapId);
      const map = mapById(mapId);
      if (map) names.push(localized(map.name));
    });
    const detail = element("div", "equipment-origin-detail");
    detail.append(element("span", "", `${occurrences.length} ${text("occurrence")}`));
    if (names.length) detail.append(element("span", "", `${text("locations")}：${names.slice(0, 8).join("、")}${names.length > 8 ? ` ${text("more", { count: names.length - 8 })}` : ""}`));
    container.append(detail);
  }

  function render(container, item) {
    if (!container) return;
    container.replaceChildren();
    const guid = item?.uuid || item?.guid || item?.id;
    const record = recordFor(guid);
    if (!record && item?.equipment !== true) return;
    const section = element("section", "equipment-section equipment-origins");
    section.append(element("h3", "", text("title")));
    if (!record) {
      section.append(element("p", "equipment-origin-empty", text("noRecord")));
      container.append(section);
      return;
    }
    const origins = uniqueOrigins(record);
    if (!origins.length) {
      section.append(element("p", "equipment-origin-empty", text("noRecord")));
      container.append(section);
      return;
    }
    origins.forEach((origin) => {
      const kind = labels[language][origin.kind] ? origin.kind : "unknown";
      const status = labels[language][origin.status] ? origin.status : "unresolved";
      const row = element("div", `equipment-origin-row ${status}`);
      const heading = element("div", "equipment-origin-heading");
      heading.append(element("strong", "", text(kind)));
      heading.append(element("span", "equipment-origin-status", text(status)));
      row.append(heading);
      const note = originNote(origin);
      if (note) row.append(element("p", "equipment-origin-note", note));
      const location = occurrenceLabel(origin);
      if (location) row.append(element("p", "equipment-origin-location", location));
      section.append(row);
    });
    renderContainerOrigins(record, section);
    container.append(section);
  }

  window.KoronusEquipmentOrigins = {
    render,
    recordFor,
    setLanguage(value) {
      language = value === "en" ? "en" : "zh";
    },
  };
})();
