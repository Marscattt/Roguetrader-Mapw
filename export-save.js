/* ------------------------- 导出文件直接落到桌面 -------------------------
   站点里所有导出（文本备份、批注、剧情树、恋爱线布局、文本覆盖表）最后都是
   造一个 blob 链接再 a.click()。exe 模式下浏览器不给选路径，文件会飘到
   下载目录，用户找不到。这里在捕获阶段截下来，把内容 POST 给本地服务，
   由它写到桌面上，然后弹一个框说明落在哪。网页版/直接开 html 时没有
   后端，就原样走浏览器下载，行为不变。 */
(function () {
  "use strict";

  const SAVE_API = "/api/save-export";
  const REVEAL_API = "/api/reveal-export";
  let dialogEl = null;

  function injectStyle() {
    if (document.getElementById("exportSaveStyle")) return;
    const style = document.createElement("style");
    style.id = "exportSaveStyle";
    style.textContent = `
      .export-saved-mask {
        position: fixed; inset: 0; z-index: 2147483000;
        background: rgba(3, 8, 10, .62);
        display: flex; align-items: center; justify-content: center;
        backdrop-filter: blur(3px);
      }
      .export-saved-box {
        width: 420px; max-width: calc(100vw - 40px);
        background: linear-gradient(180deg, #0d1b20, #081115);
        border: 1px solid rgba(214, 178, 106, .38);
        border-radius: 8px; padding: 18px 20px 16px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, .55);
        color: #e8e2d2;
        font-family: "Noto Serif SC", "Songti SC", serif;
      }
      .export-saved-title {
        display: flex; align-items: center; gap: 8px;
        font-size: 15px; letter-spacing: .04em; color: #f0e6cf;
      }
      .export-saved-title::before {
        content: ""; width: 7px; height: 7px; border-radius: 50%;
        background: #d6b26a; box-shadow: 0 0 8px rgba(214, 178, 106, .8);
      }
      .export-saved-name {
        margin-top: 12px; font-size: 13px; color: #f2d9a4;
        word-break: break-all; font-family: "Consolas", monospace;
      }
      .export-saved-path {
        margin-top: 6px; font-size: 11px; line-height: 1.6;
        color: #8ea3a8; word-break: break-all;
        font-family: "Consolas", monospace;
      }
      .export-saved-actions {
        display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;
      }
      .export-saved-actions button {
        padding: 6px 14px; font-size: 12px; cursor: pointer;
        border-radius: 4px; border: 1px solid rgba(214, 178, 106, .45);
        background: transparent; color: #d8cbaa;
        font-family: inherit; letter-spacing: .04em;
      }
      .export-saved-actions button:hover { border-color: #d6b26a; color: #f5e7c6; }
      .export-saved-actions button.primary {
        background: rgba(214, 178, 106, .16); border-color: #d6b26a; color: #f7ecd2;
      }
    `;
    document.head.appendChild(style);
  }

  function closeDialog() {
    if (!dialogEl) return;
    dialogEl.remove();
    dialogEl = null;
    document.removeEventListener("keydown", onKey);
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeDialog();
    }
  }

  function showSaved(name, path, fallback) {
    injectStyle();
    closeDialog();
    const mask = document.createElement("div");
    mask.className = "export-saved-mask";
    const box = document.createElement("div");
    box.className = "export-saved-box";

    const title = document.createElement("div");
    title.className = "export-saved-title";
    title.textContent = fallback ? "已导出" : "已保存到桌面";

    const nameEl = document.createElement("div");
    nameEl.className = "export-saved-name";
    nameEl.textContent = name || "";

    const pathEl = document.createElement("div");
    pathEl.className = "export-saved-path";
    pathEl.textContent = fallback
      ? "当前是网页方式打开，文件在浏览器的下载目录里。"
      : path || "";

    const actions = document.createElement("div");
    actions.className = "export-saved-actions";

    if (!fallback && path) {
      const reveal = document.createElement("button");
      reveal.type = "button";
      reveal.className = "primary";
      reveal.textContent = "打开所在文件夹";
      reveal.addEventListener("click", async () => {
        reveal.disabled = true;
        try {
          await fetch(REVEAL_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path }),
          });
        } catch (err) {
          /* 打开失败不影响提示 */
        }
        reveal.disabled = false;
      });
      actions.appendChild(reveal);
    }

    const ok = document.createElement("button");
    ok.type = "button";
    ok.textContent = "知道了";
    ok.addEventListener("click", closeDialog);
    actions.appendChild(ok);

    box.append(title, nameEl, pathEl, actions);
    mask.appendChild(box);
    mask.addEventListener("click", (event) => {
      if (event.target === mask) closeDialog();
    });
    document.body.appendChild(mask);
    dialogEl = mask;
    document.addEventListener("keydown", onKey);
    ok.focus();
  }

  function downloadDirectly(anchor) {
    anchor.__koronusPassThrough = true;
    anchor.click();
    anchor.__koronusPassThrough = false;
  }

  async function route(anchor, href) {
    const name = anchor.getAttribute("download") || "koronus-export.json";
    let text = null;
    try {
      const response = await fetch(href);
      if (response.ok) text = await response.text();
    } catch (err) {
      text = null;
    }
    if (text == null) {
      downloadDirectly(anchor);
      showSaved(name, "", true);
      return;
    }
    try {
      const saved = await fetch(SAVE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, text }),
      });
      const data = await saved.json();
      if (!data || !data.ok) throw new Error((data && data.error) || "保存失败");
      showSaved(data.name || name, data.path, false);
    } catch (err) {
      downloadDirectly(anchor);
      showSaved(name, "", true);
    }
  }

  document.addEventListener(
    "click",
    (event) => {
      const anchor = event.target && event.target.closest
        ? event.target.closest("a[download]")
        : null;
      if (!anchor || anchor.__koronusPassThrough) return;
      const href = anchor.getAttribute("href") || "";
      if (!/^(blob:|data:)/.test(href)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      route(anchor, href);
    },
    true
  );
})();
