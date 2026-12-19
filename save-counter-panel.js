/* 队友剧情计数 · 读存档 / 改计数
 *
 * 只列各角色 tree.json 里真正参与结局判定的计数（assets/data/romance/counters.js）。
 * 侧边栏只放入口按钮，编辑界面在页面中间弹出。
 */
(function () {
  "use strict";

  const STYLE_ID = "saveCounterStyle";
  const CSS = `
  .save-counter-block { display: block; }
  .save-open-btn { width: 100%; }
  .save-current {
    margin-top: 6px; padding: 5px 8px; width: 100%; box-sizing: border-box;
    font-size: 10.5px; line-height: 1.6; text-align: left;
    color: #8ea3a8; background: rgba(214,178,106,.06);
    border: 1px solid rgba(214,178,106,.18); border-radius: 5px;
    cursor: pointer;
  }
  .save-current[hidden] { display: none; }
  .save-current b { color: #f2d9a4; font-weight: 500; }
  .save-current:hover { border-color: rgba(214,178,106,.42); }
  .save-modal { position: fixed; inset: 0; z-index: 9500; display: flex; align-items: center; justify-content: center; }
  .save-modal[hidden] { display: none; }
  .save-modal-mask { position: absolute; inset: 0; background: rgba(3,8,11,.72); backdrop-filter: blur(2px); }
  .save-modal-body {
    position: relative; display: flex; flex-direction: column;
    width: 80vw; max-width: 1200px; height: min(86vh, 900px);
    background: linear-gradient(180deg, #0c171b, #0a1317);
    border: 1px solid rgba(214,178,106,.34); border-radius: 10px;
    box-shadow: 0 24px 60px rgba(0,0,0,.6);
    color: #cfc4ab;
  }
  .save-modal-head {
    display: flex; align-items: baseline; gap: 12px;
    padding: 14px 18px 10px; border-bottom: 1px solid rgba(214,178,106,.18);
  }
  .save-modal-title { font-size: 15px; color: #f2d9a4; letter-spacing: .1em; }
  .save-modal-sub { flex: 1 1 auto; font-size: 11.5px; color: #8ea3a8; }
  .save-modal-sub b { color: #f2d9a4; font-weight: 600; }
  .save-modal-pick {
    flex: none; padding: 3px 10px; font-size: 11px; letter-spacing: .04em;
    background: rgba(214,178,106,.07); color: #d8c69c;
    border: 1px solid rgba(214,178,106,.3); border-radius: 5px; cursor: pointer;
  }
  .save-modal-pick:hover { color: #f2d9a4; border-color: #d6b26a; }
  .save-modal-close {
    flex: none; width: 26px; height: 26px; line-height: 1;
    background: transparent; color: #9aa9ad; border: 1px solid rgba(214,178,106,.24);
    border-radius: 5px; cursor: pointer; font-size: 16px;
  }
  .save-modal-close:hover { color: #f2d9a4; border-color: #d6b26a; }
  .save-drop {
    margin: 12px 18px 0; padding: 9px 10px; text-align: center; cursor: pointer;
    border: 1px dashed rgba(214,178,106,.42); border-radius: 6px;
    background: rgba(9,20,24,.55); transition: border-color .15s, background .15s;
  }
  .save-drop:hover, .save-drop.over { border-color: #d6b26a; background: rgba(214,178,106,.08); }
  .save-drop-main { font-size: 12.5px; color: #e8dcc2; letter-spacing: .04em; }
  .save-drop-sub { margin-top: 3px; font-size: 10.5px; color: #7f959a; }
  .save-modal-scroll { flex: 1 1 auto; overflow: auto; padding: 10px 18px 6px; }
  .save-section { margin-bottom: 14px; }
  .save-section-title {
    font-size: 12px; color: #d6b26a; letter-spacing: .14em;
    padding: 6px 2px 8px; border-bottom: 1px solid rgba(214,178,106,.16); margin-bottom: 10px;
  }
  .save-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 1180px) { .save-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 880px) { .save-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .save-card {
    border: 1px solid rgba(214,178,106,.16); border-radius: 7px;
    background: rgba(9,20,24,.6); padding: 7px 9px 8px;
  }
  .save-card-head { font-size: 12px; color: #e8dcc2; letter-spacing: .06em; padding-bottom: 5px; margin-bottom: 3px; border-bottom: 1px solid rgba(214,178,106,.12); }
  .save-card-empty { padding: 4px 0 2px; font-size: 10.5px; line-height: 1.6; color: #6f858a; }
  .save-row { display: flex; align-items: center; gap: 6px; padding: 3px 0; font-size: 11.5px; cursor: help; }
  .save-row-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
  .save-row-name { color: #cfc4ab; }
  /* 原始英文标识（取游戏蓝图里的计数名，不是翻译） */
  .save-row-en {
    font-style: normal; font-size: 9.5px; line-height: 1.25;
    color: #6f858a; letter-spacing: 0;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .save-row input {
    width: 54px; flex: none; text-align: right;
    background: rgba(6,14,18,.9); color: #f0e6cf;
    border: 1px solid rgba(214,178,106,.24); border-radius: 4px;
    padding: 3px 6px; font-size: 11.5px; font-family: Consolas, monospace;
  }
  .save-row input:focus { outline: none; border-color: #d6b26a; }
  .save-row input.changed { border-color: #e0a44a; color: #ffd79a; }
  .save-row input.absent { color: #6f858a; }
  .save-row input:disabled { opacity: .5; }
  .save-tip {
    position: fixed; z-index: 9550; max-width: 320px; pointer-events: none;
    padding: 8px 10px; border-radius: 6px;
    background: rgba(8,16,20,.97); border: 1px solid rgba(214,178,106,.4);
    box-shadow: 0 10px 24px rgba(0,0,0,.5);
    font-size: 11px; line-height: 1.65; color: #cfc4ab;
  }
  .save-tip[hidden] { display: none; }
  .save-tip-title { color: #f2d9a4; font-size: 12px; margin-bottom: 2px; }
  .save-tip-meta { color: #8ea3a8; font-size: 10.5px; margin-bottom: 4px; }
  .save-modal-foot {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 18px 14px; border-top: 1px solid rgba(214,178,106,.18);
  }
  .save-note { flex: 1 1 auto; font-size: 10.5px; line-height: 1.6; color: #7f959a; }
  .save-note.ok { color: #9fd0a8; }
  .save-note.err { color: #e08a7a; }
  .save-modal-foot .reset-btn { flex: none; width: auto; margin: 0; padding: 5px 18px; min-width: 140px; }
  .save-modal-foot .reset-btn:disabled { opacity: .45; cursor: default; }
  `;

  let state = { token: "", path: "", meta: null, orig: new Map() };
  let backendOk = null;
  let dirty = false;

  function data() {
    const all = window.RT_COUNTERS || {};
    return { romance: all.romance || [], plain: all.plain || [] };
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildPanel() {
    const block = el("div", "filter-block save-counter-block");
    block.id = "saveCounterBlock";
    block.appendChild(el("div", "filter-title", "存档计数"));

    const open = el("button", "reset-btn save-open-btn", "读取存档 / 编辑计数");
    open.type = "button";
    open.id = "saveOpenBtn";
    block.appendChild(open);

    const current = el("div", "save-current");
    current.id = "saveCurrentLine";
    current.hidden = true;
    current.title = "点击打开结局计数";
    block.appendChild(current);

    document.body.appendChild(buildModal());
    const tip = el("div", "save-tip");
    tip.id = "saveTip";
    tip.hidden = true;
    document.body.appendChild(tip);
    return block;
  }

  function buildModal() {
    const modal = el("div", "save-modal");
    modal.id = "saveModal";
    modal.hidden = true;

    const mask = el("div", "save-modal-mask");
    mask.id = "saveMask";
    modal.appendChild(mask);

    const body = el("div", "save-modal-body");

    const head = el("div", "save-modal-head");
    head.appendChild(el("div", "save-modal-title", "结局计数"));
    const sub = el("div", "save-modal-sub");
    sub.id = "saveMeta";
    sub.textContent = "未读取存档";
    head.appendChild(sub);
    const again = el("button", "save-modal-pick", "↩ 存档列表");
    again.type = "button";
    again.id = "savePickAgain";
    again.title = "重新打开存档管理器";
    head.appendChild(again);
    const close = el("button", "save-modal-close", "×");
    close.type = "button";
    close.id = "saveClose";
    head.appendChild(close);
    body.appendChild(head);

    const drop = el("div", "save-drop");
    drop.id = "saveDrop";
    drop.appendChild(el("div", "save-drop-main", "拖入.zks存档以修改计数点"));
    drop.appendChild(el("div", "save-drop-sub", "或点此选择（默认打开游戏存档目录）"));
    body.appendChild(drop);

    const scroll = el("div", "save-modal-scroll");
    scroll.appendChild(buildSection("恋爱线角色", "saveCardsRomance"));
    scroll.appendChild(buildSection("无恋爱线角色", "saveCardsPlain"));
    body.appendChild(scroll);

    const foot = el("div", "save-modal-foot");
    const note = el("div", "save-note");
    note.id = "saveNote";
    foot.appendChild(note);
    const apply = el("button", "reset-btn", "另存为新档");
    apply.type = "button";
    apply.id = "saveApply";
    apply.disabled = true;
    foot.appendChild(apply);
    body.appendChild(foot);

    modal.appendChild(body);
    return modal;
  }

  function buildSection(title, cardsId) {
    const sec = el("div", "save-section");
    sec.appendChild(el("div", "save-section-title", title));
    const cards = el("div", "save-cards");
    cards.id = cardsId;
    sec.appendChild(cards);
    return sec;
  }

  function setNote(text, cls) {
    const note = document.getElementById("saveNote");
    if (!note) return;
    note.textContent = text || "";
    note.className = "save-note" + (cls ? " " + cls : "");
  }

  function hasBackend() {
    return location.protocol === "http:" || location.protocol === "https:";
  }

  function setDropText(main, sub) {
    const drop = document.getElementById("saveDrop");
    if (!drop) return;
    const m = drop.querySelector(".save-drop-main");
    const s = drop.querySelector(".save-drop-sub");
    if (m && main) m.textContent = main;
    if (s && sub) s.textContent = sub;
  }

  function setUnsupported(text) {
    backendOk = false;
    const drop = document.getElementById("saveDrop");
    if (drop) {
      drop.style.opacity = "0.6";
      drop.style.cursor = "default";
    }
    setDropText(null, text);
    setNote("");
  }

  function clearUnsupported() {
    const drop = document.getElementById("saveDrop");
    if (!drop) return;
    drop.style.opacity = "";
    drop.style.cursor = "pointer";
    setDropText("拖入.zks存档以修改计数点", "或点此选择（默认打开游戏存档目录）");
  }

  // 页面可能从 exe（1919）、网页版（8125）或编辑器预览端口打开；
  // 先直连本机工具服务，最后才用同源兜底（预览端口对 POST 会回 501）。
  const API_BASES = ["", "http://127.0.0.1:1919", "http://127.0.0.1:8125"];
  let apiBase = null;

  async function apiFetch(path, options) {
    const bases = apiBase ? [apiBase].concat(API_BASES.filter((b) => b !== apiBase)) : API_BASES;
    let lastError = null;
    for (const base of bases) {
      let res;
      try {
        res = await fetch(base + path, options);
      } catch (err) {
        lastError = err;
        continue;
      }
      const payload = await res.json().catch(() => null);
      if (res.ok && payload && payload.ok === true) {
        apiBase = base;
        return payload;
      }
      const msg = payload && payload.error ? String(payload.error) : "";
      if (msg && !/unknown (api|endpoint)/i.test(msg)) throw new Error(msg);
      lastError = new Error(
        "这个入口没有存档服务（HTTP " + res.status + "，" + (base || location.origin) + "）"
      );
    }
    throw lastError || new Error("请求失败");
  }

  function postJson(url, payload) {
    return apiFetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {}),
    });
  }

  async function probeBackend() {
    if (!hasBackend()) {
      setUnsupported("浏览器直接打开时读不了存档，请在 exe 里用");
      return;
    }
    try {
      await apiFetch("/api/save-editor/ping", { method: "GET", cache: "no-store" });
      backendOk = true;
      clearUnsupported();
      if (!state.token) setNote("");
    } catch (err) {
      setUnsupported("这个入口没有存档服务，请用 exe 打开工具");
    }
  }

  function renderMeta() {
    const box = document.getElementById("saveMeta");
    if (!box) return;
    if (!state.meta) {
      box.textContent = "未读取存档";
      return;
    }
    const meta = state.meta;
    box.innerHTML =
      "主角 <b>" + escapeHtml(meta.hero || "未命名") + "</b> · 等级 " + (meta.rank || "?") +
      (meta.chapter ? " · 第" + meta.chapter + "章" : "") +
      " · " + escapeHtml(meta.saveName || "");
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  function tipText(item) {
    if (!item.note) return item.name;
    return item.name + "\n" + item.note;
  }

  function tipHtml(item) {
    const bits = [];
    if (item.max) bits.push("上限 " + item.max);
    if (item.threshold) bits.push("阈值 ≥" + item.threshold);
    let html = '<div class="save-tip-title">' + escapeHtml(item.name) + "</div>";
    if (bits.length) html += '<div class="save-tip-meta">' + escapeHtml(bits.join(" · ")) + "</div>";
    if (item.note) html += '<div class="save-tip-note">' + escapeHtml(item.note) + "</div>";
    return html;
  }

  function renderCards() {
    const all = data();
    fillCards(document.getElementById("saveCardsRomance"), all.romance);
    fillCards(document.getElementById("saveCardsPlain"), all.plain);
    const apply = document.getElementById("saveApply");
    if (apply) apply.disabled = !state.token;
  }

  function fillCards(host, groups) {
    if (!host) return;
    host.innerHTML = "";
    if (!groups.length) {
      host.appendChild(el("div", "save-card-empty", "计数清单没有加载（counters.js）。"));
      return;
    }
    groups.forEach((group) => {
      const card = el("div", "save-card");
      card.appendChild(el("div", "save-card-head", group.name));
      if (!group.items || !group.items.length) {
        card.appendChild(el("div", "save-card-empty", "该角色没有结局计数，结局由剧情标记判定。"));
        host.appendChild(card);
        return;
      }
      group.items.forEach((item) => {
        const row = el("label", "save-row");
        row.dataset.saveTip = tipHtml(item);
        const textBox = el("span", "save-row-text");
        textBox.appendChild(el("span", "save-row-name", item.name));
        if (item.key) textBox.appendChild(el("i", "save-row-en", item.key));
        row.appendChild(textBox);
        const input = document.createElement("input");
        input.type = "number";
        input.step = "1";
        input.dataset.key = item.guid;
        input.dataset.label = item.name;
        input.dataset.group = group.name;

        if (!state.token && !state.orig.size) {
          input.value = "";
          input.placeholder = "—";
          input.disabled = true;
        } else {
          const has = state.orig.has(item.guid);
          const raw = has ? Number(state.orig.get(item.guid) || 0) : 0;
          input.value = String(raw);
          input.dataset.orig = String(raw);
          if (!has) input.classList.add("absent");
          if (!state.token) {
            input.disabled = true;
          } else {
            input.addEventListener("input", () => {
              const orig = input.dataset.orig;
              dirty = true;
              input.classList.toggle("changed", input.value !== orig);
            });
          }
        }
        row.appendChild(input);
        card.appendChild(row);
      });
      host.appendChild(card);
    });
  }

  function applyResult(payload) {
    const box = document.getElementById("saveMeta");
    if (box) {
      box.innerHTML = "已另存：<b>" + escapeHtml(payload.saveName || payload.name) + "</b>（原档未改动）";
    }
    setNote("新档：" + (payload.path || ""), "ok");
    const old = document.getElementById("saveReveal");
    if (old) old.remove();
    const foot = document.querySelector(".save-modal-foot");
    const reveal = el("button", "reset-btn", "打开所在文件夹");
    reveal.type = "button";
    reveal.id = "saveReveal";
    reveal.addEventListener("click", () => {
      postJson("/api/reveal-export", { path: payload.path }).catch(() => {});
    });
    if (foot) foot.appendChild(reveal);
    state = { token: "", path: payload.path || "", meta: state.meta, orig: state.orig };
    renderCards();
    const apply = document.getElementById("saveApply");
    if (apply) apply.disabled = true;
  }

  async function submit() {
    if (!state.token) return;
    const updates = {};
    document.querySelectorAll(".save-card input[data-key]").forEach((input) => {
      const key = input.dataset.key;
      const raw = input.value.trim();
      if (raw === "") return;
      const orig = input.dataset.orig;
      if (orig !== undefined && raw === orig) return;
      const num = Number(raw);
      if (!Number.isFinite(num)) return;
      updates[key] = Math.trunc(num);
    });
    if (!Object.keys(updates).length) {
      setNote("没有改动，无需另存。", "err");
      return;
    }
    setNote("正在写入…");
    try {
      const payload = await postJson("/api/save-editor/apply", { token: state.token, counters: updates });
      applyResult(payload);
    } catch (err) {
      setNote(err.message || "写入失败", "err");
    }
  }

  function adoptSave(payload) {
    state.token = payload.token;
    state.path = payload.path;
    state.meta = payload.meta;
    state.orig = new Map((payload.meta.counters || []).map((c) => [c.key, c.value]));
    dirty = false;
    if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.remember) {
      window.RT_SAVE_MANAGER.remember(payload);
    }
    setCurrentLine({
      path: payload.path,
      saveName: payload.meta.saveName,
      hero: payload.meta.hero,
      rank: payload.meta.rank,
    });
    renderMeta();
    renderCards();
    setNote("已读取：" + (payload.meta.saveName || payload.path || ""), "ok");
  }

  // 侧栏“已读取：存档名 / 主角 X”那一条，跨页面（成就页读过的存档）也认。
  function setCurrentLine(info) {
    const line = document.getElementById("saveCurrentLine");
    if (!line) return;
    if (!info || (!info.saveName && !info.hero)) {
      line.hidden = true;
      line.innerHTML = "";
      return;
    }
    line.hidden = false;
    line.innerHTML =
      "已读取 <b>" + escapeHtml(info.saveName || info.path || "") + "</b><br>主角 <b>" +
      escapeHtml(info.hero || "—") + "</b>" + (info.rank ? " · 等级 " + info.rank : "");
  }

  // 页面打开时把上次读过的存档接回来：直接显示“已读取 + 主角”，点按钮就进计数界面。
  function restoreLast() {
    const cached = window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.recall
      ? window.RT_SAVE_MANAGER.recall()
      : null;
    if (!cached || !cached.meta) {
      setCurrentLine(null);
      return;
    }
    adoptSave(cached);
  }

  async function openByPath(path) {
    setNote("正在读取…");
    try {
      adoptSave(await postJson("/api/save-editor/open-path", { path }));
    } catch (err) {
      setNote(err.message || "读取失败", "err");
    }
  }

  async function openByFile(file) {
    if (!file) return;
    if (!/\.zks$/i.test(file.name)) {
      setNote("请选择 .zks 存档", "err");
      return;
    }
    setNote("正在读取…");
    try {
      adoptSave(await apiFetch("/api/save-editor/open", {
        method: "POST",
        headers: { "X-File-Name": encodeURIComponent(file.name) },
        body: file,
      }));
    } catch (err) {
      setNote(err.message || "读取失败", "err");
    }
  }

  function openModal() {
    const modal = document.getElementById("saveModal");
    if (!modal) return;
    modal.hidden = false;
    if (backendOk === null) probeBackend();
  }

  // 先在窗口式存档管理器里挑存档（和成就页同一个列表），选中后再进计数界面。
  function openPicker() {
    if (window.RT_SAVE_MANAGER) {
      window.RT_SAVE_MANAGER.open({
        current: state.meta
          ? { path: state.path, hero: state.meta.hero, rank: state.meta.rank, saveName: state.meta.saveName }
          : null,
        onPick: (payload) => {
          adoptSave(payload);
          openModal();
        },
      });
      return;
    }
    openModal();
  }

  // 已经读过存档（本页读的，或成就页读的）→ 直接进计数界面，不再让人重新选一次。
  function openEntry() {
    if (!state.meta && window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.recall) {
      const cached = window.RT_SAVE_MANAGER.recall();
      if (cached && cached.meta) adoptSave(cached);
    }
    if (!state.meta) {
      openPicker();
      return;
    }
    openModal();
    if (dirty || !state.path || !hasBackend()) return;
    // 界面先用缓存值，顺手刷新一次存档会话（存档可能被覆盖，或服务重启过）。
    postJson("/api/save-editor/open-path", { path: state.path })
      .then((payload) => {
        if (!dirty) adoptSave(payload);
      })
      .catch((err) => {
        if (!state.token) {
          setNote("这个存档现在读不了：" + (err.message || "") + "，请点「↩ 存档列表」重选。", "err");
        }
      });
  }

  function closeModal() {
    const modal = document.getElementById("saveModal");
    if (modal) modal.hidden = true;
    hideTip();
  }

  let tipNode = null;

  function showTip(html, x, y) {
    if (!tipNode) tipNode = document.getElementById("saveTip");
    if (!tipNode) return;
    tipNode.innerHTML = html;
    tipNode.hidden = false;
    moveTip(x, y);
  }

  function moveTip(x, y) {
    if (!tipNode || tipNode.hidden) return;
    const pad = 14;
    const w = tipNode.offsetWidth;
    const h = tipNode.offsetHeight;
    let left = x + pad;
    let top = y + pad;
    if (left + w > window.innerWidth - 8) left = x - w - pad;
    if (top + h > window.innerHeight - 8) top = y - h - pad;
    tipNode.style.left = Math.max(8, left) + "px";
    tipNode.style.top = Math.max(8, top) + "px";
  }

  function hideTip() {
    if (!tipNode) tipNode = document.getElementById("saveTip");
    if (tipNode) tipNode.hidden = true;
  }

  function bind() {
    const openBtn = document.getElementById("saveOpenBtn");
    if (openBtn) openBtn.addEventListener("click", openEntry);
    const topBtn = document.getElementById("romanceOpenSave");
    if (topBtn) topBtn.addEventListener("click", openEntry);
    const currentLine = document.getElementById("saveCurrentLine");
    if (currentLine) currentLine.addEventListener("click", openEntry);

    const again = document.getElementById("savePickAgain");
    if (again) {
      again.addEventListener("click", () => {
        closeModal();
        openPicker();
      });
    }

    const close = document.getElementById("saveClose");
    if (close) close.addEventListener("click", closeModal);
    const mask = document.getElementById("saveMask");
    if (mask) mask.addEventListener("click", closeModal);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      var modalEl = document.getElementById("saveModal");
      if (!modalEl || modalEl.hidden) return;
      if (window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.isOpen()) return;
      event.preventDefault();
      event.stopPropagation();
      closeModal();
    });

    document.addEventListener("mouseover", (event) => {
      const row = event.target.closest && event.target.closest(".save-row[data-save-tip]");
      if (!row || !row.dataset.saveTip) {
        hideTip();
        return;
      }
      showTip(row.dataset.saveTip, event.clientX, event.clientY);
    });
    document.addEventListener("mousemove", (event) => {
      if (tipNode && !tipNode.hidden) moveTip(event.clientX, event.clientY);
    });

    const drop = document.getElementById("saveDrop");
    const apply = document.getElementById("saveApply");
    if (drop) {
      drop.addEventListener("click", async () => {
        if (!hasBackend()) {
          setNote("浏览器直接打开时无法弹系统对话框，请在 exe 里用。", "err");
          return;
        }
        if (backendOk === false) await probeBackend();
        if (backendOk === false) {
          setNote("这个入口连不上存档服务，请确认工具（exe 或网页版）正在运行。", "err");
          return;
        }
        try {
          const payload = await postJson("/api/save-editor/pick", {});
          if (payload.path) await openByPath(payload.path);
        } catch (err) {
          setNote(err.message || "选择失败", "err");
        }
      });

      drop.addEventListener("dragover", (event) => {
        event.preventDefault();
        drop.classList.add("over");
      });
      drop.addEventListener("dragleave", () => drop.classList.remove("over"));
      drop.addEventListener("drop", (event) => {
        event.preventDefault();
        drop.classList.remove("over");
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) openByFile(file);
      });
    }

    if (apply) apply.addEventListener("click", submit);
  }

  function boot() {
    injectStyle();
    const picker = document.getElementById("companionPicker");
    const anchor = picker ? picker.closest(".filter-block") : null;
    if (anchor) {
      const panel = buildPanel();
      anchor.after(panel);
    } else if (document.getElementById("trainerQuickOpen") || document.getElementById("trainerView")) {
      buildPanel();
    } else {
      return;
    }
    renderCards();
    restoreLast();
    bind();
    window.RT_SAVE_COUNTERS = { open: openEntry, close: closeModal };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
