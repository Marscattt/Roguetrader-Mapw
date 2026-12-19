/* ------------------------- 立绘裁剪 -------------------------
   一张大图同时供三个取景器使用：全身 1080×1480、半身 448×600、头像 260×336。
   每个取景器各自记住缩放和位移，框内就是最终成品；框外压暗。
   保存时把三张 PNG 交给本地服务，由它写进 Portraits 的下一个编号目录。 */
(function () {
  "use strict";

  const SPECS = [
    { key: "Fulllength", w: 1080, h: 1480, label: "全身像", note: "1080 × 1480" },
    { key: "Medium", w: 448, h: 600, label: "半身像", note: "448 × 600" },
    { key: "Small", w: 260, h: 336, label: "头像", note: "260 × 336" },
  ];
  const PANE_H = 420;

  let root = null;
  let image = null;      // HTMLImageElement（原图）
  let panes = [];        // { spec, el, imgEl, k, x, y, dw, dh }
  let saving = false;
  let backend = null;    // null 未知 / true 有本地服务 / false 浏览器模式

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function clamp(pane) {
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    const coverK = Math.max(pane.frameW / iw, pane.frameH / ih);
    const fitK = Math.min(pane.pw / iw, pane.ph / ih);
    // 允许缩到「整张图可见」，放大上限给 8 倍
    pane.k = Math.min(Math.max(pane.k, Math.min(fitK, coverK)), coverK * 8);

    const drawW = iw * pane.k;
    const drawH = ih * pane.k;
    const frameRight = pane.frameLeft + pane.frameW;
    const frameBottom = pane.frameTop + pane.frameH;

    if (drawW >= pane.frameW) {
      pane.x = Math.min(pane.frameLeft, Math.max(frameRight - drawW, pane.x));
    } else {
      pane.x = (pane.frameLeft + frameRight - drawW) / 2;
    }
    if (drawH >= pane.frameH) {
      pane.y = Math.min(pane.frameTop, Math.max(frameBottom - drawH, pane.y));
    } else {
      pane.y = (pane.frameTop + frameBottom - drawH) / 2;
    }
  }

  function render(pane) {
    clamp(pane);
    pane.imgEl.style.width = (image.naturalWidth * pane.k).toFixed(2) + "px";
    pane.imgEl.style.height = (image.naturalHeight * pane.k).toFixed(2) + "px";
    pane.imgEl.style.transform = `translate3d(${pane.x.toFixed(2)}px, ${pane.y.toFixed(2)}px, 0)`;
  }

  function renderAll(except) {
    panes.forEach(function (pane) {
      if (pane !== except) render(pane);
    });
  }

  function resetPane(pane) {
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    // 先按整张图放进取景窗来定缩放，用户能看到全貌
    pane.k = Math.min(pane.pw / iw, pane.ph / ih);
    const coverK = Math.max(pane.frameW / iw, pane.frameH / ih);
    if (pane.k < coverK && pane.pw / iw >= coverK * 0.999) {
      pane.k = coverK;
    }
    pane.x = (pane.pw - iw * pane.k) / 2;
    pane.y = (pane.ph - ih * pane.k) / 2;
    render(pane);
  }

  function resetAll() {
    panes.forEach(resetPane);
  }

  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setStatus("请选择图片文件（png / jpg / webp）", true);
      return;
    }
    const url = URL.createObjectURL(file);
    const next = new Image();
    next.onload = function () {
      image = next;
      if (root) {
        root.querySelector(".pc-filename").textContent =
          file.name + "　" + next.naturalWidth + "×" + next.naturalHeight;
      }
      panes.forEach(function (pane) {
        pane.imgEl.src = url;
        pane.el.classList.add("has-image");
      });
      requestAnimationFrame(resetAll);
      setStatus("拖动画面取景，滚轮缩放；三格各自独立", false);
    };
    next.onerror = function () {
      setStatus("这张图读不出来，换一张试试", true);
    };
    next.src = url;
  }

  function setStatus(message, isError) {
    if (!root) return;
    const bar = root.querySelector(".pc-status");
    bar.textContent = message || "";
    bar.classList.toggle("is-error", !!isError);
  }

  function buildPane(spec) {
    const dw = Math.round((PANE_H * spec.w) / spec.h);
    const pane = { spec: spec, dw: dw, dh: PANE_H, k: 1, x: 0, y: 0 };

    const wrap = el("div", "pc-slot");
    const head = el("div", "pc-slot-head");
    head.append(el("span", "pc-slot-label", spec.label), el("em", "pc-slot-note", spec.note));

    // 取景窗显示整张画，裁剪框按目标尺寸在这一屏上标出要裁的范围
    const PANE_W = 320;
    const FRAME_SCALE = 0.9;
    const view = el("div", "pc-pane");
    view.style.width = PANE_W + "px";
    view.style.height = PANE_H + "px";

    // 三种规格按真实像素成比例：全身像最大，头像最小
    const frameH = PANE_H * FRAME_SCALE * (spec.h / 1480);
    const frameW = (frameH * spec.w) / spec.h;
    const frameLeft = (PANE_W - frameW) / 2;
    const frameTop = (PANE_H - frameH) / 2;

    const img = document.createElement("img");
    img.className = "pc-img";
    img.alt = "";
    img.draggable = false;
    view.appendChild(img);

    const frame = el("div", "pc-crop");
    frame.style.left = frameLeft + "px";
    frame.style.top = frameTop + "px";
    frame.style.width = frameW + "px";
    frame.style.height = frameH + "px";
    view.appendChild(frame);

    wrap.append(head, view);

    pane.el = view;
    pane.win = view;
    pane.imgEl = img;
    pane.pw = PANE_W;
    pane.ph = PANE_H;
    pane.frameW = frameW;
    pane.frameH = frameH;
    pane.frameLeft = frameLeft;
    pane.frameTop = frameTop;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;

    view.addEventListener("pointerdown", function (event) {
      if (!image || event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      originX = pane.x;
      originY = pane.y;
      view.setPointerCapture(event.pointerId);
      view.classList.add("is-dragging");
      event.preventDefault();
    });

    view.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      pane.x = originX + (event.clientX - startX);
      pane.y = originY + (event.clientY - startY);
      render(pane);
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      view.classList.remove("is-dragging");
      try { view.releasePointerCapture(event.pointerId); } catch (err) { /* 忽略 */ }
    }
    view.addEventListener("pointerup", endDrag);
    view.addEventListener("pointercancel", endDrag);

    view.addEventListener(
      "wheel",
      function (event) {
        if (!image) return;
        event.preventDefault();
        const rect = pane.win.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const beforeX = (px - pane.x) / pane.k;
        const beforeY = (py - pane.y) / pane.k;
        const factor = Math.exp(-event.deltaY * 0.0015);
        pane.k *= factor;
        pane.x = px - beforeX * pane.k;
        pane.y = py - beforeY * pane.k;
        render(pane);
      },
      { passive: false }
    );

    return { pane: pane, wrap: wrap };
  }

  function build() {
    const mask = el("div", "pc-mask");
    const dialog = el("div", "pc-dialog");

    const head = el("div", "pc-head");
    const title = el("div", "pc-title");
    title.append(el("span", "pc-title-main", "立绘裁剪"), el("em", "pc-title-note", "三张一次出"));
    const filename = el("div", "pc-filename", "还没有选图");

    const actions = el("div", "pc-actions");
    const uploadBtn = el("button", "pc-btn", "上传大图…");
    const uploadInput = document.createElement("input");
    uploadInput.type = "file";
    uploadInput.accept = "image/*";
    uploadInput.hidden = true;
    uploadInput.addEventListener("change", function () {
      loadFile(uploadInput.files && uploadInput.files[0]);
      uploadInput.value = "";
    });
    uploadBtn.addEventListener("click", function () { uploadInput.click(); });

    const resetBtn = el("button", "pc-btn", "重置");
    resetBtn.addEventListener("click", resetAll);

    const saveBtn = el("button", "pc-btn pc-btn-primary", "保存到游戏");
    saveBtn.addEventListener("click", save);

    const closeBtn = el("button", "pc-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭");
    closeBtn.addEventListener("click", close);

    actions.append(uploadBtn, uploadInput, resetBtn, saveBtn, closeBtn);
    head.append(title, filename, actions);

    const bodyEl = el("div", "pc-body");
    panes = [];
    SPECS.forEach(function (spec) {
      const built = buildPane(spec);
      panes.push(built.pane);
      bodyEl.appendChild(built.wrap);
    });

    const foot = el("div", "pc-foot");
    const status = el("div", "pc-status", "先上传一张大图");
    const openBtn = el("button", "pc-btn", "打开 Portraits 目录");
    openBtn.addEventListener("click", function () {
      fetch("/api/open-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "portraits" }),
      }).catch(function () { /* 打不开就算了 */ });
    });
    foot.append(status, openBtn);

    dialog.append(head, bodyEl, foot);
    mask.appendChild(dialog);

    mask.addEventListener("click", function (event) {
      if (event.target === mask) close();
    });

    // 直接把图拖进来
    dialog.addEventListener("dragover", function (event) {
      event.preventDefault();
      dialog.classList.add("is-drop");
    });
    dialog.addEventListener("dragleave", function () {
      dialog.classList.remove("is-drop");
    });
    dialog.addEventListener("drop", function (event) {
      event.preventDefault();
      dialog.classList.remove("is-drop");
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      loadFile(file);
    });

    root = mask;
    root.__saveButton = saveBtn;
    root.__statusSetter = setStatus;
    document.body.appendChild(mask);
  }

  function close() {
    if (!root) return;
    root.remove();
    root = null;
    panes = [];
    image = null;
    document.removeEventListener("keydown", onKey);
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }

  function cropToDataUrl(pane) {
    const canvas = document.createElement("canvas");
    canvas.width = pane.spec.w;
    canvas.height = pane.spec.h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const sx = (pane.frameLeft - pane.x) / pane.k;
    const sy = (pane.frameTop - pane.y) / pane.k;
    const sw = pane.frameW / pane.k;
    const sh = pane.frameH / pane.k;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  }

  // 浏览器模式没法写盘：三张按游戏要求的文件名直接走下载
  function downloadImages(images) {
    const list = [
      ["Fulllength", "Fulllength.png"],
      ["Medium", "Medium.png"],
      ["Small", "Small.png"],
    ];
    list.forEach(function (pair, index) {
      setTimeout(function () {
        const anchor = document.createElement("a");
        anchor.href = images[pair[0]];
        anchor.download = pair[1];
        // 别让 export-save.js 把它当成导出拦截到桌面
        anchor.__koronusPassThrough = true;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }, index * 400);
    });
  }

  function showDownloaded() {
    const mask = el("div", "pc-done-mask");
    const box = el("div", "pc-done");
    box.append(
      el("div", "pc-done-title", "三张立绘已下载"),
      el("div", "pc-done-name", "Fulllength.png · Medium.png · Small.png"),
      el("div", "pc-done-path", "浏览器模式不能直接写游戏目录：请在 Portraits 里新建 0001（或下一个空号）文件夹，把下载的三张拖进去。")
    );
    const row = el("div", "pc-done-actions");
    const ok = el("button", "pc-btn pc-btn-primary", "知道了");
    ok.addEventListener("click", function () { mask.remove(); });
    row.appendChild(ok);
    box.appendChild(row);
    mask.appendChild(box);
    mask.addEventListener("click", function (event) {
      if (event.target === mask) mask.remove();
    });
    document.body.appendChild(mask);
  }

  function save() {
    if (!image) {
      setStatus("还没有上传图片", true);
      return;
    }
    if (saving) return;
    saving = true;
    const saveBtn = root.__saveButton;
    saveBtn.disabled = true;
    setStatus("正在生成三张 PNG…", false);
    setTimeout(function () {
      try {
        const images = {};
        panes.forEach(function (pane) {
          images[pane.spec.key] = cropToDataUrl(pane);
        });
        setStatus("正在写入 Portraits…", false);
        if (backend === false) {
          downloadImages(images);
          setStatus("已下载 Fulllength / Medium / Small 三张 PNG", false);
          showDownloaded();
          saving = false;
          saveBtn.disabled = false;
          return;
        }
        fetch("/api/save-portraits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ images: images }),
        })
          .then(function (response) { return response.json(); })
          .then(function (data) {
            if (data && data.ok) {
              setStatus("已保存到 " + data.folder, false);
              showSaved(data.folder, data.name);
            } else {
              setStatus((data && data.error) || "保存失败", true);
            }
          })
          .catch(function () {
            if (backend !== true) {
              downloadImages(images);
              setStatus("已下载 Fulllength / Medium / Small 三张 PNG", false);
              showDownloaded();
              return;
            }
            setStatus("保存失败：本地服务没有响应", true);
          })
          .then(function () {
            saving = false;
            saveBtn.disabled = false;
          });
      } catch (err) {
        saving = false;
        saveBtn.disabled = false;
        setStatus("生成图片失败：" + err.message, true);
      }
    }, 30);
  }

  // 保存完成的小提示，带「打开目录」
  function showSaved(folder, name) {
    const mask = el("div", "pc-done-mask");
    const box = el("div", "pc-done");
    box.append(
      el("div", "pc-done-title", "立绘已写入游戏目录"),
      el("div", "pc-done-name", "Portraits\\" + name),
      el("div", "pc-done-path", folder)
    );
    const row = el("div", "pc-done-actions");
    const reveal = el("button", "pc-btn pc-btn-primary", "打开所在文件夹");
    reveal.addEventListener("click", function () {
      fetch("/api/reveal-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: folder }),
      }).catch(function () { /* 忽略 */ });
    });
    const ok = el("button", "pc-btn", "知道了");
    ok.addEventListener("click", function () { mask.remove(); });
    const useBtn = el("button", "pc-btn pc-btn-primary", "去修改器应用到角色");
    useBtn.addEventListener("click", function () {
      mask.remove();
      close();
      if (window.RT_TRAINER && typeof window.RT_TRAINER.open === "function") {
        window.RT_TRAINER.open();
        if (typeof window.RT_TRAINER.usePortrait === "function") {
          window.RT_TRAINER.usePortrait(name);
        }
      }
    });
    row.append(useBtn, reveal, ok);
    box.appendChild(row);
    box.appendChild(el("div", "pc-done-path", "已自动记录为最新裁剪；打开修改器后选择主角或队友，再点击应用即可。"));
    try {
      window.dispatchEvent(new CustomEvent("rt-portrait-saved", { detail: { id: name } }));
    } catch (err) { /* 忽略 */ }
    mask.appendChild(box);
    mask.addEventListener("click", function (event) {
      if (event.target === mask) mask.remove();
    });
    document.body.appendChild(mask);
  }

  function open() {
    if (root) return;
    build();
    document.addEventListener("keydown", onKey);
    // 探一下有没有本地服务：没有就是浏览器模式，保存改成下载三张
    fetch("/api/ping", { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        backend = !!(data && data.ok);
        applyMode();
      })
      .catch(function () {
        backend = false;
        applyMode();
      });
  }

  function applyMode() {
    if (!root) return;
    if (root.__saveButton) {
      root.__saveButton.textContent = backend === false ? "下载三张立绘" : "保存到游戏";
    }
    if (root.__statusSetter) {
      root.__statusSetter(
        backend === false
          ? "浏览器模式：保存会下载 Fulllength / Medium / Small 三张 PNG"
          : "先上传一张大图",
        false
      );
    }
  }

  window.KoronusPortraitCrop = { open: open, close: close };

  document.addEventListener("DOMContentLoaded", function () {
    const trigger = document.getElementById("portraitCropButton");
    if (trigger) trigger.addEventListener("click", open);
  });
})();
