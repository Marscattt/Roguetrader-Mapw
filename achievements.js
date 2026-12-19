(function () {
  "use strict";

  var DATA = window.RT_ACHIEVEMENTS || { items: [], total: 0 };
  var ITEMS = DATA.items || [];
  var PINS = (window.KORONUS_ACHIEVEMENT_PINS && window.KORONUS_ACHIEVEMENT_PINS.entries) || [];
  // 成就卡上的“跳到星系”入口：只在大地图上定位并选中星系，不进入星系内部。
  // 用 hash（#system=<id>）而不是 ?system=，因为 ?system= 会直接打开星系内部星图。
  var SYSTEM_JUMPS = {
    70: { id: "odaenathus-xi-sys21", label: "定位奥登纳图斯", title: "在星域大地图上定位奥登纳图斯十一号星（不进入星系内部）" }
  };
  function systemJumpHref(num, jump) {
    return "index.html?back=" + encodeURIComponent("achievements.html?ach=" + num) +
      "#system=" + encodeURIComponent(jump.id);
  }
  function pinsOf(num) {
    return PINS.filter(function (pin) { return pin && Number(pin.num) === Number(num); });
  }
  // 从成就卡跳地图：地图 id / 系统 id 都可能，node 有值就选中那个奖杯点位；
  // back 让地图页的“返回”回到当前成就（?ach=NN 继续高亮）。
  function pinHref(pin, num) {
    var query = (pin.kind === "system" ? "system=" : "map=") + encodeURIComponent(pin.map);
    if (pin.node) query += "&node=" + encodeURIComponent(pin.node);
    query += "&back=" + encodeURIComponent("achievements.html?ach=" + num);
    return "index.html?" + query;
  }
  // 从成就卡跳到地图时记下来源地址，地图页返回时可直接 history.back() 复用缓存页，不再重新加载。
  var MAP_NAV_MARK = "rt-ach-to-map";
  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest("a.ach-pin-link, a.siren-jump, a.ach-sys-jump") : null;
    if (!link || ev.defaultPrevented) return;
    try {
      sessionStorage.setItem(MAP_NAV_MARK, JSON.stringify({
        from: location.href,
        to: link.href
      }));
    } catch (err) { /* 忽略隐私模式限制 */ }
  });
  // 从地图奖杯深链进来时高亮的那一条（?ach=33）。
  var FOCUS_NUM = parseInt(new URLSearchParams(location.search).get("ach"), 10) || 0;
  var SCAN = window.RT_SCAN_WORLDS || { total: 0, areas: [] };
  var MISSING = window.RT_ACHIEVEMENT_MISSING || { systems: {}, optionalLocations: [] };
  var SIREN = window.RT_ACHIEVEMENT_SIRENICAL || null;
  var SRCNOTES = window.RT_ACHIEVEMENT_SOURCE_NOTES || {};
  // 每条成就一个用户自写备注：localStorage 键自动随状态库同步，不再用内置攻略文案。
  var NOTES_KEY = "rt-achievement-notes";
  function readNotes() {
    var raw = null;
    try { raw = localStorage.getItem(NOTES_KEY); } catch (err) {}
    var notes = {};
    try { notes = JSON.parse(raw) || {}; } catch (err) { notes = {}; }
    if (!notes || typeof notes !== "object") notes = {};
    // 随包发布的种子（custom-texts.js）：只有本地还没这份自定义文本时才灌进来。
    if (raw === null) {
      var seedRaw = "";
      try {
        seedRaw = (window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS[NOTES_KEY]) || "";
        if (seedRaw) {
          var seed = JSON.parse(seedRaw);
          if (seed && typeof seed === "object") {
            Object.keys(seed).forEach(function (k) {
              if (typeof seed[k] === "string" && !Object.prototype.hasOwnProperty.call(notes, k)) notes[k] = seed[k];
            });
          }
          localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        }
      } catch (err) {}
    }
    return notes;
  }
  function saveNote(guid, text) {
    var notes = readNotes();
    if (text.trim()) notes[guid] = text;
    else delete notes[guid];
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch (err) {}
  }
  var API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  var apiBase = null;

  var state = {
    loaded: false,
    unlocked: new Map(),
    runUnlocked: new Map(),
    runKnown: true,
    flags: new Map(),
    scannedPairs: new Set(),
    visitedAreas: new Set(),
    visitSystems: [],
    systemsToVisit: [],
    status: "all",
    group: "all",
    q: "",
    saveName: "",
    hero: "",
    rank: 0,
    chapter: 0
  };

  var STATUS = [
    ["all", "全部"],
    ["on", "本档已解锁"],
    ["off", "本档未解锁"],
    ["acc", "账号已解锁"]
  ];

  var grid = document.getElementById("achGrid");
  var summary = document.getElementById("achSummary");
  var statusNav = document.getElementById("achStatusNav");
  var groupNav = document.getElementById("achGroupNav");
  var progressFill = document.getElementById("achProgressFill");
  var progressText = document.getElementById("achProgressText");
  var saveMeta = document.getElementById("achSaveMeta");
  var searchInput = document.getElementById("achSearch");
  var openBtn = document.getElementById("achOpenSave");
  var drop = document.getElementById("achDrop");
  var scanPanel = document.getElementById("scanPanel");
  var scanMask = document.getElementById("scanMask");
  var scanBody = document.getElementById("scanBody");
  var scanSub = document.getElementById("scanSub");
  var scanTitle = document.getElementById("scanTitle");
  var scanClose = document.getElementById("scanClose");

  /* ---------- 战功至伟：已扫描星球 ---------- */
  function scanStats() {
    var total = SCAN.total || 0;
    var hit = 0;
    (SCAN.areas || []).forEach(function (area) {
      (area.planets || []).forEach(function (p) {
        if (state.scannedPairs.has(area.id + "|" + p.guid)) hit += 1;
      });
    });
    return { total: total, hit: hit, missing: total - hit };
  }

  function scanAchievement(num) {
    for (var i = 0; i < ITEMS.length; i += 1) {
      if (ITEMS[i].num === Number(num)) return ITEMS[i];
    }
    return null;
  }

  function lowerList(list) {
    return (Array.isArray(list) ? list : []).map(function (x) {
      return String(x == null ? "" : x).toLowerCase();
    }).filter(Boolean);
  }

  function missingRow(name, jumpText, href, title) {
    var row = document.createElement("button");
    row.type = "button";
    row.className = "scan-row";
    var nm = document.createElement("span");
    nm.className = "scan-row-name";
    nm.textContent = name || "未知";
    var jump = document.createElement("span");
    jump.className = "scan-row-jump";
    jump.textContent = jumpText || "地图 ›";
    row.appendChild(nm);
    row.appendChild(jump);
    if (href) {
      if (title) row.title = title;
      row.addEventListener("click", function () { location.href = href; });
    } else {
      row.disabled = true;
    }
    return row;
  }

  function missingGroup(title, countText, rows, emptyText) {
    var group = document.createElement("section");
    group.className = "scan-group";
    var head = document.createElement("div");
    head.className = "scan-group-head";
    var name = document.createElement("span");
    name.textContent = title;
    var em = document.createElement("em");
    em.textContent = countText;
    head.appendChild(name);
    head.appendChild(em);
    group.appendChild(head);
    if (!rows || !rows.length) {
      var empty = document.createElement("p");
      empty.className = "scan-empty";
      empty.textContent = emptyText || "这里已经没有缺失项了。";
      group.appendChild(empty);
    } else {
      rows.forEach(function (row) { group.appendChild(row); });
    }
    return group;
  }

  function scanPanelBody(it, num) {
    var st = scanStats();
    if (!state.loaded) {
      scanSub.textContent = "先读入游戏存档";
      scanBody.innerHTML = '<p class="scan-empty">拖一个游戏存档进来，或点右上角「读取存档」。</p>';
      return;
    }

    /* 30 厥功至伟：已扫描星球 */
    if (num === 30) {
      scanSub.textContent = "已扫 " + st.hit + " / " + st.total + " 颗，还差 " + st.missing + " 颗";
      var frag = document.createDocumentFragment();
      var any = false;
      (SCAN.areas || []).forEach(function (area) {
        var miss = (area.planets || []).filter(function (p) {
          return !state.scannedPairs.has(area.id + "|" + p.guid);
        });
        if (!miss.length) return;
        any = true;

        var group = document.createElement("section");
        group.className = "scan-group";
        var head = document.createElement("div");
        head.className = "scan-group-head";
        head.innerHTML = "<span>" + esc(area.systemName) + "</span><em>缺 " + miss.length + " / 共 " + (area.planets || []).length + "</em>";
        group.appendChild(head);

        miss.forEach(function (p) {
          var href = "";
          if (area.systemId) {
            href = "index.html?system=" + encodeURIComponent(area.systemId);
            if (p.nodeId) href += "&node=" + encodeURIComponent(p.nodeId);
          }
          group.appendChild(missingRow(p.name || "未知星球", "地图 ›", href,
            area.systemId ? ("在地图上定位：" + area.systemName) : ""));
        });
        frag.appendChild(group);
      });
      scanBody.innerHTML = "";
      if (!any) {
        var done = document.createElement("p");
        done.className = "scan-empty";
        done.textContent = "这个存档里已经没有未扫描的星球了。";
        scanBody.appendChild(done);
      } else {
        scanBody.appendChild(frag);
      }
      return;
    }

    /* 29 千山万水：待访问星系 - 已访问星系 */
    if (num === 29) {
      var all = lowerList(state.systemsToVisit);
      var visSet = new Set(lowerList(state.visitSystems));
      var missing = [];
      var hit = 0;
      all.forEach(function (guid) {
        if (visSet.has(guid)) hit += 1;
        else missing.push(guid);
      });
      if (!all.length) {
        scanSub.textContent = "存档里还没有待访问星系记录";
        scanBody.innerHTML = '<p class="scan-empty">这份存档尚未生成「千山万水」的星系追踪（通常进入一次星图后才会记录）。</p>';
        return;
      }
      scanSub.textContent = "已访问 " + hit + " / " + all.length + " 个星系，还差 " + missing.length + " 个";
      var rows = missing.map(function (guid) {
        var info = (MISSING.systems || {})[guid] || {};
        var nm = (info.name && info.name.zh) || ("未知星系（" + guid.slice(0, 8) + "）");
        var href = info.id ? ("index.html?system=" + encodeURIComponent(info.id) +
          "&back=" + encodeURIComponent("achievements.html?ach=29")) : "";
        return missingRow(nm, "星系 ›", href, info.id ? ("在地图上打开星系：" + nm) : "");
      }).sort(function (a, b) {
        return String(a.textContent || "").localeCompare(String(b.textContent || ""), "zh-Hans-CN");
      });
      scanBody.innerHTML = "";
      scanBody.appendChild(missingGroup("尚未进入的星系", "缺 " + missing.length + " / 共 " + all.length, rows,
        "这份存档已经走遍全部本体星系了。"));
      return;
    }

    /* 34 好奇无罪 / 35 探索到底：18 处可选探索点 */
    if (num === 34 || num === 35) {
      var areasVisited = state.visitedAreas || new Set();
      var locs = MISSING.optionalLocations || [];
      var locMissing = [];
      var locHit = 0;
      locs.forEach(function (loc) {
        var guid = String(loc.areaGuid || "").toLowerCase();
        if (guid && areasVisited.has(guid)) locHit += 1;
        else locMissing.push(loc);
      });
      if (!locs.length) {
        scanSub.textContent = "缺少可选地点数据";
        scanBody.innerHTML = '<p class="scan-empty">缺少 assets/data/achievement-missing.js，暂无法显示可选地点清单。</p>';
        return;
      }
      if (num === 34) {
        var need = Math.max(0, 8 - locHit);
        scanSub.textContent = "已进入 " + locHit + " / " + locs.length + " 处，还差 " + locMissing.length +
          " 处未去" + (need > 0 ? ("；再进入 " + need + " 处即可解锁") : "；已达到 8 处解锁条件");
      } else {
        scanSub.textContent = "已进入 " + locHit + " / " + locs.length + " 处，还差 " + locMissing.length + " 处";
      }
      var locRows = locMissing.map(function (loc) {
        var href = "";
        if (loc.map) {
          href = "index.html?map=" + encodeURIComponent(loc.map);
          if (loc.node) href += "&node=" + encodeURIComponent(loc.node);
          href += "&back=" + encodeURIComponent("achievements.html?ach=" + num);
        }
        var title = (loc.place || (loc.name && loc.name.zh) || loc.map);
        return missingRow(title, "地图 ›", href, "在地图上查看：" + title);
      });
      scanBody.innerHTML = "";
      scanBody.appendChild(missingGroup("尚未进入的可选地点", "缺 " + locMissing.length + " / 共 " + locs.length, locRows,
        "这个存档已经走完全部 " + locs.length + " 处可选地点了。"));
      return;
    }
  }

  function openScanPanel(num) {
    if (!scanPanel) return;
    num = Number(num) || 30;
    var it = scanAchievement(num);
    if (scanTitle) scanTitle.textContent = it ? it.name : "清单";
    scanPanelBody(it, num);
    scanPanel.hidden = false;
    scanMask.hidden = false;
    requestAnimationFrame(function () {
      scanPanel.classList.add("open");
      scanMask.classList.add("open");
    });
  }

  function closeScanPanel() {
    if (!scanPanel) return;
    scanPanel.classList.remove("open");
    scanMask.classList.remove("open");
    setTimeout(function () {
      scanPanel.hidden = true;
      scanMask.hidden = true;
    }, 180);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  if (scanClose) scanClose.addEventListener("click", closeScanPanel);
  if (scanMask) scanMask.addEventListener("click", closeScanPanel);

  var leavingAchievements = false;
  function exitAchievements() {
    if (leavingAchievements) return;
    leavingAchievements = true;
    var target = "index.html";
    if (window.KoronusPageTransition && typeof window.KoronusPageTransition.leave === "function") {
      window.KoronusPageTransition.leave(target, "back");
    } else {
      window.location.assign(target);
    }
  }
  function closeAchievementOverlay() {
    if (scanPanel && !scanPanel.hidden) {
      closeScanPanel();
      return true;
    }
    if (sirenPanel && !sirenPanel.hidden) {
      closeSirenPanel();
      return true;
    }
    if (window.RT_SAVE_MANAGER && typeof window.RT_SAVE_MANAGER.isOpen === "function" &&
      window.RT_SAVE_MANAGER.isOpen()) {
      window.RT_SAVE_MANAGER.close();
      return true;
    }
    return false;
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (closeAchievementOverlay()) {
      e.preventDefault();
      return;
    }
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) {
      if (typeof t.blur === "function") t.blur();
      return;
    }
    exitAchievements();
  });
  document.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    e.preventDefault();
    if (closeAchievementOverlay()) return;
    exitAchievements();
  });

  /* ---------- 铁齿铜牙：18 处对话计数点 ---------- */
  var sirenPanel = document.getElementById("sirenPanel");
  var sirenMask = document.getElementById("sirenMask");
  var sirenBody = document.getElementById("sirenBody");
  var sirenSub = document.getElementById("sirenSub");
  var sirenTitle = document.getElementById("sirenTitle");
  var sirenClose = document.getElementById("sirenClose");

  function sirenMapHref(mid) {
    return "index.html?map=" + encodeURIComponent(mid) +
      "&back=" + encodeURIComponent("achievements.html?ach=" + ((SIREN && SIREN.num) || 37));
  }

  function sirenCount() {
    if (!SIREN || !state.loaded) return null;
    var has = state.flags.has(SIREN.flag);
    if (!has) return { present: false, cur: 0, target: SIREN.target };
    return { present: true, cur: state.flags.get(SIREN.flag) || 0, target: SIREN.target };
  }

  function sirenDialogHtml(dg) {
    var box = document.createElement("section");
    box.className = "siren-group";
    var head = document.createElement("div");
    head.className = "siren-dg-head";
    var title = document.createElement("span");
    title.textContent = dg.title || dg.id;
    var meta = document.createElement("em");
    meta.textContent = (dg.mapName || dg.map) + " · " + (dg.points || []).length + " 处";
    head.appendChild(title);
    head.appendChild(meta);
    box.appendChild(head);

    var where = document.createElement("p");
    where.className = "siren-dg-where";
    where.textContent = dg.where || "";
    box.appendChild(where);

    if (dg.how) {
      var how = document.createElement("p");
      how.className = "siren-dg-how";
      how.textContent = dg.how;
      box.appendChild(how);
    }

    (dg.points || []).forEach(function (pt) {
      var card = document.createElement("article");
      card.className = "siren-point";

      var row = document.createElement("div");
      row.className = "siren-point-head";
      var no = document.createElement("i");
      no.className = "siren-point-no";
      no.textContent = String(pt.no);
      var anc = document.createElement("b");
      anc.textContent = pt.anchor || ("对话 " + pt.cue);
      var jump = document.createElement("a");
      jump.className = "siren-jump";
      jump.href = sirenMapHref(dg.map);
      jump.textContent = "地图 ›";
      jump.title = "在地图上查看该点位：" + (dg.mapName || dg.map);
      row.appendChild(no);
      row.appendChild(anc);
      row.appendChild(jump);
      card.appendChild(row);

      var cRow = document.createElement("p");
      cRow.className = "siren-row choice";
      var cLab = document.createElement("b");
      cLab.textContent = "你的选择";
      var cTxt = document.createElement("span");
      cTxt.textContent = pt.choice || "—";
      cRow.appendChild(cLab);
      cRow.appendChild(cTxt);
      card.appendChild(cRow);

      var rRow = document.createElement("p");
      rRow.className = "siren-row reply";
      var rLab = document.createElement("b");
      rLab.textContent = "对方回应";
      var rTxt = document.createElement("span");
      rTxt.textContent = pt.reply || "—";
      rRow.appendChild(rLab);
      rRow.appendChild(rTxt);
      card.appendChild(rRow);

      box.appendChild(card);
    });
    return box;
  }

  function openSirenPanel() {
    if (!sirenPanel) return;
    if (!SIREN || !SIREN.dialogs) {
      if (sirenTitle) sirenTitle.textContent = "铁齿铜牙";
      if (sirenSub) sirenSub.textContent = "对话点位数据未加载";
      if (sirenBody) sirenBody.innerHTML = '<p class="scan-empty">缺少 assets/data/achievement-sirenical.js，暂无法显示 18 处对话点。</p>';
    } else {
      if (sirenTitle) sirenTitle.textContent = "铁齿铜牙 · 18 处对话计数点";
      var st = sirenCount();
      if (sirenSub) {
        sirenSub.textContent = st
          ? (st.present
            ? "本档已计 " + Math.min(st.cur, SIREN.target) + " / " + SIREN.target + " 处（实际累计 " + st.cur + " 处，共 18 处点位）"
            : "本档还没记录这个计数（0 / " + SIREN.target + "，共 18 处点位）")
          : "达成需 " + SIREN.target + " 处；共 18 处计数点，未读档只显示点位";
      }
      if (sirenBody) {
        sirenBody.innerHTML = "";
        var intro = document.createElement("p");
        intro.className = "siren-intro";
        // 条件描述优先用“自定义文本”里的备注（可在卡片备注框里改），没写过才回退内置文字。
        intro.textContent = (SIREN.guid && readNotes()[SIREN.guid]) || SIREN.cond || "";
        sirenBody.appendChild(intro);
        var frag = document.createDocumentFragment();
        (SIREN.dialogs || []).forEach(function (dg) {
          frag.appendChild(sirenDialogHtml(dg));
        });
        sirenBody.appendChild(frag);
      }
    }
    sirenPanel.hidden = false;
    if (sirenMask) sirenMask.hidden = false;
    requestAnimationFrame(function () {
      sirenPanel.classList.add("open");
      if (sirenMask) sirenMask.classList.add("open");
    });
  }

  function closeSirenPanel() {
    if (!sirenPanel) return;
    sirenPanel.classList.remove("open");
    if (sirenMask) sirenMask.classList.remove("open");
    setTimeout(function () {
      sirenPanel.hidden = true;
      if (sirenMask) sirenMask.hidden = true;
    }, 180);
  }

  if (sirenClose) sirenClose.addEventListener("click", closeSirenPanel);
  if (sirenMask) sirenMask.addEventListener("click", closeSirenPanel);

  function toast(text, isErr) {
    var el = document.querySelector(".ach-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "ach-toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.className = "ach-toast" + (isErr ? " err" : "");
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.remove(); }, 3600);
  }

  function groups() {
    var map = new Map();
    ITEMS.forEach(function (it) {
      if (!map.has(it.group)) map.set(it.group, { total: 0, on: 0 });
      var g = map.get(it.group);
      g.total += 1;
      if (state.runUnlocked.get(it.guid)) g.on += 1;
    });
    return map;
  }

  function unlockedCount() {
    var n = 0;
    ITEMS.forEach(function (it) { if (state.unlocked.get(it.guid)) n += 1; });
    return n;
  }

  function runCount() {
    var n = 0;
    ITEMS.forEach(function (it) { if (state.runUnlocked.get(it.guid)) n += 1; });
    return n;
  }

  function renderNav() {
    statusNav.innerHTML = "";
    STATUS.forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.status = pair[0];
      if (state.status === pair[0]) b.classList.add("active");
      var label = document.createElement("span");
      label.textContent = pair[1];
      label.style.color = "inherit";
      label.style.fontSize = "inherit";
      b.appendChild(label);
      var count = document.createElement("span");
      count.textContent = state.loaded
        ? (pair[0] === "on" ? runCount()
          : pair[0] === "off" ? ITEMS.length - runCount()
          : pair[0] === "acc" ? unlockedCount()
          : ITEMS.length)
        : (pair[0] === "all" ? ITEMS.length : "");
      b.appendChild(count);
      b.addEventListener("click", function () { state.status = pair[0]; renderNav(); render(); });
      statusNav.appendChild(b);
    });

    groupNav.innerHTML = "";
    var all = document.createElement("button");
    all.type = "button";
    if (state.group === "all") all.classList.add("active");
    var t = document.createElement("span");
    t.textContent = "全部分组";
    t.style.color = "inherit";
    all.appendChild(t);
    var c = document.createElement("span");
    c.textContent = state.loaded ? runCount() + "/" + ITEMS.length : ITEMS.length;
    all.appendChild(c);
    all.addEventListener("click", function () { state.group = "all"; renderNav(); render(); });
    groupNav.appendChild(all);

    groups().forEach(function (v, name) {
      var b = document.createElement("button");
      b.type = "button";
      if (state.group === name) b.classList.add("active");
      var s = document.createElement("span");
      s.textContent = name;
      s.style.color = "inherit";
      s.style.fontSize = "inherit";
      b.appendChild(s);
      var n = document.createElement("span");
      n.textContent = state.loaded ? v.on + "/" + v.total : String(v.total);
      b.appendChild(n);
      b.addEventListener("click", function () { state.group = name; renderNav(); render(); });
      groupNav.appendChild(b);
    });
  }

  function matches(it) {
    var runOn = !!state.runUnlocked.get(it.guid);
    var accOn = !!state.unlocked.get(it.guid);
    if (state.status === "on" && !runOn) return false;
    if (state.status === "off" && runOn) return false;
    if (state.status === "acc" && !accOn) return false;
    if (state.group !== "all" && it.group !== state.group) return false;
    if (state.q) {
      var hay = (it.name + " " + (it.nameEn || "") + " " + it.cond + " " + it.desc + " " + it.api).toLowerCase();
      if (hay.indexOf(state.q) === -1) return false;
    }
    return true;
  }

  function dlcTagOf(it) {
    var hit = /^(?:DLC|dlc)\s*(\d+)/.exec(String(it.group || ""));
    return hit ? "DLC" + hit[1] : "";
  }

  function iconBlock(it, on) {
    var col = document.createElement("div");
    col.className = "ach-icon-col";
    var wrap = document.createElement("div");
    wrap.className = "ach-icon";
    var img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "";
    img.src = state.loaded && on ? it.icon : it.iconOff;
    img.addEventListener("error", function () { wrap.classList.add("broken"); });
    var fb = document.createElement("span");
    fb.className = "ach-fallback";
    fb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/><path d="M12 14v3M9 21h6M10 17h4"/></svg>';
    wrap.appendChild(img);
    wrap.appendChild(fb);
    col.appendChild(wrap);
    var dlc = dlcTagOf(it);
    if (dlc) {
      var tag = document.createElement("span");
      tag.className = "ach-dlc-tag";
      tag.textContent = dlc;
      tag.title = it.group || dlc;
      col.appendChild(tag);
    }
    return col;
  }

  function appendNote(body, text, cls, noteTitle) {
    if (!text) return;
    var wrap = document.createElement("div");
    wrap.className = "ach-note-row";
    var note = document.createElement("div");
    note.className = cls;
    note.textContent = text;
    note.title = noteTitle || text;
    wrap.appendChild(note);
    body.appendChild(wrap);

    requestAnimationFrame(function () {
      var overflow = note.scrollHeight - note.clientHeight > 4;
      if (!overflow) return;
      var toggle = document.createElement("span");
      toggle.className = "note-toggle";
      toggle.textContent = "展开";
      wrap.appendChild(toggle);
      wrap.classList.add("can-expand");
      wrap.addEventListener("click", function () {
        var expanded = wrap.classList.toggle("expanded");
        note.classList.toggle("expanded", expanded);
        toggle.textContent = expanded ? "收起" : "展开";
      });
    });
  }

  function appendCustomNote(body, it) {
    var wrap = document.createElement("div");
    wrap.className = "ach-note-row ach-custom-note";
    var area = document.createElement("textarea");
    area.className = "ach-custom-input";
    area.rows = 2;
    area.placeholder = "写点自己的备注…";
    area.value = readNotes()[it.guid] || "";
    var autosize = function () {
      area.style.height = "auto";
      area.style.height = Math.max(area.scrollHeight, 34) + "px";
    };
    area.addEventListener("input", function () {
      saveNote(it.guid, area.value);
      autosize();
    });
    wrap.appendChild(area);
    body.appendChild(wrap);
    requestAnimationFrame(autosize);
    // 字体 / 布局稳定后再量一次，避免长备注（如预置的条件说明）只露出半截还带滚动条。
    setTimeout(autosize, 80);
  }

  function progressState(p) {
    var present = false;
    var cur = 0;
    if (!p) return { cur: 0, present: false };
    if (p.kind === "visitAll") {
      var all = lowerList(state.systemsToVisit);
      if (!all.length) return { cur: 0, present: false, target: p.target || 40 };
      var need = new Set(all);
      var hit = 0;
      lowerList(state.visitSystems).forEach(function (id) {
        if (need.has(id)) hit++;
      });
      return { cur: hit, present: true, target: all.length };
    }
    if (p.parts && p.parts.length) {
      p.parts.forEach(function (part) {
        var has = state.flags.has(part.flag);
        if (has) present = true;
        var v = has ? state.flags.get(part.flag) : 0;
        cur += Math.min(Math.max(v || 0, 0), part.target || 1);
      });
      return { cur: cur, present: present };
    }
    present = state.flags.has(p.flag);
    cur = present ? (state.flags.get(p.flag) || 0) : 0;
    return { cur: cur, present: present };
  }

  function card(it) {
    var runOn = !!state.runUnlocked.get(it.guid);
    var accOn = !!state.unlocked.get(it.guid);
    var el = document.createElement("article");
    el.className = "ach-card" + (runOn ? " unlocked" : (accOn ? " account-only" : ""));
    el.dataset.num = String(it.num);
    if (it.num === FOCUS_NUM) el.classList.add("is-target");

    el.appendChild(iconBlock(it, runOn));

    var body = document.createElement("div");
    body.className = "ach-body";

    var row = document.createElement("div");
    row.className = "ach-title-row";
    var name = document.createElement("div");
    name.className = "ach-name";
    name.textContent = it.name;
    name.title = it.name + (it.desc ? "\n" + it.desc : "");
    row.appendChild(name);
    var num = document.createElement("div");
    num.className = "ach-num";
    num.textContent = it.num < 999 ? String(it.num).padStart(2, "0") : "";
    row.appendChild(num);
    body.appendChild(row);

    el.title = it.name + (it.desc ? "\n" + it.desc : "");

    var desc = document.createElement("div");
    desc.className = "ach-desc";
    desc.textContent = it.desc || "";
    desc.title = it.desc || "";
    if (it.desc) body.appendChild(desc);
    appendCustomNote(body, it);

    var pinList = pinsOf(it.num);
    if (pinList.length) {
      var pinRow = document.createElement("div");
      pinRow.className = "ach-pin-row";
      var pinLabel = document.createElement("span");
      pinLabel.className = "ach-pin-label";
      pinLabel.textContent = "点位";
      pinRow.appendChild(pinLabel);
      var seenPin = {};
      var shownPins = 0;
      var hiddenPins = 0;
      var pinRank = function (pin) {
        if (pin.node) return 2;
        if (Number.isFinite(Number(pin.x)) && Number.isFinite(Number(pin.y))) return 1;
        return 0;
      };
      pinList.slice().sort(function (a, b) { return pinRank(b) - pinRank(a); }).forEach(function (pin) {
        // 同名同地的重复点位只留一枚；多版本地图名字相同但地点不同则都保留。
        var text = pin.mapName || pin.place || "地图";
        if (pin.anchor) text += " · " + pin.anchor;
        var dedupeKey = text + "|" + (pin.place || "") + "|" + (pin.anchor || "");
        if (seenPin[dedupeKey]) return;
        seenPin[dedupeKey] = true;
        // 34/35 这类 18 张可选图全挂同一成就，最多列 4 个，其余收成“+N”，
        // 否则卡片会被地点名撑成十几行。
        if (shownPins >= 4) { hiddenPins += 1; return; }
        shownPins += 1;
        var link = document.createElement("a");
        link.className = "ach-pin-link";
        link.href = pinHref(pin, it.num);
        link.textContent = text;
        link.title = "在地图上查看：" + (pin.place || "地图")
          + (pin.anchor ? " · " + pin.anchor : "")
          + (pin.node ? "（已选中该点位）"
            : (Number.isFinite(Number(pin.x)) && Number.isFinite(Number(pin.y)) ? "（已定位到点位）" : "（本图成就托盘）"));
        pinRow.appendChild(link);
      });
      if (hiddenPins > 0) {
        var more = document.createElement("span");
        more.className = "ach-pin-more";
        more.textContent = "+" + hiddenPins;
        more.title = "另有 " + hiddenPins + " 处点位，进入地图后可在地图上查看对应奖杯";
        pinRow.appendChild(more);
      }
      body.appendChild(pinRow);
    }

    var foot = document.createElement("div");
    foot.className = "ach-foot";

    if (state.loaded) {
      var badge = document.createElement("span");
      if (runOn) {
        badge.className = "ach-badge on";
        badge.textContent = "本档已解锁";
      } else if (accOn) {
        badge.className = "ach-badge account";
        badge.textContent = "账号已解锁";
      } else {
        badge.className = "ach-badge off";
        badge.textContent = "未解锁";
      }
      foot.appendChild(badge);
    }
    if (it.hidden) {
      var hb = document.createElement("span");
      hb.className = "ach-badge hidden-badge";
      hb.textContent = "隐藏";
      foot.appendChild(hb);
    }
    var checklistLabel = { 29: "星系清单", 30: "扫描清单", 34: "地点清单", 35: "地点清单" }[it.num];
    if (checklistLabel) {
      var scanBtn = document.createElement("button");
      scanBtn.type = "button";
      scanBtn.className = "ach-scan-btn";
      scanBtn.textContent = checklistLabel;
      scanBtn.addEventListener("click", function () { openScanPanel(it.num); });
      foot.appendChild(scanBtn);
    }
    if (it.num === 37 && SIREN) {
      var sirenBtn = document.createElement("button");
      sirenBtn.type = "button";
      sirenBtn.className = "ach-scan-btn";
      sirenBtn.textContent = "18 处对话点";
      sirenBtn.title = "查看 18 处计数点的地点、选项与回应台词";
      sirenBtn.addEventListener("click", openSirenPanel);
      foot.appendChild(sirenBtn);
    }
    var sysJump = SYSTEM_JUMPS[it.num];
    if (sysJump) {
      var jumpLink = document.createElement("a");
      jumpLink.className = "ach-scan-btn ach-sys-jump";
      jumpLink.href = systemJumpHref(it.num, sysJump);
      jumpLink.textContent = sysJump.label;
      jumpLink.title = sysJump.title || "";
      foot.appendChild(jumpLink);
    }

    if (it.progress && !runOn) {
      var pst = progressState(it.progress);
      var cur = pst.cur;
      var target = pst.target || it.progress.target;
      var known = state.loaded && pst.present;
      var pcnt = document.createElement("span");
      pcnt.className = "ach-count" + (state.loaded && !pst.present ? " muted" : "");
      pcnt.innerHTML = state.loaded
        ? (pst.present
          ? "<b>" + Math.min(cur, target) + "</b> / " + target
          : "<b>未记录</b> / " + target)
        : "<b>—</b> / " + target;
      if (state.loaded && !pst.present) {
        pcnt.title = "存档里没有这个计数的记录：本档还没开始累计，或该计数不写进存档。";
      }
      foot.appendChild(pcnt);

      var meter = document.createElement("div");
      meter.className = "ach-meter";
      var fill = document.createElement("i");
      fill.style.width = known
        ? Math.max(0, Math.min(100, (cur / target) * 100)) + "%"
        : "0%";
      meter.appendChild(fill);
      body.appendChild(foot);
      body.appendChild(meter);
    } else {
      if (it.progress && runOn) {
        var done = document.createElement("span");
        done.className = "ach-count";
        done.innerHTML = "<b>已达成</b>";
        foot.appendChild(done);
      }
      body.appendChild(foot);
    }

    el.appendChild(body);
    return el;
  }

  function render() {
    var list = ITEMS.filter(matches).sort(function (a, b) {
      var pa = a.num === 30 ? 1 : 0;
      var pb = b.num === 30 ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return a.num - b.num;
    });
    grid.innerHTML = "";
    var frag = document.createDocumentFragment();
    list.forEach(function (it) { frag.appendChild(card(it)); });
    grid.appendChild(frag);

    var runOn = runCount();
    var accOn = unlockedCount();
    if (state.loaded) {
      summary.innerHTML = "当前筛选 <b>" + list.length + "</b> 项 · 本档已解锁 <b>" + runOn + "</b> / " + ITEMS.length +
        " · 账号累计 <b>" + accOn + "</b> / " + ITEMS.length +
        '<span class="ach-scope-note">' +
        (state.runKnown
          ? "本档按存档内的成就激活记录统计；账号成就跨存档共享。"
          : "这个存档没有激活记录，无法还原本档；下面按账号成就显示。") +
        "本档第 " + (state.chapter || "?") + " 章。</span>";
      progressFill.style.width = (runOn / ITEMS.length * 100).toFixed(1) + "%";
      progressText.innerHTML = "<b>" + runOn + "</b> / " + ITEMS.length + " · 本档 " +
        Math.round(runOn / ITEMS.length * 100) + "% · 账号 " + Math.round(accOn / ITEMS.length * 100) + "%";
    } else {
      summary.innerHTML = "共 <b>" + ITEMS.length + "</b> 项成就 · 读档后显示本档与账号成就";
      progressFill.style.width = "0%";
      progressText.textContent = "未读取存档";
    }
  }

  /* ---------- 后端 ---------- */
  function apiFetch(path, options) {
    var bases = apiBase ? [apiBase] : API_BASES;
    return bases.reduce(function (chain, base) {
      return chain.catch(function () {
        return fetch(base + path, options).then(function (res) {
          if (res.status === 501) throw new Error("当前入口没有存档服务，请用桌面版打开");
          if (!res.ok) throw new Error("HTTP " + res.status);
          apiBase = base;
          return res.json();
        });
      });
    }, Promise.reject(new Error("no base")));
  }

  function adopt(payload) {
    var meta = payload.meta || {};
    state.unlocked = new Map();
    (meta.achievements || []).forEach(function (a) {
      if (a && a.guid) state.unlocked.set(a.guid, !!a.unlocked);
    });

    state.runUnlocked = new Map();
    var etudeToGuid = {};
    ITEMS.forEach(function (it) {
      (it.etudes || (it.etude ? [it.etude] : [])).forEach(function (name) {
        if (name) etudeToGuid[name] = it.guid;
      });
    });
    (meta.achievementEtudes || []).forEach(function (name) {
      var guid = etudeToGuid[name];
      if (guid) state.runUnlocked.set(guid, true);
    });
    state.runKnown = Array.isArray(meta.achievementEtudes) &&
      typeof meta.achievementHistoryAvailable === "boolean" &&
      meta.achievementHistoryAvailable !== false;
    if (!state.runKnown) {
      state.runUnlocked = new Map(state.unlocked);
    }

    state.flags = new Map();
    (meta.counters || []).forEach(function (c) {
      if (c && c.key) state.flags.set(c.key, typeof c.value === "number" ? c.value : Number(c.value) || 0);
    });
    state.scannedPairs = new Set();
    (meta.scannedPlanets || []).forEach(function (s) {
      if (s && s.area && s.planet) state.scannedPairs.add(s.area + "|" + s.planet);
    });
    state.visitedAreas = new Set(lowerList(meta.visitedAreas));
    var vas = meta.visitAllSystems || {};
    state.visitSystems = lowerList(vas.visited);
    state.systemsToVisit = lowerList(vas.all);
    state.loaded = true;
    state.path = payload.path || "";
    state.saveName = meta.saveName || "";
    // 记住这次读的存档，队友剧情线那一页可以直接接着用（显示“已读取”和主角名）。
    if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.remember) {
      window.RT_SAVE_MANAGER.remember(payload);
    }
    state.hero = meta.hero || "";
    state.rank = meta.rank || 0;
    state.chapter = meta.chapter || 0;

    saveMeta.hidden = false;
    saveMeta.innerHTML = "存档：<b>" + (state.saveName || "未命名") + "</b><br>主角：<b>" + (state.hero || "—") + "</b>　等级 <b>" + (state.rank || "?") + "</b><br>本档：第 <b>" + (state.chapter || "?") + "</b> 章<br>" +
      (state.runKnown
        ? "本档成就记录：<b>" + runCount() + "</b> 条（存档激活）<br>"
        : "本档成就记录：<b>不可用</b>（没有激活记录）<br>") +
      "账号成就记录：" + (meta.achievements || []).length + " 条";

    renderNav();
    render();
  }

  function openByPath(path) {
    return apiFetch("/api/save-editor/open-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: path })
    }).then(adopt);
  }

  function openByFile(file) {
    if (!file) return;
    if (!/\.zks$/i.test(file.name)) {
      toast("请选择游戏存档文件", true);
      return;
    }
    openBtn.disabled = true;
    apiFetch("/api/save-editor/open", {
      method: "POST",
      headers: { "X-File-Name": encodeURIComponent(file.name) },
      body: file
    }).then(function (p) {
      adopt(p);
      toast("已读取：" + (p.meta && p.meta.saveName ? p.meta.saveName : file.name));
    }).catch(function () {
      toast("没连上存档服务，请用桌面版打开", true);
    }).then(function () { openBtn.disabled = false; });
  }

  openBtn.addEventListener("click", function () {
    // 窗口式存档管理器：不离开本页，选完立刻在页面上出成就统计。
    if (window.RT_SAVE_MANAGER) {
      window.RT_SAVE_MANAGER.open({
        current: state.path
          ? { path: state.path, hero: state.hero, rank: state.rank, saveName: state.saveName }
          : null,
        onPick: function (payload) {
          adopt(payload);
          toast("已读取：" + ((payload.meta && payload.meta.saveName) || "存档"));
        }
      });
      return;
    }
    location.href = "saves.html?from=achievements";
  });

  searchInput.addEventListener("input", function () {
    state.q = searchInput.value.trim().toLowerCase();
    render();
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== searchInput) {
      ev.preventDefault();
      searchInput.focus();
    }
  });

  /* ---------- 拖拽 ---------- */
  var dragDepth = 0;
  window.addEventListener("dragenter", function (ev) {
    if (!ev.dataTransfer || Array.prototype.indexOf.call(ev.dataTransfer.types, "Files") < 0) return;
    dragDepth += 1;
    drop.hidden = false;
  });
  window.addEventListener("dragover", function (ev) { ev.preventDefault(); });
  window.addEventListener("dragleave", function () {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) drop.hidden = true;
  });
  window.addEventListener("drop", function (ev) {
    ev.preventDefault();
    dragDepth = 0;
    drop.hidden = true;
    var file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) openByFile(file);
  });

  // 同一个标签页里切回来时，直接把刚才读过的存档接上；关掉标签就没了。
  var restored = false;
  if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.recall) {
    var cached = null;
    try { cached = window.RT_SAVE_MANAGER.recall(); } catch (err) { cached = null; }
    if (cached && cached.meta) {
      adopt({ meta: cached.meta, path: cached.path, token: cached.token });
      restored = true;
    }
  }
  if (!restored) {
    renderNav();
    render();
  }

  var autoPath = new URLSearchParams(location.search).get("path");
  if (autoPath) {
    openByPath(autoPath).catch(function () {
      toast("没连上存档服务，请用桌面版打开", true);
    });
  }

  // 从地图奖杯进来：滚到对应成就，并把「↩ 地图」指回进来时那张图。
  var pageParams = new URLSearchParams(location.search);
  var focusNum = FOCUS_NUM;
  var back = pageParams.get("back");
  if (back) {
    var returnLink = document.querySelector(".map-return-link");
    if (returnLink) {
      returnLink.href = "index.html" + (back.charAt(0) === "?" ? back : "?" + back);
    }
  }
  if (focusNum) {
    // 直接定位到目标卡片，不做平滑滚动；脚本在首屏绘制前执行，返回时不会看到从顶部滑下来的过程。
    var target = document.querySelector('.ach-card[data-num="' + focusNum + '"]');
    if (target) {
      target.classList.add("is-target");
      target.scrollIntoView({ block: "center" });
    }
  }
})();





