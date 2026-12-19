/* 装备图鉴购物车：收藏式保存、勾选、自动读取最新存档并写入新存档副本。 */
(function () {
  "use strict";
  if (window.KORONUS_CART) return;

  var ITEMS_KEY = "koronus:catalog-cart:v1";
  var API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  var apiBase = null;

  var state = {
    items: [],
    open: false,
    token: "",
    path: "",
    saveName: "",
    busy: false,
    reading: false,
    status: "",
    statusKind: ""
  };
  var drawer = null;
  var ui = {};
  var toastTimer = 0;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(ITEMS_KEY) || "[]");
      if (Array.isArray(raw)) {
        state.items = raw.filter(function (it) {
          return it && typeof it.uuid === "string" && /^[0-9a-f]{32}$/i.test(it.uuid);
        }).map(function (it) {
          var name = it.name && typeof it.name === "object" ? it.name : { zh: String(it.name || ""), en: "" };
          return {
            uuid: it.uuid.toLowerCase(),
            name: { zh: name.zh || "", en: name.en || "" },
            blueprintType: String(it.blueprintType || ""),
            checked: it.checked !== false
          };
        });
      }
    } catch (err) { state.items = []; }
  }

  function persist() {
    try { localStorage.setItem(ITEMS_KEY, JSON.stringify(state.items)); } catch (err) { /* ignore */ }
  }

  function apiFetch(path, options) {
    var bases = apiBase !== null ? [apiBase]
      : (/^https?:$/.test(location.protocol) ? [location.origin].concat(API_BASES) : API_BASES.slice());
    var seen = {};
    bases = bases.filter(function (b) { if (seen[b]) return false; seen[b] = true; return true; });
    var i = 0;
    function attempt() {
      if (i >= bases.length) return Promise.reject(new Error("没连上存档服务，请用桌面版打开工具"));
      var base = bases[i++];
      return fetch(base + path, options).then(function (res) {
        if (res.status === 404 || res.status === 405 || res.status === 501) throw { skip: true };
        return res.text().then(function (text) {
          var payload = null;
          try { payload = JSON.parse(text); } catch (err) { throw { skip: true }; }
          if (!payload || payload.ok !== true) {
            var msg = String((payload && payload.error) || "");
            if (!msg || /unknown (api|endpoint)/i.test(msg)) throw { skip: true };
            throw new Error(msg);
          }
          apiBase = base;
          return payload;
        });
      }).catch(function (err) {
        if (err && err.skip) return attempt();
        if (err instanceof TypeError) return attempt();
        throw err;
      });
    }
    return attempt();
  }

  function findItem(uuid) {
    uuid = String(uuid || "").toLowerCase();
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].uuid === uuid) return state.items[i];
    }
    return null;
  }

  function nameOf(item) {
    var name = item && item.name ? item.name : {};
    return name.zh || name.en || item.uuid;
  }

  function toast(text, isError) {
    var el = ui.toast;
    if (!el) return;
    el.textContent = text;
    el.className = "cart-toast show" + (isError ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = "cart-toast"; }, 2600);
  }

  function setStatus(text, kind) {
    state.status = text || "";
    state.statusKind = kind || "";
    if (ui.status) {
      ui.status.textContent = state.status;
      ui.status.className = "cart-status" + (kind ? " " + kind : "");
    }
  }

  function syncButton(btn, uuid) {
    if (!btn) return;
    var inCart = !!findItem(uuid);
    btn.classList.toggle("in-cart", inCart);
    btn.textContent = inCart ? "✓" : "+";
    btn.title = inCart ? "已在购物车中，点击移出购物车" : "加入购物车";
    btn.setAttribute("aria-label", btn.title);
  }

  function syncAllButtons() {
    document.querySelectorAll(".ci-cart-add").forEach(function (btn) {
      syncButton(btn, btn.getAttribute("data-uuid"));
    });
  }

  function updateBadge() {
    var count = state.items.length;
    if (ui.badge) {
      ui.badge.textContent = String(count);
      ui.badge.hidden = count === 0;
    }
    if (ui.openBtn) ui.openBtn.classList.toggle("has-items", count > 0);
  }

  function add(item) {
    if (!item || !item.uuid) return;
    var uuid = String(item.uuid).toLowerCase();
    if (!/^[0-9a-f]{32}$/.test(uuid)) return;
    // 已在购物车里：再点勾号就是从购物车移除，不打开购物车面板。
    if (findItem(uuid)) {
      remove(uuid);
      toast("已移出购物车", false);
      return;
    }
    var name = item.name && typeof item.name === "object"
      ? { zh: item.name.zh || "", en: item.name.en || "" }
      : { zh: String(item.name || ""), en: "" };
    state.items.push({
      uuid: uuid,
      name: name,
      blueprintType: String(item.blueprintType || ""),
      checked: true
    });
    persist();
    updateBadge();
    syncAllButtons();
    renderDrawer();
    toast("已加入购物车", false);
  }

  function remove(uuid) {
    uuid = String(uuid || "").toLowerCase();
    state.items = state.items.filter(function (it) { return it.uuid !== uuid; });
    persist();
    updateBadge();
    syncAllButtons();
    renderDrawer();
  }

  function checkedItems() {
    return state.items.filter(function (it) { return it.checked !== false; });
  }

  function renderDrawer() {
    if (!drawer) return;
    if (ui.status) {
      ui.status.textContent = state.status;
      ui.status.className = "cart-status" + (state.statusKind ? " " + state.statusKind : "");
    }
    if (ui.apply) {
      ui.apply.disabled = state.busy || state.reading;
      ui.apply.textContent = state.busy ? "正在写入…" : "把装备添加进存档";
    }
    if (!ui.list) return;
    if (!state.items.length) {
      ui.list.innerHTML = '<div class="cart-empty">购物车还是空的。<br>点击装备右侧的“+”加入。</div>';
      return;
    }
    // 画中画购物车条目：勾选框 + 图标 + 中文名/英文名 + 删除键。
    var html = "";
    state.items.forEach(function (item) {
      var label = nameOf(item);
      var alt = item.name && item.name.en && item.name.en !== label ? item.name.en : "";
      html += '<div class="cart-row" data-uuid="' + esc(item.uuid) + '">' +
        '<label class="cart-check" title="勾选后写入存档">' +
          '<input type="checkbox" data-cart-check="' + esc(item.uuid) + '"' + (item.checked !== false ? " checked" : "") + '>' +
        '</label>' +
        '<img class="cart-icon" src="assets/icons/items/' + esc(item.uuid) + '.png" alt="" loading="lazy">' +
        '<div class="cart-row-name" title="' + esc(label) + '"><b>' + esc(label) + '</b>' + (alt ? '<small>' + esc(alt) + '</small>' : '') + '</div>' +
        '<button type="button" class="cart-remove" data-cart-remove="' + esc(item.uuid) + '" title="移出购物车" aria-label="移出购物车">×</button>' +
      '</div>';
    });
    ui.list.innerHTML = html;
    ui.list.querySelectorAll("img.cart-icon").forEach(function (img) {
      img.addEventListener("error", function () { img.style.visibility = "hidden"; });
    });
    ui.list.querySelectorAll("input[data-cart-check]").forEach(function (box) {
      box.addEventListener("change", function () {
        var item = findItem(box.getAttribute("data-cart-check"));
        if (!item) return;
        item.checked = !!box.checked;
        persist();
      });
    });
    ui.list.querySelectorAll("[data-cart-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        remove(btn.getAttribute("data-cart-remove"));
      });
    });
  }

  function readLatestSave() {
    if (state.reading) return Promise.resolve(false);
    state.reading = true;
    setStatus("正在读取最新存档…", "");
    renderDrawer();
    return apiFetch("/api/save-editor/list?offset=0&limit=1&refresh=1", { method: "GET", cache: "no-store" })
      .then(function (data) {
        var saves = data.saves || [];
        if (!saves.length) throw new Error("存档目录里没有找到存档");
        var latest = saves[0];
        return apiFetch("/api/save-editor/open-path", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: latest.path })
        }).then(function (payload) {
          state.reading = false;
          state.token = payload.token || "";
          state.path = payload.path || latest.path || "";
          state.saveName = (payload.meta && payload.meta.saveName) || latest.name || latest.file || "最新存档";
          setStatus("已读取：" + state.saveName, "ok");
          renderDrawer();
          return true;
        });
      })
      .catch(function (err) {
        state.reading = false;
        state.token = "";
        state.path = "";
        state.saveName = "";
        renderDrawer();
        setStatus("读取最新存档失败：" + (err && err.message ? err.message : "未知错误"), "err");
        return false;
      });
  }

  function pickSave() {
    return new Promise(function (resolve, reject) {
      if (!window.RT_SAVE_MANAGER || typeof window.RT_SAVE_MANAGER.open !== "function") {
        reject(new Error("存档选择组件尚未加载"));
        return;
      }
      window.RT_SAVE_MANAGER.open({
        onPick: function (payload) {
          state.token = (payload && payload.token) || "";
          state.path = (payload && payload.path) || "";
          state.saveName = (payload && payload.meta && payload.meta.saveName) || "已选存档";
          renderDrawer();
          resolve(true);
        }
      });
    });
  }

  function applyAddItems() {
    var chosen = checkedItems();
    if (!chosen.length) {
      toast("请先勾选要添加的装备", true);
      return;
    }
    if (!state.token) {
      setStatus("尚未读取存档，请先读取最新存档或选择存档", "err");
      return;
    }
    if (state.busy) return;
    state.busy = true;
    setStatus("正在写入新存档…", "");
    renderDrawer();
    apiFetch("/api/catalog/add-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: state.token,
        items: chosen.map(function (it) {
          return { uuid: it.uuid, blueprintType: it.blueprintType || "" };
        })
      })
    }).then(function (data) {
      state.busy = false;
      state.token = data.token || state.token;
      state.path = data.source || data.path || state.path;
      state.saveName = data.saveName || data.name || state.saveName;
      var name = data.saveName || data.name || "新存档";
      var count = data.added || chosen.length;
      var text = "已添加 " + count + " 件装备，生成新存档：" + name + "（原存档未改动）";
      setStatus(text, "ok");
      renderDrawer();
      toast(text, false);
    }).catch(function (err) {
      state.busy = false;
      var msg = "写入失败：" + (err && err.message ? err.message : "未知错误");
      setStatus(msg, "err");
      renderDrawer();
      toast(msg, true);
    });
  }

  function onApplyClick() {
    if (state.busy) return;
    var chosen = checkedItems();
    if (!chosen.length) {
      toast("请先勾选要添加的装备", true);
      return;
    }
    if (!state.token) {
      pickSave().then(function () { applyAddItems(); }).catch(function (err) {
        toast(err && err.message ? err.message : "没有选择存档", true);
      });
    } else {
      applyAddItems();
    }
  }

  function openDrawer() {
    if (!drawer) return;
    state.open = true;
    drawer.hidden = false;
    renderDrawer();
    if (!state.token && !state.reading) readLatestSave();
  }

  function closeDrawer() {
    state.open = false;
    if (drawer) drawer.hidden = true;
  }

  function build() {
    drawer = document.createElement("div");
    drawer.className = "cart-drawer";
    drawer.id = "catalogCartDrawer";
    drawer.hidden = true;
    drawer.innerHTML =
      '<aside class="cart-panel" role="dialog" aria-label="装备购物车">' +
        '<div class="cart-head">' +
          '<h3>装备购物车</h3>' +
          '<button type="button" class="cart-close" data-cart-close aria-label="关闭购物车">×</button>' +
        '</div>' +
        '<div class="cart-list" id="cartList"></div>' +
        '<div class="cart-foot">' +
          '<div class="cart-status" id="cartStatus"></div>' +
          '<button type="button" class="cart-apply" id="cartApply">把装备添加进存档</button>' +
        '</div>' +
      '</aside>';
    document.body.appendChild(drawer);

    var toastEl = document.createElement("div");
    toastEl.className = "cart-toast";
    toastEl.id = "cartToast";
    document.body.appendChild(toastEl);

    ui.toast = toastEl;
    ui.list = drawer.querySelector("#cartList");
    ui.status = drawer.querySelector("#cartStatus");
    ui.apply = drawer.querySelector("#cartApply");
    ui.badge = document.getElementById("catalogCartCount");
    ui.openBtn = document.getElementById("catalogCartOpen");

    if (ui.openBtn) ui.openBtn.addEventListener("click", openDrawer);
    drawer.querySelectorAll("[data-cart-close]").forEach(function (el) {
      el.addEventListener("click", closeDrawer);
    });
    ui.apply.addEventListener("click", onApplyClick);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && state.open) {
        if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.isOpen && window.RT_SAVE_MANAGER.isOpen()) return;
        closeDrawer();
      }
    });
  }

  load();
  build();
  updateBadge();
  renderDrawer();

  window.KORONUS_CART = {
    add: add,
    remove: remove,
    open: openDrawer,
    close: closeDrawer,
    syncButton: syncButton,
    syncAll: syncAllButtons,
    items: function () { return state.items.slice(); }
  };
})();