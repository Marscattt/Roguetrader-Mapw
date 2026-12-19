/* 科摩罗侧栏去重（2026-12-08）
 * 现象：裂隙文件夹里被写进了深坑、崩落区、解剖歌剧院四张图，
 * 这三张图同时又有各自的文件夹，于是列表里同一张图出现两次；
 * 黑曜王庭还在文件夹之外多挂了一条。
 * 以 assets/data/koronus-location-data.json 里 commorragh 的子地点定义为准，
 * 把各文件夹的 maps 复原成静态定义，并删掉文件夹之外重复的单图条目。
 * 用户自己的顺序和其它分组保持不动，只跑一次。
 */
(function () {
  var FLAG = "koronus:nav-dedup-version";
  var VERSION = "20261208-1";
  var KEY = "koronus.location-nav-layout-v1";
  try {
    if (localStorage.getItem(FLAG) === VERSION) return;
  } catch (e) {
    return;
  }

  var store = null;
  try {
    store = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    store = null;
  }
  if (!store || typeof store !== "object" || !store.parents) return;

  var data = window.KORONUS_LOCATION_DATA || {};
  var comm = (data.storyLocations || []).filter(function (loc) {
    return loc && loc.id === "commorragh";
  })[0];
  if (!comm) return;

  var want = {};
  (comm.sublocations || []).forEach(function (sub) {
    if (!sub || !sub.id) return;
    want["sub:" + sub.id] = Array.isArray(sub.mapIds) ? sub.mapIds.slice() : [];
  });

  ["story:commorragh", "system:commorragh"].forEach(function (key) {
    var parent = store.parents[key];
    if (!parent || !Array.isArray(parent.items)) return;

    // 先按静态定义复原各子文件夹，同时收集这些文件夹已经认领的地图。
    var owned = {};
    parent.items.forEach(function (item) {
      if (!item || item.type !== "folder") return;
      if (Array.isArray(want[item.id])) item.maps = want[item.id].slice();
      (item.maps || []).forEach(function (mapId) { owned[String(mapId)] = true; });
    });

    // 文件夹之外的单图条目，只要已经在某个文件夹里出现过，就是重复。
    parent.items = parent.items.filter(function (item) {
      if (!item || item.type !== "map") return true;
      var id = String(item.mapId);
      if (owned[id]) return false;
      owned[id] = true;
      return true;
    });
  });

  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (e) { /* 存储写不进就下次再试 */ }
  try {
    localStorage.setItem(FLAG, VERSION);
  } catch (e) { /* ignore */ }
})();
