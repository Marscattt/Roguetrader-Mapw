// Restore the game's full display names for items that share one base name.
//
// Several generated datasets (merchant stock, location loot, origins, details)
// were built from the blueprint's bare m_DisplayName.  The equipment catalog
// is the canonical list and already appends the AddStringToFactName suffix
// (MK-I, MK-II, MK“士兵”, ...), so use it to fill those names in-place before
// any page script renders them.  User text overrides are applied later by
// KoronusText and still win over these official names.
(() => {
  const catalog = window.KORONUS_EQUIPMENT_CATALOG;
  if (!catalog || !Array.isArray(catalog.categories)) return;

  const names = new Map();
  catalog.categories.forEach((top) => {
    (top.subcategories || []).forEach((sub) => {
      (sub.items || []).forEach((item) => {
        if (item && item.uuid && item.name && typeof item.name === "object") {
          names.set(String(item.uuid).toLowerCase(), item.name);
        }
      });
    });
  });
  if (!names.size) return;

  const apply = (holder, key) => {
    if (!holder || typeof holder !== "object") return;
    const id = holder.uuid || holder.itemId || holder.guid || holder.id || key;
    const official = id ? names.get(String(id).toLowerCase()) : null;
    if (!official) return;

    if (holder.name && typeof holder.name === "object") {
      holder.name = { ...holder.name, zh: official.zh, en: official.en };
    }
    if (holder.itemName && typeof holder.itemName === "object") {
      holder.itemName = { ...holder.itemName, zh: official.zh, en: official.en };
    }
  };

  const walk = (value, key, seen) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      value.forEach((child) => walk(child, undefined, seen));
      return;
    }
    apply(value, key);
    Object.keys(value).forEach((childKey) => walk(value[childKey], childKey, seen));
  };

  const roots = [
    // 地点掉落和剧情树节点保存的是“实例名”，不是蓝图名：
    // 同一个蓝图 uuid 可能被不同箱子改成独特名字（例如 9559107… 在
    // 格罗夫之语叫“不绝之丝”，蓝图本身只叫“盾牌”）。如果拿图鉴的蓝图名
    // 回填这两个实例级数据源，会把正确名字覆盖成通用名，所以这里跳过。
    window.KORONUS_MERCHANT_DATA,
    window.KORONUS_ITEM_DETAILS,
    window.KORONUS_EQUIPMENT_ORIGINS,
    window.KORONUS_ITEM_ACQUISITIONS,
    window.COLONY_DATA,
    window.COLONY_REWARD_DETAILS,
    window.COLONY_DEVELOPMENT_EVENTS,
    window.RESOURCE_INDEX,
  ];
  const run = () => {
    const seen = new Set();
    roots.forEach((root) => walk(root, undefined, seen));
  };
  run();

  // Some data scripts load later than this one; repeat once the document is
  // ready so their item objects receive the same official names.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  }
})();
