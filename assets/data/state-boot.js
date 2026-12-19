/* 数据库引导层：localStorage 只做缓存，真源在 tools/state_server.py 的 SQLite。
 *
 * 必须放在所有业务脚本之前：
 * 1. 同步拉 /api/state/all，把数据库里的键灌回 localStorage（服务端优先）；
 * 2. 数据库为空时，把当前 localStorage 里的本站键整批导入；
 * 3. 本地与数据库不一致的值，先整份备份到 koronus:db-conflicts 再覆盖；
 * 4. 之后劫持 setItem/removeItem，改动异步回写数据库（防抖 + 失败重试）。
 * 服务没开时静默退回纯 localStorage，页面功能不受影响。
 */
(function () {
  "use strict";

  if (location.search.indexOf("nodb") >= 0) return;

  var PORT = 8125;
  var PREFIXES = ["koronus", "rt-"];
  var DIRTY_KEY = "koronus:db-dirty";
  var rawSet = Storage.prototype.setItem;
  var rawRemove = Storage.prototype.removeItem;
  var rawGet = Storage.prototype.getItem;

  // localStorage 只有 5MB，数据库里一份剧情树就 500KB。把大键整份灌进
  // localStorage 会顶满配额，之后所有 setItem 都抛 QuotaExceededError，
  // 业务层大多 catch 掉，表现出来就是“编辑没保存”。大键改成内存镜像：
  // 读走内存，写直接进待发队列，落盘只认数据库。
  var BIG_LIMIT = 64 * 1024;
  var BIG_PREFIXES = [
    "koronus-story-tree-",
    "koronus.location-nav-layout-v1",
    "koronus-text-overrides-v1",
    "koronus:system-notes",
    "koronus-romance-"
  ];
  var memStore = Object.create(null);

  function isBigKey(key, value) {
    for (var i = 0; i < BIG_PREFIXES.length; i++) {
      if (key.indexOf(BIG_PREFIXES[i]) === 0) return true;
    }
    return typeof value === "string" && value.length > BIG_LIMIT;
  }

  var bases = [];
  var isLocalFile = location.protocol === "file:";
  var isLocalHost =
    location.hostname === "127.0.0.1" || location.hostname === "localhost" || location.hostname === "";
  if (location.protocol === "http:" || location.protocol === "https:") bases.push("");
  // 双击 index.html（file://）打开时也必须能找到本机数据库：以前这里把 file
  // 排除掉，导致所有大键只进内存、刷新就丢。8125 是网页版服务，1919 是桌面版。
  if (isLocalFile) {
    bases.push("http://127.0.0.1:" + PORT);
    bases.push("http://127.0.0.1:1919");
  } else if (isLocalHost) {
    bases.push("http://127.0.0.1:" + PORT);
  }

  function isOurs(key) {
    if (key === DIRTY_KEY || key.indexOf("koronus:db-conflicts") === 0) return false;
    for (var i = 0; i < PREFIXES.length; i++) {
      if (key.indexOf(PREFIXES[i]) === 0) return true;
    }
    return false;
  }

  function localKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && isOurs(key)) out.push(key);
      }
    } catch (error) {}
    for (var name in memStore) {
      if (out.indexOf(name) < 0) out.push(name);
    }
    return out;
  }

  // 配额满了先丢掉冲突快照/旧备份这些可再生的大件，再试一次。
  function dropStaleCopies(exceptKey) {
    try {
      var drop = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key === exceptKey) continue;
        if (key.indexOf("koronus:db-conflicts") === 0
          || key.indexOf(".bak-") >= 0
          || /-backup-\d{8}/.test(key)) drop.push(key);
      }
      for (var j = 0; j < drop.length; j++) rawRemove.call(localStorage, drop[j]);
    } catch (error) {}
  }

  function writeLocal(key, text) {
    try {
      rawSet.call(localStorage, key, text);
      return true;
    } catch (error) {
      dropStaleCopies(key);
      try {
        rawSet.call(localStorage, key, text);
        return true;
      } catch (again) {
        return false;
      }
    }
  }

  function syncRequest(method, path, body) {
    for (var i = 0; i < bases.length; i++) {
      try {
        var xhr = new XMLHttpRequest();
        xhr.open(method, bases[i] + path, false);
        if (body) xhr.setRequestHeader("Content-Type", "text/plain;charset=UTF-8");
        xhr.send(body || null);
        if (xhr.status >= 200 && xhr.status < 300) {
          return { base: bases[i], data: JSON.parse(xhr.responseText) };
        }
      } catch (error) {}
    }
    return null;
  }

  function parseObject(text) {
    try {
      var value = JSON.parse(text);
      return value && typeof value === "object" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function readDirty() {
    var value = rawGet.call(localStorage, DIRTY_KEY);
    var parsed = parseObject(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  }

  function writeDirty(map) {
    try {
      rawSet.call(localStorage, DIRTY_KEY, JSON.stringify(map));
    } catch (error) {}
  }

  function markDirty(key) {
    var map = readDirty();
    map[key] = Date.now();
    writeDirty(map);
  }

  function unmarkDirty(keys) {
    var map = readDirty();
    var changed = false;
    keys.forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        delete map[key];
        changed = true;
      }
    });
    if (changed) writeDirty(map);
  }

  function mergeShallow(server, local) {
    return Object.assign({}, server || {}, local || {});
  }

  function deepMerge(server, local) {
    if (Array.isArray(server) || Array.isArray(local)) return local;
    if (server && local && typeof server === "object" && typeof local === "object") {
      var out = {};
      Object.keys(server).forEach(function (key) { out[key] = server[key]; });
      Object.keys(local).forEach(function (key) { out[key] = deepMerge(server[key], local[key]); });
      return out;
    }
    return local;
  }

  // 合并规则：
  // - 本次页面里改过的键（dirty）本地优先，保证刚写的字刷新不丢；
  // - 没有 dirty 标记时，按“更长/更新时间更新”判断，避免旧缓存覆盖数据库里较新的内容。
  function mergeStateValue(key, localText, serverText, forceLocal) {
    var local = parseObject(localText);
    var server = parseObject(serverText);

    if (key === "koronus:system-notes" ||
        key === "koronus:map-title-notes" ||
        key === "koronus:text-overrides-v1") {
      if (!local) return serverText;
      if (!server) return localText;
      // 本次页面改过这个键，本地整份对象就是最新状态（删掉的备注也要跟着删）。
      if (forceLocal) return localText;
      // 没有本次改动标记时，数据库是唯一真相源。
      // exe 和网页版是两个 origin，各自的 localStorage 只是缓存；
      // 以前这里拿旧缓存和数据库比长度，结果打开 exe 就把网页版刚改的备注顶回去了。
      return serverText;
    }

    if (key === "koronus.location-nav-layout-v1") {
      if (!local) return serverText;
      if (!server) return localText;
      var nav = mergeShallow(server, local);
      nav.parents = {};
      Object.keys(server.parents || {}).forEach(function (p) {
        nav.parents[p] = server.parents[p];
      });
      Object.keys(local.parents || {}).forEach(function (p) {
        if (forceLocal) {
          nav.parents[p] = local.parents[p];
          return;
        }
        var localParent = local.parents[p] || {};
        var serverParent = server.parents[p] || {};
        var localTime = Number(localParent.updatedAt) || 0;
        var serverTime = Number(serverParent.updatedAt) || 0;
        if (localTime !== serverTime) {
          nav.parents[p] = localTime > serverTime ? localParent : serverParent;
        } else {
          var localSize = JSON.stringify(localParent).length;
          var serverSize = JSON.stringify(serverParent).length;
          nav.parents[p] = localSize >= serverSize ? localParent : serverParent;
        }
      });
      return JSON.stringify(nav);
    }

    if (key === "koronus-annotations-v1") {
      if (!local) return serverText;
      if (!server) return localText;
      var ann = mergeShallow(server, local);
      var markers = {};
      Object.keys(server.markers || {}).forEach(function (mapKey) {
        markers[mapKey] = (server.markers[mapKey] || []).slice();
      });
      Object.keys(local.markers || {}).forEach(function (mapKey) {
        var byId = {};
        (markers[mapKey] || []).forEach(function (marker) {
          if (marker && marker.id) byId[marker.id] = marker;
        });
        (local.markers[mapKey] || []).forEach(function (marker) {
          if (!marker || !marker.id) return;
          var existing = byId[marker.id];
          // 同一个标记按 updatedAt 取新，避免整份本地缓存里夹带的旧标记覆盖数据库里的新修正。
          if (!existing || !existing.updatedAt || !marker.updatedAt || marker.updatedAt >= existing.updatedAt) {
            byId[marker.id] = marker;
          }
        });
        markers[mapKey] = Object.keys(byId).map(function (id) { return byId[id]; });
      });
      ann.markers = markers;
      ann.notes = forceLocal ? mergeShallow(server.notes, local.notes) : (server.notes || {});
      return JSON.stringify(ann);
    }

    if (key === "koronus-annotation-edits-v1") {
      if (!local) return serverText;
      if (!server) return localText;
      if (!forceLocal) return serverText;
      var edits = mergeShallow(server, local);
      edits.arrows = mergeShallow(server.arrows, local.arrows);
      edits.hidden = mergeShallow(server.hidden, local.hidden);
      return JSON.stringify(edits);
    }

    if (key === "koronus-story-tree-edit-v1") {
      if (!local) return serverText;
      if (!server) return localText;
      if (!forceLocal) return serverText;
      return JSON.stringify(deepMerge(server, local));
    }

    if (forceLocal) return localText;
    return serverText;
  }

  var apiBase = null;
  var apiReady = false;
  var state = { ready: false, online: false, keys: 0, imported: 0 };

  // ---- 启动：水合 ----
  // 刚开机/杀软扫描时本地服务偶尔会晚一拍就绪，初始化同步请求最多连续试 3 次，
  // 避免只失败一次就把整页判成"数据库未连接"。
  var got = syncRequest("GET", "/api/state/all");
  for (var bootTry = 1; !got && bootTry < 3; bootTry += 1) {
    got = syncRequest("GET", "/api/state/all");
  }
  if (got && got.data && got.data.ok) {
    apiBase = got.base || "";
    apiReady = true;
    state.online = true;
    state.ready = true;
    var items = got.data.items || {};
    var names = Object.keys(items).filter(function (key) {
      // 冲突备份可能很大，不能灌进 localStorage（会撑爆 5MB 配额，反而导致正文写不进去）。
      return key.indexOf("koronus:db-conflicts") !== 0;
    });

    // 旧版本曾把数据库里的冲突备份也灌进浏览器；数据库已有同名的，直接删本地副本，腾出配额。
    try {
      var staleCopies = [];
      for (var li = 0; li < localStorage.length; li++) {
        var lk = localStorage.key(li);
        if (lk && lk.indexOf("koronus:db-conflicts-") === 0 && Object.prototype.hasOwnProperty.call(items, lk)) {
          staleCopies.push(lk);
        }
      }
      for (var si = 0; si < staleCopies.length; si++) rawRemove.call(localStorage, staleCopies[si]);
    } catch (error) {}

    if (!names.length) {
      // 空库：本地已有数据整批搬进数据库
      var seed = {};
      var keys = localKeys();
      for (var i = 0; i < keys.length; i++) {
        var seedValue = rawGet.call(localStorage, keys[i]);
        if (seedValue !== null) seed[keys[i]] = seedValue;
      }
      if (keys.length) {
        var sent = syncRequest("POST", "/api/state/import", JSON.stringify({ items: seed, mode: "merge" }));
        if (sent && sent.data && sent.data.ok) state.imported = keys.length;
      }
      state.keys = keys.length;
    } else {
      // 启动合并规则：有 dirty 标记的键是本次页面刚改过的，本地优先；
      // 没有 dirty 标记就一律以数据库为准，只抄不写，避免旧缓存反过来覆盖数据库。
      var conflicts = [];
      var pushItems = {};
      var pushDeletes = [];
      var dirty = readDirty();
      var cleanDirty = [];
      for (var j = 0; j < names.length; j++) {
        var key = names[j];
        if (isBigKey(key, items[key])) {
          // 大键不进 localStorage：先把旧副本读出来合并，再删掉腾配额。
          var localBig = null;
          try { localBig = rawGet.call(localStorage, key); } catch (error) {}
          if (localBig !== null) {
            var forceBig = Object.prototype.hasOwnProperty.call(dirty, key);
            var mergedBig = mergeStateValue(key, localBig, items[key], forceBig);
            memStore[key] = mergedBig;
            if (mergedBig !== items[key]) pushItems[key] = mergedBig;
            try { rawRemove.call(localStorage, key); } catch (error) {}
          } else {
            memStore[key] = items[key];
          }
          continue;
        }
        var local = rawGet.call(localStorage, key);
        var isDirty = Object.prototype.hasOwnProperty.call(dirty, key);
        if (local !== null && local !== items[key]) {
          if (key.indexOf("koronus:db-conflicts") === 0) continue;
          if (isDirty) {
            // 本次页面改过：本地是更新的那份，记一笔冲突再写回数据库。
            conflicts.push({ key: key, local: local, server: items[key], at: new Date().toISOString() });
            var merged = mergeStateValue(key, local, items[key], true);
            try {
              rawSet.call(localStorage, key, merged);
            } catch (error) {}
            pushItems[key] = merged;
          } else if (key === "koronus-annotations-v1") {
            // 没 dirty 不代表本地一定是旧缓存：旧版/离线页面可能写了只存在本机的标记。
            // 批注按 id 合并，只有本地确实带来新标记或更新版本时才回写数据库并留冲突备份。
            var mergedAnn = mergeStateValue(key, local, items[key], false);
            if (mergedAnn !== items[key]) {
              conflicts.push({ key: key, local: local, server: items[key], at: new Date().toISOString() });
              try {
                rawSet.call(localStorage, key, mergedAnn);
              } catch (error) {}
              pushItems[key] = mergedAnn;
            } else {
              try {
                rawSet.call(localStorage, key, items[key]);
              } catch (error) {}
            }
          } else {
            // 没改过：本地只是一份过期缓存，直接用数据库覆盖，不写回、不记冲突。
            try {
              rawSet.call(localStorage, key, items[key]);
            } catch (error) {}
          }
        } else if (local === null) {
          if (Object.prototype.hasOwnProperty.call(dirty, key)) {
            // 本地删除了这个键，且是本次页面删的：把删除同步到数据库。
            conflicts.push({ key: key, local: null, server: items[key], at: new Date().toISOString() });
            pushDeletes.push(key);
          } else {
            try {
              rawSet.call(localStorage, key, items[key]);
            } catch (error) {}
          }
        } else if (Object.prototype.hasOwnProperty.call(dirty, key)) {
          cleanDirty.push(key);
        }
      }
      if (conflicts.length) {
        var packed = JSON.stringify(conflicts.slice(-5));
        try {
          rawSet.call(localStorage, "koronus:db-conflicts", packed);
        } catch (error) {}
        // 备份立即进库；合并后的值也同步写回，保证下一步刷新能读到最新内容。
        var backupItems = { ["koronus:db-conflicts-" + Date.now()]: packed };
        syncRequest("POST", "/api/state", JSON.stringify({ items: backupItems }));
        var pushed = syncRequest(
          "POST",
          "/api/state",
          JSON.stringify({ items: pushItems, deletes: pushDeletes })
        );
        if (pushed) unmarkDirty(Object.keys(pushItems).concat(pushDeletes));
      }
      if (cleanDirty.length) unmarkDirty(cleanDirty);
      var extra = {};
      var current = localKeys();
      for (var k = 0; k < current.length; k++) {
        if (!(current[k] in items) && current[k].indexOf("koronus:db-conflicts") !== 0) {
          var extraValue = rawGet.call(localStorage, current[k]);
          if (extraValue !== null) extra[current[k]] = extraValue;
        }
      }
      if (Object.keys(extra).length) {
        syncRequest("POST", "/api/state", JSON.stringify({ items: extra }));
      }
      state.keys = names.length + Object.keys(extra).length;
    }
  }

  // ---- 写入：回写数据库 ----
  var pending = Object.create(null);
  var deleted = [];
  var timer = null;
  var sending = false;

  function schedule(delay) {
    if (timer) return;
    timer = setTimeout(function () {
      timer = null;
      flush();
    }, delay || 250);
  }

  function apiUrl(path) {
    return apiBase + path;
  }

  function flush() {
    if (!apiReady || sending) return;
    var items = pending;
    var keys = Object.keys(items);
    var dels = deleted;
    pending = Object.create(null);
    deleted = [];
    if (!keys.length && !dels.length) return;
    sending = true;
    var body = JSON.stringify({ items: items, deletes: dels });
    // 必须用同步 XHR：file:// 页面里浏览器会直接拦掉 fetch，表现就是
    // 「编辑看起来成功了，但数据库里一条都没有，刷新就还原」。
    var sent = syncRequest("POST", "/api/state", body);
    sending = false;
    if (sent && sent.data && sent.data.ok) {
      state.online = true;
      if (Object.keys(pending).length || deleted.length) schedule(400);
      return;
    }
    state.online = false;
    // 失败放回队列，等下一次改动或心跳重试
    for (var i = 0; i < keys.length; i++) {
      if (!(keys[i] in pending)) pending[keys[i]] = items[keys[i]];
    }
    deleted = dels.concat(deleted);
    setTimeout(function () {
      schedule(100);
    }, 2000);
  }

  if (true) {
    Storage.prototype.setItem = function (key, value) {
      var name = String(key);
      var text = String(value);
      if (this === window.localStorage && isBigKey(name, text)) {
        memStore[name] = text;
        if (isOurs(name)) {
          markDirty(name);
          if (apiReady) {
            pending[name] = text;
            schedule();
          } else {
            // 没有数据库的时候只放内存等于刷新就丢，必须尽力留在 localStorage。
            writeLocal(name, text);
          }
        }
        return;
      }
      rawSet.call(this, key, value);
      if (this === window.localStorage) {
        if (isOurs(name)) {
          markDirty(name);
          if (apiReady) {
            pending[name] = text;
            schedule();
          }
        }
      }
    };
    Storage.prototype.removeItem = function (key) {
      var name = String(key);
      if (this === window.localStorage && name in memStore) {
        delete memStore[name];
        if (isOurs(name)) {
          markDirty(name);
          if (apiReady) {
            delete pending[name];
            deleted.push(name);
            schedule();
          }
        }
        return;
      }
      rawRemove.call(this, key);
      if (this === window.localStorage) {
        if (isOurs(name)) {
          markDirty(name);
          if (apiReady) {
            delete pending[name];
            deleted.push(name);
            schedule();
          }
        }
      }
    };
    // 业务代码读大键时从内存镜像拿：刚删掉本地副本也不会读到 null。
    Storage.prototype.getItem = function (key) {
      var name = String(key);
      if (this === window.localStorage && name in memStore) return memStore[name];
      return rawGet.call(this, key);
    };
    window.addEventListener("pagehide", function () {
      if (!apiReady) return;
      var items = pending;
      var dels = deleted;
      var keys = Object.keys(items);
      if (!keys.length && !dels.length) return;
      var body = JSON.stringify({ items: items, deletes: dels });
      var sent = false;
      // 刷新/关页时用同步请求兜底，避免 250ms 防抖还没发出去就丢失。
      try {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", apiUrl("/api/state"), false);
        xhr.setRequestHeader("Content-Type", "text/plain;charset=UTF-8");
        xhr.send(body);
        sent = xhr.status >= 200 && xhr.status < 300;
      } catch (error) {}
      if (!sent && navigator.sendBeacon) {
        try {
          navigator.sendBeacon(apiUrl("/api/state"), new Blob([body], { type: "text/plain;charset=UTF-8" }));
        } catch (error) {}
      } else if (sent) {
        unmarkDirty(keys.concat(dels));
      }
      pending = Object.create(null);
      deleted = [];
    });
    // 每 20 秒保活一次，把离线期间积压的写回补上
    if (apiReady) {
      setInterval(function () {
        if (Object.keys(pending).length || deleted.length) flush();
      }, 20000);
    }
  }

  // 启动时服务没起来（或被占用）时，之后每 3 秒再探一次；
  // 一旦连上，把积压的改动补写进数据库，并撤掉"数据库未连接"提示。
  if (!apiReady) {
    var bootProbe = function () {
      if (apiReady) return;
      var probe = syncRequest("GET", "/api/state/all");
      if (!probe || !probe.data || !probe.data.ok) return;
      apiBase = probe.base || "";
      apiReady = true;
      state.ready = true;
      state.online = true;
      state.mode = "db";
      var offlineBar = document.getElementById("koronus-db-offline-bar");
      if (offlineBar) offlineBar.remove();
      for (var name in memStore) {
        if (isOurs(name)) pending[name] = memStore[name];
      }
      var dirtyNow = readDirty();
      for (var key in dirtyNow) {
        if (!isOurs(key) || pending[key] != null) continue;
        var value = memStore[key];
        if (value == null) {
          try { value = rawGet.call(localStorage, key); } catch (error) { value = null; }
        }
        if (value != null) pending[key] = value;
      }
      schedule(50);
    };
    setInterval(bootProbe, 3000);
  }

  // 有还没写进数据库的改动时，页面右下角挂一条提示，写回成功后自动消失。
  // 之前这些失败全是静默的，用户只会看到“刷新后顺序被还原”。
  function updatePendingBar() {
    if (window.top !== window) return;
    try {
      var el = document.getElementById("koronus-pending-bar");
      var count = Object.keys(pending).length + deleted.length;
      if (!count) {
        if (el) el.remove();
        return;
      }
      if (!document.body) return;
      if (!el) {
        el = document.createElement("div");
        el.id = "koronus-pending-bar";
        el.style.cssText =
          "position:fixed;right:14px;bottom:14px;z-index:2147483647;" +
          "padding:7px 12px;border-radius:8px;background:#3a2a17;color:#ffe8c6;" +
          "font:12px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);cursor:pointer";
        el.title = "点击立即重试写库";
        el.onclick = function () { flush(); };
        document.body.appendChild(el);
      }
      el.textContent = "有 " + count + " 项改动还没写进数据库，正在重试…";
    } catch (error) {}
  }
  setInterval(updatePendingBar, 1000);

  state.pending = function () {
    return Object.keys(pending).length + deleted.length;
  };
  state.flush = flush;
  state.reload = function () {
    location.reload();
  };
  state.mode = state.ready ? "db" : (isLocalFile ? "local" : "offline");
  window.KoronusDB = state;

  // 网页版分发（解压后双击 index.html）本来就没有数据库，属于正常模式；
  // 放到网上的静态页也没有本地库。只有本机页面才提示"数据库没连上"，
  // 免得玩家以为文件损坏。
  if (!state.ready && window.top === window && !isLocalFile && isLocalHost) {
    window.addEventListener("DOMContentLoaded", function () {
      try {
        var bar = document.createElement("div");
        bar.id = "koronus-db-offline-bar";
        bar.textContent = "本地数据库未连接：这次的修改只会保存在当前浏览器缓存里，换浏览器或清缓存前请先在页面里导出备份";
        bar.title = "点击隐藏";
        bar.style.cssText =
          "position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:2147483647;" +
          "max-width:90vw;padding:9px 14px;border:1px solid #a55252;border-radius:8px;" +
          "background:#3a1717;color:#ffe8d6;font:12px/1.6 system-ui,sans-serif;" +
          "box-shadow:0 6px 24px rgba(0,0,0,.45);cursor:pointer";
        bar.onclick = function () {
          bar.remove();
        };
        document.body.appendChild(bar);
      } catch (error) {}
    });
  }

  if (location.search.indexOf("dbdebug") >= 0) {
    console.log("[KoronusDB]", state, "apiBase=", apiBase);
  }
})();
