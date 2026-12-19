/* 小莱卡德·上层街道 → 仓库 → 下水道。
   这里的「下水道」直接用仓库污水门在游戏里真正指向的那张场景
   （AreaTransition → Lair2_Lair2_Enter，场景 Lair2_Mechanics），
   保留它真实的底图、边界、战利品点和那只奸奇先驱；
   只把这张真实地图从诺拉巢都世界的挂载改挂到小莱卡德名下，
   不再复制一张假图，也不再借用「巢都下水道」这个条目。 */
(function () {
  var data = window.KORONUS_LOCATION_DATA;
  if (!data || !Array.isArray(data.maps) || !Array.isArray(data.storyLocations)) return;

  var mapId = "remaining-7d0c258f4751";
  var map = data.maps.filter(function (m) { return m && m.id === mapId; })[0];
  if (!map) return;

  map.name = { zh: "下水道", en: "Sewers" };
  map.entryLabel = { zh: "下水道", en: "Sewers" };
  map.entryLabelKey = "";
  map.localizationKey = "";
  map.systemId = "rykad";
  map.parentSystemId = "rykad";
  map.parentLocationId = "rykad";
  map.sublocationId = null;
  map.category = "landing";

  var entry = data.storyLocations.filter(function (e) { return e && e.id === "rykad"; })[0];
  if (entry) {
    var upper = (entry.sublocations || []).filter(function (s) {
      return s && s.name && s.name.zh === "上层街道";
    })[0];
    if (upper) {
      upper.mapIds = Array.isArray(upper.mapIds) ? upper.mapIds : [];
      upper.mapIds = upper.mapIds.filter(function (id) { return String(id) !== mapId; });
      upper.mapIds.push(mapId);
    }
    // 这张真实下水道只挂在小莱卡德，不再同时挂到诺拉巢都世界。
    data.storyLocations.forEach(function (loc) {
      if (!loc || loc.id === "rykad") return;
      (function walk(list) {
        (list || []).forEach(function (sub) {
          if (!sub) return;
          if (Array.isArray(sub.mapIds)) {
            sub.mapIds = sub.mapIds.filter(function (id) { return String(id) !== mapId; });
          }
          walk(sub.sublocations);
        });
      })(loc.sublocations);
    });
  }

  // 以前复制出来的临时图如果有残留，清掉。
  var cloneId = mapId + "-rykad";
  data.maps = data.maps.filter(function (m) { return m && m.id !== cloneId; });
  if (window.KORONUS_MAP_ENEMIES && window.KORONUS_MAP_ENEMIES.maps) {
    delete window.KORONUS_MAP_ENEMIES.maps[cloneId];
  }
  if (window.KORONUS_MAP_ENTRANCES && window.KORONUS_MAP_ENTRANCES.maps) {
    delete window.KORONUS_MAP_ENTRANCES.maps[cloneId];
  }

  var hidden = window.KORONUS_STORY_TREE_HIDDEN_MAPS || [];
  window.KORONUS_STORY_TREE_HIDDEN_MAPS = hidden.concat([mapId]);

  // 导航布局里清掉复制图，并让这张图排在仓库之后。
  function clean(items) {
    if (!Array.isArray(items)) return;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      if (!it) continue;
      if (it.type === "map" && String(it.mapId) === cloneId) {
        it.mapId = mapId;
        continue;
      }
      if (Array.isArray(it.maps)) {
        var seen = {};
        it.maps = it.maps.map(function (id) {
          return String(id) === cloneId ? mapId : id;
        }).filter(function (id) {
          if (seen[String(id)]) return false;
          seen[String(id)] = true;
          return true;
        });
      }
      if (Array.isArray(it.items)) clean(it.items);
    }
  }

  // 本地布局可能是在这张图还不存在时拖过的：把它固定放回「仓库」后面，
  // 而不是让补全逻辑扔到列表末尾或根级。
  function placeAfterWarehouse(items) {
    if (!Array.isArray(items)) return;
    var warehouse = "remaining-a557ff05fbe0";
    var target = null;
    (function find(list) {
      list.forEach(function (it) {
        if (!it) return;
        if (it.type === "folder" && Array.isArray(it.maps) && it.maps.indexOf(warehouse) >= 0) {
          target = it;
        }
        if (Array.isArray(it.items)) find(it.items);
      });
    })(items);
    if (!target) return;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      if (it && it.type === "map" && String(it.mapId) === mapId) items.splice(i, 1);
    }
    (function strip(list) {
      list.forEach(function (it) {
        if (!it) return;
        if (Array.isArray(it.maps)) {
          it.maps = it.maps.filter(function (id) { return String(id) !== mapId; });
        }
        if (Array.isArray(it.items)) strip(it.items);
      });
    })(items);
    var at = target.maps.indexOf(warehouse);
    target.maps.splice(at + 1, 0, mapId);
  }
  [window.KORONUS_NAV_LAYOUT_DEFAULT].forEach(function (layout) {
    if (!layout || !layout.parents) return;
    Object.keys(layout.parents).forEach(function (key) {
      var items = layout.parents[key] && layout.parents[key].items;
      clean(items);
      placeAfterWarehouse(items);
    });
  });
  try {
    var raw = localStorage.getItem("koronus.location-nav-layout-v1");
    if (raw) {
      var store = JSON.parse(raw);
      if (store && store.parents) {
        Object.keys(store.parents).forEach(function (key) {
          var items = store.parents[key] && store.parents[key].items;
          clean(items);
          placeAfterWarehouse(items);
        });
      }
      localStorage.setItem("koronus.location-nav-layout-v1", JSON.stringify(store));
    }
  } catch (err) { /* 忽略本地布局损坏 */ }
})();
