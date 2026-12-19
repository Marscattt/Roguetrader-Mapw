/* 窗口式存档管理器（成就页 / 队友剧情线共用）
 *
 * 不新开页面，直接在页面中间弹一个 4/5 宽的窗口，列出存档目录里的 .zks：
 * 类型 / 存档名 / 主角 / 等级 / 本档成就进度 / 队伍，点一行读取。
 * 数据来自桌面端 /api/save-editor/list?offset=&limit=20（首次只解析 20 个，翻页再取下一页）。
 *
 * 用法：
 *   RT_SAVE_MANAGER.open({
 *     current: { path, hero, rank, saveName },   // 当前已读的存档，可省略
 *     onPick: function (payload) {}              // payload = { token, path, meta }
 *   });
 *   RT_SAVE_MANAGER.close();
 *   RT_SAVE_MANAGER.isOpen();
 */
(function () {
  "use strict";
  if (window.RT_SAVE_MANAGER) return;

  var API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  var apiBase = null;
  var PAGE_SIZE = 20;
  var TYPE_LABELS = { Quick: "快速", Auto: "自动", Manual: "手动", ForImport: "导入", Ironman: "铁人" };

  var state = {
    saves: [],
    total: 0,
    nextOffset: 0,
    hasMore: true,
    type: "all",
    sort: "time",
    q: "",
    page: 0,
    loaded: false,
    loading: false,
    picking: false,
    error: "",
    pageLoading: false,
    loadPromise: null,
    pageToken: 0
  };

  var modal = null;
  var ui = {};
  var current = null;
  var onPick = null;
  var openFlag = false;

  var CSS = `
  .sm-modal { position: fixed; inset: 0; z-index: 9600; display: flex; align-items: center; justify-content: center; }
  .sm-modal[hidden] { display: none; }
  .sm-mask { position: absolute; inset: 0; background: rgba(3,8,11,.74); backdrop-filter: blur(2px); }
  .sm-window {
    position: relative; display: flex; flex-direction: column;
    width: 80vw; max-width: 1580px; height: min(86vh, 900px);
    background: linear-gradient(180deg, #0b161a, #091114);
    border: 1px solid rgba(199,167,106,.34); border-radius: 10px;
    box-shadow: 0 26px 70px rgba(0,0,0,.62);
    color: var(--text, #e8e1d2); overflow: hidden;
  }
  .sm-head { display: flex; align-items: center; gap: 12px; padding: 12px 16px 10px; border-bottom: 1px solid rgba(199,167,106,.18); }
  .sm-title { flex: none; display: flex; align-items: baseline; gap: 10px; font-size: 15px; letter-spacing: .1em; color: var(--gold-bright, #ead29a); }
  .sm-sub { font-size: 11.5px; letter-spacing: 0; color: var(--muted, #9eaaa9); }
  .sm-sub b { color: var(--gold-bright, #ead29a); font-weight: 600; }
  .sm-search {
    flex: 1 1 auto; display: flex; align-items: center; gap: 6px; min-width: 120px;
    border: 1px solid var(--line, rgba(199,167,106,.22)); border-radius: 5px;
    padding: 4px 8px 4px 10px; background: rgba(4,10,13,.6);
  }
  .sm-search input { flex: 1 1 auto; min-width: 0; border: 0; background: transparent; color: var(--text, #e8e1d2); font-size: 12px; outline: none; }
  .sm-search input::placeholder { color: var(--muted, #9eaaa9); }
  .sm-search kbd { font-size: 10px; color: var(--muted, #9eaaa9); border: 1px solid var(--line, rgba(199,167,106,.22)); border-radius: 3px; padding: 0 4px; }
  .sm-btn {
    flex: none; padding: 4px 11px; border: 1px solid var(--line, rgba(199,167,106,.22)); border-radius: 4px;
    background: rgba(4,10,13,.6); color: var(--muted, #9eaaa9); font-size: 11.5px; cursor: pointer;
  }
  .sm-btn:hover:not(:disabled) { color: var(--gold-bright, #ead29a); border-color: var(--gold, #c7a76a); }
  .sm-btn:disabled { opacity: .45; cursor: default; }
  .sm-x {
    flex: none; width: 26px; height: 26px; line-height: 1;
    background: transparent; color: var(--muted, #9eaaa9); border: 1px solid var(--line, rgba(199,167,106,.24));
    border-radius: 5px; cursor: pointer; font-size: 16px;
  }
  .sm-x:hover { color: var(--gold-bright, #ead29a); border-color: var(--gold, #c7a76a); }
  .sm-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 16px; border-bottom: 1px solid rgba(199,167,106,.12); }
  .sm-tabs { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--line, rgba(199,167,106,.22)); border-radius: 5px; background: rgba(4,10,13,.6); }
  .sm-tabs button {
    border: 0; background: transparent; color: var(--muted, #9eaaa9); font-size: 11.5px;
    padding: 3px 9px; border-radius: 3px; cursor: pointer; letter-spacing: .04em; white-space: nowrap;
  }
  .sm-tabs button span { margin-left: 5px; font-size: 10px; opacity: .68; font-variant-numeric: tabular-nums; }
  .sm-tabs button:hover { color: var(--gold-bright, #ead29a); }
  .sm-tabs button.active { background: rgba(199,167,106,.16); color: var(--gold-bright, #ead29a); }
  .sm-sum { margin-left: auto; font-size: 10.5px; color: var(--muted, #9eaaa9); letter-spacing: .02em; }
  .sm-head-row, .sm-row {
    display: grid;
    grid-template-columns: 58px minmax(170px, 1.25fr) 108px 58px 146px minmax(180px, 1.45fr);
    gap: 11px; align-items: center;
  }
  .sm-head-row { padding: 7px 18px 6px; font-size: 10.5px; letter-spacing: .12em; color: var(--gold, #c7a76a); border-bottom: 1px solid rgba(199,167,106,.14); }
  .sm-list { flex: 1 1 auto; overflow-y: auto; padding: 0 18px 14px; scrollbar-width: thin; scrollbar-color: rgba(199,167,106,.34) transparent; }
  .sm-list::-webkit-scrollbar { width: 9px; }
  .sm-list::-webkit-scrollbar-thumb { background: rgba(199,167,106,.26); border-radius: 99px; }
  .sm-row { padding: 8px 0; border-bottom: 1px solid rgba(199,167,106,.1); cursor: pointer; transition: background .14s, box-shadow .14s; }
  .sm-row:hover { background: rgba(199,167,106,.06); }
  .sm-row.is-current { background: rgba(199,167,106,.1); box-shadow: inset 2px 0 0 var(--gold, #c7a76a); }
  .sm-row.busy { opacity: .5; pointer-events: none; }
  .sm-row:focus-visible { outline: 1px solid var(--gold, #c7a76a); outline-offset: 2px; }
  .sm-type {
    justify-self: start; padding: 2px 7px; border: 1px solid rgba(199,167,106,.3); border-radius: 4px;
    font-size: 10.5px; letter-spacing: .06em; color: var(--gold, #c7a76a); background: rgba(199,167,106,.06);
  }
  .sm-type.auto { color: #8fb4c4; border-color: rgba(143,180,196,.32); background: rgba(143,180,196,.07); }
  .sm-type.quick { color: #a9c48f; border-color: rgba(169,196,143,.32); background: rgba(169,196,143,.07); }
  .sm-name { min-width: 0; }
  .sm-name b { display: block; font-size: 13px; font-weight: 500; color: var(--text, #e8e1d2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sm-name small { display: block; margin-top: 2px; font-size: 10.5px; color: var(--muted, #9eaaa9); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sm-hero { min-width: 0; font-size: 12.5px; color: #e7d7b2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sm-hero.none { color: var(--muted, #9eaaa9); }
  .sm-rank { display: flex; align-items: baseline; gap: 5px; font-size: 17px; color: var(--gold-bright, #ead29a); font-variant-numeric: tabular-nums; }
  .sm-rank small { font-size: 10.5px; color: var(--muted, #9eaaa9); }
  .sm-ach { min-width: 0; }
  .sm-ach .top { display: flex; align-items: baseline; gap: 2px; font-size: 10.5px; color: var(--muted, #9eaaa9); font-variant-numeric: tabular-nums; }
  .sm-ach .top b { font-size: 13px; font-weight: 500; color: var(--gold-bright, #ead29a); }
  .sm-ach .track { height: 5px; margin-top: 4px; overflow: hidden; border-radius: 99px; background: rgba(199,167,106,.12); }
  .sm-ach .track i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, rgba(199,167,106,.55), var(--gold-bright, #ead29a)); }
  .sm-ach.unknown .top b { color: var(--muted, #9eaaa9); }
  .sm-ach.unknown .track i { width: 0 !important; }
  .sm-party { display: flex; flex-wrap: wrap; gap: 5px; min-width: 0; }
  .sm-pc {
    display: inline-flex; align-items: baseline; gap: 4px; padding: 2px 7px;
    border: 1px solid rgba(199,167,106,.34); border-radius: 4px; background: rgba(199,167,106,.09);
    font-size: 11.5px; color: var(--text, #e8e1d2); white-space: nowrap;
  }
  .sm-pc b { font-size: 10px; font-weight: 400; color: var(--gold, #c7a76a); font-variant-numeric: tabular-nums; }
  .sm-none { font-size: 11.5px; color: var(--muted, #9eaaa9); }
  .sm-empty { padding: 28px 4px; font-size: 12.5px; line-height: 1.8; color: var(--muted, #9eaaa9); }
  .sm-empty b { color: var(--gold-bright, #ead29a); font-weight: 500; }
  .sm-foot { display: flex; align-items: center; gap: 12px; padding: 9px 16px; border-top: 1px solid rgba(199,167,106,.18); }
  .sm-dir { flex: 1 1 auto; min-width: 0; font-size: 10.5px; line-height: 1.5; color: var(--muted, #9eaaa9); }
  .sm-dir b { color: var(--gold, #c7a76a); font-weight: 500; word-break: break-all; }
  .sm-pager { flex: none; display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--muted, #9eaaa9); font-variant-numeric: tabular-nums; }
  .sm-pager button {
    padding: 4px 11px; border: 1px solid rgba(199,167,106,.3); border-radius: 5px;
    background: rgba(199,167,106,.06); color: var(--gold-bright, #ead29a); font-size: 11.5px; cursor: pointer;
  }
  .sm-pager button:hover:not(:disabled) { background: rgba(199,167,106,.16); border-color: var(--gold, #c7a76a); }
  .sm-pager button:disabled { opacity: .35; cursor: default; }
  .sm-pager b { color: var(--gold-bright, #ead29a); font-weight: 600; }
  .sm-drop-hint {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    background: rgba(6,14,18,.82); border: 2px dashed rgba(199,167,106,.5); border-radius: 10px;
    font-size: 14px; letter-spacing: .1em; color: var(--gold-bright, #ead29a); pointer-events: none;
  }
  .sm-drop-hint[hidden] { display: none; }
  @media (max-width: 1180px) {
    .sm-head-row, .sm-row { grid-template-columns: 54px minmax(140px, 1.1fr) 90px 52px 120px minmax(150px, 1.3fr); gap: 8px; }
  }
  `;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function injectStyle() {
    if (document.getElementById("saveManagerStyle")) return;
    var style = document.createElement("style");
    style.id = "saveManagerStyle";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function stamp(iso) {
    if (!iso) return "—";
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
    return m ? m[1] + "-" + m[2] + "-" + m[3] + " " + m[4] + ":" + m[5] : iso;
  }

  function playtime(raw) {
    if (!raw) return "";
    var m = /^(\d+):(\d{2})/.exec(raw);
    if (!m) return "";
    return "已玩 " + Number(m[1]) + "h" + m[2] + "m";
  }

  /* ---------- 接口 ---------- */
  function apiFetch(path, options) {
    var bases = apiBase !== null ? [apiBase] : API_BASES.slice();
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
        if (err instanceof TypeError) return attempt(); // 端口没开
        throw err;
      });
    }
    return attempt();
  }

  /* ---------- DOM ---------- */
  function build() {
    injectStyle();
    modal = node("div", "sm-modal");
    modal.id = "smModal";
    modal.hidden = true;

    var mask = node("div", "sm-mask");
    mask.id = "smMask";
    modal.appendChild(mask);

    var win = node("div", "sm-window");
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-modal", "true");
    win.setAttribute("aria-label", "存档管理器");

    var head = node("div", "sm-head");
    var title = node("div", "sm-title", "存档管理器");
    ui.sub = node("span", "sm-sub", "");
    title.appendChild(ui.sub);
    head.appendChild(title);

    var search = node("label", "sm-search");
    ui.q = document.createElement("input");
    ui.q.type = "search";
    ui.q.id = "smQ";
    ui.q.placeholder = "搜索存档名、主角、队友…";
    ui.q.autocomplete = "off";
    search.appendChild(ui.q);
    search.appendChild(node("kbd", null, "/"));
    head.appendChild(search);

    ui.refresh = node("button", "sm-btn", "重新扫描");
    ui.refresh.type = "button";
    head.appendChild(ui.refresh);

    var x = node("button", "sm-x", "×");
    x.type = "button";
    x.id = "smClose";
    x.title = "关闭（Esc）";
    head.appendChild(x);
    win.appendChild(head);

    var bar = node("div", "sm-bar");
    ui.types = node("div", "sm-tabs");
    ui.types.id = "smTypes";
    bar.appendChild(ui.types);
    ui.sorts = node("div", "sm-tabs");
    ui.sorts.id = "smSorts";
    bar.appendChild(ui.sorts);
    ui.sum = node("div", "sm-sum", "");
    bar.appendChild(ui.sum);
    win.appendChild(bar);

    var headRow = node("div", "sm-head-row");
    ["类型", "存档", "主角", "等级", "本档成就", "队伍"].forEach(function (label) {
      headRow.appendChild(node("span", null, label));
    });
    win.appendChild(headRow);

    ui.list = node("div", "sm-list");
    ui.list.id = "smList";
    win.appendChild(ui.list);

    var foot = node("div", "sm-foot");
    ui.dir = node("div", "sm-dir", "");
    foot.appendChild(ui.dir);
    ui.pager = node("div", "sm-pager");
    ui.pager.id = "smPager";
    foot.appendChild(ui.pager);
    win.appendChild(foot);

    ui.drop = node("div", "sm-drop-hint", "松手读取这个 .zks 存档");
    ui.drop.hidden = true;
    win.appendChild(ui.drop);

    modal.appendChild(win);
    document.body.appendChild(modal);

    mask.addEventListener("click", close);
    x.addEventListener("click", close);
    ui.refresh.addEventListener("click", function () { load(true, true); });
    ui.q.addEventListener("input", function () {
      state.q = ui.q.value.trim().toLowerCase();
      state.page = 0;
      render();
    });
    ui.types.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-type]");
      if (!btn) return;
      state.type = btn.dataset.type;
      state.page = 0;
      render();
    });
    ui.sorts.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-sort]");
      if (!btn) return;
      state.sort = btn.dataset.sort;
      state.page = 0;
      render();
    });
    ui.pager.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-page]");
      if (!btn || btn.disabled) return;
      goPage(state.page + (btn.dataset.page === "next" ? 1 : -1));
    });
    ui.list.addEventListener("click", function (ev) {
      var row = ev.target.closest(".sm-row");
      if (!row || !row.dataset.path) return;
      var save = state.saves.filter(function (s) { return s.path === row.dataset.path; })[0];
      if (save) pick(save, row);
    });
    ui.list.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter") return;
      var row = ev.target.closest(".sm-row");
      if (!row || !row.dataset.path) return;
      var save = state.saves.filter(function (s) { return s.path === row.dataset.path; })[0];
      if (save) pick(save, row);
    });

    document.addEventListener("keydown", function (ev) {
      if (!openFlag) return;
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); close(); return; }
      if (ev.key === "/" && document.activeElement !== ui.q) {
        ev.preventDefault();
        ev.stopPropagation(); // 别让页面自己的 "/" 快捷键把焦点抢回去
        ui.q.focus();
      }
    }, true);

    /* 拖入 .zks 直接读 */
    var depth = 0;
    win.addEventListener("dragenter", function (ev) {
      if (!ev.dataTransfer || Array.prototype.indexOf.call(ev.dataTransfer.types, "Files") < 0) return;
      depth += 1;
      ui.drop.hidden = false;
    });
    win.addEventListener("dragover", function (ev) { ev.preventDefault(); });
    win.addEventListener("dragleave", function () {
      depth = Math.max(0, depth - 1);
      if (depth === 0) ui.drop.hidden = true;
    });
    win.addEventListener("drop", function (ev) {
      ev.preventDefault();
      depth = 0;
      ui.drop.hidden = true;
      var file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (file) openFile(file);
    });
  }

  /* ---------- 渲染 ---------- */
  function typeCount(type) {
    if (type === "all") return state.saves.length;
    return state.saves.filter(function (s) { return s.type === type; }).length;
  }

  function countLabel(n) {
    return n + (state.hasMore ? "+" : "");
  }

  function renderTabs() {
    var types = ["all"].concat(Object.keys(TYPE_LABELS).filter(function (t) { return typeCount(t) > 0; }));
    ui.types.innerHTML = types.map(function (t) {
      var label = t === "all" ? "全部" : (TYPE_LABELS[t] || "存档");
      return '<button type="button" data-type="' + t + '"' + (state.type === t ? ' class="active"' : "") + ">" +
        esc(label) + "<span>" + esc(countLabel(typeCount(t))) + "</span></button>";
    }).join("");

    var sorts = [["time", "最近保存"], ["rank", "最高等级"], ["party", "队伍人数"]];
    ui.sorts.innerHTML = sorts.map(function (pair) {
      return '<button type="button" data-sort="' + pair[0] + '"' + (state.sort === pair[0] ? ' class="active"' : "") + ">" +
        esc(pair[1]) + "</button>";
    }).join("");
  }

  function matches(save) {
    if (state.type !== "all" && save.type !== state.type) return false;
    if (!state.q) return true;
    var hay = [save.name, save.hero, save.typeLabel].join(" ").toLowerCase();
    if (hay.indexOf(state.q) >= 0) return true;
    return (save.companions || []).some(function (c) {
      return (c.name + " " + c.full).toLowerCase().indexOf(state.q) >= 0;
    });
  }

  function visible() {
    var rows = state.saves.filter(matches);
    if (state.sort === "rank") {
      rows = rows.slice().sort(function (a, b) { return (b.rank || 0) - (a.rank || 0); });
    } else if (state.sort === "party") {
      rows = rows.slice().sort(function (a, b) { return (b.partySize || 0) - (a.partySize || 0); });
    }
    return rows;
  }

  function achievementHtml(save) {
    var total = Number(save.achievementTotal || 153);
    var known = typeof save.achievementCount === "number" && save.achievementHistoryAvailable !== false;
    var count = known ? Math.max(0, Math.min(Number(save.achievementCount) || 0, total)) : 0;
    var pct = total > 0 && known ? (count / total * 100) : 0;
    return '<div class="sm-ach' + (known ? "" : " unknown") + '" title="' +
      (known ? "本档已激活 " + count + " 个成就" : "这个存档没有可用的成就 history") + '">' +
      '<div class="top"><b>' + (known ? count : "—") + "</b><span>/" + total + "</span></div>" +
      '<div class="track"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      "</div>";
  }

  function rowHtml(save) {
    var party = (save.companions || []).filter(function (c) { return c.inParty; });
    var chips = party.length
      ? party.map(function (c) {
        return '<i class="sm-pc" title="' + esc(c.full) + '">' + esc(c.name) + "<b>" + (c.level || 0) + "</b></i>";
      }).join("")
      : '<span class="sm-none">无队友</span>';
    var sub = stamp(save.savedAt) +
      (playtime(save.gameTime) ? " · " + playtime(save.gameTime) : "") +
      (save.chapter ? " · 第" + save.chapter + "章" : "");
    var typeClass = save.type === "Auto" ? " auto" : (save.type === "Quick" ? " quick" : "");
    var isCurrent = current && current.path && save.path === current.path;
    return '<div class="sm-row' + (isCurrent ? " is-current" : "") + '" data-path="' + esc(save.path) + '" tabindex="0">' +
      '<span class="sm-type' + typeClass + '">' + esc(save.typeLabel) + "</span>" +
      '<div class="sm-name"><b>' + esc(save.name) + "</b><small>" + esc(sub) + "</small></div>" +
      '<div class="sm-hero' + (save.hero ? "" : " none") + '" title="主角">' + esc(save.hero || "—") + "</div>" +
      '<div class="sm-rank">' + (save.rank || 0) + "<small>级</small></div>" +
      achievementHtml(save) +
      '<div class="sm-party">' + chips + "</div>" +
      "</div>";
  }

  function render() {
    if (!state.loaded) return;
    renderTabs();

    if (state.error) {
      ui.list.innerHTML = '<div class="sm-empty">' + esc(state.error) +
        "<br>请用桌面版打开工具，或确认存档服务正在运行。</div>";
      ui.pager.innerHTML = "";
      ui.sum.textContent = "";
      return;
    }

    var rows = visible();

    // 翻页先切页：这一页的数据还没扫到就只显示“加载中”，不把人按在上一页等。
    if (state.pageLoading) {
      ui.list.innerHTML = '<div class="sm-empty">正在加载第 ' + (state.page + 1) + " 页…</div>";
      ui.pager.innerHTML =
        '<button type="button" data-page="prev"' + (state.page === 0 ? " disabled" : "") + ">‹ 上一页</button>" +
        "<span>第 <b>" + (state.page + 1) + "</b> / … 页</span>" +
        '<button type="button" data-page="next">下一页 ›</button>';
      ui.sum.textContent = "已加载 " + state.saves.length + " / " + (state.total || state.saves.length) +
        " 个存档 · 正在加载第 " + (state.page + 1) + " 页";
      return;
    }

    var pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (state.page > pages - 1) state.page = pages - 1;
    if (state.page < 0) state.page = 0;
    var start = state.page * PAGE_SIZE;
    var slice = rows.slice(start, start + PAGE_SIZE);

    if (!rows.length) {
      ui.list.innerHTML = '<div class="sm-empty">' +
        (state.saves.length ? "没有符合条件的存档" : "存档目录里没有 .zks 存档") +
        "</div>";
    } else {
      ui.list.innerHTML = slice.map(rowHtml).join("");
    }

    var filtered = state.type !== "all" || !!state.q;
    var estimatedPages = Math.max(1, Math.ceil((state.total || state.saves.length) / PAGE_SIZE));
    var pageTotal = state.hasMore ? (filtered ? "?" : String(estimatedPages)) : String(pages);
    var nextDisabled = state.page >= pages - 1 && !state.hasMore;
    ui.pager.innerHTML =
      '<button type="button" data-page="prev"' + (state.page === 0 ? " disabled" : "") + ">‹ 上一页</button>" +
      "<span>第 <b>" + (state.page + 1) + "</b> / " + pageTotal + " 页</span>" +
      '<button type="button" data-page="next"' + (nextDisabled ? " disabled" : "") + ">下一页 ›</button>";

    var total = state.total || state.saves.length;
    ui.sum.textContent = "已加载 " + state.saves.length + " / " + total + " 个存档" +
      (state.hasMore ? " · 翻页继续扫描" : "") +
      (rows.length !== state.saves.length ? " · 当前筛选 " + rows.length : "");
  }

  function setSub(html) {
    if (ui.sub) ui.sub.innerHTML = html;
  }

  function renderSub() {
    if (current && (current.hero || current.saveName)) {
      setSub("当前：<b>" + esc(current.hero || "未命名") + "</b> · 等级 " + (current.rank || "?") +
        (current.saveName ? " · " + esc(current.saveName) : ""));
    } else {
      setSub("点一行读取，或拖入 .zks");
    }
  }

  function load(reset, refresh) {
    if (state.loading) return state.loadPromise || Promise.resolve(false);
    if (reset) {
      state.saves = [];
      state.total = 0;
      state.nextOffset = 0;
      state.hasMore = true;
      state.page = 0;
      state.loaded = false;
      state.error = "";
      state.pageLoading = false;
      state.pageToken += 1;
    }
    state.loading = true;
    if (ui.refresh) ui.refresh.disabled = true;
    if (!state.loaded) ui.list.innerHTML = '<div class="sm-empty">正在扫描前 20 个存档…</div>';
    ui.sum.textContent = reset ? "正在扫描前 20 个存档…" : "正在扫描下一页…";

    var url = "/api/save-editor/list?offset=" + state.nextOffset + "&limit=" + PAGE_SIZE +
      (refresh ? "&refresh=1" : "");

    state.loadPromise = apiFetch(url, { method: "GET", cache: "no-store" })
      .then(function (payload) {
        var incoming = payload.saves || [];
        state.saves = reset ? incoming : state.saves.concat(incoming);
        state.total = Number(payload.total || state.saves.length);
        state.nextOffset = Number(payload.offset || 0) + incoming.length;
        state.hasMore = payload.hasMore !== false && state.nextOffset < state.total;
        state.loaded = true;
        state.error = "";
        ui.dir.innerHTML = "存档目录 <b>" + esc(payload.dir || "") + "</b>" +
          (payload.skipped ? " · 本页跳过 " + payload.skipped + " 个读不懂的文件" : "");
        return true;
      })
      .catch(function (err) {
        state.loaded = true;
        state.error = "没有连上存档服务：" + (err.message || "读取失败");
        return false;
      })
      .then(function (ok) {
        state.loading = false;
        state.loadPromise = null;
        if (ui.refresh) ui.refresh.disabled = false;
        render();
        return ok;
      });

    return state.loadPromise;
  }

  // 一直往后扫，直到够填第 page 页（或扫完）；已经在扫就排队等这一轮。
  function ensureLoadedFor(page, tries) {
    tries = tries || 0;
    var filtered = visible().length;
    if (filtered >= (page + 1) * PAGE_SIZE || !state.hasMore) return Promise.resolve(true);
    if (tries > 30) return Promise.resolve(false);
    if (state.loading) {
      return (state.loadPromise || Promise.resolve(true)).then(function (ok) {
        return ok ? ensureLoadedFor(page, tries + 1) : false;
      });
    }
    return load(false).then(function (ok) {
      return ok ? ensureLoadedFor(page, tries + 1) : false;
    });
  }

  function goPage(nextPage) {
    if (nextPage < 0) return;
    var filtered = visible().length;
    var knownPages = Math.max(1, Math.ceil(filtered / PAGE_SIZE));
    if (nextPage >= knownPages && !state.hasMore) return;

    // 立即切到目标页；数据没到位就先显示加载中。
    state.page = nextPage;
    var needLoad = filtered < (nextPage + 1) * PAGE_SIZE && state.hasMore;
    state.pageLoading = needLoad;
    state.pageToken += 1;
    var token = state.pageToken;
    render();
    ui.list.scrollTop = 0;
    if (!needLoad) return;

    ensureLoadedFor(nextPage).then(function (ok) {
      if (token !== state.pageToken) return; // 期间又翻过页，交给最新那次
      state.pageLoading = false;
      if (ok) {
        var rows = visible().length;
        var pages = Math.max(1, Math.ceil(rows / PAGE_SIZE));
        if (state.page > pages - 1) state.page = pages - 1;
      }
      render();
    });
  }

  /* ---------- 上次读过的存档（同一窗口的标签页内共用，关掉标签就没了） ---------- */
  var LAST_KEY = "rt.saveEditor.last";

  // 旧版本把它写进 localStorage（长期保留），这里清掉，改存 sessionStorage。
  try { localStorage.removeItem(LAST_KEY); } catch (err) { /* ignore */ }

  var lastInfo = (function () {
    try {
      var raw = sessionStorage.getItem(LAST_KEY);
      if (!raw) return null;
      var info = JSON.parse(raw);
      if (!info || !info.path || !info.meta) return null;
      return info;
    } catch (err) {
      return null;
    }
  })();

  function remember(payload) {
    try {
      var meta = (payload && payload.meta) || {};
      var info = {
        token: (payload && payload.token) || "",
        path: (payload && payload.path) || "",
        meta: meta,
        at: Date.now()
      };
      if (!info.path) return null;
      lastInfo = info;
      try { sessionStorage.setItem(LAST_KEY, JSON.stringify(info)); } catch (err) { /* 存不下就只留内存 */ }
      return info;
    } catch (err) {
      return null;
    }
  }

  function recall() {
    return lastInfo;
  }

  function forget() {
    lastInfo = null;
    try { sessionStorage.removeItem(LAST_KEY); } catch (err) { /* ignore */ }
  }

  /* ---------- 读取 ---------- */
  function afterPick(payload, save) {
    var meta = payload.meta || {};
    current = {
      path: payload.path || save.path,
      hero: meta.hero || save.hero || "",
      rank: meta.rank || save.rank || 0,
      saveName: meta.saveName || save.name || ""
    };
    remember(payload);
    renderSub();
    close();
    if (typeof onPick === "function") onPick(payload);
  }

  function pick(save, rowEl) {
    if (state.picking) return;
    state.picking = true;
    if (rowEl) rowEl.classList.add("busy");
    setSub("正在读取 <b>" + esc(save.name) + "</b>…");
    apiFetch("/api/save-editor/open-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: save.path })
    }).then(function (payload) {
      afterPick(payload, save);
    }).catch(function (err) {
      setSub("读取失败：" + esc(err.message || ""));
    }).then(function () {
      state.picking = false;
      if (rowEl) rowEl.classList.remove("busy");
    });
  }

  function openFile(file) {
    if (!file) return;
    if (!/\.zks$/i.test(file.name)) {
      setSub("请选择 .zks 存档");
      return;
    }
    if (state.picking) return;
    state.picking = true;
    setSub("正在读取 <b>" + esc(file.name) + "</b>…");
    apiFetch("/api/save-editor/open", {
      method: "POST",
      headers: { "X-File-Name": encodeURIComponent(file.name) },
      body: file
    }).then(function (payload) {
      afterPick(payload, { path: file.name, name: file.name, hero: "", rank: 0 });
    }).catch(function (err) {
      setSub("读取失败：" + esc(err.message || ""));
    }).then(function () { state.picking = false; });
  }

  /* ---------- 开关 ---------- */
  function open(opts) {
    opts = opts || {};
    if (!modal) build();
    onPick = typeof opts.onPick === "function" ? opts.onPick : onPick;
    current = opts.current || current;
    modal.hidden = false;
    openFlag = true;
    renderSub();
    if (!state.loaded) {
      load(true, false);
    } else {
      render();
    }
    if (ui.q) ui.q.value = state.q;
  }

  function close() {
    if (!modal) return;
    modal.hidden = true;
    openFlag = false;
    if (document.activeElement && modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  function isOpen() {
    return openFlag;
  }

  window.RT_SAVE_MANAGER = {
    open: open,
    close: close,
    isOpen: isOpen,
    reload: function () { return load(true, true); },
    remember: remember,
    recall: recall,
    forget: forget
  };
})();