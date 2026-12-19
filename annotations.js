(() => {
  "use strict";

  const STORAGE_KEY = "koronus-annotations-v1";
  // Arrows and hidden native points are their own store so the existing
  // notes/markers payload (and its import/export format) stays untouched.
  const EDITS_STORAGE_KEY = "koronus-annotation-edits-v1";
  const MAX_IMAGE_EDGE = 1600;
  const IMAGE_QUALITY = 0.86;
  const MAX_FILE_BYTES = 30 * 1024 * 1024;
  // Marker notes now keep pasted images inline, exactly like the sector note
  // box, so the old 20k text cap would truncate the data URL and break the HTML.
  const NOTE_HTML_LIMIT = 6 * 1024 * 1024;
  const MODES = new Set(["off", "annotate", "marker"]);
  // A hand-placed marker is one of the five categories the sidebar filters.
  const MARKER_KINDS = new Set(["equipment", "misc", "npc", "enemy", "hint"]);
  const KIND_LABELS = {
    zh: { equipment: "装备", misc: "杂项", npc: "NPC", enemy: "敌人", hint: "提示" },
    en: { equipment: "Equipment", misc: "Misc", npc: "NPC", enemy: "Enemy", hint: "Hint" },
  };
  const MESSAGES = {
    zh: {
      entityEyebrow: "个人批注",
      markerEyebrow: "自定义地图标记",
      editMarker: "编辑地图标记",
      newMarker: "新建地图标记",
      noteLanguage: "备注语言",
      chineseNote: "中文备注",
      englishNote: "英文备注",
      notePlaceholder: "点击输入笔记，可直接粘贴图片…",
      images: "图片",
      addImages: "添加图片",
      imageInput: "选择一张或多张图片",
      noImages: "尚未添加图片",
      deleteImage: "删除图片：{name}",
      title: "标记标题",
      titlePlaceholder: "例如：隐藏储藏点",
      markerNumber: "序号",
      save: "保存",
      cancel: "取消",
      delete: "删除",
      close: "关闭",
      processing: "正在压缩图片…",
      imageAdded: "已添加 {count} 张图片。",
      imageError: "无法处理 {name}。请选择 JPEG、PNG 或 WebP 图片。",
      imageTooLarge: "{name} 超过 30 MB，无法添加。",
      storageError: "浏览器存储不可用或空间不足。更改尚未保存，请释放空间后重试。",
      loadError: "无法读取已保存的批注；当前会话仍可编辑。",
      saved: "批注已保存。",
      deleted: "批注已删除。",
      markerAdded: "标记已添加。",
      defaultMarker: "标记 {number}",
      emptyName: "未命名记录",
      export: "导出标注",
      import: "导入标注",
      exportError: "无法导出标注。",
      importError: "无法导入标注。请选择本工具导出的 JSON 文件。",
      importDone: "已导入 {notes} 条备注和 {markers} 个标记。",
      importEmpty: "文件中没有可导入的备注或标记。",
      importTooLarge: "标注文件超过 50 MB，无法导入。",
    },
    en: {
      entityEyebrow: "PERSONAL ANNOTATION",
      markerEyebrow: "CUSTOM MAP MARKER",
      editMarker: "Edit map marker",
      newMarker: "New map marker",
      noteLanguage: "Note language",
      chineseNote: "Chinese note",
      englishNote: "English note",
      notePlaceholder: "Click to write; images can be pasted directly…",
      images: "Images",
      addImages: "Add images",
      imageInput: "Choose one or more images",
      noImages: "No images added",
      deleteImage: "Delete image: {name}",
      title: "Marker title",
      titlePlaceholder: "For example: hidden cache",
      markerNumber: "Number",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      close: "Close",
      processing: "Compressing images…",
      imageAdded: "Added {count} image(s).",
      imageError: "Could not process {name}. Choose a JPEG, PNG, or WebP image.",
      imageTooLarge: "{name} is larger than 30 MB and cannot be added.",
      storageError: "Browser storage is unavailable or full. Changes were not saved; free some space and retry.",
      loadError: "Saved annotations could not be loaded; editing is still available for this session.",
      saved: "Annotation saved.",
      deleted: "Annotation deleted.",
      markerAdded: "Marker added.",
      defaultMarker: "Marker {number}",
      emptyName: "Unnamed record",
      export: "Export annotations",
      import: "Import annotations",
      exportError: "Could not export annotations.",
      importError: "Could not import annotations. Choose a JSON file exported by this tool.",
      importDone: "Imported {notes} note(s) and {markers} marker(s).",
      importEmpty: "This file contains no importable notes or markers.",
      importTooLarge: "Annotation files larger than 50 MB cannot be imported.",
    },
  };

  let initialized = false;
  let mode = "off";
  let notes = new Map();
  let markers = new Map();
  let arrows = new Map();
  let hiddenPoints = new Map();
  let popover = null;
  let toast = null;
  let toastTimer = 0;
  let active = null;
  let editorGeneration = 0;
  let projections = new Map();
  // 手绘箭头也要能被右键命中，所以绘制时把端点投影结果一起存下来。
  let arrowProjections = new Map();
  let lastMarkerMapKey = "";
  let storageProblem = false;

  function language() {
    return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "zh";
  }

  function plainNoteText(value) {
    if (!value) return "";
    try {
      const holder = document.createElement("div");
      holder.innerHTML = String(value);
      let text = (holder.textContent || "").replace(/\s+/g, " ").trim();
      holder.querySelectorAll("img").forEach((img) => {
        const alt = (img.getAttribute("alt") || "").trim();
        if (alt) text += (text ? " " : "") + alt;
      });
      return text;
    } catch {
      return String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    }
  }

  function noteText(key) {
    if (!key) return "";
    const note = notes.get(stableKey(key));
    if (!note || !note.note) return "";
    const n = note.note;
    const primary = n[language()];
    const alternate = n[language() === "zh" ? "en" : "zh"];
    return plainNoteText(typeof primary === "string" && primary.trim() ? primary : alternate);
  }

  function normalizeLanguage(value) {
    const normalized = String(value || "").toLowerCase();
    if (normalized.startsWith("en")) return "en";
    if (normalized.startsWith("zh")) return "zh";
    return null;
  }

  function message(key, values = {}) {
    const text = MESSAGES[language()][key] || MESSAGES.en[key] || key;
    return text.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match);
  }

  function makeId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  }

  function stableKey(value) {
    if (typeof value !== "string" && typeof value !== "number") return "";
    const key = String(value).trim();
    return key ? key.slice(0, 512) : "";
  }

  function finiteNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  // 自定义序号：正整数的纯数字，空值表示继续按列表顺序编号。
  function positiveInt(value) {
    const number = finiteNumber(value);
    if (number === null) return null;
    const rounded = Math.trunc(number);
    return rounded >= 1 && rounded <= 9999 ? rounded : null;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function cleanLocalized(value, limit) {
    const result = {};
    if (!value || typeof value !== "object" || Array.isArray(value)) return result;
    for (const lang of ["zh", "en"]) {
      if (typeof value[lang] === "string") result[lang] = value[lang].slice(0, limit);
    }
    return result;
  }

  function validImageSource(value) {
    return typeof value === "string" && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+={0,2}$/i.test(value);
  }

  function cleanImages(value) {
    if (!Array.isArray(value)) return [];
    return value.map((image) => {
      if (!image || !validImageSource(image.src)) return null;
      return {
        id: typeof image.id === "string" && image.id ? image.id.slice(0, 160) : makeId(),
        src: image.src,
        name: typeof image.name === "string" ? image.name.slice(0, 180) : "",
      };
    }).filter(Boolean);
  }

  function cloneImages(images) {
    return images.map((image) => ({ ...image }));
  }

  function cleanNote(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const note = cleanLocalized(value.note, NOTE_HTML_LIMIT);
    const images = cleanImages(value.images);
    if (!Object.keys(note).length && !images.length) return null;
    return {
      note,
      images,
      updatedAt: finiteNumber(value.updatedAt) || 0,
    };
  }

  function cleanMarker(value, mapKey) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const normalizedX = finiteNumber(value.normalizedX);
    const normalizedY = finiteNumber(value.normalizedY);
    if (normalizedX === null || normalizedY === null) return null;
    const id = typeof value.id === "string" && value.id ? value.id.slice(0, 160) : makeId();
    return {
      id,
      key: `marker:${encodeURIComponent(mapKey)}:${id}`,
      mapKey,
      x: finiteNumber(value.x),
      y: finiteNumber(value.y),
      normalizedX: clamp(normalizedX, 0, 1),
      normalizedY: clamp(normalizedY, 0, 1),
      // Placement category. Older markers predate categories and stay "hint".
      kind: MARKER_KINDS.has(value.kind) ? value.kind : "hint",
      title: cleanLocalized(value.title, 160),
      note: cleanLocalized(value.note, NOTE_HTML_LIMIT),
      images: cleanImages(value.images),
      number: positiveInt(value.number),
      createdAt: finiteNumber(value.createdAt) || 0,
      updatedAt: finiteNumber(value.updatedAt) || 0,
    };
  }

  // English overlay is keyed by the stable marker key. Only fill when the Chinese
  // source is unchanged, so later Chinese edits never show stale English.
  function applyEnglishMarker(marker) {
    if (!marker || typeof marker !== "object") return marker;
    const overlay = window.KORONUS_CUSTOM_TEXTS_EN?.annotations?.[marker.key];
    if (!overlay) return marker;
    if (overlay.enTitle && marker.title?.zh === overlay.zhTitle && !marker.title.en) {
      marker.title.en = overlay.enTitle;
    }
    if (overlay.enNote && marker.note?.zh === overlay.zhNote && !marker.note.en) {
      marker.note.en = overlay.enNote;
    }
    return marker;
  }

  function cleanArrow(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const x1 = finiteNumber(value.x1);
    const y1 = finiteNumber(value.y1);
    const x2 = finiteNumber(value.x2);
    const y2 = finiteNumber(value.y2);
    if (x1 === null || y1 === null || x2 === null || y2 === null) return null;
    const id = typeof value.id === "string" && value.id ? value.id.slice(0, 160) : makeId();
    return {
      id,
      x1: clamp(x1, 0, 1),
      y1: clamp(y1, 0, 1),
      x2: clamp(x2, 0, 1),
      y2: clamp(y2, 0, 1),
      createdAt: finiteNumber(value.createdAt) || 0,
    };
  }

  function cloneNote(note) {
    return note ? { note: { ...note.note }, images: cloneImages(note.images), updatedAt: note.updatedAt } : null;
  }

  function cloneMarker(marker) {
    return marker ? {
      ...marker,
      title: { ...marker.title },
      note: { ...marker.note },
      images: cloneImages(marker.images),
    } : null;
  }

  // 随包默认里补录的标记：老浏览器里早已存在这个存储键，首装播种不会覆盖它，
  // 所以这里做一次性合并——把默认包里有、本地没有的标记补进来。
  // 合并完落一个标记，之后用户自己删掉的标记不会再被反复补回。
  const BACKFILL_FLAG = "koronus-annotations-backfill-v2";

  function backfillShippedMarkers(nextMarkers) {
    try {
      if (localStorage.getItem(BACKFILL_FLAG) === "1") return false;
      const rawSeed = window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS[STORAGE_KEY];
      if (!rawSeed) return false;
      const seed = JSON.parse(rawSeed);
      let added = 0;
      if (seed && seed.markers && typeof seed.markers === "object" && !Array.isArray(seed.markers)) {
        for (const [mapKey, values] of Object.entries(seed.markers)) {
          const stable = stableKey(mapKey);
          if (!stable || !Array.isArray(values)) continue;
          const existing = nextMarkers.get(stable) || [];
          const ids = new Set(existing.map((marker) => marker.id));
          const missing = values
            .map((value) => applyEnglishMarker(cleanMarker(value, stable)))
            .filter((marker) => marker && !ids.has(marker.id));
          if (missing.length) {
            nextMarkers.set(stable, [...existing, ...missing]);
            added += missing.length;
          }
        }
      }
      localStorage.setItem(BACKFILL_FLAG, "1");
      return added > 0;
    } catch {
      return false;
    }
  }

  // 随包默认里的箭头 / 隐藏点同样只补一次：老浏览器里已经存在编辑存储键，
  // 首装播种不会覆盖它，所以把默认包里多出来、本地还没有的条目合并进去。
  const EDITS_BACKFILL_FLAG = "koronus-annotation-edits-backfill-v1";

  function backfillShippedEdits(nextArrows, nextHidden) {
    try {
      if (localStorage.getItem(EDITS_BACKFILL_FLAG) === "1") return false;
      const rawSeed = window.KORONUS_CUSTOM_TEXTS && window.KORONUS_CUSTOM_TEXTS[EDITS_STORAGE_KEY];
      if (!rawSeed) return false;
      const seed = JSON.parse(rawSeed);
      let added = 0;
      if (seed && seed.arrows && typeof seed.arrows === "object" && !Array.isArray(seed.arrows)) {
        for (const [mapKey, values] of Object.entries(seed.arrows)) {
          const stable = stableKey(mapKey);
          if (!stable || !Array.isArray(values)) continue;
          const existing = nextArrows.get(stable) || [];
          const ids = new Set(existing.map((arrow) => arrow.id));
          const missing = values.map(cleanArrow).filter((arrow) => arrow && !ids.has(arrow.id));
          if (missing.length) {
            nextArrows.set(stable, [...existing, ...missing]);
            added += missing.length;
          }
        }
      }
      if (seed && seed.hidden && typeof seed.hidden === "object" && !Array.isArray(seed.hidden)) {
        for (const [mapKey, values] of Object.entries(seed.hidden)) {
          const stable = stableKey(mapKey);
          if (!stable || !Array.isArray(values)) continue;
          const existing = nextHidden.get(stable) || [];
          const have = new Set(existing);
          const missing = [...new Set(values.map(stableKey).filter(Boolean))].filter((id) => !have.has(id));
          if (missing.length) {
            nextHidden.set(stable, [...existing, ...missing]);
            added += missing.length;
          }
        }
      }
      localStorage.setItem(EDITS_BACKFILL_FLAG, "1");
      return added > 0;
    } catch {
      return false;
    }
  }

  function loadState() {
    const nextNotes = new Map();
    const nextMarkers = new Map();
    const nextArrows = new Map();
    const nextHidden = new Map();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const stored = raw ? JSON.parse(raw) : null;
      if (stored && typeof stored === "object") {
        if (stored.notes && typeof stored.notes === "object" && !Array.isArray(stored.notes)) {
          for (const [key, value] of Object.entries(stored.notes)) {
            const stable = stableKey(key);
            const note = cleanNote(value);
            if (stable && note) nextNotes.set(stable, note);
          }
        }
        if (stored.markers && typeof stored.markers === "object" && !Array.isArray(stored.markers)) {
          for (const [mapKey, values] of Object.entries(stored.markers)) {
            const stable = stableKey(mapKey);
            if (!stable || !Array.isArray(values)) continue;
            const list = values.map((value) => applyEnglishMarker(cleanMarker(value, stable))).filter(Boolean);
            if (list.length) nextMarkers.set(stable, list);
          }
        }
      }
      const rawEdits = localStorage.getItem(EDITS_STORAGE_KEY);
      const edits = rawEdits ? JSON.parse(rawEdits) : null;
      if (edits && typeof edits === "object") {
        if (edits.arrows && typeof edits.arrows === "object" && !Array.isArray(edits.arrows)) {
          for (const [mapKey, values] of Object.entries(edits.arrows)) {
            const stable = stableKey(mapKey);
            if (!stable || !Array.isArray(values)) continue;
            const list = values.map(cleanArrow).filter(Boolean);
            if (list.length) nextArrows.set(stable, list);
          }
        }
        if (edits.hidden && typeof edits.hidden === "object" && !Array.isArray(edits.hidden)) {
          for (const [mapKey, values] of Object.entries(edits.hidden)) {
            const stable = stableKey(mapKey);
            if (!stable || !Array.isArray(values)) continue;
            const list = [...new Set(values.map(stableKey).filter(Boolean))];
            if (list.length) nextHidden.set(stable, list);
          }
        }
      }
      storageProblem = false;
    } catch {
      storageProblem = true;
    }
    const backfilled = backfillShippedMarkers(nextMarkers);
    const editsBackfilled = backfillShippedEdits(nextArrows, nextHidden);
    notes = nextNotes;
    markers = nextMarkers;
    arrows = nextArrows;
    hiddenPoints = nextHidden;
    projections.clear();
    if (backfilled) persist(nextNotes, nextMarkers);
    if (editsBackfilled) {
      try { localStorage.setItem(EDITS_STORAGE_KEY, serializeEdits(nextArrows, nextHidden)); }
      catch { /* storage unavailable: keep in-memory arrow for this session */ }
    }
  }

  function serializeState(nextNotes, nextMarkers) {
    return JSON.stringify({
      version: 1,
      notes: Object.fromEntries(nextNotes),
      markers: Object.fromEntries(nextMarkers),
    });
  }

  function persist(nextNotes, nextMarkers) {
    try {
      localStorage.setItem(STORAGE_KEY, serializeState(nextNotes, nextMarkers));
      return true;
    } catch {
      return false;
    }
  }

  function serializeEdits(nextArrows, nextHidden) {
    return JSON.stringify({
      version: 1,
      arrows: Object.fromEntries(nextArrows),
      hidden: Object.fromEntries(nextHidden),
    });
  }

  function commitEdits(nextArrows, nextHidden, action, detail) {
    try {
      localStorage.setItem(EDITS_STORAGE_KEY, serializeEdits(nextArrows, nextHidden));
    } catch {
      storageProblem = true;
      showToast(message("storageError"));
      return false;
    }
    arrows = nextArrows;
    hiddenPoints = nextHidden;
    storageProblem = false;
    projections.clear();
    announceChange(action, detail);
    return true;
  }

  function announceChange(action, detail) {
    window.dispatchEvent(new CustomEvent("koronus:annotations-changed", {
      detail: { action, ...detail },
    }));
  }

  function commit(nextNotes, nextMarkers, action, detail) {
    if (!persist(nextNotes, nextMarkers)) {
      storageProblem = true;
      showToast(message("storageError"));
      setStatus(message("storageError"));
      return false;
    }
    notes = nextNotes;
    markers = nextMarkers;
    storageProblem = false;
    projections.clear();
    announceChange(action, detail);
    return true;
  }

  function ensureStyles() {
    if (document.getElementById("koronusAnnotationStyles")) return;
    const style = document.createElement("style");
    style.id = "koronusAnnotationStyles";
    style.textContent = `
      .annotation-popover{position:fixed;z-index:380;width:min(390px,calc(100vw - 20px));max-height:calc(100vh - 20px);padding:12px 14px 14px;overflow:auto;box-sizing:border-box;background:linear-gradient(160deg,rgba(16,30,36,.99),rgba(7,17,21,.99));border:1px solid var(--gold-dim,rgba(199,167,106,.55));box-shadow:0 18px 55px rgba(0,0,0,.62);scrollbar-width:thin;scrollbar-color:rgba(199,167,106,.4) transparent}
      .annotation-popover[hidden],.annotation-toast[hidden]{display:none!important}
      .annotation-header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
      .annotation-header-tools{display:flex;align-items:center;flex:0 0 auto;gap:6px}
      .annotation-header .eyebrow{margin:0;color:var(--gold,#c7a76a);font-size:9px;letter-spacing:.15em}
      .annotation-popover h2{margin:2px 34px 8px 0;font-family:Georgia,"Noto Serif SC","Songti SC",serif;font-size:20px;font-weight:500;line-height:1.3;overflow-wrap:anywhere}
      .annotation-close{flex:0 0 auto;width:28px;height:28px;padding:0;border:1px solid var(--line,rgba(199,167,106,.2));border-radius:2px;background:rgba(14,28,33,.8);color:#c8d0cd;font:18px/1 serif;cursor:pointer}
      .annotation-close:hover{border-color:var(--gold,#c7a76a);color:var(--gold-bright,#f2cd7e)}
      .annotation-title-label{display:block;margin:8px 0 5px;color:var(--muted,#9caeae);font-size:10px;letter-spacing:.08em;text-transform:uppercase}
      .annotation-title-input{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid var(--line,rgba(199,167,106,.2));border-radius:2px;outline:none;background:rgba(3,10,14,.82);color:#e6e2d7;font:inherit}
.annotation-title-row{display:flex;gap:8px;align-items:stretch}
.annotation-title-row .annotation-title-input{flex:1 1 auto;min-width:0;width:auto}
.annotation-number-input{flex:0 0 62px;width:62px;box-sizing:border-box;padding:9px 6px;text-align:center;border:1px solid var(--line,rgba(199,167,106,.2));border-radius:2px;outline:none;background:rgba(3,10,14,.82);color:#e6e2d7;font:inherit;appearance:textfield;-moz-appearance:textfield}
.annotation-number-input::-webkit-outer-spin-button,.annotation-number-input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      .annotation-tabs{display:flex;gap:4px;margin:0;padding:0;border:0}
      .annotation-tab{min-height:26px;padding:3px 8px;border:1px solid transparent;border-radius:2px;background:transparent;color:var(--muted,#9caeae);font:inherit;font-size:10px;cursor:pointer}
      .annotation-tab:hover{color:#e6e2d7}
      .annotation-tab[aria-selected="true"]{border-color:rgba(199,167,106,.5);background:rgba(199,167,106,.1);color:var(--gold-bright,#f2cd7e)}
      .annotation-field-label{display:block;margin-bottom:6px;color:#bac8c5;font-size:11px}
      .annotation-note-input{display:block;width:100%;min-height:108px;max-height:360px;box-sizing:border-box;padding:10px;overflow:auto;resize:none;border:1px solid var(--line,rgba(199,167,106,.22));border-radius:2px;outline:none;background:rgba(3,10,14,.82);color:#e6e2d7;font:inherit;font-size:12px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;scrollbar-color:rgba(199,167,106,.4) transparent}
      .annotation-note-input:focus,.annotation-title-input:focus,.annotation-number-input:focus{border-color:var(--gold,#c7a76a)}
      .annotation-note-input:empty::before{content:attr(data-placeholder);color:var(--muted,#9caeae);pointer-events:none}
      .annotation-note-input img{display:block;max-width:100%;height:auto;margin:8px 0;border:1px solid rgba(199,167,106,.22);background:#071115}
      .annotation-status{min-height:16px;margin:10px 0 0;color:#e6b9a6;font-size:10px;line-height:1.5;overflow-wrap:anywhere}
      .annotation-status:empty{min-height:0;margin:0}
      .annotation-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,rgba(199,167,106,.18))}
      .annotation-actions button{min-height:32px;padding:6px 10px;border:1px solid var(--line,rgba(199,167,106,.25));border-radius:2px;background:rgba(14,28,33,.8);color:#c8d0cd;font:inherit;font-size:11px;cursor:pointer}
      .annotation-actions button:hover:not(:disabled){border-color:var(--gold,#c7a76a);color:var(--gold-bright,#f2cd7e)}
      .annotation-actions button:disabled{opacity:.45;cursor:not-allowed}
      .annotation-actions .annotation-delete{margin-right:auto;color:#d9a39b}
      .annotation-actions .annotation-delete:hover:not(:disabled){border-color:#a65d53;color:#f0b3a8}
      .annotation-actions .annotation-save{border-color:rgba(199,167,106,.6);background:rgba(199,167,106,.14);color:var(--gold-bright,#f2cd7e)}
      .annotation-toast{position:fixed;z-index:390;left:50%;bottom:24px;transform:translateX(-50%);width:max-content;max-width:min(460px,calc(100vw - 30px));padding:10px 14px;border:1px solid rgba(199,167,106,.5);background:rgba(7,17,21,.97);color:#ead7ae;box-shadow:0 10px 35px rgba(0,0,0,.5);font-size:12px;line-height:1.5;text-align:center}
      @media(max-width:520px){.annotation-popover{width:calc(100vw - 16px);max-height:calc(100vh - 16px);padding:13px}}
    `;
    (document.head || document.documentElement).append(style);
  }

  function ensurePopover() {
    if (popover) return popover;
    popover = document.getElementById("koronusAnnotationPopover");
    if (popover) return popover;
    popover = document.createElement("section");
    popover.id = "koronusAnnotationPopover";
    popover.className = "panel annotation-popover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-modal", "false");
    popover.hidden = true;
    popover.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeEditor();
      } else if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        saveEditor();
      }
    });
    document.body.append(popover);
    return popover;
  }

  function showToast(text) {
    if (!text) return;
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "annotation-toast";
      toast.setAttribute("role", "status");
      toast.hidden = true;
      document.body.append(toast);
    }
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toast) toast.hidden = true;
    }, 4500);
  }

  function setStatus(text) {
    if (!popover || !active) return;
    const status = popover.querySelector(".annotation-status");
    if (status) status.textContent = text || "";
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function makeButton(className, text, action) {
    const button = makeElement("button", className, text);
    button.type = "button";
    if (action) button.addEventListener("click", action);
    return button;
  }

  function defaultMarkerName(number, lang = language(), kind) {
    const base = MESSAGES[lang].defaultMarker.replace("{number}", String(number));
    const label = kind && KIND_LABELS[lang] ? KIND_LABELS[lang][kind] : "";
    return label ? `${label} ${number}` : base;
  }

  function markerName(marker, number, lang = language()) {
    const custom = marker.title?.[lang] || marker.title?.zh || marker.title?.en;
    if (typeof custom === "string" && custom.trim()) return custom.trim();
    return defaultMarkerName(positiveInt(marker.number) || number, lang, marker.kind);
  }

  function findMarker(key) {
    const stable = stableKey(key);
    if (!stable) return null;
    for (const [mapKey, list] of markers) {
      for (let index = 0; index < list.length; index += 1) {
        const marker = list[index];
        if (marker.key === stable || (!stable.startsWith("marker:") && marker.id === stable)) {
          return { marker, mapKey, index };
        }
      }
    }
    return null;
  }

  function escapeNoteText(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function noteEditorHtml(value, images) {
    let html = String(value || "");
    // 旧数据是纯文本；新数据是 contenteditable 的 HTML。纯文本必须转义，
    // 否则包含 < > 的备注会被浏览器当成标签吞掉。
    if (html && !/<[a-z][\s\S]*>/i.test(html)) {
      html = escapeNoteText(html).replace(/\n/g, "<br>");
    }
    if (Array.isArray(images) && images.length && !/<img\b/i.test(html)) {
      html += images
        .map((image) => `<img src="${image.src}" alt="${escapeNoteText(image.name || "")}">`)
        .join("");
    }
    return html;
  }

  function noteHtmlBlank(value) {
    const html = String(value || "");
    if (/<img\b/i.test(html)) return false;
    const text = html
      .replace(/<br\s*\/?>/gi, "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .trim();
    return !text;
  }

  function growNoteEditor(editor) {
    if (!editor) return;
    editor.style.height = "auto";
    editor.style.height = `${Math.min(360, Math.max(108, editor.scrollHeight))}px`;
  }

  function insertImageAtCaret(editor, image) {
    if (!editor || !image || !validImageSource(image.src)) return;
    editor.focus();
    const selection = window.getSelection();
    let range = null;
    if (selection && selection.rangeCount) {
      const candidate = selection.getRangeAt(0);
      if (editor.contains(candidate.commonAncestorContainer)) range = candidate;
    }
    if (!range) {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }
    range.deleteContents();
    const img = document.createElement("img");
    img.src = image.src;
    img.alt = image.name || message("images");
    const br = document.createElement("br");
    const fragment = document.createDocumentFragment();
    fragment.append(img, br);
    range.insertNode(fragment);
    range.setStartAfter(br);
    range.collapse(true);
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  async function pasteNoteImages(event, editor) {
    const items = Array.from(event.clipboardData?.items || []);
    const files = items
      .filter((item) => item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (!files.length) return;
    event.preventDefault();
    if (!active || active.processing) return;
    active.processing = true;
    updateActions();
    setStatus(message("processing"));
    const generation = active.generation;
    let added = 0;
    let lastError = "";
    for (const file of files) {
      try {
        const image = await compressImage(file);
        if (!active || active.generation !== generation) return;
        insertImageAtCaret(editor, image);
        active.draft.note[active.language] = editor.innerHTML;
        added += 1;
        growNoteEditor(editor);
        positionPopover();
      } catch (error) {
        if (!active || active.generation !== generation) return;
        lastError = message(error.message === "large" ? "imageTooLarge" : "imageError", { name: file.name || "image" });
      }
    }
    if (!active || active.generation !== generation) return;
    active.processing = false;
    setStatus(added ? message("imageAdded", { count: added }) : lastError);
    updateActions();
  }

  function captureDraft() {
    if (!active || !popover) return;
    const noteInput = popover.querySelector("[data-note-input]");
    if (noteInput) active.draft.note[active.language] = noteInput.innerHTML;
    if (active.kind === "marker") {
      for (const input of popover.querySelectorAll("[data-marker-title]")) {
        active.draft.title[input.dataset.markerTitle] = input.value;
      }
      const numberInput = popover.querySelector("[data-marker-number]");
      if (numberInput) active.draft.number = positiveInt(numberInput.value);
    }
  }

  function updateActions() {
    if (!active || !popover) return;
    const save = popover.querySelector(".annotation-save");
    const remove = popover.querySelector(".annotation-delete");
    if (save) save.disabled = Boolean(active.processing);
    if (remove) {
      const saved = active.kind === "marker" ? findMarker(active.key) : notes.has(active.key);
      remove.disabled = Boolean(active.processing) || !saved;
    }
  }

  function renderEditor() {
    if (!active || !popover) return;
    const lang = active.language;
    const markerRecord = active.kind === "marker" ? findMarker(active.key) : null;
    const number = markerRecord ? markerRecord.index + 1 : 1;
    const title = active.kind === "marker"
      ? message(active.newMarker ? "newMarker" : "editMarker")
      : (active.fallbackName || message("emptyName"));

    popover.replaceChildren();
    popover.setAttribute("aria-labelledby", "koronusAnnotationTitle");
    const header = makeElement("div", "annotation-header");
    const headerRight = makeElement("div", "annotation-header-tools");
    const closeButton = makeButton("annotation-close", "×", () => closeEditor());
    headerRight.append(closeButton);
    header.append(
      makeElement("div", "eyebrow", message(active.kind === "marker" ? "markerEyebrow" : "entityEyebrow")),
      headerRight,
    );
    const heading = makeElement("h2", "", title);
    heading.id = "koronusAnnotationTitle";
    closeButton.setAttribute("aria-label", message("close"));
    popover.append(header, heading);

    if (active.kind === "marker") {
      const titleLabel = makeElement("label", "annotation-title-label", message("title"));
      titleLabel.htmlFor = "koronusMarkerTitle";
      const titleInput = makeElement("input", "annotation-title-input");
      titleInput.id = "koronusMarkerTitle";
      titleInput.type = "text";
      titleInput.maxLength = 160;
      titleInput.placeholder = message("titlePlaceholder");
      titleInput.value = active.draft.title[lang] || "";
      titleInput.dataset.markerTitle = lang;
      // 序号输入：只留一个窄数字框，不加可见标签。
      const numberInput = makeElement("input", "annotation-number-input");
      numberInput.id = "koronusMarkerNumber";
      numberInput.type = "number";
      numberInput.min = "1";
      numberInput.max = "9999";
      numberInput.step = "1";
      numberInput.inputMode = "numeric";
      numberInput.value = Number.isInteger(active.draft.number) ? String(active.draft.number) : "";
      numberInput.dataset.markerNumber = "";
      numberInput.setAttribute("aria-label", message("markerNumber"));
      const row = makeElement("div", "annotation-title-row");
      row.append(titleInput, numberInput);
      popover.append(titleLabel, row);
    }

    const tabs = makeElement("div", "annotation-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", message("noteLanguage"));
    for (const item of [
      { lang: "zh", text: "中文" },
      { lang: "en", text: "English" },
    ]) {
      const tab = makeButton("annotation-tab", item.text, () => {
        if (!active || active.language === item.lang) return;
        captureDraft();
        active.language = item.lang;
        renderEditor();
        positionPopover();
        popover.querySelector("[data-note-input]")?.focus();
      });
      tab.id = `koronusAnnotationTab-${item.lang}`;
      tab.dataset.noteLanguage = item.lang;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(active.language === item.lang));
      tab.setAttribute("aria-controls", "koronusAnnotationNotePanel");
      tab.tabIndex = active.language === item.lang ? 0 : -1;
      tabs.append(tab);
    }
    tabs.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const next = active.language === "zh" ? "en" : "zh";
      popover.querySelector(`[data-note-language="${next}"]`)?.click();
    });
    // 中英切换放在右上角，和关闭键同一行；不再占用标题和备注之间的空白。
    headerRight.prepend(tabs);

    const notePanel = makeElement("section", "annotation-note");
    notePanel.id = "koronusAnnotationNotePanel";
    notePanel.setAttribute("role", "tabpanel");
    notePanel.setAttribute("aria-labelledby", `koronusAnnotationTab-${lang}`);
    const noteLabel = makeElement("label", "annotation-field-label", message(lang === "zh" ? "chineseNote" : "englishNote"));
    noteLabel.htmlFor = "koronusAnnotationNote";
    const noteInput = makeElement("div", "annotation-note-input");
    noteInput.id = "koronusAnnotationNote";
    noteInput.contentEditable = "true";
    noteInput.spellcheck = false;
    noteInput.setAttribute("role", "textbox");
    noteInput.setAttribute("aria-multiline", "true");
    noteInput.dataset.noteInput = "";
    noteInput.dataset.placeholder = message("notePlaceholder");
    noteInput.innerHTML = noteEditorHtml(active.draft.note[lang], active.draft.images);
    noteInput.addEventListener("input", () => {
      if (!active || active.language !== lang) return;
      active.draft.note[lang] = noteInput.innerHTML;
      growNoteEditor(noteInput);
      positionPopover();
    });
    noteInput.addEventListener("paste", (event) => pasteNoteImages(event, noteInput));
    notePanel.append(noteLabel, noteInput);
    popover.append(notePanel);

    const status = makeElement("p", "annotation-status");
    status.setAttribute("role", "status");
    popover.append(status);

    const actions = makeElement("div", "annotation-actions");
    const remove = makeButton("annotation-delete", message("delete"), deleteEditor);
    const cancel = makeButton("annotation-cancel", message("cancel"), () => closeEditor());
    const save = makeButton("annotation-save location-action", message("save"), saveEditor);
    actions.append(remove, cancel, save);
    popover.append(actions);
    noteInput.querySelectorAll("img").forEach((img) => {
      img.addEventListener("load", () => {
        growNoteEditor(noteInput);
        positionPopover();
      });
    });
    growNoteEditor(noteInput);
    updateActions();
    popover.hidden = false;
    positionPopover();
  }

  function positionPopover() {
    if (!popover || !active || popover.hidden) return;
    const width = popover.offsetWidth || Math.min(390, window.innerWidth - 20);
    const height = popover.offsetHeight || 300;
    const x = finiteNumber(active.anchorX) ?? window.innerWidth / 2;
    const y = finiteNumber(active.anchorY) ?? window.innerHeight / 2;
    const left = clamp(x + 12, 10, Math.max(10, window.innerWidth - width - 10));
    const top = clamp(y + 12, 10, Math.max(10, window.innerHeight - height - 10));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function openEditor(kind, key, fallbackName, anchorX, anchorY, options = {}) {
    if (!kind || !stableKey(key)) return false;
    // 写批注也是编辑：浏览器里没绑定项目文件时先弹绑定框，exe 窗口里不打扰
    const textApi = window.KoronusText;
    if (textApi && typeof textApi.canWrite === "function" && !textApi.canWrite()) {
      textApi.ensureWritable();
    }
    ensurePopover();
    if (active && active.kind === kind && active.key === key && active.markerId === options.markerId) {
      captureDraft();
      const fallback = typeof fallbackName === "string" ? fallbackName : "";
      const fallbackChanged = active.fallbackName !== fallback;
      active.fallbackName = fallback;
      active.anchorX = finiteNumber(anchorX);
      active.anchorY = finiteNumber(anchorY);
      if (fallbackChanged) renderEditor();
      positionPopover();
      (kind === "marker" ? popover.querySelector(".annotation-title-input") : popover.querySelector("[data-note-input]"))?.focus();
      return true;
    }
    editorGeneration += 1;
    const lang = language();
    const draft = {
      title: { zh: "", en: "" },
      note: { zh: "", en: "" },
      images: [],
      number: null,
    };
    if (kind === "marker") {
      const record = findMarker(key);
      if (!record) return false;
      draft.title = { zh: "", en: "", ...record.marker.title };
      draft.note = { zh: "", en: "", ...record.marker.note };
      draft.images = cloneImages(record.marker.images);
      draft.number = positiveInt(record.marker.number);
    } else {
      const saved = notes.get(key);
      if (saved) {
        draft.note = { zh: "", en: "", ...saved.note };
        draft.images = cloneImages(saved.images);
      }
    }
    active = {
      kind,
      key,
      markerId: options.markerId || null,
      mapKey: options.mapKey || null,
      fallbackName: typeof fallbackName === "string" ? fallbackName : "",
      language: lang,
      draft,
      anchorX: finiteNumber(anchorX),
      anchorY: finiteNumber(anchorY),
      newMarker: Boolean(options.newMarker),
      processing: false,
      generation: editorGeneration,
    };
    renderEditor();
    requestAnimationFrame(() => {
      if (!active || active.generation !== editorGeneration) return;
      positionPopover();
      (kind === "marker" ? popover.querySelector(".annotation-title-input") : popover.querySelector("[data-note-input]"))?.focus();
    });
    return true;
  }

  function openFor(key, fallbackName, anchorX, anchorY) {
    init();
    const stable = stableKey(key);
    if (!stable) return false;
    const record = findMarker(stable);
    if (record) {
      lastMarkerMapKey = record.mapKey;
      return openEditor("marker", record.marker.key, fallbackName || markerName(record.marker, record.index + 1), anchorX, anchorY, {
        markerId: record.marker.id,
        mapKey: record.mapKey,
      });
    }
    return openEditor("note", stable, fallbackName, anchorX, anchorY);
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("read"));
      reader.readAsDataURL(file);
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const type = String(file.type || "").toLowerCase();
      const name = String(file.name || "image");
      const extension = /\.(jpe?g|png|webp)$/i.test(name);
      if (!["image/jpeg", "image/png", "image/webp"].includes(type) && !(!type && extension)) {
        reject(new Error("image"));
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        reject(new Error("large"));
        return;
      }
      readFile(file).then((source) => {
        const image = new Image();
        image.onload = () => {
          try {
            const width = image.naturalWidth;
            const height = image.naturalHeight;
            if (!width || !height) throw new Error("image");
            const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("image");
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            let data = canvas.toDataURL("image/webp", IMAGE_QUALITY);
            if (!data.startsWith("data:image/webp;base64,")) {
              ctx.fillStyle = "#071115";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
              data = canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
            }
            if (!validImageSource(data)) throw new Error("image");
            resolve({ id: makeId(), src: data, name: name.slice(0, 180) });
          } catch {
            reject(new Error("image"));
          }
        };
        image.onerror = () => reject(new Error("image"));
        image.src = source;
      }).catch(() => reject(new Error("read")));
    });
  }

  function saveEditor() {
    if (!active || active.processing) return false;
    captureDraft();
    const nextNotes = new Map(notes);
    const nextMarkers = new Map(markers);
    const timestamp = Date.now();
    if (active.kind === "marker") {
      const record = findMarker(active.key);
      if (!record) return false;
      const title = {};
      const note = {};
      for (const lang of ["zh", "en"]) {
        const titleValue = (active.draft.title[lang] || "").trim();
        const noteValue = active.draft.note[lang] || "";
        if (titleValue) title[lang] = titleValue;
        if (!noteHtmlBlank(noteValue)) note[lang] = noteValue.trim();
      }
      const updated = {
        ...record.marker,
        title,
        note,
        images: [],
        number: positiveInt(active.draft.number),
        updatedAt: timestamp,
      };
      const list = [...(markers.get(record.mapKey) || [])];
      list[record.index] = updated;
      nextMarkers.set(record.mapKey, list);
      if (!commit(nextNotes, nextMarkers, "save", { kind: "marker", key: updated.key, mapKey: record.mapKey, markerId: updated.id })) return false;
    } else {
      const note = { ...(notes.get(active.key)?.note || {}) };
      for (const lang of ["zh", "en"]) {
        const value = active.draft.note[lang] || "";
        if (!noteHtmlBlank(value)) note[lang] = value.trim();
        else delete note[lang];
      }
      if (Object.keys(note).length) {
        nextNotes.set(active.key, { note, images: [], updatedAt: timestamp });
      } else {
        nextNotes.delete(active.key);
      }
      if (!commit(nextNotes, nextMarkers, "save", { kind: "note", key: active.key })) return false;
    }
    closeEditor(false);
    return true;
  }

  function removeMarkerRecord(record, action) {
    const nextNotes = new Map(notes);
    const nextMarkers = new Map(markers);
    const list = nextMarkers.get(record.mapKey).filter((marker) => marker.id !== record.marker.id);
    if (list.length) nextMarkers.set(record.mapKey, list);
    else nextMarkers.delete(record.mapKey);
    return commit(nextNotes, nextMarkers, action, {
      kind: "marker",
      key: record.marker.key,
      mapKey: record.mapKey,
      markerId: record.marker.id,
    });
  }

  function deleteEditor() {
    if (!active || active.processing) return false;
    if (active.kind === "marker") {
      const record = findMarker(active.key);
      if (!record || !removeMarkerRecord(record, "delete")) return false;
    } else {
      if (!notes.has(active.key)) return false;
      const nextNotes = new Map(notes);
      nextNotes.delete(active.key);
      if (!commit(nextNotes, new Map(markers), "delete", { kind: "note", key: active.key })) return false;
    }
    closeEditor(false);
    return true;
  }

  function closeEditor(discardNew = true) {
    if (!active) return;
    const closing = active;
    active = null;
    editorGeneration += 1;
    if (popover) popover.hidden = true;
    if (discardNew && closing.newMarker && closing.kind === "marker") {
      const record = findMarker(closing.key);
      if (record) removeMarkerRecord(record, "cancel");
    }
  }

  function setLanguage(lang) {
    const next = normalizeLanguage(lang);
    if (!next) return;
    document.documentElement.lang = next === "en" ? "en" : "zh-CN";
    if (active) {
      captureDraft();
      active.language = next;
      renderEditor();
      positionPopover();
    }
  }

  function setMode(nextMode) {
    const next = MODES.has(nextMode) ? nextMode : "off";
    if (next === mode) return;
    mode = next;
    if (mode === "off") {
      closeEditor();
      projections.clear();
    }
    window.dispatchEvent(new CustomEvent("koronus:annotation-mode", { detail: { mode } }));
  }

  function isMode(requestedMode) {
    return requestedMode === undefined ? mode : mode === requestedMode;
  }

  function addMarker(mapKey, x, y, normalizedX, normalizedY, kind) {
    init();
    const stable = stableKey(mapKey);
    const nx = finiteNumber(normalizedX);
    const ny = finiteNumber(normalizedY);
    if (!stable || nx === null || ny === null) return null;
    const timestamp = Date.now();
    const id = makeId();
    const marker = {
      id,
      key: `marker:${encodeURIComponent(stable)}:${id}`,
      mapKey: stable,
      x: finiteNumber(x),
      y: finiteNumber(y),
      normalizedX: clamp(nx, 0, 1),
      normalizedY: clamp(ny, 0, 1),
      kind: MARKER_KINDS.has(kind) ? kind : "hint",
      title: {},
      note: {},
      images: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const nextMarkers = new Map(markers);
    const list = [...(nextMarkers.get(stable) || []), marker];
    nextMarkers.set(stable, list);
    if (!commit(new Map(notes), nextMarkers, "add", { kind: "marker", key: marker.key, mapKey: stable, markerId: id })) return null;
    lastMarkerMapKey = stable;
    const number = list.length;
    openEditor("marker", marker.key, defaultMarkerName(number), marker.x, marker.y, {
      markerId: id,
      mapKey: stable,
      newMarker: true,
    });
    return cloneMarker(marker);
  }

  function markersFor(mapKey) {
    const stable = stableKey(mapKey);
    return (markers.get(stable) || []).map(cloneMarker);
  }

  function arrowsFor(mapKey) {
    const stable = stableKey(mapKey);
    return (arrows.get(stable) || []).map((arrow) => ({ ...arrow }));
  }

  function addArrow(mapKey, x1, y1, x2, y2) {
    init();
    const stable = stableKey(mapKey);
    const nx1 = finiteNumber(x1);
    const ny1 = finiteNumber(y1);
    const nx2 = finiteNumber(x2);
    const ny2 = finiteNumber(y2);
    if (!stable || nx1 === null || ny1 === null || nx2 === null || ny2 === null) return null;
    const arrow = {
      id: makeId(),
      x1: clamp(nx1, 0, 1),
      y1: clamp(ny1, 0, 1),
      x2: clamp(nx2, 0, 1),
      y2: clamp(ny2, 0, 1),
      createdAt: Date.now(),
    };
    const nextArrows = new Map(arrows);
    nextArrows.set(stable, [...(nextArrows.get(stable) || []), arrow]);
    if (!commitEdits(nextArrows, new Map(hiddenPoints), "add-arrow", { mapKey: stable, arrowId: arrow.id })) return null;
    return { ...arrow };
  }

  function hiddenFor(mapKey) {
    const stable = stableKey(mapKey);
    return [...(hiddenPoints.get(stable) || [])];
  }

  function isPointHidden(mapKey, id) {
    const stable = stableKey(mapKey);
    const pointId = stableKey(id);
    if (!stable || !pointId) return false;
    return (hiddenPoints.get(stable) || []).includes(pointId);
  }

  function hidePoints(mapKey, ids) {
    init();
    const stable = stableKey(mapKey);
    const wanted = [...new Set((Array.isArray(ids) ? ids : [ids]).map(stableKey).filter(Boolean))];
    if (!stable || !wanted.length) return 0;
    const current = hiddenPoints.get(stable) || [];
    const merged = [...new Set([...current, ...wanted])];
    if (merged.length === current.length) return 0;
    const nextHidden = new Map(hiddenPoints);
    nextHidden.set(stable, merged);
    if (!commitEdits(new Map(arrows), nextHidden, "hide-points", { mapKey: stable, ids: wanted })) return 0;
    return wanted.length;
  }

  function deleteMarkerById(mapKey, markerId) {
    const stable = stableKey(mapKey);
    const id = stableKey(markerId);
    if (!stable || !id) return false;
    const record = findMarker(`marker:${encodeURIComponent(stable)}:${id}`);
    return record ? removeMarkerRecord(record, "delete") : false;
  }

  function resolveDrawMapKey(canvasId) {
    const stable = stableKey(canvasId);
    if (stable && markers.has(stable)) return stable;
    const keys = [...markers.keys()];
    if (keys.length === 1) return keys[0];
    return lastMarkerMapKey || stable;
  }

  // Pin colours follow the five sidebar categories so a hand-placed marker
  // reads as the same object type as the extracted points beside it.
  function kindPalette(kind, selected) {
    switch (kind) {
      case "equipment":
        return { fill: selected ? "#ffeab0" : "#e8cf8c", edge: "#f6e0a6", ink: "#221a0c", stem: "#a8823f" };
      case "misc":
        return { fill: selected ? "#cdd6cf" : "#a9b6ae", edge: "#c9d6cd", ink: "#151d18", stem: "#5c6b60" };
      case "npc":
        return { fill: selected ? "#b8f0d8" : "#8fd8bc", edge: "#c6f4e2", ink: "#0e231c", stem: "#3f7c66" };
      case "enemy":
        return { fill: selected ? "#ffb4a4" : "#e88b78", edge: "#ffc9bc", ink: "#2a100c", stem: "#8d4234" };
      default:
        return { fill: selected ? "#fff0b8" : "#ead29a", edge: "#fff3c9", ink: "#211a0e", stem: "#a8823f" };
    }
  }

  function drawPin(ctx, x, y, number, marker, selected) {
    const palette = kindPalette(marker.kind, selected);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0, 0, 0, .65)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-7, -12);
    ctx.lineTo(7, -12);
    ctx.closePath();
    ctx.fillStyle = palette.stem;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const gradient = ctx.createLinearGradient(0, -31, 0, -8);
    gradient.addColorStop(0, palette.fill);
    gradient.addColorStop(1, palette.stem);
    ctx.beginPath();
    ctx.arc(0, -19, 11, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = selected ? 2 : 1;
    ctx.strokeStyle = palette.edge;
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${number > 99 ? 8 : 10}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(number), 0, -18.5);
    const hasNote = Boolean(marker.note?.zh?.trim() || marker.note?.en?.trim());
    if (hasNote) {
      ctx.beginPath();
      ctx.arc(13, -25, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#102127";
      ctx.fill();
      ctx.strokeStyle = "#e2bf72";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10.5, -26);
      ctx.lineTo(15.5, -26);
      ctx.moveTo(10.5, -24);
      ctx.lineTo(14.5, -24);
      ctx.stroke();
    }
    if (marker.images?.length || /<img\b/i.test(`${marker.note?.zh || ""}${marker.note?.en || ""}`)) {
      ctx.beginPath();
      ctx.rect(8, -17, 10, 8);
      ctx.fillStyle = "#102127";
      ctx.fill();
      ctx.strokeStyle = "#e2bf72";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9.5, -10.5);
      ctx.lineTo(12, -13.5);
      ctx.lineTo(14, -11.5);
      ctx.lineTo(16, -13);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawArrowLine(ctx, from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 2) return;
    const angle = Math.atan2(dy, dx);
    const head = Math.min(13, Math.max(7, length * 0.16));
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0, 0, 0, .7)";
    ctx.shadowBlur = 6;
    ctx.strokeStyle = "rgba(218, 193, 139, .9)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Solid triangular head, deliberately not a pin: an arrow reads as a
    // direction between two existing points, not as another clickable marker.
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - head * Math.cos(angle - Math.PI / 7), to.y - head * Math.sin(angle - Math.PI / 7));
    ctx.lineTo(to.x - head * Math.cos(angle + Math.PI / 7), to.y - head * Math.sin(angle + Math.PI / 7));
    ctx.closePath();
    ctx.fillStyle = "#e7cf9a";
    ctx.fill();
    ctx.strokeStyle = "rgba(36, 27, 15, .65)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(from.x, from.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(231, 207, 154, .95)";
    ctx.fill();
    ctx.restore();
  }

  function drawArrows(ctx, project, mapKey) {
    const list = arrows.get(mapKey) || [];
    const projected = [];
    for (const arrow of list) {
      let from;
      let to;
      try {
        from = project(arrow.x1, arrow.y1);
        to = project(arrow.x2, arrow.y2);
      } catch {
        continue;
      }
      if (!from || !to) continue;
      const x1 = finiteNumber(Array.isArray(from) ? from[0] : from.x);
      const y1 = finiteNumber(Array.isArray(from) ? from[1] : from.y);
      const x2 = finiteNumber(Array.isArray(to) ? to[0] : to.x);
      const y2 = finiteNumber(Array.isArray(to) ? to[1] : to.y);
      if (x1 === null || y1 === null || x2 === null || y2 === null) continue;
      drawArrowLine(ctx, { x: x1, y: y1 }, { x: x2, y: y2 });
      projected.push({ arrow, x1, y1, x2, y2 });
    }
    arrowProjections.set(mapKey, projected);
  }

  function draw(ctx, project, canvasId, requestedMapKey, isVisible) {
    if (!ctx || typeof project !== "function") {
      projections.clear();
      arrowProjections.clear();
      return;
    }
    const mapKey = stableKey(requestedMapKey) || resolveDrawMapKey(canvasId);
    const list = markers.get(mapKey) || [];
    const projected = [];
    ctx.save();
    try {
      drawArrows(ctx, project, mapKey);
      for (let index = 0; index < list.length; index += 1) {
        const marker = list[index];
        // The caller can hide whole categories; hidden pins must not be
        // clickable either, so they are dropped from the projection list.
        if (typeof isVisible === "function" && !isVisible(marker)) continue;
        let point;
        try {
          point = project(marker.normalizedX, marker.normalizedY);
        } catch {
          continue;
        }
        if (!point) continue;
        const x = finiteNumber(Array.isArray(point) ? point[0] : point.x);
        const y = finiteNumber(Array.isArray(point) ? point[1] : point.y);
        if (x === null || y === null) continue;
        projected.push({ marker, x, y });
        drawPin(ctx, x, y, positiveInt(marker.number) || index + 1, marker, active?.kind === "marker" && active.markerId === marker.id);
      }
    } finally {
      ctx.restore();
    }
    projections.set(mapKey, { canvasId: String(canvasId || ""), points: projected });
  }

  function hitMarker(mapKey, screenX, screenY) {
    const x = finiteNumber(screenX);
    const y = finiteNumber(screenY);
    if (x === null || y === null) return null;
    const record = projections.get(stableKey(mapKey));
    if (!record) return null;
    for (let index = record.points.length - 1; index >= 0; index -= 1) {
      const point = record.points[index];
      if (Math.hypot(x - point.x, y - (point.y - 19)) <= 17 || Math.hypot(x - point.x, y - point.y) <= 12) {
        return cloneMarker(point.marker);
      }
    }
    return null;
  }

  // 点到线段的距离：右键箭头时要容忍手抖，所以给 9px 的半径。
  function distanceToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    if (!lengthSq) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lengthSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function hitArrow(mapKey, screenX, screenY, tolerance = 9) {
    const x = finiteNumber(screenX);
    const y = finiteNumber(screenY);
    if (x === null || y === null) return null;
    const list = arrowProjections.get(stableKey(mapKey)) || [];
    let best = null;
    let bestDistance = Infinity;
    for (const item of list) {
      const distance = distanceToSegment(x, y, item.x1, item.y1, item.x2, item.y2);
      if (distance <= tolerance && distance < bestDistance) {
        best = item;
        bestDistance = distance;
      }
    }
    return best ? { ...best.arrow } : null;
  }

  function deleteArrow(mapKey, arrowId) {
    init();
    const stable = stableKey(mapKey);
    const id = String(arrowId || "");
    if (!stable || !id) return false;
    const current = arrows.get(stable) || [];
    const next = current.filter((arrow) => String(arrow.id) !== id);
    if (next.length === current.length) return false;
    const nextArrows = new Map(arrows);
    if (next.length) nextArrows.set(stable, next);
    else nextArrows.delete(stable);
    if (!commitEdits(nextArrows, new Map(hiddenPoints), "delete-arrow", { mapKey: stable, arrowId: id })) return false;
    return true;
  }

  function exportPayload() {
    return JSON.stringify(JSON.parse(serializeState(notes, markers)), null, 2);
  }

  function exportFile() {
    try {
      const blob = new Blob([exportPayload()], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `koronus-annotations-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch {
      showToast(message("exportError"));
      return false;
    }
  }

  function importPayload(text) {
    if (typeof text !== "string" || text.length > 50 * 1024 * 1024) throw new Error("too-large");
    const stored = JSON.parse(text);
    if (!stored || stored.version !== 1 || typeof stored !== "object" || Array.isArray(stored)) throw new Error("invalid");
    const nextNotes = new Map(notes);
    const nextMarkers = new Map(markers);
    let noteCount = 0;
    let markerCount = 0;
    if (stored.notes && typeof stored.notes === "object" && !Array.isArray(stored.notes)) {
      for (const [key, value] of Object.entries(stored.notes)) {
        const stable = stableKey(key);
        const note = cleanNote(value);
        if (!stable || !note) continue;
        nextNotes.set(stable, note);
        noteCount += 1;
      }
    }
    if (stored.markers && typeof stored.markers === "object" && !Array.isArray(stored.markers)) {
      for (const [mapKey, values] of Object.entries(stored.markers)) {
        const stable = stableKey(mapKey);
        if (!stable || !Array.isArray(values)) continue;
        const merged = new Map((nextMarkers.get(stable) || []).map((marker) => [marker.id, marker]));
        for (const value of values) {
          const marker = cleanMarker(value, stable);
          if (!marker) continue;
          merged.set(marker.id, marker);
          markerCount += 1;
        }
        if (merged.size) nextMarkers.set(stable, [...merged.values()]);
      }
    }
    if (!noteCount && !markerCount) throw new Error("empty");
    if (!commit(nextNotes, nextMarkers, "import", {})) throw new Error("storage");
    showToast(message("importDone", { notes: noteCount, markers: markerCount }));
    return { notes: noteCount, markers: markerCount };
  }

  async function importFile(file) {
    if (!file) return null;
    if (file.size > 50 * 1024 * 1024) {
      showToast(message("importTooLarge"));
      return null;
    }
    try {
      return importPayload(await file.text());
    } catch (error) {
      showToast(message(error.message === "too-large" ? "importTooLarge" : "importError"));
      return null;
    }
  }

  function refresh() {
    loadState();
    if (active) renderEditor();
    else if (storageProblem) showToast(message("loadError"));
  }

  function init() {
    if (initialized) return;
    initialized = true;
    loadState();
    ensureStyles();
    ensurePopover();
    window.addEventListener("resize", positionPopover);
    window.addEventListener("koronus:annotation-language", (event) => {
      if (event.detail?.language) setLanguage(event.detail.language);
    });
    window.addEventListener("koronus:location-language", (event) => {
      if (event.detail?.language) setLanguage(event.detail.language);
    });
  }

  window.KoronusAnnotations = {
    init,
    setLanguage,
    setMode,
    isMode,
    close: closeEditor,
    openFor,
    noteText,
    addMarker,
    markersFor,
    addArrow,
    arrowsFor,
    hitArrow,
    deleteArrow,
    hiddenFor,
    isPointHidden,
    hidePoints,
    deleteMarkerById,
    draw,
    hitMarker,
    refresh,
    exportPayload,
    exportFile,
    importPayload,
    importFile,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
