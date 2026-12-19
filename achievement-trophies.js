/* 成就奖杯层：把成就画在地图点位上，点开看条件 / 攻略步骤 / 本档与账号状态。
 *
 * 数据：assets/data/achievement-pins.js（tools/build_achievement_pins.py 生成）
 * 成就名与条件：assets/data/achievements.js（window.RT_ACHIEVEMENTS）
 * 状态：RT_SAVE_MANAGER 里最近一次读过的存档（sessionStorage 跨页共享）
 *
 * 点位默认保留自己的原始操作文本（ach-pin:<序号>:<地图>:<点位>:method）；
 * 只要用户在成就进度页给该成就写过自定义文本（同一 localStorage 键 rt-achievement-notes[成就 guid]），
 * 点位就优先显示用户文本；没写过或已清空的成就继续显示该点位原本的 method。
 */
(() => {
  "use strict";

  const POP_CLASS = "ach-pin-pop";
  const OVERRIDES_KEY = "koronus.achievementPinOverrides.v1";
  const HIDDEN_KEY = "koronus.achievementPinHidden.v1";
  const ACH_NOTES_KEY = "rt-achievement-notes";
  const ACH_RICH_NOTES_KEY = "rt-achievement-notes-rich";
  let pop = null;
  let popPin = null;
  let outsideHandler = null;
  let keyHandler = null;
  let viewportHandler = null;
  let closeHook = null;
  let pinsCache = null;
  let overrideCache = null;
  let hiddenCache = null;

  function data() {
    return window.KORONUS_ACHIEVEMENT_PINS || { entries: [] };
  }

  function currentLanguage() {
    const lang = String((document.documentElement && document.documentElement.lang) || "").toLowerCase();
    return lang.startsWith("en") ? "en" : "zh";
  }

  function normalizeLanguage(language) {
    return language === "en" ? "en" : "zh";
  }

  // 每个点位保留自己的文本键；旧数据没有 textKey 时按原规则拼一个。
  function textKeyFor(pin) {
    if (!pin) return "";
    if (pin.textKey) return String(pin.textKey);
    const tag = String(pin.anchor || pin.node || "map").trim().replace(/\s+/g, "");
    return `ach-pin:${pin.num}:${pin.map || ""}:${tag}:method`;
  }

  function achievementGuidFor(pin) {
    if (!pin) return "";
    const achievement = achievements().get(pin.num) || {};
    return achievement.guid || "";
  }

  // 用户在成就进度页“自己的备注”里写的自定义文本（同一 localStorage 键 + 成就 guid）。
  function userAchievementNote(pin) {
    const guid = achievementGuidFor(pin);
    if (!guid) return "";
    try {
      const notes = JSON.parse(localStorage.getItem(ACH_NOTES_KEY) || "{}") || {};
      const text = notes[guid];
      return typeof text === "string" ? text.trim() : "";
    } catch (err) {
      return "";
    }
  }

  function readRichNotes() {
    try {
      const data = JSON.parse(localStorage.getItem(ACH_RICH_NOTES_KEY) || "{}");
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch (err) {
      return {};
    }
  }

  function writeRichNote(guid, html) {
    if (!guid) return;
    let notes;
    try { notes = readRichNotes(); } catch (err) { notes = {}; }
    if (html && String(html).trim()) notes[guid] = String(html);
    else delete notes[guid];
    try { localStorage.setItem(ACH_RICH_NOTES_KEY, JSON.stringify(notes)); } catch (err) {}
  }

  function syncPlainNote(guid, text) {
    if (!guid) return;
    let notes;
    try { notes = JSON.parse(localStorage.getItem(ACH_NOTES_KEY) || "{}") || {}; } catch (err) { notes = {}; }
    if (text && String(text).trim()) notes[guid] = String(text);
    else delete notes[guid];
    try { localStorage.setItem(ACH_NOTES_KEY, JSON.stringify(notes)); } catch (err) {}
  }

  // 只保留文本、换行与内联图片，避免粘贴外部富文本时带进脚本/样式。
  function sanitizeNoteHtml(html) {
    const src = document.createElement("div");
    src.innerHTML = String(html || "");
    const out = document.createElement("div");
    const copy = (from, to) => {
      Array.from(from.childNodes).forEach((node) => {
        if (node.nodeType === 3) { to.appendChild(document.createTextNode(node.nodeValue || "")); return; }
        if (node.nodeType !== 1) return;
        const tag = node.tagName;
        if (tag === "IMG") {
          const srcAttr = node.getAttribute("src") || "";
          if (/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(srcAttr)) {
            const img = document.createElement("img");
            img.src = srcAttr;
            img.alt = "";
            img.draggable = false;
            to.appendChild(img);
          }
          return;
        }
        if (tag === "BR") { to.appendChild(document.createElement("br")); return; }
        if (tag === "DIV" || tag === "P") {
          const block = document.createElement("div");
          copy(node, block);
          to.appendChild(block);
          return;
        }
        copy(node, to);
      });
    };
    copy(src, out);
    return out.innerHTML;
  }

  function richPlainText(html) {
    const box = document.createElement("div");
    box.innerHTML = String(html || "");
    Array.from(box.querySelectorAll("br")).forEach((br) => br.replaceWith(document.createTextNode("\n")));
    const blocks = Array.from(box.querySelectorAll("div, p"));
    blocks.forEach((el) => el.insertAdjacentText("afterend", "\n"));
    return String(box.textContent || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  // 地图弹层里的富文本描述；若成就页后来把纯文本改成另一段，则以成就页的新文本为准。
  function effectiveRichNote(pin) {
    const guid = achievementGuidFor(pin);
    if (!guid) return "";
    const rich = readRichNotes()[guid];
    if (typeof rich !== "string" || !rich.trim()) return "";
    const clean = sanitizeNoteHtml(rich);
    const richPlain = richPlainText(clean);
    const plain = userAchievementNote(pin);
    if (richPlain === "" && plain === "") return clean;
    if (richPlain !== plain) return "";
    return clean;
  }

  // 逐点位自定义文本（koronus-text-overrides-v1 的 ach-pin:<序号>:<地图>:<点位>:method）。
  // 它只属于当前点位，优先于成就级“自定义文本”（rt-achievement-notes[成就 guid]）。
  function perPinCustomText(pin, language) {
    const key = textKeyFor(pin);
    if (!key || !window.KoronusText || typeof window.KoronusText.get !== "function") return "";
    const lang = normalizeLanguage(language || currentLanguage());
    const own = window.KoronusText.get(key, lang, "");
    if (typeof own === "string" && own.trim()) return own.trim();
    if (lang !== "zh") {
      const zh = window.KoronusText.get(key, "zh", "");
      if (typeof zh === "string" && zh.trim()) return zh.trim();
    }
    return "";
  }

  function methodFor(pin, language) {
    if (!pin) return "";
    const perPin = perPinCustomText(pin, language);
    if (perPin) return perPin;
    const rich = effectiveRichNote(pin);
    if (rich) return richPlainText(rich);
    const note = userAchievementNote(pin);
    if (note) return note;
    return pin.method || "";
  }

  // 悬停悬浮框正文只显示该点位自己的自定义文本（可为空；标题标签另外单独生成，不参与自定义文本）。
  function hoverTextFor(pin, language) {
    return methodFor(pin, language);
  }

  // 悬浮框标签：由成就序号和成就名生成（不是自定义文本，F2 改不到它）。
  function hoverLabelFor(pin) {
    if (!pin) return "";
    const achievement = achievements().get(pin.num) || {};
    const name = achievement.name || pin.name || "";
    return `成就${pin.num}${name ? ` · ${name}` : ""}`;
  }

  function readOverrides() {
    if (overrideCache) return overrideCache;
    try {
      const raw = localStorage.getItem(OVERRIDES_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      overrideCache = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      overrideCache = {};
    }
    return overrideCache;
  }

  function writeOverrides(next) {
    overrideCache = next && typeof next === "object" ? next : {};
    try {
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrideCache));
    } catch {
      // localStorage 不可用时仍保留本次会话内的内存覆盖。
    }
    pinsCache = null;
    try {
      window.dispatchEvent(new CustomEvent("koronus-achievement-pins-changed"));
    } catch {
      // 老浏览器不支持 CustomEvent 时由调用方自行重绘。
    }
  }

  function basePinKey(pin) {
    const x = Number.isFinite(Number(pin && pin.x)) ? Number(pin.x).toFixed(3) : "";
    const y = Number.isFinite(Number(pin && pin.y)) ? Number(pin.y).toFixed(3) : "";
    return [
      `n${Number((pin && pin.num) || 0)}`,
      `node:${(pin && pin.node) || ""}`,
      `anchor:${(pin && pin.anchor) || ""}`,
      `place:${(pin && pin.place) || ""}`,
      x ? `x:${x}` : "",
      y ? `y:${y}` : "",
    ].join("|");
  }

  function overrideKeyFor(mapId, pin) {
    const key = pin && pin._overrideKey ? pin._overrideKey : basePinKey(pin);
    return `${mapId}::${key}`;
  }

  function readHidden() {
    if (hiddenCache) return hiddenCache;
    try {
      const raw = localStorage.getItem(HIDDEN_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      hiddenCache = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      hiddenCache = {};
    }
    return hiddenCache;
  }

  function writeHidden(next) {
    hiddenCache = next && typeof next === "object" ? next : {};
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(hiddenCache));
    } catch {
      // localStorage 不可用时仍保留本次会话内的内存隐藏状态。
    }
    pinsCache = null;
    try {
      window.dispatchEvent(new CustomEvent("koronus-achievement-pins-changed"));
    } catch {
      // ignore
    }
  }

  function hiddenCountFor(mapId) {
    if (!mapId) return 0;
    const hidden = readHidden();
    const prefix = `${mapId}::`;
    return Object.keys(hidden).filter((key) => key.startsWith(prefix) && hidden[key]).length;
  }

  function hidePin(mapId, pin) {
    if (!mapId || !pin) return false;
    const key = overrideKeyFor(mapId, pin);
    const hidden = Object.assign({}, readHidden());
    hidden[key] = Date.now();
    writeHidden(hidden);
    return true;
  }

  function restoreHidden(mapId) {
    if (!mapId) return 0;
    const hidden = Object.assign({}, readHidden());
    const prefix = `${mapId}::`;
    let removed = 0;
    Object.keys(hidden).forEach((key) => {
      if (key.startsWith(prefix)) {
        delete hidden[key];
        removed += 1;
      }
    });
    if (removed) writeHidden(hidden);
    return removed;
  }

  function achievements() {
    const list = (window.RT_ACHIEVEMENTS && window.RT_ACHIEVEMENTS.items) || [];
    const map = new Map();
    list.forEach((item) => map.set(item.num, item));
    return map;
  }

  function entriesFor(mapId) {
    if (!mapId) return [];
    if (!pinsCache) {
      pinsCache = new Map();
      const overrides = readOverrides();
      const hidden = readHidden();
      (data().entries || []).forEach((entry) => {
        if (!entry || !entry.map) return;
        const baseKey = basePinKey(entry);
        // 删除只针对“当前地图 + 这条点位”的键；同编号成就在其他地图的条目不受影响。
        if (hidden[`${entry.map}::${baseKey}`]) return;
        const saved = overrides[`${entry.map}::${baseKey}`];
        let effective = entry;
        if (saved && Number.isFinite(Number(saved.x)) && Number.isFinite(Number(saved.y))) {
          effective = Object.assign({}, entry, {
            x: Number(saved.x),
            y: Number(saved.y),
            node: "",
            precision: "manual-coord",
            manual: true,
            _overrideKey: baseKey,
          });
        }
        const list = pinsCache.get(entry.map) || [];
        list.push(effective);
        pinsCache.set(entry.map, list);
      });
    }
    const list = pinsCache.get(mapId) || [];
    return list.slice().sort((a, b) => (a.num - b.num) || String(a.node || "").localeCompare(String(b.node || "")));
  }

  function setManualPin(mapId, pin, x, y) {
    if (!mapId || !pin || !Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) return false;
    const overrides = Object.assign({}, readOverrides());
    overrides[overrideKeyFor(mapId, pin)] = {
      x: Math.round(Number(x) * 100) / 100,
      y: Math.round(Number(y) * 100) / 100,
      at: Date.now(),
    };
    writeOverrides(overrides);
    return true;
  }

  function clearManualPin(mapId, pin) {
    if (!mapId || !pin) return false;
    const key = overrideKeyFor(mapId, pin);
    const overrides = Object.assign({}, readOverrides());
    if (!Object.prototype.hasOwnProperty.call(overrides, key)) return false;
    delete overrides[key];
    writeOverrides(overrides);
    return true;
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== OVERRIDES_KEY && event.key !== HIDDEN_KEY && event.key !== ACH_NOTES_KEY && event.key !== ACH_RICH_NOTES_KEY) return;
    if (event.key === OVERRIDES_KEY) overrideCache = null;
    if (event.key === HIDDEN_KEY) hiddenCache = null;
    if (event.key === ACH_NOTES_KEY || event.key === ACH_RICH_NOTES_KEY) {
      // 用户在成就进度页改了自定义文本：同源页面同步刷新点位描述。
      try {
        if (window.KoronusAchievementTrophies && typeof close === "function") close();
      } catch {}
    }
    pinsCache = null;
    try {
      window.dispatchEvent(new CustomEvent("koronus-achievement-pins-changed"));
    } catch {
      // ignore
    }
  });

  /* ---------- 布局 ----------
 * 有节点的成就钉在节点右侧并连虚线；有坐标（precision=coord/x,y）的成就
 * 直接压在真实点位上（同点多枚横排）；整图级成就（如"全程不触发警报"这类
 * 没有单独点位的）才统一收在画布底部居中的「本图成就」条里。
 */
  function isCoordPin(pin) {
    return Boolean(pin) && !pin.node && Number.isFinite(Number(pin.x)) && Number.isFinite(Number(pin.y));
  }
  function slotsFor(pins, resolve, width, height) {
    const slots = [];
    const nodePins = pins.filter((pin) => pin.node);
    const coordPins = pins.filter(isCoordPin);
    const mapPins = pins.filter((pin) => !pin.node && !isCoordPin(pin));
    const groups = new Map();
    nodePins.forEach((pin) => {
      const point = resolve(pin);
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
      const key = `${Math.round(point.x / 10)},${Math.round(point.y / 10)}`;
      let group = groups.get(key);
      if (!group) {
        group = { anchor: point, pins: [] };
        groups.set(key, group);
      }
      group.pins.push(pin);
    });
    groups.forEach((group) => {
      const perCol = 3;
      const gap = 30;
      const side = group.anchor.x + 34 > width - 18 ? -1 : 1;
      group.pins.forEach((pin, index) => {
        const col = Math.floor(index / perCol);
        const row = index % perCol;
        const x = Math.max(18, Math.min(width - 18, group.anchor.x + side * (34 + col * 30)));
        const y = Math.max(26, Math.min(height - 18, group.anchor.y + 2 + row * 30));
        slots.push({
          pin,
          x,
          y,
          side,
          anchor: group.anchor,
          leader: Boolean(pin.node),
        });
      });
    });
    // 坐标点位：直接压在该点位上；同点多枚奖杯以点位为中心横向摊开。
    const coordGroups = new Map();
    coordPins.forEach((pin) => {
      const point = resolve(pin);
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
      const key = `${Math.round(point.x / 8)},${Math.round(point.y / 8)}`;
      let group = coordGroups.get(key);
      if (!group) {
        group = { anchor: point, pins: [] };
        coordGroups.set(key, group);
      }
      group.pins.push(pin);
    });
    coordGroups.forEach((group) => {
      const list = group.pins.slice().sort((a, b) => a.num - b.num);
      const gap = 30;
      list.forEach((pin, index) => {
        const rawX = group.anchor.x + (index - (list.length - 1) / 2) * gap;
        const x = Math.max(18, Math.min(width - 18, rawX));
        const y = Math.max(26, Math.min(height - 18, group.anchor.y));
        slots.push({
          pin,
          x,
          y,
          side: 0,
          anchor: group.anchor,
          leader: false,
          coord: true,
        });
      });
    });
    if (mapPins.length) {
      const perRow = 8;
      const gap = 32;
      const rows = Math.ceil(mapPins.length / perRow);
      const baseY = Math.max(70, height - 86 - (rows - 1) * 32);
      mapPins.forEach((pin, index) => {
        const row = Math.floor(index / perRow);
        const col = index % perRow;
        const count = Math.min(perRow, mapPins.length - row * perRow);
        slots.push({
          pin,
          x: Math.max(18, Math.min(width - 18, width / 2 + (col - (count - 1) / 2) * gap)),
          y: baseY + row * 32,
          anchor: { x: width / 2, y: baseY },
          strip: true,
        });
      });
    }
    return slots;
  }

  /* ---------- 绘制 ---------- */
  function drawTrophy(ctx, x, y, num, options) {
    const emphasized = Boolean(options.emphasized);
    const selected = Boolean(options.selected);
    const scale = emphasized ? 1.1 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 深色底盘：压在密集的地图标签上也能看清数字
    ctx.shadowColor = "rgba(246, 216, 140, 0.95)";
    ctx.shadowBlur = emphasized ? 18 : 10;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = emphasized ? "rgba(30, 22, 8, 0.96)" : "rgba(9, 17, 20, 0.92)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = emphasized ? "#f7e2a6" : "#c9a35c";
    ctx.stroke();
    // 内圈细金线
    ctx.beginPath();
    ctx.arc(0, 0, 11.6, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(234, 210, 154, 0.26)";
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // 奖杯：杯身 + 双耳 + 杯柄底座，统一金色
    const gradient = ctx.createLinearGradient(0, -10, 0, 3);
    gradient.addColorStop(0, "#fbeec2");
    gradient.addColorStop(1, "#d0a255");
    ctx.fillStyle = gradient;
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-5.4, -10);
    ctx.lineTo(5.4, -10);
    ctx.bezierCurveTo(5.1, -5.2, 3.4, -2.6, 0, -2.6);
    ctx.bezierCurveTo(-3.4, -2.6, -5.1, -5.2, -5.4, -10);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.arc(side * 5.5, -7.6, 2.2, side > 0 ? -Math.PI / 2 : Math.PI / 2, side > 0 ? Math.PI / 2 : -Math.PI / 2, side < 0);
      ctx.stroke();
    });
    ctx.fillRect(-0.8, -2.8, 1.6, 2.4);
    ctx.fillRect(-3, -0.6, 6, 1.6);

    // 序号
    ctx.fillStyle = "#f4e3b4";
    ctx.font = `800 ${num > 99 ? 9 : 10}px ${options.font || "sans-serif"}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), 0, 7.6);

    if (selected) {
      ctx.beginPath();
      ctx.arc(0, 0, 17.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(246, 220, 150, 0.95)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function trayText(stripCount, hiddenCount, language) {
    if (!stripCount) {
      if (!hiddenCount) return "";
      return language === "en"
        ? `${hiddenCount} hidden on this map`
        : `本图已隐藏 ${hiddenCount} 个成就`;
    }
    if (language === "en") {
      return `Map achievements ×${stripCount}${hiddenCount ? ` · ${hiddenCount} hidden` : ""}`;
    }
    return `本图成就 ×${stripCount}${hiddenCount ? ` · 已隐藏 ${hiddenCount}` : ""}`;
  }

  function trayPanel(options) {
    const pins = entriesFor(options.mapId);
    const hiddenCount = hiddenCountFor(options.mapId);
    const slots = slotsFor(pins, options.resolve, options.width, options.height);
    const stripSlots = slots.filter((slot) => slot.strip);
    if (!stripSlots.length && !hiddenCount) {
      return { pins, hiddenCount, slots, stripSlots, left: 0, right: 0, top: 0, bottom: 0, hintText: "" };
    }
    const hintText = trayText(stripSlots.length, hiddenCount, options.language);
    const approxWidth = hintText.length * (options.language === "en" ? 5.7 : 8.8) + 12;
    let left;
    let right;
    let top;
    let bottom;
    if (stripSlots.length) {
      const xs = stripSlots.map((slot) => slot.x);
      const ys = stripSlots.map((slot) => slot.y);
      left = Math.min(...xs) - 24;
      right = Math.max(...xs) + 24;
      top = Math.min(...ys) - 20;
      bottom = Math.max(...ys) + 20;
      const width = Math.min(options.width - 16, Math.max(right - left, approxWidth));
      const center = (left + right) / 2;
      left = Math.max(8, center - width / 2);
      right = Math.min(options.width - 8, left + width);
    } else {
      const width = Math.min(options.width - 16, approxWidth);
      left = Math.max(8, options.width / 2 - width / 2);
      right = Math.min(options.width - 8, left + width);
      top = Math.max(8, options.height - 48);
      bottom = options.height - 14;
    }
    return { pins, hiddenCount, slots, stripSlots, left, right, top, bottom, hintText };
  }

  function draw(ctx, options) {
    const panel = trayPanel(options);
    const { pins, hiddenCount, slots, stripSlots } = panel;
    if (!pins.length && !hiddenCount) return [];
    // 整图级成就：底部一条「本图成就」托盘，避免把图级成就伪装成精确点位。
    if (stripSlots.length || hiddenCount) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(panel.left, panel.top, panel.right - panel.left, panel.bottom - panel.top, 10)
        : ctx.rect(panel.left, panel.top, panel.right - panel.left, panel.bottom - panel.top);
      ctx.fillStyle = "rgba(6, 13, 17, 0.88)";
      ctx.fill();
      ctx.strokeStyle = "rgba(199, 167, 106, 0.42)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#c7a76a";
      ctx.font = `600 9.5px ${options.font || "sans-serif"}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const textY = stripSlots.length ? panel.top - 7 : panel.top - 8;
      ctx.fillText(panel.hintText, panel.left + 2, textY);
      ctx.restore();
    }
    slots.forEach((slot) => {
      const emphasized = options.hover === slot.pin;
      if (slot.leader) {
        const side = slot.side || 1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(slot.anchor.x + side * 11, slot.anchor.y);
        ctx.lineTo(slot.x - side * 16, slot.y);
        ctx.strokeStyle = emphasized ? "rgba(246, 220, 150, 0.7)" : "rgba(199, 167, 106, 0.35)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.restore();
      }
      drawTrophy(ctx, slot.x, slot.y, slot.pin.num, {
        font: options.font,
        emphasized,
        selected: options.selectedNum === slot.pin.num,
      });
    });
    if (options.drag && options.drag.pin && Number.isFinite(options.drag.x) && Number.isFinite(options.drag.y)) {
      drawTrophy(ctx, options.drag.x, options.drag.y, options.drag.pin.num, {
        font: options.font,
        emphasized: true,
        selected: true,
      });
    }
    return slots;
  }

  function hit(point, options) {
    const pins = entriesFor(options.mapId);
    if (!pins.length) return null;
    const slots = slotsFor(pins, options.resolve, options.width, options.height);
    let best = null;
    let bestDistance = Infinity;
    slots.forEach((slot) => {
      const distance = Math.hypot(point.x - slot.x, point.y - slot.y);
      if (distance <= 16 && distance < bestDistance) {
        best = slot;
        bestDistance = distance;
      }
    });
    return best ? best.pin : null;
  }

  function hitTray(point, options) {
    if (!options || !options.mapId) return null;
    const panel = trayPanel(options);
    if (!panel.stripSlots.length && !panel.hiddenCount) return null;
    if (point.x < panel.left - 4 || point.x > panel.right + 4 || point.y < panel.top - 20 || point.y > panel.bottom + 4) return null;
    return { hiddenCount: panel.hiddenCount, stripCount: panel.stripSlots.length };
  }

  // 只读探针：给浏览器自测用，返回奖杯实际画在哪儿。
  function debugSlots(options) {
    return slotsFor(entriesFor(options.mapId), options.resolve, options.width, options.height)
      .map((slot) => ({
        num: slot.pin.num,
        node: slot.pin.node || "",
        place: slot.pin.place || "",
        anchor: slot.pin.anchor || "",
        context: slot.pin.context || "",
        precision: slot.pin.precision || "",
        coord: Boolean(slot.coord),
        strip: Boolean(slot.strip),
        x: Math.round(slot.x),
        y: Math.round(slot.y),
        textKey: textKeyFor(slot.pin),
        method: methodFor(slot.pin, currentLanguage()),
      }));
  }

  /* ---------- 状态 ---------- */
  function saveMeta() {
    try {
      const info = window.RT_SAVE_MANAGER && window.RT_SAVE_MANAGER.recall
        ? window.RT_SAVE_MANAGER.recall()
        : null;
      return info && info.meta ? info.meta : null;
    } catch {
      return null;
    }
  }

  function statusFor(achievement) {
    const meta = saveMeta();
    if (!meta) return { run: null, account: null, hasSave: false, saveName: "" };
    const accountList = Array.isArray(meta.achievements) ? meta.achievements : null;
    let account = null;
    if (accountList) {
      const hitItem = accountList.find((item) => item && item.guid === achievement.guid);
      account = Boolean(hitItem && hitItem.unlocked);
    }
    const runKnown = Array.isArray(meta.achievementEtudes)
      && typeof meta.achievementHistoryAvailable === "boolean"
      && meta.achievementHistoryAvailable !== false;
    let run = null;
    if (runKnown) {
      const names = new Set(meta.achievementEtudes);
      const etudes = achievement.etudes || (achievement.etude ? [achievement.etude] : []);
      run = etudes.some((name) => names.has(name));
    }
    return { run, account, hasSave: true, saveName: meta.saveName || "" };
  }

  /* ---------- 成就页链接 ---------- */
  function achievementUrl(num, backQuery) {
    const params = new URLSearchParams();
    params.set("ach", String(num));
    if (backQuery) params.set("back", backQuery);
    return `achievements.html?${params.toString()}`;
  }

  function esc(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusLabel(value, scope, hasSave) {
    if (value === true) return { text: `${scope}已获得`, className: "on" };
    if (value === false) return { text: `${scope}未获得`, className: "off" };
    return { text: hasSave ? `${scope}无记录` : `${scope}未读档`, className: "unknown" };
  }

  function attachPinNoteEditor(box, pin) {
    const guid = achievementGuidFor(pin);
    if (!box || !guid) return;
    const perPin = Boolean(perPinCustomText(pin)) && window.KoronusText && typeof window.KoronusText.setPlain === "function";
    const grow = () => {
      box.style.height = "auto";
      const next = Math.max(46, Math.min(box.scrollHeight, 220));
      box.style.height = next + "px";
      box.style.overflowY = box.scrollHeight > 220 ? "auto" : "hidden";
    };
    const persist = () => {
      const clean = sanitizeNoteHtml(box.innerHTML);
      const plain = richPlainText(clean);
      const empty = !clean || (!plain && !/<img\b/i.test(clean));
      box.classList.toggle("is-empty", empty);
      if (perPin) {
        window.KoronusText.setPlain(textKeyFor(pin), currentLanguage(), empty ? "" : plain);
        return;
      }
      writeRichNote(guid, empty ? "" : clean);
      syncPlainNote(guid, empty ? "" : plain);
    };
    box.addEventListener("input", () => { persist(); grow(); });
    box.addEventListener("blur", () => { persist(); });
    box.addEventListener("paste", (event) => {
      const cd = event.clipboardData;
      if (!cd) return;
      const items = Array.from(cd.items || []);
      const imageItems = items.filter((item) => item && typeof item.type === "string" && item.type.indexOf("image/") === 0);
      if (imageItems.length) {
        event.preventDefault();
        event.stopPropagation();
        imageItems.forEach((item) => {
          const file = item.getAsFile && item.getAsFile();
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const maxW = 900;
              const scale = Math.min(1, maxW / img.width);
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(img.width * scale));
              canvas.height = Math.max(1, Math.round(img.height * scale));
              canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
              const url = canvas.toDataURL("image/jpeg", 0.82);
              const imageEl = document.createElement("img");
              imageEl.src = url;
              imageEl.alt = "";
              imageEl.draggable = false;
              const sel = window.getSelection();
              if (sel && sel.rangeCount) {
                const range = sel.getRangeAt(0);
                if (box.contains(range.commonAncestorContainer)) {
                  range.deleteContents();
                  range.insertNode(imageEl);
                  range.setStartAfter(imageEl);
                  range.collapse(true);
                  sel.removeAllRanges();
                  sel.addRange(range);
                } else {
                  box.appendChild(imageEl);
                }
              } else {
                box.appendChild(imageEl);
              }
              box.focus();
              persist();
              grow();
            };
            img.src = reader.result;
          };
          reader.readAsDataURL(file);
        });
        return;
      }
      const text = cd.getData("text/plain");
      if (text) {
        event.preventDefault();
        event.stopPropagation();
        document.execCommand("insertText", false, text);
        persist();
        grow();
      }
    });
    box.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        box.blur();
      }
    });
    requestAnimationFrame(grow);
    setTimeout(grow, 120);
  }

  /* ---------- 弹层 ---------- */
  function close() {
    if (outsideHandler) {
      document.removeEventListener("pointerdown", outsideHandler, true);
      outsideHandler = null;
    }
    if (keyHandler) {
      document.removeEventListener("keydown", keyHandler, true);
      keyHandler = null;
    }
    if (viewportHandler) {
      window.removeEventListener("wheel", viewportHandler, true);
      window.removeEventListener("resize", viewportHandler);
      viewportHandler = null;
    }
    if (pop) {
      pop.remove();
      pop = null;
    }
    popPin = null;
    const hook = closeHook;
    closeHook = null;
    if (hook) hook();
  }

  function open(pin, clientX, clientY, options) {
    close();
    closeHook = options && typeof options.onClose === "function" ? options.onClose : null;
    const achievement = achievements().get(pin.num) || {};
    const name = achievement.name || pin.name || `成就 ${pin.num}`;
    const cond = achievement.cond || achievement.desc || "";
    const status = statusFor(achievement);
    const run = statusLabel(status.run, "本档", status.hasSave);
    const account = statusLabel(status.account, "账号", status.hasSave);
    const url = achievementUrl(pin.num, options && options.backQuery);
    const language = normalizeLanguage((options && options.language) || currentLanguage());
    const methodKey = textKeyFor(pin);
    const perPinText = perPinCustomText(pin, language);
    const richNoteHtml = perPinText ? "" : effectiveRichNote(pin);
    const methodLabel = perPinText ? "操作步骤" : ((richNoteHtml || userAchievementNote(pin)) ? "描述" : "操作步骤");
    const group = achievement.group || pin.group || "";
    const context = pin.context || "";
    const isManual = Boolean(pin.manual);
    // 出处（章节 / 任务 / 环节）只在源码或任务数据可坐实时才有内容。
    const contextHtml = context
      ? `<p class="ach-pin-pop-where"><b>出处</b>${esc(context)}</p>`
      : "";
    // 37 铁齿铜牙这类“对话计数”点位：把触发计数的选项与对方回应一并展示。
    const dlg = pin.dialog || null;
    const dlgHtml = dlg
      ? `<div class="ach-pin-pop-dlg">
          <div class="ach-pin-pop-dlg-head">
            <b>对应对话</b>
            <span>第 ${esc(dlg.no)} / ${esc(dlg.total || 18)} 处计数${dlg.title ? " · " + esc(dlg.title) : ""}</span>
          </div>
          ${dlg.how ? `<p class="ach-pin-pop-dlg-how">${esc(dlg.how)}</p>` : ""}
          <p class="ach-pin-pop-dlg-row"><b>你的选择</b><span>${esc(dlg.choice || "—")}</span></p>
          <p class="ach-pin-pop-dlg-row reply"><b>对方回应</b><span>${esc(dlg.reply || "—")}</span></p>
        </div>`
      : "";

    const method = methodFor(pin, language);
    const methodFallback = method || "—";
    const methodInner = richNoteHtml || (method ? esc(method) : "");
    const methodHtml = `<div class="ach-pin-pop-method ach-pin-note-editor${methodInner ? "" : " is-empty"}" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" data-text-key="${esc(methodKey)}" data-text-fallback="${esc(methodFallback)}" data-placeholder="—">${methodInner}</div>`;
    // 查不到操作步骤时，退回展示官方条件（也是可查实文本，不做推测）。
    const condHtml = !method && cond
      ? `<p class="ach-pin-pop-cond"><b>条件</b>${esc(cond)}</p>`
      : "";

    pop = document.createElement("section");
    pop.className = POP_CLASS;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", `成就 ${pin.num} ${name}`);
    pop.innerHTML = `
      <header class="ach-pin-pop-head">
        <span class="ach-pin-pop-eyebrow">成就</span>
        <button type="button" class="ach-pin-pop-close" aria-label="关闭">×</button>
      </header>
      <div class="ach-pin-pop-title">
        <span class="ach-pin-pop-num">${String(pin.num).padStart(2, "0")}</span>
        <a class="ach-pin-pop-name" href="${esc(url)}" title="打开成就界面">${esc(name)}</a>
      </div>
      <div class="ach-pin-pop-tags">
        <span class="ach-pin-tag ${run.className}">${run.text}</span>
        <span class="ach-pin-tag ${account.className}">${account.text}</span>
        ${group ? `<span class="ach-pin-tag group">${esc(group)}</span>` : ""}
        ${isManual ? `<span class="ach-pin-tag manual">手动固定</span>` : ""}
      </div>
      ${condHtml}
      ${contextHtml}
      ${dlgHtml}
      <div class="ach-pin-pop-label">${methodLabel}</div>
      ${methodHtml}
      <div class="ach-pin-pop-foot">
        <span class="ach-pin-pop-actions">
          ${isManual ? `<button type="button" class="ach-pin-pop-reset">恢复默认位置</button>` : ""}
          <a class="ach-pin-pop-open" href="${esc(url)}">成就界面 →</a>
        </span>
      </div>
    `;
    document.body.append(pop);
    popPin = pin;
    const noteEditor = pop.querySelector(".ach-pin-note-editor");
    if (noteEditor) attachPinNoteEditor(noteEditor, pin);

    const closeButton = pop.querySelector(".ach-pin-pop-close");
    closeButton.addEventListener("click", close);
    const resetButton = pop.querySelector(".ach-pin-pop-reset");
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        clearManualPin(pin.map, pin);
        close();
        if (options && typeof options.onOverrideChange === "function") options.onOverrideChange();
      });
    }

    const width = pop.offsetWidth;
    const height = pop.offsetHeight;
    const left = Math.max(8, Math.min((clientX || 0) + 16, window.innerWidth - width - 8));
    // 默认向下展开；下方放不下（奖杯在底部托盘时）就翻到上面。
    let top = (window.innerHeight - (clientY || 0)) >= height + 28
      ? (clientY || 0) + 16
      : (clientY || 0) - height - 16;
    top = Math.max(8, Math.min(top, window.innerHeight - height - 8));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    // 字体加载后高度会变，下一帧再纠一次位置，避免底部被裁掉。
    requestAnimationFrame(() => {
      if (!pop) return;
      const h = pop.offsetHeight;
      const t = Math.max(8, Math.min(parseFloat(pop.style.top) || 0, window.innerHeight - h - 8));
      pop.style.top = `${t}px`;
    });

    outsideHandler = (event) => {
      if (pop && pop.contains(event.target)) return;
      close();
    };
    keyHandler = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    };
    document.addEventListener("pointerdown", outsideHandler, true);
    document.addEventListener("keydown", keyHandler, true);
    // 缩放/改窗口后奖杯会移动，弹层直接收起，避免飘在错误的位置。
    viewportHandler = (event) => {
      if (event.type === "wheel" && pop && pop.contains(event.target)) return;
      close();
    };
    window.addEventListener("wheel", viewportHandler, { capture: true, passive: true });
    window.addEventListener("resize", viewportHandler);
  }

  function currentPin() {
    return popPin;
  }

  function labelFor(pin) {
    if (!pin) return "";
    const achievement = achievements().get(pin.num) || {};
    const name = achievement.name || pin.name || "";
    const group = achievement.group || pin.group || "";
    return `成就 ${pin.num}${name ? ` · ${name}` : ""}${group ? `（${group}）` : ""}`;
  }

  window.KoronusAchievementTrophies = {
    entriesFor,
    setManualPin,
    clearManualPin,
    hidePin,
    restoreHidden,
    hiddenCountFor,
    hitTray,
    draw,
    hit,
    open,
    close,
    currentPin,
    labelFor,
    hoverLabelFor,
    textKeyFor,
    methodFor,
    hoverTextFor,
    debugSlots,
    statusFor,
    achievementUrl,
  };
})();