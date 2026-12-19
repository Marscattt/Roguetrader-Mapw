/* mod 管理面板：列出 UnityModManager / 原生 mod，开关启停，删除（走系统回收站）。
 *
 * 所有路径都由 exe 侧按当前用户的 %USERPROFILE% 推出来，换台机器也能用；
 * 浏览器直接打开时没有本地服务，面板只显示提示。
 */
(function () {
  "use strict";

  var API = {
    ping: "/api/ping",
    list: "/api/mods",
    toggle: "/api/mod-toggle",
    remove: "/api/mod-delete",
  };

  var backend = false;
  var busy = false;
  var snapshot = { umm: [], native: [], unrecognized: [], packages: [], gameRunning: false, nativeSettingsExists: true };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function hint(text, isError) {
    var box = document.getElementById("modHint");
    if (!box) return;
    box.textContent = text || "";
    box.classList.toggle("is-error", !!isError);
  }

  function setCounts() {
    var umm = document.getElementById("modUmmCount");
    var native = document.getElementById("modNativeCount");
    if (umm) umm.textContent = String(snapshot.umm.length);
    if (native) native.textContent = String(snapshot.native.length);
  }

  // 扫到了但没法当 mod 用的残留（缺清单 / 清单坏了 / zip 没解压）：
  // 以前这些被后端直接跳过，用户只会看到"我新放的 mod 没出现"，所以要显式说出来
  function setNote() {
    var box = document.getElementById("modNote");
    if (!box) return;
    var unknown = snapshot.unrecognized || [];
    var packages = snapshot.packages || [];
    if (!backend || (!unknown.length && !packages.length)) {
      box.textContent = "";
      box.hidden = true;
      return;
    }
    var parts = [];
    if (unknown.length) {
      parts.push(unknown.length + " 个目录没被识别：" +
        unknown.slice(0, 4).map(function (item) {
          return item.folder + "（" + item.reason + "）";
        }).join("、") + (unknown.length > 4 ? " 等" : ""));
    }
    if (packages.length) {
      parts.push(packages.length + " 个 zip 还没解压：" +
        packages.slice(0, 3).map(function (item) { return item.file; }).join("、") +
        (packages.length > 3 ? " 等" : "") + "，解压后才会出现在上面的列表里");
    }
    box.textContent = parts.join("；");
    box.hidden = false;
  }

  function renderRow(item) {
    var row = el("div", "mod-row");
    row.dataset.kind = item.type;
    row.dataset.id = item.id;
    row.dataset.folder = item.folder;

    var main = el("div", "mod-main");
    main.appendChild(el("div", "mod-name", item.name));
    var metaText = item.version && item.version !== "?" ? "v" + item.version : "";
    if (item.author) metaText += (metaText ? " · " : "") + item.author;
    if (!item.known) metaText += (metaText ? " · " : "") + "未在开关表里";
    main.appendChild(el("div", "mod-meta", metaText || item.folder));

    var sw = el("label", "mod-switch");
    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !!item.enabled;
    box.disabled = busy || snapshot.gameRunning || !backend;
    if (box.disabled) {
      box.title = !backend ? "非浏览器模式不能改开关"
        : (snapshot.gameRunning ? "游戏正在运行，退出游戏后才能改开关" : "正在处理，稍等");
    }
    box.setAttribute("aria-label", "启用 " + item.name);
    box.addEventListener("change", function () {
      toggle(item, box);
    });
    sw.append(box, el("span", null, ""));

    var del = el("button", "mod-del", "卸载");
    del.type = "button";
    del.title = "卸载 " + item.name;
    del.disabled = busy || snapshot.gameRunning || !backend;
    del.addEventListener("click", function () {
      confirmDelete(item);
    });

    row.append(main, sw, del);
    return row;
  }

  function renderList(listId, items, emptyText) {
    var list = document.getElementById(listId);
    if (!list) return;
    list.textContent = "";
    if (!items.length) {
      list.appendChild(el("p", "mod-empty", emptyText));
      return;
    }
    items.forEach(function (item) {
      list.appendChild(renderRow(item));
    });
  }

  function render() {
    setCounts();
    setNote();
    renderList(
      "modListUmm",
      snapshot.umm,
      backend ? (snapshot.hasUmm ? "没有装 UMM mod" : "没有 UnityModManager 目录") : "非浏览器模式才能读取"
    );
    renderList(
      "modListNative",
      snapshot.native,
      backend ? (snapshot.hasNative ? "没有装原生 mod" : "没有 Modifications 目录") : "非浏览器模式才能读取"
    );
    if (!backend) {
      hint("非浏览器模式才能管理 mod", true);
    } else if (snapshot.gameRunning) {
      hint("游戏正在运行，改开关或卸载前先关掉游戏", true);
    } else if (!snapshot.nativeSettingsExists && snapshot.native.length) {
      hint("检测到原生 mod，但游戏启用配置尚未生成；打开开关会自动创建", true);
    } else {
      hint("");
    }
  }

  function load() {
    if (!backend) {
      render();
      return;
    }
    hint("正在读取…");
    fetch(API.list, { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "读取失败");
        snapshot = {
          umm: data.umm || [],
          native: data.native || [],
          unrecognized: data.unrecognized || [],
          packages: data.packages || [],
          hasUmm: !!data.hasUmm,
          hasNative: !!data.hasNative,
          nativeSettingsExists: data.nativeSettingsExists !== false,
          gameRunning: !!data.gameRunning,
        };
        render();
      })
      .catch(function (error) {
        hint("读取失败：" + (error && error.message ? error.message : error), true);
      });
  }

  function toggle(item, box) {
    if (busy) return;
    busy = true;
    var want = box.checked;
    hint("正在" + (want ? "启用" : "禁用") + " " + item.name + "…");
    fetch(API.toggle, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: item.type, id: item.id, enabled: want }),
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "修改失败");
        item.enabled = want;
        hint((want ? "已启用 " : "已禁用 ") + item.name);
      })
      .catch(function (error) {
        box.checked = !want;
        hint((error && error.message) || "修改失败", true);
      })
      .then(function () {
        busy = false;
        render();
      });
  }

  function confirmDelete(item) {
    var mask = el("div", "mod-confirm-mask");
    var box = el("div", "mod-confirm");
    box.append(
      el("div", "mod-confirm-title", "卸载 mod"),
      el("div", "mod-confirm-name", item.name),
      el("div", "mod-confirm-text",
        "会把 " + item.folder + " 整个目录移走，并从启用列表里去掉。")
    );
    var actions = el("div", "mod-confirm-actions");
    var cancel = el("button", "pc-btn", "取消");
    cancel.type = "button";
    cancel.addEventListener("click", function () { mask.remove(); });
    var ok = el("button", "pc-btn pc-btn-danger", "卸载");
    ok.type = "button";
    ok.addEventListener("click", function () {
      mask.remove();
      remove(item);
    });
    actions.append(cancel, ok);
    box.appendChild(actions);
    mask.appendChild(box);
    mask.addEventListener("click", function (event) {
      if (event.target === mask) mask.remove();
    });
    document.body.appendChild(mask);
  }

  function remove(item) {
    if (busy) return;
    busy = true;
    hint("正在删除 " + item.name + "…");
    fetch(API.remove, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: item.type, folder: item.folder, id: item.id }),
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "删除失败");
        hint("已移入回收站：" + item.name);
        busy = false;
        load();
        return null;
      })
      .catch(function (error) {
        hint((error && error.message) || "删除失败", true);
        busy = false;
        render();
      });
  }

  function wire() {
    var close = document.getElementById("modDockClose");
    if (close) {
      close.addEventListener("click", function () {
        var dock = document.getElementById("modDock");
        if (dock) dock.hidden = true;
      });
    }
    var refresh = document.getElementById("modRefresh");
    if (refresh) {
      refresh.addEventListener("click", load);
    }
    var dock = document.getElementById("modDock");
    if (dock) {
      // 面板被 omnifish 一起打开时再读一次，避免拿到旧状态
      new MutationObserver(function () {
        if (!dock.hidden) load();
      }).observe(dock, { attributes: true, attributeFilter: ["hidden"] });
    }
    // 面板开着的时候装 mod / 手动拷目录进来，列表得自己跟上：
    // 以前只在"重新打开面板"时才读，装完新 mod 当场看不到，像是没识别
    window.addEventListener("focus", function () {
      if (backend && dock && !dock.hidden) load();
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && backend && dock && !dock.hidden) load();
    });
    // 安装流程（app-settings）装完会广播这个事件
    document.addEventListener("koronus:mods-changed", function () {
      if (backend && dock && !dock.hidden) load();
    });
  }

  function init() {
    wire();
    fetch(API.ping, { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        backend = !!(data && data.ok);
      })
      .catch(function () {
        backend = false;
      })
      .then(function () {
        var dock = document.getElementById("modDock");
        if (dock && !dock.hidden) load();
        else render();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 安装流程装完可以直接叫一次，不必等 focus / 事件
  window.KoronusMods = { reload: load };
})();
