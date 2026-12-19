/*
 * Page-turn bridge for the three standalone pages.
 *
 * index.html -> catalog.html / quests.html and back are real document
 * navigations. We fold the current #app away, then navigate; the destination
 * reads the direction from sessionStorage and unfolds its #app in.
 *
 * This intentionally does not use the cross-document View Transitions API:
 * the class-based path works in Safari/Firefox and when the site is opened
 * from file://, and keeps the browser back/forward history untouched.
 */
(function () {
  "use strict";

  var PAGE_ORDER = {
    "index.html": 0,
    "catalog.html": 1,
    "quests.html": 2,
    "achievements.html": 3
  };
  var FLAG_KEY = "koronus:page-turn";
  var FLAG_TTL = 5000;
  var activeTimer = 0;
  var fullscreenFrame = null;
  var fullscreenWrap = null;

  function inFrame() {
    try { return window.top !== window.self; } catch (error) { return true; }
  }

  // 全屏时不能做真正的 document 导航：浏览器会在新文档加载时退出全屏。
  // 用同源 iframe 承载图鉴/任务页，父文档保持全屏，iframe 内部换页不会再触发退出。
  function openFullscreenPage(url) {
    if (inFrame()) {
      window.location.assign(url);
      return;
    }
    if (!fullscreenWrap) {
      fullscreenWrap = document.createElement("div");
      fullscreenWrap.id = "koronusFullscreenPage";
      fullscreenWrap.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#05090b;display:block;";
      fullscreenFrame = document.createElement("iframe");
      fullscreenFrame.id = "koronusFullscreenFrame";
      fullscreenFrame.title = "科罗努斯页面";
      fullscreenFrame.setAttribute("allow", "fullscreen");
      fullscreenFrame.style.cssText = "display:block;width:100%;height:100%;border:0;background:#05090b;";
      fullscreenWrap.appendChild(fullscreenFrame);
      document.body.appendChild(fullscreenWrap);
    }
    if (fullscreenFrame.getAttribute("src") !== url) fullscreenFrame.setAttribute("src", url);
  }

  function closeFullscreenPage() {
    if (!fullscreenWrap) return;
    var url = "";
    try { url = fullscreenFrame.contentWindow.location.href; } catch (error) { url = fullscreenFrame.getAttribute("src") || ""; }
    fullscreenWrap.remove();
    fullscreenWrap = null;
    fullscreenFrame = null;
    if (url) window.location.assign(url);
  }

  document.addEventListener("fullscreenchange", function () {
    // 用户按 ESC 或系统退出全屏时，把 iframe 当前页面提升为正式页面。
    if (!document.fullscreenElement && fullscreenWrap) closeFullscreenPage();
  });


  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (error) {
      return false;
    }
  }

  function pageFile(pathname) {
    var name = String(pathname || "").split("/").pop() || "index.html";
    try {
      name = decodeURIComponent(name);
    } catch (error) {
      // Keep the raw name if the URL contains a malformed escape.
    }
    return name || "index.html";
  }

  function currentIndex() {
    return PAGE_ORDER[pageFile(window.location.pathname)];
  }

  function targetIndex(url) {
    return PAGE_ORDER[pageFile(url.pathname)];
  }

  function setDirection(direction) {
    document.documentElement.dataset.navDirection = direction === "back" ? "back" : "forward";
  }

  function setFlag(direction) {
    try {
      window.sessionStorage.setItem(FLAG_KEY, JSON.stringify({
        direction: direction,
        at: Date.now()
      }));
    } catch (error) {
      // Private modes can refuse sessionStorage; the navigation still works.
    }
  }

  function readFlag() {
    try {
      var raw = window.sessionStorage.getItem(FLAG_KEY);
      window.sessionStorage.removeItem(FLAG_KEY);
      if (!raw) return null;
      var value = JSON.parse(raw);
      if (!value || Date.now() - Number(value.at || 0) > FLAG_TTL) return null;
      return value;
    } catch (error) {
      return null;
    }
  }

  function turnDuration() {
    try {
      var raw = window.getComputedStyle(document.documentElement)
        .getPropertyValue("--page-turn-duration").trim();
      var value = parseFloat(raw);
      if (!Number.isFinite(value)) return 480;
      return raw.indexOf("s") >= 0 && raw.indexOf("ms") < 0 ? value * 1000 : value;
    } catch (error) {
      return 480;
    }
  }

  function leave(url, direction) {
    if (prefersReducedMotion()) {
      window.location.assign(url);
      return;
    }
    setDirection(direction);
    setFlag(direction);
    document.documentElement.classList.add("page-transitioning");
    var app = document.getElementById("app");
    if (!app) {
      window.location.assign(url);
      return;
    }
    app.classList.remove("page-entering");
    // Force a style flush so the animation starts even on a warm cache.
    void app.offsetWidth;
    app.classList.add("page-leaving");
    // 成就助手复用殖民地的翻页动画，退场多留一点时间把翻页播完。
    var delay = app.classList.contains("ach-app")
      ? (window.matchMedia("(max-width: 760px)").matches ? 300 : 400)
      : Math.min(340, Math.max(180, turnDuration() * 0.64));
    activeTimer = window.setTimeout(function () {
      window.location.assign(url);
    }, delay);
  }

  function enter() {
    var flag = readFlag();
    var app = document.getElementById("app");
    if (!app) {
      document.documentElement.classList.remove("page-entering-armed");
      return;
    }
    if (!flag) {
      document.documentElement.classList.remove("page-entering-armed");
      return;
    }
    setDirection(flag.direction);
    if (prefersReducedMotion()) {
      document.documentElement.classList.remove("page-entering-armed");
      return;
    }
    document.documentElement.classList.add("page-transitioning");
    app.classList.add("page-entering");
    document.documentElement.classList.remove("page-entering-armed");
    activeTimer = window.setTimeout(function () {
      app.classList.remove("page-entering");
      document.documentElement.classList.remove("page-transitioning");
    }, turnDuration() + 60);
  }

  function shouldHandleLink(event, anchor) {
    if (!anchor || !anchor.href) return false;
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.target && anchor.target !== "_self") return false;
    if (anchor.hasAttribute("download")) return false;
    if (anchor.closest("[data-no-transition]")) return false;
    var raw = String(anchor.getAttribute("href") || "");
    if (!raw || raw.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(raw)) return false;

    var url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch (error) {
      return false;
    }
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return false;

    var from = currentIndex();
    var to = targetIndex(url);
    if (from == null || to == null || from === to) return false;
    return { url: url.href, direction: to > from ? "forward" : "back" };
  }

  // 全屏换页不要求目标在 PAGE_ORDER 里：队友剧情等独立页面也走同一套 iframe 承载。
  function fullscreenPageLink(event, anchor) {
    if (!anchor || !anchor.href) return "";
    if (event.defaultPrevented || event.button !== 0) return "";
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return "";
    if (anchor.target && anchor.target !== "_self") return "";
    if (anchor.hasAttribute("download")) return "";
    if (anchor.closest("[data-no-transition]")) return "";
    var raw = String(anchor.getAttribute("href") || "");
    if (!raw || raw.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(raw)) return "";
    var url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch (error) {
      return "";
    }
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return "";
    if (!/\.html?$/i.test(url.pathname)) return "";
    if (url.pathname === window.location.pathname && url.search === window.location.search) return "";
    return url.href;
  }

  function onDocumentClick(event) {
    var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!inFrame() && document.fullscreenElement) {
      var fullscreenUrl = fullscreenPageLink(event, anchor);
      if (fullscreenUrl) {
        event.preventDefault();
        openFullscreenPage(fullscreenUrl);
        return;
      }
    }
    var target = shouldHandleLink(event, anchor);
    if (!target) return;
    event.preventDefault();
    leave(target.url, target.direction);
  }

  function init() {
    document.addEventListener("click", onDocumentClick, true);
    enter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.KoronusPageTransition = {
    leave: leave,
    enter: enter,
    prefersReducedMotion: prefersReducedMotion,
    pageOrder: PAGE_ORDER
  };
})();
