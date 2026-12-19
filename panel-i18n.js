/* 面板英文化：mod 管理、设置、Omnifish 弹窗。
 * 只改写这些系统面板里的固定文案，不碰玩家自定义文本；
 * 英文模式下由 MutationObserver 继续翻译动态状态与安装结果。 */
(function () {
  "use strict";

  var ROOTS = ["omnifishPopover", "modDock", "settingsDock"];

  var EN = {
    // Omnifish
    "行商浪人喵喵工具": "Rogue Trader Meow Tool",
    "火星猫猫教": "Mars Cat Cult",
    "火星猫猫教头像": "Mars Cat Cult avatar",
    "行商浪人喵喵工具 由": "Rogue Trader Meow Tool by ",
    "bilibili火星猫猫教": "bilibili Mars Cat Cult",
    "制作，": ".",
    "疑问/建议/补充，请移步B站评论区反馈，": "For questions, suggestions, or additions, please use the Bilibili comment section.",
    "可加Q群275647627（官群）或1025012980交流": "Or join QQ group 275647627 (official) or 1025012980.",
    "补充格式：地点点位+剧情分支/获取方法": "Format: location/point + story branch or acquisition method.",
    "已实现功能": "Implemented",
    "星系地图 + 星系内装备资源统计 + 殖民地资源视图+成就定位 √": "Star map + in-system equipment/resource totals + colony resource view + achievement locations √",
    "全殖民地项目和发展事件 √": "All colony projects and development events √",
    "全地图储藏点 √ 全装备图鉴 √ 全商人图鉴 √": "All map stashes √ Full equipment catalog √ Full merchant catalog √",
    "部分星系攻略人工细化，含解谜和剧情线索√": "Selected system guides manually detailed, including puzzles and story clues √",
    "剧情任务分支树、恋爱线节点和选择（未人工细化）√": "Story quest trees and romance nodes/choices (not manually detailed) √",
    "预计未来功能：": "Planned features:",
    "全主义点数来源、全装备来源": "All conviction point sources and equipment sources",
    "使用沉思者扫码，向欧姆鱼赛亚献上神圣的白饭，默念三遍遇到的BUG，并坚信它很快就会被修复": "Scan the code with a Cognitor, offer sacred white rice to the Omnissiah Fish, repeat the bug you encountered three times, and trust that it will soon be fixed.",
    "赞助收款码（微信 / 支付宝）": "Donation QR code (WeChat / Alipay)",

    // Mod manager
    "mod 管理": "Mod manager",
    "百宝袋 ToyBox": "ToyBox",
    "更改起源": "Change Origin",
    "角色自动构建": "Character Auto Builder",
    "未安装": "Not installed",
    "在线安装": "Install online",
    "从 GitHub 安装": "Install from GitHub",
    "UMM 快捷键": "UMM hotkey",
    "安装": "Install",
    "重新安装": "Reinstall",
    "洗点从 0 级开始": "Respec from level 0",
    "领取 twitch 及预购奖励": "Claim Twitch & preorder rewards",
    "打开目录": "Open folder",
    "原生 mod": "Native mods",
    "读取中…": "Loading…",
    "安装 mod…": "Install mod…",
    "刷新": "Refresh",
    "也可以把 zip / 7z / rar 直接拖进窗口": "You can also drag .zip / .7z / .rar files into the window",
    "若游戏更新后打不开游戏，可能是 mod 版本不适配，建议先把对应的 mod 关闭或卸载，再进游戏。": "If the game no longer launches after an update, the mod version may be incompatible. Disable or uninstall the corresponding mod first, then launch the game.",

    // Settings
    "设置": "Settings",
    "操作方式：": "Controls:",
    "按住左上角科罗努斯扩区图标拖动窗口，左上角按键全屏，右上角 X 键关闭窗口。": "Drag the window by the Koronus Expanse icon at the top left; the top-left button toggles fullscreen; the X at the top right closes the window.",
    "光标悬停查看悬浮框，单击显示右侧框，双击进入星系。": "Hover to preview a tooltip; click to open the right panel; double-click to enter a system.",
    "打开弹窗或位于地图时，右键关弹窗或回退。地图右下角打开标点模式后，右键地图放置标识。": "When a popup is open or you are inside a map, right-click closes the popup or goes back. After enabling marker mode at the bottom right of the map, right-click the map to place a marker.",
    "按 F2 进入编辑模式，可改动所有文本；剧情任务树功能里右键添加框体，左下角开启连线模式。所有修改自动保存，所有自定义内容均可导出。": "Press F2 to enter edit mode and change any text. In the story tree, right-click to add a card and use the bottom-left control to enable link mode. All edits are saved automatically, and all custom content can be exported.",
    "打开方式为浏览器时，无法使用部分功能：打开目录、立绘写入游戏、管理 mod，但仍可裁剪并下载立绘。": "When opened in a browser, some features are unavailable: opening folders, writing portraits into the game, and managing mods. Portrait cropping and download still work.",
    "自绘窗口和 edge 独立窗口下，功能全部可用。": "All features are available in the custom window and the standalone Edge window.",
    "本互动地图为粉丝作品，素材版权归原公司所有，功能免费开放，仅接受来自用户的自愿赞助，用于覆盖开发成本，不构成对游戏素材或本项目内容的购买、许可或商业性使用。如相关权利人认为素材使用方式超出可接受范围，请通过Bilibili告知，我将及时移除相关内容。": "This interactive map is a fan project. Asset copyrights belong to their original owners. All features are free; voluntary donations only cover development costs and do not constitute a purchase, license, or commercial use of game assets or this project's content. If a rights holder believes the use of assets exceeds acceptable bounds, please notify me on Bilibili and I will remove the relevant content promptly.",
    "默认打开方式": "Default open mode",
    "，下次打开生效": " (takes effect next launch)",
    "自绘窗口（无边框）": "Custom window (borderless)",
    "Edge 独立窗口": "Standalone Edge window",
    "浏览器": "Browser",
    "页面缩放": "Page zoom",
    "页面缩放百分比": "Page zoom percentage",
    "字号": "Font size",
    "小": "Small",
    "标准": "Standard",
    "大": "Large",
    "特大": "Extra large",
    "启动时全屏沉浸": "Start in fullscreen immersive mode",
    "立绘裁剪（三张一次出）": "Portrait crop (three at once)",
    "存档目录": "Save folder",
    "打开工具箱数据目录": "Open toolbox data folder",
    "关闭": "Close",

    // Dynamic mod / install status
    "我新放的 mod 没出现": "My newly added mod is not showing",
    " 个目录没被识别：": " folder(s) were not recognized: ",
    " 个 zip 还没解压：": " zip file(s) have not been extracted: ",
    "非浏览器模式不能改开关": "Switches cannot be changed in browser mode",
    "游戏正在运行，退出游戏后才能改开关": "The game is running. Close it before changing switches.",
    "正在处理，稍等": "Processing, please wait",
    "正在": "Processing…",
    "启用": "Enable",
    "禁用": "Disable",
    " 等": " etc.",
    "启用 ": "Enable ",
    "卸载": "Uninstall",
    "卸载 ": "Uninstall ",
    "没有装 UMM mod": "No UMM mods installed",
    "没有 UnityModManager 目录": "UnityModManager folder not found",
    "非浏览器模式才能读取": "Can only be read in desktop mode",
    "没有装原生 mod": "No native mods installed",
    "没有 Modifications 目录": "Modifications folder not found",
    "游戏正在运行，改开关或卸载前先关掉游戏": "The game is running. Close it before toggling or uninstalling.",
    "正在读取…": "Loading…",
    "读取失败：": "Read failed: ",
    "修改失败": "Change failed",
    "已启用 ": "Enabled: ",
    "已禁用 ": "Disabled: ",
    "卸载 mod": "Uninstall mod",
    "会把 ": "This will move ",
    " 整个目录移走，并从启用列表里去掉。": " the entire folder and remove it from the enabled list.",
    "取消": "Cancel",
    "正在删除 ": "Deleting ",
    "删除失败": "Delete failed",
    "已移入回收站：": "Moved to the Recycle Bin: ",
    "重新打开面板": "Reopen the panel",
    "向欧姆鱼塞亚祈祷": "Pray to the Omnissiah Fish",
    "驱赶欧姆鱼塞亚": "Drive away the Omnissiah Fish",
    "非浏览器模式可用": "Available in desktop mode",
    "装到 Unity Mod Manager，装之前先选界面语言": "Install into Unity Mod Manager; choose the interface language first",
    "旧版整个目录先丢回收站，再装一份干净的": "Move the old installation to the Recycle Bin, then install a clean copy",
    "非浏览器模式才能安装百宝袋": "ToyBox can only be installed in desktop mode",
    "改 Unity Mod Manager 在游戏里的呼出键": "Change the Unity Mod Manager hotkey used in game",
    "非浏览器模式才能改 UMM 快捷键": "The UMM hotkey can only be changed in desktop mode",
    "装到 Unity Mod Manager": "Install into Unity Mod Manager",
    "非浏览器模式才能管理 mod": "Mods can only be managed in desktop mode",
    "当前数据目录：": "Current data folder: ",
    "编辑存档：": "Edit saves: ",
    "非浏览器模式才能打开这些目录": "These folders can only be opened in desktop mode",
    "该目录还不存在，已打开上级：": "This folder does not exist yet; opened its parent: ",
    "打开失败": "Failed to open",
    "简体中文": "Simplified Chinese",
    "安装状态：": "Install status: ",
    "mod类型：": "Mod type: ",
    "安装目录：": "Install folder: ",
    "失败原因：": "Failure reason: ",
    "日志：": "Log: ",
    "成功": "Success",
    "失败": "Failed",
    "没有可安装的压缩包。": "No installable archive found.",
    "只能安装 .zip / .7z / .rar 压缩包。": "Only .zip / .7z / .rar archives can be installed.",
    "正在安装 ": "Installing ",
    " 个压缩包…": " archive(s)…",
    "安装失败：": "Installation failed: ",
    "下次启动生效": "Takes effect next launch",
    "非浏览器模式才能修改": "Can only be changed in desktop mode",
    "检查更新并安装百宝袋": "Check for updates and install ToyBox",
    "已装": "Installed",
    "安装百宝袋": "Install ToyBox",
    "清除旧百宝袋后重新安装": "Reinstall ToyBox after clearing the old installation",
    "重新安装 Change Origin": "Reinstall Change Origin",
    "已启用": "Enabled",
    "已关闭": "Disabled",
    "恢复默认": "Restore defaults",
    "保存": "Save",
    "保存失败": "Save failed",
    "读取失败": "Read failed",
    "未知原因": "Unknown reason",
    "空格": "Space",
    "回车": "Enter",
    "小键盘回车": "Numpad Enter",
    "小键盘+": "Numpad +",
    "小键盘-": "Numpad -",
    "小键盘*": "Numpad *",
    "小键盘/": "Numpad /",
    "小键盘.": "Numpad .",
  };

  // 文本节点常被动态 HTML 拆成片段，按最长匹配替换这些固定前缀/后缀。
  var FRAGMENTS = [
    ["安装状态：", "Install status: "],
    ["下载来源：", "Download source: "],
    ["已清掉旧版：", "Old installation removed: "],
    ["已保留你的数据：", "Your data was kept: "],
    ["已保留旧设置：", "Old settings were kept: "],
    ["UMM 开关：", "UMM toggle: "],
    ["在线检查：", "Online check: "],
    ["界面语言：", "Interface language: "],
    ["当前数据目录：", "Current data folder: "],
    ["编辑存档：", "Edit saves: "],
    ["安装状态：", "Install status: "],
    ["mod类型：", "Mod type: "],
    ["安装目录：", "Install folder: "],
    ["失败原因：", "Failure reason: "],
    ["日志：", "Log: "],
    ["当前：", "Current: "],
    ["（在回收站里）", " (in the Recycle Bin)"],
    ["（Settings.xml 可在游戏里用「Import ToyBox 1 Settings」导入）", " (import Settings.xml in game with \"Import ToyBox 1 Settings\")"],
    ["。进游戏启动一次 Unity Mod Manager，再回来点一次安装即可。", ". Launch Unity Mod Manager once in game, then come back and click Install again."],
    [">重启游戏后生效；Unity Mod Manager 里能看到 ToyBox。", ">Restart the game for it to take effect; ToyBox will appear in Unity Mod Manager."],
  ];

  var REGEX = [
    [/^已是最新 v(.*)$/, "Already up to date: v$1"],
    [/^保留已装的 v(.*)$/, "Keeping installed v$1"],
    [/^已用本机缓存安装 v(.*)$/, "Installed from local cache: v$1"],
    [/^已从国内镜像更新到 v(.*)$/, "Updated from the domestic mirror to v$1"],
    [/^已从 GitHub 更新到 v(.*)$/, "Updated from GitHub to v$1"],
    [/^已从 v(.*) 更新到 v(.*)$/, "Updated from v$1 to v$2"],
    [/^(\d+(?:\.\d+)?) 字节$/, "$1 bytes"],
    [/^(\d+(?:\.\d+)?) 个压缩包…$/, "$1 archive(s)…"],
  ];

  function isEn() {
    return (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  }

  function coreTranslate(core) {
    if (EN[core]) return EN[core];
    var out = core;
    for (var i = 0; i < REGEX.length; i += 1) {
      if (REGEX[i][0].test(out)) return out.replace(REGEX[i][0], REGEX[i][1]);
    }
    for (var j = 0; j < FRAGMENTS.length; j += 1) {
      if (out.indexOf(FRAGMENTS[j][0]) >= 0) {
        out = out.split(FRAGMENTS[j][0]).join(FRAGMENTS[j][1]);
      }
    }
    return out === core ? null : out;
  }

  function translateRaw(raw) {
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    var core = raw.trim();
    if (!core) return null;
    var out = coreTranslate(core);
    if (out === null || out === core) return null;
    return lead + out + trail;
  }

  function hasChinese(text) {
    return /[\u3400-\u9fff]/.test(text);
  }

  function translateTextNode(node) {
    if (!node || !node.nodeValue) return;
    if (isEn()) {
      if (!hasChinese(node.nodeValue)) return;
      var out = translateRaw(node.nodeValue);
      if (out === null) return;
      node.__panelZh = node.nodeValue;
      node.nodeValue = out;
    } else if (node.__panelZh) {
      node.nodeValue = node.__panelZh;
      delete node.__panelZh;
    }
  }

  var attrOrig = new WeakMap();
  function translateAttrs(element) {
    if (!element || element.nodeType !== 1) return;
    var attrs = ["aria-label", "title", "placeholder", "alt"];
    var store = attrOrig.get(element);
    for (var i = 0; i < attrs.length; i += 1) {
      var name = attrs[i];
      var value = element.getAttribute(name);
      if (value === null) continue;
      if (isEn()) {
        if (!hasChinese(value)) continue;
        var out = translateRaw(value);
        if (out === null) continue;
        if (!store) { store = {}; attrOrig.set(element, store); }
        store[name] = value;
        element.setAttribute(name, out);
      } else if (store && store[name] !== undefined) {
        element.setAttribute(name, store[name]);
        delete store[name];
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 1) translateAttrs(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node = walker.nextNode();
    while (node) {
      translateTextNode(node);
      node = walker.nextNode();
    }
    if (root.querySelectorAll) {
      var elements = root.querySelectorAll("[aria-label],[title],[placeholder],[alt]");
      for (var i = 0; i < elements.length; i += 1) translateAttrs(elements[i]);
    }
  }

  var applying = false;
  function apply() {
    if (applying) return;
    applying = true;
    try {
      for (var i = 0; i < ROOTS.length; i += 1) walk(document.getElementById(ROOTS[i]));
    } finally {
      applying = false;
    }
  }

  var scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    var run = function () {
      scheduled = false;
      apply();
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
    else setTimeout(run, 16);
  }

  function observe() {
    if (typeof MutationObserver !== "function") return;
    var observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i += 1) {
        var record = records[i];
        if (record.type === "characterData") {
          translateTextNode(record.target);
        } else if (record.type === "attributes") {
          translateAttrs(record.target);
        } else {
          for (var j = 0; j < record.addedNodes.length; j += 1) {
            var added = record.addedNodes[j];
            if (added.nodeType === 3) translateTextNode(added);
            else walk(added);
          }
        }
      }
      scheduleApply();
    });
    for (var i = 0; i < ROOTS.length; i += 1) {
      var root = document.getElementById(ROOTS[i]);
      if (!root) continue;
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-label", "title", "placeholder", "alt"],
      });
    }
  }

  function init() {
    apply();
    observe();
  }

  window.KoronusPanelI18n = { apply: apply };
  window.addEventListener("koronus:text-language", apply);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
