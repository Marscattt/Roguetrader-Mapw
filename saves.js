/* 存档管理器：按页扫描存档目录（首次只解析 20 个，翻页再解析下一页）。
 *
 * 数据来自桌面端 /api/save-editor/list?offset=&limit=20。
 * 点任意一行在该存档上打开成就页。
 */
(function () {
  "use strict";

  var API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  var apiBase = null;
  var PAGE_SIZE = 20;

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
    loading: false
  };

  var listEl = document.getElementById("savesList");
  var summaryEl = document.getElementById("savesSummary");
  var typeNav = document.getElementById("savesTypeNav");
  var sortNav = document.getElementById("savesSortNav");
  var searchInput = document.getElementById("savesSearch");
  var refreshBtn = document.getElementById("savesRefresh");
  var dirEl = document.getElementById("savesDir");
  var pagerEl = document.getElementById("savesPager");

  var TYPE_LABELS = { Quick: "快速", Auto: "自动", Manual: "手动", ForImport: "导入", Ironman: "铁人" };

  var backLink = document.getElementById("savesBack");
  if (new URLSearchParams(location.search).get("from") === "achievements" && backLink) {
    backLink.href = "achievements.html";
    backLink.textContent = "↩ 成就";
    backLink.title = "返回成就页";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function apiFetch(path, options) {
    var bases = apiBase !== null ? [apiBase] : API_BASES;
    return bases.reduce(function (chain, base) {
      return chain.catch(function () {
        return fetch(base + path, options).then(function (res) {
          if (res.status === 501) throw new Error("当前入口没有存档服务，请用桌面版打开");
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json().then(function (payload) {
            if (!payload || payload.ok !== true) throw new Error((payload && payload.error) || "读取失败");
            apiBase = base;
            return payload;
          });
        });
      });
    }, Promise.reject(new Error("no base")));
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

  function inParty(save) {
    return (save.companions || []).filter(function (c) { return c.inParty; });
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

  function countOf(type) {
    if (type === "all") return state.saves.length;
    return state.saves.filter(function (s) { return s.type === type; }).length;
  }

  function countLabel(n) {
    return n + (state.hasMore ? "+" : "");
  }

  function renderNav() {
    var types = ["all"].concat(Object.keys(TYPE_LABELS).filter(function (t) { return countOf(t) > 0; }));
    typeNav.innerHTML = types.map(function (t) {
      var label = t === "all" ? "全部" : (TYPE_LABELS[t] || "存档");
      return '<button type="button" data-type="' + t + '"' + (state.type === t ? ' class="active"' : "") + ">" +
        esc(label) + "<span>" + esc(countLabel(countOf(t))) + "</span></button>";
    }).join("");

    var sorts = [["time", "最近保存"], ["rank", "最高等级"], ["party", "队伍人数"]];
    sortNav.innerHTML = sorts.map(function (pair) {
      return '<button type="button" data-sort="' + pair[0] + '"' + (state.sort === pair[0] ? ' class="active"' : "") + ">" +
        esc(pair[1]) + "</button>";
    }).join("");
  }

  function achievementHtml(save) {
    var total = Number(save.achievementTotal || 153);
    var known = typeof save.achievementCount === "number" && save.achievementHistoryAvailable !== false;
    var count = known ? Math.max(0, Math.min(Number(save.achievementCount) || 0, total)) : 0;
    var pct = total > 0 && known ? (count / total * 100) : 0;
    return '<div class="save-ach' + (known ? "" : " unknown") + '" title="' +
      (known ? "本档已激活 " + count + " 个成就" : "这个存档没有可用的成就 history") + '">' +
      '<div class="save-ach-top"><b>' + (known ? count : "—") + "</b><span>/" + total + "</span></div>" +
      '<div class="save-ach-track"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      "</div>";
  }

  function rowHtml(save) {
    var party = inParty(save);
    var chips = party.length
      ? party.map(function (c) {
        return '<i class="pc" title="' + esc(c.full) + '">' + esc(c.name) + "<b>" + (c.level || 0) + "</b></i>";
      }).join("")
      : '<span class="none">无队友（单人）</span>';
    var sub = stamp(save.savedAt) + (playtime(save.gameTime) ? " · " + playtime(save.gameTime) : "") +
      (save.chapter ? " · 第" + save.chapter + "章" : "");
    var typeClass = save.type === "Auto" ? " auto" : (save.type === "Quick" ? " quick" : "");
    return '<div class="save-row" data-path="' + esc(save.path) + '" data-name="' + esc(save.name) + '">' +
      '<span class="save-type' + typeClass + '">' + esc(save.typeLabel) + "</span>" +
      '<div class="save-name"><b>' + esc(save.name) + "</b><small>" + esc(sub) + "</small></div>" +
      '<div class="save-rank">' + (save.rank || 0) + "<small>级</small></div>" +
      achievementHtml(save) +
      '<div class="save-party">' + chips + "</div>" +
      "</div>";
  }

  function render() {
    if (!state.loaded) return;
    renderNav();
    var rows = visible();
    var pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (state.page > pages - 1) state.page = pages - 1;
    if (state.page < 0) state.page = 0;
    var start = state.page * PAGE_SIZE;
    var slice = rows.slice(start, start + PAGE_SIZE);

    if (!rows.length) {
      listEl.innerHTML = '<div class="save-empty">' + (state.saves.length ? "没有符合条件的存档" : "存档目录里没有 .zks 存档") + "</div>";
    } else {
      listEl.innerHTML = slice.map(rowHtml).join("");
    }

    pagerEl.hidden = !rows.length;
    if (rows.length) {
      // 没有类型/搜索筛选时，存档总数就是分页基数，可以直接算出总页数；
      // 有筛选时只有已加载部分，筛选后的总页数要等全部扫完才知道，仍显示 ?。
      var filtered = state.type !== "all" || !!state.q;
      var estimatedPages = Math.max(1, Math.ceil((state.total || state.saves.length) / PAGE_SIZE));
      var pageTotal = state.hasMore ? (filtered ? "?" : String(estimatedPages)) : String(pages);
      var nextDisabled = state.page >= pages - 1 && !state.hasMore;
      pagerEl.innerHTML =
        '<button type="button" data-page="prev"' + (state.page === 0 ? " disabled" : "") + ">‹ 上一页</button>" +
        "<span>第 <b>" + (state.page + 1) + "</b> / " + pageTotal + " 页 · 已加载 " +
        state.saves.length + " / " + (state.total || state.saves.length) + " 个</span>" +
        '<button type="button" data-page="next"' + (nextDisabled ? " disabled" : "") + ">下一页 ›</button>";
    }

    var total = state.total || state.saves.length;
    var latest = state.saves[0];
    summaryEl.innerHTML = "已加载 <b>" + state.saves.length + "</b> / " + total + " 个存档" +
      (latest ? " · 最近 " + esc(stamp(latest.savedAt)) : "") +
      (state.hasMore ? " · 翻页会继续扫描后面的存档" : "") +
      (rows.length !== state.saves.length ? " · 当前筛选 " + rows.length : "");
  }

  function load(reset, refresh) {
    if (state.loading) return Promise.resolve();
    if (reset) {
      state.saves = [];
      state.total = 0;
      state.nextOffset = 0;
      state.hasMore = true;
      state.page = 0;
      state.loaded = false;
    }
    state.loading = true;
    refreshBtn.disabled = true;
    if (!state.loaded) listEl.innerHTML = '<div class="saves-loading">正在扫描前 20 个存档…</div>';
    summaryEl.textContent = reset ? "正在扫描前 20 个存档…" : "正在扫描下一页…";

    var url = "/api/save-editor/list?offset=" + state.nextOffset + "&limit=" + PAGE_SIZE +
      (refresh ? "&refresh=1" : "");

    return apiFetch(url, { method: "GET" })
      .then(function (payload) {
        var incoming = payload.saves || [];
        state.saves = reset ? incoming : state.saves.concat(incoming);
        state.total = Number(payload.total || state.saves.length);
        state.nextOffset = Number(payload.offset || 0) + incoming.length;
        state.hasMore = payload.hasMore !== false && state.nextOffset < state.total;
        state.loaded = true;
        dirEl.hidden = false;
        dirEl.innerHTML = "存档目录<br><b>" + esc(payload.dir || "") + "</b>" +
          (payload.skipped ? "<br>本页跳过 " + payload.skipped + " 个读不懂的文件" : "");
        render();
      })
      .catch(function (err) {
        summaryEl.textContent = "读取失败：" + err.message;
        if (!state.loaded) {
          listEl.innerHTML = '<div class="save-empty">没有连上存档服务。请用桌面版打开，或确认工具正在运行。</div>';
        }
      })
      .then(function () {
        state.loading = false;
        refreshBtn.disabled = false;
      });
  }

  function goPage(nextPage) {
    if (nextPage < 0) return;
    var needed = (nextPage + 1) * PAGE_SIZE;
    if (nextPage > state.page && needed > state.saves.length && state.hasMore) {
      load(false).then(function () {
        state.page = Math.min(nextPage, Math.max(0, Math.ceil(state.saves.length / PAGE_SIZE) - 1));
        render();
        listEl.scrollTop = 0;
      });
      return;
    }
    state.page = nextPage;
    render();
    listEl.scrollTop = 0;
  }

  typeNav.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-type]");
    if (!btn) return;
    state.type = btn.dataset.type;
    state.page = 0;
    render();
  });

  sortNav.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    state.page = 0;
    render();
  });

  searchInput.addEventListener("input", function () {
    state.q = searchInput.value.trim().toLowerCase();
    state.page = 0;
    render();
  });

  pagerEl.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-page]");
    if (!btn || btn.disabled) return;
    goPage(state.page + (btn.dataset.page === "next" ? 1 : -1));
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== searchInput) {
      ev.preventDefault();
      searchInput.focus();
    }
  });

  listEl.addEventListener("click", function (ev) {
    var row = ev.target.closest(".save-row");
    if (!row || !row.dataset.path) return;
    location.href = "achievements.html?path=" + encodeURIComponent(row.dataset.path);
  });

  refreshBtn.addEventListener("click", function () { load(true, true); });

  load(true, false);
})();
