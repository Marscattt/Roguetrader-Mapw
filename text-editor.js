(() => {
  "use strict";

  const STORAGE_KEY = "koronus-text-overrides-v1";
  const STORAGE_VERSION_KEY = "koronus-text-overrides-seed-version";
  const MESSAGES = {
    zh: {
      edit: "编辑文本",
      editing: "完成编辑",
      title: "编辑文本",
      hint: "F2 切换编辑模式；点击文字原位修改，Enter 保存，Esc 取消，双击恢复官方文本；右键选中文字可设置加粗 / 斜体 / 下划线 / 颜色 / 字号。修改保存在本机浏览器，可分别编辑中英文。",
      placeholder: "输入要显示的文本",
      save: "保存",
      cancel: "取消",
      restore: "恢复官方文本",
      empty: "文本不能为空",
      bold: "加粗", italic: "斜体", underline: "下划线", color: "字色", size: "字号",
      sizeS: "小", sizeM: "中", sizeL: "大",
      fileCount: "已改 {n} 处文案 · {m} 条笔记 · 地图顺序/文件夹自动保存",
      fileHint: "点右侧按钮选一次 assets/data/text-overrides.js，之后文案、地图顺序和文件夹改动都会自动写回该文件",
      fileBind: "绑定项目文件",
      fileRebind: "改绑文件",
      fileSaveNow: "立即写入",
      fileBound: "已绑定项目文件",
      fileSaved: "已写入",
      fileUnsupported: "此浏览器不支持直接写文件，可先下载再覆盖",
      fileDownload: "下载覆盖文件",
      fileFailed: "写入失败，请重新选择文件",
    },
    en: {
      edit: "Edit text",
      editing: "Finish editing",
      title: "Edit text",
      hint: "Press F2 to toggle edit mode. Click text to edit in place: Enter to save, Esc to cancel, double-click to restore; right-click a selection for bold / italic / underline / color / size. Changes are saved in this browser; edit each language separately.",
      placeholder: "Enter the text to display",
      save: "Save",
      cancel: "Cancel",
      restore: "Restore official text",
      empty: "Text cannot be empty",
      bold: "Bold", italic: "Italic", underline: "Underline", color: "Color", size: "Size",
      sizeS: "S", sizeM: "M", sizeL: "L",
      fileCount: "{n} texts changed · {m} notes · map order/folders auto-saved",
      fileHint: "Pick assets/data/text-overrides.js once; text, map order and folder edits are written back automatically",
      fileBind: "Bind project file",
      fileRebind: "Change file",
      fileSaveNow: "Write now",
      fileBound: "Project file bound",
      fileSaved: "Written",
      fileUnsupported: "This browser cannot write files; download and overwrite instead",
      fileDownload: "Download overrides",
      fileFailed: "Write failed, pick the file again",
    },
  };

  const COLORS = ["#e8e1d2", "#ead29a", "#e18b78", "#82e7ff", "#9ecf8e", "#ffffff"];
  const SIZES = [
    { labelKey: "sizeS", px: 12 },
    { labelKey: "sizeM", px: 14 },
    { labelKey: "sizeL", px: 18 },
  ];

  // Elements that must never be turned into inline editors.
  const NON_EDITABLE_TAGS = new Set([
    "BUTTON", "A", "INPUT", "TEXTAREA", "SELECT", "CANVAS", "SVG",
    "SCRIPT", "STYLE", "OPTION", "OPTGROUP", "LABEL", "CODE", "PRE",
  ]);

  const REMOVED_KEY = "koronus-text-removed-v1";
  // 这些旧官方文案已经改名；旧浏览器存档里如果还留着，直接丢掉，
  // 否则版本迁移会把旧句子当成“用户改动”重新盖到新表上。
  const OBSOLETE_LABELS = {
    "map:voidship-lord-captains-quarters:name": ["序章最终战混沌魔物"],
    "map:footfall-canteena-ch4:name": ["第二章", "Chapter 2"],
    "map:remaining-eda119f35562:name": ["第四章", "Chapter 4"],
  };

  function dropObsoleteLabels(store) {
    Object.entries(OBSOLETE_LABELS).forEach(([key, labels]) => {
      const value = store && store[key];
      if (value && labels.includes(value.zh)) delete store[key];
    });
    return store;
  }

  function cleanMap(source) {
    const out = {};
    Object.entries(source && typeof source === "object" ? source : {}).forEach(([key, value]) => {
      if (!value || typeof value !== "object") return;
      const entry = {};
      ["zh", "en"].forEach((lang) => {
        if (typeof value[lang] === "string" && value[lang].trim()) entry[lang] = value[lang].trim();
      });
      if (Object.keys(entry).length) out[key] = entry;
    });
    return out;
  }

  // 逐语言合并：旧存档只有 zh 时，不能把新内置表的 en 整条盖掉。
  function mergeLanguageMap(target, source) {
    Object.entries(source || {}).forEach(([key, value]) => {
      if (!value || typeof value !== "object") return;
      const entry = target[key] && typeof target[key] === "object" ? target[key] : {};
      ["zh", "en"].forEach((lang) => {
        if (typeof value[lang] === "string" && value[lang].trim()) entry[lang] = value[lang].trim();
      });
      if (Object.keys(entry).length) target[key] = entry;
    });
    return target;
  }

  function englishOverridesFor(base) {
    const source = window.KORONUS_CUSTOM_TEXTS_EN && window.KORONUS_CUSTOM_TEXTS_EN.textOverrides;
    if (!source || typeof source !== "object") return;
    Object.entries(source).forEach(([key, value]) => {
      if (!value || typeof value.en !== "string" || !value.en.trim()) return;
      // 旧 auto 键用空格分隔（#id span），新键用 >。优先新键，找不到再试旧写法。
      let targetKey = base[key] ? key : "";
      if (!targetKey) {
        const legacy = key.replace(/>/g, " ");
        if (legacy !== key && base[legacy]) targetKey = legacy;
      }
      if (!targetKey) return;
      const target = base[targetKey];
      if (!target.zh || target.zh !== value.zh) return;
      if (!target.en) target.en = value.en.trim();
    });
  }

  function readStored() {
    try {
      return cleanMap(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
    } catch {
      return {};
    }
  }

  function readRemoved() {
    try {
      const list = JSON.parse(localStorage.getItem(REMOVED_KEY) || "[]");
      return new Set(Array.isArray(list) ? list : []);
    } catch {
      return new Set();
    }
  }

  function bundledOverrides() {
    const base = cleanMap(
      (window.KORONUS_BUILTIN && window.KORONUS_BUILTIN.overrides) || window.KORONUS_TEXT_OVERRIDES
    );
    try {
      const raw = window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS["koronus-text-overrides-v1"];
      if (raw) mergeLanguageMap(base, cleanMap(JSON.parse(raw)));
    } catch { /* 源表解析失败时保留 text-overrides.js 的正式表 */ }
    englishOverridesFor(base);
    // 用户自己写进存档的句子排最后，优先级最高
    mergeLanguageMap(base, cleanMap(window.KORONUS_USER_OVERRIDES));
    dropObsoleteLabels(base);
    return base;
  }

  // exe 里的存档是"覆盖层"：只存跟内置表不一样的句子。
  // 这样新版官方文案改了会跟着变，只有你亲手改过的句子仍以你为准，
  // 不会被一份旧存档整份压住。
  function userOverridesForFile() {
    const base = cleanMap(window.KORONUS_BUILTIN && window.KORONUS_BUILTIN.overrides);
    try {
      const raw = window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS["koronus-text-overrides-v1"];
      if (raw) mergeLanguageMap(base, cleanMap(JSON.parse(raw)));
    } catch { /* 源表解析失败就只按 text-overrides.js 比 */ }
    englishOverridesFor(base);
    const out = {};
    Object.keys(overrides).forEach((key) => {
      const value = overrides[key];
      const original = base[key];
      if (original && JSON.stringify(original) === JSON.stringify(value)) return;
      out[key] = value;
    });
    return out;
  }

  // assets/data/text-overrides.js + custom-texts.js 是项目里的正式文案表（换设备、换浏览器都吃同一份）。
  // 带版本的迁移只在第一次运行时执行一次：同键以正式表为准，把旧浏览器/旧 exe 端口里缺的文案补回来；
  // 迁移完成后浏览器里的新改动继续优先，不会每次刷新都被源表盖掉。
  function loadOverrides() {
    const merged = bundledOverrides();
    const stored = dropObsoleteLabels(readStored());
    let applied = "";
    try { applied = localStorage.getItem(STORAGE_VERSION_KEY) || ""; } catch { /* ignore */ }
    const version = window.KORONUS_TEXT_OVERRIDES_VERSION || "";
    if (version && applied !== version) {
      // 换版时以“你改过的句子”为准，官方表只补你没碰过的那些；按语言合并，避免旧存档吞掉新英文。
      const next = mergeLanguageMap({}, merged);
      mergeLanguageMap(next, stored);
      dropObsoleteLabels(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        localStorage.setItem(STORAGE_VERSION_KEY, version);
      } catch { /* storage full / disabled: still render merged */ }
      readRemoved().forEach((key) => { delete next[key]; });
      return next;
    }
    mergeLanguageMap(merged, stored);
    dropObsoleteLabels(merged);
    readRemoved().forEach((key) => { delete merged[key]; });
    return merged;
  }

  let overrides = loadOverrides();
  let removedKeys = readRemoved();

  // 旧版详情面板用 auto:#detail>... 这种没有节点作用域的键：
  // 改一个节点的“摘要”会串到所有节点、所有队友。详情字段现在都有
  // romance.<队友>.<节点>.* 语义键，这里一次性清掉旧键，避免继续串文本。
  (function dropUnscopedDetailOverrides() {
    let changed = false;
    Object.keys(overrides).forEach((key) => {
      if (key.startsWith("auto:#detail")) {
        delete overrides[key];
        removedKeys.add(key);
        changed = true;
      }
    });
    if (!changed) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
      localStorage.setItem(REMOVED_KEY, JSON.stringify([...removedKeys]));
    } catch { /* storage disabled: current session already cleaned */ }
  })();

  let enabled = false;
  let active = null; // popover (canvas regions) active state
  let activeInline = null; // inline contenteditable state
  let popover = null;
  let input = null;
  let ctxMenu = null;
  let observer = null;
  const regions = new Map();

  function language() {
    // 面板内可局部指定语言（剧情树三档切换），优先于全局 <html lang>
    const forced = document.body?.dataset?.koronusTextLang;
    if (forced === "zh" || forced === "en") return forced;
    return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "zh";
  }

  // 双语排版下 .bi-zh / .bi-en 是两个独立元素，按所在元素判断语言
  function elLanguage(el) {
    if (el?.closest) {
      if (el.closest(".bi-en")) return "en";
      if (el.closest(".bi-zh")) return "zh";
    }
    return language();
  }

  function message(key) {
    return MESSAGES[language()][key];
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
      localStorage.setItem(REMOVED_KEY, JSON.stringify([...removedKeys]));
    } catch {
      // Editing still works for the current session when storage is unavailable.
    }
    updateBar();
    scheduleFileWrite();
  }

  // ---------------------------------------------------------------------
  // 项目文件（assets/data/text-overrides.js）
  // ---------------------------------------------------------------------
  const FILE_DB = "koronus-text-file";
  const FILE_STORE = "handles";
  const FILE_HANDLE_KEY = "overrides";
  const FILE_TARGET_HINT = "assets/data/text-overrides.js";
  let fileHandle = null;
  let fileState = "unbound"; // unbound | ready | written | denied | unsupported | failed
  let fileWrittenAt = "";
  let writeTimer = 0;
  let lastBundleDigest = "";
  let bar = null;

  const NOTES_STORAGE_KEY = "koronus:system-notes";
  const MAP_TITLE_NOTES_KEY = "koronus:map-title-notes";

  function fileNotes() {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      // 空对象也是有效状态（表示用户删光了笔记），不能回退到旧的项目文件。
      if (raw !== null) {
        const stored = JSON.parse(raw);
        if (stored && typeof stored === "object") return stored;
      }
    } catch {
      // fall through to bundled notes
    }
    const bundled = window.KORONUS_SYSTEM_NOTES;
    return bundled && typeof bundled === "object" ? bundled : {};
  }

  // 地图名右侧备注框：localStorage 是即时源，写回项目文件时一并落盘
  function mapTitleNotes() {
    try {
      const raw = localStorage.getItem(MAP_TITLE_NOTES_KEY);
      if (raw !== null) {
        const stored = JSON.parse(raw);
        if (stored && typeof stored === "object") return stored;
      }
    } catch {}
    return window.KORONUS_MAP_TITLE_NOTES && typeof window.KORONUS_MAP_TITLE_NOTES === "object"
      ? window.KORONUS_MAP_TITLE_NOTES : {};
  }
  function titleNoteBody() {
    return jsObjectBody(mapTitleNotes());
  }

  function jsObjectBody(map) {
    return Object.keys(map).sort()
      .map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(map[key])},`)
      .join("\n");
  }

  function fileSource(map) {
    const body = jsObjectBody(map);
    const notes = fileNotes();
    const noteBody = jsObjectBody(notes);
    return `// 本地编辑存档：页面“绑定项目文件”按钮自动写入这里。\n`
      + `// 包含原位改写的文案、星系笔记、地图名备注，以及侧栏地图顺序/文件夹布局。\n`
      + `window.KORONUS_TEXT_OVERRIDES = {\n${body}${body ? "\n" : ""}};\n`
      + `window.KORONUS_SYSTEM_NOTES = {\n${noteBody}${noteBody ? "\n" : ""}};\n`
    + `window.KORONUS_MAP_TITLE_NOTES = {\n${titleNoteBody()}${titleNoteBody() ? "\n" : ""}};\n`
    + navFileSource()
    + storageBundleSource();
  }

  function navLayoutForFile() {
    let parsed = null;
    try {
      parsed = JSON.parse(localStorage.getItem("koronus.location-nav-layout-v1") || "null");
    } catch {
      parsed = null;
    }
    const defaultParents = (window.KORONUS_NAV_LAYOUT_DEFAULT && window.KORONUS_NAV_LAYOUT_DEFAULT.parents) || {};
    const localParents = parsed && parsed.parents && typeof parsed.parents === "object" ? parsed.parents : {};
    // 还没拖动过时 localStorage 可能只有空 parents；必须用源码默认值兜底，
    // 否则第一次绑定项目文件会把整份侧栏布局写成空的。
    const sourceParents = { ...defaultParents, ...localParents };
    const layout = { version: 1, parents: sourceParents };
    if (window.KORONUS_NAV_LAYOUT_DEFAULT && window.KORONUS_NAV_LAYOUT_DEFAULT.dlc1Migrated) {
      layout.dlc1Migrated = true;
    }
    return layout;
  }

  function navFileHash(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function navFileSource() {
    const payload = JSON.stringify(navLayoutForFile());
    return `window.KORONUS_NAV_LAYOUT_VERSION = "${navFileHash(payload)}";\n`
      + `window.KORONUS_NAV_LAYOUT_DEFAULT = ${payload};\n`;
  }

  // 剧情树、批注、点位/任务备注平时只活在 localStorage 里，换浏览器就读不到。
  // 绑定项目文件后把这些键的原始字符串一并写进 text-overrides.js，
  // 页面加载时再灌回 localStorage（见 index.html 里的 hydrate 小脚本）。
  const STORAGE_BUNDLE_KEYS = [
    "koronus:node-notes",
    "koronus:point-rewards",
    "koronus-annotations-v1",
    "koronus-annotation-edits-v1",
    "rt-quest-notes-v1",
    "koronus-story-tree-edit-v1",
    "koronus-story-tree-custom-v1",
    "koronus-romance-edits-v1",
  ];

  function storageBundleSource() {
    const lines = [];
    STORAGE_BUNDLE_KEYS.forEach((key) => {
      let raw = null;
      try { raw = localStorage.getItem(key); } catch { raw = null; }
      if (!raw || raw === "{}" || raw === "[]") return;
      lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(raw)},`);
    });
    return "// 剧情树 / 批注 / 备注的原始存档（localStorage 同键同值）。\n"
      + `window.KORONUS_STORAGE_BUNDLE = {\n${lines.join("\n")}${lines.length ? "\n" : ""}};\n`;
  }

  function openDb() {
    return new Promise((resolve) => {
      if (!("indexedDB" in window)) { resolve(null); return; }
      try {
        const request = indexedDB.open(FILE_DB, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(FILE_STORE);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function readHandle() {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const request = db.transaction(FILE_STORE, "readonly").objectStore(FILE_STORE).get(FILE_HANDLE_KEY);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function storeHandle(handle) {
    const db = await openDb();
    if (!db) return;
    try {
      db.transaction(FILE_STORE, "readwrite").objectStore(FILE_STORE).put(handle, FILE_HANDLE_KEY);
    } catch {
      // 没有句柄缓存也能写，只是下次还要再选一次文件
    }
  }

  async function writeProjectFile(handle) {
    const writable = await handle.createWritable();
    await writable.write(fileSource(overrides));
    await writable.close();
    fileState = "written";
    fileWrittenAt = new Date().toLocaleTimeString();
    lastBundleDigest = storageBundleSource();
    // 已落盘的内容不再需要"恢复官方"的删除记录
    removedKeys.clear();
    try {
      localStorage.setItem(REMOVED_KEY, "[]");
    } catch {
      // ignore
    }
    updateBar();
  }

  // exe 自带窗口里没有文件选择框，改成把整份存档 POST 回本地服务，
  // 由它落到固定文件（重新解压 web.zip 也不会被盖掉）。
  let hostedByExe = false;
  let writePending = false;

  // 停止输入 1.5 秒再落盘：连续打字只写一次，别边打边写。
  const WRITE_DELAY = 1500;

  function detectHost() {
    return fetch("/api/ping", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => { hostedByExe = Boolean(data && data.ok); return hostedByExe; })
      .catch(() => { hostedByExe = false; return false; });
  }

  function pushProjectFile() {
    return fetch("/api/save-project", {
      method: "POST",
      headers: { "Content-Type": "text/javascript; charset=utf-8" },
      body: fileSource(userOverridesForFile()),
    })
      .then((response) => response.json())
      .then((data) => {
        if (!data || !data.ok) throw new Error((data && data.error) || "写回失败");
        fileState = "written";
        fileWrittenAt = new Date().toLocaleTimeString();
        lastBundleDigest = storageBundleSource();
        removedKeys.clear();
        try { localStorage.setItem(REMOVED_KEY, "[]"); } catch { /* ignore */ }
        updateBar();
        return true;
      })
      .catch(() => {
        fileState = "failed";
        updateBar();
        return false;
      });
  }

  function flushWrite() {
    if (document.hidden) { writePending = true; return; }
    writePending = false;
    if (fileHandle && fileState !== "unbound") {
      writeProjectFile(fileHandle).catch(() => {
        // 旧文件句柄可能已失效（换端口、文件被移动或权限被收回）；
        // 本地服务在托管时改用 /api/save-project 兜底，不让编辑卡在“写入失败”。
        if (hostedByExe) {
          pushProjectFile();
          return;
        }
        fileState = "failed";
        updateBar();
      });
      return;
    }
    if (hostedByExe) pushProjectFile();
  }

  function scheduleFileWrite(delay) {
    // 页面在后台时不写，回到前台再补一次
    if (document.hidden) { writePending = true; return; }
    window.clearTimeout(writeTimer);
    writeTimer = window.setTimeout(flushWrite, typeof delay === "number" ? delay : WRITE_DELAY);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !writePending) return;
    writePending = false;
    scheduleFileWrite(400);
  });

  // 剧情树 / 批注这些模块直接写 localStorage，不会通知 text-editor，
  // 所以每隔几秒比一次摘要，变了就把整份项目文件重写一遍。
  window.setInterval(() => {
    if (!fileHandle || fileState === "unbound") {
      if (!hostedByExe) return;
    }
    const digest = storageBundleSource();
    if (digest === lastBundleDigest) return;
    lastBundleDigest = digest;
    scheduleFileWrite();
  }, 2000);

  function downloadProjectFile() {
    const blob = new Blob([fileSource(overrides)], { type: "text/javascript" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "text-overrides.js";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  async function bindProjectFile() {
    if (!window.showSaveFilePicker) {
      downloadProjectFile();
      return;
    }
    try {
      // 已经选过一次的话，浏览器只会再问一次授权，不必重新满目录找文件
      if (fileHandle && typeof fileHandle.requestPermission === "function") {
        const permission = await fileHandle.requestPermission({ mode: "readwrite" });
        if (permission === "granted") {
          await writeProjectFile(fileHandle);
          return;
        }
      }
      fileHandle = await window.showSaveFilePicker({
        suggestedName: "text-overrides.js",
        types: [{ description: "地图文案表", accept: { "text/javascript": [".js"] } }],
      });
      await storeHandle(fileHandle);
      await writeProjectFile(fileHandle);
    } catch (error) {
      fileState = error && error.name === "AbortError" ? "unbound" : "failed";
      updateBar();
    }
  }

  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement("div");
    bar.className = "text-file-bar";
    bar.innerHTML = `<span class="text-file-state" id="textFileState"></span>
      <button type="button" class="text-file-button" id="textFileBind"></button>`;
    bar.querySelector("#textFileBind").addEventListener("click", bindProjectFile);
    document.body.append(bar);
    return bar;
  }

  function updateBar() {
    if (!bar) return;
    const count = Object.keys(overrides).length;
    const noteCount = Object.keys(fileNotes()).length;
    const state = bar.querySelector("#textFileState");
    const button = bar.querySelector("#textFileBind");
    state.textContent = message("fileCount").replace("{n}", String(count)).replace("{m}", String(noteCount));
    if (fileState === "written") {
      state.textContent += ` · ${message("fileSaved")} ${fileWrittenAt}`;
      button.textContent = message("fileRebind");
    } else if (fileState === "ready") {
      state.textContent += ` · ${message("fileBound")}`;
      button.textContent = message("fileSaveNow");
    } else if (fileState === "failed") {
      state.textContent += ` · ${message("fileFailed")}`;
      button.textContent = message("fileBind");
    } else if (hostedByExe) {
      // exe 窗口没绑定也能写：整份存档 POST 回本地服务
      state.textContent += ` · ${language() === "zh" ? "改动自动写回 exe 内部存档" : "auto-saved inside the app"}`;
      button.textContent = message("fileBind");
    } else if (!window.showSaveFilePicker) {
      state.textContent += ` · ${message("fileUnsupported")}`;
      button.textContent = message("fileDownload");
    } else {
      state.textContent += ` · ${message("fileHint")}`;
      button.textContent = message("fileBind");
    }
    button.title = FILE_TARGET_HINT;
  }

  // 旧版 auto 键没有视图作用域（auto:<路径>）。升级后新键是 auto:<地图>|<路径>，
  // 读取时回退到旧键，用户此前在地图里改过的文字不会因为键格式变化而消失；
  // 再次编辑同一处时会写成新键并删掉旧键，兼容层随之收口。
  function legacyAutoKey(key) {
    if (typeof key !== "string" || !key.startsWith("auto:")) return "";
    const bar = key.indexOf("|");
    return bar < 0 ? "" : `auto:${key.slice(bar + 1)}`;
  }

  function dropLegacyKey(key) {
    const legacy = legacyAutoKey(key);
    if (!legacy || !overrides[legacy]) return;
    delete overrides[legacy];
    removedKeys.add(legacy);
  }

  function get(key, lang, fallback) {
    let entry = overrides[key];
    if (!entry) {
      // 兼容旧 auto 键（父节点与子节点之间用空格而不是 >）。
      const legacyShape = typeof key === "string" ? key.replace(/>/g, " ") : "";
      if (legacyShape && legacyShape !== key) entry = overrides[legacyShape];
    }
    const own = entry?.[lang];
    if (typeof own === "string" && own.trim()) {
      // 覆盖层的英文只在“当前中文仍等于覆盖层的 zh”时有效。
      if (lang === "en") {
        const source = window.KORONUS_CUSTOM_TEXTS_EN && window.KORONUS_CUSTOM_TEXTS_EN.textOverrides;
        if (source) {
          const shape = typeof key === "string" ? key.replace(/>/g, " ") : "";
          const overlay = source[key] || (shape && shape !== key ? source[shape] : null);
          if (overlay && overlay.zh && overlay.zh !== entry.zh) {
            // 用户后来改过中文：旧英文不再冒充当前文案。
          } else {
            return own.trim();
          }
        } else {
          return own.trim();
        }
      } else {
        return own.trim();
      }
    }
    // 英文覆盖再兜一层：同一句在不同视图里可能带不同 scope 前缀。
    if (lang === "en" && entry && entry.zh) {
      const source = window.KORONUS_CUSTOM_TEXTS_EN && window.KORONUS_CUSTOM_TEXTS_EN.textOverrides;
      const tail = typeof key === "string" ? key.split("|").pop() : "";
      if (source && tail) {
        for (const [sourceKey, value] of Object.entries(source)) {
          if (!value || value.zh !== entry.zh || !value.en) continue;
          if (sourceKey === tail || sourceKey.endsWith("|" + tail)) return value.en;
        }
      }
    }
    const legacy = legacyAutoKey(key);
    const old = legacy ? overrides[legacy]?.[lang] : undefined;
    if (typeof old === "string" && old.trim()) return old.trim();
    return fallback;
  }

  // 供成就点位等逐点文本写入：只改当前键的当前语言，不覆盖同成就其他点位。
  function setPlain(key, lang, value) {
    if (!key) return;
    const nextLang = lang === "en" ? "en" : "zh";
    const text = String(value == null ? "" : value).trim();
    let changed = false;
    if (!text) {
      if (overrides[key] && typeof overrides[key] === "object") {
        if (Object.prototype.hasOwnProperty.call(overrides[key], nextLang)) {
          delete overrides[key][nextLang];
          changed = true;
        }
        if (!String(overrides[key].zh || "").trim() && !String(overrides[key].en || "").trim()) {
          delete overrides[key];
          removedKeys.add(key);
        }
      }
    } else {
      if (!overrides[key] || typeof overrides[key] !== "object" || Array.isArray(overrides[key])) overrides[key] = {};
      if (overrides[key][nextLang] !== text) {
        overrides[key][nextLang] = text;
        changed = true;
      }
      removedKeys.delete(key);
    }
    if (!changed) return;
    persist();
    dispatchChanged(key);
  }

  function searchValues(key, fallbacks) {
    return [...new Set([get(key, "zh", fallbacks.zh || fallbacks.en || ""), get(key, "en", fallbacks.en || fallbacks.zh || ""), fallbacks.zh, fallbacks.en].filter(Boolean))];
  }

  function mark(element, key, fallback) {
    if (!element || !key) return element;
    element.dataset.textKey = key;
    element.dataset.textFallback = fallback || "";
    return element;
  }

  function label(key, lang, fallback) {
    return get(key, lang, fallback);
  }

  function setRegions(canvasId, nextRegions) {
    regions.set(canvasId, nextRegions);
  }

  function getRegions(canvasId) {
    return regions.get(canvasId) || [];
  }

  function directText(el) {
    return [...el.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  }

  function insideProtected(el) {
    return Boolean(el.closest?.(".text-editor-popover, .text-ctx-menu, [data-no-text-edit]"));
  }

  function closestEditable(el) {
    let node = el;
    while (node && node !== document.body) {
      if (node.nodeType !== Node.ELEMENT_NODE) {
        node = node.parentElement;
        continue;
      }
      if (insideProtected(node)) return null;
      if (NON_EDITABLE_TAGS.has(node.tagName)) return null;
      // 详情栏是动态内容：只允许编辑带节点级语义键的字段。
      // 没有 data-text-key 的详情文字用 auto 键会串到所有节点，直接不开放编辑。
      if (node.closest && node.closest("#detail") && !node.closest("[data-text-key]")) return null;
      if (node.isContentEditable) return node;
      if (directText(node) || node.children.length === 0) return node;
      node = node.parentElement;
    }
    return null;
  }

  // Stable key for elements that were not explicitly marked with a semantic key.
  // 必须带上完整祖先路径：只写 "div.stn-label[0]" 会让所有同名兄弟节点共用一个键，
  // 改一处等于改全部。
  function seg(el) {
    const cls = typeof el.className === "string" && el.className.trim()
      ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}`
      : "";
    let idx = 0;
    const parent = el.parentElement;
    if (parent) {
      const sibs = [...parent.children].filter(
        (c) => c.tagName === el.tagName && (c.className || "") === (el.className || "")
      );
      idx = sibs.indexOf(el);
    }
    return `${el.tagName.toLowerCase()}${cls}[${idx}]`;
  }

  // Pages that host several different maps inside one DOM shell (the in-map
  // viewer) must not share auto keys between maps: the second map's "item #2"
  // is a different place from the first map's "item #2". Such a page exposes
  // window.KoronusTextScope to add that context to every auto key. Overlays
  // that swap their whole content (the colony panel) expose
  // window.KoronusColonyScope the same way; both are combined.
  function scopePrefix() {
    const parts = [];
    [window.KoronusTextScope, window.KoronusColonyScope].forEach((provider) => {
      if (typeof provider !== "function") return;
      let value = "";
      try {
        value = provider();
      } catch {
        value = "";
      }
      if (typeof value === "string" && value.trim()) parts.push(value.trim());
    });
    return parts.join("~");
  }

  function autoKey(el) {
    const chain = [];
    let node = el;
    let depth = 0;
    while (node && node !== document.body && depth < 8) {
      if (node.id) { chain.unshift(`#${node.id}`); break; }
      chain.unshift(seg(node));
      node = node.parentElement;
      depth += 1;
    }
    const scope = scopePrefix();
    return scope ? `auto:${scope}|${chain.join(">")}` : `auto:${chain.join(">")}`;
  }

  function deleteOverride(key, lang) {
    if (overrides[key]) {
      delete overrides[key][lang];
      if (!Object.keys(overrides[key]).length) delete overrides[key];
    }
    // 项目文件里可能还留着这个键，记一条删除记录把它压住
    removedKeys.add(key);
    persist();
  }

  function dispatchChanged(key) {
    window.dispatchEvent(new CustomEvent("koronus:text-changed", { detail: { key } }));
  }

  // The same wording is often shown in several places (canvas label, list card,
  // detail heading). Once one of them is edited, refresh every element that
  // carries the same key so they never drift apart.
  function refreshKey(key, lang) {
    if (!key) return;
    document.querySelectorAll("[data-text-key]").forEach((el) => {
      if (el.dataset.textKey !== key) return;
      // 正在原地输入的那个元素不能重写：会把光标顶回行首/行尾
      if (activeInline && activeInline.el === el) return;
      if (elLanguage(el) !== lang) return;
      const value = get(key, lang, "");
      renderValue(el, value || el.dataset.textFallback || "");
    });
  }

  function hasHtml(value) {
    return /<[a-z][^>]*>/i.test(String(value || ""));
  }

  function renderValue(el, value) {
    if (value == null) return;
    if (hasHtml(value)) {
      // 相同内容不再写回：否则 MutationObserver 会反复触发自身，页面直接卡死
      if (el.innerHTML !== value) el.innerHTML = value;
    } else if ((el.textContent || "") !== String(value)) {
      el.textContent = value;
    }
  }

  function currentValue(el) {
    const html = el.innerHTML || "";
    if (hasHtml(html)) return html;
    return (el.innerText || el.textContent || "").trim();
  }

  // ---------------------------------------------------------------------
  // Inline (in-place) editing
  // ---------------------------------------------------------------------

  function placeCaretEnd(el) {
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  function finishInline() {
    if (!activeInline) return;
    const { el } = activeInline;
    el.removeEventListener("keydown", inlineKeydown);
    el.removeEventListener("blur", commitInline);
    el.removeEventListener("compositionstart", inlineCompositionStart);
    el.removeEventListener("compositionend", inlineCompositionEnd);
    el.contentEditable = "false";
    el.classList.remove("inline-editing");
    activeInline = null;
  }

  function inlineCompositionStart() {
    if (activeInline) activeInline.composing = true;
  }

  function inlineCompositionEnd() {
    if (activeInline) activeInline.composing = false;
  }

  function startInline(el, key, fallback) {
    // Persist any previous inline edit before switching, instead of reverting it.
    commitInline();
    activeInline = { el, key, fallback, language: elLanguage(el), original: el.innerHTML };
    el.dataset.textKey = key;
    el.dataset.textFallback = fallback || "";
    el.contentEditable = "true";
    el.classList.add("inline-editing");
    el.addEventListener("keydown", inlineKeydown);
    el.addEventListener("blur", commitInline);
    el.addEventListener("compositionstart", inlineCompositionStart);
    el.addEventListener("compositionend", inlineCompositionEnd);
    requestAnimationFrame(() => {
      el.focus();
      placeCaretEnd(el);
    });
  }

  function persistInline() {
    if (!activeInline) return;
    const { el, key, language: lang } = activeInline;
    const value = currentValue(el);
    if (!value) {
      deleteOverride(key, lang);
      return;
    }
    if (!overrides[key] || typeof overrides[key] !== "object") overrides[key] = {};
    overrides[key][lang] = value;
    dropLegacyKey(key);
    persist();
  }

  function commitInline() {
    if (!activeInline) return;
    // 组词没结束时失焦（点候选词、切窗口）不算提交，否则会存下半截名字
    if (activeInline.composing) return;
    const { el, key, fallback, language: lang } = activeInline;
    const value = currentValue(el);
    finishInline();
    if (!value) {
      // Empty text restores the official wording rather than saving a blank.
      deleteOverride(key, lang);
      renderValue(el, fallback || "");
      dispatchChanged(key);
      return;
    }
    if (!overrides[key] || typeof overrides[key] !== "object") overrides[key] = {};
    overrides[key][lang] = value;
    dropLegacyKey(key);
    persist();
    refreshKey(key, lang);
    dispatchChanged(key);
  }

  function cancelInline() {
    if (!activeInline) return;
    const { el, original } = activeInline;
    finishInline();
    renderValue(el, original || "");
  }

  function restoreInlineOfficial(el) {
    const key = el.dataset.textKey || autoKey(el);
    const fallback = el.dataset.textFallback || el.textContent || "";
    deleteOverride(key, language());
    if (activeInline?.el === el) finishInline();
    renderValue(el, fallback);
    refreshKey(key, language());
    dispatchChanged(key);
  }

  function inlineKeydown(event) {
    if (!activeInline) return;
    // 输入法组词中的 Enter / Esc 属于候选词操作，不能拿去提交或撤销，
    // 否则中文名刚敲一半就被收尾，光标随之丢失。也不能让它冒泡到全局快捷键。
    if (event.isComposing || event.keyCode === 229) {
      if (event.key === "Escape" || event.key === "Enter") event.stopPropagation();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      cancelInline();
      return;
    }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey || !event.shiftKey)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      commitInline();
    }
  }

  // Decorate non-marked candidates with a hover/select outline in edit mode.
  function decorateEditable(root = document) {
    root.querySelectorAll("*").forEach((el) => {
      if (NON_EDITABLE_TAGS.has(el.tagName) || insideProtected(el)) return;
      if (el.closest && el.closest("#detail") && !el.closest("[data-text-key]")) return;
      if (el.dataset.textKey || el.isContentEditable) return;
      if (!el.textContent?.trim()) return;
      if (directText(el) || el.children.length === 0) el.dataset.textEditable = "";
    });
  }

  // Re-apply saved overrides: marked elements by semantic key, others by auto key.
  // 旧版 auto 键没有地图作用域。哪个元素真的把这段文字画出来了，就把它认领到
  // 当前这张地图的键上；认领后不再跨地图串用，旧键随之删除。
  function claimLegacyAuto(key) {
    const legacy = legacyAutoKey(key);
    if (!legacy || overrides[key] || !overrides[legacy]) return false;
    overrides[key] = { ...overrides[legacy] };
    delete overrides[legacy];
    removedKeys.delete(legacy);
    return true;
  }

  function applyAutoOverrides(root = document) {
    root.querySelectorAll("[data-text-key]").forEach((el) => {
      if (activeInline && activeInline.el === el) return;
      const value = get(el.dataset.textKey, elLanguage(el));
      if (value) renderValue(el, value);
    });
    let claimed = false;
    root.querySelectorAll("*").forEach((el) => {
      if (NON_EDITABLE_TAGS.has(el.tagName) || insideProtected(el)) return;
      // 详情栏只认上面的 data-text-key 语义键，不再用 auto 键兜底。
      if (el.closest && el.closest("#detail")) return;
      if (el.dataset.textKey || el.isContentEditable) return;
      if (!(directText(el) || el.children.length === 0)) return;
      const key = autoKey(el);
      if (claimLegacyAuto(key)) claimed = true;
      const value = get(key, language());
      if (value) renderValue(el, value);
    });
    if (claimed) persist();
  }

  function observeMutations() {
    if (observer || typeof MutationObserver !== "function") return;
    let queued = false;
    observer = new MutationObserver(() => {
      if (activeInline || queued) return;
      // 合并同一帧内的多次变更，避免整页反复扫描拖慢拖动 / 重绘
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (activeInline) return;
        applyAutoOverrides();
        decorateEditable();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------------
  // Right-click format menu
  // ---------------------------------------------------------------------

  function ensureMenu() {
    if (ctxMenu) return;
    ctxMenu = document.createElement("div");
    ctxMenu.className = "text-ctx-menu";
    ctxMenu.hidden = true;
    document.body.append(ctxMenu);
  }

  function closeMenu() {
    if (ctxMenu) ctxMenu.hidden = true;
  }

  function setSize(px) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    const span = document.createElement("span");
    span.style.fontSize = `${px}px`;
    try {
      range.surroundContents(span);
    } catch {
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }
  }

  function menuButton(label, title, handler) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.title = title || label;
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", () => { handler(); persistInline(); });
    return b;
  }

  function openMenu(x, y) {
    ensureMenu();
    ctxMenu.innerHTML = "";

    const row = document.createElement("div");
    row.className = "ctx-row";
    row.append(
      menuButton("B", message("bold"), () => document.execCommand("bold")),
      menuButton("I", message("italic"), () => document.execCommand("italic")),
      menuButton("U", message("underline"), () => document.execCommand("underline")),
    );
    ctxMenu.append(row);

    const colorRow = document.createElement("div");
    colorRow.className = "ctx-row ctx-colors";
    COLORS.forEach((c) => {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "ctx-swatch";
      s.style.background = c;
      s.title = message("color");
      s.addEventListener("mousedown", (e) => e.preventDefault());
      s.addEventListener("click", () => { document.execCommand("foreColor", false, c); persistInline(); });
      colorRow.append(s);
    });
    ctxMenu.append(colorRow);

    const sizeRow = document.createElement("div");
    sizeRow.className = "ctx-row";
    SIZES.forEach(({ labelKey, px }) => {
      sizeRow.append(menuButton(message(labelKey), `${message("size")} ${px}px`, () => setSize(px)));
    });
    ctxMenu.append(sizeRow);

    ctxMenu.hidden = false;
    const rect = ctxMenu.getBoundingClientRect();
    ctxMenu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - rect.width - 8))}px`;
    ctxMenu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - rect.height - 8))}px`;
  }

  // ---------------------------------------------------------------------
  // Popover (kept only for canvas-drawn label regions)
  // ---------------------------------------------------------------------

  function ensurePopover() {
    if (popover) return;
    popover = document.createElement("section");
    popover.className = "panel text-editor-popover";
    popover.id = "textEditorPopover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-modal", "false");
    popover.hidden = true;
    popover.innerHTML = `
      <div class="eyebrow">TEXT ANNOTATION</div>
      <h2 id="textEditorTitle"></h2>
      <p id="textEditorHint"></p>
      <textarea id="textEditorInput" rows="3"></textarea>
      <div class="text-editor-actions">
        <button type="button" id="textEditorRestore"></button>
        <button type="button" id="textEditorCancel"></button>
        <button type="button" id="textEditorSave" class="location-action"></button>
      </div>`;
    document.body.append(popover);
    input = popover.querySelector("#textEditorInput");
    popover.querySelector("#textEditorSave").addEventListener("click", save);
    popover.querySelector("#textEditorCancel").addEventListener("click", close);
    popover.querySelector("#textEditorRestore").addEventListener("click", restore);
    popover.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopImmediatePropagation();
        save();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      }
    });
  }

  function openEditor(key, fallback, x, y) {
    if (!enabled || !key) return;
    ensurePopover();
    active = { key, fallback, language: language() };
    popover.hidden = false;
    popover.querySelector("#textEditorTitle").textContent = message("title");
    popover.querySelector("#textEditorHint").textContent = message("hint");
    popover.querySelector("#textEditorSave").textContent = message("save");
    popover.querySelector("#textEditorCancel").textContent = message("cancel");
    popover.querySelector("#textEditorRestore").textContent = message("restore");
    input.placeholder = message("placeholder");
    input.value = get(key, active.language, fallback);
    const rect = popover.getBoundingClientRect();
    const left = Math.max(10, Math.min(x ?? window.innerWidth / 2, window.innerWidth - rect.width - 10));
    const top = Math.max(10, Math.min(y ?? window.innerHeight / 2, window.innerHeight - rect.height - 10));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
    requestAnimationFrame(() => input.focus());
  }

  function finish() {
    if (!active) return;
    const value = input.value.trim();
    if (!value) {
      input.setCustomValidity(message("empty"));
      input.reportValidity();
      return;
    }
    if (!overrides[active.key] || typeof overrides[active.key] !== "object") overrides[active.key] = {};
    overrides[active.key][active.language] = value;
    dropLegacyKey(active.key);
    persist();
    popover.hidden = true;
    const key = active.key;
    const lang = active.language;
    active = null;
    refreshKey(key, lang);
    dispatchChanged(key);
  }

  function save() {
    finish();
  }

  function restore() {
    if (!active) return;
    deleteOverride(active.key, active.language);
    popover.hidden = true;
    const key = active.key;
    active = null;
    dispatchChanged(key);
  }

  function close() {
    if (popover) popover.hidden = true;
    active = null;
  }

  function canvasRegion(event) {
    const canvas = event.target;
    if (!(canvas instanceof HTMLCanvasElement)) return null;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    return (regions.get(canvas.id) || []).find((region) => x >= region.x && x <= region.x + region.width && y >= region.y && y <= region.y + region.height) || null;
  }

  // ---------------------------------------------------------------------
  // Mode / events
  // ---------------------------------------------------------------------

  function setEnabled(value) {
    enabled = Boolean(value);
    if (enabled && window.KoronusAnnotations?.isMode("marker")) window.KoronusAnnotations.setMode("off");
    cancelInline();
    closeMenu();
    close();
    document.body.classList.toggle("text-editing", enabled);
    document.querySelectorAll("[data-text-edit-toggle]").forEach((button) => {
      button.classList.toggle("active", enabled);
      button.setAttribute("aria-pressed", String(enabled));
      button.title = message(enabled ? "editing" : "edit");
      const labelElement = button.querySelector("[data-text-edit-label]");
      if (labelElement) labelElement.textContent = message(enabled ? "editing" : "edit");
    });
    applyAutoOverrides();
    decorateEditable();
    observeMutations();
    if (enabled) {
      ensureBar();
      bar.hidden = false;
      updateBar();
    } else if (bar) {
      bar.hidden = true;
    }
    window.dispatchEvent(new CustomEvent("koronus:text-mode", { detail: { enabled } }));
  }

  document.addEventListener("pointerdown", (event) => {
    if (!enabled || event.button !== 0) return;
    const region = canvasRegion(event);
    if (region) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openEditor(region.key, region.fallback, event.clientX + 12, event.clientY + 12);
      return;
    }
    const el = closestEditable(event.target);
    if (!el || el.isContentEditable) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const key = el.dataset.textKey || autoKey(el);
    const fallback = el.dataset.textFallback || el.textContent?.trim() || "";
    startInline(el, key, fallback);
  }, true);

  document.addEventListener("click", (event) => {
    if (enabled && closestEditable(event.target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener("dblclick", (event) => {
    if (!enabled) return;
    const el = closestEditable(event.target);
    if (!el || el.isContentEditable) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    restoreInlineOfficial(el);
  });

  document.addEventListener("contextmenu", (event) => {
    if (!enabled) return;
    const el = closestEditable(event.target);
    if (!el) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!activeInline || activeInline.el !== el) {
      const key = el.dataset.textKey || autoKey(el);
      const fallback = el.dataset.textFallback || el.textContent?.trim() || "";
      startInline(el, key, fallback);
    }
    openMenu(event.clientX, event.clientY);
  });

  document.addEventListener("pointerdown", (event) => {
    if (ctxMenu && !ctxMenu.hidden && !ctxMenu.contains(event.target)) closeMenu();
    if (popover && !popover.hidden && !popover.contains(event.target) && !canvasRegion(event)) {
      close();
    }
  });

  // ---------------------------------------------------------------- 编辑前绑定
  // 浏览器里 localStorage 按 origin 隔离，换浏览器 / 换端口就是另一份数据，
  // 所以非 exe 自带窗口打开时，第一次编辑（F2 或剧情树）先要求绑定项目文件。
  function insideShell() {
    return Boolean((window.chrome && window.chrome.webview)
      || (window.pywebview && window.pywebview.api));
  }

  function canBind() {
    return typeof window.showSaveFilePicker === "function";
  }

  function boundNow() {
    return Boolean(fileHandle && fileState !== "unbound");
  }

  // 能直接落盘吗：绑定过项目文件，或者页面就是 exe 的本地服务在托管（静默 POST 回去）
  function writableNow() {
    return boundNow() || hostedByExe;
  }

  function showBindGate() {
    const zh = language() === "zh";
    const text = zh ? {
      title: "编辑前先绑定项目文件",
      note: "浏览器编辑时，数据默认写入浏览器缓存，换浏览器就无法读到，必须绑定才能写入源文件。",
      steps: [
        "点下面「绑定项目文件」，浏览器会弹保存框。",
        "打开项目目录里的 <code>assets/data</code>，文件名保持 <code>text-overrides.js</code>，直接覆盖保存。",
        "之后改的文案、备注、批注、剧情树都会自动写进这个文件，重新打开页面会自动读回。",
      ],
      foot: "绑定过了也会记在这个浏览器里，下次只需点一次授权。",
      later: "稍后再说",
      bind: "绑定项目文件",
      binding: "等待浏览器保存框…",
      failed: "没绑定成功：可以再点一次，或点「稍后再说」。",
      noApi: "这个浏览器不支持直接写文件。先下载一份 text-overrides.js，改完自己替换回项目目录的 assets/data 里。",
      download: "下载存档并开始编辑",
      cancel: "取消",
    } : {
      title: "Bind the project file before editing",
      note: "In a browser your edits are stored in that browser's local cache only; another browser will not see them. Bind the file to write them into the source.",
      steps: [
        "Click “Bind project file”; the browser asks where to save.",
        "Open <code>assets/data</code> in the project and keep the name <code>text-overrides.js</code>; overwrite it.",
        "Text, notes, annotations and story-tree edits are then written automatically and restored on reload.",
      ],
      foot: "The binding is remembered in this browser; next time only a permission prompt appears.",
      later: "Not now",
      bind: "Bind project file",
      binding: "Waiting for the save dialog…",
      failed: "Binding did not complete — try again, or choose “Not now”.",
      noApi: "This browser cannot write files directly. Download text-overrides.js and copy it into assets/data yourself.",
      download: "Download and start editing",
      cancel: "Cancel",
    };
    return new Promise((resolve) => {
      const mask = document.createElement("div");
      mask.className = "text-bind-mask";
      const card = document.createElement("div");
      card.className = "text-bind-card";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      card.innerHTML = `<div class="text-bind-title">${text.title}</div>
        <p class="text-bind-note">${text.note}</p>
        <ol class="text-bind-steps">${text.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
        <p class="text-bind-foot">${canBind() ? text.foot : text.noApi}</p>
        <p class="text-bind-error" hidden></p>
        <div class="text-bind-actions"></div>`;
      const actions = card.querySelector(".text-bind-actions");
      const error = card.querySelector(".text-bind-error");
      const later = document.createElement("button");
      later.type = "button";
      later.className = "text-bind-cancel";
      later.textContent = canBind() ? text.later : text.cancel;
      const main = document.createElement("button");
      main.type = "button";
      main.className = "text-bind-ok";
      main.textContent = canBind() ? text.bind : text.download;
      actions.append(later, main);

      const finish = (result) => {
        document.removeEventListener("keydown", onKey, true);
        mask.remove();
        resolve(result);
      };
      const onKey = (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopImmediatePropagation();
          finish(false);
        }
      };

      later.addEventListener("click", () => finish(false));
      main.addEventListener("click", async () => {
        error.hidden = true;
        main.disabled = true;
        main.textContent = text.binding;
        if (!canBind()) {
          downloadProjectFile();
          finish(true);
          return;
        }
        await bindProjectFile();
        if (boundNow()) {
          finish(true);
          return;
        }
        main.disabled = false;
        main.textContent = text.bind;
        error.textContent = text.failed;
        error.hidden = false;
      });
      mask.addEventListener("click", (event) => {
        if (event.target === mask) finish(false);
      });
      mask.appendChild(card);
      document.body.append(mask);
      document.addEventListener("keydown", onKey, true);
      main.focus();
    });
  }

  function ensureWritable() {
    if (writableNow()) return Promise.resolve(true);
    return showBindGate().then((ok) => Boolean(ok));
  }

  function requestEnable() {
    ensureWritable().then((ok) => { if (ok) setEnabled(true); });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "F2") {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (enabled) setEnabled(false);
      else requestEnable();
    }
  });

  document.querySelectorAll("[data-text-edit-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      if (enabled) setEnabled(false);
      else requestEnable();
    });
  });

  window.addEventListener("koronus:text-language", () => {
    close();
    cancelInline();
    applyAutoOverrides();
  });

  // Apply saved auto-keyed overrides even while editing mode is off, and keep
  // freshly rendered DOM in sync afterwards.
  observeMutations();
  applyAutoOverrides();

  // 先问一下这个页面是不是 exe 的本地服务在托管（能静默写回），再恢复上次绑定的句柄。
  detectHost().then(() => updateBar());
  // 上次已经选过项目文件：拿到句柄后如果权限还在就直接接着写。
  (async () => {
    try {
      const handle = await readHandle();
      if (!handle) return;
      fileHandle = handle;
      const permission = typeof handle.queryPermission === "function"
        ? await handle.queryPermission({ mode: "readwrite" })
        : "granted";
      fileState = permission === "granted" ? "ready" : "unbound";
    } catch {
      fileState = "unbound";
    }
    updateBar();
  })();

  window.KoronusText = {
    get, setPlain, searchValues, mark, label,
    setRegions, getRegions,
    setEnabled, isEnabled: () => enabled,
    syncProjectFile: scheduleFileWrite,
    isProjectFileBound: () => Boolean(fileHandle && fileState !== "unbound"),
    // 剧情树等其他编辑入口用：没绑定就先弹「绑定项目文件」，返回是否可以写盘
    ensureWritable, canWrite: writableNow,
    setMapTitleNote(key, value) {
      const notes = mapTitleNotes();
      if (value) notes[key] = value; else delete notes[key];
      localStorage.setItem(MAP_TITLE_NOTES_KEY, JSON.stringify(notes));
      scheduleFileWrite();
    },
    getMapTitleNote: (key) => mapTitleNotes()[key] || "",
    close, openEditor,
    applyAutoOverrides, autoKey,
    bindProjectFile, exportOverrides: () => JSON.parse(JSON.stringify(overrides)),
  };
})();
