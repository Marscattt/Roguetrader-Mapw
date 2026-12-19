/* 修改器：支持“进程中修改”（通过游戏内端口模块实时改内存）与“存档修改”（读取 .zks 另存新副本）两种模式。 */
(function () {
  "use strict";

  var API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  var apiBase = null;
  var BRIDGE_PORTS = [19450, 19451, 19452, 19453];
  var LIVE_NOTICE = "进程中修改需要在游戏内安装端口mod，安装完成后重启游戏生效，修改操作仍在本工具箱中执行";

  var CONV_ORDER = ["faith", "hope", "corruption"];
  var CONV_TIER_NAMES = ["未入道", "追随者", "拥护者", "信奉者", "激进者", "狂热者"];
  var CONV_TIER_POINTS = ["—", "15", "45", "200", "300", "500"];
  var CONV_FALLBACK_NAMES = { faith: "教条", hope: "自由", corruption: "异端" };
  var CONV_TIERS = [
    { min: 500, name: "狂热者" },
    { min: 300, name: "激进者" },
    { min: 200, name: "信奉者" },
    { min: 45, name: "拥护者" },
    { min: 15, name: "追随者" },
    { min: 0, name: "未入道" }
  ];

  var REP_FACTIONS = [
    { id: "Drusians", name: "圣德鲁苏斯" },
    { id: "Explorators", name: "开拓者" },
    { id: "Kasballica", name: "卡斯巴利卡" },
    { id: "Pirates", name: "虚空协联" },
    { id: "ShipVendor", name: "帝国海军" }
  ];

  var MISC_ITEMS = [
    { id: "miner", name: "采矿机", max: 99 },
    { id: "meltaCharge", name: "热熔炸弹", max: 999 },
    { id: "multikey", name: "多键钥匙", max: 999 }
  ];

  var COLONY_ORDER = [
    "883a5e2be9384e9f941ec3abf65f5d73",
    "47400e8140a3434882459f2c95b54b7f",
    "876fc13fdc10492b8444e045ac8f9ecc",
    "e433f1613297486cb6ddec834f37dd95",
    "0a8a3c9ea1b444118d33ebcc24db10f7",
    "1468158c888e4500b79a50bb393d2851"
  ];

  var COLONY_STAT_DEFS = [
    { key: "efficiency", label: "效率" },
    { key: "contentment", label: "奢靡" },
    { key: "security", label: "安全" }
  ];

  var COLONY_RANK_LABELS = ["一级", "二级", "三级", "四级", "五级"];

  var state = {
    mode: "live",
    snapshots: { live: null, save: null },
    token: "",
    path: "",
    summary: null,
    draft: null,
    selected: "",
    colonySelected: "",
    colonyProjectSelected: "",
    colonyDevSelected: "",
    pendingPortrait: "",
    busy: false,
    live: { checking: false, connected: false, port: 0, ping: null, error: "" },
    mod: {
      loading: false,
      status: null,
      error: "",
      fetchedAt: 0,
      installing: false,
      installError: "",
      registerError: "",
      justInstalled: false
    },
    pollTimer: null,
    liveNoticeShown: false
  };

  var root = null;
  var els = {};

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function errText(err, fallback) {
    return err && err.message ? err.message : fallback;
  }

  function apiFetch(path, options) {
    var bases = apiBase ? [apiBase] : API_BASES;
    return bases.reduce(function (chain, base) {
      return chain.catch(function () {
        return fetch(base + path, options).then(function (res) {
          if (res.status === 501) throw new Error("当前入口没有本地服务，请用桌面版打开");
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok) throw new Error(data.error || ("服务返回错误（" + res.status + "）"));
            apiBase = base;
            return data;
          });
        });
      });
    }, Promise.reject(new Error("未连接"))).catch(function (err) {
      if (err && /Failed to fetch|NetworkError|Load failed|未连接/i.test(String(err.message || err))) {
        throw new Error("无法连接本地服务，请确认桌面版工具箱正在运行");
      }
      throw err;
    });
  }

  function fetchWithTimeout(url, ms, options) {
    if (typeof AbortController === "undefined") return fetch(url, options || {});
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
    var opts = {};
    var source = options || {};
    Object.keys(source).forEach(function (key) { opts[key] = source[key]; });
    opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (res) {
      clearTimeout(timer);
      return res;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function tierOf(points) {
    for (var i = 0; i < CONV_TIERS.length; i++) {
      if (points >= CONV_TIERS[i].min) return CONV_TIERS[i].name;
    }
    return "未入道";
  }

  function bridgeBase() {
    return state.live.port ? ("http://127.0.0.1:" + state.live.port) : "";
  }

  function ensureDom() {
    if (root) return;
    root = document.createElement("div");
    root.className = "trn-view";
    root.id = "trainerView";
    root.hidden = true;
    root.innerHTML =
      '<div class="trn-backdrop" data-trn-close></div>' +
      '<section class="trn-panel" role="dialog" aria-modal="true" aria-label="修改器">' +
        '<header class="trn-topbar">' +
          '<div class="trn-brand"><div class="trn-eyebrow" id="trnEyebrow">行商浪人 · 进程内修改</div><h2>修改器</h2></div>' +
          '<div class="trn-save-meta" id="trnSaveMeta">尚未连接游戏</div>' +
          '<div class="trn-top-mode">' +
            '<div class="trn-mode-tabs" role="tablist" aria-label="修改模式">' +
              '<button type="button" class="trn-mode-tab" id="trnModeLive" data-trn-mode="live" role="tab">进程中修改<span class="trn-mode-badge">实时</span></button>' +
              '<button type="button" class="trn-mode-tab" id="trnModeSave" data-trn-mode="save" role="tab">存档修改<span class="trn-mode-badge">改副本</span></button>' +
            '</div>' +
            '<div class="trn-mode-desc" id="trnModeDesc"></div>' +
          '</div>' +
          '<div class="trn-top-actions">' +
            '<button type="button" class="trn-btn" id="trnRefreshLive">刷新状态</button>' +
            '<button type="button" class="trn-btn primary" id="trnOpenSave" hidden>读取存档</button>' +
            '<button type="button" class="trn-btn" id="trnReload" hidden>重新读取</button>' +
            '<button type="button" class="trn-btn" id="trnCompanionCounters">修改队友计数点</button>' +
            '<button type="button" class="trn-btn" id="trnPortraitCrop">一键头像裁剪</button>' +
            '<button type="button" class="trn-close" data-trn-close aria-label="关闭">✕</button>' +
          '</div>' +
        '</header>' +
        '<div class="trn-body">' +
          '<div class="trn-live-notice" id="trnLiveNotice">' + LIVE_NOTICE + '</div>' +
          '<div class="trn-empty" id="trnEmpty"></div>' +
          '<div class="trn-content" id="trnContent" hidden></div>' +
        '</div>' +
        '<footer class="trn-footer" id="trnFooter" hidden>' +
          '<div class="trn-note" id="trnFooterNote"></div>' +
          '<div class="trn-footer-actions">' +
            '<span class="trn-status" id="trnStatus"></span>' +
            '<button type="button" class="trn-btn primary" id="trnApply">立即应用修改</button>' +
          '</div>' +
        '</footer>' +
        '<div class="trn-toast" id="trnToast" hidden></div>' +
      '</section>';
    document.body.appendChild(root);

    els = {
      eyebrow: $("trnEyebrow"),
      meta: $("trnSaveMeta"),
      refreshLive: $("trnRefreshLive"),
      openSave: $("trnOpenSave"),
      reload: $("trnReload"),
      companionCounters: $("trnCompanionCounters"),
      portraitCrop: $("trnPortraitCrop"),
      modeLive: $("trnModeLive"),
      modeSave: $("trnModeSave"),
      modeDesc: $("trnModeDesc"),
      liveNotice: $("trnLiveNotice"),
      empty: $("trnEmpty"),
      content: $("trnContent"),
      footer: $("trnFooter"),
      footerNote: $("trnFooterNote"),
      status: $("trnStatus"),
      apply: $("trnApply"),
      toast: $("trnToast")
    };

    root.querySelectorAll("[data-trn-close]").forEach(function (el) {
      el.addEventListener("click", close);
    });
    els.openSave.addEventListener("click", pickSave);
    els.reload.addEventListener("click", pickSave);
    if (els.companionCounters) {
      els.companionCounters.addEventListener("click", function () {
        if (window.RT_SAVE_COUNTERS && typeof window.RT_SAVE_COUNTERS.open === "function") {
          window.RT_SAVE_COUNTERS.open();
        } else {
          toast("队友计数点面板尚未加载，请刷新页面后再试", true);
        }
      });
    }
    if (els.portraitCrop) {
      els.portraitCrop.addEventListener("click", function () {
        if (window.KoronusPortraitCrop && typeof window.KoronusPortraitCrop.open === "function") {
          window.KoronusPortraitCrop.open();
        } else {
          toast("立绘裁剪面板尚未加载，请刷新页面后再试", true);
        }
      });
    }
    els.apply.addEventListener("click", applyChanges);
    els.refreshLive.addEventListener("click", manualRefreshLive);
    els.modeLive.addEventListener("click", function () { switchMode("live"); });
    els.modeSave.addEventListener("click", function () { switchMode("save"); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape" || root.hidden) return;
      var counterModal = document.getElementById("saveModal");
      if (counterModal && !counterModal.hidden) return;
      if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.isOpen && window.RT_SAVE_MANAGER.isOpen()) return;
      ev.preventDefault();
      ev.stopPropagation();
      close();
    });
  }

  var toastTimer = null;
  function toast(message, isError) {
    ensureDom();
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.hidden = true; }, isError ? 5600 : 4200);
  }

  function open(mode) {
    ensureDom();
    root.hidden = false;
    document.body.classList.add("trn-open");
    if (mode && mode !== state.mode) switchMode(mode);
    updateChrome();
    render();
    if (state.summary && !(state.summary.portraits && state.summary.portraits.length)) {
      refreshPortraits();
    }
    if (state.mode === "live") {
      if (!state.liveNoticeShown) {
        state.liveNoticeShown = true;
        toast(LIVE_NOTICE, false);
      }
      ensureLive();
      startPolling();
    }
  }

  function close() {
    if (!root) return;
    root.hidden = true;
    document.body.classList.remove("trn-open");
    stopPolling();
  }

  function snapshotCurrent() {
    state.snapshots[state.mode] = {
      token: state.token,
      path: state.path,
      summary: state.summary,
      draft: state.draft,
      selected: state.selected,
      colonySelected: state.colonySelected,
      colonyProjectSelected: state.colonyProjectSelected,
      colonyDevSelected: state.colonyDevSelected
    };
  }

  function restoreSnapshot(mode) {
    var snap = state.snapshots[mode] || null;
    state.token = snap ? snap.token || "" : "";
    state.path = snap ? snap.path || "" : "";
    state.summary = snap ? snap.summary || null : null;
    state.draft = snap ? snap.draft || null : null;
    state.selected = snap ? snap.selected || "" : "";
    state.colonySelected = snap ? snap.colonySelected || "" : "";
    state.colonyProjectSelected = snap ? snap.colonyProjectSelected || "" : "";
    state.colonyDevSelected = snap ? snap.colonyDevSelected || "" : "";
  }

  function switchMode(next) {
    if (next !== "live" && next !== "save") return;
    if (next === state.mode) {
      updateChrome();
      render();
      return;
    }
    snapshotCurrent();
    state.mode = next;
    restoreSnapshot(next);
    updateChrome();
    render();
    if (next === "live") {
      if (!state.liveNoticeShown) {
        state.liveNoticeShown = true;
        toast(LIVE_NOTICE, false);
      }
      ensureLive();
      startPolling();
    } else {
      stopPolling();
    }
  }

  function updateChrome() {
    if (!els.eyebrow) return;
    var live = state.mode === "live";
    els.eyebrow.textContent = live ? "行商浪人 · 进程内修改" : "行商浪人 · 存档修改";
    els.liveNotice.hidden = !live;
    els.modeLive.classList.toggle("active", live);
    els.modeSave.classList.toggle("active", !live);
    els.modeLive.setAttribute("aria-selected", live ? "true" : "false");
    els.modeSave.setAttribute("aria-selected", live ? "false" : "true");
    els.modeDesc.textContent = live
      ? "直接修改正在运行的游戏，改动立即生效，无需重新读档"
      : "读取存档文件，修改后另存为新副本，不会覆盖原档";
    els.refreshLive.hidden = !live;
    els.openSave.hidden = live;
    els.reload.hidden = live || !state.summary;
    els.footerNote.textContent = live
      ? "改动会直接写入正在运行的游戏并立即生效；主义点数会同步补齐对应档位的特性与能力，三条主义可以同时拉满并全部生效。"
      : "生成的新存档保存在原存档同一目录下，不会覆盖原档。主义点数写入后，游戏不会把已存入的高数值压回去。";
    els.apply.textContent = live ? "立即应用修改" : "生成修改后的存档";
  }

  /* ---------------- 存档修改 ---------------- */

  function pickSave() {
    if (state.busy) return;
    if (window.RT_SAVE_MANAGER && typeof window.RT_SAVE_MANAGER.open === "function") {
      window.RT_SAVE_MANAGER.open({
        onPick: function (payload) {
          if (payload) loadFromPayload(payload);
        }
      });
    } else {
      toast("存档选择器没有加载，请刷新页面后重试", true);
    }
  }

  function loadFromPayload(payload) {
    var token = (payload && payload.token) || "";
    if (!token) { toast("读取存档失败：缺少存档标识", true); return; }
    open("save");
    state.busy = true;
    els.apply.disabled = true;
    setStatus("正在读取存档…", "");
    var baseMeta = payload.meta || {};
    state.path = (payload && payload.path) || "";
    els.meta.innerHTML = state.path
      ? ("存档：<b>" + esc(baseMeta.saveName || "") + "</b>")
      : ("存档：<b>" + esc(baseMeta.saveName || "") + "</b>");
    apiFetch("/api/trainer/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token })
    }).then(function (data) {
      if (!data || !data.ok || !data.summary) throw new Error("存档内容不完整");
      state.token = token;
      state.path = (payload && payload.path) || data.source || "";
      state.summary = data.summary;
      state.draft = buildDraft(data.summary);
      state.colonySelected = "";
      state.colonyProjectSelected = "";
      state.colonyDevSelected = "";
      var characters = data.summary.characters || [];
      var main = characters.filter(function (c) { return c.main; })[0];
      state.selected = main ? main.uid : (characters[0] ? characters[0].uid : "");
      if (state.pendingPortrait && state.selected) {
        state.draft.portraits[state.selected] = state.pendingPortrait;
        state.pendingPortrait = "";
      }
      state.busy = false;
      if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.remember) {
        window.RT_SAVE_MANAGER.remember({ token: token, path: state.path, meta: baseMeta });
      }
      render();
      els.apply.disabled = false;
      setStatus("", "");
    }).catch(function (err) {
      state.busy = false;
      els.apply.disabled = false;
      setStatus(errText(err, "读取存档失败"), "err");
      toast(errText(err, "读取存档失败"), true);
    });
  }

  /* ---------------- 进程中修改 ---------------- */

  function detectBridge() {
    var ports = BRIDGE_PORTS.slice();
    return Promise.all(ports.map(function (port) {
      var url = "http://127.0.0.1:" + port + "/api/ping";
      return fetchWithTimeout(url, 1000, { cache: "no-store" }).then(function (res) {
        if (!res.ok) return null;
        return res.json().catch(function () { return null; }).then(function (data) {
          return (data && data.ok) ? { port: port, ping: data } : null;
        });
      }).catch(function () { return null; });
    })).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i]) return list[i];
      }
      return null;
    });
  }

  function fetchBridgePing(port) {
    var url = "http://127.0.0.1:" + port + "/api/ping";
    return fetchWithTimeout(url, 1500, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("端口模块响应异常");
      return res.json();
    });
  }

  function refreshModStatus(force) {
    if (state.mod.loading) return;
    if (!force && state.mod.status) return;
    state.mod.loading = true;
    apiFetch("/api/trainer/mod/status", { cache: "no-store" }).then(function (st) {
      if (st && st.ok) {
        state.mod.status = st;
        state.mod.error = "";
      } else {
        state.mod.error = (st && st.error) || "模块状态返回异常";
      }
    }).catch(function (err) {
      state.mod.error = errText(err, "读取端口模块状态失败");
    }).then(function () {
      state.mod.loading = false;
      state.mod.fetchedAt = Date.now();
      if (state.mode === "live" && !state.summary) render();
    });
  }

  function installMod() {
    if (state.mod.installing) return;
    state.mod.installing = true;
    state.mod.installError = "";
    state.mod.registerError = "";
    if (state.mode === "live" && !state.summary) render();
    apiFetch("/api/trainer/mod/install", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || "安装失败");
      state.mod.status = res;
      state.mod.error = "";
      state.mod.registered = !!res.registered;
      state.mod.registerError = res.registerError || "";
      state.mod.justInstalled = true;
      state.mod.fetchedAt = Date.now();
      if (res.registerError) {
        toast("端口模块已复制，但启用登记未完成：" + res.registerError, true);
      } else {
        toast("端口模块已安装，请重启游戏后生效", false);
      }
    }).catch(function (err) {
      state.mod.installError = errText(err, "安装失败");
      toast(state.mod.installError, true);
    }).then(function () {
      state.mod.installing = false;
      if (state.mode === "live") render();
    });
  }

  function clearLiveSummary() {
    var had = !!(state.summary || state.draft);
    state.summary = null;
    state.draft = null;
    state.selected = "";
    state.snapshots.live = null;
    return had;
  }

  function applyLiveState(data, skipRender) {
    state.summary = data;
    state.draft = buildDraft(data);
    var chars = data.characters || [];
    var exists = chars.some(function (c) { return c.uid === state.selected; });
    if (!exists) {
      var main = chars.filter(function (c) { return c.main; })[0];
      state.selected = main ? main.uid : (chars[0] ? chars[0].uid : "");
    }
    if (state.pendingPortrait && state.selected) {
      state.draft.portraits[state.selected] = state.pendingPortrait;
      state.pendingPortrait = "";
    }
    state.live.error = "";
    if (!skipRender) render();
  }

  function loadLiveState() {
    if (!bridgeBase()) return Promise.reject(new Error("尚未连接端口模块"));
    return fetchWithTimeout(bridgeBase() + "/api/state", 5000, { cache: "no-store" }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data || !data.characters) {
          throw new Error((data && data.error) || "读取游戏数据失败");
        }
        applyLiveState(data);
        return data;
      });
    });
  }

  function probeLive(manual) {
    if (state.live.checking) return;
    var hadSummary = !!state.summary;
    state.live.checking = true;
    if (manual) state.live.error = "";
    if (manual && !state.summary && state.mode === "live") render();

    detectBridge().then(function (found) {
      if (state.mode !== "live") return null;
      if (!found) {
        state.live.connected = false;
        state.live.port = 0;
        state.live.ping = null;
        clearLiveSummary();
        if (manual) state.live.error = "没有检测到端口模块。请确认已经安装，并完全重启过游戏、游戏正在运行。";
        return null;
      }
      state.live.connected = true;
      state.live.port = found.port;
      return fetchBridgePing(found.port).then(function (ping) {
        state.live.ping = ping;
        state.live.error = "";
        if (!ping || !ping.inGame) {
          clearLiveSummary();
          return null;
        }
        if (state.mod.justInstalled) state.mod.justInstalled = false;
        if (!state.summary) return loadLiveState();
        return null;
      });
    }).catch(function (err) {
      state.live.error = errText(err, "读取游戏数据失败");
    }).then(function () {
      state.live.checking = false;
      if (state.mode !== "live") return;
      if (!state.summary) {
        render();
      } else if (hadSummary && !state.summary) {
        render();
      } else if (manual && !hadSummary) {
        render();
      }
      if (manual && state.summary) {
        toast("连接正常，当前为游戏中的实时数据", false);
      }
    });
  }

  function ensureLive() {
    refreshModStatus(false);
    probeLive(false);
  }

  function startPolling() {
    stopPolling();
    state.pollTimer = setInterval(function () {
      if (!root || root.hidden || state.mode !== "live" || state.busy) return;
      if (!state.live.checking) probeLive(false);
      if (Date.now() - (state.mod.fetchedAt || 0) > 15000) refreshModStatus(true);
    }, 3000);
  }

  function stopPolling() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  function manualRefreshLive() {
    if (state.busy) return;
    if (!state.summary) {
      refreshModStatus(true);
      probeLive(true);
      return;
    }
    var dirty = 0;
    try { dirty = countEdits(buildEditsStrict()); } catch (e) { dirty = 0; }
    if (dirty > 0) {
      toast("还有 " + dirty + " 项未应用，请先应用修改后再刷新", true);
      return;
    }
    if (!state.live.connected || !state.live.port) {
      probeLive(true);
      return;
    }
    setStatus("正在刷新游戏中的当前数值…", "");
    loadLiveState().then(function () {
      render();
      setStatus("已刷新为游戏中的当前数值", "ok");
    }).catch(function (err) {
      state.live.error = errText(err, "刷新失败");
      toast(state.live.error, true);
      probeLive(true);
    });
  }

  /* ---------------- 公共渲染 ---------------- */

  function buildDraft(summary) {
    var draft = {
      convictions: {},
      resources: {},
      colonies: {},
      attributes: {},
      portraits: {},
      convictionLevels: {},
      skillChecksAlwaysPass: !!summary.skillChecksAlwaysPass,
      autoSkipSpaceCombat: !!summary.autoSkipSpaceCombat,
      navigatorInsight: String(summary.navigatorInsight != null ? summary.navigatorInsight : 0),
      items: {},
      reputation: {}
    };
    MISC_ITEMS.forEach(function (item) {
      var value = summary.items && summary.items[item.id] != null ? summary.items[item.id] : 0;
      draft.items[item.id] = String(value);
    });
    REP_FACTIONS.forEach(function (faction) {
      var base = summary.reputation && summary.reputation[faction.id] != null ? summary.reputation[faction.id] : 0;
      draft.reputation[faction.id] = String(base);
    });
    CONV_ORDER.forEach(function (key) {
      var item = (summary.convictions || {})[key];
      draft.convictions[key] = String(item ? item.points : 0);
    });
    (summary.resources || []).forEach(function (res) {
      draft.resources[res.id] = String(res.amount);
    });
    (summary.colonies || []).forEach(function (col) {
      var stats = col.stats || {};
      var statDraft = {};
      COLONY_STAT_DEFS.forEach(function (def) {
        statDraft[def.key] = String(stats[def.key] != null ? stats[def.key] : 0);
      });
      draft.colonies[col.blueprint] = {
        stats: statDraft,
        deleteProjects: [],
        resetDevelopment: []
      };
    });
    (summary.characters || []).forEach(function (ch) {
      var attrs = {};
      (ch.attributes || {}) && Object.keys(ch.attributes).forEach(function (key) {
        attrs[key] = String(ch.attributes[key]);
      });
      draft.attributes[ch.uid] = attrs;
      draft.portraits[ch.uid] = ch.portraitId || "";
      if (!ch.main) {
        var levels = {};
        CONV_ORDER.forEach(function (key) {
          levels[key] = parseInt((ch.convictionLevels || {})[key], 10) || 0;
        });
        draft.convictionLevels[ch.uid] = levels;
      }
    });
    return draft;
  }

  function setStatus(text, kind) {
    if (!els.status) return;
    els.status.textContent = text || "";
    els.status.className = "trn-status" + (kind ? " " + kind : "");
  }

  function updateDirtyUi() {
    if (!state.summary) return;
    var edits;
    try {
      edits = buildEditsStrict();
    } catch (err) {
      setStatus(errText(err, "有内容填写不正确"), "err");
      return;
    }
    var num = countEdits(edits);
    if (num > 0) {
      setStatus(state.mode === "live"
        ? ("已改动 " + num + " 项，点击“立即应用修改”生效")
        : ("已改动 " + num + " 项，尚未写入存档"), "");
    } else {
      setStatus("", "");
    }
  }

  function updateHeaderMeta() {
    if (state.mode === "save") {
      if (state.summary) {
        var s = state.summary;
        els.meta.innerHTML =
          "存档：<b>" + esc(s.saveName || "未命名") + "</b>　主角：<b>" + esc(s.hero || "—") +
          "</b>　第 <b>" + esc(s.chapter != null && s.chapter !== 0 ? s.chapter : "?") + "</b> 章";
      } else {
        els.meta.textContent = "尚未读取存档";
      }
      return;
    }
    var live = state.live;
    if (state.summary) {
      els.meta.innerHTML = "已连接游戏　主角：<b>" + esc(state.summary.hero || "—") + "</b>　改动会立即生效";
    } else if (live.connected && live.ping && live.ping.inGame) {
      els.meta.textContent = "已连接游戏，正在读取当前状态…";
    } else if (live.connected && live.ping) {
      els.meta.textContent = "已连接游戏，等待载入存档";
    } else if (live.connected) {
      els.meta.textContent = "已连接游戏";
    } else {
      els.meta.textContent = "尚未连接游戏";
    }
  }

  function liveGateCard(title, bodyHtml, buttonsHtml, tone) {
    return '<div class="trn-live-gate' + (tone ? " " + tone : "") + '">' +
      '<div class="trn-live-mark">◆</div>' +
      '<h3>' + title + '</h3>' +
      '<div class="trn-live-gate-body">' + bodyHtml + '</div>' +
      (buttonsHtml ? ('<div class="trn-live-gate-actions">' + buttonsHtml + '</div>') : '') +
    '</div>';
  }

  function renderLiveGate() {
    var mod = state.mod;
    var live = state.live;
    var st = mod.status;
    var errHtml = "";
    if (mod.installError) errHtml += '<p class="trn-live-error">安装失败：' + esc(mod.installError) + '</p>';
    if (mod.registerError) errHtml += '<p class="trn-live-error">启用登记提示：' + esc(mod.registerError) + '</p>';
    if (!mod.error && live.error) errHtml += '<p class="trn-live-error">' + esc(live.error) + '</p>';
    if (mod.error && !live.connected) errHtml += '<p class="trn-live-error">' + esc(mod.error) + '</p>';

    var installDisabled = mod.installing || (st && st.gameRunning);
    var installBtn = '<button type="button" class="trn-btn primary" id="trnInstallMod"' + (installDisabled ? " disabled" : "") + '>' +
      (mod.installing ? "正在安装…" : "一键安装端口模块") + '</button>';
    var retryModBtn = '<button type="button" class="trn-btn" id="trnRetryMod"' + (mod.loading ? " disabled" : "") + '>重新检查模块状态</button>';
    var retryConnBtn = '<button type="button" class="trn-btn' + (st && st.installed && st.enabled ? " primary" : "") + '" id="trnRetryConnect"' + (live.checking ? " disabled" : "") + '>' +
      (live.checking ? "正在检测连接…" : (live.connected ? "重新检测连接" : "检测连接")) + '</button>';

    if (live.connected && live.ping && !live.ping.inGame) {
      return liveGateCard(
        "已连接游戏，等待载入存档",
        '<p>端口模块已经在运行。请回到游戏载入一个存档，进入后再点击下方按钮刷新。</p>' + errHtml,
        retryConnBtn,
        ""
      );
    }

    if (st && st.installed && st.enabled) {
      if (mod.justInstalled) {
        return liveGateCard(
          "端口模块已安装完成",
          '<p>还需要重启游戏一次才能生效：</p>' +
          '<ol class="trn-live-steps">' +
            '<li>如果游戏正在运行，请先保存并完全退出游戏。</li>' +
            '<li>重新启动游戏并载入一个存档。</li>' +
            '<li>回到这里，工具箱会自动连接；也可以点击下方按钮重新检测。</li>' +
          '</ol>' + errHtml,
          retryConnBtn,
          "ok"
        );
      }
      if (live.error) {
        return liveGateCard(
          "读取游戏数据失败",
          '<p>' + esc(live.error) + '</p><p>请确认游戏已经载入存档，然后重试。</p>',
          retryConnBtn,
          "err"
        );
      }
      var runningText = st.gameRunning
        ? '<p class="trn-live-warn">检测到游戏正在运行。如果刚安装完还没有重启过，请完全退出游戏并重新启动一次，端口模块才会加载。</p>'
        : '<p class="trn-live-muted">当前没有检测到游戏进程。启动游戏并载入存档后，工具箱会自动连接。</p>';
      return liveGateCard(
        "等待连接游戏",
        '<p>端口模块已安装并启用。请启动游戏并载入存档，连接成功后这里会自动显示可修改的角色、主义、利润因子、导航者洞察与殖民地资源。</p>' +
        runningText + errHtml,
        retryConnBtn + retryModBtn,
        ""
      );
    }

    if (st && st.installed && !st.enabled) {
      return liveGateCard(
        "端口模块已安装，但还没有启用",
        '<p>需要在游戏的模组管理列表里打开它。点击下方按钮会重新写入启用开关。</p>' + errHtml,
        installBtn + retryModBtn,
        "warn"
      );
    }

    if (!st) {
      if (mod.loading) {
        return liveGateCard(
          "正在检查端口模块状态",
          '<p>正在确认本机是否已经安装游戏内端口模块…</p>',
          "",
          ""
        );
      }
      if (mod.error) {
        return liveGateCard(
          "无法确认端口模块状态",
          '<p>没有读到本机工具箱后台的模块状态：' + esc(mod.error) + '</p>' +
          '<p>请点击重试；如果依然失败，请确认是通过桌面版工具箱打开的页面。</p>' + errHtml,
          retryModBtn + retryConnBtn,
          "err"
        );
      }
      return liveGateCard(
        "正在检查端口模块状态",
        '<p>正在确认本机是否已经安装游戏内端口模块…</p>',
        retryModBtn,
        ""
      );
    }

    if (st.sourceReady === false) {
      return liveGateCard(
        "缺少端口模块文件",
        '<p>当前工具箱里没有找到端口模块文件，无法自动安装。请使用完整安装包打开工具箱。</p>' + errHtml,
        retryModBtn,
        "err"
      );
    }

    var runningWarn = st.gameRunning
      ? '<p class="trn-live-warn">检测到游戏正在运行：请先保存并完全退出游戏，再回来点击安装。</p>'
      : '<p class="trn-live-muted">安装前请确认游戏没有运行。</p>';
    return liveGateCard(
      "游戏内端口模块尚未安装",
      '<p>安装一次端口模块后，重启游戏一次即可长期生效，之后每次启动游戏都会自动加载。</p>' +
      '<ol class="trn-live-steps">' +
        '<li>退出正在运行的游戏（如有）。</li>' +
        '<li>点击下方按钮安装端口模块。</li>' +
        '<li>重启游戏并载入存档，回到这里即可实时修改。</li>' +
      '</ol>' + runningWarn + errHtml,
      installBtn + retryModBtn,
      ""
    );
  }

  function renderEmpty() {
    els.empty.classList.toggle("live-empty", state.mode !== "save");
    if (state.mode === "save") {
      els.empty.innerHTML =
        '<h3>读取一份存档开始修改</h3>' +
        '<p>修改器会读取存档里的主角与队友属性、三条主义点数、利润因子、导航者洞察、殖民地属性、殖民地资源与已建项目。</p>' +
        '<p>所有修改只会写入一份新的存档副本（文件名带“（改）”），不会覆盖你的原存档；回到游戏里载入这份新存档即可生效。</p>' +
        '<button type="button" class="trn-btn primary" id="trnEmptyOpen">读取存档</button>';
      var btn = $("trnEmptyOpen");
      if (btn) btn.addEventListener("click", pickSave);
      return;
    }

    els.empty.innerHTML = renderLiveGate();
    var install = $("trnInstallMod");
    if (install) install.addEventListener("click", installMod);
    var retryMod = $("trnRetryMod");
    if (retryMod) retryMod.addEventListener("click", function () {
      refreshModStatus(true);
      probeLive(true);
    });
    var retryConn = $("trnRetryConnect");
    if (retryConn) retryConn.addEventListener("click", function () {
      probeLive(true);
      refreshModStatus(true);
    });
  }

  function colonyData() {
    return (window.COLONY_DATA && Array.isArray(window.COLONY_DATA.colonies))
      ? window.COLONY_DATA
      : { colonies: [], projects: {}, events: [] };
  }

  function colonyMeta(id) {
    var list = colonyData().colonies || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function colonyTitle(id) {
    var meta = colonyMeta(id);
    return (meta && meta.title && meta.title.zh) || "未知殖民地";
  }

  function projectTitle(id) {
    var item = (colonyData().projects || {})[id];
    return (item && item.title && item.title.zh) || "未知项目";
  }

  function developmentEventList() {
    var data = window.COLONY_DEVELOPMENT_EVENTS;
    if (Array.isArray(data)) return data;
    return data && Array.isArray(data.events) ? data.events : [];
  }

  function developmentEventText(ev, limit) {
    var text = String(
      (ev && (ev.summary || (Array.isArray(ev.texts) ? ev.texts[0] : ""))) || ""
    ).replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
    if (limit && text.length > limit) text = text.slice(0, limit) + "…";
    return text;
  }

  function devResetKey(item) {
    if (typeof item === "string") return item.trim().toLowerCase();
    return String((item && item.blueprintId) || "").trim().toLowerCase();
  }

  function isStoryTraitReward(text) {
    var raw = String(text || "").replace(/^(特性|特质|trait)\s*[:：]\s*/i, "").trim();
    return raw === "王朝编年史" || raw === "Chronicle of the Protectorate";
  }

  function developmentRewardInfo(text) {
    var raw = String(text || "").trim();
    var key = raw.replace(/^(获得|奖励|解锁|特性|特质|物品|消耗|合约)\s*[:：]?\s*/, "").trim();
    var index = (window.COLONY_DEVELOPMENT_EVENTS && window.COLONY_DEVELOPMENT_EVENTS.rewardIndex) || {};
    var entry = index[raw] || index[key];
    var desc = entry && entry.description ? (entry.description.zh || entry.description.en || "") : "";
    return { text: raw, desc: String(desc).replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim() };
  }

  function developmentRewardList(ev) {
    var out = [];
    var seen = {};
    function add(text) {
      text = String(text || "").replace(/\s+/g, " ").trim();
      if (!text || isStoryTraitReward(text)) return;
      if (seen[text]) return;
      seen[text] = true;
      out.push(text);
    }
    function addOption(opt) {
      if (!opt || typeof opt !== "object") return;
      (opt.rewards || []).forEach(function (r) {
        add(typeof r === "string" ? r : (r && (r.text || r.name)) || "");
      });
      (opt.storyRewards || []).forEach(function (r) {
        add(typeof r === "string" ? r : (r && (r.text || r.name)) || "");
      });
      (opt.contracts || []).forEach(function (c) {
        if (c && c.name) add("合约：" + c.name);
      });
    }
    (ev.effects || []).forEach(function (eff) {
      if (!eff || typeof eff !== "object") return;
      if (eff.kind === "stats") {
        (eff.modifiers || []).forEach(function (mod) {
          var statKey = mod && mod.stat;
          var label = statKey;
          COLONY_STAT_DEFS.forEach(function (def) { if (def.key === statKey) label = def.label; });
          var delta = Number(mod && mod.delta) || 0;
          add(label + " " + (delta > 0 ? "+" : "") + delta);
        });
      } else if (eff.kind === "trait" || eff.kind === "item") {
        var name = eff.name && (eff.name.zh || eff.name.en);
        if (name) add(eff.kind === "trait" ? "特性：" + name : name);
      }
    });
    (ev.options || []).forEach(addOption);
    if (ev.stella) addOption(ev.stella);
    return out;
  }

  function renderDevelopmentDetail(ev) {
    var text = developmentEventText(ev, 0);
    var rewards = developmentRewardList(ev);
    var rewardsHtml = rewards.length
      ? '<div class="trn-colony-rewards">' + rewards.map(function (reward) {
          var info = developmentRewardInfo(reward);
          var tip = info.desc ? reward + "：" + info.desc : reward;
          return '<span class="trn-dev-reward-chip" title="' + esc(tip) + '">' + esc(reward) + '</span>';
        }).join("") + '</div>'
      : '<p class="colony-detail-empty">暂无额外奖励（仅剧情记录）。</p>';
    return '<div class="trn-colony-dev-detail">' +
      '<p class="colony-detail-desc">' + esc(text || "暂无事件描述。") + '</p>' +
      '<div class="colony-detail-group"><h4>奖励</h4>' + rewardsHtml + '</div>' +
    '</div>';
  }

  function orderedColonies(list) {
    return (list || []).slice().sort(function (a, b) {
      var ia = COLONY_ORDER.indexOf(a.blueprint);
      var ib = COLONY_ORDER.indexOf(b.blueprint);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
  }

  function projectDependencyInfo(projectId) {
    var meta = (colonyData().projects || {})[projectId] || {};
    var prereq = [];
    var prereqAny = [];
    var conflict = [];

    function addProjectNames(target, req) {
      var values = [];
      ["project", "projects", "projectIds", "m_BuiltProject", "m_NotBuiltProject", "guids"].forEach(function (key) {
        var value = req[key];
        if (Array.isArray(value)) values = values.concat(value);
        else if (value != null) values.push(value);
      });
      var names = [];
      values.forEach(function (item) {
        var id = "";
        var rawName = "";
        if (typeof item === "string") {
          id = item;
        } else if (item && typeof item === "object") {
          id = item.id || item.guid || item.projectId || item.assetId || "";
          rawName = (item.name && (item.name.zh || item.name.en)) || item.title || "";
        }
        var name = rawName || (id ? projectTitle(id) : "");
        if (name && !(name === "未知项目" && !rawName)) {
          if (names.indexOf(name) < 0) names.push(name);
        }
      });
      if (!names.length && req.text) {
        var fallback = String(req.text).replace(/^[^：:]*[：:]\s*/, "").replace(/\s*\(跨殖民地\)\s*$/, "");
        if (fallback) names.push(fallback);
      }
      names.forEach(function (name) {
        if (target.indexOf(name) < 0) target.push(name);
      });
    }

    (meta.requirements || []).forEach(function (req) {
      if (!req || !req.kind) return;
      if (req.kind === "RequirementNotBuiltProjectInColony") {
        addProjectNames(conflict, req);
      } else if (req.kind === "RequirementBuiltAtLeastOneOfProjects") {
        addProjectNames(prereqAny, req);
      } else if (req.kind === "RequirementBuiltProjectInColony" || req.kind === "RequirementBuiltProjectGlobal") {
        addProjectNames(prereq, req);
      }
    });
    return { prereq: prereq, prereqAny: prereqAny, conflict: conflict };
  }

  function projectDepsHtml(projectId) {
    var info = projectDependencyInfo(projectId);
    var html = "";
    function tag(label, names, cls) {
      if (!names.length) return "";
      var text = label + "：" + names.join(" / ");
      return '<span class="trn-colony-dep ' + cls + '" title="' + esc(text) + '">' + esc(text) + '</span>';
    }
    html += tag("前置", info.prereq, "is-prereq");
    html += tag("前置（任一）", info.prereqAny, "is-prereq");
    html += tag("冲突", info.conflict, "is-conflict");
    return html;
  }

  function renderProjectDetail(projectId, record) {
    var meta = (colonyData().projects || {})[projectId] || {};
    var desc = meta.description && (meta.description.zh || meta.description.en);
    var rewards = Array.isArray(meta.rewards) ? meta.rewards : [];
    var rewardsHtml = rewards.length
      ? '<div class="trn-colony-rewards">' + rewards.map(function (reward) {
          var text = reward && typeof reward === "object"
            ? (reward.text || reward.title || reward.kind || "")
            : String(reward || "");
          REP_FACTIONS.forEach(function (faction) {
            text = String(text).replace(new RegExp("\\b" + faction.id + "\\b", "g"), faction.name);
          });
          return '<span class="colony-reward-chip">' + esc(text) + '</span>';
        }).join("") + '</div>'
      : '<p class="colony-detail-empty">暂无奖励数据。</p>';
    return '<div class="trn-colony-project-detail">' +
      '<p class="colony-detail-desc">' + esc(desc || "暂无项目描述。") + '</p>' +
      '<div class="colony-detail-group"><h4>奖励</h4>' + rewardsHtml + '</div>' +
      '<div class="trn-colony-detail-actions">' +
        '<button type="button" class="trn-btn danger" data-colony-delete-project="' + esc(projectId) + '">删除项目</button>' +
        '<span>仅删去项目记录，不回收已发放奖励；应用后生效</span>' +
      '</div>' +
    '</div>';
  }

  function renderColonySection(s, liveMode) {
    var resourcesHtml = '<div class="trn-colony-res-block">' +
      '<div class="trn-colony-block-head"><h4>殖民地资源</h4><small>' +
      (liveMode ? "八种资源的当前总量，应用后立即更新" : "八种资源的当前总量") + '</small></div>' +
      '<div class="trn-res-grid">';
    (s.resources || []).forEach(function (res) {
      var val = state.draft.resources[res.id];
      resourcesHtml += '<div class="trn-res-item" data-res="' + esc(res.id) + '">' +
        '<b class="trn-res-name">' + esc(res.name) + '</b>' +
        '<input type="number" min="0" max="99999999" step="1" value="' + esc(val) + '">' +
      '</div>';
    });
    resourcesHtml += '</div></div>';

    if (liveMode) {
      return resourcesHtml +
        '<p class="trn-hint">殖民地三项属性、已建项目与发展事件请切换到“存档修改”模式修改；进程内修改只支持这里的殖民地资源总量。</p>';
    }

    var colonies = orderedColonies(s.colonies || []);
    if (!colonies.length) {
      return resourcesHtml + '<p class="trn-colony-empty">当前存档尚未收复殖民地。</p>';
    }

    var selectedBp = state.colonySelected;
    var selectedCol = colonies.filter(function (col) { return col.blueprint === selectedBp; })[0];
    if (!selectedCol) {
      selectedCol = colonies[0];
      selectedBp = selectedCol.blueprint;
      state.colonySelected = selectedBp;
    }
    state.draft.colonies = state.draft.colonies || {};
    var colDraft = state.draft.colonies[selectedBp];
    if (!colDraft) {
      colDraft = { stats: {}, deleteProjects: [], resetDevelopment: [] };
      state.draft.colonies[selectedBp] = colDraft;
    }
    colDraft.stats = colDraft.stats || {};
    if (!Array.isArray(colDraft.deleteProjects)) colDraft.deleteProjects = [];
    if (!Array.isArray(colDraft.resetDevelopment)) colDraft.resetDevelopment = [];
    COLONY_STAT_DEFS.forEach(function (def) {
      if (colDraft.stats[def.key] == null) {
        colDraft.stats[def.key] = String((selectedCol.stats || {})[def.key] != null ? selectedCol.stats[def.key] : 0);
      }
    });

    var listHtml = '<div class="trn-colony-list">';
    colonies.forEach(function (col) {
      var pending = 0;
      var pendingDev = 0;
      var itemDraft = state.draft.colonies[col.blueprint];
      if (itemDraft && Array.isArray(itemDraft.deleteProjects)) pending = itemDraft.deleteProjects.length;
      if (itemDraft && Array.isArray(itemDraft.resetDevelopment)) pendingDev = itemDraft.resetDevelopment.length;
      listHtml += '<button type="button" class="trn-colony-tab' + (col.blueprint === selectedBp ? " active" : "") + '" data-colony-pick="' + esc(col.blueprint) + '">' +
        '<span>' + esc(colonyTitle(col.blueprint)) + '</span>' +
        '<span class="lvl">' + (col.projects || []).length + ' 项目' +
          (pending ? ' · 待删 ' + pending : '') +
          (pendingDev ? ' · 待重置 ' + pendingDev : '') +
        '</span>' +
      '</button>';
    });
    listHtml += '</div>';

    var statsHtml = '<div class="trn-colony-stats">';
    COLONY_STAT_DEFS.forEach(function (def) {
      var val = colDraft.stats[def.key];
      statsHtml += '<label class="trn-colony-stat">' +
        '<span>' + def.label + '</span>' +
        '<input type="number" min="0" max="10" step="1" data-colony-stat="' + def.key + '" value="' + esc(val) + '">' +
      '</label>';
    });
    statsHtml += '</div>';

    var projectList = (selectedCol.projects || []).filter(function (p) {
      return colDraft.deleteProjects.indexOf(p.id) < 0;
    });
    if (state.colonyProjectSelected && !projectList.some(function (p) { return p.id === state.colonyProjectSelected; })) {
      state.colonyProjectSelected = "";
    }

    var devRecord = selectedCol.development || {};
    var devCompleted = (devRecord.completed || []).map(function (id) { return String(id || "").toLowerCase(); });
    var devActive = (devRecord.active || []).map(function (id) { return String(id || "").toLowerCase(); });
    var devEvents = developmentEventList().filter(function (ev) {
      return ev && ev.colonyId === selectedBp;
    }).sort(function (a, b) {
      return (Number(a.rank) || 0) - (Number(b.rank) || 0);
    });
    var devByRank = {};
    devEvents.forEach(function (ev) {
      var rankNum = Number(ev.rank) || 0;
      if (rankNum >= 1 && rankNum <= 5 && !devByRank[rankNum]) devByRank[rankNum] = ev;
    });
    var stagedResetKeys = colDraft.resetDevelopment.map(devResetKey).filter(Boolean);
    if (state.colonyDevSelected && !devEvents.some(function (ev) {
      return String(ev.blueprintId || "").trim().toLowerCase() === state.colonyDevSelected;
    })) {
      state.colonyDevSelected = "";
    }

    var projectsHtml = "";
    var rankGroups = {};
    projectList.forEach(function (p) {
      var meta = (colonyData().projects || {})[p.id] || {};
      var rank = Number(meta.rank) || 0;
      if (rank < 1 || rank > 5) rank = 0;
      if (!rankGroups[rank]) rankGroups[rank] = [];
      rankGroups[rank].push(p);
    });
    var hasRankContent = false;
    [1, 2, 3, 4, 5, 0].forEach(function (rank) {
      var items = rankGroups[rank] || [];
      var devEv = rank >= 1 ? devByRank[rank] : null;
      if (!items.length && !devEv) return;
      hasRankContent = true;
      var rankLabel = rank ? (COLONY_RANK_LABELS[rank - 1] + "项目") : "其他项目";
      var devHtml = "";
      var devKey = "";
      if (devEv) {
        devKey = String(devEv.blueprintId || "").trim().toLowerCase();
        var isCompleted = devCompleted.indexOf(devKey) >= 0;
        var isActive = !isCompleted && devActive.indexOf(String(devEv.dialogId || "").toLowerCase()) >= 0;
        var isStaged = stagedResetKeys.indexOf(devKey) >= 0;
        var devActivePanel = state.colonyDevSelected === devKey;
        var fullText = developmentEventText(devEv, 0);
        var preview = developmentEventText(devEv, 34) || "（无摘要）";
        var stateCls = isStaged ? "is-reset" : (isCompleted ? "is-completed" : (isActive ? "is-active" : "is-pending"));
        var stateLabel = isStaged ? "待重置" : (isCompleted ? "已完成" : (isActive ? "进行中" : "未触发"));
        var actionHtml = "";
        if (isStaged) {
          actionHtml = '<button type="button" class="trn-colony-dev-reset" data-colony-undo-dev="' + esc(devKey) + '" title="撤销重置">撤销</button>';
        } else if (isCompleted || isActive) {
          actionHtml = '<button type="button" class="trn-colony-dev-reset" data-colony-reset-dev="' + esc(devKey) + '" title="从存档中移除这条发展事件的完成/进行记录">重置</button>';
        }
        devHtml = '<div class="trn-colony-dev-chip ' + stateCls + (devActivePanel ? " active" : "") +
            '" data-colony-dev-open="' + esc(devKey) + '" title="' + esc("点击查看奖励：" + fullText) + '">' +
          '<span class="trn-colony-dev-label">发展事件</span>' +
          '<span class="trn-colony-dev-text">' + esc(preview) + '</span>' +
          '<span class="trn-colony-dev-state">' + stateLabel + '</span>' +
          actionHtml +
        '</div>';
      }
      projectsHtml += '<div class="trn-colony-rank-head"><span>' + rankLabel + '</span><small>' + items.length + ' 项</small>' +
        '<span class="trn-colony-rank-line"></span>' + devHtml + '</div>';
      if (devEv && state.colonyDevSelected === devKey) {
        projectsHtml += renderDevelopmentDetail(devEv);
      }
      items.forEach(function (p) {
        var active = state.colonyProjectSelected === p.id;
        var title = projectTitle(p.id);
        projectsHtml += '<div class="trn-colony-project-wrap">' +
          '<div class="trn-colony-project-row">' +
            '<button type="button" class="trn-colony-project' + (active ? " active" : "") + '" data-colony-project="' + esc(p.id) + '">' +
              '<span class="trn-colony-project-name" title="' + esc(title) + '">' + esc(title) + '</span>' +
              '<span class="trn-colony-project-deps">' + projectDepsHtml(p.id) + '</span>' +
              '<span class="trn-colony-project-state' + (p.finished ? " is-done" : "") + '">' + (p.finished ? "已建完" : "建造中") + '</span>' +
            '</button>' +
            (p.finished
              ? '<button type="button" class="trn-colony-project-del" data-colony-delete-project="' + esc(p.id) + '" title="将该项目加入待删除，应用修改后从存档移除">删除</button>'
              : '') +
          '</div>';
        if (active) projectsHtml += renderProjectDetail(p.id, p);
        projectsHtml += '</div>';
      });
    });
    if (!hasRankContent) {
      projectsHtml = '<p class="trn-colony-empty">该殖民地暂无已建项目或发展事件。</p>';
    }

    var pendingHtml = "";
    if (colDraft.deleteProjects.length) {
      pendingHtml = '<div class="trn-colony-pending"><span>待删除项目：</span>' +
        colDraft.deleteProjects.map(function (pid) {
          return '<button type="button" class="trn-colony-undo" data-colony-undo-project="' + esc(pid) + '" title="点击撤销删除">' +
            esc(projectTitle(pid)) + ' ✕</button>';
        }).join("") + '</div>';
    }

    var canReset = projectList.length > 0;
    var mainHtml = '<div class="trn-colony-main">' +
      '<div class="trn-colony-main-head">' +
        '<div><b>' + esc(colonyTitle(selectedBp)) + '</b></div>' +
        '<button type="button" class="trn-btn danger" id="trnColonyReset"' + (canReset ? "" : " disabled") +
          ' title="删除该殖民地全部已建项目；不重置发展事件">重置整个殖民地</button>' +
      '</div>' +
      statsHtml +
      pendingHtml +
      '<div class="trn-colony-panel-title">项目与发展事件 <small>点击项目或发展事件查看描述与奖励；发展事件可重置</small></div>' +
      '<div class="trn-colony-projects">' + projectsHtml + '</div>' +
    '</div>';

    return resourcesHtml +
      '<div class="trn-colony-layout">' + listHtml + mainHtml + '</div>';
  }

  function render(opts) {
    opts = opts || {};
    var scrollBefore = null;
    if (opts.preserveScroll && root) {
      var bodyBefore = root.querySelector(".trn-body");
      var projectsBefore = els.content ? els.content.querySelector(".trn-colony-projects") : null;
      scrollBefore = {
        body: bodyBefore ? bodyBefore.scrollTop : 0,
        projects: projectsBefore ? projectsBefore.scrollTop : 0
      };
    }
    updateChrome();
    updateHeaderMeta();
    var s = state.summary;
    if (!s) {
      els.empty.hidden = false;
      els.content.hidden = true;
      els.footer.hidden = true;
      els.reload.hidden = true;
      renderEmpty();
      return;
    }
    els.empty.hidden = true;
    els.content.hidden = false;
    els.footer.hidden = false;
    els.reload.hidden = state.mode === "live";

    var statMeta = s.statMeta || [];
    var characters = s.characters || [];
    var selected = state.selected;
    var ch = characters.filter(function (c) { return c.uid === selected; })[0] || characters[0];
    if (ch) state.selected = ch.uid;

    var html = "";
    var liveMode = state.mode === "live";

    /* 角色与主义 */
    html += '<section class="trn-card trn-character-card">' +
      '<div class="trn-card-head"><h3>角色与主义</h3><small>主义点数只作用于主角；属性可改主角与队友</small></div>' +
      '<div class="trn-char-layout">' +
        '<div class="trn-char-list" id="trnCharList">';
    characters.forEach(function (item) {
      html += '<button type="button" class="trn-char-tab' + (item.uid === state.selected ? " active" : "") + (item.main ? " main" : "") + '" data-uid="' + esc(item.uid) + '">' +
        '<span>' + esc(item.name) + (item.main ? '<span class="tag">主角</span>' : '') + '</span>' +
        '<span class="lvl">等级 ' + esc(item.level) + '</span>' +
      '</button>';
    });
    html += '</div><div class="trn-char-main">';

    if (ch) {
      html += '<div class="trn-char-title"><b>' + esc(ch.name) + '</b><span>等级 ' + esc(ch.level) + ' · ' + (ch.inParty ? "在队伍中" : "未在队伍") + '</span></div>';

      if (ch.main) {
        html += '<div class="trn-section-label">主义点数</div><div class="trn-conv-box"><div class="trn-conv-grid">';
        CONV_ORDER.forEach(function (key) {
          var item = s.convictions[key] || { name: key, points: 0 };
          var val = state.draft.convictions[key];
          var tier = tierOf(parseInt(val, 10) || 0);
          html += '<div class="trn-conv" data-conv="' + key + '">' +
            '<div class="trn-conv-name"><b>' + esc(item.name) + '</b><span class="trn-conv-tier" id="trnTier_' + key + '">' + esc(tier) + '</span></div>' +
            '<div class="trn-conv-input"><input type="number" min="0" max="99999" step="1" id="trnConv_' + key + '" value="' + esc(val) + '"><small>点</small></div>' +
          '</div>';
        });
        html += '</div>';
        if (liveMode) {
          html += '<p class="trn-hint">等级阈值：<b>15</b> 追随者、<b>45</b> 拥护者、<b>200</b> 信奉者、<b>300</b> 激进者、<b>500</b> 狂热者。' +
            '每条主义达到档位后会自动补齐对应的特性与能力，并解除“信奉者”对其他主义的封锁，<b>三条主义可以同时超过 200 并全部生效</b>。' +
            '应用后角色页面与属性会立即更新；如果角色界面仍显示旧的主义栏位，重新打开角色页面即可。</p>';
        } else {
          html += '<p class="trn-hint">等级阈值：<b>15</b> 追随者、<b>45</b> 拥护者、<b>200</b> 信奉者、<b>300</b> 激进者、<b>500</b> 狂热者。' +
            '原版规则下任意一条主义达到 <b>200（信奉者）</b>后，其他主义会被锁在 199 以下；这里只把数值写入新存档，读取后不会被压回去，' +
            '但之后在对话里其他主义继续增长时仍会被原规则拦住。要让三条主义同时真正生效（特性、能力与对话判定），请切换到“进程中修改”。</p>';
        }
        html += '</div>';
      }

      if (!ch.main) {
        var levels = state.draft.convictionLevels[ch.uid] || {};
        html += '<div class="trn-section-label">主义档位（可同时拉满并赋予特性）</div><div class="trn-sm-box">';
        CONV_ORDER.forEach(function (key) {
          var cname = (s.convictions[key] || {}).name || CONV_FALLBACK_NAMES[key] || key;
          var lv = parseInt(levels[key], 10) || 0;
          if (lv < 0) lv = 0;
          if (lv > 5) lv = 5;
          html += '<div class="trn-sm-row" data-sm-row="' + key + '">' +
            '<div class="trn-sm-head"><b>' + esc(cname) + '</b>' +
              '<span class="trn-sm-val" id="trnSmVal_' + key + '">' + lv + ' 档 · ' + CONV_TIER_NAMES[lv] + '</span></div>' +
            '<input type="range" min="0" max="5" step="1" class="trn-sm-range" data-comp-conv="' + key + '" value="' + lv + '">' +
            '<div class="trn-sm-ticks"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>' +
          '</div>';
        });
        html += '</div><p class="trn-hint">三条主义滑条可同时拉到 5 档。提高档位会为角色补齐 1 至当前档位的阶段标记与奖励特性，从而真正获得对应能力（例如教条 4 档的“至锐决心”）。' +
          (liveMode
            ? '进程内修改立即生效；把角色原本固定的主义档位调低后，重新读档时可能被角色自带特性补回。'
            : '存档修改会写入对应事实并移除高于目标档位的部分；调低角色原本固定的档位时，会同时切断原版特性的自动补回来源。') +
          '注意：主义能力随档位叠加，降低档位会收回高出的部分。</p>';
      }

      html += '<div class="trn-section-label">角色属性（含特征加成）</div><div class="trn-stat-grid">';
      statMeta.forEach(function (meta) {
        var val = (state.draft.attributes[ch.uid] || {})[meta.key];
        if (val == null) val = "";
        html += '<div class="trn-field" data-attr="' + meta.key + '">' +
          '<label>' + esc(meta.name) + '</label>' +
          '<input type="number" min="1" max="999" step="1" data-stat="' + meta.key + '" value="' + esc(val) + '">' +
        '</div>';
      });
      html += '</div>';
      html += '<p class="trn-hint">' + (liveMode
        ? '读取的是角色面板当前属性（含特征、天赋与装备增益）；修改后会自动换算并立即刷新。'
        : '读取的是角色面板属性（基础值 + 特征/天赋永久加成）；修改时自动换算写入新存档，读档后数值即为所填值。') + '</p>';

      var curPortrait = (state.draft.portraits && state.draft.portraits[ch.uid] != null)
        ? state.draft.portraits[ch.uid] : (ch.portraitId || "");
      html += '<div class="trn-section-label">角色画像</div><div class="trn-portrait-row">' +
        '<div class="trn-portrait-thumb" id="trnPortraitThumb">' +
          (curPortrait
            ? '<img src="/api/trainer/portrait-image?id=' + encodeURIComponent(curPortrait) + '&kind=Small" alt="">'
            : '<span>原版画像</span>') +
        '</div><div class="trn-portrait-side">' +
          '<div class="trn-portrait-current" id="trnPortraitCurrent">当前：' + (curPortrait ? esc(curPortrait) : "原版画像") + '</div>' +
          '<div class="trn-portrait-actions">' +
            '<button type="button" class="trn-btn" id="trnOpenPicker">选择画像</button>' +
            '<button type="button" class="trn-btn" id="trnResetPortrait">恢复原版</button>' +
          '</div><p class="trn-hint">' +
          (liveMode
            ? '点击“选择画像”在独立界面里挑选；选定后点击“立即应用修改”，游戏内主角或队友的画像会马上替换。'
            : '点击“选择画像”在独立界面里挑选；选定后点击“生成修改后的存档”，新存档里的主角或队友会使用所选画像。读取存档后，立绘才会改变。') +
          ' 最后一张加号卡片可直接进入一键裁剪。</p></div></div>';
    }
    html += '</div></div></section>';

    if (liveMode) {
      var skillPass = !!(state.draft.skillChecksAlwaysPass != null ? state.draft.skillChecksAlwaysPass : s.skillChecksAlwaysPass);
      var skipSpace = !!(state.draft.autoSkipSpaceCombat != null ? state.draft.autoSkipSpaceCombat : s.autoSkipSpaceCombat);
      html += '<section class="trn-card trn-switch-card">' +
        '<div class="trn-card-head"><h3>便捷开关</h3><small>进程内修改专用</small></div>' +
        '<label class="trn-toggle-row">' +
          '<input type="checkbox" id="trnSkillPass"' + (skillPass ? " checked" : "") + '>' +
          '<span class="trn-toggle-text"><b>技能检定必定通过</b>' +
          '<small>仅战斗外生效：不改技能面板与掷骰显示，对话、书页事件和探索互动中的玩家方检定直接判定成功；进入战斗后自动恢复正常检定。</small></span>' +
        '</label>' +
        '<label class="trn-toggle-row">' +
          '<input type="checkbox" id="trnSkipSpace"' + (skipSpace ? " checked" : "") + '>' +
          '<span class="trn-toggle-text"><b>自动跳过太空战</b>' +
          '<small>敌舰靠近时直接判定胜利并结算舰船经验与战利品，不进入太空战界面；若遇到剧情太空战异常，可临时关闭此开关后重新触发。</small></span>' +
        '</label>' +
        '<p class="trn-hint">开启后点击“立即应用修改”生效；关闭后恢复正常流程。</p>' +
      '</section>';
    }

    /* 杂项：利润因子 + 导航者洞察 + 常用物品数量 */
    var navBase = s.navigatorInsight != null ? s.navigatorInsight : 0;
    var navVal = state.draft.navigatorInsight != null ? state.draft.navigatorInsight : navBase;
    var itemRows = (s.items || {});
    var miscItemsHtml = MISC_ITEMS.map(function (item) {
      var base = itemRows[item.id] != null ? itemRows[item.id] : 0;
      var value = state.draft.items && state.draft.items[item.id] != null ? state.draft.items[item.id] : base;
      return '<div class="trn-res-item" data-misc-item="' + esc(item.id) + '">' +
        '<b class="trn-res-name">' + esc(item.name) + '</b>' +
        '<input type="number" min="0" max="' + esc(item.max) + '" step="1" data-misc-item="' + esc(item.id) + '" value="' + esc(value) + '" aria-label="' + esc(item.name) + '数量">' +
      '</div>';
    }).join("");
    html += '<section class="trn-card">' +
      '<div class="trn-card-head"><h3>杂项</h3><small>利润因子、导航者洞察与常用物品数量</small></div>' +
      '<div class="trn-misc-grid">' +
        '<div class="trn-subcard">' +
          '<div class="trn-subcard-head"><h4>利润因子</h4><small>游戏当前值：<b>' + esc(s.profitFactor) + '</b></small></div>' +
          '<div class="trn-inline-row">' +
            '<div class="trn-big-value" id="trnPfShow">' + esc(state.draft.profitFactor != null ? state.draft.profitFactor : s.profitFactor) + '</div>' +
            '<span class="trn-current">改为</span>' +
            '<input class="trn-big-input" id="trnProfit" type="number" min="0" max="999999" step="1" value="' + esc(state.draft.profitFactor != null ? state.draft.profitFactor : s.profitFactor) + '">' +
          '</div>' +
        '</div>' +
        '<div class="trn-subcard">' +
          '<div class="trn-subcard-head"><h4>导航者洞察</h4><small>游戏当前值：<b>' + esc(navBase) + '</b></small></div>' +
          '<div class="trn-inline-row">' +
            '<div class="trn-big-value" id="trnNavShow">' + esc(navVal) + '</div>' +
            '<span class="trn-current">改为</span>' +
            '<input class="trn-big-input" id="trnNavigator" type="number" min="0" max="999999" step="1" value="' + esc(navVal) + '">' +
          '</div>' +
        '</div>' +
        '<div class="trn-subcard trn-misc-items">' +
          '<div class="trn-subcard-head"><h4>常用物品</h4><small>' +
            (liveMode ? "背包内数量，应用后立即更新" : "背包内数量") +
          '</small></div>' +
          '<div class="trn-misc-item-grid">' + miscItemsHtml + '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

    /* 商人声望 */
    var repBase = s.reputation || {};
    var repDraft = state.draft.reputation || {};
    var repRows = REP_FACTIONS.map(function (faction) {
      var base = repBase[faction.id] != null ? repBase[faction.id] : 0;
      var value = repDraft[faction.id] != null ? repDraft[faction.id] : base;
      return '<label class="trn-rep-row">' +
        '<span class="trn-rep-name" title="' + esc(faction.name) + '">' + esc(faction.name) + '</span>' +
        '<input class="trn-rep-input" type="number" min="0" max="9999999" step="1" data-rep-id="' + esc(faction.id) + '" value="' + esc(value) + '" title="' + esc(faction.name) + '">' +
      '</label>';
    }).join("");
    html += '<section class="trn-card">' +
      '<div class="trn-card-head"><h3>商人声望</h3><small>对应各派系商人声望点数</small></div>' +
      '<div class="trn-rep-list">' + repRows + '</div>' +
    '</section>';

    /* 殖民地：资源 + 属性 / 项目 / 发展事件 */
    html += '<section class="trn-card trn-colony-card">' +
      '<div class="trn-card-head"><h3>殖民地</h3><small>' +
        (liveMode
          ? "进程内模式可改殖民地资源总量；属性与项目需用存档修改"
          : "资源、三项属性与已建项目；修改后连同其他改动生成新存档") +
      '</small></div>' +
      renderColonySection(s, liveMode) +
    '</section>';

    els.content.innerHTML = html;

    /* 事件绑定 */
    els.content.querySelectorAll(".trn-char-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selected = btn.getAttribute("data-uid");
        render();
        updateDirtyUi();
      });
    });

    var openPicker = $("trnOpenPicker");
    bindPortraitThumbFallback();
    if (openPicker && ch) {
      openPicker.addEventListener("click", function () {
        openPortraitPicker(ch.uid);
      });
    }
    var resetPortrait = $("trnResetPortrait");
    if (resetPortrait && ch) {
      resetPortrait.addEventListener("click", function () {
        setDraftPortrait(ch.uid, "");
      });
    }

    CONV_ORDER.forEach(function (key) {
      var input = $("trnConv_" + key);
      if (!input) return;
      input.addEventListener("input", function () {
        state.draft.convictions[key] = input.value;
        $("trnTier_" + key).textContent = tierOf(parseInt(input.value, 10) || 0);
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("input[data-comp-conv]").forEach(function (input) {
      input.addEventListener("input", function () {
        if (!state.selected) return;
        var key = input.getAttribute("data-comp-conv");
        var lv = Math.max(0, Math.min(5, parseInt(input.value, 10) || 0));
        state.draft.convictionLevels[state.selected] = state.draft.convictionLevels[state.selected] || {};
        state.draft.convictionLevels[state.selected][key] = lv;
        var label = $("trnSmVal_" + key);
        if (label) label.textContent = lv + ' 档 · ' + CONV_TIER_NAMES[lv];
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("input[data-stat]").forEach(function (input) {
      input.addEventListener("input", function () {
        if (!state.selected) return;
        state.draft.attributes[state.selected] = state.draft.attributes[state.selected] || {};
        state.draft.attributes[state.selected][input.getAttribute("data-stat")] = input.value;
        updateDirtyUi();
      });
    });

    var pf = $("trnProfit");
    var skillPassInput = $("trnSkillPass");
    if (skillPassInput) {
      skillPassInput.addEventListener("change", function () {
        state.draft.skillChecksAlwaysPass = !!skillPassInput.checked;
        updateDirtyUi();
      });
    }
    var skipSpaceInput = $("trnSkipSpace");
    if (skipSpaceInput) {
      skipSpaceInput.addEventListener("change", function () {
        state.draft.autoSkipSpaceCombat = !!skipSpaceInput.checked;
        updateDirtyUi();
      });
    }
    if (pf) {
      pf.addEventListener("input", function () {
        state.draft.profitFactor = pf.value;
        $("trnPfShow").textContent = pf.value;
        updateDirtyUi();
      });
    }

    var navInput = $("trnNavigator");
    if (navInput) {
      navInput.addEventListener("input", function () {
        state.draft.navigatorInsight = navInput.value;
        $("trnNavShow").textContent = navInput.value;
        updateDirtyUi();
      });
    }

    root.querySelectorAll(".trn-rep-input").forEach(function (input) {
      input.addEventListener("input", function () {
        var fid = input.getAttribute("data-rep-id");
        if (!fid) return;
        state.draft.reputation[fid] = input.value;
        updateDirtyUi();
      });
    });

    root.querySelectorAll("input[data-misc-item]").forEach(function (input) {
      input.addEventListener("input", function () {
        var id = input.getAttribute("data-misc-item");
        if (!id) return;
        state.draft.items[id] = input.value;
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll(".trn-res-item").forEach(function (item) {
      var input = item.querySelector("input");
      input.addEventListener("input", function () {
        state.draft.resources[item.getAttribute("data-res")] = input.value;
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.colonySelected = btn.getAttribute("data-colony-pick") || "";
        state.colonyProjectSelected = "";
        state.colonyDevSelected = "";
        render({ preserveScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-project]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pid = btn.getAttribute("data-colony-project") || "";
        state.colonyProjectSelected = state.colonyProjectSelected === pid ? "" : pid;
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-dev-open]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var key = String(chip.getAttribute("data-colony-dev-open") || "").trim().toLowerCase();
        if (!key) return;
        state.colonyDevSelected = state.colonyDevSelected === key ? "" : key;
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-delete-project]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var bp = state.colonySelected;
        if (!bp) return;
        var colDraft = state.draft.colonies[bp];
        if (!colDraft) return;
        colDraft.deleteProjects = colDraft.deleteProjects || [];
        var pid = btn.getAttribute("data-colony-delete-project") || "";
        if (pid && colDraft.deleteProjects.indexOf(pid) < 0) colDraft.deleteProjects.push(pid);
        state.colonyProjectSelected = "";
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-undo-project]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var bp = state.colonySelected;
        var colDraft = bp && state.draft.colonies[bp];
        if (!colDraft || !Array.isArray(colDraft.deleteProjects)) return;
        var pid = btn.getAttribute("data-colony-undo-project") || "";
        colDraft.deleteProjects = colDraft.deleteProjects.filter(function (id) { return id !== pid; });
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-reset-dev]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        if (event && event.stopPropagation) event.stopPropagation();
        var bp = state.colonySelected;
        if (!bp) return;
        var colDraft = state.draft.colonies[bp];
        if (!colDraft) return;
        var key = String(btn.getAttribute("data-colony-reset-dev") || "").trim().toLowerCase();
        if (!key) return;
        var ev = developmentEventList().filter(function (item) {
          return item && item.colonyId === bp && String(item.blueprintId || "").trim().toLowerCase() === key;
        })[0];
        if (!ev) return;
        colDraft.resetDevelopment = Array.isArray(colDraft.resetDevelopment) ? colDraft.resetDevelopment : [];
        if (!colDraft.resetDevelopment.some(function (item) { return devResetKey(item) === key; })) {
          colDraft.resetDevelopment.push({
            blueprintId: key,
            dialogId: String(ev.dialogId || "").trim().toLowerCase()
          });
        }
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    els.content.querySelectorAll("[data-colony-undo-dev]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        if (event && event.stopPropagation) event.stopPropagation();
        var bp = state.colonySelected;
        var colDraft = bp && state.draft.colonies[bp];
        if (!colDraft || !Array.isArray(colDraft.resetDevelopment)) return;
        var key = String(btn.getAttribute("data-colony-undo-dev") || "").trim().toLowerCase();
        colDraft.resetDevelopment = colDraft.resetDevelopment.filter(function (item) {
          return devResetKey(item) !== key;
        });
        render({ preserveScroll: true, preserveProjectScroll: true });
        updateDirtyUi();
      });
    });

    var colonyReset = $("trnColonyReset");
    if (colonyReset && !colonyReset.disabled) {
      colonyReset.addEventListener("click", function () {
        var bp = state.colonySelected;
        var col = (state.summary.colonies || []).filter(function (item) { return item.blueprint === bp; })[0];
        var colDraft = bp && state.draft.colonies[bp];
        if (!col || !colDraft) return;
        colDraft.deleteProjects = colDraft.deleteProjects || [];
        (col.projects || []).forEach(function (p) {
          if (p && p.id && colDraft.deleteProjects.indexOf(p.id) < 0) colDraft.deleteProjects.push(p.id);
        });
        state.colonyProjectSelected = "";
        render({ preserveScroll: true });
        updateDirtyUi();
      });
    }

    els.content.querySelectorAll("input[data-colony-stat]").forEach(function (input) {
      input.addEventListener("input", function () {
        var bp = state.colonySelected;
        var colDraft = bp && state.draft.colonies[bp];
        if (!colDraft) return;
        colDraft.stats = colDraft.stats || {};
        colDraft.stats[input.getAttribute("data-colony-stat")] = input.value;
        updateDirtyUi();
      });
    });

    if (scrollBefore) {
      var bodyAfter = root.querySelector(".trn-body");
      if (bodyAfter) bodyAfter.scrollTop = scrollBefore.body;
      if (opts.preserveProjectScroll) {
        var projectsAfter = els.content.querySelector(".trn-colony-projects");
        if (projectsAfter) projectsAfter.scrollTop = scrollBefore.projects;
      }
    }

    updateDirtyUi();
  }

  function normalizeNumber(raw, integer) {
    var text = String(raw == null ? "" : raw).trim();
    if (!text) return null;
    var num = Number(text);
    if (!isFinite(num)) return null;
    if (integer) {
      if (Math.floor(num) !== num) return null;
      return num;
    }
    return Math.round(num * 100) / 100;
  }

  /* 校验草稿里的数值，失败时抛出可直接展示给用户的提示。 */
  function validateDraft() {
    var s = state.summary;
    var d = state.draft;
    var pf = normalizeNumber(d.profitFactor != null ? d.profitFactor : s.profitFactor, false);
    if (pf == null) throw new Error("利润因子需要填写数字");
    if (pf < 0 || pf > 999999) throw new Error("利润因子需要在 0 到 999999 之间");
    var navBase = s.navigatorInsight != null ? s.navigatorInsight : 0;
    var nav = normalizeNumber(d.navigatorInsight != null ? d.navigatorInsight : navBase, true);
    if (nav == null) throw new Error("导航者洞察需要填写整数");
    if (nav < 0 || nav > 999999) throw new Error("导航者洞察需要在 0 到 999999 之间");
    var itemBase = s.items || {};
    var itemDraft = d.items || {};
    MISC_ITEMS.forEach(function (item) {
      var raw = itemDraft[item.id] != null ? itemDraft[item.id] : (itemBase[item.id] != null ? itemBase[item.id] : 0);
      var value = normalizeNumber(raw, true);
      if (value == null) throw new Error(item.name + "数量需要填写整数");
      if (value < 0 || value > item.max) throw new Error(item.name + "数量需要在 0 到 " + item.max + " 之间");
    });
    var repBase = s.reputation || {};
    var repDraft = d.reputation || {};
    REP_FACTIONS.forEach(function (faction) {
      var raw = repDraft[faction.id] != null ? repDraft[faction.id] : (repBase[faction.id] != null ? repBase[faction.id] : 0);
      var value = normalizeNumber(raw, true);
      if (value == null) throw new Error(faction.name + "声望需要填写整数");
      if (value < 0 || value > 9999999) throw new Error(faction.name + "声望需要在 0 到 9999999 之间");
    });
    CONV_ORDER.forEach(function (key) {
      var label = (s.convictions[key] || {}).name || "主义";
      var val = normalizeNumber(d.convictions[key], true);
      if (val == null) throw new Error(label + "点数需要填写整数");
      if (val < 0 || val > 99999) throw new Error(label + "点数需要在 0 到 99999 之间");
    });
    (s.characters || []).forEach(function (ch) {
      var draftAttrs = (d.attributes || {})[ch.uid] || {};
      Object.keys(ch.attributes || {}).forEach(function (statKey) {
        var val = normalizeNumber(draftAttrs[statKey] != null ? draftAttrs[statKey] : ch.attributes[statKey], true);
        if (val == null) throw new Error(ch.name + "的属性需要填写整数");
        if (val < 1 || val > 999) throw new Error(ch.name + "的属性需要在 1 到 999 之间");
      });
      if (!ch.main) {
        var lvls = (d.convictionLevels || {})[ch.uid] || {};
        CONV_ORDER.forEach(function (key) {
          var lv = parseInt(lvls[key] != null ? lvls[key] : ((ch.convictionLevels || {})[key] || 0), 10);
          if (!isFinite(lv) || lv < 0 || lv > 5) throw new Error(ch.name + "的主义档位需要在 0 到 5 之间");
        });
      }
    });
    (s.resources || []).forEach(function (res) {
      var val = normalizeNumber(d.resources[res.id], true);
      if (val == null) throw new Error(res.name + "数量需要填写整数");
      if (val < 0 || val > 99999999) throw new Error(res.name + "数量需要在 0 到 99999999 之间");
    });
    if (state.mode === "save") {
      (s.colonies || []).forEach(function (col) {
        var colDraft = (d.colonies || {})[col.blueprint] || {};
        var statDraft = colDraft.stats || {};
        COLONY_STAT_DEFS.forEach(function (def) {
          var base = (col.stats || {})[def.key] != null ? col.stats[def.key] : 0;
          var raw = statDraft[def.key] != null ? statDraft[def.key] : base;
          var val = normalizeNumber(raw, true);
          if (val == null) throw new Error(colonyTitle(col.blueprint) + "的" + def.label + "需要填写整数");
          if (val < 0 || val > 10) throw new Error(colonyTitle(col.blueprint) + "的" + def.label + "需要在 0 到 10 之间");
        });
      });
    }
  }

  function buildEditsStrict() {
    validateDraft();
    var s = state.summary;
    var d = state.draft;
    var edits = {};
    var skillPassTarget = !!(d.skillChecksAlwaysPass != null ? d.skillChecksAlwaysPass : s.skillChecksAlwaysPass);
    if (skillPassTarget !== !!s.skillChecksAlwaysPass) edits.skillChecksAlwaysPass = skillPassTarget;
    var skipSpaceTarget = !!(d.autoSkipSpaceCombat != null ? d.autoSkipSpaceCombat : s.autoSkipSpaceCombat);
    if (skipSpaceTarget !== !!s.autoSkipSpaceCombat) edits.autoSkipSpaceCombat = skipSpaceTarget;
    var pf = normalizeNumber(d.profitFactor != null ? d.profitFactor : s.profitFactor, false);
    if (pf !== normalizeNumber(s.profitFactor, false)) edits.profitFactor = pf;

    var navBase = s.navigatorInsight != null ? s.navigatorInsight : 0;
    var nav = normalizeNumber(d.navigatorInsight != null ? d.navigatorInsight : navBase, true);
    if (nav !== normalizeNumber(navBase, true)) edits.navigatorInsight = nav;

    var itemBase = s.items || {};
    var itemDraft = d.items || {};
    var itemEdits = {};
    var hasItemEdit = false;
    MISC_ITEMS.forEach(function (item) {
      var base = normalizeNumber(itemBase[item.id] != null ? itemBase[item.id] : 0, true);
      var raw = itemDraft[item.id] != null ? itemDraft[item.id] : base;
      var value = normalizeNumber(raw, true);
      if (value !== base) { itemEdits[item.id] = value; hasItemEdit = true; }
    });
    if (hasItemEdit) edits.items = itemEdits;

    var repBase = s.reputation || {};
    var repDraft = d.reputation || {};
    var repChanged = {};
    REP_FACTIONS.forEach(function (faction) {
      var base = normalizeNumber(repBase[faction.id] != null ? repBase[faction.id] : 0, true);
      var value = normalizeNumber(repDraft[faction.id] != null ? repDraft[faction.id] : base, true);
      if (value !== base) repChanged[faction.id] = value;
    });
    if (Object.keys(repChanged).length) edits.reputation = repChanged;

    var convict = {};
    var hasConvict = false;
    CONV_ORDER.forEach(function (key) {
      var val = normalizeNumber(d.convictions[key], true);
      var base = normalizeNumber((s.convictions[key] || {}).points, true);
      if (val !== base) { convict[key] = val; hasConvict = true; }
    });
    if (hasConvict) edits.convictions = convict;

    var attrEdits = {};
    var hasAttr = false;
    (s.characters || []).forEach(function (ch) {
      var draftAttrs = (d.attributes || {})[ch.uid] || {};
      var result = {};
      var changed = false;
      Object.keys(ch.attributes || {}).forEach(function (statKey) {
        var val = normalizeNumber(draftAttrs[statKey] != null ? draftAttrs[statKey] : ch.attributes[statKey], true);
        if (val !== normalizeNumber(ch.attributes[statKey], true)) { result[statKey] = val; changed = true; }
      });
      if (changed) { attrEdits[ch.uid] = result; hasAttr = true; }
    });
    if (hasAttr) edits.attributes = attrEdits;

    var portraitEdits = {};
    var hasPortrait = false;
    (s.characters || []).forEach(function (ch) {
      var basePortrait = ch.portraitId || "";
      var draftPortrait = (d.portraits && d.portraits[ch.uid] != null) ? (d.portraits[ch.uid] || "") : basePortrait;
      if (draftPortrait !== basePortrait) {
        portraitEdits[ch.uid] = draftPortrait;
        hasPortrait = true;
      }
    });
    if (hasPortrait) edits.portraits = portraitEdits;

    var compConvEdits = {};
    var hasCompConv = false;
    (s.characters || []).forEach(function (ch) {
      if (ch.main) return;
      var baseLevels = ch.convictionLevels || {};
      var draftLevels = (d.convictionLevels || {})[ch.uid] || {};
      var result = {};
      var changed = false;
      CONV_ORDER.forEach(function (key) {
        var base = parseInt(baseLevels[key], 10) || 0;
        var lv = parseInt(draftLevels[key] != null ? draftLevels[key] : base, 10);
        if (!isFinite(lv)) lv = base;
        if (lv !== base) { result[key] = lv; changed = true; }
      });
      if (changed) { compConvEdits[ch.uid] = result; hasCompConv = true; }
    });
    if (hasCompConv) edits.companionConvictions = compConvEdits;

    var resEdits = {};
    var hasRes = false;
    (s.resources || []).forEach(function (res) {
      var val = normalizeNumber(d.resources[res.id], true);
      if (val !== normalizeNumber(res.amount, true)) { resEdits[res.id] = val; hasRes = true; }
    });
    if (hasRes) edits.resources = resEdits;

    if (state.mode === "save") {
      var colonyEdits = {};
      var hasColony = false;
      (s.colonies || []).forEach(function (col) {
        var bp = col.blueprint;
        var colDraft = (d.colonies || {})[bp] || {};
        var statDraft = colDraft.stats || {};
        var baseStats = col.stats || {};
        var op = {};
        var changed = false;
        COLONY_STAT_DEFS.forEach(function (def) {
          var base = normalizeNumber(baseStats[def.key] != null ? baseStats[def.key] : 0, true);
          var val = normalizeNumber(statDraft[def.key] != null ? statDraft[def.key] : base, true);
          if (val !== base) { op[def.key] = val; changed = true; }
        });
        var deletes = Array.isArray(colDraft.deleteProjects) ? colDraft.deleteProjects.slice() : [];
        if (deletes.length) { op.deleteProjects = deletes; changed = true; }
        var resets = (Array.isArray(colDraft.resetDevelopment) ? colDraft.resetDevelopment : []).map(function (item) {
          return {
            blueprintId: String((item && item.blueprintId) || "").trim().toLowerCase(),
            dialogId: String((item && item.dialogId) || "").trim().toLowerCase()
          };
        }).filter(function (item) { return !!item.blueprintId; });
        if (resets.length) { op.resetDevelopment = resets; changed = true; }
        if (changed) { colonyEdits[bp] = op; hasColony = true; }
      });
      if (hasColony) edits.colonies = colonyEdits;
    }

    return edits;
  }

  function applyChanges() {
    if (state.busy || !state.summary) return;
    var edits;
    try {
      edits = buildEditsStrict();
    } catch (err) {
      toast(errText(err, "有内容填写不正确"), true);
      return;
    }
    var count = Object.keys(edits).length ? countEdits(edits) : 0;
    if (!count) { toast("还没有任何改动", true); return; }
    if (state.mode === "live") {
      applyChangesLive(edits);
    } else {
      applyChangesSave(edits);
    }
  }

  function applyChangesLive(edits) {
    if (!state.live.connected || !bridgeBase()) {
      toast("尚未连接游戏，请先检测连接", true);
      probeLive(true);
      return;
    }
    state.busy = true;
    els.apply.disabled = true;
    setStatus("正在写入游戏…", "");
    fetchWithTimeout(bridgeBase() + "/api/apply", 12000, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ edits: edits })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data || data.ok === false || !data.characters) {
          throw new Error((data && data.error) || "应用修改失败");
        }
        return data;
      });
    }).then(function (data) {
      state.busy = false;
      els.apply.disabled = false;
      applyLiveState(data, true);
      render();
      setStatus("修改已即时生效", "ok");
      toast("修改已即时生效", false);
    }).catch(function (err) {
      state.busy = false;
      els.apply.disabled = false;
      var message = errText(err, "应用修改失败");
      setStatus(message, "err");
      toast(message, true);
    });
  }

  function applyChangesSave(edits) {
    state.busy = true;
    els.apply.disabled = true;
    setStatus("正在写入新存档…", "");
    apiFetch("/api/trainer/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: state.token, edits: edits })
    }).then(function (data) {
      state.busy = false;
      els.apply.disabled = false;
      if (!data || !data.ok) throw new Error("写入失败");
      var name = data.saveName || data.name || "新存档";
      setStatus("已生成新存档：" + name, "ok");
      toast("已生成新存档：" + name + "（保存在原存档同一目录）", false);
    }).catch(function (err) {
      state.busy = false;
      els.apply.disabled = false;
      var message = errText(err, "写入失败");
      setStatus(message, "err");
      toast(message, true);
    });
  }

  function countEdits(edits) {
    var n = 0;
    if (edits.skillChecksAlwaysPass != null) n++;
    if (edits.autoSkipSpaceCombat != null) n++;
    if (edits.profitFactor != null) n++;
    if (edits.navigatorInsight != null) n++;
    n += Object.keys(edits.items || {}).length;
    if (edits.reputation) n += Object.keys(edits.reputation).length;
    n += Object.keys(edits.convictions || {}).length;
    n += Object.keys(edits.resources || {}).length;
    Object.keys(edits.colonies || {}).forEach(function (bp) {
      var op = edits.colonies[bp] || {};
      COLONY_STAT_DEFS.forEach(function (def) {
        if (op[def.key] != null) n++;
      });
      n += (op.deleteProjects || []).length;
      n += (op.resetDevelopment || []).length;
    });
    Object.keys(edits.attributes || {}).forEach(function (uid) {
      n += Object.keys(edits.attributes[uid] || {}).length;
    });
    n += Object.keys(edits.portraits || {}).length;
    Object.keys(edits.companionConvictions || {}).forEach(function (uid) {
      n += Object.keys(edits.companionConvictions[uid] || {}).length;
    });
    return n;
  }

  function bindEntry() {
    var openBtn = $("trainerQuickOpen");
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        open();
      });
    }
    var btn = $("trainerOpenBtn");
    if (btn && btn !== openBtn) {
      btn.addEventListener("click", function () {
        open();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindEntry);
  } else {
    bindEntry();
  }

  function bindPortraitThumbFallback() {
    var img = document.querySelector("#trnPortraitThumb img");
    if (!img) return;
    img.addEventListener("error", function () {
      var thumb = $("trnPortraitThumb");
      if (thumb) thumb.innerHTML = "<span>画像文件缺失</span>";
    });
  }

  function refreshPortraits() {
    return apiFetch("/api/trainer/portraits", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then(function (data) {
        if (data && data.ok && state.summary) {
          state.summary.portraits = data.portraits || [];
          if (state.summary && !state.busy) render();
        }
        return data;
      })
      .catch(function () { return null; });
  }

  function setDraftPortrait(uid, portraitId) {
    if (!state.draft.portraits) state.draft.portraits = {};
    state.draft.portraits[uid] = String(portraitId || "").trim();
    render();
    updateDirtyUi();
  }

  function portraitPickerList() {
    var list = ((state.summary && state.summary.portraits) || []).slice();
    list.sort(function (a, b) {
      return String(a.id || "").localeCompare(String(b.id || ""), undefined, { numeric: true, sensitivity: "base" });
    });
    var seen = {};
    list.forEach(function (item) { seen[item.id] = true; });
    return { list: list, seen: seen };
  }

  function closePortraitPicker() {
    var old = $("trnPortraitPicker");
    if (old) old.remove();
  }

  function clearDraftPortraitReferences(portraitId) {
    if (!state.draft) return;
    if (!state.draft.portraits) state.draft.portraits = {};
    var characters = (state.summary && state.summary.characters) || [];
    characters.forEach(function (character) {
      var effective = state.draft.portraits[character.uid] != null
        ? state.draft.portraits[character.uid]
        : (character.portraitId || "");
      if (effective === portraitId) state.draft.portraits[character.uid] = "";
    });
    if (state.selected && state.draft.portraits[state.selected] === portraitId) {
      state.draft.portraits[state.selected] = "";
    }
  }

  function confirmDeletePortrait(uid, portraitId) {
    var existing = $("trnPortraitDeleteConfirm");
    if (existing) existing.remove();

    var mask = document.createElement("div");
    mask.className = "trn-confirm-mask";
    mask.id = "trnPortraitDeleteConfirm";
    var box = document.createElement("div");
    box.className = "trn-confirm-box";
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-modal", "true");
    var title = document.createElement("div");
    title.className = "trn-confirm-title";
    title.textContent = "是否删除该头像（会同时删除本地文件）";
    var detail = document.createElement("div");
    detail.className = "trn-confirm-detail";
    detail.textContent = "Portraits\\" + portraitId;
    var actions = document.createElement("div");
    actions.className = "trn-confirm-actions";
    var cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "trn-btn";
    cancelBtn.textContent = "取消";
    var okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "trn-btn trn-btn-danger";
    okBtn.textContent = "删除";

    function closeConfirm() {
      document.removeEventListener("keydown", onKey, true);
      mask.remove();
    }
    function onKey(ev) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        closeConfirm();
      }
    }
    cancelBtn.addEventListener("click", closeConfirm);
    mask.addEventListener("click", function (ev) {
      if (ev.target === mask) closeConfirm();
    });
    okBtn.addEventListener("click", function () {
      okBtn.disabled = true;
      cancelBtn.disabled = true;
      detail.classList.remove("is-error");
      detail.textContent = "正在删除 " + portraitId + "…";
      apiFetch("/api/trainer/delete-portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: portraitId })
      })
        .then(function (data) {
          if (!data || !data.ok) throw new Error((data && data.error) || "删除失败");
          closeConfirm();
          if (state.summary) state.summary.portraits = data.portraits || [];
          clearDraftPortraitReferences(portraitId);
          render();
          updateDirtyUi();
          var picker = $("trnPortraitPicker");
          if (picker) {
            refreshPortraits().then(function () {
              if ($("trnPortraitPicker")) openPortraitPicker(uid);
            });
          } else {
            refreshPortraits();
          }
        })
        .catch(function (err) {
          okBtn.disabled = false;
          cancelBtn.disabled = false;
          detail.textContent = "删除失败：" + (err && err.message ? err.message : "未知错误");
          detail.classList.add("is-error");
        });
    });

    actions.append(cancelBtn, okBtn);
    box.append(title, detail, actions);
    mask.appendChild(box);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(mask);
    okBtn.focus();
  }

  function openPortraitPicker(uid) {
    closePortraitPicker();
    var currentCharacter = (state.summary && state.summary.characters || []).filter(function (item) {
      return item.uid === uid;
    })[0];
    var current = (state.draft.portraits && state.draft.portraits[uid] != null)
      ? state.draft.portraits[uid] : (currentCharacter ? currentCharacter.portraitId || "" : "");
    var pack = portraitPickerList();
    var list = pack.list;
    if (current && !pack.seen[current]) list.unshift({ id: current, missing: true });

    var mask = document.createElement("div");
    mask.className = "trn-picker-mask";
    mask.id = "trnPortraitPicker";
    var dialog = document.createElement("div");
    dialog.className = "trn-picker-dialog";

    var head = document.createElement("div");
    head.className = "trn-picker-head";
    var title = document.createElement("div");
    title.className = "trn-picker-title";
    title.textContent = "选择角色画像";
    var currentLabel = document.createElement("div");
    currentLabel.className = "trn-picker-current";
    currentLabel.textContent = current ? ("当前：" + current) : "当前：原版画像";
    var actions = document.createElement("div");
    actions.className = "trn-picker-actions";
    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "trn-btn";
    resetBtn.textContent = "恢复原版";
    resetBtn.addEventListener("click", function () {
      setDraftPortrait(uid, "");
      closePortraitPicker();
    });
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "trn-btn trn-close";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", "关闭");
    closeBtn.addEventListener("click", closePortraitPicker);
    actions.append(resetBtn, closeBtn);
    head.append(title, currentLabel, actions);

    var grid = document.createElement("div");
    grid.className = "trn-picker-grid";

    list.forEach(function (item) {
      var card = document.createElement("div");
      card.className = "trn-portrait-card" + (item.id === current ? " active" : "");
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      var thumb = document.createElement("div");
      thumb.className = "trn-portrait-card-thumb";
      if (item.missing) {
        thumb.innerHTML = "<span>文件缺失</span>";
      } else {
        var img = document.createElement("img");
        img.src = "/api/trainer/portrait-image?id=" + encodeURIComponent(item.id) + "&kind=Fulllength";
        img.alt = "";
        img.loading = "lazy";
        img.onerror = function () { thumb.innerHTML = "<span>文件缺失</span>"; };
        thumb.appendChild(img);
      }
      var name = document.createElement("div");
      name.className = "trn-portrait-card-name";
      name.textContent = item.id;
      if (item.id === current) {
        var badge = document.createElement("em");
        badge.className = "trn-portrait-card-badge";
        badge.textContent = "当前";
        name.appendChild(badge);
      }
      function chooseCard() {
        setDraftPortrait(uid, item.id);
        closePortraitPicker();
      }
      card.addEventListener("click", chooseCard);
      card.addEventListener("keydown", function (ev) {
        if (ev.target !== card) return;
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          chooseCard();
        }
      });
      card.append(thumb, name);
      if (!item.missing) {
        var deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "trn-portrait-card-delete";
        deleteBtn.textContent = "删除";
        deleteBtn.title = "删除该头像";
        deleteBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          confirmDeletePortrait(uid, item.id);
        });
        card.appendChild(deleteBtn);
      }
      grid.appendChild(card);
    });

    var addCard = document.createElement("button");
    addCard.type = "button";
    addCard.className = "trn-portrait-card add";
    addCard.innerHTML = '<span class="trn-portrait-add-icon">+</span><span class="trn-portrait-add-text">裁剪新画像</span>';
    addCard.addEventListener("click", function () {
      closePortraitPicker();
      if (window.KoronusPortraitCrop && typeof window.KoronusPortraitCrop.open === "function") {
        window.KoronusPortraitCrop.open();
      }
    });
    grid.appendChild(addCard);

    var body = document.createElement("div");
    body.className = "trn-picker-body";
    body.appendChild(grid);
    dialog.append(head, body);
    mask.appendChild(dialog);

    mask.addEventListener("click", function (event) {
      if (event.target === mask) closePortraitPicker();
    });
    document.body.appendChild(mask);
  }

  function usePortrait(portraitId) {
    var id = String(portraitId || "").trim();
    if (!id) return false;
    state.pendingPortrait = id;
    if (state.summary && state.selected) {
      setDraftPortrait(state.selected, id);
      state.pendingPortrait = "";
      return true;
    }
    return false;
  }

  window.RT_TRAINER = {
    open: open,
    close: close,
    reload: function () { open(state.mode === "save" ? "save" : "live"); },
    switchMode: switchMode,
    refreshPortraits: refreshPortraits,
    usePortrait: usePortrait
  };

  window.addEventListener("rt-portrait-saved", function (event) {
    var detail = event && event.detail ? event.detail : {};
    var id = detail.id ? String(detail.id) : "";
    if (!state.summary) return;
    refreshPortraits().then(function () {
      if (id) usePortrait(id);
    });
  });
})();