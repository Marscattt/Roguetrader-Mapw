/* 一次性侧栏修复（2026-12-07）
 * 1) 虚空舰「序章」宿舍：删除一条重复条目时，旧的删除逻辑按 mapId 删光了
 *    同文件夹里的所有同 id 条目，导致两条宿舍一起消失。这里补回且只补一条，
 *    并清掉 mapId 的删除墓碑；用户自己改过的其它条目不动。
 * 2) 只在本地还没有这版修复记录时执行一次。
 */
(function () {
  var STORAGE = "koronus.location-nav-layout-v1";
  var FLAG = "koronus:nav-fix-version";
  var VERSION = "20261207-1";
  try {
    if (localStorage.getItem(FLAG) === VERSION) return;
  } catch (e) {
    return;
  }

  var store = null;
  try {
    store = JSON.parse(localStorage.getItem(STORAGE) || "{}");
  } catch (e) {
    store = null;
  }
  if (!store || typeof store !== "object" || !store.parents) return;

  var TARGET = "voidship-lord-captains-quarters";
  var ANCHOR = "voidship-navigators-sanctum";
  var changed = false;

  ["story:voidship", "system:voidship"].forEach(function (key) {
    var parent = store.parents[key];
    if (!parent || typeof parent !== "object") return;

    // 清掉“已删除”墓碑，否则渲染层不会把它补回来
    if (Array.isArray(parent.hidden)) {
      var hidden = parent.hidden.filter(function (id) { return String(id) !== TARGET; });
      if (hidden.length !== parent.hidden.length) {
        parent.hidden = hidden;
        changed = true;
      }
    }

    var prologue = (parent.items || []).find(function (item) {
      return item && item.type === "folder" && String(item.id) === "prologue";
    });
    if (!prologue) return;
    prologue.maps = Array.isArray(prologue.maps) ? prologue.maps : [];

    var hits = prologue.maps.filter(function (id) { return String(id) === TARGET; });
    if (!hits.length) {
      var anchor = prologue.maps.findIndex(function (id) { return String(id) === ANCHOR; });
      prologue.maps.splice(anchor >= 0 ? anchor + 1 : prologue.maps.length, 0, TARGET);
      changed = true;
    } else if (hits.length > 1) {
      // 已经有多条时只保留第一条
      var kept = false;
      prologue.maps = prologue.maps.filter(function (id) {
        if (String(id) !== TARGET) return true;
        if (kept) return false;
        kept = true;
        return true;
      });
      changed = true;
    }
  });

  if (changed) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(store));
    } catch (e) { /* 存储写不进就下次再试 */ }
  }
  try {
    localStorage.setItem(FLAG, VERSION);
  } catch (e) { /* ignore */ }
})();
