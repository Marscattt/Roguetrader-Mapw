/* 设置面板：默认打开方式、页面缩放、字号，以及在窗口里安装 mod。
 *
 * 这些能力依赖 exe 自带的本地服务（127.0.0.1）。直接用浏览器打开静态文件时，
 * 后端探测会失败，安装按钮自动隐藏，其余设置退回 localStorage。
 */
(function () {
  "use strict";

  var API = {
    ping: "/api/ping",
    prefs: "/api/prefs",
    install: "/api/install-mod",
    toybox: "/api/toybox-install",
    heartbeat: "/api/heartbeat",
    move: "/api/window-move",
    quit: "/api/quit",
  };

  var STORAGE_KEY = "koronus-ui-prefs";
  var state = {
    backend: false,
    // 只提供 /api/prefs 的精简后端（单文件 exe）也算能改打开方式
    prefsApi: false,
    prefs: { open_mode: null, page_zoom: 1, font_scale: 1 },
    busy: false,
  };

  function readLocal() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function writeLocal(patch) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign(readLocal(), patch)));
    } catch (error) {
      /* 忽略隐私模式下的写入失败 */
    }
  }

  function applyZoom(value) {
    var zoom = Number(value);
    if (!isFinite(zoom) || zoom <= 0) zoom = 1;
    // 自绘窗口交给 WebView2 原生 ZoomFactor；Edge 独立窗口由启动器传
    // --force-device-scale-factor 在引擎层缩放。两者都不用 CSS zoom——
    // CSS zoom 会让鼠标坐标和元素位置错位，滑块也会越拖越飞。
    document.documentElement.style.zoom = "";
    var bridge = window.chrome && window.chrome.webview && window.chrome.webview.postMessage;
    if (bridge) {
      window.chrome.webview.postMessage({ type: "zoom", value: zoom });
    }
  }

  // 缩放滑动条：界面按百分比走 50~150，存档里仍按倍数（1 = 100%）记，
  // 免得老配置和 exe 端的 prefs 结构一起改。
  var ZOOM_MIN = 50;
  var ZOOM_MAX = 150;

  function zoomPercent(value) {
    var percent = Math.round((Number(value) || 1) * 100);
    if (!isFinite(percent)) percent = 100;
    return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, percent));
  }

  function applyFontScale(value) {
    var scale = Number(value);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    var targets = ".sidebar, .detail-panel, .resource-panel, .location-sidebar, " +
      ".omnifish-popover, .map-tooltip, .quests-sidebar, .catalog-sidebar";
    var nodes = document.querySelectorAll(targets);
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].style.fontSize = scale === 1 ? "" : (scale * 100) + "%";
    }
  }

  function applyAll(prefs) {
    applyZoom(prefs.page_zoom);
    applyFontScale(prefs.font_scale);
  }

  function el(id) {
    return document.getElementById(id);
  }

  var dockOpen = false;

  // 自绘窗口（pywebview/WebView2）里会有 window.pywebview.api
  // 自制 WebView2 外壳：页面用 postMessage 跟宿主说话，比 JS 桥更轻
  function hostBridge() {
    return (window.chrome && window.chrome.webview) || null;
  }

  function hostPost(payload) {
    var bridge = hostBridge();
    if (!bridge) return false;
    try {
      bridge.postMessage(JSON.stringify(payload));
      return true;
    } catch (error) {
      return false;
    }
  }

  function nativeApi() {
    return (window.pywebview && window.pywebview.api) || null;
  }

  // 整块面板都要落在窗口里：底边超出多少，就把 bottom 抬高多少
  function liftIntoView(nodes) {
    var maxBottom = window.innerHeight - 8;
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (!node || node.hidden) continue;
      node.style.bottom = "";
      var rect = node.getBoundingClientRect();
      if (rect.height <= 0) continue;
      var over = Math.ceil(rect.bottom - maxBottom);
      if (over <= 0) continue;
      var base = parseFloat(getComputedStyle(node).bottom);
      if (!isFinite(base)) base = 0;
      node.style.bottom = (base + over) + "px";
    }
  }

  // 设置框和赞助框同高同底：谁更高按谁撑，三个框都拉到一样高
  function syncDockHeight() {
    var dock = el("settingsDock");
    var popover = el("omnifishPopover");
    var mods = el("modDock");
    if (!dock || !popover) return;
    dock.style.height = "";
    popover.style.minHeight = "";
    if (mods) mods.style.height = "";
    if (dock.hidden || popover.hidden) return;
    var dockHeight = dock.scrollHeight;
    var popHeight = popover.offsetHeight;
    var modHeight = mods && !mods.hidden ? mods.scrollHeight : 0;
    var target = Math.max(dockHeight, popHeight, modHeight);
    // 小窗口下别把框顶出屏幕
    var cap = Math.round(window.innerHeight * 0.88);
    if (cap > 0) target = Math.min(target, cap);

    function applyHeight(value) {
      dock.style.height = value + "px";
      popover.style.minHeight = value + "px";
      if (mods) mods.style.height = value + "px";
    }

    if (target > 0) {
      applyHeight(target);
      // 三个框都是贴着右下角、底边固定往上长的；底边本身就可能落在窗口外面，
      // 所以按实际矩形把超出的部分整体往上抬，保证整块都能看见
      liftIntoView([dock, mods, popover]);
    }
    // 窗口窄到放不下第三个框时，mod 面板改为贴左边
    if (mods && !mods.hidden) {
      mods.classList.remove("is-narrow");
      if (mods.getBoundingClientRect().left < 8) mods.classList.add("is-narrow");
    }
    fitModDock();
  }

  // mod 面板底边是固定的、高度按内容长：列表一多，面板头（连同它自己的关闭键）
  // 就被顶到窗口外面，用户只能去点窗口右上角的关闭键，一点整个程序就没了。
  // 这里按实际位置把高度收一收，保证标题和关闭键始终露在窗口里。
  function fitModDock() {
    var mods = el("modDock");
    if (!mods || mods.hidden) return;
    mods.style.maxHeight = "";
    var rect = mods.getBoundingClientRect();
    if (rect.height <= 0) return;
    var topGap = 10;
    var visibleBottom = Math.min(rect.bottom, window.innerHeight - 4);
    var allowed = Math.round(visibleBottom - topGap);
    if (allowed > 160 && rect.height > allowed) {
      mods.style.maxHeight = allowed + "px";
    }
  }

  function setDock(open) {
    var dock = el("settingsDock");
    var popover = el("omnifishPopover");
    var mods = el("modDock");
    var trigger = el("omnifishTrigger");
    if (!dock) return;
    dockOpen = !!open;
    dock.hidden = !dockOpen;
    if (mods) mods.hidden = !dockOpen;
    if (trigger) trigger.setAttribute("aria-expanded", dockOpen ? "true" : "false");
    // 赞助框和设置框一起开、一起关
    if (popover) popover.hidden = !dockOpen;
    syncDockHeight();
  }

  function wireDock() {
    var dock = el("settingsDock");
    var close = el("settingsClose");
    if (close) {
      close.addEventListener("click", function () {
        setDock(false);
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && dockOpen) {
      event.preventDefault();
      event.stopPropagation();
      setDock(false);
    }
    });
    if (dock) {
      dock.addEventListener("click", function (event) {
        event.stopPropagation();
      });
    }
    // 右下角 omnifish 按钮仍由 app.js 控制赞助框，这里只跟着它的开合走
    function sync() {
      var popover = el("omnifishPopover");
      if (!popover) return;
      dockOpen = !popover.hidden;
      dock.hidden = !dockOpen;
      var mods = el("modDock");
      if (mods) mods.hidden = !dockOpen;
      syncDockHeight();
    }
    var trigger = el("omnifishTrigger");
    if (trigger) {
      trigger.addEventListener("click", function () {
        setTimeout(sync, 0);
      });
    }
    var popover = el("omnifishPopover");
    if (popover) {
      new MutationObserver(sync).observe(popover, { attributes: true, attributeFilter: ["hidden"] });
    }
    window.addEventListener("resize", syncDockHeight);
    // 字体缩放、字号变化都会改高度，开合之后再校一次
    setTimeout(syncDockHeight, 300);
  }

  // 无边框窗口：右上角一个小方块关闭键，左上角 logo 当拖动条
  function setShellChrome() {
    var close = el("shellClose");
    var min = el("shellMin");
    if (!close) return;
    var native = !!nativeApi() || !!hostBridge();
    var hidden = !(native || state.backend);
    close.hidden = hidden;
    // 最小化只对自制 WebView2 外壳有意义：浏览器标签页收不进任务栏。
    if (min) min.hidden = !hostBridge();
    document.body.classList.toggle("shell-window", native);
  }

  function doCloseWindow() {
    if (hostPost({ type: "close" })) return;
    var api = nativeApi();
    if (api && api.close_window) {
      api.close_window();
      return;
    }
    fetch(API.quit, { method: "POST", keepalive: true }).catch(function () {});
    setTimeout(function () {
      window.close();
    }, 80);
  }

  // 关窗口前先确认一次：mod 面板和窗口关闭键挨得近，误点一下整个工具就没了
  function confirmCloseWindow() {
    var mask = document.createElement("div");
    mask.className = "mod-confirm-mask";
    mask.innerHTML =
      "<div class=\"mod-confirm\" role=\"dialog\" aria-label=\"关闭窗口\">" +
      "<div class=\"mod-confirm-title\">关闭窗口</div>" +
      "<div class=\"mod-confirm-text\">确定要关掉这个窗口吗？正在安装或下载 mod 的话会被中断，下次打开再点一次就行。</div>" +
      "<div class=\"mod-confirm-actions\">" +
      "<button class=\"pc-btn\" type=\"button\" data-cancel=\"1\">取消</button>" +
      "<button class=\"pc-btn pc-btn-danger\" type=\"button\" data-ok=\"1\">关闭窗口</button>" +
      "</div></div>";
    var done = false;
    function close(shutdown) {
      if (done) return;
      done = true;
      document.removeEventListener("keydown", onKey, true);
      mask.remove();
      if (shutdown) doCloseWindow();
    }
    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(false);
      }
    }
    mask.addEventListener("click", function (event) {
      if (event.target === mask) {
        close(false);
        return;
      }
      if (!event.target.closest) return;
      if (event.target.closest("[data-cancel]")) {
        close(false);
        return;
      }
      if (event.target.closest("[data-ok]")) close(true);
    });
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(mask);
  }

  function wireShell() {
    var full = el("fullscreenButton");
    if (full) {
      full.addEventListener(
        "click",
        function (event) {
          if (hostPost({ type: "fullscreen" })) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        true
      );
    }

    var close = el("shellClose");
    if (close) {
      close.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        // 以前这里是点一下就关：mod 面板紧挨着右上角时，手一滑整程序就没了。
        // 现在先问一句，确认后才真的关。
        confirmCloseWindow();
      });
    }

    var min = el("shellMin");
    if (min) {
      min.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        hostPost({ type: "minimize" });
      });
    }

    var handle = document.querySelector(".sidebar-brand");
    if (!handle) return;
    var dragging = false;
    var lastX = 0;
    var lastY = 0;

    handle.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      if (hostPost({ type: "drag" })) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      var api = nativeApi();
      if (api && api.begin_drag) {
        // 交给 Windows 自己的移动循环：跟手、不抖，也不会被页面事件打断
        event.preventDefault();
        event.stopPropagation();
        api.begin_drag();
        return;
      }
      if (!state.backend) return;
      event.preventDefault();
      event.stopPropagation();
      dragging = true;
      lastX = event.screenX;
      lastY = event.screenY;
      try { handle.setPointerCapture(event.pointerId); } catch (error) { /* 忽略 */ }
    });
    handle.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      var dx = event.screenX - lastX;
      var dy = event.screenY - lastY;
      lastX = event.screenX;
      lastY = event.screenY;
      if (!dx && !dy) return;
      if (!state.backend) return;
      fetch(API.move, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dx: dx, dy: dy }),
      }).catch(function () { /* 忽略 */ });
    });
    function stop() {
      dragging = false;
    }
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
    handle.addEventListener("pointerleave", stop);
  }

  // 第一次打开时把设置面板和赞助框摊开一次，之后不再自动弹
  function maybeIntro() {
    var local = readLocal();
    if (local.intro_seen || state.prefs.intro_seen) return;
    setTimeout(function () {
      setDock(true);
      writeLocal({ intro_seen: true });
      state.prefs.intro_seen = true;
      if (state.backend) {
        fetch(API.prefs, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ intro_seen: true }),
        }).catch(function () { /* 忽略 */ });
      }
    }, 900);
  }

  // 装完任何东西都让 mod 列表重读一次：面板开着时新装的 mod 必须当场出现
  function reloadModList() {
    document.dispatchEvent(new CustomEvent("koronus:mods-changed"));
    if (window.KoronusMods && typeof window.KoronusMods.reload === "function") {
      window.KoronusMods.reload();
    }
  }

  function setResult(html, isError) {    var box = el("installModResult");
    if (!box) return;
    box.hidden = !html;
    box.innerHTML = html || "";
    box.classList.toggle("is-error", !!isError);
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function renderResults(data) {
    var results = (data && data.results) || [];
    if (!results.length) {
      setResult("没有可安装的压缩包。", true);
      return;
    }
    var blocks = results.map(function (item) {
      var lines = [
        "<div><b>mod类型：</b>" + escapeHtml(item.type) + "</div>",
        "<div><b>安装状态：</b>" + (item.ok ? "成功" : "失败") + "</div>",
      ];
      if (!item.ok && item.reason) {
        lines.push("<div><b>失败原因：</b>" + escapeHtml(item.reason) + "</div>");
      }
      if (item.destination) {
        lines.push("<div><b>安装目录：</b><span class=\"path\">" + escapeHtml(item.destination) + "</span></div>");
      }
      if (item.settings === "created") {
        lines.push("<div><b>启用登记：</b>已新建 OwlcatModificationManagerSettings.json 并写入启用名单</div>");
      } else if (item.settings === "updated") {
        lines.push("<div><b>启用登记：</b>已写入现有启用名单</div>");
      } else if (item.settings === "present") {
        lines.push("<div><b>启用登记：</b>启用名单里已有这个 mod</div>");
      }
      return "<div class=\"result-item\">" + lines.join("") + "</div>";
    });
    if (data && data.log) {
      blocks.push("<div class=\"result-log\">日志：" + escapeHtml(data.log) + "</div>");
    }
    var failed = results.some(function (item) { return !item.ok; });
    setResult(blocks.join(""), failed);
  }

  function uploadOne(file) {
    return fetch(API.install, {
      method: "POST",
      headers: { "X-File-Name": encodeURIComponent(file.name) },
      body: file,
    }).then(function (response) {
      return response.json().catch(function () {
        return { ok: false, results: [] };
      });
    });
  }

  function installFiles(files) {
    var packages = Array.prototype.slice.call(files || []).filter(function (file) {
      return /\.(zip|7z|rar)$/i.test(file.name || "");
    });
    if (!packages.length) {
      setResult("只能安装 .zip / .7z / .rar 压缩包。", true);
      return;
    }
    if (state.busy) return;
    state.busy = true;
    setDock(true);
    setResult("正在安装 " + packages.length + " 个压缩包…", false);

    var chain = Promise.resolve();
    packages.forEach(function (file) {
      chain = chain.then(function () {
        return uploadOne(file).then(function (data) {
          if (data && data.error) {
            setResult(escapeHtml(data.error), true);
            return;
          }
          renderResults(data);
        });
      });
    });
    chain.catch(function (error) {
      setResult("安装失败：" + escapeHtml(error && error.message ? error.message : error), true);
    }).then(function () {
      state.busy = false;
      // 装完立刻让 mod 列表重读：新装的 mod 要当场出现在下面，不能等重开面板
      reloadModList();
    });
  }

  function wireControls(prefs) {
    var modeSelect = el("settingOpenMode");
    var zoomSelect = el("settingZoomSelect");
    var zoomInput = el("settingZoomInput");
    var zoomField = el("settingZoomField");
    var zoomValue = el("settingZoomValue");
    var nativeZoom = !!(window.chrome && window.chrome.webview && window.chrome.webview.postMessage);
    var fontSelect = el("settingFont");
    var immersiveBox = el("settingImmersive");

    function paintZoom(percent) {
      var value = zoomPercent(Number(percent) / 100);
      if (zoomValue) zoomValue.textContent = value + "%";
      if (zoomInput) zoomInput.value = String(value);
      if (zoomSelect) {
        var option = zoomSelect.querySelector('option[value="' + value + '"]');
        zoomSelect.value = option ? String(value) : "";
      }
      return value;
    }

    function applyZoomPercent(percent, persist) {
      var value = paintZoom(percent);
      state.prefs.page_zoom = value / 100;
      if (nativeZoom) applyZoom(value / 100);
      if (persist !== false) savePrefs({ page_zoom: value / 100 });
    }

    if (modeSelect) {
      modeSelect.value = prefs.open_mode === "app" ? "app"
        : (prefs.open_mode === "browser" ? "browser" : "window");
      modeSelect.disabled = !(state.backend || state.prefsApi);
      modeSelect.title = (state.backend || state.prefsApi) ? "下次启动生效；默认自绘无边框" : "非浏览器模式才能修改";
    }
    if (fontSelect) {
      fontSelect.value = String(prefs.font_scale || 1);
      if (!fontSelect.value) fontSelect.value = "1";
    }
    if (immersiveBox) {
      immersiveBox.checked = !!prefs.immersive;
      immersiveBox.disabled = !state.backend;
      immersiveBox.title = state.backend ? "下次启动生效" : "非浏览器模式才能修改";
    }
    setShellChrome();

    function savePrefs(patch) {
      writeLocal(patch);
      if (!(state.backend || state.prefsApi)) return Promise.resolve();
      return fetch(API.prefs, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }).catch(function () { /* 后端不在时忽略 */ });
    }

    if (modeSelect) {
      modeSelect.addEventListener("change", function () {
        savePrefs({ open_mode: modeSelect.value });
      });
    }
    // 页面缩放只在自绘窗口里有实时接口（WebView2 ZoomFactor）：下拉选档位
    // 或直接填百分比，选完立刻生效。Edge / 浏览器没有实时缩放，直接隐藏
    // 这一项，避免“重启窗口才生效”的坑。
    if (zoomField) zoomField.hidden = !nativeZoom;
    if (nativeZoom) {
      paintZoom(zoomPercent(prefs.page_zoom));
      if (zoomSelect) {
        zoomSelect.addEventListener("change", function () {
          applyZoomPercent(Number(zoomSelect.value));
        });
      }
      if (zoomInput) {
        var commitZoom = function () {
          applyZoomPercent(Number(zoomInput.value));
        };
        zoomInput.addEventListener("change", commitZoom);
        zoomInput.addEventListener("blur", commitZoom);
        zoomInput.addEventListener("keydown", function (event) {
          if (event.key === "Enter") {
            event.preventDefault();
            commitZoom();
          }
        });
      }
    }
    if (fontSelect) {
      fontSelect.addEventListener("change", function () {
        var value = Number(fontSelect.value) || 1;
        state.prefs.font_scale = value;
        applyFontScale(value);
        savePrefs({ font_scale: value });
      });
    }
    if (immersiveBox) {
      immersiveBox.addEventListener("change", function () {
        state.prefs.immersive = immersiveBox.checked;
        savePrefs({ immersive: immersiveBox.checked });
      });
    }

    var button = el("installModButton");
    var input = el("installModInput");
    var hint = el("installModHint");
    if (button) {
      button.disabled = !state.backend;
      button.addEventListener("click", function () {
        if (input) input.click();
      });
    }
    if (!state.backend && hint) {
      hint.textContent = "";
    }
    if (input) {
      input.addEventListener("change", function () {
        installFiles(input.files);
        input.value = "";
      });
    }

    var toyboxInstall = el("toyboxInstall");
    var toyboxClean = el("toyboxClean");
    if (toyboxInstall) {
      toyboxInstall.disabled = !state.backend;
      toyboxInstall.title = state.backend ? "装到 Unity Mod Manager，装之前先选界面语言" : "非浏览器模式才能安装百宝袋";
      toyboxInstall.addEventListener("click", function () {
        runToybox(false);
      });
    }
    if (toyboxClean) {
      toyboxClean.disabled = !state.backend;
      toyboxClean.title = state.backend ? "旧版整个目录先丢回收站，再装一份干净的" : "非浏览器模式才能安装百宝袋";
      toyboxClean.addEventListener("click", function () {
        runToybox(true);
      });
    }
    var toyboxNote = el("toyboxNote");
    if (!state.backend && toyboxNote) {
      toyboxNote.hidden = true;
    }
    var toyboxRespec = el("toyboxRespecZero");
    if (toyboxRespec) {
      toyboxRespec.disabled = !state.backend;
      toyboxRespec.title = state.backend
        ? "打开百宝袋原生的“重新训练从 0 级开始”，改完重启游戏或重开百宝袋生效"
        : "非浏览器模式才能改百宝袋设置";
      toyboxRespec.addEventListener("change", function () {
        setToyboxRespecZero(toyboxRespec.checked);
      });
    }
    refreshToyboxStatus();

    var ummHotkey = el("ummHotkey");
    if (ummHotkey) {
      ummHotkey.disabled = !state.backend;
      ummHotkey.title = state.backend ? "改 Unity Mod Manager 在游戏里的呼出键" : "非浏览器模式才能改 UMM 快捷键";
      ummHotkey.addEventListener("click", function () {
        openUmmHotkey();
      });
    }

    var changeOriginInstall = el("changeOriginInstall");
    if (changeOriginInstall) {
      changeOriginInstall.disabled = !state.backend;
      changeOriginInstall.title = state.backend ? "装到 Unity Mod Manager" : "非浏览器模式才能管理 mod";
      changeOriginInstall.addEventListener("click", function () {
        runChangeOrigin();
      });
    }
    var changeOriginNote = el("changeOriginNote");
    if (!state.backend && changeOriginNote) {
      changeOriginNote.hidden = true;
    }
    refreshChangeOrigin();

    var autoBuilderInstall = el("autoBuilderInstall");
    if (autoBuilderInstall) {
      autoBuilderInstall.disabled = !state.backend;
      autoBuilderInstall.title = state.backend ? "从内置安装包装到 Unity Mod Manager" : "非浏览器模式才能管理 mod";
      autoBuilderInstall.addEventListener("click", function () {
        runAutoBuilder();
      });
    }
    var autoBuilderNote = el("autoBuilderNote");
    if (!state.backend && autoBuilderNote) {
      autoBuilderNote.hidden = true;
    }
    refreshAutoBuilder();

    var twitchDropsInstall = el("twitchDropsInstall");
    if (twitchDropsInstall) {
      twitchDropsInstall.disabled = !state.backend;
      twitchDropsInstall.title = state.backend
        ? "装到 Unity Mod Manager：卧室箱子里直接领直播奖励和 DLC / 预购物品"
        : "非浏览器模式才能管理 mod";
      twitchDropsInstall.addEventListener("click", function () {
        runTwitchDrops();
      });
    }
    var twitchDropsNote = el("twitchDropsNote");
    if (!state.backend && twitchDropsNote) {
      twitchDropsNote.hidden = true;
    }
    refreshTwitchDrops();

    var modDockElement = el("modDock");
    if (modDockElement) {
      modDockElement.addEventListener("click", function (event) {
        var target = event.target;
        var close = target && target.closest ? target.closest(".settings-result-close") : null;
        if (!close) return;
        clearResultBox(close.closest(".settings-result"));
      });
    }

    var folderButtons = document.querySelectorAll("[data-folder-kind]");
    Array.prototype.forEach.call(folderButtons, function (folderButton) {
      folderButton.disabled = !state.backend;
      folderButton.addEventListener("click", function () {
        openFolder(folderButton.getAttribute("data-folder-kind"), folderButton);
      });
    });
    refreshDataPath();
  }

  // 设置面板底部显示当前数据目录，方便用户自己去找日志、存档文件
  function refreshDataPath() {
    var target = el("settingsDataPath");
    if (!target) return;
    if (!state.backend) { target.hidden = true; return; }
    fetch("/api/data-dir", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.path) { target.hidden = true; return; }
        target.textContent = "当前数据目录：" + data.path;
        target.title = data.overrides ? "编辑存档：" + data.overrides : data.path;
        target.hidden = false;
      })
      .catch(function () { target.hidden = true; });
  }

  // app.js 是 IIFE，它的 showToast 拿不到；这里复用页面上的 #toast 元素
  function notify(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(function () { toast.hidden = true; }, 2800);
  }

  // 打开 Unity mod / 原生 mod / 存档目录（由 exe 侧的本地服务去弹资源管理器）
  function openFolder(kind, button) {
    if (!state.backend) {
      notify("非浏览器模式才能打开这些目录");
      return;
    }
    var label = button ? button.textContent : "";
    if (button) button.disabled = true;
    fetch("/api/open-folder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: kind }),
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data && data.ok) {
          if (data.existed === false) {
            notify("该目录还不存在，已打开上级：" + (data.opened || ""));
          }
        } else {
          notify((data && data.error) || (label + "打开失败"));
        }
      })
      .catch(function () {
        notify(label + "打开失败");
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  // 百宝袋（ToyBox）：装之前先问语言，很多用户不知道它自带中文
  var TOYBOX_LANGS = [
    { code: "zh-CN", label: "简体中文" },
    { code: "en", label: "English" },
    { code: "ru", label: "Русский" },
    { code: "de", label: "Deutsch" },
  ];

  // 安装结果统一写法：右上角带一个清除键
  function paintResultBox(box, html, isError) {
    if (!box) return;
    box.hidden = !html;
    box.classList.toggle("is-error", !!isError);
    box.innerHTML = html
      ? "<button type=\"button\" class=\"settings-result-close\" aria-label=\"清除日志\" title=\"清除\">×</button>" + html
      : "";
  }

  function clearResultBox(box) {
    if (!box) return;
    box.hidden = true;
    box.innerHTML = "";
  }

  function setToyboxResult(html, isError) {
    paintResultBox(el("toyboxResult"), html, isError);
  }

  // ---------- 百宝袋在线安装进度 ----------
  function formatBytes(value) {
    var n = Number(value) || 0;
    if (n <= 0) return "0 字节";
    if (n < 1024) return n + " 字节";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / 1024 / 1024).toFixed(1) + " MB";
  }

  function paintToyboxProgress(data) {
    var wrap = el("toyboxProgress");
    var fill = el("toyboxProgressFill");
    var text = el("toyboxProgressText");
    if (!wrap || !fill || !text) return;
    if (!data || data.stage === "idle") {
      wrap.hidden = true;
      wrap.classList.remove("is-indeterminate", "is-done", "is-error");
      return;
    }
    wrap.hidden = false;
    var total = Number(data.total) || 0;
    var done = Number(data.done) || 0;
    var percent = Math.max(0, Math.min(100, Number(data.percent) || 0));
    var unknown = total <= 0;
    wrap.classList.toggle("is-indeterminate", unknown && !data.finished);
    wrap.classList.toggle("is-done", !!data.finished && !data.error);
    wrap.classList.toggle("is-error", !!data.error);
    fill.style.width = (unknown ? 100 : percent) + "%";
    var label = data.label || "";
    if (!unknown && !data.finished) {
      label += "  " + percent + "%（" + formatBytes(done) + " / " + formatBytes(total) + "）";
    } else if (!unknown && data.finished && !data.error) {
      label += "  " + formatBytes(total);
    }
    text.textContent = label;
  }

  var toyboxProgressTimer = null;

  function stopToyboxProgress(hideAfter) {
    if (toyboxProgressTimer) {
      clearInterval(toyboxProgressTimer);
      toyboxProgressTimer = null;
    }
    if (hideAfter) {
      setTimeout(function () {
        var wrap = el("toyboxProgress");
        if (wrap) wrap.hidden = true;
      }, 1600);
    }
  }

  function startToyboxProgress() {
    stopToyboxProgress();
    function tick() {
      fetch("/api/toybox-progress", { cache: "no-store" })
        .then(function (response) { return response.json(); })
        .then(paintToyboxProgress)
        .catch(function () { /* 查不到就等下次 */ });
    }
    tick();
    toyboxProgressTimer = setInterval(tick, 600);
  }

  // ---------- Unity Mod Manager 呼出快捷键 ----------
  // Params.xml 里存的是 UnityEngine 的键名 + 修饰键位掩码（1 设 Alt、2 设 Ctrl、4 设 Shift）
  var UMM_KEY_BY_CODE = {
    Backquote: "BackQuote",
    Tab: "Tab",
    Space: "Space",
    Enter: "Return",
    NumpadEnter: "KeypadEnter",
    Insert: "Insert",
    Delete: "Delete",
    Home: "Home",
    End: "End",
    PageUp: "PageUp",
    PageDown: "PageDown",
    ArrowUp: "UpArrow",
    ArrowDown: "DownArrow",
    ArrowLeft: "LeftArrow",
    ArrowRight: "RightArrow",
    Minus: "Minus",
    Equal: "Equals",
    BracketLeft: "LeftBracket",
    BracketRight: "RightBracket",
    Semicolon: "Semicolon",
    Quote: "Quote",
    Comma: "Comma",
    Period: "Period",
    Slash: "Slash",
    Backslash: "Backslash",
    NumpadAdd: "KeypadPlus",
    NumpadSubtract: "KeypadMinus",
    NumpadMultiply: "KeypadMultiply",
    NumpadDivide: "KeypadDivide",
    NumpadDecimal: "KeypadPeriod",
  };

  var UMM_KEY_LABEL = {
    BackQuote: "`",
    Space: "空格",
    Return: "回车",
    UpArrow: "↑",
    DownArrow: "↓",
    LeftArrow: "←",
    RightArrow: "→",
    KeypadEnter: "小键盘回车",
    KeypadPlus: "小键盘+",
    KeypadMinus: "小键盘-",
    KeypadMultiply: "小键盘*",
    KeypadDivide: "小键盘/",
    KeypadPeriod: "小键盘.",
  };

  function ummKeyFromEvent(event) {
    var code = String(event.code || "");
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return "Alpha" + code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return "Keypad" + code.slice(6);
    if (/^F([1-9]|1[0-2])$/.test(code)) return code;
    return UMM_KEY_BY_CODE[code] || "";
  }

  function ummLabel(keyCode, modifiers) {
    var parts = [];
    if (modifiers & 2) parts.push("Ctrl");
    if (modifiers & 1) parts.push("Alt");
    if (modifiers & 4) parts.push("Shift");
    parts.push(UMM_KEY_LABEL[keyCode] || keyCode);
    return parts.join("+");
  }

  function showUmmHotkeyDialog(current) {
    var mask = document.createElement("div");
    mask.className = "mod-confirm-mask";
    mask.innerHTML =
      "<div class=\"mod-confirm\" role=\"dialog\" aria-label=\"Unity Mod Manager 快捷键\">" +
      "<div class=\"mod-confirm-title\">Unity Mod Manager 呼出快捷键</div>" +
      "<div class=\"mod-confirm-text\">游戏里按这个组合键调出 UMM。点下面的框，再按下你想用的键；想带修饰键就按住 Ctrl / Alt / Shift 一起按。Esc 取消。</div>" +
      "<div class=\"umm-hotkey-box\" tabindex=\"0\">按一下这里，再按键…<b></b></div>" +
      "<div class=\"umm-hotkey-hint\">默认是 Ctrl+F5。改完进游戏按一次验证；不灵就在 UMM 设置里改回来。</div>" +
      "<div class=\"mod-confirm-actions\">" +
      "<button class=\"pc-btn pc-link\" type=\"button\" data-default=\"1\">恢复默认</button>" +
      "<button class=\"pc-btn\" type=\"button\" data-cancel=\"1\">取消</button>" +
      "<button class=\"pc-btn\" type=\"button\" data-save=\"1\" disabled>保存</button>" +
      "</div></div>";

    var box = mask.querySelector(".umm-hotkey-box");
    var save = mask.querySelector("[data-save]");
    var pending = null;

    function paint() {
      var value = pending ? ummLabel(pending.keyCode, pending.modifiers) : String(current.label || "");
      box.innerHTML = "当前：<b>" + escapeHtml(value) + "</b>";
      save.disabled = !pending;
    }

    var done = false;
    function close(saved) {
      if (done) return;
      done = true;
      document.removeEventListener("keydown", onKey, true);
      mask.remove();
      if (saved) setToyboxResult(saved, false);
    }

    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(null);
        return;
      }
      if (event.key === "Control" || event.key === "Shift" || event.key === "Alt" || event.key === "Meta") return;
      var keyCode = ummKeyFromEvent(event);
      if (!keyCode) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      pending = {
        keyCode: keyCode,
        modifiers: (event.ctrlKey ? 2 : 0) | (event.altKey ? 1 : 0) | (event.shiftKey ? 4 : 0),
      };
      paint();
    }

    mask.addEventListener("click", function (event) {
      if (event.target === mask) {
        close(null);
        return;
      }
      if (!event.target.closest) return;
      if (event.target.closest("[data-cancel]")) {
        close(null);
        return;
      }
      if (event.target.closest("[data-default]")) {
        pending = { keyCode: "F5", modifiers: 2 };
        paint();
        return;
      }
      if (event.target.closest("[data-save]") && pending) {
        save.disabled = true;
        fetch("/api/umm-hotkey", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pending),
        })
          .then(function (response) { return response.json(); })
          .then(function (data) {
            if (!data || !data.ok) throw new Error((data && data.error) || "保存失败");
            close("<div><b>UMM 快捷键：</b>已改成 " + escapeHtml(data.label) + "，下次进游戏生效。</div>");
          })
          .catch(function (error) {
            save.disabled = false;
            box.innerHTML = "保存失败：" + escapeHtml(error && error.message ? error.message : error);
          });
      }
    });

    paint();
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(mask);
    try { box.focus(); } catch (error) { /* 忽略 */ }
  }

  function openUmmHotkey() {
    if (!state.backend) {
      notify("非浏览器模式才能改 UMM 快捷键");
      return;
    }
    fetch("/api/umm-hotkey", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error("读取失败");
        if (!data.hasParams || !data.found) {
          setToyboxResult("没有读到 Params.xml 里的快捷键段，先在游戏里打开一次 UMM 设置再回来。", true);
          return;
        }
        showUmmHotkeyDialog(data);
      })
      .catch(function (error) {
        setToyboxResult("读取 UMM 快捷键失败：" + escapeHtml(error && error.message ? error.message : error), true);
      });
  }

  // mod 面板一关，把上次安装留下的结果框清掉，下次打开是干净的
  function wireModDockReset() {
    var dock = el("modDock");
    if (!dock) return;
    new MutationObserver(function () {
      if (!dock.hidden) return;
      setToyboxResult("", false);
      stopToyboxProgress();
      var wrap = el("toyboxProgress");
      if (wrap) wrap.hidden = true;
    }).observe(dock, { attributes: true, attributeFilter: ["hidden"] });
  }

  // 语言选择框：点完才真正开始装
  function askToyboxLanguage(clean) {
    return new Promise(function (resolve) {
      var mask = document.createElement("div");
      mask.className = "mod-confirm-mask";
      var buttons = TOYBOX_LANGS.map(function (item) {
        return "<button class=\"pc-btn\" type=\"button\" data-lang=\"" + item.code + "\">" + item.label + "</button>";
      }).join("");
      mask.innerHTML = "<div class=\"mod-confirm\" role=\"dialog\" aria-label=\"选择百宝袋语言\">"
        + "<div class=\"mod-confirm-title\">" + (clean ? "清除旧百宝袋后重新安装" : "安装百宝袋") + "</div>"
        + "<div class=\"mod-confirm-text\">百宝袋自带多语言界面，先选一个，装完进游戏就是它（之后也能在 ToyBox 设置里改）。"
        + (clean ? "<br>旧版整个目录会先丢进回收站，避免老版本残留引发的报错。" : "")
        + "</div>"
        + "<div class=\"mod-confirm-actions toybox-langs\">" + buttons
        + "<button class=\"pc-btn pc-link\" type=\"button\" data-cancel=\"1\">取消</button></div>"
        + "</div>";
      var done = false;
      function close(value) {
        if (done) return;
        done = true;
        document.removeEventListener("keydown", onKey, true);
        mask.remove();
        resolve(value);
      }
      function onKey(event) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close(null);
        }
      }
      mask.addEventListener("click", function (event) {
        if (event.target === mask) {
          close(null);
          return;
        }
        var button = event.target.closest ? event.target.closest("button") : null;
        if (!button) return;
        if (button.hasAttribute("data-cancel")) {
          close(null);
          return;
        }
        close(button.getAttribute("data-lang"));
      });
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(mask);
    });
  }

  // 管理器里已经有百宝袋时，按钮改成「检查更新并安装百宝袋」
  var toyboxState = { installed: false, version: "" };
  var toyboxRespecBusy = false;

  function paintToyboxRespec(data) {
    var box = el("toyboxRespecZero");
    if (!box) return;
    var installed = !!(data && data.installed);
    var usable = !!state.backend && installed && data.ok !== false;
    box.disabled = !usable || toyboxRespecBusy;
    box.checked = usable ? !!data.enabled : false;
    var wrap = box.closest ? box.closest(".mod-switch-respec") : null;
    if (wrap) wrap.classList.toggle("is-disabled", !usable);
  }

  function refreshToyboxRespec() {
    if (!state.backend) {
      paintToyboxRespec({ installed: false });
      return Promise.resolve();
    }
    return fetch("/api/toybox-respec", { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(paintToyboxRespec)
      .catch(function () { paintToyboxRespec({ installed: false }); });
  }

  function setToyboxRespecZero(enabled) {
    if (!state.backend || toyboxRespecBusy) return;
    toyboxRespecBusy = true;
    paintToyboxRespec({ installed: true, enabled: enabled });
    function rollback() {
      toyboxRespecBusy = false;
      paintToyboxRespec({ installed: true, enabled: !enabled });
      notify("百宝袋设置没写进去，确认游戏没在运行、mod 目录可写");
    }
    fetch("/api/toybox-respec", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !!enabled })
    })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        toyboxRespecBusy = false;
        if (!data || !data.ok) {
          rollback();
          return;
        }
        paintToyboxRespec(data);
      })
      .catch(function () {
        toyboxRespecBusy = false;
        rollback();
      });
  }

  function refreshToyboxStatus() {
    if (!state.backend) return Promise.resolve();
    return fetch("/api/toybox-status", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) return;
        toyboxState.installed = !!data.installed;
        toyboxState.version = data.version || "";
        var install = el("toyboxInstall");
        var note = el("toyboxNote");
        if (install) {
          install.textContent = toyboxState.installed ? "检查更新并安装百宝袋" : "从 GitHub 安装";
          install.title = toyboxState.installed
            ? "先查 GitHub 最新版；直连失败会自动走国内镜像"
            : "从 GitHub 或国内镜像下载百宝袋，装之前先选界面语言";
        }
        if (note) {
          note.textContent = toyboxState.installed ? "已装" : "未安装";
        }
        refreshToyboxRespec();
      })
      .catch(function () { /* 状态查不到就不改按钮文案 */ });
  }

  function runToybox(clean) {
    if (!state.backend) {
      notify("非浏览器模式才能安装百宝袋");
      return;
    }
    askToyboxLanguage(clean).then(function (language) {
      if (!language) return;
      var label = "";
      TOYBOX_LANGS.forEach(function (item) {
        if (item.code === language) label = item.label;
      });
      var checking = toyboxState.installed;
      setToyboxResult(
        "<div><b>安装状态：</b>正在" + (checking ? "查询 GitHub / 镜像并安装" : "从 GitHub / 镜像下载安装") +
        "（" + escapeHtml(label) + "），稍等…</div>",
        false
      );
      var buttons = [el("toyboxInstall"), el("toyboxClean")];
      buttons.forEach(function (button) {
        if (button) button.disabled = true;
      });
      startToyboxProgress();
      fetch(API.toybox, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: language, clean: !!clean, check: checking }),
      })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          if (!data || !data.ok) throw new Error((data && data.error) || "安装失败");
          var lines = [];
          var had = data.previous || "";
          var now = data.version || "";
          if (data.unchanged) {
            lines.push("<div><b>安装状态：</b>保留已装的 v" + escapeHtml(now) + "，这次没有下载到新版</div>");
          } else if (data.up_to_date && data.source === "none") {
            lines.push("<div><b>安装状态：</b>已是最新 v" + escapeHtml(now) + "，这次没有覆盖安装</div>");
          } else if (data.up_to_date) {
            lines.push("<div><b>安装状态：</b>已是最新 v" + escapeHtml(now) + "，已重装一遍</div>");
          } else if (data.source === "cache") {
            lines.push("<div><b>安装状态：</b>已用本机缓存安装 v" + escapeHtml(now) + "</div>");
          } else if (data.source === "mirror") {
            lines.push("<div><b>安装状态：</b>已从国内镜像更新到 v" + escapeHtml(now) + "</div>");
          } else if (data.source === "github") {
            lines.push("<div><b>安装状态：</b>已从 GitHub 更新到 v" + escapeHtml(now) + "</div>");
          } else if (had && now && had !== now) {
            lines.push("<div><b>安装状态：</b>已从 v" + escapeHtml(had) + " 更新到 v" + escapeHtml(now) + "</div>");
          } else {
            lines.push("<div><b>安装状态：</b>成功" + (now ? "（v" + escapeHtml(now) + "）" : "") + "</div>");
          }
          lines.push("<div><b>界面语言：</b>" + escapeHtml(data.language_name || data.language) + "</div>");
          if (data.cleared && data.cleared.length) {
            lines.push("<div><b>已清掉旧版：</b>" + data.cleared.map(escapeHtml).join("、") + "（在回收站里）</div>");
          }
          if (data.carried && data.carried.length) {
            lines.push("<div><b>已保留你的数据：</b>" + data.carried.map(escapeHtml).join("、") + "</div>");
          }
          if (data.carried && data.carried.length) {
            lines.push("<div><b>已保留旧设置：</b>" + data.carried.map(escapeHtml).join("、") +
              (data.carried.indexOf("Settings.xml") >= 0 ? "（Settings.xml 可在游戏里用「Import ToyBox 1 Settings」导入）" : "") + "</div>");
          }
          if (data.registered === false) {
            lines.push("<div><b>UMM 开关：</b>没登记上（" + escapeHtml(data.register_error || "未知原因") +
              "）。进游戏启动一次 Unity Mod Manager，再回来点一次安装即可。</div>");
          } else if (data.registered) {
            lines.push("<div><b>UMM 开关：</b>已在 Params.xml 里打开 ToyBox</div>");
          }
          if (data.checked && data.check_error) {
            lines.push("<div><b>在线检查：</b>没成功（" + escapeHtml(data.check_error) + "），这次用的是本机缓存或固定版本</div>");
          }
          lines.push("<div><b>安装目录：</b><span class=\"path\">" + escapeHtml(data.folder) + "</span></div>");
          lines.push("<div class=\"result-log\">重启游戏后生效；Unity Mod Manager 里能看到 ToyBox。</div>");
          setToyboxResult(lines.join(""), false);
          reloadModList();
          return refreshToyboxStatus();
        })
        .catch(function (error) {
          setToyboxResult("安装失败：" + escapeHtml(error && error.message ? error.message : error), true);
        })
        .then(function () {
          buttons.forEach(function (button) {
            if (button) button.disabled = false;
          });
          // 最后再抓一次进度：把「安装完成」和总字节数落实了，再收起来
          fetch("/api/toybox-progress", { cache: "no-store" })
            .then(function (response) { return response.json(); })
            .then(paintToyboxProgress)
            .catch(function () { /* 忽略 */ })
            .then(function () { stopToyboxProgress(true); });
        });
    });
  }

  // Change Origin（更改起源）：自带上中文，不需要选语言
  function setChangeOriginResult(html, isError) {
    paintResultBox(el("changeOriginResult"), html, isError);
  }

  function refreshChangeOrigin() {
    if (!state.backend) return Promise.resolve();
    return fetch("/api/changeorigin-status", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) return;
        var note = el("changeOriginNote");
        var install = el("changeOriginInstall");
        if (note) {
          note.textContent = data.installed ? (data.enabled ? "已启用" : "已关闭") : "未安装";
        }
        if (install) {
          install.textContent = data.installed ? "重新安装" : "安装";
        }
      })
      .catch(function () { /* 查不到就保持默认文案 */ });
  }

  function runChangeOrigin() {
    if (!state.backend) {
      notify("非浏览器模式才能管理 mod");
      return;
    }
    var button = el("changeOriginInstall");
    if (button) button.disabled = true;
    setChangeOriginResult("<div><b>安装状态：</b>正在安装 Change Origin，稍等…</div>", false);
    fetch("/api/changeorigin-install", { method: "POST" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "安装失败");
        var lines = [];
        var had = data.previous || "";
        var now = data.version || "";
        if (had && now && had !== now) {
          lines.push("<div><b>安装状态：</b>已从 v" + escapeHtml(had) + " 更新到 v" + escapeHtml(now) + "</div>");
        } else {
          lines.push("<div><b>安装状态：</b>成功" + (now ? "（v" + escapeHtml(now) + "）" : "") + "</div>");
        }
        if (data.source === "builtin") {
          lines.push("<div><b>安装来源：</b>内置安装包（随工具分发，不需要联网）</div>");
        } else if (data.source === "cache") {
          lines.push("<div><b>下载来源：</b>本机缓存</div>");
        } else if (data.source === "mirror") {
          lines.push("<div><b>下载来源：</b>国内镜像</div>");
        } else if (data.source === "github") {
          lines.push("<div><b>下载来源：</b>GitHub</div>");
        }
        if (data.check_error) {
          lines.push("<div><b>在线检查：</b>没成功（" + escapeHtml(data.check_error) + "），这次用的是本机缓存或固定版本</div>");
        }
        lines.push("<div><b>安装目录：</b><span class=\"path\">" + escapeHtml(data.folder) + "</span></div>");
        if (data.warning) {
          lines.push("<div><b>注意：</b>" + escapeHtml(data.warning) + "</div>");
        }
        lines.push("<div class=\"result-log\">重启游戏后生效；在 UMM（Ctrl+F10）里勾上 Change Origin，进游戏后创建角色处即可改出身。</div>");
        setChangeOriginResult(lines.join(""), false);
        reloadModList();
        return refreshChangeOrigin();
      })
      .catch(function (error) {
        setChangeOriginResult("安装失败：" + escapeHtml(error && error.message ? error.message : error), true);
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  // Character Auto Builder（角色自动构建）：安装包内置在 exe 里，离线也能装
  function setAutoBuilderResult(html, isError) {
    paintResultBox(el("autoBuilderResult"), html, isError);
  }

  function refreshAutoBuilder() {
    if (!state.backend) return Promise.resolve();
    return fetch("/api/autobuilder-status", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) return;
        var note = el("autoBuilderNote");
        var install = el("autoBuilderInstall");
        if (note) {
          note.textContent = data.installed ? (data.enabled ? "已启用" : "已关闭") : "未安装";
        }
        if (install) {
          install.textContent = data.installed ? "重新安装" : "安装";
        }
      })
      .catch(function () { /* 查不到就保持默认文案 */ });
  }

  function runAutoBuilder() {
    if (!state.backend) {
      notify("非浏览器模式才能管理 mod");
      return;
    }
    var button = el("autoBuilderInstall");
    if (button) button.disabled = true;
    setAutoBuilderResult("<div><b>安装状态：</b>正在释放内置安装包，稍等…</div>", false);
    fetch("/api/autobuilder-install", { method: "POST" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "安装失败");
        var lines = [];
        var had = data.previous || "";
        var now = data.version || "";
        if (had && now && had !== now) {
          lines.push("<div><b>安装状态：</b>已从 v" + escapeHtml(had) + " 更新到 v" + escapeHtml(now) + "</div>");
        } else {
          lines.push("<div><b>安装状态：</b>成功" + (now ? "（v" + escapeHtml(now) + "）" : "") + "</div>");
        }
        lines.push("<div><b>安装来源：</b>内置安装包（随工具分发，不需要联网）</div>");
        lines.push("<div><b>安装目录：</b><span class=\"path\">" + escapeHtml(data.folder) + "</span></div>");
        if (data.warning) {
          lines.push("<div><b>注意：</b>" + escapeHtml(data.warning) + "</div>");
        }
        lines.push("<div class=\"result-log\">在 UMM菜单（默认Ctrl+F10打开）里点击「Character Auto Builder」，输入对应的build代码，升级角色时就能自动选择加点；</div>");
        setAutoBuilderResult(lines.join(""), false);
        reloadModList();
        return refreshAutoBuilder();
      })
      .catch(function (error) {
        setAutoBuilderResult("安装失败：" + escapeHtml(error && error.message ? error.message : error), true);
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  // 领取 Twitch 及预购奖励：本工具自带的 mod，安装包内置，离线可装
  function setTwitchDropsResult(html, isError) {
    paintResultBox(el("twitchDropsResult"), html, isError);
  }

  function refreshTwitchDrops() {
    if (!state.backend) return Promise.resolve();
    return fetch("/api/twitchdrops-status", { cache: "no-store" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) return;
        var note = el("twitchDropsNote");
        var install = el("twitchDropsInstall");
        if (note) {
          note.textContent = data.installed ? (data.enabled ? "已启用" : "已关闭") : "未安装";
        }
        if (install) {
          install.textContent = data.installed ? "重新安装" : "安装";
        }
      })
      .catch(function () { /* 查不到就保持默认文案 */ });
  }

  function runTwitchDrops() {
    if (!state.backend) {
      notify("非浏览器模式才能管理 mod");
      return;
    }
    var button = el("twitchDropsInstall");
    if (button) button.disabled = true;
    setTwitchDropsResult("<div><b>安装状态：</b>正在释放内置安装包，稍等…</div>", false);
    fetch("/api/twitchdrops-install", { method: "POST" })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "安装失败");
        var lines = [];
        var had = data.previous || "";
        var now = data.version || "";
        if (had && now && had !== now) {
          lines.push("<div><b>安装状态：</b>已从 v" + escapeHtml(had) + " 更新到 v" + escapeHtml(now) + "</div>");
        } else {
          lines.push("<div><b>安装状态：</b>成功" + (now ? "（v" + escapeHtml(now) + "）" : "") + "</div>");
        }
        lines.push("<div><b>安装来源：</b>内置安装包（随工具分发，不需要联网）</div>");
        if (data.warning) {
          lines.push("<div><b>注意：</b>" + escapeHtml(data.warning) + "</div>");
        }
        lines.push("<div class=\"result-log\">重启游戏后生效；前往虚空舰领主舰长卧室箱子领取。</div>");
        setTwitchDropsResult(lines.join(""), false);
        reloadModList();
        return refreshTwitchDrops();
      })
      .catch(function (error) {
        setTwitchDropsResult("安装失败：" + escapeHtml(error && error.message ? error.message : error), true);
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  function wireDropZone() {
    var overlay = null;
    var depth = 0;

    function ensureOverlay() {
      if (overlay) return overlay;
      overlay = document.createElement("div");
      overlay.className = "mod-drop-overlay";
      overlay.innerHTML = "<div class=\"mod-drop-card\">松手即安装 mod<span>支持 .zip / .7z / .rar，可一次拖多个</span></div>";
      document.body.appendChild(overlay);
      return overlay;
    }

    function hasFiles(event) {
      var types = event.dataTransfer && event.dataTransfer.types;
      if (!types) return false;
      for (var i = 0; i < types.length; i += 1) {
        if (types[i] === "Files") return true;
      }
      return false;
    }

    window.addEventListener("dragenter", function (event) {
      if (!state.backend || !hasFiles(event)) return;
      event.preventDefault();
      depth += 1;
      ensureOverlay().classList.add("active");
    });
    window.addEventListener("dragover", function (event) {
      if (!state.backend || !hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    });
    window.addEventListener("dragleave", function (event) {
      if (!state.backend) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0 && overlay) overlay.classList.remove("active");
    });
    window.addEventListener("drop", function (event) {
      if (!state.backend) return;
      event.preventDefault();
      depth = 0;
      if (overlay) overlay.classList.remove("active");
      if (event.dataTransfer && event.dataTransfer.files) {
        installFiles(event.dataTransfer.files);
      }
    });
  }

  function heartbeat() {
    if (!state.backend) return;
    fetch(API.heartbeat, { method: "POST" }).catch(function () { /* 忽略 */ });
  }

  function init() {
    var local = readLocal();
    state.prefs.page_zoom = local.page_zoom || 1;
    state.prefs.font_scale = local.font_scale || 1;
    applyAll(state.prefs);

    fetch(API.ping, { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        if (!data || !data.ok) return null;
        // 有的外壳只在 features 里声明能力（单文件 exe 只给 prefs），
        // 没有 features 字段的旧外壳按功能齐全处理。
        var features = Array.isArray(data.features) ? data.features : null;
        if (features) state.prefsApi = features.indexOf("prefs") >= 0;
        else state.backend = true;
        return fetch(API.prefs, { cache: "no-store" }).then(function (response) { return response.json(); });
      })
      .then(function (prefs) {
        if (prefs) {
          state.prefs = Object.assign({}, state.prefs, prefs);
          applyAll(state.prefs);
        }
        wireControls(state.prefs);
      })
      .catch(function () {
        wireControls(state.prefs);
      })
      .then(function () {
        // pywebview 的桥是异步注入的，隔一会儿再确认一次顶栏状态
        var tries = 0;
        var timer = setInterval(function () {
          tries += 1;
          setShellChrome();
          if (tries > 12 || nativeApi()) clearInterval(timer);
        }, 250);
        wireDock();
        wireShell();
        wireModDockReset();
        maybeIntro();
        wireDropZone();
        heartbeat();
        setInterval(heartbeat, 20000);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
